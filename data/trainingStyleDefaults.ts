
import { TrainingStyleId } from '@/types/workout';

/**
 * Default coaching notes for each training style
 * These notes are automatically applied to exercises when creating programs or starting freestyle workouts
 */
export const trainingStyleDefaults: Record<TrainingStyleId, string> = {
  style_max_ot: 'Heavy sets of 4–6 reps. Long rests (2-3 min). Stop 1–2 reps before failure. Focus on progressive overload.',
  
  style_gironda_8x8: '8 sets of 8 reps. Short 15–30s rest. Keep weight moderate (60-65% 1RM). Focus on pump and density.',
  
  style_burns: 'One rest-pause set to 50 total reps. Never rest more than 20s between clusters. Extreme metabolic stress.',
  
  style_5x5: '5 sets of 5 heavy reps (80-85% 1RM). Focus on tight form. Rest 2-3 minutes between sets.',
  
  style_bulldozer: 'One set to 20 total reps in short clusters. Rest 15–20s between bursts. Stop short of failure each cluster.',
  
  style_high_reps: '3 sets of 10–20 reps. Control the tempo. Rest 45-60s. Focus on muscle endurance and pump.',
  
  style_yates: 'One all-out working set to complete failure. 1–2 warmup sets before. Slow eccentric (3-4 seconds).',
  
  style_westside: 'Main heavy or speed work, then focused assistance work. Max effort: 90-100% 1RM. Dynamic effort: 60% 1RM with speed.',
  
  style_20rep_squats: 'One brutal set of 20 reps with deep breathing pauses. Use your 10-12RM weight. Mental toughness required.',
  
  style_moderate_volume: 'Classic bodybuilding: 3 sets of 6-10 reps. Controlled tempo. Rest 60-90s. Mind-muscle connection.',
  
  style_singles_doubles_triples: 'Heavy sets of 1-3 reps with 10-15 deep breaths between clusters. Neural adaptation focus.',
  
  style_10x3: '10 sets of 3 reps with 45s rest. Use 80-85% 1RM. Emphasize speed and crisp form on each rep.',
  
  style_activation: 'Very light activation work. 2 sets of 10-12 reps. Focus on movement quality, not intensity. Priming only.',
};

/**
 * Get default coaching note for a training style
 */
export function getDefaultCoachingNote(trainingStyleId: TrainingStyleId): string {
  return trainingStyleDefaults[trainingStyleId] || 'Follow the prescribed sets, reps, and rest periods for this training method.';
}
