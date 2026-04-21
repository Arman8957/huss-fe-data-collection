
// ============================================================
// SESSION HELPERS
// ============================================================
// Helper functions for creating and managing workout sessions
// ============================================================

import { getMonsterWeekPlan } from '@/data/monsterWeekPlan';
import { trainingStyles } from '@/data/trainingStyles';
import { getTrainingProgram } from '@/data/trainingPrograms';
import { getProgram3Schedule, getProgram3PushMethod, getProgram3PullMethod, getProgram3LegsMethod } from '@/utils/programHelpers';

export interface WorkoutSession {
  programId: string;
  programName: string;
  week: number;
  dayType: 'Push' | 'Pull' | 'Legs' | 'Activation';
  trainingStyleId: string;
  trainingStyleName: string;
  mainMuscles: string[];
  title: string;
}

/**
 * Derive main muscles from day type
 */
function getMainMuscles(dayType: 'Push' | 'Pull' | 'Legs' | 'Activation'): string[] {
  switch (dayType) {
    case 'Push':
      return ['Chest', 'Shoulders', 'Triceps'];
    case 'Pull':
      return ['Back', 'Biceps', 'Traps'];
    case 'Legs':
      return ['Quads', 'Hamstrings', 'Calves'];
    case 'Activation':
      return ['Activation'];
    default:
      return [];
  }
}

/**
 * Create a flat list of all workout sessions across all programs
 */
