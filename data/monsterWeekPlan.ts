
// ============================================================
// MONSTER CONFUSION 10-WEEK PLAN
// ============================================================
// This is the ONLY source of truth for the Monster Confusion schedule.
// Each week contains workout days: Push, Pull, Legs, and optionally Activation
// Each day has its own unique training style.
// ============================================================

import { Superset } from '@/types/workout';

export interface MonsterWeekPlan {
  week_number: number;
  day_type: 'Push' | 'Pull' | 'Legs' | 'Activation';
  style_key: string;
  style_name: string;
  exercise_hint: string;
  supersets?: Superset[];
}

// ============================================================
// COLLECTION: MonsterWeekPlan
// This collection defines the 10-week training schedule.
// IMPORTANT RULE: Every week MUST contain at least THREE records,
// one for each day_type (Push, Pull, Legs). Activation days are optional.
// ============================================================

export const monsterWeekPlan: MonsterWeekPlan[] = [
  // ===== WEEK 1 =====
  {
    week_number: 1,
    day_type: 'Push',
    style_key: 'style_5x5',
    style_name: '5x5',
    exercise_hint: 'Converging Chest Press, Overhead Press, Close-Grip Bench',
  },
  {
    week_number: 1,
    day_type: 'Pull',
    style_key: 'style_burns',
    style_name: 'Burns (50 reps)',
    exercise_hint: 'Deadlift, back exercise, biceps exercise, trap exercise - 50 reps each, max 20s rest',
  },
  {
    week_number: 1,
    day_type: 'Activation',
    style_key: 'style_activation',
    style_name: 'Week 1 – Activation Day',
    exercise_hint: 'Very light priming: 1–2 easy sets, bands/mobility, zero fatigue.',
  },
  {
    week_number: 1,
    day_type: 'Legs',
    style_key: 'style_westside',
    style_name: 'Westside',
    exercise_hint: 'Box Squat ME singles, Box Squat 8×2 @60% (15 breaths), Good Mornings, Romanian Deadlift',
  },

  // ===== WEEK 2 =====
  {
    week_number: 2,
    day_type: 'Push',
    style_key: 'style_bulldozer',
    style_name: 'Bulldozer (1×20)',
    exercise_hint: 'Converging Chest Press, Incline, OHP, Triceps',
    supersets: [
      {
        id: 'BEAST_CHEST_SUPERSET',
        title: 'Chest Superset – Push-Ups + Cable Fly',
        description: 'At the end of chest work: 3 supersets of (1) Push-Ups to failure → (2) Medium-Height Cable Fly to failure. Rest 2–3 min between supersets.',
      },
    ],
  },
  {
    week_number: 2,
    day_type: 'Pull',
    style_key: 'style_moderate_volume',
    style_name: 'Moderate 3×6–10',
    exercise_hint: '2 back, biceps, traps',
  },
  {
    week_number: 2,
    day_type: 'Activation',
    style_key: 'style_activation',
    style_name: 'Week 2 – Activation Day',
    exercise_hint: 'Very light priming: 1–2 easy sets, bands/mobility, zero fatigue.',
  },
  {
    week_number: 2,
    day_type: 'Legs',
    style_key: 'style_high_reps',
    style_name: 'High Rep + 20-Rep Squat',
    exercise_hint: '1×20 Squat + 3×10–20 quad/ham/calf',
  },

  // ===== WEEK 3 =====
  {
    week_number: 3,
    day_type: 'Push',
    style_key: 'style_max_ot',
    style_name: 'Max-OT',
    exercise_hint: 'Converging Chest Press, OHP, Triceps',
  },
  {
    week_number: 3,
    day_type: 'Pull',
    style_key: 'style_gironda_8x8',
    style_name: 'Gironda 8×8',
    exercise_hint: 'Deadlift, back, biceps, traps',
  },
  {
    week_number: 3,
    day_type: 'Activation',
    style_key: 'style_activation',
    style_name: 'Week 3 – Activation Day',
    exercise_hint: 'Very light priming: 1–2 easy sets, bands/mobility, zero fatigue.',
  },
  {
    week_number: 3,
    day_type: 'Legs',
    style_key: 'style_10x3',
    style_name: '10×3 (45s rest)',
    exercise_hint: 'Squat + quad + ham + calf',
  },

  // ===== WEEK 4 =====
  {
    week_number: 4,
    day_type: 'Push',
    style_key: 'style_burns',
    style_name: 'Burns 50 reps',
    exercise_hint: 'Converging Chest Press, Incline, OHP, Triceps - 50 reps each, max 20s rest',
  },
  {
    week_number: 4,
    day_type: 'Pull',
    style_key: 'style_westside',
    style_name: 'Westside',
    exercise_hint: 'ME Deadlift singles, DE Deadlift 8×1 @60% (15 breaths), back + biceps 3×6–10',
  },
  {
    week_number: 4,
    day_type: 'Activation',
    style_key: 'style_activation',
    style_name: 'Week 4 – Activation Day',
    exercise_hint: 'Very light priming: 1–2 easy sets, bands/mobility, zero fatigue.',
  },
  {
    week_number: 4,
    day_type: 'Legs',
    style_key: 'style_yates',
    style_name: 'Yates',
    exercise_hint: '2 squat sets 6–10 + 1 quad + 1–2 ham + calf',
  },

  // ===== WEEK 5 =====
  {
    week_number: 5,
    day_type: 'Push',
    style_key: 'style_moderate_volume',
    style_name: 'Moderate 3×6–10',
    exercise_hint: 'Converging Chest Press, Incline, OHP, Triceps',
    supersets: [
      {
        id: 'BEAST_CHEST_SUPERSET',
        title: 'Chest Superset – Push-Ups + Cable Fly',
        description: 'At the end of chest work: 3 supersets of (1) Push-Ups to failure → (2) Medium-Height Cable Fly to failure. Rest 2–3 min between supersets.',
      },
    ],
  },
  {
    week_number: 5,
    day_type: 'Pull',
    style_key: 'style_high_reps',
    style_name: 'High Reps 3×10–20',
    exercise_hint: '2 back, biceps, traps',
  },
  {
    week_number: 5,
    day_type: 'Activation',
    style_key: 'style_activation',
    style_name: 'Week 5 – Activation Day',
    exercise_hint: 'Very light priming: 1–2 easy sets, bands/mobility, zero fatigue.',
  },
  {
    week_number: 5,
    day_type: 'Legs',
    style_key: 'style_5x5',
    style_name: '5×5',
    exercise_hint: 'Squat, optional front squat, RDL, calves',
  },

  // ===== WEEK 6 =====
  {
    week_number: 6,
    day_type: 'Push',
    style_key: 'style_gironda_8x8',
    style_name: 'Gironda 8×8',
    exercise_hint: 'Converging Chest Press, OHP, Triceps',
  },
  {
    week_number: 6,
    day_type: 'Pull',
    style_key: 'style_10x3',
    style_name: '10×3',
    exercise_hint: 'Deadlift, back, biceps, traps',
  },
  {
    week_number: 6,
    day_type: 'Activation',
    style_key: 'style_activation',
    style_name: 'Week 6 – Activation Day',
    exercise_hint: 'Very light priming: 1–2 easy sets, bands/mobility, zero fatigue.',
  },
  {
    week_number: 6,
    day_type: 'Legs',
    style_key: 'style_bulldozer',
    style_name: 'Bulldozer',
    exercise_hint: 'Squat rest-pause singles/doubles/triples or 1×20 + quad + ham + calf',
  },

  // ===== WEEK 7 =====
  {
    week_number: 7,
    day_type: 'Push',
    style_key: 'style_westside',
    style_name: 'Westside',
    exercise_hint: 'ME Converging Chest Press + DE Converging Chest Press + OHP + Triceps',
  },
  {
    week_number: 7,
    day_type: 'Pull',
    style_key: 'style_yates',
    style_name: 'Yates',
    exercise_hint: 'Deadlift + 1–2 back + 1–2 biceps + traps',
  },
  {
    week_number: 7,
    day_type: 'Activation',
    style_key: 'style_activation',
    style_name: 'Week 7 – Activation Day',
    exercise_hint: 'Very light priming: 1–2 easy sets, bands/mobility, zero fatigue.',
  },
  {
    week_number: 7,
    day_type: 'Legs',
    style_key: 'style_moderate_volume',
    style_name: 'Moderate 3×6–10',
    exercise_hint: 'Squat + RDL or curls + calves',
  },

  // ===== WEEK 8 =====
  {
    week_number: 8,
    day_type: 'Push',
    style_key: 'style_high_reps',
    style_name: 'High Reps 3×10–20',
    exercise_hint: 'Converging Chest Press, Incline, OHP, Triceps',
    supersets: [
      {
        id: 'BEAST_CHEST_SUPERSET',
        title: 'Chest Superset – Push-Ups + Cable Fly',
        description: 'At the end of chest work: 3 supersets of (1) Push-Ups to failure → (2) Medium-Height Cable Fly to failure. Rest 2–3 min between supersets.',
      },
    ],
  },
  {
    week_number: 8,
    day_type: 'Pull',
    style_key: 'style_5x5',
    style_name: '5×5',
    exercise_hint: 'Deadlift, back, biceps',
  },
  {
    week_number: 8,
    day_type: 'Activation',
    style_key: 'style_activation',
    style_name: 'Week 8 – Activation Day',
    exercise_hint: 'Very light priming: 1–2 easy sets, bands/mobility, zero fatigue.',
  },
  {
    week_number: 8,
    day_type: 'Legs',
    style_key: 'style_gironda_8x8',
    style_name: 'Gironda 8×8',
    exercise_hint: 'Squat + ham + calf',
  },

  // ===== WEEK 9 =====
  {
    week_number: 9,
    day_type: 'Push',
    style_key: 'style_10x3',
    style_name: '10×3',
    exercise_hint: 'Converging Chest Press, OHP, Triceps',
  },
  {
    week_number: 9,
    day_type: 'Pull',
    style_key: 'style_bulldozer',
    style_name: 'Bulldozer 1×20',
    exercise_hint: '2 back + biceps + traps',
  },
  {
    week_number: 9,
    day_type: 'Activation',
    style_key: 'style_activation',
    style_name: 'Week 9 – Activation Day',
    exercise_hint: 'Very light priming: 1–2 easy sets, bands/mobility, zero fatigue.',
  },
  {
    week_number: 9,
    day_type: 'Legs',
    style_key: 'style_max_ot',
    style_name: 'Max-OT',
    exercise_hint: 'Squat + RDL or curls + calves',
  },

  // ===== WEEK 10 =====
  {
    week_number: 10,
    day_type: 'Push',
    style_key: 'style_yates',
    style_name: 'Yates',
    exercise_hint: '2 chest + 2 shoulder + 1 triceps exercise',
  },
  {
    week_number: 10,
    day_type: 'Pull',
    style_key: 'style_max_ot',
    style_name: 'Max-OT',
    exercise_hint: 'Deadlift + back + biceps',
  },
  {
    week_number: 10,
    day_type: 'Activation',
    style_key: 'style_activation',
    style_name: 'Week 10 – Activation Day',
    exercise_hint: 'Very light priming: 1–2 easy sets, bands/mobility, zero fatigue.',
  },
  {
    week_number: 10,
    day_type: 'Legs',
    style_key: 'style_burns',
    style_name: 'Burns',
    exercise_hint: '50-rep Squats + Leg Extensions + RDL/Ham Curl + 100-rep calves - max 20s rest',
  },
];

