
import { ExerciseTemplate, MuscleGroup } from '@/types/workout';
import { bfrExercises } from '@/data/bfrExercises';

/**
 * Determines if an exercise is an accessory exercise based on muscle group and style tag.
 * 
 * ACCESSORY MAPPING GUIDELINE (for BFR integration):
 * Treat these primary_muscle_group values as likely accessories:
 * - "Biceps", "Triceps", "Calves", "Delts" (isolation), "Abs"
 * 
 * On Push and Pull days, when looking for accessory exercises to tag with BFR suggestions,
 * prioritise those groups.
 * 
 * Accessory exercises are generally non-primary, isolation, or smaller-muscle movements:
 * - Push days: triceps isolation, lateral raises, flyes
 * - Pull days: curls, rear delt raises, shrugs
 * - Leg days: leg extensions, hamstring curls, calf raises
 */
export function isAccessoryExercise(exercise: ExerciseTemplate): boolean {
  // Isolation exercises are always accessories
  if (exercise.style_tag === 'isolation') {
    return true;
  }

  // Specific muscle groups that are typically accessory work
  // These are the primary targets for BFR integration
  const accessoryMuscleGroups: MuscleGroup[] = [
    'Triceps',
    'Biceps',
    'Traps',
    'Calves',
  ];

  if (accessoryMuscleGroups.includes(exercise.primary_muscle_group)) {
    return true;
  }

  // Specific exercises that are accessories even if compound
  const accessoryExerciseNames = [
    'leg extension',
    'leg curl',
    'calf raise',
    'lateral raise',
    'flye',
    'fly',
    'shrug',
    'curl',
    'pushdown',
    'tricep',
    'bicep',
  ];

  const exerciseNameLower = exercise.name.toLowerCase();
  return accessoryExerciseNames.some(name => exerciseNameLower.includes(name));
}

/**
 * Determines the limb type (Upper/Lower) based on the exercise's primary muscle group.
 */
export function getExerciseLimbType(exercise: ExerciseTemplate): 'Upper' | 'Lower' {
  const lowerBodyMuscles: MuscleGroup[] = ['Quads', 'Hamstrings', 'Calves'];
  
  if (lowerBodyMuscles.includes(exercise.primary_muscle_group)) {
    return 'Lower';
  }
  
  return 'Upper';
}

/**
 * Determines the limb type based on workout day type.
 */
export function getDayTypeLimbType(dayType: string): 'Upper' | 'Lower' {
  if (dayType === 'Legs') {
    return 'Lower';
  }
  return 'Upper';
}

/**
 * Gets BFR complement exercises for a workout day.
 * In COMPLEMENT mode, BFR exercises are added as finishers focusing on 2 muscles from that day.
 * 
 * @param dayType - The workout day type (Push, Pull, Legs)
 * @returns Array of 2 BFR exercises suitable for the day
 */
export function getBFRComplementExercises(dayType: 'Push' | 'Pull' | 'Legs') {
  const limbType = getDayTypeLimbType(dayType);
  
  // Filter BFR exercises by limb type
  const suitableExercises = bfrExercises.filter(ex => {
    if (limbType === 'Lower') {
      return ex.body_focus === 'legs';
    } else {
      return ex.body_focus === 'arms' || ex.body_focus === 'upper_body';
    }
  });

  // Select 2 exercises based on day type
  let selectedExercises: typeof bfrExercises = [];

  if (dayType === 'Push') {
    // Push day: Focus on chest/shoulders and triceps
    const chestShoulder = suitableExercises.find(ex => 
      ex.name.toLowerCase().includes('chest') || 
      ex.name.toLowerCase().includes('shoulder') ||
      ex.name.toLowerCase().includes('push')
    );
    const triceps = suitableExercises.find(ex => 
      ex.name.toLowerCase().includes('tricep')
    );
    
    if (chestShoulder) selectedExercises.push(chestShoulder);
    if (triceps) selectedExercises.push(triceps);
  } else if (dayType === 'Pull') {
    // Pull day: Focus on back/biceps
    const biceps = suitableExercises.find(ex => 
      ex.name.toLowerCase().includes('bicep') || 
      ex.name.toLowerCase().includes('curl')
    );
    const back = suitableExercises.find(ex => 
      ex.name.toLowerCase().includes('hammer')
    );
    
    if (biceps) selectedExercises.push(biceps);
    if (back) selectedExercises.push(back);
  } else if (dayType === 'Legs') {
    // Legs day: Focus on quads and hamstrings/calves
    const quads = suitableExercises.find(ex => 
      ex.name.toLowerCase().includes('squat') || 
      ex.name.toLowerCase().includes('extension')
    );
    const hamsCalves = suitableExercises.find(ex => 
      ex.name.toLowerCase().includes('curl') || 
      ex.name.toLowerCase().includes('calf')
    );
    
    if (quads) selectedExercises.push(quads);
    if (hamsCalves) selectedExercises.push(hamsCalves);
  }

  // If we don't have 2 exercises, fill with any suitable ones
  while (selectedExercises.length < 2 && suitableExercises.length > 0) {
    const remaining = suitableExercises.filter(ex => !selectedExercises.includes(ex));
    if (remaining.length > 0) {
      selectedExercises.push(remaining[0]);
    } else {
      break;
    }
  }

  return selectedExercises.slice(0, 2);
}

/**
 * Get BFR exercises for a specific workout day
 * @param workoutDayId - Workout day ID (e.g., 'w1_push')
 * @param userSettings - User settings object (to check BFR mode)
 * @returns Array of BFR exercises as ExerciseTemplate objects
 */
export function getBfrExercisesForWorkout(
  workoutDayId: string,
  userSettings: any
): ExerciseTemplate[] {
  // Parse workout day ID to determine day type
  const match = workoutDayId.match(/^w(\d+)_(push|pull|legs)$/i);
  if (!match) {
    console.log(`Invalid workout day ID for BFR: ${workoutDayId}`);
    return [];
  }

  const dayTypeRaw = match[2];
  const dayType = dayTypeRaw.charAt(0).toUpperCase() + dayTypeRaw.slice(1).toLowerCase() as 'Push' | 'Pull' | 'Legs';

  console.log(`Getting BFR exercises for: ${workoutDayId}, dayType: ${dayType}`);

  // Get BFR complement exercises
  const bfrExercisesList = getBFRComplementExercises(dayType);

  // Convert BFR exercises to ExerciseTemplate format
  const exerciseTemplates: ExerciseTemplate[] = bfrExercisesList.map(bfrEx => ({
    id: bfrEx.id,
    name: bfrEx.name,
    primary_muscle_group: 'Full Body', // BFR exercises don't have a specific muscle group in the type
    default_sets: bfrEx.sets,
    default_reps: bfrEx.reps,
    style_tag: 'bfr',
    animation_type: 'gif',
    animation_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
    notes: bfrEx.notes,
  }));

  console.log(`Returning ${exerciseTemplates.length} BFR exercises`);

  return exerciseTemplates;
}