export function createAllSessions(): WorkoutSession[] {
  const sessions: WorkoutSession[] = [];
  
  // Program 1: Classic 10-Week Monster Confusion
  const program1 = getTrainingProgram('program_1_classic');
  if (program1) {
    for (let week = 1; week <= 10; week++) {
      // Push
      const pushPlan = getMonsterWeekPlan(week, 'Push');
      if (pushPlan) {
        const pushStyle = trainingStyles.find(s => s.id === pushPlan.style_key);
        sessions.push({
          programId: 'program_1_classic',
          programName: program1.program_name,
          week,
          dayType: 'Push',
          trainingStyleId: pushPlan.style_key,
          trainingStyleName: pushStyle?.name || pushPlan.style_name,
          mainMuscles: getMainMuscles('Push'),
          title: `Week ${week} – Push (${pushStyle?.name || pushPlan.style_name})`,
        });
      }
      
      // Pull
      const pullPlan = getMonsterWeekPlan(week, 'Pull');
      if (pullPlan) {
        const pullStyle = trainingStyles.find(s => s.id === pullPlan.style_key);
        sessions.push({
          programId: 'program_1_classic',
          programName: program1.program_name,
          week,
          dayType: 'Pull',
          trainingStyleId: pullPlan.style_key,
          trainingStyleName: pullStyle?.name || pullPlan.style_name,
          mainMuscles: getMainMuscles('Pull'),
          title: `Week ${week} – Pull (${pullStyle?.name || pullPlan.style_name})`,
        });
      }
      
      // Legs
      const legsPlan = getMonsterWeekPlan(week, 'Legs');
      if (legsPlan) {
        const legsStyle = trainingStyles.find(s => s.id === legsPlan.style_key);
        sessions.push({
          programId: 'program_1_classic',
          programName: program1.program_name,
          week,
          dayType: 'Legs',
          trainingStyleId: legsPlan.style_key,
          trainingStyleName: legsStyle?.name || legsPlan.style_name,
          mainMuscles: getMainMuscles('Legs'),
          title: `Week ${week} – Legs (${legsStyle?.name || legsPlan.style_name})`,
        });
      }
    }
  }
  
  // Program 2: Modernized 10-Week Monster Confusion
  const program2 = getTrainingProgram('program_2_modernized');
  if (program2) {
    for (let week = 1; week <= 10; week++) {
      // Push
      const pushPlan = getMonsterWeekPlan(week, 'Push');
      if (pushPlan) {
        const pushStyle = trainingStyles.find(s => s.id === pushPlan.style_key);
        sessions.push({
          programId: 'program_2_modernized',
          programName: program2.program_name,
          week,
          dayType: 'Push',
          trainingStyleId: pushPlan.style_key,
          trainingStyleName: pushStyle?.name || pushPlan.style_name,
          mainMuscles: getMainMuscles('Push'),
          title: `Week ${week} – Push (${pushStyle?.name || pushPlan.style_name})`,
        });
      }
      
      // Pull
      const pullPlan = getMonsterWeekPlan(week, 'Pull');
      if (pullPlan) {
        const pullStyle = trainingStyles.find(s => s.id === pullPlan.style_key);
        sessions.push({
          programId: 'program_2_modernized',
          programName: program2.program_name,
          week,
          dayType: 'Pull',
          trainingStyleId: pullPlan.style_key,
          trainingStyleName: pullStyle?.name || pullPlan.style_name,
          mainMuscles: getMainMuscles('Pull'),
          title: `Week ${week} – Pull (${pullStyle?.name || pullPlan.style_name})`,
        });
      }
      
      // Legs
      const legsPlan = getMonsterWeekPlan(week, 'Legs');
      if (legsPlan) {
        const legsStyle = trainingStyles.find(s => s.id === legsPlan.style_key);
        sessions.push({
          programId: 'program_2_modernized',
          programName: program2.program_name,
          week,
          dayType: 'Legs',
          trainingStyleId: legsPlan.style_key,
          trainingStyleName: legsStyle?.name || legsPlan.style_name,
          mainMuscles: getMainMuscles('Legs'),
          title: `Week ${week} – Legs (${legsStyle?.name || legsPlan.style_name})`,
        });
      }
      
      // Activation
      const activationPlan = getMonsterWeekPlan(week, 'Activation');
      if (activationPlan) {
        const activationStyle = trainingStyles.find(s => s.id === activationPlan.style_key);
        sessions.push({
          programId: 'program_2_modernized',
          programName: program2.program_name,
          week,
          dayType: 'Activation',
          trainingStyleId: activationPlan.style_key,
          trainingStyleName: activationStyle?.name || activationPlan.style_name,
          mainMuscles: getMainMuscles('Activation'),
          title: `Week ${week} – Activation Day`,
        });
      }
    }
  }
  
  // Program 3: Huss' 8-Week Beast Confusion
  const program3 = getTrainingProgram('program_3_huss_beast');
  if (program3) {
    for (let week = 1; week <= 8; week++) {
      const schedule = getProgram3Schedule(week);
      
      // Day 1
      const day1Method = schedule.day1 === 'Push' 
        ? getProgram3PushMethod(week, true)
        : getProgram3PullMethod(week, true);
      const day1Style = trainingStyles.find(s => s.name === day1Method);
      sessions.push({
        programId: 'program_3_huss_beast',
        programName: program3.program_name,
        week,
        dayType: schedule.day1,
        trainingStyleId: day1Style?.id || '',
        trainingStyleName: day1Method,
        mainMuscles: getMainMuscles(schedule.day1),
        title: `Week ${week} – ${schedule.day1} (${day1Method})`,
      });
      
      // Day 3
      const day3Method = schedule.day3 === 'Push'
        ? getProgram3PushMethod(week, false)
        : getProgram3PullMethod(week, false);
      const day3Style = trainingStyles.find(s => s.name === day3Method);
      sessions.push({
        programId: 'program_3_huss_beast',
        programName: program3.program_name,
        week,
        dayType: schedule.day3,
        trainingStyleId: day3Style?.id || '',
        trainingStyleName: day3Method,
        mainMuscles: getMainMuscles(schedule.day3),
        title: `Week ${week} – ${schedule.day3} (${day3Method})`,
      });
      
      // Day 5
      const day5Method = schedule.day5 === 'Push'
        ? getProgram3PushMethod(week, false)
        : getProgram3PullMethod(week, false);
      const day5Style = trainingStyles.find(s => s.name === day5Method);
      sessions.push({
        programId: 'program_3_huss_beast',
        programName: program3.program_name,
        week,
        dayType: schedule.day5,
        trainingStyleId: day5Style?.id || '',
        trainingStyleName: day5Method,
        mainMuscles: getMainMuscles(schedule.day5),
        title: `Week ${week} – ${schedule.day5} (${day5Method})`,
      });
      
      // Day 6 (Legs)
      const legsMethod = getProgram3LegsMethod(week);
      const legsStyle = trainingStyles.find(s => s.name === legsMethod);
      sessions.push({
        programId: 'program_3_huss_beast',
        programName: program3.program_name,
        week,
        dayType: 'Legs',
        trainingStyleId: legsStyle?.id || '',
        trainingStyleName: legsMethod,
        mainMuscles: getMainMuscles('Legs'),
        title: `Week ${week} – Legs (${legsMethod})`,
      });
    }
  }
  
  return sessions;
}
