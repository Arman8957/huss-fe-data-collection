
// ============================================================
// FREESTYLE MODE HELPERS
// ============================================================
// Helper functions for freestyle workout mode logic
// ============================================================

import { FreestyleSession, FreestyleState } from '@/types/workout';
import { TrainingStyle } from '@/types/workout';
import { getDefaultCoachingNote } from '@/data/trainingStyleDefaults';

/**
 * Get the last freestyle session
 */
export function getLastSession(state: FreestyleState): FreestyleSession | null {
  if (state.sessions.length === 0) return null;
  
  // Sort by date descending and return the most recent
  const sorted = [...state.sessions].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  
  return sorted[0];
}

/**
 * Get unique method IDs that have been used in sessions
 */
export function getUsedMethods(state: FreestyleState): string[] {
  const uniqueMethodIds = new Set<string>();
  
  state.sessions.forEach(session => {
    uniqueMethodIds.add(session.methodId);
  });
  
  return Array.from(uniqueMethodIds);
}

/**
 * Get available methods based on used methods and weeks planned
 */
export function getAvailableMethods(
  allMethods: TrainingStyle[],
  usedMethods: string[],
  weeksPlanned: number
): TrainingStyle[] {
  // Filter out activation style - not for freestyle
  const validMethods = allMethods.filter(m => m.id !== 'style_activation');
  
  // If all methods have been used
  if (usedMethods.length >= validMethods.length) {
    // If program is 5 weeks or less, reset the cycle
    if (weeksPlanned <= 5) {
      console.log('Freestyle: All methods used, resetting cycle (program <= 5 weeks)');
      return validMethods;
    } else {
      // For longer programs, still reset but could track cycles
      console.log('Freestyle: All methods used, resetting cycle (program > 5 weeks)');
      return validMethods;
    }
  }
  
  // Return methods that haven't been used yet
  return validMethods.filter(method => !usedMethods.includes(method.id));
}

/**
 * Check if a day type is allowed based on the last session
 * Returns an object with allowed status for each day type
 */
export function getAllowedDayTypes(state: FreestyleState): {
  PUSH: { allowed: boolean; reason?: string };
  PULL: { allowed: boolean; reason?: string };
  LEGS: { allowed: boolean; reason?: string };
} {
  const lastSession = getLastSession(state);
  
  // If no last session, all day types are allowed
  if (!lastSession) {
    return {
      PUSH: { allowed: true },
      PULL: { allowed: true },
      LEGS: { allowed: true },
    };
  }
  
  // Check if last session was yesterday
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const lastSessionDate = new Date(lastSession.date);
  lastSessionDate.setHours(0, 0, 0, 0);
  
  const daysDiff = Math.floor(
    (today.getTime() - lastSessionDate.getTime()) / (1000 * 60 * 60 * 24)
  );
  
  console.log('Freestyle: Days since last session:', daysDiff);
  
  // If last session was not yesterday (or today), all day types are allowed
  if (daysDiff > 1 || daysDiff < 0) {
    return {
      PUSH: { allowed: true },
      PULL: { allowed: true },
      LEGS: { allowed: true },
    };
  }
  
  // If last session was yesterday or today, disable the same day type
  const disabledType = lastSession.dayType;
  const reason = `No two ${disabledType} days in a row in Freestyle mode.`;
  
  return {
    PUSH: { 
      allowed: disabledType !== 'PUSH',
      reason: disabledType === 'PUSH' ? reason : undefined,
    },
    PULL: { 
      allowed: disabledType !== 'PULL',
      reason: disabledType === 'PULL' ? reason : undefined,
    },
    LEGS: { 
      allowed: disabledType !== 'LEGS',
      reason: disabledType === 'LEGS' ? reason : undefined,
    },
  };
}

/**
 * Create a new freestyle session
 */
export function createFreestyleSession(
  dayType: 'PUSH' | 'PULL' | 'LEGS',
  methodId: string
): FreestyleSession {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  return {
    date: today.toISOString(),
    dayType,
    methodId,
  };
}

/**
 * Check if we need to reset the method cycle
 */
export function shouldResetMethodCycle(
  usedMethods: string[],
  totalMethods: number,
  weeksPlanned: number
): boolean {
  // If all methods have been used
  if (usedMethods.length >= totalMethods) {
    // Reset if program is 5 weeks or less
    return weeksPlanned <= 5;
  }
  
  return false;
}

/**
 * Get exercises for a freestyle workout based on day type
 * Now returns exercises with default coaching notes
 */
export function getFreestyleExercises(
  dayType: 'PUSH' | 'PULL' | 'LEGS',
  methodId: string
): Array<{ exerciseId: string; planNote: string }> {
  // Import the fixed exercise pools
  const { getFreestyleExerciseIds } = require('@/data/freestyleConfig');
  
  // Get default coaching note for this method
  const defaultNote = getDefaultCoachingNote(methodId as any);
  
  // Get exercise IDs from config
  const exerciseIds = getFreestyleExerciseIds(dayType);
  
  // Map exercise IDs to objects with planNote
  return exerciseIds.map(exerciseId => ({
    exerciseId,
    planNote: defaultNote,
  }));
}

/**
 * Get focus label for a day type
 */
export function getFreestyleFocusLabel(dayType: 'PUSH' | 'PULL' | 'LEGS'): string {
  switch (dayType) {
    case 'PUSH':
      return 'Chest, Shoulders & Triceps';
    case 'PULL':
      return 'Back, Biceps & Traps';
    case 'LEGS':
      return 'Quads, Hamstrings & Calves';
    default:
      return '';
  }
}

