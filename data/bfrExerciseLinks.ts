
import { BFRExerciseLink } from '@/types/bfr';

// Seed data for BFRExerciseLink collection
// Links existing ExerciseTemplate animations to BFR session templates
// Safe initial inserts - will not overwrite user data

export const bfrExerciseLinks: BFRExerciseLink[] = [
  // ===== T1: Upper Body Hypertrophy BFR =====
  {
    id: 'bfr_link_upper_hyp_1',
    bfr_session_template_id: 'bfr_template_upper_hypertrophy',
    exercise_template_id: 'ex_barbell_bench',
    order_index: 1,
    notes: 'Use 20-30% of normal bench weight. Focus on the pump, not the weight.',
  },
  {
    id: 'bfr_link_upper_hyp_2',
    bfr_session_template_id: 'bfr_template_upper_hypertrophy',
    exercise_template_id: 'ex_dumbbell_shoulder_press',
    order_index: 2,
    notes: 'Light dumbbells. Should feel easy on first set, challenging by set 4.',
  },
  {
    id: 'bfr_link_upper_hyp_3',
    bfr_session_template_id: 'bfr_template_upper_hypertrophy',
    exercise_template_id: 'ex_barbell_curl',
    order_index: 3,
    notes: 'Very light barbell or EZ bar. Focus on bicep pump.',
  },
  {
    id: 'bfr_link_upper_hyp_4',
    bfr_session_template_id: 'bfr_template_upper_hypertrophy',
    exercise_template_id: 'ex_cable_triceps_pushdown',
    order_index: 4,
    notes: 'Light cable weight. Excellent tricep pump with BFR.',
  },

  // ===== T2: Lower Body Hypertrophy BFR =====
  {
    id: 'bfr_link_lower_hyp_1',
    bfr_session_template_id: 'bfr_template_lower_hypertrophy',
    exercise_template_id: 'ex_leg_extension',
    order_index: 1,
    notes: 'Light weight. Excellent for quad isolation with BFR.',
  },
  {
    id: 'bfr_link_lower_hyp_2',
    bfr_session_template_id: 'bfr_template_lower_hypertrophy',
    exercise_template_id: 'ex_leg_curl',
    order_index: 2,
    notes: 'Light weight. Targets hamstrings effectively with BFR.',
  },
  {
    id: 'bfr_link_lower_hyp_3',
    bfr_session_template_id: 'bfr_template_lower_hypertrophy',
    exercise_template_id: 'ex_seated_calf_raise',
    order_index: 3,
    notes: 'Bodyweight or light weight. Great calf pump with BFR.',
  },

  // ===== T3: Upper Deload / Recovery BFR Arms =====
  {
    id: 'bfr_link_upper_deload_1',
    bfr_session_template_id: 'bfr_template_upper_deload',
    exercise_template_id: 'ex_dumbbell_curl',
    order_index: 1,
    notes: 'Very light dumbbells. Focus on blood flow and recovery, not intensity.',
  },
  {
    id: 'bfr_link_upper_deload_2',
    bfr_session_template_id: 'bfr_template_upper_deload',
    exercise_template_id: 'ex_hammer_curl',
    order_index: 2,
    notes: 'Light weight. Targets brachialis and forearms.',
  },
  {
    id: 'bfr_link_upper_deload_3',
    bfr_session_template_id: 'bfr_template_upper_deload',
    exercise_template_id: 'ex_cable_triceps_pushdown',
    order_index: 3,
    notes: 'Minimal cable weight. Should feel refreshing, not fatiguing.',
  },

  // ===== T4: Lower Conditioning BFR Walk / Steps =====
  {
    id: 'bfr_link_lower_cond_1',
    bfr_session_template_id: 'bfr_template_lower_conditioning',
    exercise_template_id: 'ex_back_squat',
    order_index: 1,
    notes: 'Bodyweight only. Slow, controlled squats for conditioning. Can also do walking in place.',
  },
  {
    id: 'bfr_link_lower_cond_2',
    bfr_session_template_id: 'bfr_template_lower_conditioning',
    exercise_template_id: 'ex_standing_calf_raise',
    order_index: 2,
    notes: 'Bodyweight step-ups or calf raises. Continuous movement.',
  },

  // ===== Full Body Hypertrophy =====
  {
    id: 'bfr_link_full_1',
    bfr_session_template_id: 'bfr_template_full_body_hypertrophy',
    exercise_template_id: 'ex_back_squat',
    order_index: 1,
    notes: 'Start with legs. Bodyweight or light goblet squat.',
  },
  {
    id: 'bfr_link_full_2',
    bfr_session_template_id: 'bfr_template_full_body_hypertrophy',
    exercise_template_id: 'ex_leg_extension',
    order_index: 2,
    notes: 'Light weight for quad isolation.',
  },
  {
    id: 'bfr_link_full_3',
    bfr_session_template_id: 'bfr_template_full_body_hypertrophy',
    exercise_template_id: 'ex_dumbbell_curl',
    order_index: 3,
    notes: 'Switch to upper body. Light dumbbells for biceps.',
  },
  {
    id: 'bfr_link_full_4',
    bfr_session_template_id: 'bfr_template_full_body_hypertrophy',
    exercise_template_id: 'ex_cable_triceps_pushdown',
    order_index: 4,
    notes: 'Light weight for triceps.',
  },

  // ===== Upper Body Rehab Protocol =====
  {
    id: 'bfr_link_upper_rehab_1',
    bfr_session_template_id: 'bfr_template_upper_rehab',
    exercise_template_id: 'ex_dumbbell_curl',
    order_index: 1,
    notes: 'Very light weight. Stop if pain increases. Focus on pain-free movement.',
  },
  {
    id: 'bfr_link_upper_rehab_2',
    bfr_session_template_id: 'bfr_template_upper_rehab',
    exercise_template_id: 'ex_dumbbell_shoulder_press',
    order_index: 2,
    notes: 'Minimal weight. Maintain shoulder strength during recovery.',
  },

  // ===== Lower Body Rehab Protocol =====
  {
    id: 'bfr_link_lower_rehab_1',
    bfr_session_template_id: 'bfr_template_lower_rehab',
    exercise_template_id: 'ex_leg_extension',
    order_index: 1,
    notes: 'Very light weight. Excellent for knee rehab and quad maintenance.',
  },
  {
    id: 'bfr_link_lower_rehab_2',
    bfr_session_template_id: 'bfr_template_lower_rehab',
    exercise_template_id: 'ex_back_squat',
    order_index: 2,
    notes: 'Bodyweight only. Partial range if needed. Progress gradually.',
  },

  // ===== Upper Body Conditioning =====
  {
    id: 'bfr_link_upper_cond_1',
    bfr_session_template_id: 'bfr_template_upper_conditioning',
    exercise_template_id: 'ex_dumbbell_curl',
    order_index: 1,
    notes: 'Light weight, higher reps. Focus on endurance.',
  },
  {
    id: 'bfr_link_upper_cond_2',
    bfr_session_template_id: 'bfr_template_upper_conditioning',
    exercise_template_id: 'ex_cable_triceps_pushdown',
    order_index: 2,
    notes: 'Light weight, continuous movement. Build muscular endurance.',
  },
  {
    id: 'bfr_link_upper_cond_3',
    bfr_session_template_id: 'bfr_template_upper_conditioning',
    exercise_template_id: 'ex_dumbbell_shoulder_press',
    order_index: 3,
    notes: 'Light dumbbells. Maintain pace throughout sets.',
  },
];
