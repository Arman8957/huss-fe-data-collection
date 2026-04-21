
import { TrainingStyle } from '@/types/workout';

export interface TrainingStyleMetadata {
  sets?: number;
  reps?: number;
  repsRange?: string;
  targetRepsTotal?: number;
  restSeconds?: string;
  restSecondsBetweenBursts?: number;
  durationSeconds?: string;
}

export const trainingStylesMetadata: Record<string, TrainingStyleMetadata> = {
  'style_5x5': {
    sets: 5,
    reps: 5,
    restSeconds: '120-180',
  },
  'style_max_ot': {
    sets: 6,
    reps: 4,
    restSeconds: '120-180',
  },
  'style_bulldozer': {
    targetRepsTotal: 20,
    sets: 1,
    restSecondsBetweenBursts: 15,
  },
  'style_burns': {
    targetRepsTotal: 50,
    sets: 1,
    restSecondsBetweenBursts: 20,
  },
  'style_gironda_8x8': {
    sets: 8,
    reps: 8,
    restSeconds: '15-30',
  },
  'style_10x3': {
    sets: 10,
    reps: 3,
    restSeconds: '45',
  },
  'style_high_reps': {
    sets: 3,
    repsRange: '10-20',
    restSeconds: '45-60',
  },
  'style_yates': {
    sets: 1,
    reps: 8,
    restSeconds: '90-120',
  },
  'style_westside': {
    sets: 6,
    reps: 3,
    restSeconds: '120-180',
  },
  'style_activation': {
    sets: 2,
    reps: 12,
    durationSeconds: '20-30',
    restSeconds: '30-45',
  },
};

