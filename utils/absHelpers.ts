
import { AbsExercise, AbsScheduleMode, AbsCategory } from '@/types/workout';
import { absExercises } from '@/data/absExercises';

/**
 * Get required categories for each workout day
 * NEW REQUIREMENT: Every workout day with abs must have:
 * - 1 Lower abs exercise
 * - 1 Upper abs exercise
 * - 1 Obliques exercise
 * - 1 Ab Roller (FullCore) exercise
 * 
 * @param mode - Abs schedule mode
 * @param dayIndex - Day index within the week (0 = Day 1, 1 = Day 3, 2 = Day 5)
 * @returns Array of required categories
 */
export function getRequiredAbsCategories(mode: AbsScheduleMode, dayIndex: number): AbsCategory[] {
  if (mode === 'none') return [];
  
  // For both 2-day and 3-day modes, each workout day gets the same 4 exercises
  if (mode === 'D1_3') {
    // 2-day plan: Day 1 (Push) and Day 5 (Legs) both get all 4 categories
    // dayIndex 0 = Push (Day 1), dayIndex 2 = Legs (Day 5)
    if (dayIndex === 0 || dayIndex === 2) {
      return ['Lower', 'Upper', 'Obliques', 'FullCore'];
    }
    return [];
  }
  
  if (mode === 'D1_3_5') {
    // 3-day plan: Day 1, Day 3, and Day 5 all get all 4 categories
    if (dayIndex === 0 || dayIndex === 1 || dayIndex === 2) {
      return ['Lower', 'Upper', 'Obliques', 'FullCore'];
    }
    return [];
  }
  
  return [];
}

/**
 * Select multiple abs exercises based on required categories and used exercises
 * @param requiredCategories - Array of required categories
 * @param usedExerciseIds - Array of exercise IDs already used this week
 * @param weekNumber - Week number for deterministic selection
 * @param dayIndex - Day index for deterministic selection
 * @returns Array of selected abs exercises
 */
export function selectAbsExercises(
  requiredCategories: AbsCategory[],
  usedExerciseIds: string[],
  weekNumber: number,
  dayIndex: number
): AbsExercise[] {
  if (requiredCategories.length === 0) return [];
  
  const selectedExercises: AbsExercise[] = [];
  const localUsedIds = [...usedExerciseIds];
  
  // Filter available exercises (not used this week)
  let availableExercises = absExercises.filter(
    ex => !localUsedIds.includes(ex.id)
  );
  
  // Select one exercise for each required category
  for (let i = 0; i < requiredCategories.length; i++) {
    const category = requiredCategories[i];
    
    // Get exercises matching this category that haven't been used
    const matchingExercises = availableExercises.filter(ex => ex.category === category);
    
    if (matchingExercises.length > 0) {
      // Use deterministic selection based on week, day, and category index
      const seed = weekNumber * 100 + dayIndex * 10 + i;
      const selectedIndex = seed % matchingExercises.length;
      const selectedExercise = matchingExercises[selectedIndex];
      
      selectedExercises.push(selectedExercise);
      localUsedIds.push(selectedExercise.id);
      
      // Update available exercises to exclude the one we just selected
      availableExercises = availableExercises.filter(ex => ex.id !== selectedExercise.id);
    } else {
      // Fallback: if no exercises available in this category, try to find any unused exercise
      console.log(`Warning: No available exercises for category ${category}, using fallback`);
      if (availableExercises.length > 0) {
        const seed = weekNumber * 100 + dayIndex * 10 + i;
        const selectedIndex = seed % availableExercises.length;
        const selectedExercise = availableExercises[selectedIndex];
        
        selectedExercises.push(selectedExercise);
        localUsedIds.push(selectedExercise.id);
        availableExercises = availableExercises.filter(ex => ex.id !== selectedExercise.id);
      } else {
        // Last resort: pick from all exercises in the category, even if used
        const allCategoryExercises = absExercises.filter(ex => ex.category === category);
        if (allCategoryExercises.length > 0) {
          const seed = weekNumber * 100 + dayIndex * 10 + i;
          const selectedIndex = seed % allCategoryExercises.length;
          const selectedExercise = allCategoryExercises[selectedIndex];
          selectedExercises.push(selectedExercise);
          console.log(`Using already-used exercise: ${selectedExercise.name}`);
        }
      }
    }
  }
  
  console.log(`Selected ${selectedExercises.length} abs exercises for week ${weekNumber}, day ${dayIndex}:`, selectedExercises.map(e => e.name));
  
  return selectedExercises;
}

