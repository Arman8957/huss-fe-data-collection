
import { MuscleGroup, DayLabel, ValidationWarning, MuscleFrequency, UserProgramDay, TrainingStyleId } from '@/types/workout';
import { ExerciseTemplate } from '@/types/workout';
import { exercises } from '@/data/exercises';
import { getDefaultCoachingNote } from '@/data/trainingStyleDefaults';

/**
 * Get exercises by muscle groups
 */
export function getExercisesByMuscles(muscles: MuscleGroup[]): ExerciseTemplate[] {
  return exercises.filter(ex => 
    ex.primaryMuscles && ex.primaryMuscles.some(m => muscles.includes(m))
  );
}

/**
 * Get muscle groups for a day label
 */
export function getMusclesForDayLabel(label: DayLabel): MuscleGroup[] {
  switch (label) {
    case 'Push':
      return ['Chest', 'Shoulders', 'Triceps'];
    case 'Pull':
      return ['Back', 'Biceps', 'Traps'];
    case 'Legs':
      return ['Quads', 'Hamstrings', 'Calves', 'Glutes'];
    case 'Upper':
      return ['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps'];
    case 'Lower':
      return ['Quads', 'Hamstrings', 'Calves', 'Glutes'];
    case 'Full':
      return ['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Quads', 'Hamstrings', 'Calves', 'Glutes', 'Core'];
    case 'Custom':
    case 'Rest':
      return [];
  }
}

/**
 * Get muscles actually trained on a specific day based on exercises
 */
export function getMusclesTrainedOnDay(day: UserProgramDay): Set<MuscleGroup> {
  const muscles = new Set<MuscleGroup>();
  
  // Skip rest days
  if (day.isRest) {
    return muscles;
  }
  
  // Get muscles from actual exercises
  day.exercises.forEach(({ exerciseId }) => {
    const exercise = exercises.find(ex => ex.id === exerciseId);
    if (exercise && exercise.primaryMuscles) {
      exercise.primaryMuscles.forEach(m => muscles.add(m));
    }
  });
  
  return muscles;
}

/**
 * Calculate muscle frequency for a weekly schedule
 */
export function calculateMuscleFrequency(schedule: UserProgramDay[]): MuscleFrequency[] {
  const muscleMap = new Map<MuscleGroup, { full: number[]; activation: number[] }>();
  
  // Initialize all muscles
  const allMuscles: MuscleGroup[] = ['Chest', 'Back', 'Shoulders', 'Triceps', 'Biceps', 'Quads', 'Hamstrings', 'Calves', 'Glutes', 'Core', 'Traps'];
  allMuscles.forEach(muscle => {
    muscleMap.set(muscle, { full: [], activation: [] });
  });
  
  // Count sessions for each muscle based on ACTUAL exercises
  schedule.forEach(day => {
    // Skip rest days
    if (day.isRest) {
      return;
    }
    
    // Get muscles from actual exercises only
    const musclesTrainedToday = getMusclesTrainedOnDay(day);
    
    musclesTrainedToday.forEach(muscle => {
      const data = muscleMap.get(muscle);
      if (data) {
        if (day.isActivation) {
          data.activation.push(day.dayIndex);
        } else {
          data.full.push(day.dayIndex);
        }
      }
    });
  });
  
  // Convert to frequency array
  const frequencies: MuscleFrequency[] = [];
  muscleMap.forEach((data, muscle) => {
    const fullSessions = data.full.length;
    const activationSessions = data.activation.length;
    
    // Check for consecutive days (only full sessions)
    const allDays = [...data.full].sort((a, b) => a - b);
    let consecutiveDays = false;
    for (let i = 0; i < allDays.length - 1; i++) {
      if (allDays[i + 1] - allDays[i] === 1) {
        consecutiveDays = true;
        break;
      }
    }
    
    if (fullSessions > 0 || activationSessions > 0) {
      frequencies.push({
        muscle,
        fullSessions,
        activationSessions,
        consecutiveDays,
      });
    }
  });
  
  return frequencies;
}

/**
 * Validate a program schedule and return warnings
 */
