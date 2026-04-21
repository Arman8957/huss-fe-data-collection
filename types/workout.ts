
// ============================================================
// WORKOUT TYPES
// ============================================================

export type DayType = 'Push' | 'Pull' | 'Legs' | 'Activation';
export type AbsScheduleMode = 'none' | 'all_days' | 'push_pull_only' | 'legs_only';

export type TrainingStyleId = 
  | 'style_5x5'
  | 'style_max_ot'
  | 'style_bulldozer'
  | 'style_burns'
  | 'style_gironda_8x8'
  | 'style_10x3'
  | 'style_high_reps'
  | 'style_yates'
  | 'style_westside'
  | 'style_20rep_squats'
  | 'style_moderate_volume'
  | 'style_singles_doubles_triples'
  | 'style_activation';

export type MuscleGroup = 
  | 'Chest' 
  | 'Back' 
  | 'Shoulders' 
  | 'Triceps' 
  | 'Biceps' 
  | 'Quads' 
  | 'Hamstrings' 
  | 'Calves' 
  | 'Glutes' 
  | 'Core'
  | 'Traps';

export type DayLabel = 
  | 'Push' 
  | 'Pull' 
  | 'Legs' 
  | 'Upper' 
  | 'Lower' 
  | 'Full' 
  | 'Custom'
  | 'Rest';

export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

// === Program Types (Monster / Beast / Auto) ===

export type ProgramId =
  | 'monster_10_classic'
  | 'monster_10_modern'
  | 'beast_8'
  | 'on_the_fly';

export type ProgramType = 'static' | 'custom';

export interface TrainingProgram {
  id: ProgramId;
  name: string;
  description: string;
  duration_weeks: number | null; // null = open-ended
  type: ProgramType;
}

// Optional: used later when we wire schedules
export interface StaticProgramDay {
  id: string;              // e.g. 'monster_w1_push', 'beast_w3_legs_triceps'
  weekNumber: number;
  dayIndex: number;        // 1..4 etc (workout index in that week)
  label: string;           // "Push", "Pull", "Legs", "Legs + Triceps"
}

export interface StaticProgramWeek {
  programId: ProgramId;
  weekNumber: number;
  days: StaticProgramDay[];
}

export interface StaticProgramSchedule {
  programId: ProgramId;
  weeks: StaticProgramWeek[];
}

export interface Week {
  id: string;
  week_number: number;
  label: string;
}

export interface Superset {
  id: string;
  title: string;
  description: string;
}

export interface WorkoutDay {
  id: string;
  week_id: string;
  day_type: DayType;
  focus_label: string;
  training_style_id: string;
  suggested_date?: Date;
  supersets?: Superset[];
}

export interface TrainingStyle {
  id: TrainingStyleId;
  name: string;
  description: string;
  instructions: string;
}

export interface ExerciseTemplate {
  id: string;
  name: string;
  primary_muscle_group: string;
  primaryMuscles?: MuscleGroup[];
  default_sets?: number;
  default_reps?: string;
  style_tag?: string;
  animation_type?: 'gif' | 'video' | 'lottie';
  animation_url?: string;
  notes?: string;
}

export interface WorkoutExercise {
  id: string;
  workout_day_id: string;
  exercise_template_id: string;
  order_index: number;
  target_sets: number | string;
  target_reps: string;
  target_notes?: string;
  planNote?: string; // NEW: Long-term plan note for this exercise
}

export interface ExerciseProgress {
  exercise_template_id: string;
  sets_completed: number;
  total_sets: number;
  completed: boolean;
  note?: string; // NEW: Session-specific note for this exercise
}

export interface WorkoutSession {
  workout_day_id: string;
  date: Date;
  exercises: ExerciseProgress[];
  completed: boolean;
  sessionNote?: string; // NEW: Overall workout session note
}

export interface SetLog {
  id: string;
  user_id: string;
  workout_day_id: string;
  exercise_template_id: string;
  set_index: number;
  weight: number;
  reps: number;
  completed: boolean;
  logged_at: Date;
  note?: string; // NEW: Per-set note (optional, for future use)
}

export interface FreestyleMeta {
  dayType: 'PUSH' | 'PULL' | 'LEGS';
  methodId: string;
}

export interface WorkoutCompletion {
  id: string;
  user_id: string;
  workout_day_id: string;
  completed: boolean;
  completed_at: Date;
  programType: 'BUILT_IN' | 'CUSTOM' | 'FREESTYLE';
  freestyleMeta?: FreestyleMeta;
  sessionNote?: string; // NEW: Overall workout session note
}

export interface TwoTwoTwoSettings {
  preferredDays: [DayOfWeek, DayOfWeek];
  remindersEnabled: boolean;
  reminderTime: string; // HH:MM format, e.g., "19:00"
}

export interface UserSettings {
  user_id: string;
  start_date: Date;
  units: 'kg' | 'lb';
  notifications_enabled: boolean;
  abs_schedule_mode: AbsScheduleMode;
  hide_rest_days: boolean;
  selectedProgram?: string;
  twoTwoTwoSettings?: TwoTwoTwoSettings;
}

export interface AbsExercise {
  id: string;
  name: string;
  category: 'Upper Abs' | 'Lower Abs' | 'Obliques' | 'Full Core';
  execution_note: string;
  weighted_option: boolean;
}

export interface AbsWorkoutLog {
  id: string;
  user_id: string;
  workout_day_id: string;
  abs_exercise_id: string;
  week_number: number;
  completed: boolean;
  used_weight: boolean;
  logged_at: Date;
}

// ============================================================
// USER-CREATED PROGRAMS
// ============================================================

export interface UserProgramDay {
  week: number;
  dayIndex: number;
  label: DayLabel;
  isActivation: boolean;
  isRest: boolean;
  exercises: { exerciseId: string; planNote?: string }[]; // NEW: Added planNote to exercises
  trainingStyleId?: TrainingStyleId;
}

export interface UserProgram {
  id: string;
  name: string;
  isCustom: true;
  weeks: number;
  daysPerWeek: number;
  schedule: UserProgramDay[];
  programStartDate?: string; // ISO string for program start date
  createdAt: Date;
  updatedAt: Date;
}

export interface ValidationWarning {
  type: 'undertraining' | 'overtraining' | 'consecutive' | 'activation_after_heavy';
  muscle: MuscleGroup;
  message: string;
  severity: 'error' | 'warning';
}

export interface MuscleFrequency {
  muscle: MuscleGroup;
  fullSessions: number;
  activationSessions: number;
  consecutiveDays: boolean;
}

// ============================================================
// FREESTYLE MODE
// ============================================================

export interface FreestyleSession {
  date: string; // ISO date string
  dayType: 'PUSH' | 'PULL' | 'LEGS';
  methodId: string; // trainingStyleId
}

export interface FreestyleState {
  active: boolean;
  weeksPlanned: number; // user chooses, e.g. 3–5 weeks
  sessions: FreestyleSession[];
}
