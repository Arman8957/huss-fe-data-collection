
// ============================================================
// METHOD CYCLE HELPERS
// ============================================================
// Helper functions for building method cycle timelines
// ============================================================

import { TrainingStyleId } from '@/types/workout';
import { MethodTimelineItem } from '@/components/MethodCyclePreview';
import { trainingStyles } from '@/data/trainingStyles';
import { getMonsterWeekPlan } from '@/data/monsterWeekPlan';
import { UserProgram } from '@/types/workout';
import { FreestyleState } from '@/types/workout';

/**
 * Build method timeline for a built-in program
 * Shows the sequence of training styles used across all weeks
 */
export function buildProgramMethodTimeline(
  programId: string,
  durationWeeks: number
): MethodTimelineItem[] {
  const timeline: MethodTimelineItem[] = [];
  const seenMethods = new Set<string>();

  // Iterate through all weeks and collect unique methods in order
  for (let week = 1; week <= durationWeeks; week++) {
    const dayTypes: Array<'Push' | 'Pull' | 'Legs'> = ['Push', 'Pull', 'Legs'];

    dayTypes.forEach(dayType => {
      const plan = getMonsterWeekPlan(week, dayType);
      if (plan && plan.style_key !== 'style_activation') {
        // Only add if we haven't seen this method yet
        if (!seenMethods.has(plan.style_key)) {
          seenMethods.add(plan.style_key);
          const method = trainingStyles.find(s => s.id === plan.style_key);
          if (method) {
            timeline.push({
              methodId: plan.style_key as TrainingStyleId,
              methodName: method.name,
              weekNumber: week,
            });
          }
        }
      }
    });
  }

  return timeline;
}

/**
 * Build method timeline for a custom program
 * Shows the sequence of training styles used across all weeks
 */
export function buildCustomProgramMethodTimeline(
  program: UserProgram
): MethodTimelineItem[] {
  const timeline: MethodTimelineItem[] = [];
  const seenMethods = new Set<string>();

  // Sort schedule by week and day index
  const sortedSchedule = [...program.schedule].sort((a, b) => {
    if (a.week !== b.week) return a.week - b.week;
    return a.dayIndex - b.dayIndex;
  });

  // Iterate through schedule and collect unique methods in order
  sortedSchedule.forEach(day => {
    if (day.trainingStyleId && day.trainingStyleId !== 'style_activation' && !day.isRest) {
      // Only add if we haven't seen this method yet
      if (!seenMethods.has(day.trainingStyleId)) {
        seenMethods.add(day.trainingStyleId);
        const method = trainingStyles.find(s => s.id === day.trainingStyleId);
        if (method) {
          timeline.push({
            methodId: day.trainingStyleId as TrainingStyleId,
            methodName: method.name,
            weekNumber: day.week,
          });
        }
      }
    }
  });

  return timeline;
}

/**
 * Build method timeline for Freestyle mode
 * Shows all available methods with used/current status
 */
export function buildFreestyleMethodTimeline(
  freestyleState: FreestyleState,
  currentMethodId?: string
): MethodTimelineItem[] {
  const timeline: MethodTimelineItem[] = [];

  // Get all valid methods (exclude activation)
  const validMethods = trainingStyles.filter(s => s.id !== 'style_activation');

  // Get used method IDs
  const usedMethodIds = new Set(freestyleState.sessions.map(s => s.methodId));

  // Build timeline with all methods
  validMethods.forEach(method => {
    const isUsed = usedMethodIds.has(method.id);
    const isCurrent = currentMethodId === method.id;

    timeline.push({
      methodId: method.id as TrainingStyleId,
      methodName: method.name,
      isUsed,
      isCurrent,
    });
  });

  return timeline;
}

/**
 * Build week-by-week method breakdown for a built-in program
 * Shows which method is used in each week
 */
export function buildProgramWeeklyMethodBreakdown(
  programId: string,
  durationWeeks: number
): Array<{ week: number; dayType: string; methodId: string; methodName: string }> {
  const breakdown: Array<{
    week: number;
    dayType: string;
    methodId: string;
    methodName: string;
  }> = [];

  for (let week = 1; week <= durationWeeks; week++) {
    const dayTypes: Array<'Push' | 'Pull' | 'Legs'> = ['Push', 'Pull', 'Legs'];

    dayTypes.forEach(dayType => {
      const plan = getMonsterWeekPlan(week, dayType);
      if (plan && plan.style_key !== 'style_activation') {
        const method = trainingStyles.find(s => s.id === plan.style_key);
        if (method) {
          breakdown.push({
            week,
            dayType,
            methodId: plan.style_key,
            methodName: method.name,
          });
        }
      }
    });
  }

  return breakdown;
}

/**
 * Build week-by-week method breakdown for a custom program
 * Shows which method is used in each week
 */
export function buildCustomProgramWeeklyMethodBreakdown(
  program: UserProgram
): Array<{ week: number; dayType: string; methodId: string; methodName: string }> {
  const breakdown: Array<{
    week: number;
    dayType: string;
    methodId: string;
    methodName: string;
  }> = [];

  // Sort schedule by week and day index
  const sortedSchedule = [...program.schedule].sort((a, b) => {
    if (a.week !== b.week) return a.week - b.week;
    return a.dayIndex - b.dayIndex;
  });

  sortedSchedule.forEach(day => {
    if (day.trainingStyleId && day.trainingStyleId !== 'style_activation' && !day.isRest) {
      const method = trainingStyles.find(s => s.id === day.trainingStyleId);
      if (method) {
        breakdown.push({
          week: day.week,
          dayType: day.label,
          methodId: day.trainingStyleId,
          methodName: method.name,
        });
      }
    }
  });

  return breakdown;
}

/**
 * Check if method cycle should reset in Freestyle mode
 */
export function shouldResetFreestyleCycle(
  freestyleState: FreestyleState
): boolean {
  const validMethods = trainingStyles.filter(s => s.id !== 'style_activation');
  const usedMethodIds = new Set(freestyleState.sessions.map(s => s.methodId));

  // If all methods have been used and program is 5 weeks or less, reset
  if (usedMethodIds.size >= validMethods.length && freestyleState.weeksPlanned <= 5) {
    return true;
  }

  return false;
}
