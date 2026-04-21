
// ============================================================
// 2-2-2 QUICK-FIT PROGRAM
// ============================================================
// Minimal-time, high-impact training for busy people in their 40s.
// Only 2 workouts per week. Each workout uses just two exercises
// and two intense working sets per exercise.
// ============================================================

export interface TwoTwoTwoExercise {
  name: string;
  sets: number;
  reps: string;
  cue?: string;
}

export interface TwoTwoTwoWorkout {
  day: string;
  focus: string;
  exercises: TwoTwoTwoExercise[];
}

export interface TwoTwoTwoProgram {
  id: string;
  name: string;
  description: string;
  frequency: string;
  suggestedDays: string[];
  structure: TwoTwoTwoWorkout[];
  notes: string[];
  duration_weeks: number;
  has_activation_sets: boolean;
  has_alternating_schedule: boolean;
}

export const twoTwoTwoProgram: TwoTwoTwoProgram = {
  id: '222-program',
  name: '2-2-2 Quick-Fit Program',
  description:
    'Minimal-time, high-impact training for busy people in their 40s. Only 2 workouts per week. Each workout uses just two exercises and two intense working sets per exercise.',
  frequency: '2 workouts/week',
  suggestedDays: ['Tuesday', 'Friday'],
  structure: [
    {
      day: 'Workout A',
      focus: 'Full Body',
      exercises: [
        { name: 'Squat or Leg Press', sets: 2, reps: '6–10', cue: 'High effort' },
        { name: 'Bench Press or Chest Press', sets: 2, reps: '6–10' },
      ],
    },
    {
      day: 'Workout B',
      focus: 'Full Body',
      exercises: [
        { name: 'Deadlift or RDL', sets: 2, reps: '6–10' },
        { name: 'Pull-ups or Lat Pulldown', sets: 2, reps: '6–10' },
      ],
    },
  ],
  notes: [
    'Warm up before each exercise.',
    'Both working sets should be taken near muscular fatigue.',
    'If you hit the top reps two sessions in a row, increase load slightly.',
    'Optional: light mobility or cardio on off-days.',
  ],
  duration_weeks: 52, // Year-round program
  has_activation_sets: false,
  has_alternating_schedule: true, // Alternates between Workout A and B
};
