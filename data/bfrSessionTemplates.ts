
import { BFRSessionTemplate } from '@/types/bfr';

// Seed data for BFRSessionTemplate collection
// Safe initial inserts - will not overwrite user data

export const bfrSessionTemplates: BFRSessionTemplate[] = [
  // T1: Upper Body Hypertrophy BFR
  {
    id: 'bfr_template_upper_hypertrophy',
    name: 'Upper Body Hypertrophy BFR',
    focus_area: 'Upper',
    goal_type: 'Hypertrophy',
    description: 'For chest, shoulders, arms using light loads.',
    recommended_load_notes: 'Use ~20–30% of your 1RM (or 50% of your 12RM).',
    perceived_tightness_target: 'Aim for 6–7/10 tightness, never painful.',
    work_rest_pattern: '30-15-15-15 reps with 30–45 sec rest.',
    est_duration_minutes: 20,
  },

  // T2: Lower Body Hypertrophy BFR
  {
    id: 'bfr_template_lower_hypertrophy',
    name: 'Lower Body Hypertrophy BFR',
    focus_area: 'Lower',
    goal_type: 'Hypertrophy',
    description: 'For quads, hamstrings, calves.',
    recommended_load_notes: '~20–30% of your 1RM (or 50% of your 12RM); expect strong burn.',
    perceived_tightness_target: '6–7/10 tightness, avoid numbness.',
    work_rest_pattern: '30-15-15-15 protocol.',
    est_duration_minutes: 20,
  },

  // T3: Upper Deload / Recovery BFR Arms
  {
    id: 'bfr_template_upper_deload',
    name: 'Upper Deload / Recovery BFR Arms',
    focus_area: 'Upper',
    goal_type: 'Deload',
    description: 'Arm-focused pump instead of heavy pressing.',
    recommended_load_notes: 'Very light; priority is blood flow and comfort. Use 20–30% of your 1RM (or 50% of your 12RM).',
    perceived_tightness_target: 'Light pressure, comfortable throughout.',
    work_rest_pattern: '4–5 short sets of 15–20 reps with short rests.',
    est_duration_minutes: 15,
  },

  // T4: Lower Conditioning BFR Walk / Steps
  {
    id: 'bfr_template_lower_conditioning',
    name: 'Lower Conditioning BFR Walk / Steps',
    focus_area: 'Lower',
    goal_type: 'Conditioning',
    description: 'Light walking or step-ups under BFR for legs.',
    recommended_load_notes: 'Bodyweight or very light resistance only.',
    perceived_tightness_target: 'Moderate pressure allowing sustained activity.',
    work_rest_pattern: '5–10 min continuous low-intensity work.',
    est_duration_minutes: 12,
  },

  // Additional templates for variety
  {
    id: 'bfr_template_full_body_hypertrophy',
    name: 'Full Body Hypertrophy',
    focus_area: 'Full Body',
    goal_type: 'Hypertrophy',
    description: 'Complete BFR session targeting both upper and lower body. Efficient full-body muscle building with minimal equipment.',
    recommended_load_notes: 'Use 20-30% of your 1RM (or 50% of your 12RM) for all exercises. Start with lower body, then move to upper body after 5-minute break.',
    perceived_tightness_target: '6-7 out of 10 for both upper and lower. Adjust pressure between body parts as needed.',
    work_rest_pattern: 'Standard 30-15-15-15 protocol for each exercise. 2-3 minute rest between body parts with bands removed.',
    est_duration_minutes: 45,
  },

  {
    id: 'bfr_template_upper_rehab',
    name: 'Upper Body Rehab Protocol',
    focus_area: 'Upper',
    goal_type: 'RehabStyle',
    description: 'Gentle BFR protocol for upper body rehabilitation. Maintain muscle during injury recovery with minimal stress on healing tissues.',
    recommended_load_notes: 'Very light loads (10-20% of your 1RM or 30-40% of your 12RM) or bodyweight only. Prioritize pain-free movement over load.',
    perceived_tightness_target: '3-5 out of 10. Very conservative pressure. Should feel comfortable throughout entire session.',
    work_rest_pattern: 'Sets 1-3: 15 reps each, rest 45-60 sec between. Longer rest periods for recovery. Stop if pain increases.',
    est_duration_minutes: 20,
  },

  {
    id: 'bfr_template_lower_rehab',
    name: 'Lower Body Rehab Protocol',
    focus_area: 'Lower',
    goal_type: 'RehabStyle',
    description: 'Gentle BFR protocol for lower body rehabilitation. Ideal for knee, hip, or ankle recovery. Maintain quad and hamstring strength safely.',
    recommended_load_notes: 'Bodyweight only or minimal resistance. Focus on controlled movement and proper form. Pain should not increase.',
    perceived_tightness_target: '4-6 out of 10. Conservative pressure appropriate for rehabilitation. Comfort is priority.',
    work_rest_pattern: 'Sets 1-3: 12-15 reps each, rest 60 sec between. Can include isometric holds. Progress gradually.',
    est_duration_minutes: 20,
  },

  {
    id: 'bfr_template_upper_conditioning',
    name: 'Upper Body Conditioning',
    focus_area: 'Upper',
    goal_type: 'Conditioning',
    description: 'Build upper body muscular endurance with BFR. Great for athletes, boxing, or general conditioning.',
    recommended_load_notes: 'Light loads (15-25% of your 1RM or 40-50% of your 12RM) that allow continuous movement. Focus on maintaining pace and form.',
    perceived_tightness_target: '5-6 out of 10. Moderate pressure that allows sustained work. Should be challenging but sustainable.',
    work_rest_pattern: 'Higher rep ranges (20-30 reps) with shorter rest (20 sec). Can include circuit-style training.',
    est_duration_minutes: 25,
  },
];