export const trainingStyles: TrainingStyle[] = [
  {
    id: 'style_5x5',
    name: '5×5',
    description: '5 sets of 5 heavy reps.',
    instructions: 'Classic strength and mass builder using 5 sets of 5 reps at around 80-85% of your 1RM. Warm up thoroughly, then perform 5 challenging work sets of 5 reps with 2-3 minutes rest between sets. Increase weight when you can complete all 5×5 with solid form. This method builds both strength and muscle mass through progressive overload on compound movements.',
  },
  {
    id: 'style_max_ot',
    name: 'Max-OT',
    description: '6-9 heavy sets of 4-6 reps on a key lift.',
    instructions: 'Max-OT (Maximum Overload Training) focuses on heavy, low-rep work to maximize strength and dense muscle growth. For each primary compound movement, perform 4-6 reps per set for around 6-9 total sets. Rest 2-3 minutes between sets. Focus on progressive overload with heavy weights (around 85-90% 1RM) and perfect form. This high-volume heavy approach builds both strength and size.',
  },
  {
    id: 'style_bulldozer',
    name: 'Bulldozer Training',
    description: '1 rest-pause set to 20 total reps.',
    instructions: 'Bulldozer Training is a rest-pause style inspired by DoggCrapp and Max-Stim principles. Use a moderately heavy weight (around 70-75% 1RM). Perform reps short of failure, rest 15-20 seconds (take 10-15 deep breaths), then repeat until you reach your total target of 20 reps. The goal is to accumulate volume through strategic rest-pause clusters without going to complete failure. This builds both strength and hypertrophy through high-density work.',
  },
  {
    id: 'style_burns',
    name: 'Burns',
    description: 'One brutal rest-pause set to 50 total reps.',
    instructions: 'Do as many reps as possible, rest up to 20s, repeat until 50 total reps. One working set. Burns is an extreme metabolic and hypertrophy protocol using rest-pause technique. Use moderate weight (around 50-60% 1RM) and perform reps until near failure, rest for a maximum of 20 seconds (take deep breaths), then continue. Repeat this rest-pause pattern until you hit 50 total reps. The burn and metabolic stress are intense! This method creates extreme hypertrophy through metabolic stress and lactate accumulation.',
  },
  {
    id: 'style_gironda_8x8',
    name: 'Gironda 8×8',
    description: '8 sets of 8 reps with minimal rest.',
    instructions: 'Eight sets of eight reps with 15-30 seconds rest, focused on density, tempo, pump, and strict execution. Perform 8 sets of 8 reps with only 15-30 seconds rest between sets. Choose a load that allows you to complete all sets with strict form (around 60-65% 1RM). Density and time under tension are the main stressors here. This creates an incredible pump and metabolic stress for hypertrophy.',
  },
  {
    id: 'style_10x3',
    name: '10×3',
    description: '10 sets of 3 reps with short rest.',
    instructions: '10 sets of 3 reps with approximately 45 seconds rest between sets. Use challenging weight (around 80-85% 1RM) and emphasize speed and crisp form on each rep. This builds strength-speed and neural adaptation. The short rest periods create a unique training stimulus that bridges pure strength and hypertrophy work.',
  },
  {
    id: 'style_high_reps',
    name: 'High-Rep Work',
    description: '3 sets of 10-20 reps.',
    instructions: '10-20 rep range sets for hypertrophy, conditioning, tendon adaptation, and lactate tolerance. Perform 3 sets of 10-20 reps with short rest periods (45-60 seconds) and controlled tempo. Focus on the pump and metabolic stress. Great for muscle endurance, hypertrophy, and building work capacity.',
  },
  {
    id: 'style_yates',
    name: 'Yates / High-Intensity',
    description: 'One all-out HIT set per exercise.',
    instructions: 'Based on Dorian Yates Heavy Duty principles: one all-out work set per exercise taken to complete failure. Use intensity techniques like rest-pause, forced reps, static holds, or slow negatives when appropriate. Avoid extreme negatives on heavy deadlifts and squats for safety. This method maximizes intensity over volume, requiring complete mental focus and effort on each working set.',
  },
  {
    id: 'style_westside',
    name: 'Westside Conjugate',
    description: 'Max-effort + dynamic-effort with accessories.',
    instructions: 'Split between Max Effort (heavy grind singles/triples) and Dynamic Effort (speed strength at ~60%). Start with one movement as Max Effort (heavy singles, doubles, or triples at 90-100% 1RM), then one movement as Dynamic Effort (~60% 1RM with fast, explosive reps and short rest). Finish with assistance work targeting weak points. This method builds both maximal strength and explosive power.',
  },
  {
    id: 'style_20rep_squats',
    name: '20-Rep Squats',
    description: 'High stress metabolic and psychological challenge. One all-out set around 20 reps using deep-breathing pauses.',
    instructions: 'Use around your 10-12RM weight and grind out 20 reps with controlled breathing between reps. Take deep breaths at the top as needed. Follow with higher-rep assistance exercises.',
  },
  {
    id: 'style_moderate_volume',
    name: 'Moderate Volume',
    description: 'Classic bodybuilding approach: ~3 sets per exercise, 6-10 reps, balanced tempo and full ROM.',
    instructions: 'Perform 3 sets of 6-10 reps per exercise with 60-90 seconds rest between sets. Use controlled tempo on both concentric and eccentric phases. Focus on the mind-muscle connection.',
  },
  {
    id: 'style_singles_doubles_triples',
    name: 'Singles / Doubles / Triples',
    description: 'Rest-paused low-rep heavy work targeting neural adaptation and strength plateau breaking.',
    instructions: 'Perform heavy sets of 1-3 reps with 10-15 deep breaths between clusters. Continue until you accumulate enough total heavy reps (typically 10-15 total). This builds maximal strength.',
  },
  {
    id: 'style_activation',
    name: 'Activation',
    description: 'Very light activation and priming, not a workout.',
    instructions: 'Activation work is designed for the Modernized MC Activation Day. This is NOT a workout - it is very light band work, mobility drills, and blood flow priming. Perform 1-2 sets of 8-15 reps or 20-30 seconds of movement with minimal resistance. The goal is to activate muscles, improve blood flow, and prime movement patterns without creating any fatigue. Rest is short (30-45 seconds) but the emphasis is on quality movement, not intensity. This prepares your body for the heavy training days ahead.',
  },
];
