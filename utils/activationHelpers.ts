
// utils/activationHelpers.ts
// Helper functions for retrieving activation exercises for workout sessions

import { ExerciseTemplate } from '@/types/workout';
import { getActivationExercises } from '@/data/activationExercises';

/**
 * Get activation exercises for a specific workout day.
 * 
 * Activation exercises are antagonist muscle exercises performed before the main workout
 * to warm up and activate the target muscles.
 * 
 * ACTIVATION LOGIC:
 * - Push days: Add 2 exercises from PULL day (antagonist activation)
 * - Pull days: Add 2 exercises from PUSH day (antagonist activation)
 * - Legs days: Add 2 exercises from LEGS day (same muscle activation)
 * 
 * @param workoutDayId - Workout day ID (e.g., 'w1_push', 'w5_legs')
 * @param userSettings - User settings object (to check if activation is enabled)
 * @returns Array of 2 activation exercises for the workout day
 * 
 * @example
 * const activationExercises = getActivationExercisesForWorkout('w1_push', userSettings);
 * // Returns 2 pull exercises for antagonist activation on push day
 */
export function getActivationExercisesForWorkout(
  workoutDayId: string,
  userSettings: { selectedProgram?: string }
): ExerciseTemplate[] {
  // Parse workout day ID to determine week and day type
  const match = workoutDayId.match(/^w(\d+)_(push|pull|legs)$/i);
  if (!match) {
    console.log(`Invalid workout day ID for activation: ${workoutDayId}`);
    return [];
  }

  const weekNumber = parseInt(match[1], 10);
  const dayTypeRaw = match[2];
  const dayType = dayTypeRaw.charAt(0).toUpperCase() + dayTypeRaw.slice(1).toLowerCase() as 'Push' | 'Pull' | 'Legs';

  console.log(`Getting activation exercises for: ${workoutDayId}, week: ${weekNumber}, dayType: ${dayType}`);

  // Get activation exercises using the existing function
  const activationExercises = getActivationExercises(dayType, weekNumber);

  console.log(`Returning ${activationExercises.length} activation exercises`);

  return activationExercises;
}
