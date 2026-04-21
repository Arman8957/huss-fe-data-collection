
// ============================================================
// PROGRAM HELPERS
// ============================================================
// Helper functions for program-specific logic
// ============================================================

import { MonsterWeekPlan } from '@/data/monsterWeekPlan';

/**
 * Get the schedule for Program 3 (Huss' 8-Week Beast Confusion)
 * This program has an alternating weekly schedule
 */
export function getProgram3Schedule(weekNumber: number): {
  day1: 'Push' | 'Pull';
  day3: 'Push' | 'Pull';
  day5: 'Push' | 'Pull';
  day6: 'Legs';
} {
  const isOddWeek = weekNumber % 2 === 1;
  
  if (isOddWeek) {
    // Odd weeks: Push, Pull, Push, Legs
    return {
      day1: 'Push',
      day3: 'Pull',
      day5: 'Push',
      day6: 'Legs',
    };
  } else {
    // Even weeks: Pull, Push, Pull, Legs
    return {
      day1: 'Pull',
      day3: 'Push',
      day5: 'Pull',
      day6: 'Legs',
    };
  }
}

/**
 * Get the condensed method schedule for Program 3
 * Program 3 condenses 10 weeks into 8 weeks
 */
export function getProgram3Methods(): {
  push: string[];
  pull: string[];
  legs: string[];
} {
  // Original 10-week Push methods (20 total Push days)
  const originalPushMethods = [
    '5x5', '5x5',                     // Week 1
    'Bulldozer', 'Bulldozer',         // Week 2
    'Max-OT', 'Max-OT',               // Week 3
    'Burns', 'Burns',                 // Week 4
    'Moderate', 'Moderate',           // Week 5
    'Gironda 8x8', 'Gironda 8x8',     // Week 6
    'Westside', 'Westside',           // Week 7
    'High Reps', 'High Reps',         // Week 8
    '10x3', '10x3',                   // Week 9
    'Yates', 'Yates',                 // Week 10
  ];
  
  // Original 10-week Pull methods (20 total Pull days)
  const originalPullMethods = [
    'Burns', 'Burns',                 // Week 1
    'Moderate', 'Moderate',           // Week 2
    'Gironda 8x8', 'Gironda 8x8',     // Week 3
    'Westside', 'Westside',           // Week 4
    'High Reps', 'High Reps',         // Week 5
    '10x3', '10x3',                   // Week 6
    'Yates', 'Yates',                 // Week 7
    '5x5', '5x5',                     // Week 8
    'Bulldozer', 'Bulldozer',         // Week 9
    'Max-OT', 'Max-OT',               // Week 10
  ];
  
  // Original 10-week Legs methods (10 total Legs days)
  // Remove Max-OT (week 7) and 10x3 (week 3)
  const originalLegsMethods = [
    'Westside',        // Week 1
    'High Reps',       // Week 2
    // '10x3',         // Week 3 - REMOVED
    'Yates',           // Week 4
    '5x5',             // Week 5
    'Bulldozer',       // Week 6
    // 'Max-OT',       // Week 7 - REMOVED
    'Burns',           // Week 8
    'Moderate',        // Week 9
    'Gironda 8x8',     // Week 10
  ];
  
  return {
    push: originalPushMethods,
    pull: originalPullMethods,
    legs: originalLegsMethods,
  };
}

/**
 * Map a Push day index to the correct method for Program 3
 * Program 3 has alternating Push days, so we need to map them correctly
 */
export function getProgram3PushMethod(weekNumber: number, isDay1: boolean): string {
  const methods = getProgram3Methods().push;
  
  // Calculate the Push day index based on week and position
  // We need to count total Push days up to this point
  let pushDayCount = 0;
  
  for (let w = 1; w < weekNumber; w++) {
    const schedule = getProgram3Schedule(w);
    // Count Push days in this week
    if (schedule.day1 === 'Push') pushDayCount++;
    if (schedule.day3 === 'Push') pushDayCount++;
    if (schedule.day5 === 'Push') pushDayCount++;
  }
  
  // Now add current week's position
  const schedule = getProgram3Schedule(weekNumber);
  if (isDay1) {
    // This is day 1
    if (schedule.day1 === 'Push') {
      return methods[pushDayCount % methods.length];
    }
  } else {
    // This is day 3 or day 5
    if (schedule.day1 === 'Push') pushDayCount++;
    if (schedule.day3 === 'Push' && !isDay1) {
      return methods[pushDayCount % methods.length];
    }
    if (schedule.day3 === 'Push') pushDayCount++;
    if (schedule.day5 === 'Push') {
      return methods[pushDayCount % methods.length];
    }
  }
  
  return methods[0]; // Fallback
}

/**
 * Map a Pull day index to the correct method for Program 3
 */
export function getProgram3PullMethod(weekNumber: number, isDay1: boolean): string {
  const methods = getProgram3Methods().pull;
  
  // Calculate the Pull day index based on week and position
  let pullDayCount = 0;
  
  for (let w = 1; w < weekNumber; w++) {
    const schedule = getProgram3Schedule(w);
    // Count Pull days in this week
    if (schedule.day1 === 'Pull') pullDayCount++;
    if (schedule.day3 === 'Pull') pullDayCount++;
    if (schedule.day5 === 'Pull') pullDayCount++;
  }
  
  // Now add current week's position
  const schedule = getProgram3Schedule(weekNumber);
  if (isDay1) {
    // This is day 1
    if (schedule.day1 === 'Pull') {
      return methods[pullDayCount % methods.length];
    }
  } else {
    // This is day 3 or day 5
    if (schedule.day1 === 'Pull') pullDayCount++;
    if (schedule.day3 === 'Pull' && !isDay1) {
      return methods[pullDayCount % methods.length];
    }
    if (schedule.day3 === 'Pull') pullDayCount++;
    if (schedule.day5 === 'Pull') {
      return methods[pullDayCount % methods.length];
    }
  }
  
  return methods[0]; // Fallback
}

/**
 * Get the Legs method for Program 3
 */
export function getProgram3LegsMethod(weekNumber: number): string {
  const methods = getProgram3Methods().legs;
  return methods[(weekNumber - 1) % methods.length];
}
