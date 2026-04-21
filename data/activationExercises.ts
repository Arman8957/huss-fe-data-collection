
// ============================================================
// MUSCLE ACTIVATION EXERCISES
// ============================================================
// These exercises are used for Programs 2 and 3 to provide
// muscle activation sets before the main workout.
// 
// ACTIVATION LOGIC FOR 10-WEEK MONSTER CONFUSION:
// - Push days: Add 2 exercises from PULL day (antagonist activation)
// - Pull days: Add 2 exercises from PUSH day (antagonist activation)
// - Legs days: Add 2 exercises from LEGS day (same muscle activation)
// ============================================================

import { ExerciseTemplate } from '@/types/workout';

// Activation exercises for Push days (Chest + Shoulders + Triceps)
export const pushActivationExercises: ExerciseTemplate[] = [
  // Chest exercises
  {
    id: 'act_pushup',
    name: 'Push-Up (Activation)',
    primary_muscle_group: 'Chest',
    default_sets: 3,
    default_reps: '10-12',
    style_tag: 'activation',
    animation_type: 'gif',
    animation_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
    notes: '2-3 sets, 10-12 reps, 30-60s rest. Bodyweight or light resistance.',
  },
  {
    id: 'act_cable_fly',
    name: 'Cable Fly (Activation)',
    primary_muscle_group: 'Chest',
    default_sets: 3,
    default_reps: '10-12',
    style_tag: 'activation',
    animation_type: 'gif',
    animation_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
    notes: '2-3 sets, 10-12 reps, 30-60s rest. Light weight, focus on activation.',
  },
  {
    id: 'act_dumbbell_press',
    name: 'Dumbbell Press (Activation)',
    primary_muscle_group: 'Chest',
    default_sets: 3,
    default_reps: '10-12',
    style_tag: 'activation',
    animation_type: 'gif',
    animation_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
    notes: '2-3 sets, 10-12 reps, 30-60s rest. Light weight, focus on activation.',
  },
  // Shoulders exercises
  {
    id: 'act_lateral_raise',
    name: 'Lateral Raise (Activation)',
    primary_muscle_group: 'Shoulders',
    default_sets: 3,
    default_reps: '10-12',
    style_tag: 'activation',
    animation_type: 'gif',
    animation_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
    notes: '2-3 sets, 10-12 reps, 30-60s rest. Light weight, focus on activation.',
  },
  {
    id: 'act_front_raise',
    name: 'Front Raise (Activation)',
    primary_muscle_group: 'Shoulders',
    default_sets: 3,
    default_reps: '10-12',
    style_tag: 'activation',
    animation_type: 'gif',
    animation_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
    notes: '2-3 sets, 10-12 reps, 30-60s rest. Light weight, focus on activation.',
  },
  {
    id: 'act_rear_delt_fly',
    name: 'Rear Delt Fly (Activation)',
    primary_muscle_group: 'Shoulders',
    default_sets: 3,
    default_reps: '10-12',
    style_tag: 'activation',
    animation_type: 'gif',
    animation_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
    notes: '2-3 sets, 10-12 reps, 30-60s rest. Light weight, focus on activation.',
  },
  // Triceps exercises
  {
    id: 'act_triceps_pushdown',
    name: 'Triceps Pushdown (Activation)',
    primary_muscle_group: 'Triceps',
    default_sets: 3,
    default_reps: '10-12',
    style_tag: 'activation',
    animation_type: 'gif',
    animation_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
    notes: '2-3 sets, 10-12 reps, 30-60s rest. Light weight, focus on activation.',
  },
  {
    id: 'act_overhead_extension',
    name: 'Overhead Extension (Activation)',
    primary_muscle_group: 'Triceps',
    default_sets: 3,
    default_reps: '10-12',
    style_tag: 'activation',
    animation_type: 'gif',
    animation_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
    notes: '2-3 sets, 10-12 reps, 30-60s rest. Light weight, focus on activation.',
  },
  {
    id: 'act_dips',
    name: 'Dips (Activation)',
    primary_muscle_group: 'Triceps',
    default_sets: 3,
    default_reps: '10-12',
    style_tag: 'activation',
    animation_type: 'gif',
    animation_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
    notes: '2-3 sets, 10-12 reps, 30-60s rest. Bodyweight or assisted.',
  },
];

