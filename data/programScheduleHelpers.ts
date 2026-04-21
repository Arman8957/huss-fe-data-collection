
// data/programScheduleHelpers.ts
import { ProgramId, StaticProgramSchedule } from '@/types/workout';
import { getStaticScheduleForProgram } from './programSchedules';

interface HasOnTheFlySchedule {
  onTheFlySchedule?: StaticProgramSchedule | null;
}

/**
 * Unified way to fetch the correct program schedule.
 * - Classic / Modern / Beast → static schedules
 * - On-the-fly → stored schedule generated at creation time
 */
export function getProgramSchedule(
  programId: ProgramId,
  userSettings: HasOnTheFlySchedule
): StaticProgramSchedule | null {
  if (programId === 'on_the_fly') {
    return userSettings.onTheFlySchedule ?? null;
  }
  return getStaticScheduleForProgram(programId);
}