export function validateProgramSchedule(schedule: UserProgramDay[]): ValidationWarning[] {
  const warnings: ValidationWarning[] = [];
  const frequencies = calculateMuscleFrequency(schedule);
  
  frequencies.forEach(freq => {
    // Check undertraining (< 2 full sessions per week)
    if (freq.fullSessions < 2 && freq.fullSessions > 0) {
      warnings.push({
        type: 'undertraining',
        muscle: freq.muscle,
        message: `${freq.muscle} only trained ${freq.fullSessions} time(s) per week. Ideal: 2 full sessions.`,
        severity: 'warning',
      });
    }
    
    // Check overtraining (> 3 full sessions per week)
    if (freq.fullSessions > 3) {
      warnings.push({
        type: 'overtraining',
        muscle: freq.muscle,
        message: `${freq.muscle} trained ${freq.fullSessions} times per week. Max recommended: 3 full sessions.`,
        severity: 'warning',
      });
    }
    
    // Check consecutive days
    if (freq.consecutiveDays) {
      warnings.push({
        type: 'consecutive',
        muscle: freq.muscle,
        message: `${freq.muscle} trained on consecutive days. Allow at least 1 rest day between full sessions.`,
        severity: 'error',
      });
    }
  });
  
  // Check activation after heavy day (soft warning)
  const sortedDays = [...schedule].sort((a, b) => a.dayIndex - b.dayIndex);
  for (let i = 1; i < sortedDays.length; i++) {
    const prevDay = sortedDays[i - 1];
    const currDay = sortedDays[i];
    
    // Skip if either day is rest
    if (prevDay.isRest || currDay.isRest) {
      continue;
    }
    
    // Check if current day is activation and previous was heavy
    if (currDay.isActivation && !prevDay.isActivation && currDay.dayIndex - prevDay.dayIndex === 1) {
      const prevMuscles = getMusclesTrainedOnDay(prevDay);
      const currMuscles = getMusclesTrainedOnDay(currDay);
      
      // Find overlapping muscles
      const overlap: MuscleGroup[] = [];
      prevMuscles.forEach(muscle => {
        if (currMuscles.has(muscle)) {
          overlap.push(muscle);
        }
      });
      
      if (overlap.length > 0) {
        overlap.forEach(muscle => {
          warnings.push({
            type: 'activation_after_heavy',
            muscle,
            message: `Light activation after heavy ${muscle} training. This is acceptable but monitor recovery.`,
            severity: 'warning',
          });
        });
      }
    }
  }
  
  return warnings;
}

/**
 * Get a training style ID using rotation
 */
export function getRotatedTrainingStyle(index: number): TrainingStyleId {
  const styles: TrainingStyleId[] = [
    'style_5x5',
    'style_max_ot',
    'style_gironda_8x8',
    'style_burns',
    'style_moderate_volume',
  ];
  return styles[index % styles.length];
}

/**
 * Distribute rest days evenly between workout days
 */
export function distributeRestDays(trainingDays: number): ('W' | 'R')[] {
  const totalDays = 7;
  const restDays = totalDays - trainingDays;
  
  if (restDays === 0) {
    return Array(7).fill('W') as ('W' | 'R')[];
  }
  
  if (trainingDays === 0) {
    return Array(7).fill('R') as ('W' | 'R')[];
  }
  
  // Create pattern array
  const pattern: ('W' | 'R')[] = [];
  
  // Calculate gap between rest days
  const gap = totalDays / restDays;
  
  // Distribute rest days evenly
  for (let i = 0; i < totalDays; i++) {
    // Check if this position should be a rest day
    const restPosition = Math.floor(i / gap);
    const isRestDay = restPosition < restDays && (i % gap === Math.floor(gap) - 1 || i === totalDays - restDays + restPosition);
    
    if (pattern.filter(d => d === 'R').length < restDays && isRestDay) {
      pattern.push('R');
    } else if (pattern.filter(d => d === 'W').length < trainingDays) {
      pattern.push('W');
    } else {
      pattern.push('R');
    }
  }
  
  // Ensure we have the right counts
  const workoutCount = pattern.filter(d => d === 'W').length;
  const restCount = pattern.filter(d => d === 'R').length;
  
  // If counts are wrong, use a simpler algorithm
  if (workoutCount !== trainingDays || restCount !== restDays) {
    const simplePattern: ('W' | 'R')[] = [];
    const interval = Math.floor(totalDays / trainingDays);
    
    for (let i = 0; i < totalDays; i++) {
      if (simplePattern.filter(d => d === 'W').length < trainingDays) {
        if (i % interval === 0 || simplePattern.filter(d => d === 'W').length === trainingDays - 1 && i === totalDays - 1) {
          simplePattern.push('W');
        } else {
          simplePattern.push('R');
        }
      } else {
        simplePattern.push('R');
      }
    }
    
    // Final adjustment
    while (simplePattern.filter(d => d === 'W').length < trainingDays) {
      const firstRest = simplePattern.indexOf('R');
      if (firstRest !== -1) {
        simplePattern[firstRest] = 'W';
      }
    }
    
    while (simplePattern.filter(d => d === 'W').length > trainingDays) {
      const lastWorkout = simplePattern.lastIndexOf('W');
      if (lastWorkout !== -1) {
        simplePattern[lastWorkout] = 'R';
      }
    }
    
    return simplePattern;
  }
  
  return pattern;
}