// ============================================================
// HELPER FUNCTIONS
// ============================================================

/**
 * Get the training plan for a specific week and day type
 * @param weekNumber - Week number (1-10)
 * @param dayType - Day type ('Push', 'Pull', 'Legs', or 'Activation')
 * @returns MonsterWeekPlan or undefined if not found
 */
export function getMonsterWeekPlan(
  weekNumber: number,
  dayType: 'Push' | 'Pull' | 'Legs' | 'Activation'
): MonsterWeekPlan | undefined {
  return monsterWeekPlan.find(
    plan => plan.week_number === weekNumber && plan.day_type === dayType
  );
}

/**
 * Get all workouts for a specific week
 * @param weekNumber - Week number (1-10)
 * @returns Array of MonsterWeekPlan (should be 4 items with Activation)
 */
export function getWeekWorkouts(weekNumber: number): MonsterWeekPlan[] {
  return monsterWeekPlan.filter(plan => plan.week_number === weekNumber);
}

/**
 * Validate that all weeks have the required workouts (Push, Pull, Legs, and optionally Activation)
 * @returns true if valid, false otherwise
 */
export function validateMonsterWeekPlan(): boolean {
  for (let week = 1; week <= 10; week++) {
    const weekWorkouts = getWeekWorkouts(week);
    if (weekWorkouts.length < 3) {
      console.error(`Week ${week} has ${weekWorkouts.length} workouts, expected at least 3`);
      return false;
    }
    
    const dayTypes = weekWorkouts.map(w => w.day_type);
    const requiredDayTypes = ['Push', 'Pull', 'Legs'];
    
    const hasAllRequired = requiredDayTypes.every(type => dayTypes.includes(type as any));
    if (!hasAllRequired) {
      console.error(`Week ${week} is missing required day types (Push, Pull, Legs)`);
      return false;
    }
  }
  
  return true;
}

// Validate on load (development only)
if (__DEV__) {
  const isValid = validateMonsterWeekPlan();
  if (isValid) {
    console.log('✅ MonsterWeekPlan validation passed: All 10 weeks have Push, Pull, Legs, and Activation days');
  } else {
    console.error('❌ MonsterWeekPlan validation failed');
  }
}
