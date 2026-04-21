
// ============================================================
// MONSTER METHOD SCHEDULE - SINGLE SOURCE OF TRUTH
// ============================================================
// This defines the exact training method for each week and day type
// Week structure: Day 1 = Push, Day 3 = Pull, Day 5 = Legs
// Days 2, 4, 6, 7 are OFF
// ============================================================

export interface MonsterMethodSchedule {
  week_number: number;
  day_type: 'Push' | 'Pull' | 'Legs';
  method_name: string;
  description: string;
}

export const monsterMethodSchedule: MonsterMethodSchedule[] = [
  // ===== WEEK 1 =====
  {
    week_number: 1,
    day_type: 'Push',
    method_name: '5x5',
    description: 'Bench Press, Overhead Press, Close-Grip Bench Press. Heavy weight, 2-3 min rest between sets.',
  },
  {
    week_number: 1,
    day_type: 'Pull',
    method_name: 'Burns (50 reps)',
    description: 'Deadlift, Back exercise, Biceps exercise, Trap exercise. Rest-pause to accumulate 50 total reps per exercise.',
  },
  {
    week_number: 1,
    day_type: 'Legs',
    method_name: 'Westside',
    description: 'ME Box Squats (heavy singles/triples) + DE Box Squats (8x2 @60%, 15 breaths rest) + Good Mornings/Romanian Deadlifts (3x6-10).',
  },

  // ===== WEEK 2 =====
  {
    week_number: 2,
    day_type: 'Push',
    method_name: 'Bulldozer 1x20',
    description: 'Bench Press, Incline Bench, Overhead Press, Triceps exercise. Rest-pause to accumulate 20-50 total reps per exercise.',
  },
  {
    week_number: 2,
    day_type: 'Pull',
    method_name: 'Moderate (3x6-10)',
    description: '2 Back exercises + Biceps + Traps. Classic bodybuilding volume, 60-90 sec rest.',
  },
  {
    week_number: 2,
    day_type: 'Legs',
    method_name: 'High Reps / 20-Rep Squat',
    description: '1x20 Squat (brutal!) then 3x10-20 for quad/ham/calf exercises.',
  },

  // ===== WEEK 3 =====
  {
    week_number: 3,
    day_type: 'Push',
    method_name: 'Max-OT (4-6 reps)',
    description: 'Bench Press, Overhead Press, Triceps exercise. 2-3 sets of 4-6 reps, heavy weight, 2-3 min rest.',
  },
  {
    week_number: 3,
    day_type: 'Pull',
    method_name: 'Gironda 8x8',
    description: 'Deadlift + Back + Biceps + Traps. 8 sets of 8 reps with 15-30 sec rest.',
  },
  {
    week_number: 3,
    day_type: 'Legs',
    method_name: '10x3',
    description: 'Squat + Quad + Ham + Calf. 10 sets of 3 reps with 45 sec rest.',
  },

  // ===== WEEK 4 =====
  {
    week_number: 4,
    day_type: 'Push',
    method_name: 'Burns 50 reps',
    description: 'Bench Press, Incline Bench, Overhead Press, Triceps exercise. Rest-pause to accumulate 50 total reps.',
  },
  {
    week_number: 4,
    day_type: 'Pull',
    method_name: 'Westside',
    description: 'ME Deadlift (heavy singles) + DE Deadlift (8x1 @60%, 15 breaths) + Back/Biceps assistance (3x6-10).',
  },
  {
    week_number: 4,
    day_type: 'Legs',
    method_name: 'Yates HIT',
    description: '2 Squat sets (6-10 reps to failure) + 1 Quad + 1-2 Ham + Calf. High intensity, low volume.',
  },

  // ===== WEEK 5 =====
  {
    week_number: 5,
    day_type: 'Push',
    method_name: 'Moderate (3x6-10)',
    description: 'Bench Press, Incline Press, Overhead Press, Triceps exercise. Classic bodybuilding volume.',
  },
  {
    week_number: 5,
    day_type: 'Pull',
    method_name: 'High Reps (10-20)',
    description: '2 Back exercises + Biceps + Traps. 3 sets of 10-20 reps, short rest.',
  },
  {
    week_number: 5,
    day_type: 'Legs',
    method_name: '5x5',
    description: 'Squat + Optional Front Squat + Romanian Deadlift + Calves. Heavy weight, 2-3 min rest.',
  },

  // ===== WEEK 6 =====
  {
    week_number: 6,
    day_type: 'Push',
    method_name: 'Gironda 8x8',
    description: 'Bench Press, Overhead Press, Triceps exercise. 8 sets of 8 reps with 15-30 sec rest.',
  },
  {
    week_number: 6,
    day_type: 'Pull',
    method_name: '10x3',
    description: 'Deadlift + Back + Biceps + Traps. 10 sets of 3 reps with 45 sec rest.',
  },
  {
    week_number: 6,
    day_type: 'Legs',
    method_name: 'Bulldozer',
    description: 'Squat rest-pause (singles/doubles/triples or 1x20) + quad + ham + calf exercises.',
  },

  // ===== WEEK 7 =====
  {
    week_number: 7,
    day_type: 'Push',
    method_name: 'Westside',
    description: 'ME Bench (heavy triples) + DE Bench (8x3 @60%, 15 breaths) + Overhead Press + Triceps (3x6-10).',
  },
  {
    week_number: 7,
    day_type: 'Pull',
    method_name: 'Yates HIT',
    description: 'Deadlift + 1-2 Back + 1-2 Biceps + Traps. 1 all-out set per exercise to failure.',
  },
  {
    week_number: 7,
    day_type: 'Legs',
    method_name: 'Max-OT',
    description: 'Squat + Romanian Deadlift or Curls + Calves. 2-3 sets of 4-6 reps, heavy weight.',
  },

  // ===== WEEK 8 =====
  {
    week_number: 8,
    day_type: 'Push',
    method_name: 'High Reps (10-20)',
    description: 'Bench Press, Incline Bench, Overhead Press, Triceps exercise. 3 sets of 10-20 reps.',
  },
  {
    week_number: 8,
    day_type: 'Pull',
    method_name: '5x5',
    description: 'Deadlift + Back + Biceps. Heavy weight, 2-3 min rest.',
  },
  {
    week_number: 8,
    day_type: 'Legs',
    method_name: 'Burns',
    description: '50-rep Squats + Leg Extensions + Romanian Deadlift/Ham Curl + 100-rep calves. Rest-pause technique.',
  },

  // ===== WEEK 9 =====
  {
    week_number: 9,
    day_type: 'Push',
    method_name: '10x3',
    description: 'Bench Press + Overhead Press + Triceps. 10 sets of 3 reps with 45 sec rest.',
  },
  {
    week_number: 9,
    day_type: 'Pull',
    method_name: 'Bulldozer 1x20',
    description: '2 Back exercises + Biceps + Traps. Rest-pause to accumulate 20-50 total reps.',
  },
  {
    week_number: 9,
    day_type: 'Legs',
    method_name: 'Moderate 3x6-10',
    description: 'Quad + Ham + Calf exercises. Classic bodybuilding volume.',
  },

  // ===== WEEK 10 =====
  {
    week_number: 10,
    day_type: 'Push',
    method_name: 'Yates HIT',
    description: '2 Chest + 2 Shoulder + 1 Triceps exercises. 1 all-out set per exercise to failure.',
  },
  {
    week_number: 10,
    day_type: 'Pull',
    method_name: 'Max-OT',
    description: 'Deadlift + Back + Biceps. 2-3 sets of 4-6 reps, heavy weight.',
  },
  {
    week_number: 10,
    day_type: 'Legs',
    method_name: 'Gironda 8x8',
    description: 'Squat + Ham + Calf. 8 sets of 8 reps with 15-30 sec rest.',
  },
];

