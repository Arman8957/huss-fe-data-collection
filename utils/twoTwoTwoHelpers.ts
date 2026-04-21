
// ============================================================
// 2-2-2 QUICK-FIT PROGRAM HELPERS
// ============================================================
// Helper functions for the 2-2-2 Quick-Fit Program
// ============================================================

import { twoTwoTwoProgram } from '@/data/programs/twoTwoTwoProgram';
import { DayOfWeek } from '@/types/workout';

export interface TwoTwoTwoWorkoutDay {
  workoutId: string;
  workoutType: 'A' | 'B';
  title: string;
  tagline: string;
  exercises: {
    name: string;
    sets: number;
    reps: string;
    cue?: string;
  }[];
  dayOfWeek: string;
}

/**
 * Generate the weekly plan for the 2-2-2 program
 * @param preferredDays - Optional array of preferred training days (e.g., ['Tuesday', 'Friday'])
 * @returns Array of workout days for the week
 */
export function getTwoTwoTwoWeeklyPlan(
  preferredDays?: string[]
): TwoTwoTwoWorkoutDay[] {
  const days = preferredDays && preferredDays.length >= 2
    ? preferredDays
    : twoTwoTwoProgram.suggestedDays;

  const workoutA: TwoTwoTwoWorkoutDay = {
    workoutId: '222-A',
    workoutType: 'A',
    title: '2-2-2 Quick-Fit – Workout A',
    tagline: '4 movement patterns · 2 sets each · High effort',
    exercises: twoTwoTwoProgram.structure[0].exercises,
    dayOfWeek: days[0],
  };

  const workoutB: TwoTwoTwoWorkoutDay = {
    workoutId: '222-B',
    workoutType: 'B',
    title: '2-2-2 Quick-Fit – Workout B',
    tagline: '4 movement patterns · 2 sets each · High effort',
    exercises: twoTwoTwoProgram.structure[1].exercises,
    dayOfWeek: days[1],
  };

  return [workoutA, workoutB];
}

/**
 * Get the current workout for today based on the day of the week
 * @param currentDayOfWeek - Current day of the week (e.g., 'Tuesday')
 * @param preferredDays - Optional array of preferred training days
 * @returns The workout for today, or null if it's a rest day
 */
export function getTodayTwoTwoTwoWorkout(
  currentDayOfWeek: string,
  preferredDays?: string[]
): TwoTwoTwoWorkoutDay | null {
  const weeklyPlan = getTwoTwoTwoWeeklyPlan(preferredDays);
  
  const todayWorkout = weeklyPlan.find(
    workout => workout.dayOfWeek.toLowerCase() === currentDayOfWeek.toLowerCase()
  );

  return todayWorkout || null;
}

/**
 * Get the next scheduled workout
 * @param currentDayOfWeek - Current day of the week
 * @param preferredDays - Optional array of preferred training days
 * @returns The next workout and days until it
 */
export function getNextTwoTwoTwoWorkout(
  currentDayOfWeek: string,
  preferredDays?: string[]
): { workout: TwoTwoTwoWorkoutDay; daysUntil: number } | null {
  const weeklyPlan = getTwoTwoTwoWeeklyPlan(preferredDays);
  const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  
  const currentDayIndex = daysOfWeek.findIndex(
    day => day.toLowerCase() === currentDayOfWeek.toLowerCase()
  );

  if (currentDayIndex === -1) return null;

  // Find the next workout day
  for (let i = 1; i <= 7; i++) {
    const nextDayIndex = (currentDayIndex + i) % 7;
    const nextDay = daysOfWeek[nextDayIndex];
    
    const nextWorkout = weeklyPlan.find(
      workout => workout.dayOfWeek.toLowerCase() === nextDay.toLowerCase()
    );

    if (nextWorkout) {
      return {
        workout: nextWorkout,
        daysUntil: i,
      };
    }
  }

  return null;
}

/**
 * Check if the user should increase weight based on previous sessions
 * @param previousSessions - Array of previous session logs for an exercise
 * @param targetReps - Target rep range (e.g., "6-10")
 * @returns True if the user should increase weight
 */
export function shouldIncreaseWeight(
  previousSessions: Array<{ reps: number; weight: number }[]>,
  targetReps: string
): boolean {
  if (previousSessions.length < 2) return false;

  // Parse target reps (e.g., "6-10" -> max is 10)
  const match = targetReps.match(/(\d+)[-–](\d+)/);
  if (!match) return false;

  const maxReps = parseInt(match[2], 10);

  // Check last two sessions
  const lastSession = previousSessions[previousSessions.length - 1];
  const secondLastSession = previousSessions[previousSessions.length - 2];

  // Both sessions must have 2 sets
  if (lastSession.length < 2 || secondLastSession.length < 2) return false;

  // Check if both sets in both sessions hit the top of the rep range
  const lastSessionHitMax = lastSession.every(set => set.reps >= maxReps);
  const secondLastSessionHitMax = secondLastSession.every(set => set.reps >= maxReps);

  return lastSessionHitMax && secondLastSessionHitMax;
}

/**
 * Get progression hint message
 * @param exerciseName - Name of the exercise
 * @returns Progression hint message
 */
export function getProgressionHint(exerciseName: string): string {
  return `Great work on ${exerciseName}! You've owned this weight two sessions in a row. Next time, increase the load slightly (2.5-5kg / 5-10lb).`;
}

/**
 * Check if the user completed only 1 set for an exercise
 * @param completedSets - Number of completed sets
 * @returns True if only 1 set was completed
 */
export function hasIncompleteSets(completedSets: number): boolean {
  return completedSets === 1;
}

/**
 * Get the incomplete sets warning message
 * @returns Warning message
 */
export function getIncompleteSetsWarning(): string {
  return 'The 2-2-2 method works best with 2 hard sets per exercise. Are you sure you want to finish with just 1 set?';
}

/**
 * Get the add exercise warning message
 * @returns Warning message
 */
export function getAddExerciseWarning(): string {
  return 'The 2-2-2 Program is designed to stay minimal. Adding extra exercises may reduce recovery. Continue?';
}

/**
 * Get the first-time education content
 * @returns Education content
 */
export function getFirstTimeEducation(): {
  title: string;
  bullets: string[];
  buttonText: string;
} {
  return {
    title: 'How the 2-2-2 Quick-Fit Program Works',
    bullets: [
      '2 workouts per week (A and B).',
      '2 compound exercises per workout.',
      '2 intense working sets per exercise, taken near muscular fatigue.',
      'When you hit the top of the rep range for 2 sessions in a row, increase the weight slightly.',
    ],
    buttonText: 'Got it – Start Workout',
  };
}

/**
 * Get all available days of the week
 * @returns Array of day names
 */
export function getAllDaysOfWeek(): DayOfWeek[] {
  return ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
}

/**
 * Calculate 2-2-2 consistency metric
 * @param completedSessions - Number of completed 2-2-2 sessions
 * @param weeksActive - Number of weeks the program has been active
 * @returns Consistency percentage and completed/planned ratio
 */
export function calculate222Consistency(
  completedSessions: number,
  weeksActive: number
): { percentage: number; completed: number; planned: number } {
  const planned = weeksActive * 2; // 2 sessions per week
  const percentage = planned > 0 ? Math.round((completedSessions / planned) * 100) : 0;
  
  return {
    percentage,
    completed: completedSessions,
    planned,
  };
}
