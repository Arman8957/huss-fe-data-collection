
import { Week, WorkoutDay } from '@/types/workout';
import { monsterMethodSchedule } from './monsterMethodSchedule';

// Generate weeks 1-10
export const weeks: Week[] = Array.from({ length: 10 }, (_, i) => ({
  id: `week_${i + 1}`,
  week_number: i + 1,
  label: `Week ${i + 1}`,
}));

// Generate workout days based on the Monster Method Schedule
export const workoutDays: WorkoutDay[] = [];

for (let weekNum = 1; weekNum <= 10; weekNum++) {
  const weekId = `week_${weekNum}`;
  
  // Get the methods for this week
  const pushMethod = monsterMethodSchedule.find(
    m => m.week_number === weekNum && m.day_type === 'Push'
  );
  const pullMethod = monsterMethodSchedule.find(
    m => m.week_number === weekNum && m.day_type === 'Pull'
  );
  const legsMethod = monsterMethodSchedule.find(
    m => m.week_number === weekNum && m.day_type === 'Legs'
  );

  // Day 1 - Push
  if (pushMethod) {
    workoutDays.push({
      id: `w${weekNum}_push`,
      week_id: weekId,
      day_type: 'Push',
      focus_label: 'Chest, Shoulders & Triceps',
      training_style_id: getStyleIdFromMethodName(pushMethod.method_name),
      suggested_date: undefined,
    });
  }

  // Day 3 - Pull
  if (pullMethod) {
    workoutDays.push({
      id: `w${weekNum}_pull`,
      week_id: weekId,
      day_type: 'Pull',
      focus_label: 'Back, Biceps & Traps',
      training_style_id: getStyleIdFromMethodName(pullMethod.method_name),
      suggested_date: undefined,
    });
  }

  // Day 5 - Legs
  if (legsMethod) {
    workoutDays.push({
      id: `w${weekNum}_legs`,
      week_id: weekId,
      day_type: 'Legs',
      focus_label: 'Quads, Hamstrings & Calves',
      training_style_id: getStyleIdFromMethodName(legsMethod.method_name),
      suggested_date: undefined,
    });
  }
}

// Helper function to map method names to style IDs
function getStyleIdFromMethodName(methodName: string): string {
  const methodLower = methodName.toLowerCase();
  
  if (methodLower.includes('5x5')) return 'style_5x5';
  if (methodLower.includes('bulldozer')) return 'style_bulldozer';
  if (methodLower.includes('20-rep') || methodLower.includes('20 rep')) return 'style_20rep_squats';
  if (methodLower.includes('yates') || methodLower.includes('hit')) return 'style_yates';
  if (methodLower.includes('gironda') || methodLower.includes('8x8')) return 'style_gironda_8x8';
  if (methodLower.includes('moderate')) return 'style_moderate_volume';
  if (methodLower.includes('max-ot')) return 'style_max_ot';
  if (methodLower.includes('westside')) return 'style_westside';
  if (methodLower.includes('burns')) return 'style_burns';
  if (methodLower.includes('10x3')) return 'style_10x3';
  if (methodLower.includes('high rep')) return 'style_high_reps';
  
  // Default fallback
  return 'style_moderate_volume';
}
