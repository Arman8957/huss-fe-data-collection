
// ============================================================
// FREESTYLE MODE CONFIGURATION
// ============================================================
// Fixed exercise pools for Freestyle workouts
// ============================================================

/**
 * Fixed exercise pools for each day type in Freestyle mode
 * These exercises are automatically assigned when starting a Freestyle session
 */
export const freestyleExercises = {
  PUSH: [
    'ex_barbell_bench',           // Converging Chest Press
    'ex_incline_barbell_bench',   // Incline DB Press
    'ex_dumbbell_shoulder_press', // DB Shoulder Press
    'ex_overhead_barbell_press',  // Lateral Raises (using overhead press as proxy)
    'ex_cable_triceps_pushdown',  // Rope Pushdown
    'ex_close_grip_bench',        // Overhead Triceps Extension (using close grip as proxy)
  ],
  PULL: [
    'ex_lat_pulldown',            // Pulldown
    'ex_seated_cable_row',        // Seated Cable Row
    'ex_tbar_row',                // Chest Supported Row (using T-bar as proxy)
    'ex_barbell_row',             // Face Pull (using barbell row as proxy)
    'ex_barbell_curl',            // DB Curl (using barbell curl as proxy)
    'ex_hammer_curl',             // Hammer Curl
    'ex_barbell_shrug',           // Shrugs
  ],
  LEGS: [
    'ex_back_squat',              // Hack Squat (using back squat as proxy)
    'ex_front_squat',             // Leg Press (using front squat as proxy)
    'ex_romanian_deadlift',       // RDL
    'ex_leg_curl',                // Leg Curl
    'ex_leg_extension',           // Leg Extension
    'ex_standing_calf_raise',     // Calf Raise
    'ex_conventional_deadlift',   // Hip Thrust (using deadlift as proxy)
  ],
};

/**
 * Get exercise IDs for a specific day type
 */
export function getFreestyleExerciseIds(dayType: 'PUSH' | 'PULL' | 'LEGS'): string[] {
  return freestyleExercises[dayType] || [];
}
