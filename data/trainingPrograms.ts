
import { ProgramId, ProgramType, TrainingProgram } from '@/types/workout';

// Central registry of all available training programs.
// Logic in the app (program selection, plan/today) will key off `id`.

export const trainingPrograms: TrainingProgram[] = [
  {
    id: 'monster_10_classic',
    name: '10-Week Monster Confusion (Classic)',
    description:
      '3 days/week: Push, Pull, Legs with rotating methods (5x5, Bulldozer, Max-OT, 8x8, Yates, etc.).',
    duration_weeks: 10,
    type: 'static',
  },
  {
    id: 'monster_10_modern',
    name: '10-Week Monster Confusion (Modernized)',
    description:
      '4 days/week: alternating Push- and Pull-emphasis weeks with Push, Pull, Legs + extra Push/Pull day.',
    duration_weeks: 10,
    type: 'static',
  },
  {
    id: 'beast_8',
    name: 'HUSS 8-Week Beast',
    description:
      '4 days/week hypertrophy system: Push, Pull, Legs + Triceps, with alternating Push/Pull emphasis and built-in activation work.',
    duration_weeks: 8,
    type: 'static',
  },
  {
    id: 'on_the_fly',
    name: 'On-the-fly / Auto Program',
    description:
      'User-generated program based on chosen days/week, split type and add-ons, following your global rest-day rules.',
    duration_weeks: null, // configurable per user
    type: 'custom',
  },
];

// Helper to find a program by id.
export function getTrainingProgramById(id: ProgramId): TrainingProgram | undefined {
  return trainingPrograms.find((p) => p.id === id);
}

// Helper to get all training programs.
export function getAllTrainingPrograms(): TrainingProgram[] {
  return trainingPrograms;
}
