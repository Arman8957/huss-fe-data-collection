
// data/programSchedules.ts
import { ProgramId, StaticProgramSchedule } from '@/types/workout';

function createMonsterClassic(): StaticProgramSchedule {
  const weeks = [];
  for (let w = 1; w <= 10; w++) {
    weeks.push({
      programId: 'monster_10_classic',
      weekNumber: w,
      days: [
        { id: `monster_classic_w${w}_push`, weekNumber: w, dayIndex: 1, label: 'Push' },
        { id: `monster_classic_w${w}_pull`, weekNumber: w, dayIndex: 2, label: 'Pull' },
        { id: `monster_classic_w${w}_legs`, weekNumber: w, dayIndex: 3, label: 'Legs' },
      ],
    });
  }
  return { programId: 'monster_10_classic', weeks };
}

function createMonsterModern(): StaticProgramSchedule {
  const weeks = [];
  for (let w = 1; w <= 10; w++) {
    const odd = w % 2 === 1;
    weeks.push({
      programId: 'monster_10_modern',
      weekNumber: w,
      days: odd
        ? [
            { id: `monster_mod_w${w}_push1`, weekNumber: w, dayIndex: 1, label: 'Push' },
            { id: `monster_mod_w${w}_pull`, weekNumber: w, dayIndex: 2, label: 'Pull' },
            { id: `monster_mod_w${w}_legs`, weekNumber: w, dayIndex: 3, label: 'Legs' },
            { id: `monster_mod_w${w}_push2`, weekNumber: w, dayIndex: 4, label: 'Push' },
          ]
        : [
            { id: `monster_mod_w${w}_pull1`, weekNumber: w, dayIndex: 1, label: 'Pull' },
            { id: `monster_mod_w${w}_push`, weekNumber: w, dayIndex: 2, label: 'Push' },
            { id: `monster_mod_w${w}_legs`, weekNumber: w, dayIndex: 3, label: 'Legs' },
            { id: `monster_mod_w${w}_pull2`, weekNumber: w, dayIndex: 4, label: 'Pull' },
          ],
    });
  }
  return { programId: 'monster_10_modern', weeks };
}

function createBeast8(): StaticProgramSchedule {
  const weeks = [];
  for (let w = 1; w <= 8; w++) {
    const odd = w % 2 === 1;
    weeks.push({
      programId: 'beast_8',
      weekNumber: w,
      days: odd
        ? [
            { id: `beast_w${w}_push1`, weekNumber: w, dayIndex: 1, label: 'Push' },
            { id: `beast_w${w}_pull`, weekNumber: w, dayIndex: 2, label: 'Pull' },
            {
              id: `beast_w${w}_legs_triceps`,
              weekNumber: w,
              dayIndex: 3,
              label: 'Legs + Triceps',
            },
            { id: `beast_w${w}_push2`, weekNumber: w, dayIndex: 4, label: 'Push' },
          ]
        : [
            { id: `beast_w${w}_pull1`, weekNumber: w, dayIndex: 1, label: 'Pull' },
            { id: `beast_w${w}_push`, weekNumber: w, dayIndex: 2, label: 'Push' },
            {
              id: `beast_w${w}_legs_triceps`,
              weekNumber: w,
              dayIndex: 3,
              label: 'Legs + Triceps',
            },
            { id: `beast_w${w}_pull2`, weekNumber: w, dayIndex: 4, label: 'Pull' },
          ],
    });
  }
  return { programId: 'beast_8', weeks };
}

export const monster10ClassicSchedule = createMonsterClassic();
export const monster10ModernSchedule = createMonsterModern();
export const beast8Schedule = createBeast8();

export function getStaticScheduleForProgram(programId: ProgramId): StaticProgramSchedule | null {
  switch (programId) {
    case 'monster_10_classic':
      return monster10ClassicSchedule;
    case 'monster_10_modern':
      return monster10ModernSchedule;
    case 'beast_8':
      return beast8Schedule;
    default:
      return null;
  }
}