// ============================================================
// PROGRAM NOTES
// ============================================================
export const programNotes = `
MONSTER CONFUSION 10-WEEK PROGRAM NOTES:

• Workouts must finish within 45-60 minutes.
• Prioritize compound movements; variations allowed but stay in same category.
• Bulldozer/Burns = rest-pause but NOT to true failure.
• Do NOT use extreme negatives on Squat/Deadlift during Yates HIT weeks.
• Westside ME variation can change to suit your weaknesses.
• Days 2, 4, 6, 7 are OFF days for recovery.
• Abs are optional and not tied to weekly training style.

TRAINING STYLE EXPLANATIONS:

• Bulldozer Training: DoggCrapp-style training without failure, combined with Max-Stim without singles. Rest-pause to accumulate target reps.

• 20 Rep Squats: Brutal single set of 20 reps using your 10-12RM weight. Take deep breaths at the top as needed.

• Gironda 8x8: Vince Gironda's famous system. 8 sets of 8 reps with 15-30 sec rest. Prepare for muscle soreness.

• Moderate Volume: Standard bodybuilding routine of 3 sets x 6-10 reps per exercise.

• Singles, Doubles, Triples: Rest-paused heavy low-rep sets to push through strength barriers.

• Max-OT: 6-9 sets of 4-6 reps per exercise. Low volume, high intensity.

• Westside: Famous powerlifting routine using Max Effort (strength), Dynamic Effort (speed), and conjugate method for assistance.

• Burns: High rep sets (50-100 total reps) performed with Bulldozer-style rest-pause.

• 10x3: 10 sets of 3 reps with 45 seconds rest between sets.

• High Rep Sets: 10-20 rep range for most muscle groups. Great for conditioning and hypertrophy.

• Yates HIT: High Intensity Training based on Dorian Yates. 1 all-out set per exercise to failure using rest-pause, forced reps, static holds, and negatives when appropriate.
`;

// ============================================================
// HELPER FUNCTIONS
// ============================================================

/**
 * Get the training method for a specific week and day type
 */
export function getMonsterMethod(
  weekNumber: number,
  dayType: 'Push' | 'Pull' | 'Legs'
): MonsterMethodSchedule | undefined {
  return monsterMethodSchedule.find(
    (method) => method.week_number === weekNumber && method.day_type === dayType
  );
}

/**
 * Get all training methods for a specific week
 */
export function getWeekMethods(weekNumber: number): MonsterMethodSchedule[] {
  return monsterMethodSchedule.filter((method) => method.week_number === weekNumber);
}

/**
 * Validate that all weeks have exactly 3 methods (Push, Pull, Legs)
 */
export function validateMonsterMethodSchedule(): boolean {
  for (let week = 1; week <= 10; week++) {
    const weekMethods = getWeekMethods(week);
    if (weekMethods.length !== 3) {
      console.error(`Week ${week} has ${weekMethods.length} methods, expected 3`);
      return false;
    }

    const dayTypes = weekMethods.map((m) => m.day_type).sort();
    const expectedDayTypes = ['Legs', 'Pull', 'Push'];

    if (JSON.stringify(dayTypes) !== JSON.stringify(expectedDayTypes)) {
      console.error(`Week ${week} is missing required day types`);
      return false;
    }
  }

  return true;
}

// Validate on load (development only)
if (__DEV__) {
  const isValid = validateMonsterMethodSchedule();
  if (isValid) {
    console.log('✅ MonsterMethodSchedule validation passed: All 10 weeks have Push, Pull, and Legs');
  } else {
    console.error('❌ MonsterMethodSchedule validation failed');
  }
}