// Activation exercises for Pull days (Back + Biceps)
export const pullActivationExercises: ExerciseTemplate[] = [
  // Back exercises
  {
    id: 'act_lat_pulldown',
    name: 'Lat Pulldown (Activation)',
    primary_muscle_group: 'Back',
    default_sets: 3,
    default_reps: '10-12',
    style_tag: 'activation',
    animation_type: 'gif',
    animation_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
    notes: '2-3 sets, 10-12 reps, 30-60s rest. Light weight, focus on activation.',
  },
  {
    id: 'act_cable_row',
    name: 'Cable Row (Activation)',
    primary_muscle_group: 'Back',
    default_sets: 3,
    default_reps: '10-12',
    style_tag: 'activation',
    animation_type: 'gif',
    animation_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
    notes: '2-3 sets, 10-12 reps, 30-60s rest. Light weight, focus on activation.',
  },
  {
    id: 'act_face_pull',
    name: 'Face Pull (Activation)',
    primary_muscle_group: 'Back',
    default_sets: 3,
    default_reps: '10-12',
    style_tag: 'activation',
    animation_type: 'gif',
    animation_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
    notes: '2-3 sets, 10-12 reps, 30-60s rest. Light weight, focus on rear delts and upper back.',
  },
  // Biceps exercises
  {
    id: 'act_dumbbell_curl',
    name: 'Dumbbell Curl (Activation)',
    primary_muscle_group: 'Biceps',
    default_sets: 3,
    default_reps: '10-12',
    style_tag: 'activation',
    animation_type: 'gif',
    animation_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
    notes: '2-3 sets, 10-12 reps, 30-60s rest. Light weight, focus on activation.',
  },
  {
    id: 'act_hammer_curl',
    name: 'Hammer Curl (Activation)',
    primary_muscle_group: 'Biceps',
    default_sets: 3,
    default_reps: '10-12',
    style_tag: 'activation',
    animation_type: 'gif',
    animation_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
    notes: '2-3 sets, 10-12 reps, 30-60s rest. Light weight, focus on activation.',
  },
  {
    id: 'act_cable_curl',
    name: 'Cable Curl (Activation)',
    primary_muscle_group: 'Biceps',
    default_sets: 3,
    default_reps: '10-12',
    style_tag: 'activation',
    animation_type: 'gif',
    animation_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
    notes: '2-3 sets, 10-12 reps, 30-60s rest. Light weight, focus on activation.',
  },
];

// Activation exercises for Legs days (Quads + Hamstrings + Calves)
export const legsActivationExercises: ExerciseTemplate[] = [
  // Quads exercises
  {
    id: 'act_bodyweight_squat',
    name: 'Bodyweight Squat (Activation)',
    primary_muscle_group: 'Quads',
    default_sets: 3,
    default_reps: '10-12',
    style_tag: 'activation',
    animation_type: 'gif',
    animation_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
    notes: '2-3 sets, 10-12 reps, 30-60s rest. Bodyweight or light resistance.',
  },
  {
    id: 'act_leg_extension',
    name: 'Leg Extension (Activation)',
    primary_muscle_group: 'Quads',
    default_sets: 3,
    default_reps: '10-12',
    style_tag: 'activation',
    animation_type: 'gif',
    animation_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
    notes: '2-3 sets, 10-12 reps, 30-60s rest. Light weight, focus on activation.',
  },
  {
    id: 'act_walking_lunge',
    name: 'Walking Lunge (Activation)',
    primary_muscle_group: 'Quads',
    default_sets: 3,
    default_reps: '10-12',
    style_tag: 'activation',
    animation_type: 'gif',
    animation_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
    notes: '2-3 sets, 10-12 reps per leg, 30-60s rest. Bodyweight or light dumbbells.',
  },
  // Hamstrings exercises
  {
    id: 'act_leg_curl',
    name: 'Leg Curl (Activation)',
    primary_muscle_group: 'Hamstrings',
    default_sets: 3,
    default_reps: '10-12',
    style_tag: 'activation',
    animation_type: 'gif',
    animation_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
    notes: '2-3 sets, 10-12 reps, 30-60s rest. Light weight, focus on activation.',
  },
  {
    id: 'act_glute_bridge',
    name: 'Glute Bridge (Activation)',
    primary_muscle_group: 'Hamstrings',
    default_sets: 3,
    default_reps: '10-12',
    style_tag: 'activation',
    animation_type: 'gif',
    animation_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
    notes: '2-3 sets, 10-12 reps, 30-60s rest. Bodyweight or light resistance.',
  },
  {
    id: 'act_romanian_deadlift',
    name: 'Romanian Deadlift (Activation)',
    primary_muscle_group: 'Hamstrings',
    default_sets: 3,
    default_reps: '10-12',
    style_tag: 'activation',
    animation_type: 'gif',
    animation_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
    notes: '2-3 sets, 10-12 reps, 30-60s rest. Light weight, focus on hamstring stretch.',
  },
  // Calves exercises
  {
    id: 'act_calf_raise',
    name: 'Calf Raise (Activation)',
    primary_muscle_group: 'Calves',
    default_sets: 3,
    default_reps: '15-20',
    style_tag: 'activation',
    animation_type: 'gif',
    animation_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
    notes: '2-3 sets, 15-20 reps, 30-60s rest. Bodyweight or light weight.',
  },
  {
    id: 'act_seated_calf_raise',
    name: 'Seated Calf Raise (Activation)',
    primary_muscle_group: 'Calves',
    default_sets: 3,
    default_reps: '15-20',
    style_tag: 'activation',
    animation_type: 'gif',
    animation_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
    notes: '2-3 sets, 15-20 reps, 30-60s rest. Light weight, focus on activation.',
  },
  {
    id: 'act_jump_squat',
    name: 'Jump Squat (Activation)',
    primary_muscle_group: 'Quads',
    default_sets: 3,
    default_reps: '8-10',
    style_tag: 'activation',
    animation_type: 'gif',
    animation_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
    notes: '2-3 sets, 8-10 reps, 30-60s rest. Explosive bodyweight movement.',
  },
];