/**
 * Auto-generate a program schedule based on user preferences
 */
export function autoGenerateSchedule(
  weeks: number,
  daysPerWeek: number,
  structure: 'PPL' | 'UL' | 'FB'
): UserProgramDay[] {
  const schedule: UserProgramDay[] = [];
  
  // Get the weekly pattern with rest days distributed
  const weeklyPattern = distributeRestDays(daysPerWeek);
  
  console.log('Weekly pattern:', weeklyPattern);
  
  for (let week = 1; week <= weeks; week++) {
    let dayLabels: DayLabel[] = [];
    
    // Build day labels based on structure
    switch (structure) {
      case 'PPL':
        // Push/Pull/Legs rotation
        const pplCycle = ['Push', 'Pull', 'Legs'] as DayLabel[];
        let pplIndex = 0;
        for (let i = 0; i < 7; i++) {
          if (weeklyPattern[i] === 'W') {
            dayLabels.push(pplCycle[pplIndex % pplCycle.length]);
            pplIndex++;
          } else {
            dayLabels.push('Rest');
          }
        }
        break;
        
      case 'UL':
        // Upper/Lower rotation
        const ulCycle = ['Upper', 'Lower'] as DayLabel[];
        let ulIndex = 0;
        for (let i = 0; i < 7; i++) {
          if (weeklyPattern[i] === 'W') {
            dayLabels.push(ulCycle[ulIndex % ulCycle.length]);
            ulIndex++;
          } else {
            dayLabels.push('Rest');
          }
        }
        break;
        
      case 'FB':
        // Full Body
        for (let i = 0; i < 7; i++) {
          if (weeklyPattern[i] === 'W') {
            dayLabels.push('Full');
          } else {
            dayLabels.push('Rest');
          }
        }
        break;
    }
    
    // Create schedule entries for each day
    dayLabels.forEach((label, index) => {
      if (label === 'Rest') {
        schedule.push({
          week,
          dayIndex: index + 1,
          label: 'Rest',
          isActivation: false,
          isRest: true,
          exercises: [],
          trainingStyleId: undefined,
        });
      } else {
        const muscles = getMusclesForDayLabel(label);
        const availableExercises = getExercisesByMuscles(muscles);
        
        // Select 4-6 exercises per day
        const exerciseCount = Math.min(6, Math.max(4, availableExercises.length));
        const selectedExercises = availableExercises
          .sort(() => Math.random() - 0.5)
          .slice(0, exerciseCount);
        
        // Get training style for this day
        const trainingStyleId = getRotatedTrainingStyle(index);
        
        // Get default coaching note for this training style
        const defaultNote = getDefaultCoachingNote(trainingStyleId);
        
        // Map exercises with default planNote
        const exercisesWithNotes = selectedExercises.map(ex => ({
          exerciseId: ex.id,
          planNote: defaultNote, // Apply default coaching note
        }));
        
        schedule.push({
          week,
          dayIndex: index + 1,
          label,
          isActivation: false,
          isRest: false,
          exercises: exercisesWithNotes,
          trainingStyleId,
        });
      }
    });
  }
  
  return schedule;
}

/**
 * Get recommended exercises for a day type
 */
export function getRecommendedExercises(label: DayLabel, count: number = 6): ExerciseTemplate[] {
  const muscles = getMusclesForDayLabel(label);
  const availableExercises = getExercisesByMuscles(muscles);
  
  // Prioritize compound movements
  const compound = availableExercises.filter(ex => ex.style_tag === 'compound');
  const isolation = availableExercises.filter(ex => ex.style_tag === 'isolation');
  
  const selected: ExerciseTemplate[] = [];
  
  // Add 3-4 compound movements
  const compoundCount = Math.min(4, compound.length, Math.ceil(count * 0.6));
  selected.push(...compound.slice(0, compoundCount));
  
  // Fill remaining with isolation
  const remaining = count - selected.length;
  selected.push(...isolation.slice(0, remaining));
  
  return selected;
}
