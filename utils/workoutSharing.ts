
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import { captureRef } from 'react-native-view-shot';
import { Alert, Platform } from 'react-native';

export interface WorkoutSummaryData {
  programName: string;
  weekNumber: number;
  dayNumber: number;
  dayType: 'Push' | 'Pull' | 'Legs';
  totalSets: number;
  totalVolume: number;
  units: 'kg' | 'lb';
  completedExercises: number;
  totalExercises: number;
  absExercises?: number;
}

/**
 * Share workout summary as an image
 * @param viewRef - Reference to the view to capture
 * @param summaryData - Workout summary data
 */
export async function shareWorkoutSummary(
  viewRef: any,
  summaryData: WorkoutSummaryData
): Promise<void> {
  try {
    // Check if sharing is available
    const isAvailable = await Sharing.isAvailableAsync();
    if (!isAvailable) {
      Alert.alert(
        'Sharing Not Available',
        'Sharing is not available on this device. Please try on a different device or platform.'
      );
      return;
    }

    // Capture the view as an image
    const uri = await captureRef(viewRef, {
      format: 'png',
      quality: 1,
      result: 'tmpfile',
    });

    console.log('Captured image URI:', uri);

    // Share the image
    await Sharing.shareAsync(uri, {
      mimeType: 'image/png',
      dialogTitle: 'Share Your Workout',
      UTI: 'public.png',
    });

    console.log('Workout summary shared successfully');
  } catch (error) {
    console.error('Error sharing workout summary:', error);
    Alert.alert(
      'Sharing Failed',
      'Unable to share workout summary. Please try again.'
    );
  }
}

/**
 * Generate workout summary text for social media
 * @param summaryData - Workout summary data
 * @returns Formatted text for social media
 */
export function generateWorkoutSummaryText(summaryData: WorkoutSummaryData): string {
  const { programName, weekNumber, dayNumber, dayType, totalSets, totalVolume, units, absExercises } = summaryData;
  
  const absText = absExercises && absExercises > 0 
    ? `\n✅ Core finisher: ${absExercises} exercise${absExercises > 1 ? 's' : ''}!` 
    : '';
  
  return `💪 Just crushed it!

I'm doing the ${programName}...
Week ${weekNumber}, Day ${dayNumber} (${dayType})

📊 Stats:
• ${totalSets} sets completed
• ${totalVolume.toFixed(0)} ${units} total volume${absText}

#MonsterConfusion #WorkoutComplete #FitnessJourney #GymLife`;
}

/**
 * Get day number from day type (Push = 1, Pull = 3, Legs = 5)
 * @param dayType - Day type
 * @returns Day number
 */
export function getDayNumber(dayType: 'Push' | 'Pull' | 'Legs'): number {
  switch (dayType) {
    case 'Push':
      return 1;
    case 'Pull':
      return 3;
    case 'Legs':
      return 5;
    default:
      return 1;
  }
}