/**
 * AI Suggestion for Freestyle day type and method
 * Returns suggested dayType, methodId, and reasoning
 */
export function suggestFreestyleWorkout(
  state: FreestyleState,
  allMethods: TrainingStyle[]
): {
  dayType: 'PUSH' | 'PULL' | 'LEGS';
  methodId: string;
  reason: string;
} {
  const lastSession = getLastSession(state);
  const usedMethods = getUsedMethods(state);
  const validMethods = allMethods.filter(m => m.id !== 'style_activation');
  
  // A) SUGGEST DAY TYPE
  let suggestedDayType: 'PUSH' | 'PULL' | 'LEGS';
  let dayTypeReason = '';
  
  // Get sessions from last 7 days
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  sevenDaysAgo.setHours(0, 0, 0, 0);
  
  const recentSessions = state.sessions.filter(session => {
    const sessionDate = new Date(session.date);
    sessionDate.setHours(0, 0, 0, 0);
    return sessionDate >= sevenDaysAgo;
  });
  
  // Count frequency of each day type in last 7 days
  const dayTypeFrequency = {
    PUSH: recentSessions.filter(s => s.dayType === 'PUSH').length,
    PULL: recentSessions.filter(s => s.dayType === 'PULL').length,
    LEGS: recentSessions.filter(s => s.dayType === 'LEGS').length,
  };
  
  console.log('Freestyle AI: Day type frequency (last 7 days):', dayTypeFrequency);
  
  // Never suggest the same day type as yesterday
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  yesterday.setHours(0, 0, 0, 0);
  
  const yesterdaySession = state.sessions.find(session => {
    const sessionDate = new Date(session.date);
    sessionDate.setHours(0, 0, 0, 0);
    return sessionDate.getTime() === yesterday.getTime();
  });
  
  const excludedDayType = yesterdaySession?.dayType;
  console.log('Freestyle AI: Excluded day type (yesterday):', excludedDayType);
  
  // Find day type with lowest frequency (excluding yesterday's type)
  const availableDayTypes: Array<'PUSH' | 'PULL' | 'LEGS'> = ['PUSH', 'PULL', 'LEGS'].filter(
    dt => dt !== excludedDayType
  ) as Array<'PUSH' | 'PULL' | 'LEGS'>;
  
  // Sort by frequency (ascending)
  availableDayTypes.sort((a, b) => dayTypeFrequency[a] - dayTypeFrequency[b]);
  
  // If there's a clear lowest frequency, use it
  if (dayTypeFrequency[availableDayTypes[0]] < dayTypeFrequency[availableDayTypes[1]]) {
    suggestedDayType = availableDayTypes[0];
    dayTypeReason = `${suggestedDayType} had the lowest volume this week (${dayTypeFrequency[suggestedDayType]} session${dayTypeFrequency[suggestedDayType] !== 1 ? 's' : ''})`;
  } else {
    // If equal frequency, rotate: PUSH → PULL → LEGS → repeat
    const lastDayType = lastSession?.dayType || 'LEGS';
    if (lastDayType === 'PUSH') {
      suggestedDayType = availableDayTypes.includes('PULL') ? 'PULL' : availableDayTypes[0];
    } else if (lastDayType === 'PULL') {
      suggestedDayType = availableDayTypes.includes('LEGS') ? 'LEGS' : availableDayTypes[0];
    } else {
      suggestedDayType = availableDayTypes.includes('PUSH') ? 'PUSH' : availableDayTypes[0];
    }
    dayTypeReason = `Rotating from last session (${lastDayType})`;
  }
  
  console.log('Freestyle AI: Suggested day type:', suggestedDayType, '- Reason:', dayTypeReason);
  
  // B) SUGGEST METHOD
  let suggestedMethodId: string;
  let methodReason = '';
  
  // Check if all methods have been used
  if (usedMethods.length >= validMethods.length) {
    console.log('Freestyle AI: All methods used, resetting cycle');
    // Reset cycle - all methods available again
    const availableMethods = validMethods.filter(m => m.id !== lastSession?.methodId);
    if (availableMethods.length > 0) {
      // Pick a random method from available (excluding last used)
      suggestedMethodId = availableMethods[Math.floor(Math.random() * availableMethods.length)].id;
      methodReason = 'Cycle complete! Starting fresh with a new method';
    } else {
      // If somehow all methods are the same as last, just pick the first
      suggestedMethodId = validMethods[0].id;
      methodReason = 'Cycle complete! Starting fresh';
    }
  } else {
    // Pick from unused methods
    const availableMethods = validMethods.filter(m => !usedMethods.includes(m.id));
    
    // Avoid last method if possible
    const preferredMethods = availableMethods.filter(m => m.id !== lastSession?.methodId);
    
    if (preferredMethods.length > 0) {
      suggestedMethodId = preferredMethods[Math.floor(Math.random() * preferredMethods.length)].id;
      methodReason = `${validMethods.length - usedMethods.length} method${validMethods.length - usedMethods.length !== 1 ? 's' : ''} left in cycle`;
    } else {
      suggestedMethodId = availableMethods[0].id;
      methodReason = `${validMethods.length - usedMethods.length} method${validMethods.length - usedMethods.length !== 1 ? 's' : ''} left in cycle`;
    }
  }
  
  console.log('Freestyle AI: Suggested method:', suggestedMethodId, '- Reason:', methodReason);
  
  const fullReason = `${dayTypeReason}. ${methodReason}.`;
  
  return {
    dayType: suggestedDayType,
    methodId: suggestedMethodId,
    reason: fullReason,
  };
}
