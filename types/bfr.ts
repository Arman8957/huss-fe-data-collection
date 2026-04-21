
// BFR (Blood Flow Restriction) Training Types

// ============================================
// 1) BFRProfile
// ============================================
export type BFRExperienceLevel = 'NONE' | 'Beginner' | 'Intermediate' | 'Advanced';

export interface BFRProfile {
  user_id: string;
  experience_level: BFRExperienceLevel;
  lop_percentage: number; // Limb Occlusion Pressure percentage (0-100)
  safety_acknowledged: boolean;
  medical_clearance_confirmed: boolean;
  preferred_upper_limb_notes?: string;
  preferred_lower_limb_notes?: string;
  created_at: Date;
  updated_at: Date;
}

// ============================================
// 2) BFREducationArticle
// ============================================
export type BFRArticleCategory = 'Basics' | 'Safety' | 'Programming' | 'Recovery' | 'Rehab';

export interface BFREducationArticle {
  id: string;
  title: string;
  category: BFRArticleCategory;
  summary: string;
  body_content: string;
  order_index: number;
}

// ============================================
// 3) BFRSessionTemplate
// ============================================
export type BFRFocusArea = 'Upper' | 'Lower' | 'Full Body';
export type BFRGoalType = 'Hypertrophy' | 'Conditioning' | 'Deload' | 'RehabStyle';

export interface BFRSessionTemplate {
  id: string;
  name: string;
  focus_area: BFRFocusArea;
  goal_type: BFRGoalType;
  description: string;
  recommended_load_notes: string;
  lop_target: string; // e.g., "60-80% LOP for upper, 80-100% for lower"
  work_rest_pattern: string;
  est_duration_minutes: number;
}

// ============================================
// 4) BFRExerciseLink
// ============================================
export interface BFRExerciseLink {
  id: string;
  bfr_session_template_id: string;
  exercise_template_id: string; // FK from existing ExerciseTemplate
  order_index: number;
  notes?: string;
}

// ============================================
// 5) BFRSessionLog
// ============================================
export type BFRLimbUsed = 'Upper' | 'Lower' | 'Both';

export interface BFRSessionLog {
  id: string;
  user_id: string;
  bfr_session_template_id: string;
  started_at: Date;
  completed_at?: Date;
  limb_used: BFRLimbUsed;
  lop_percentage_used: number; // Actual LOP % used during session
  overall_difficulty_rating: number; // 1-10
  notes?: string;
  completed: boolean;
}

// ============================================
// 6) BFRSetLog
// ============================================
export interface BFRSetLog {
  id: string;
  user_id: string;
  bfr_session_log_id: string;
  exercise_template_id: string;
  set_index: number;
  weight_used: number;
  reps_done: number;
  rpe: number; // 1-10
  completed: boolean;
  logged_at: Date;
}

// ============================================
// 7) BFRIntegrationPreference
// ============================================
export type BFRIntegrationMode = 'OFF' | 'COMPLEMENT' | 'REPLACE_ACCESSORIES';

export interface BFRIntegrationPreference {
  user_id: string;
  mode: BFRIntegrationMode;
  enableIPC?: boolean; // Ischemic Pre-Conditioning
  enablePEIC?: boolean; // Post-Exercise Ischemic Conditioning
  updated_at: Date;
}

// ============================================
// Legacy types for backward compatibility
// ============================================
export type BFRGoal = 
  | 'strength' 
  | 'hypertrophy' 
  | 'recovery' 
  | 'rehab' 
  | 'endurance';

export type BFRBodyFocus = 
  | 'upper_body' 
  | 'lower_body' 
  | 'arms' 
  | 'legs' 
  | 'full_body';