/**
 * Get activation exercises for a specific day type and week
 * Rotates exercises weekly to provide variety
 * 
 * CORRECTED LOGIC FOR 10-WEEK MONSTER CONFUSION:
 * - Push days: Get 2 exercises from PULL day (antagonist activation)
 * - Pull days: Get 2 exercises from PUSH day (antagonist activation)
 * - Legs days: Get 2 exercises from LEGS day (same muscle activation)
 */
export function getActivationExercises(
  dayType: 'Push' | 'Pull' | 'Legs',
  weekNumber: number
): ExerciseTemplate[] {
  if (dayType === 'Push') {
    // Push days: Add 2 exercises from PULL day (antagonist activation)
    // 1 Back + 1 Biceps
    const backIndex = (weekNumber - 1) % pullActivationExercises.filter(e => e.primary_muscle_group === 'Back').length;
    const bicepsIndex = (weekNumber - 1) % pullActivationExercises.filter(e => e.primary_muscle_group === 'Biceps').length;
    
    const backExercises = pullActivationExercises.filter(e => e.primary_muscle_group === 'Back');
    const bicepsExercises = pullActivationExercises.filter(e => e.primary_muscle_group === 'Biceps');
    
    return [
      backExercises[backIndex],
      bicepsExercises[bicepsIndex],
    ];
  }

  if (dayType === 'Pull') {
    // Pull days: Add 2 exercises from PUSH day (antagonist activation)
    // 1 Chest + 1 Triceps
    const chestIndex = (weekNumber - 1) % pushActivationExercises.filter(e => e.primary_muscle_group === 'Chest').length;
    const tricepsIndex = (weekNumber - 1) % pushActivationExercises.filter(e => e.primary_muscle_group === 'Triceps').length;
    
    const chestExercises = pushActivationExercises.filter(e => e.primary_muscle_group === 'Chest');
    const tricepsExercises = pushActivationExercises.filter(e => e.primary_muscle_group === 'Triceps');
    
    return [
      chestExercises[chestIndex],
      tricepsExercises[tricepsIndex],
    ];
  }

  if (dayType === 'Legs') {
    // Legs days: Add 2 exercises from LEGS day (same muscle activation)
    // 1 Quads + 1 Hamstrings
    const quadsIndex = (weekNumber - 1) % legsActivationExercises.filter(e => e.primary_muscle_group === 'Quads').length;
    const hamstringsIndex = (weekNumber - 1) % legsActivationExercises.filter(e => e.primary_muscle_group === 'Hamstrings').length;
    
    const quadsExercises = legsActivationExercises.filter(e => e.primary_muscle_group === 'Quads');
    const hamstringsExercises = legsActivationExercises.filter(e => e.primary_muscle_group === 'Hamstrings');
    
    return [
      quadsExercises[quadsIndex],
      hamstringsExercises[hamstringsIndex],
    ];
  }

  return [];
}