/**
 * Select a single abs exercise (backward compatibility)
 * @param requiredCategories - Array of required categories
 * @param usedExerciseIds - Array of exercise IDs already used this week
 * @param weekNumber - Week number for deterministic selection
 * @param dayIndex - Day index for deterministic selection
 * @returns Selected abs exercise or null
 */
export function selectAbsExercise(
  requiredCategories: AbsCategory[],
  usedExerciseIds: string[],
  weekNumber: number,
  dayIndex: number
): AbsExercise | null {
  const exercises = selectAbsExercises(requiredCategories, usedExerciseIds, weekNumber, dayIndex);
  return exercises.length > 0 ? exercises[0] : null;
}

/**
 * Get abs exercises for a specific workout day
 * @param workoutDayId - Workout day ID (e.g., 'w1_push')
 * @param mode - Abs schedule mode
 * @param usedExerciseIds - Array of exercise IDs already used this week
 * @returns Array of selected abs exercises
 */
export function getAbsExercisesForWorkout(
  workoutDayId: string,
  mode: AbsScheduleMode,
  usedExerciseIds: string[]
): AbsExercise[] {
  if (mode === 'none') return [];
  
  // Parse workout day ID to determine week and day type
  const match = workoutDayId.match(/^w(\d+)_(push|pull|legs)$/i);
  if (!match) {
    console.log(`Invalid workout day ID: ${workoutDayId}`);
    return [];
  }
  
  const weekNumber = parseInt(match[1], 10);
  const dayType = match[2].toLowerCase();
  
  // Map day type to day index
  let dayIndex = 0;
  if (dayType === 'push') dayIndex = 0; // Day 1
  else if (dayType === 'pull') dayIndex = 1; // Day 3
  else if (dayType === 'legs') dayIndex = 2; // Day 5
  
  console.log(`Getting abs for workout: ${workoutDayId}, mode: ${mode}, dayIndex: ${dayIndex}`);
  
  // Check if this day should have abs based on mode
  if (mode === 'D1_3') {
    // 2-day mode: Only Day 1 (Push) and Day 5 (Legs)
    if (dayIndex !== 0 && dayIndex !== 2) {
      console.log(`Day ${dayIndex} (${dayType}) not scheduled for abs in D1_3 mode`);
      return [];
    }
  } else if (mode === 'D1_3_5') {
    // 3-day mode: Day 1, 3, and 5
    if (dayIndex > 2) {
      console.log(`Day ${dayIndex} (${dayType}) not scheduled for abs in D1_3_5 mode`);
      return [];
    }
  }
  
  const requiredCategories = getRequiredAbsCategories(mode, dayIndex);
  console.log(`Required categories for day ${dayIndex}:`, requiredCategories);
  
  const exercises = selectAbsExercises(requiredCategories, usedExerciseIds, weekNumber, dayIndex);
  console.log(`Returning ${exercises.length} abs exercises`);
  
  return exercises;
}

/**
 * Get single abs exercise for a specific workout day (backward compatibility)
 * @param workoutDayId - Workout day ID (e.g., 'w1_push')
 * @param mode - Abs schedule mode
 * @param usedExerciseIds - Array of exercise IDs already used this week
 * @returns Selected abs exercise or null
 */
export function getAbsExerciseForWorkout(
  workoutDayId: string,
  mode: AbsScheduleMode,
  usedExerciseIds: string[]
): AbsExercise | null {
  const exercises = getAbsExercisesForWorkout(workoutDayId, mode, usedExerciseIds);
  return exercises.length > 0 ? exercises[0] : null;
}

/**
 * Get abs schedule description
 * @param mode - Abs schedule mode
 * @returns Human-readable description
 */
export function getAbsScheduleDescription(mode: AbsScheduleMode): string {
  switch (mode) {
    case 'none':
      return 'No abs training';
    case 'D1_3':
      return '2 days per week (Day 1 & 5) - 4 exercises per day';
    case 'D1_3_5':
      return '3 days per week (Day 1, 3 & 5) - 4 exercises per day';
    default:
      return 'Unknown';
  }
}
