
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Platform,
  Modal,
  Switch,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useThemeColors } from '@/styles/commonStyles';
import { trainingStyles } from '@/data/trainingStyles';
import { workoutExercises } from '@/data/workoutExercises';
import { exercises } from '@/data/exercises';
import { getMonsterWeekPlan } from '@/data/monsterWeekPlan';
import { useWorkoutStorage } from '@/hooks/useWorkoutStorage';
import { useBFRStorage } from '@/hooks/useBFRStorage';
import { SetLog } from '@/types/workout';
import { IconSymbol } from '@/components/IconSymbol';
import { isAccessoryExercise, getDayTypeLimbType } from '@/utils/bfrHelpers';
import { getAbsExercisesForWorkout } from '@/utils/absHelpers';
import { AbsExercise } from '@/types/workout';
import { WorkoutSummaryCard } from '@/components/WorkoutSummaryCard';
import { shareWorkoutSummary, getDayNumber, WorkoutSummaryData } from '@/utils/workoutSharing';
import { CameraFormMonitor } from '@/components/CameraFormMonitor';
import { getActivationExercises } from '@/data/activationExercises';
import { getTrainingProgramById } from '@/data/trainingPrograms';
import { bfrExercises } from '@/data/bfrExercises';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TwoTwoTwoEducationModal } from '@/components/TwoTwoTwoEducationModal';
import { 
  shouldIncreaseWeight, 
  getProgressionHint, 
  hasIncompleteSets, 
  getIncompleteSetsWarning,
  getAddExerciseWarning,
} from '@/utils/twoTwoTwoHelpers';
import { twoTwoTwoProgram } from '@/data/programs/twoTwoTwoProgram';

const HAS_SEEN_222_INTRO_KEY = '@has_seen_222_intro';

interface SetData {
  set_index: number;
  weight: string;
  reps: string;
  completed: boolean;
  restStartTime?: number;
  hasShownDeviationWarning?: boolean;
}

interface ExerciseSetData {
  exercise_template_id: string;
  sets: SetData[];
  useBFRInstead?: boolean;
  targetReps: number;
}

interface AbsSetData {
  set_index: number;
  reps: string;
  weight: string;
  completed: boolean;
}

interface BFRSetData {
  set_index: number;
  reps: string;
  weight: string;
  completed: boolean;
}

interface ActivationSetData {
  set_index: number;
  reps: string;
  weight: string;
  completed: boolean;
}

export default function WorkoutDetailScreen() {
  const params = useLocalSearchParams<{ id: string; dayType?: string; methodId?: string }>();
  const { id, dayType: freestyleDayType, methodId: freestyleMethodId } = params;
  const router = useRouter();
  const colors = useThemeColors();
  const { 
    userSettings, 
    saveSetLog, 
    getSetLogsForExercise, 
    markWorkoutComplete,
    setLogs,
    absWorkoutLogs,
    saveAbsWorkoutLog,
  } = useWorkoutStorage();
  
  const {
    bfrProfile,
    bfrIntegrationPreference,
    canStartBFRSession,
  } = useBFRStorage();

  // Check if this is a freestyle workout
  const isFreestyle = id === 'freestyle' && freestyleDayType && freestyleMethodId;
  
  // Check if this is a 2-2-2 workout
  const is222Workout = id === '222-A' || id === '222-B';
  
  // State for 2-2-2 education modal
  const [show222Education, setShow222Education] = useState(false);

  const parseWorkoutId = (workoutId: string): { weekNumber: number; dayType: 'Push' | 'Pull' | 'Legs' } | null => {
    const match = workoutId.match(/^w(\d+)_(push|pull|legs)$/i);
    if (!match) return null;
    
    const weekNumber = parseInt(match[1], 10);
    const dayTypeRaw = match[2];
    const dayType = dayTypeRaw.charAt(0).toUpperCase() + dayTypeRaw.slice(1).toLowerCase() as 'Push' | 'Pull' | 'Legs';
    
    return { weekNumber, dayType };
  };

  // For freestyle workouts, create a virtual parsed workout
  const parsedWorkout = isFreestyle 
    ? { 
        weekNumber: 1, 
        dayType: freestyleDayType as 'Push' | 'Pull' | 'Legs' 
      }
    : (id ? parseWorkoutId(id) : null);

  // For freestyle, create a virtual week plan
  const weekPlan = isFreestyle
    ? {
        style_key: freestyleMethodId as string,
        style_name: trainingStyles.find(s => s.id === freestyleMethodId)?.name || 'Unknown',
        exercise_hint: 'Choose exercises that match your training style and focus on proper form.',
        supersets: [],
      }
    : (parsedWorkout ? getMonsterWeekPlan(parsedWorkout.weekNumber, parsedWorkout.dayType) : null);

  const trainingStyle = weekPlan ? trainingStyles.find(s => s.id === weekPlan.style_key) : null;

  // Get current program to check for activation sets
  const currentProgram = userSettings.selectedProgram ? getTrainingProgramById(userSettings.selectedProgram) : null;
  const hasActivationSets = currentProgram?.has_activation_sets || false;

  const [exerciseSets, setExerciseSets] = useState<ExerciseSetData[]>([]);
  const [showInstructions, setShowInstructions] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [showBFRModal, setShowBFRModal] = useState(false);
  const [selectedAccessoryExercise, setSelectedAccessoryExercise] = useState<string | null>(null);
  const [expandedExercises, setExpandedExercises] = useState<Set<string>>(new Set());
  const [absExercises, setAbsExercises] = useState<AbsExercise[]>([]);
  const [absUseWeight, setAbsUseWeight] = useState<{ [key: string]: boolean }>({});
  const [absSets, setAbsSets] = useState<{ [key: string]: AbsSetData[] }>({});
  const [bfrSets, setBfrSets] = useState<{ [key: string]: BFRSetData[] }>({});
  const [activationExercises, setActivationExercises] = useState<any[]>([]);
  const [activationSets, setActivationSets] = useState<{ [key: string]: ActivationSetData[] }>({});
  const [optionalBFRExercises, setOptionalBFRExercises] = useState<any[]>([]);
  const [optionalBFRSets, setOptionalBFRSets] = useState<{ [key: string]: BFRSetData[] }>({});
  const [showShareModal, setShowShareModal] = useState(false);
  const summaryCardRef = useRef<View>(null);
  
  // Camera monitoring state
  const [showCameraMonitor, setShowCameraMonitor] = useState(false);
  const [cameraMonitorExercise, setCameraMonitorExercise] = useState<{
    exerciseId: string;
    exerciseName: string;
    setIndex: number;
    targetReps: number;
  } | null>(null);
  
  // Timer state
  const [timerEnabled, setTimerEnabled] = useState(true);
  const [activeTimer, setActiveTimer] = useState<{
    exerciseId: string;
    setIndex: number;
    startTime: number;
    minTime: number;
    maxTime: number;
  } | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // For freestyle, generate workout exercises dynamically
  // For 2-2-2, generate from program structure
  const mainExercises = is222Workout
    ? (() => {
        const workoutType = id === '222-A' ? 0 : 1;
        const workout = twoTwoTwoProgram.structure[workoutType];
        return workout.exercises.map((ex, index) => ({
          id: `222_${workoutType}_${index}`,
          workout_day_id: id!,
          exercise_template_id: `222_ex_${workoutType}_${index}`, // Placeholder ID
          order_index: index,
          target_sets: ex.sets,
          target_reps: ex.reps,
          target_notes: ex.cue,
          planNote: undefined,
        }));
      })()
    : isFreestyle
    ? (() => {
        const { getFreestyleExercises } = require('@/utils/freestyleHelpers');
        const exercisesWithNotes = getFreestyleExercises(
          freestyleDayType as 'PUSH' | 'PULL' | 'LEGS',
          freestyleMethodId as string
        );
        return exercisesWithNotes.map((exData, index) => ({
          id: `freestyle_${exData.exerciseId}`,
          workout_day_id: 'freestyle',
          exercise_template_id: exData.exerciseId,
          order_index: index,
          target_sets: 3,
          target_reps: '8-12',
          target_notes: undefined,
          planNote: exData.planNote, // Include default coaching note
        }));
      })()
    : (id
        ? workoutExercises
            .filter(we => we.workout_day_id === id)
            .sort((a, b) => a.order_index - b.order_index)
        : []);

  // === MERGED EXERCISES FOR TODAY'S WORKOUT ===
  // All exercises (activation, main, abs, BFR) are loaded and tracked in the workout session.
  // They are managed in separate state arrays for better organization:
  // - activationExercises: Loaded in loadActivationExercises()
  // - mainExercises (workoutExercisesList): Main workout exercises
  // - absExercises: Loaded in loadAbsExercises()
  // - optionalBFRExercises: Loaded in loadOptionalBFRExercises()
  // All are displayed in the workout screen and included in progress tracking.
  const workoutExercisesList = mainExercises;

  const loadOptionalBFRExercises = () => {
    if (!parsedWorkout || bfrIntegrationPreference.mode === 'OFF') {
      console.log('BFR is OFF or no workout parsed');
      return;
    }
    
    console.log('Loading optional BFR exercises for:', parsedWorkout.dayType);
    
    // Get BFR exercises based on day type
    let bfrExs: any[] = [];
    
    if (parsedWorkout.dayType === 'Push') {
      // Push day: Upper body and arms BFR exercises
      bfrExs = bfrExercises.filter(ex => 
        ex.body_focus === 'upper_body' || ex.body_focus === 'arms'
      ).slice(0, 3); // Limit to 3 exercises
    } else if (parsedWorkout.dayType === 'Pull') {
      // Pull day: Upper body and arms BFR exercises
      bfrExs = bfrExercises.filter(ex => 
        ex.body_focus === 'upper_body' || ex.body_focus === 'arms'
      ).slice(0, 3);
    } else if (parsedWorkout.dayType === 'Legs') {
      // Legs day: Legs BFR exercises
      bfrExs = bfrExercises.filter(ex => 
        ex.body_focus === 'legs'
      ).slice(0, 3);
    }
    
    console.log('Loaded optional BFR exercises:', bfrExs.map(e => e.name));
    
    setOptionalBFRExercises(bfrExs);
    
    // Initialize sets for each BFR exercise (4 sets: 30-15-15-15 protocol)
    const setsData: { [key: string]: BFRSetData[] } = {};
    bfrExs.forEach(ex => {
      setsData[ex.id] = [
        { set_index: 1, reps: '30', weight: '0', completed: false },
        { set_index: 2, reps: '15', weight: '0', completed: false },
        { set_index: 3, reps: '15', weight: '0', completed: false },
        { set_index: 4, reps: '15', weight: '0', completed: false },
      ];
    });
    
    console.log('Initialized optional BFR sets:', setsData);
    setOptionalBFRSets(setsData);
  };

  const loadActivationExercises = () => {
    if (!parsedWorkout || !hasActivationSets) {
      console.log('No activation exercises needed');
      return;
    }
    
    console.log('Loading activation exercises for:', parsedWorkout.dayType, 'Week:', parsedWorkout.weekNumber);
    
    const activationExs = getActivationExercises(parsedWorkout.dayType, parsedWorkout.weekNumber);
    console.log('Loaded activation exercises:', activationExs.map(e => e.name));
    
    setActivationExercises(activationExs);
    
    // Initialize sets for each activation exercise (3 sets of 10-12 reps)
    const setsData: { [key: string]: ActivationSetData[] } = {};
    activationExs.forEach(ex => {
      setsData[ex.id] = [
        { set_index: 1, reps: '12', weight: '0', completed: false },
        { set_index: 2, reps: '12', weight: '0', completed: false },
        { set_index: 3, reps: '12', weight: '0', completed: false },
      ];
    });
    
    console.log('Initialized activation sets:', setsData);
    setActivationSets(setsData);
  };

  const loadAbsExercises = () => {
    if (!id || !parsedWorkout) return;
    
    console.log('Loading abs exercises for workout:', id);
    
    // Get abs exercises used this week
    const weekNumber = parsedWorkout.weekNumber;
    const usedAbsLogs = absWorkoutLogs.filter(log => log.week_number === weekNumber);
    const usedExerciseIds = usedAbsLogs.map(log => log.abs_exercise_id);
    
    // Get abs exercises for this workout
    const selectedAbs = getAbsExercisesForWorkout(
      id,
      userSettings.abs_schedule_mode,
      usedExerciseIds
    );
    
    console.log('Selected abs exercises:', selectedAbs);
    
    setAbsExercises(selectedAbs);
    
    // Initialize weight tracking and sets for each abs exercise
    const weightTracking: { [key: string]: boolean } = {};
    const setsData: { [key: string]: AbsSetData[] } = {};
    
    selectedAbs.forEach(ex => {
      weightTracking[ex.id] = false;
      // Initialize 3 sets for each abs exercise
      setsData[ex.id] = [
        { set_index: 1, reps: '12', weight: '0', completed: false },
        { set_index: 2, reps: '12', weight: '0', completed: false },
        { set_index: 3, reps: '12', weight: '0', completed: false },
      ];
    });
    
    console.log('Initialized abs sets:', setsData);
    
    setAbsUseWeight(weightTracking);
    setAbsSets(setsData);
  };

  const initializeExerciseSets = () => {
    const initialSets: ExerciseSetData[] = workoutExercisesList.map(we => {
      const targetSets = typeof we.target_sets === 'number' ? we.target_sets : 3;
      const targetReps = parseTargetReps(we.target_reps);
      const existingLogs = getSetLogsForExercise(id!, we.exercise_template_id);

      const sets: SetData[] = [];
      for (let i = 0; i < targetSets; i++) {
        const existingLog = existingLogs.find(log => log.set_index === i + 1);
        sets.push({
          set_index: i + 1,
          weight: existingLog ? existingLog.weight.toString() : '',
          reps: existingLog ? existingLog.reps.toString() : targetReps.toString(),
          completed: existingLog ? existingLog.completed : false,
          hasShownDeviationWarning: false,
        });
      }

      return {
        exercise_template_id: we.exercise_template_id,
        sets,
        useBFRInstead: false,
        targetReps,
      };
    });

    setExerciseSets(initialSets);
    
    // Initialize BFR sets for accessory exercises
    const bfrSetsData: { [key: string]: BFRSetData[] } = {};
    workoutExercisesList.forEach(we => {
      const exercise = exercises.find(e => e.id === we.exercise_template_id);
      if (exercise && isAccessoryExercise(exercise)) {
        console.log('Initializing BFR sets for exercise:', exercise.name);
        // Initialize 4 sets for BFR (30-15-15-15 protocol)
        bfrSetsData[we.exercise_template_id] = [
          { set_index: 1, reps: '30', weight: '0', completed: false },
          { set_index: 2, reps: '15', weight: '0', completed: false },
          { set_index: 3, reps: '15', weight: '0', completed: false },
          { set_index: 4, reps: '15', weight: '0', completed: false },
        ];
      }
    });
    console.log('Initialized BFR sets:', bfrSetsData);
    setBfrSets(bfrSetsData);
  };

  useEffect(() => {
    if (id && weekPlan) {
      console.log('=== INITIALIZING WORKOUT ===');
      console.log('Workout ID:', id);
      console.log('Parsed Workout:', parsedWorkout);
      console.log('Has Activation Sets:', hasActivationSets);
      console.log('BFR Mode:', bfrIntegrationPreference.mode);
      console.log('Is 2-2-2 Workout:', is222Workout);
      
      initializeExerciseSets();
      loadAbsExercises();
      loadActivationExercises();
      loadOptionalBFRExercises();
      
      // Check if user has seen 2-2-2 intro
      if (is222Workout) {
        checkAndShowEducation();
      }
      
      console.log('=== INITIALIZATION COMPLETE ===');
      console.log('Main Exercises:', mainExercises.length);
      console.log('Activation will be loaded:', hasActivationSets);
      console.log('Abs will be loaded:', userSettings.abs_schedule_mode !== 'none');
      console.log('BFR will be loaded:', bfrIntegrationPreference.mode !== 'OFF');
    }
  }, [id, weekPlan]);

  const checkAndShowEducation = async () => {
    try {
      const hasSeen = await AsyncStorage.getItem(HAS_SEEN_222_INTRO_KEY);
      if (!hasSeen) {
        setShow222Education(true);
      }
    } catch (error) {
      console.error('Error checking 2-2-2 intro status:', error);
    }
  };

  const handleCloseEducation = async () => {
    try {
      await AsyncStorage.setItem(HAS_SEEN_222_INTRO_KEY, 'true');
      setShow222Education(false);
    } catch (error) {
      console.error('Error saving 2-2-2 intro status:', error);
      setShow222Education(false);
    }
  };

  useEffect(() => {
    if (activeTimer && timerEnabled) {
      timerIntervalRef.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - activeTimer.startTime) / 1000);
        setCurrentTime(elapsed);

        // Beep at min time
        if (elapsed === activeTimer.minTime) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }

        // Beep countdown for last 10 seconds before max time
        if (elapsed >= activeTimer.maxTime - 10 && elapsed < activeTimer.maxTime) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }

        // Final beep at max time
        if (elapsed === activeTimer.maxTime) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          stopTimer();
        }
      }, 1000);

      return () => {
        if (timerIntervalRef.current) {
          clearInterval(timerIntervalRef.current);
        }
      };
    }
  }, [activeTimer, timerEnabled]);

  // Parse target reps from string like "3x20" or "5" or "6-10"
  const parseTargetReps = (targetRepsString: string): number => {
    // Handle formats like "3x20", "5x5", "1x20"
    const multiSetMatch = targetRepsString.match(/\d+x(\d+)/i);
    if (multiSetMatch) {
      return parseInt(multiSetMatch[1], 10);
    }
    
    // Handle range formats like "6-10", "8-12"
    const rangeMatch = targetRepsString.match(/(\d+)-(\d+)/);
    if (rangeMatch) {
      const min = parseInt(rangeMatch[1], 10);
      const max = parseInt(rangeMatch[2], 10);
      return Math.floor((min + max) / 2); // Use middle of range
    }
    
    // Handle single number like "5", "10"
    const singleMatch = targetRepsString.match(/(\d+)/);
    if (singleMatch) {
      return parseInt(singleMatch[1], 10);
    }
    
    return 10; // Default fallback
  };

  const startTimer = (exerciseId: string, setIndex: number, restTime: string) => {
    if (!timerEnabled) return;

    const { minTime, maxTime } = parseRestTime(restTime);
    
    setActiveTimer({
      exerciseId,
      setIndex,
      startTime: Date.now(),
      minTime,
      maxTime,
    });
    setCurrentTime(0);
  };

  const stopTimer = () => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
    }
    setActiveTimer(null);
    setCurrentTime(0);
  };

  const parseRestTime = (restTime: string): { minTime: number; maxTime: number } => {
    // Parse rest time strings like "2-3m", "60-90s", "15s", etc.
    const match = restTime.match(/(\d+)(?:-(\d+))?([ms])/);
    if (!match) return { minTime: 60, maxTime: 90 };

    const min = parseInt(match[1], 10);
    const max = match[2] ? parseInt(match[2], 10) : min;
    const unit = match[3];

    const multiplier = unit === 'm' ? 60 : 1;
    return {
      minTime: min * multiplier,
      maxTime: max * multiplier,
    };
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getLastSessionData = (exerciseTemplateId: string) => {
    const allLogsForExercise = setLogs
      .filter(log => 
        log.exercise_template_id === exerciseTemplateId && 
        log.workout_day_id !== id
      )
      .sort((a, b) => new Date(b.logged_at).getTime() - new Date(a.logged_at).getTime());

    if (allLogsForExercise.length === 0) return null;

    const mostRecentDate = allLogsForExercise[0].logged_at;
    const lastSessionLogs = allLogsForExercise.filter(
      log => new Date(log.logged_at).getTime() === new Date(mostRecentDate).getTime()
    );

    return lastSessionLogs;
  };

  const handleUseLastSession = (exerciseTemplateId: string) => {
    const lastSession = getLastSessionData(exerciseTemplateId);
    
    if (!lastSession || lastSession.length === 0) {
      Alert.alert('No Previous Data', 'No previous session data found for this exercise.');
      return;
    }

    setExerciseSets(prev =>
      prev.map(exSet => {
        if (exSet.exercise_template_id === exerciseTemplateId) {
          const updatedSets = exSet.sets.map((set, index) => {
            const lastLog = lastSession.find(log => log.set_index === index + 1);
            if (lastLog) {
              return {
                ...set,
                weight: lastLog.weight.toString(),
                reps: lastLog.reps.toString(),
              };
            }
            return set;
          });
          return { ...exSet, sets: updatedSets };
        }
        return exSet;
      })
    );

    Alert.alert('Success', 'Previous session data loaded!');
  };

  // Get rep deviation color
  const getRepColor = (actualReps: string, targetReps: number): string => {
    const actual = parseInt(actualReps, 10);
    if (isNaN(actual) || actualReps === '') return colors.textSecondary;
    
    const deviation = Math.abs(actual - targetReps);
    const percentDeviation = (deviation / targetReps) * 100;
    
    if (actual === targetReps) {
      return colors.success; // Green - perfect
    } else if (percentDeviation <= 15) {
      return colors.warning; // Orange - minor deviation (within 15%)
    } else {
      return colors.error; // Red - major deviation (over 15%)
    }
  };

  // Show deviation warning - now per set
  const showDeviationWarning = (exerciseTemplateId: string, setIndex: number, actualReps: number, targetReps: number) => {
    const exSet = exerciseSets.find(es => es.exercise_template_id === exerciseTemplateId);
    if (!exSet) return;

    const set = exSet.sets.find(s => s.set_index === setIndex);
    if (!set || set.hasShownDeviationWarning) return;

    const deviation = actualReps - targetReps;
    const percentDeviation = Math.abs((deviation / targetReps) * 100);
    
    // Only show warning if there's a deviation
    if (percentDeviation === 0) return;
    
    let title = '';
    let message = '';
    let suggestion = '';
    
    if (deviation < 0) {
      // User did fewer reps than target
      title = 'Reps Below Target';
      message = `You completed ${actualReps} reps instead of the target ${targetReps} reps.`;
      
      if (percentDeviation > 25) {
        suggestion = 'Consider reducing the load by 10-15% to hit the target rep range. This will ensure optimal muscle stimulus.';
      } else if (percentDeviation > 15) {
        suggestion = 'Consider reducing the load by 5-10% to better match the target rep range.';
      } else {
        suggestion = 'You\'re close! A small load reduction of 5% might help you hit the target.';
      }
    } else {
      // User did more reps than target
      title = 'Reps Above Target';
      message = `You completed ${actualReps} reps, exceeding the target of ${targetReps} reps.`;
      
      if (percentDeviation > 25) {
        suggestion = 'Consider increasing the load by 10-15% to stay in the target rep range. This will maximize strength and hypertrophy gains.';
      } else if (percentDeviation > 15) {
        suggestion = 'Consider increasing the load by 5-10% to better match the target rep range.';
      } else {
        suggestion = 'Great work! A small load increase of 5% will help you stay in the optimal range.';
      }
    }

    Alert.alert(
      title,
      `${message}\n\n💡 ${suggestion}`,
      [{ text: 'Got it!', style: 'default' }]
    );

    // Mark that we've shown the warning for this specific set
    setExerciseSets(prev =>
      prev.map(es => {
        if (es.exercise_template_id === exerciseTemplateId) {
          const updatedSets = es.sets.map(s => {
            if (s.set_index === setIndex) {
              return { ...s, hasShownDeviationWarning: true };
            }
            return s;
          });
          return { ...es, sets: updatedSets };
        }
        return es;
      })
    );
  };

  const handleSetChange = (
    exerciseTemplateId: string,
    setIndex: number,
    field: 'weight' | 'reps',
    value: string
  ) => {
    setExerciseSets(prev =>
      prev.map(exSet => {
        if (exSet.exercise_template_id === exerciseTemplateId) {
          const updatedSets = exSet.sets.map(set => {
            if (set.set_index === setIndex) {
              return { ...set, [field]: value };
            }
            return set;
          });
          return { ...exSet, sets: updatedSets };
        }
        return exSet;
      })
    );
  };

  const handleRepsIncrement = (exerciseTemplateId: string, setIndex: number, increment: number) => {
    const exSet = exerciseSets.find(es => es.exercise_template_id === exerciseTemplateId);
    if (!exSet) return;

    const set = exSet.sets.find(s => s.set_index === setIndex);
    if (!set) return;

    const currentReps = parseInt(set.reps, 10) || 0;
    const newReps = Math.max(0, currentReps + increment);
    
    handleSetChange(exerciseTemplateId, setIndex, 'reps', newReps.toString());
    
    // Check for deviation when reps change via +/- buttons
    if (newReps !== exSet.targetReps) {
      showDeviationWarning(exerciseTemplateId, setIndex, newReps, exSet.targetReps);
    }
  };

  const handleOpenCameraMonitor = (exerciseTemplateId: string, setIndex: number) => {
    const exercise = exercises.find(e => e.id === exerciseTemplateId);
    const exSet = exerciseSets.find(es => es.exercise_template_id === exerciseTemplateId);
    
    if (!exercise || !exSet) return;

    setCameraMonitorExercise({
      exerciseId: exerciseTemplateId,
      exerciseName: exercise.name,
      setIndex,
      targetReps: exSet.targetReps,
    });
    setShowCameraMonitor(true);
  };

  const handleCameraMonitorComplete = async (reps: number, load: number, formScore: number) => {
    if (!cameraMonitorExercise) return;

    const { exerciseId, setIndex } = cameraMonitorExercise;

    // Update the set with camera-detected values
    setExerciseSets(prev =>
      prev.map(exSet => {
        if (exSet.exercise_template_id === exerciseId) {
          const updatedSets = exSet.sets.map(set => {
            if (set.set_index === setIndex) {
              return {
                ...set,
                reps: reps.toString(),
                weight: load.toString(),
                completed: true,
              };
            }
            return set;
          });
          return { ...exSet, sets: updatedSets };
        }
        return exSet;
      })
    );

    // Save the set log
    if (id) {
      await saveSetLog({
        user_id: userSettings.user_id,
        workout_day_id: id,
        exercise_template_id: exerciseId,
        set_index: setIndex,
        weight: load,
        reps: reps,
        completed: true,
      });

      // Haptic feedback
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Start rest timer
      if (trainingStyle) {
        const restTime = getRestTime(trainingStyle.name);
        startTimer(exerciseId, setIndex, restTime);
      }

      // Show form score feedback
      if (formScore < 80) {
        Alert.alert(
          'Form Feedback',
          `Form Score: ${formScore}%\n\n${
            formScore >= 60
              ? 'Good effort! Review the feedback to improve your form on the next set.'
              : 'Form needs improvement. Consider reducing the weight to maintain better form.'
          }`,
          [{ text: 'OK', style: 'default' }]
        );
      }
    }

    setShowCameraMonitor(false);
    setCameraMonitorExercise(null);
  };

  const handleToggleSetComplete = async (
    exerciseTemplateId: string,
    setIndex: number
  ) => {
    const exSet = exerciseSets.find(es => es.exercise_template_id === exerciseTemplateId);
    if (!exSet) return;

    const set = exSet.sets.find(s => s.set_index === setIndex);
    if (!set) return;

    const newCompleted = !set.completed;

    setExerciseSets(prev =>
      prev.map(es => {
        if (es.exercise_template_id === exerciseTemplateId) {
          const updatedSets = es.sets.map(s => {
            if (s.set_index === setIndex) {
              return { ...s, completed: newCompleted };
            }
            return s;
          });
          return { ...es, sets: updatedSets };
        }
        return es;
      })
    );

    if (newCompleted && id) {
      await saveSetLog({
        user_id: userSettings.user_id,
        workout_day_id: id,
        exercise_template_id: exerciseTemplateId,
        set_index: setIndex,
        weight: parseFloat(set.weight) || 0,
        reps: parseInt(set.reps, 10) || 0,
        completed: true,
      });

      // Haptic feedback
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Start rest timer
      if (trainingStyle) {
        const restTime = getRestTime(trainingStyle.name);
        startTimer(exerciseTemplateId, setIndex, restTime);
      }
    }
  };

  const handleActivationSetChange = (
    exerciseId: string,
    setIndex: number,
    field: 'reps' | 'weight',
    value: string
  ) => {
    setActivationSets(prev => ({
      ...prev,
      [exerciseId]: prev[exerciseId].map(set =>
        set.set_index === setIndex ? { ...set, [field]: value } : set
      ),
    }));
  };

  const handleActivationSetComplete = (exerciseId: string, setIndex: number) => {
    setActivationSets(prev => ({
      ...prev,
      [exerciseId]: prev[exerciseId].map(set =>
        set.set_index === setIndex ? { ...set, completed: !set.completed } : set
      ),
    }));
    
    // Haptic feedback
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleAbsSetChange = (
    exerciseId: string,
    setIndex: number,
    field: 'reps' | 'weight',
    value: string
  ) => {
    setAbsSets(prev => ({
      ...prev,
      [exerciseId]: prev[exerciseId].map(set =>
        set.set_index === setIndex ? { ...set, [field]: value } : set
      ),
    }));
  };

  const handleAbsSetComplete = (exerciseId: string, setIndex: number) => {
    setAbsSets(prev => ({
      ...prev,
      [exerciseId]: prev[exerciseId].map(set =>
        set.set_index === setIndex ? { ...set, completed: !set.completed } : set
      ),
    }));
    
    // Haptic feedback
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleBFRSetChange = (
    exerciseId: string,
    setIndex: number,
    field: 'reps' | 'weight',
    value: string
  ) => {
    setBfrSets(prev => ({
      ...prev,
      [exerciseId]: prev[exerciseId].map(set =>
        set.set_index === setIndex ? { ...set, [field]: value } : set
      ),
    }));
  };

  const handleBFRSetComplete = (exerciseId: string, setIndex: number) => {
    setBfrSets(prev => ({
      ...prev,
      [exerciseId]: prev[exerciseId].map(set =>
        set.set_index === setIndex ? { ...set, completed: !set.completed } : set
      ),
    }));
    
    // Haptic feedback
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleOptionalBFRSetChange = (
    exerciseId: string,
    setIndex: number,
    field: 'reps' | 'weight',
    value: string
  ) => {
    setOptionalBFRSets(prev => ({
      ...prev,
      [exerciseId]: prev[exerciseId].map(set =>
        set.set_index === setIndex ? { ...set, [field]: value } : set
      ),
    }));
  };

  const handleOptionalBFRSetComplete = (exerciseId: string, setIndex: number) => {
    setOptionalBFRSets(prev => ({
      ...prev,
      [exerciseId]: prev[exerciseId].map(set =>
        set.set_index === setIndex ? { ...set, completed: !set.completed } : set
      ),
    }));
    
    // Haptic feedback
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleShareWorkout = async () => {
    if (!parsedWorkout || !summaryCardRef.current) return;

    const summaryData: WorkoutSummaryData = {
      programName: 'Unleash 10-Week Monster Confusion',
      weekNumber: parsedWorkout.weekNumber,
      dayNumber: getDayNumber(parsedWorkout.dayType),
      dayType: parsedWorkout.dayType,
      // use global counts (main + activation + abs + BFR)
      totalSets: completedSets,
      // use global volume from main lifts
      totalVolume,
      units: userSettings.units,
      completedExercises: exerciseSets.filter(exSet =>
        exSet.sets.every(s => s.completed)
      ).length,
      totalExercises: workoutExercisesList.length,
      absExercises: absExercises.length > 0 ? absExercises.length : undefined,
    };

    try {
      await shareWorkoutSummary(summaryCardRef.current, summaryData);
      setShowShareModal(false);
    } catch (error) {
      console.error('Error sharing workout:', error);
    }
  };

  const handleCompleteWorkout = async () => {
    if (!id || !parsedWorkout) return;

    // Special check for 2-2-2 program: warn if only 1 set completed per exercise
    if (is222Workout) {
      const incompleteExercises = exerciseSets.filter(exSet => {
        const completedCount = exSet.sets.filter(s => s.completed).length;
        return hasIncompleteSets(completedCount);
      });

      if (incompleteExercises.length > 0) {
        Alert.alert(
          '2-2-2 Method Reminder',
          getIncompleteSetsWarning(),
          [
            {
              text: 'Add 2nd Set',
              style: 'default',
            },
            {
              text: 'Finish Anyway',
              style: 'destructive',
              onPress: () => completeWorkout(),
            },
          ]
        );
        return;
      }
    }

    // Check if all MAIN sets are completed
    const allMainSetsComplete = exerciseSets.every(exSet => 
      exSet.sets.every(set => set.completed)
    );

    // If not all main sets are complete, show warning
    if (!allMainSetsComplete) {
      Alert.alert(
        'Incomplete Workout',
        'You have not completed all main exercise sets. Are you sure you want to finish?',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Complete Anyway',
            style: 'destructive',
            onPress: () => completeWorkout(),
          },
        ]
      );
      return;
    }

    // All main sets complete, complete the workout
    await completeWorkout();
  };

  const completeWorkout = async () => {
    if (!id || !parsedWorkout) return;

    setIsCompleting(true);

    // Check for 2-2-2 progression hints before saving
    const progressionHints: string[] = [];
    
    if (is222Workout) {
      for (const exSet of exerciseSets) {
        const exercise = exercises.find(e => e.id === exSet.exercise_template_id);
        if (!exercise) continue;

        // Get previous sessions for this exercise
        const previousLogs = setLogs
          .filter(log => 
            log.exercise_template_id === exSet.exercise_template_id &&
            log.workout_day_id === id
          )
          .sort((a, b) => new Date(b.logged_at).getTime() - new Date(a.logged_at).getTime());

        // Group by session (by date)
        const sessionMap = new Map<string, Array<{ reps: number; weight: number }>>();
        previousLogs.forEach(log => {
          const dateKey = new Date(log.logged_at).toDateString();
          if (!sessionMap.has(dateKey)) {
            sessionMap.set(dateKey, []);
          }
          sessionMap.get(dateKey)!.push({ reps: log.reps, weight: log.weight });
        });

        const previousSessions = Array.from(sessionMap.values());

        // Check if user should increase weight
        if (shouldIncreaseWeight(previousSessions, exSet.targetReps.toString())) {
          progressionHints.push(getProgressionHint(exercise.name));
        }
      }
    }

    for (const exSet of exerciseSets) {
      for (const set of exSet.sets) {
        if (set.completed) {
          await saveSetLog({
            user_id: userSettings.user_id,
            workout_day_id: id,
            exercise_template_id: exSet.exercise_template_id,
            set_index: set.set_index,
            weight: parseFloat(set.weight) || 0,
            reps: parseInt(set.reps, 10) || 0,
            completed: true,
          });
        }
      }
    }

    // Save abs workout logs if abs exercises were assigned
    for (const absEx of absExercises) {
      await saveAbsWorkoutLog({
        user_id: userSettings.user_id,
        workout_day_id: id,
        abs_exercise_id: absEx.id,
        week_number: parsedWorkout.weekNumber,
        completed: true,
        used_weight: absUseWeight[absEx.id] || false,
      });
    }

    // Determine program type and freestyle meta
    if (isFreestyle && freestyleDayType && freestyleMethodId) {
      // Freestyle workout
      await markWorkoutComplete(
        id,
        'FREESTYLE',
        {
          dayType: freestyleDayType as 'PUSH' | 'PULL' | 'LEGS',
          methodId: freestyleMethodId,
        }
      );
    } else if (id.startsWith('custom_')) {
      // Custom program workout
      await markWorkoutComplete(id, 'CUSTOM');
    } else {
      // Built-in program workout
      await markWorkoutComplete(id, 'BUILT_IN');
    }

    const activationMessage = activationExercises.length > 0 
      ? `\n\n🔥 Activation: ${activationExercises.length} exercise${activationExercises.length > 1 ? 's' : ''} completed!` 
      : '';

    const absMessage = absExercises.length > 0 
      ? `\n\n✅ Core finisher: ${absExercises.length} exercise${absExercises.length > 1 ? 's' : ''} included!` 
      : '';

    const bfrMessage = optionalBFRExercises.length > 0 && optionalBFRExercises.some(ex => optionalBFRSets[ex.id]?.some(s => s.completed))
      ? `\n\n💪 BFR: ${optionalBFRExercises.filter(ex => optionalBFRSets[ex.id]?.some(s => s.completed)).length} exercise${optionalBFRExercises.filter(ex => optionalBFRSets[ex.id]?.some(s => s.completed)).length > 1 ? 's' : ''} completed!`
      : '';

    // Show progression hints for 2-2-2 program
    if (progressionHints.length > 0) {
      Alert.alert(
        'Workout Complete! 💪',
        `Great job!\n\nTotal Sets: ${completedSets}\nTotal Volume: ${totalVolume.toFixed(0)} ${userSettings.units}${activationMessage}${absMessage}${bfrMessage}\n\n📈 Progression Tip:\n${progressionHints[0]}`,
        [
          {
            text: 'Share on Social Media',
            onPress: () => setShowShareModal(true),
          },
          {
            text: 'Done',
            onPress: () => router.back(),
            style: 'cancel',
          },
        ]
      );
    } else {
      Alert.alert(
        'Workout Complete! 💪',
        `Great job!\n\nTotal Sets: ${completedSets}\nTotal Volume: ${totalVolume.toFixed(0)} ${userSettings.units}${activationMessage}${absMessage}${bfrMessage}`,
        [
          {
            text: 'Share on Social Media',
            onPress: () => setShowShareModal(true),
          },
          {
            text: 'Done',
            onPress: () => router.back(),
            style: 'cancel',
          },
        ]
      );
    }
  };

  const handleBFROptionPress = (exerciseTemplateId: string) => {
    if (!canStartBFRSession()) {
      Alert.alert(
        'BFR Profile Required',
        'You need to set up your BFR profile and acknowledge safety guidelines before using BFR features.',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Set Up Profile',
            onPress: () => router.push('/bfr/profile-setup'),
          },
        ]
      );
      return;
    }

    setSelectedAccessoryExercise(exerciseTemplateId);
    setShowBFRModal(true);
  };

  const handleOpenBFRSessions = () => {
    setShowBFRModal(false);
    if (!parsedWorkout) return;
    
    const limbType = getDayTypeLimbType(parsedWorkout.dayType);
    router.push(`/bfr/sessions?limb=${limbType}`);
  };

  const handleToggleBFRInstead = (exerciseTemplateId: string, value: boolean) => {
    if (!canStartBFRSession()) {
      Alert.alert(
        'BFR Profile Required',
        'You need to set up your BFR profile and acknowledge safety guidelines before using BFR features.',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Set Up Profile',
            onPress: () => router.push('/bfr/profile-setup'),
          },
        ]
      );
      return;
    }

    setExerciseSets(prev =>
      prev.map(exSet => {
        if (exSet.exercise_template_id === exerciseTemplateId) {
          return { ...exSet, useBFRInstead: value };
        }
        return exSet;
      })
    );
  };

  const handleStartBFRSession = () => {
    if (!parsedWorkout) return;
    
    const limbType = getDayTypeLimbType(parsedWorkout.dayType);
    router.push(`/bfr/sessions?limb=${limbType}`);
  };

  const toggleExerciseExpanded = (exerciseId: string) => {
    setExpandedExercises(prev => {
      const newSet = new Set(prev);
      if (newSet.has(exerciseId)) {
        newSet.delete(exerciseId);
      } else {
        newSet.add(exerciseId);
      }
      return newSet;
    });
  };

  if (!parsedWorkout || !weekPlan || !trainingStyle) {
    return (
      <SafeAreaView style={createStyles(colors).container} edges={['top']}>
        <View style={createStyles(colors).errorContainer}>
          <Text style={createStyles(colors).errorText}>Workout not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  // === GLOBAL SET COUNTS (Main + Activation + Abs + BFR) ===

  // Main sets
  const mainTotalSets = exerciseSets.reduce(
    (sum, ex) => sum + ex.sets.length, 0
  );
  const mainCompletedSets = exerciseSets.reduce(
    (sum, ex) => sum + ex.sets.filter(s => s.completed).length, 0
  );

  // Activation sets
  const activationTotalSets = activationExercises.length === 0 ? 0 :
    activationExercises.reduce((sum, ex) => {
      const sets = activationSets[ex.id] || [];
      return sum + sets.length;
    }, 0);

  const activationCompletedSets = activationExercises.length === 0 ? 0 :
    activationExercises.reduce((sum, ex) => {
      const sets = activationSets[ex.id] || [];
      return sum + sets.filter(s => s.completed).length;
    }, 0);

  // Abs sets
  const absTotalSets = absExercises.length === 0 ? 0 :
    absExercises.reduce((sum, ex) => {
      const sets = absSets[ex.id] || [];
      return sum + sets.length;
    }, 0);

  const absCompletedSets = absExercises.length === 0 ? 0 :
    absExercises.reduce((sum, ex) => {
      const sets = absSets[ex.id] || [];
      return sum + sets.filter(s => s.completed).length;
    }, 0);

  // Per-exercise BFR sets (ONLY if useBFRInstead = true)
  const bfrTotalSets = exerciseSets.reduce((sum, ex) => {
    if (!ex.useBFRInstead) return sum;
    const sets = bfrSets[ex.exercise_template_id] || [];
    return sum + sets.length;
  }, 0);

  const bfrCompletedSets = exerciseSets.reduce((sum, ex) => {
    if (!ex.useBFRInstead) return sum;
    const sets = bfrSets[ex.exercise_template_id] || [];
    return sum + sets.filter(s => s.completed).length;
  }, 0);

  // Optional BFR Finisher Sets (never required to finish workout)
  const optionalBFRTotalSets = optionalBFRExercises.length === 0 ? 0 :
    optionalBFRExercises.reduce((sum, ex) => {
      const sets = optionalBFRSets[ex.id] || [];
      return sum + sets.length;
    }, 0);

  const optionalBFRCompletedSets = optionalBFRExercises.length === 0 ? 0 :
    optionalBFRExercises.reduce((sum, ex) => {
      const sets = optionalBFRSets[ex.id] || [];
      return sum + sets.filter(s => s.completed).length;
    }, 0);

  // Final totals for progress bar + share card
  const totalSets =
    mainTotalSets +
    activationTotalSets +
    absTotalSets +
    bfrTotalSets +
    optionalBFRTotalSets;

  const completedSets =
    mainCompletedSets +
    activationCompletedSets +
    absCompletedSets +
    bfrCompletedSets +
    optionalBFRCompletedSets;

  // Volume (main lifts only)
  const totalVolume = exerciseSets.reduce((sum, ex) => {
    const exVol = ex.sets.reduce((s, set) => {
      if (set.completed) {
        return s + (parseFloat(set.weight) || 0) * (parseInt(set.reps) || 0);
      }
      return s;
    }, 0);
    return sum + exVol;
  }, 0);

  const bfrMode = bfrIntegrationPreference.mode;
  const focusLabel = getFocusLabel(parsedWorkout.dayType);
  const styles = createStyles(colors);

  console.log('=== RENDERING WORKOUT SCREEN ===');
  console.log('Main Exercises:', workoutExercisesList.length);
  console.log('Activation Exercises:', activationExercises.length);
  console.log('Abs Exercises:', absExercises.length);
  console.log('Optional BFR Exercises:', optionalBFRExercises.length);
  console.log('Total Sets:', totalSets);
  console.log('Completed Sets:', completedSets);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.headerBar}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <IconSymbol
            ios_icon_name="chevron.left"
            android_material_icon_name="arrow_back"
            size={24}
            color={colors.text}
          />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>
            {is222Workout 
              ? `2-2-2 Quick-Fit – Workout ${id === '222-A' ? 'A' : 'B'}`
              : `${parsedWorkout.dayType} Day`
            }
          </Text>
          <Text style={styles.headerSubtitle}>
            {is222Workout 
              ? '2 exercises · 2 sets each · High effort'
              : focusLabel
            }
          </Text>
        </View>
        <TouchableOpacity 
          style={styles.timerToggleButton}
          onPress={() => {
            setTimerEnabled(!timerEnabled);
            if (timerEnabled) {
              stopTimer();
            }
          }}
        >
          <IconSymbol
            ios_icon_name={timerEnabled ? "timer" : "timer.slash"}
            android_material_icon_name={timerEnabled ? "timer" : "timer_off"}
            size={24}
            color={timerEnabled ? colors.primary : colors.textSecondary}
          />
        </TouchableOpacity>
      </View>

      {activeTimer && timerEnabled && (
        <View style={styles.timerBar}>
          <View style={styles.timerContent}>
            <IconSymbol
              ios_icon_name="timer"
              android_material_icon_name="timer"
              size={20}
              color={colors.card}
            />
            <Text style={styles.timerText}>
              Rest: {formatTime(currentTime)} / {formatTime(activeTimer.maxTime)}
            </Text>
            <TouchableOpacity style={styles.stopTimerButton} onPress={stopTimer}>
              <Text style={styles.stopTimerText}>STOP</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>Progress</Text>
            <Text style={styles.progressCount}>
              {completedSets} / {totalSets} sets
            </Text>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: totalSets > 0 ? `${(completedSets / totalSets) * 100}%` : '0%',
                },
              ]}
            />
          </View>
        </View>

        {is222Workout && (
          <View style={styles.twoTwoTwoInfoCard}>
            <View style={styles.twoTwoTwoInfoHeader}>
              <IconSymbol
                ios_icon_name="info.circle.fill"
                android_material_icon_name="info"
                size={24}
                color={colors.accent}
              />
              <Text style={styles.twoTwoTwoInfoTitle}>2-2-2 Method</Text>
            </View>
            <Text style={styles.twoTwoTwoInfoText}>
              Aim for 6–10 hard reps per set. Both sets should be taken near muscular fatigue. 
              When you hit 10 reps for 2 sessions in a row, increase the weight slightly.
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.instructionsCard}
          onPress={() => setShowInstructions(!showInstructions)}
        >
          <View style={styles.instructionsHeader}>
            <View style={styles.instructionsIconContainer}>
              <IconSymbol
                ios_icon_name="info.circle.fill"
                android_material_icon_name="info"
                size={28}
                color={colors.primary}
              />
            </View>
            <View style={styles.instructionsTitleContainer}>
              <Text style={styles.instructionsTitle}>{weekPlan.style_name}</Text>
              <Text style={styles.instructionsSubtitle}>Training Method</Text>
            </View>
            <IconSymbol
              ios_icon_name={showInstructions ? 'chevron.up' : 'chevron.down'}
              android_material_icon_name={showInstructions ? 'expand_less' : 'expand_more'}
              size={24}
              color={colors.textSecondary}
            />
          </View>
          {showInstructions && (
            <View style={styles.instructionsContent}>
              <View style={styles.instructionsDescriptionBox}>
                <Text style={styles.instructionsDescriptionLabel}>Description</Text>
                <Text style={styles.instructionsDescription}>{trainingStyle.description}</Text>
              </View>
              <View style={styles.instructionsInstructionsBox}>
                <Text style={styles.instructionsInstructionsLabel}>How to Execute</Text>
                <Text style={styles.instructionsText}>{trainingStyle.instructions}</Text>
              </View>
              <View style={styles.exerciseHintBox}>
                <Text style={styles.exerciseHintLabel}>Exercise Hint</Text>
                <Text style={styles.exerciseHintText}>{weekPlan.exercise_hint}</Text>
              </View>
            </View>
          )}
        </TouchableOpacity>

        {activationExercises.length > 0 && (
          <View style={styles.activationSection}>
            <View style={styles.activationHeader}>
              <View style={styles.activationIconContainer}>
                <IconSymbol
                  ios_icon_name="bolt.fill"
                  android_material_icon_name="flash_on"
                  size={28}
                  color={colors.secondary}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.activationTitle}>MUSCLE ACTIVATION</Text>
                <Text style={styles.activationSubtitle}>
                  {activationExercises.length} exercise{activationExercises.length > 1 ? 's' : ''} - Complete before main workout
                </Text>
              </View>
            </View>

            {activationExercises.map((actEx, actIndex) => (
              <View key={`activation-${actEx.id}-${actIndex}`} style={styles.activationCard}>
                <View style={styles.activationExerciseHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.activationExerciseName}>{actEx.name}</Text>
                    <View style={styles.activationCategoryBadge}>
                      <Text style={styles.activationCategoryText}>{actEx.primary_muscle_group}</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.activationInstructions}>
                  <View style={styles.activationInstructionRow}>
                    <IconSymbol
                      ios_icon_name="square.stack.3d.up.fill"
                      android_material_icon_name="layers"
                      size={18}
                      color={colors.secondary}
                    />
                    <Text style={styles.activationInstructionText}>2-3 sets × 10-12 reps</Text>
                  </View>
                  <View style={styles.activationInstructionRow}>
                    <IconSymbol
                      ios_icon_name="timer"
                      android_material_icon_name="timer"
                      size={18}
                      color={colors.secondary}
                    />
                    <Text style={styles.activationInstructionText}>30-60 sec rest</Text>
                  </View>
                </View>

                {actEx.notes && (
                  <View style={styles.activationNote}>
                    <IconSymbol
                      ios_icon_name="lightbulb.fill"
                      android_material_icon_name="lightbulb"
                      size={16}
                      color={colors.warning}
                    />
                    <Text style={styles.activationNoteText}>{actEx.notes}</Text>
                  </View>
                )}

                {activationSets[actEx.id] && activationSets[actEx.id].length > 0 && (
                  <View style={styles.activationSetsContainer}>
                    {activationSets[actEx.id].map((set, setIdx) => (
                      <View key={`activation-set-${actEx.id}-${set.set_index}-${setIdx}`} style={styles.activationSetRow}>
                        <Text style={styles.setLabel}>Set {set.set_index}</Text>
                        
                        <View style={styles.setInputs}>
                          <View style={styles.setInputGroup}>
                            <Text style={styles.setInputLabel}>Reps</Text>
                            <TextInput
                              style={styles.setInput}
                              value={set.reps}
                              onChangeText={text =>
                                handleActivationSetChange(actEx.id, set.set_index, 'reps', text)
                              }
                              keyboardType="numeric"
                              placeholder="0"
                              placeholderTextColor={colors.textSecondary}
                            />
                          </View>

                          <View style={styles.setInputGroup}>
                            <Text style={styles.setInputLabel}>Load ({userSettings.units})</Text>
                            <TextInput
                              style={styles.setInput}
                              value={set.weight}
                              onChangeText={text =>
                                handleActivationSetChange(actEx.id, set.set_index, 'weight', text)
                              }
                              keyboardType="numeric"
                              placeholder="0"
                              placeholderTextColor={colors.textSecondary}
                            />
                          </View>
                        </View>

                        <TouchableOpacity
                          style={styles.setCheckButton}
                          onPress={() => handleActivationSetComplete(actEx.id, set.set_index)}
                        >
                          <IconSymbol
                            ios_icon_name="checkmark.circle.fill"
                            android_material_icon_name="check_circle"
                            size={32}
                            color={set.completed ? '#10B981' : colors.textSecondary}
                          />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        <View style={styles.exercisesSection}>
          <Text style={styles.sectionTitle}>Main Exercises</Text>

          {workoutExercisesList.map((workoutExercise, index) => {
            // For 2-2-2 workouts, create exercise objects on the fly
            let exercise = exercises.find(e => e.id === workoutExercise.exercise_template_id);
            
            if (!exercise && is222Workout) {
              const workoutType = id === '222-A' ? 0 : 1;
              const workout = twoTwoTwoProgram.structure[workoutType];
              const ex = workout.exercises[index];
              
              exercise = {
                id: workoutExercise.exercise_template_id,
                name: ex.name,
                primary_muscle_group: 'Full Body',
                default_sets: ex.sets,
                default_reps: ex.reps,
                notes: ex.cue,
              };
            }
            
            if (!exercise) return null;

            const exSet = exerciseSets.find(es => es.exercise_template_id === exercise.id);
            if (!exSet) return null;

            const isAccessory = isAccessoryExercise(exercise);
            const showBFRFeatures = bfrMode !== 'OFF' && isAccessory;
            const isExpanded = expandedExercises.has(exercise.id);

            return (
              <View key={`exercise-${exercise.id}-${index}`} style={styles.exerciseCard}>
                <TouchableOpacity 
                  style={styles.exerciseHeader}
                  onPress={() => toggleExerciseExpanded(exercise.id)}
                  activeOpacity={0.7}
                >
                  <View style={styles.exerciseImageContainer}>
                    {exercise.animation_url ? (
                      <Image
                        source={{ uri: exercise.animation_url }}
                        style={styles.exerciseImage}
                        resizeMode="cover"
                      />
                    ) : (
                      <IconSymbol
                        ios_icon_name="figure.strengthtraining.traditional"
                        android_material_icon_name="fitness_center"
                        size={36}
                        color={colors.primary}
                      />
                    )}
                  </View>
                  <View style={styles.exerciseHeaderInfo}>
                    <Text style={styles.exerciseName}>{exercise.name}</Text>
                    <Text style={styles.exerciseMuscle}>{exercise.primary_muscle_group}</Text>
                  </View>
                  <IconSymbol
                    ios_icon_name={isExpanded ? 'chevron.up' : 'chevron.down'}
                    android_material_icon_name={isExpanded ? 'expand_less' : 'expand_more'}
                    size={24}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>

                {isExpanded && (
                  <View style={styles.exerciseExpandedContent}>
                    {exercise.notes && (
                      <View style={styles.exerciseDescriptionBox}>
                        <Text style={styles.exerciseDescriptionLabel}>Description</Text>
                        <Text style={styles.exerciseDescriptionText}>{exercise.notes}</Text>
                      </View>
                    )}

                    {exercise.animation_url && (
                      <View style={styles.animationContainer}>
                        <Text style={styles.animationLabel}>Exercise Animation</Text>
                        <Image
                          source={{ uri: exercise.animation_url }}
                          style={styles.animationImage}
                          resizeMode="contain"
                        />
                      </View>
                    )}
                  </View>
                )}

                <View style={styles.exerciseMetricsContainer}>
                  <View style={styles.metricItem}>
                    <View style={[styles.metricIconContainer, { backgroundColor: colors.success + '20' }]}>
                      <IconSymbol
                        ios_icon_name="square.stack.3d.up.fill"
                        android_material_icon_name="layers"
                        size={20}
                        color={colors.success}
                      />
                    </View>
                    <Text style={styles.metricLabel}>Sets</Text>
                    <Text style={[styles.metricValue, { color: colors.success }]}>
                      {workoutExercise.target_sets}
                    </Text>
                  </View>

                  <View style={styles.metricItem}>
                    <View style={[styles.metricIconContainer, { backgroundColor: colors.error + '20' }]}>
                      <IconSymbol
                        ios_icon_name="repeat"
                        android_material_icon_name="repeat"
                        size={20}
                        color={colors.error}
                      />
                    </View>
                    <Text style={styles.metricLabel}>Reps</Text>
                    <Text style={[styles.metricValue, { color: colors.error }]}>
                      {workoutExercise.target_reps}
                    </Text>
                  </View>

                  <View style={styles.metricItem}>
                    <View style={[styles.metricIconContainer, { backgroundColor: colors.primary + '20' }]}>
                      <IconSymbol
                        ios_icon_name="timer"
                        android_material_icon_name="timer"
                        size={20}
                        color={colors.primary}
                      />
                    </View>
                    <Text style={styles.metricLabel}>Rest</Text>
                    <Text style={[styles.metricValue, { color: colors.primary }]}>
                      {getRestTime(trainingStyle.name)}
                    </Text>
                  </View>
                </View>

                {workoutExercise.planNote && (
                  <View style={styles.coachingNoteBox}>
                    <View style={styles.coachingNoteHeader}>
                      <IconSymbol
                        ios_icon_name="person.fill.checkmark"
                        android_material_icon_name="verified_user"
                        size={16}
                        color={colors.primary}
                      />
                      <Text style={styles.coachingNoteLabel}>Coaching Note</Text>
                    </View>
                    <Text style={styles.coachingNoteText}>{workoutExercise.planNote}</Text>
                  </View>
                )}

                {workoutExercise.target_notes && (
                  <View style={styles.exerciseNotes}>
                    <IconSymbol
                      ios_icon_name="lightbulb.fill"
                      android_material_icon_name="lightbulb"
                      size={16}
                      color={colors.accent}
                    />
                    <Text style={styles.exerciseNotesText}>{workoutExercise.target_notes}</Text>
                  </View>
                )}

                {showBFRFeatures && bfrMode === 'RECOMMEND_ONLY' && (
                  <TouchableOpacity
                    style={styles.bfrOptionButton}
                    onPress={() => handleBFROptionPress(exercise.id)}
                  >
                    <IconSymbol
                      ios_icon_name="waveform.path.ecg"
                      android_material_icon_name="favorite"
                      size={16}
                      color={colors.accent}
                    />
                    <Text style={styles.bfrOptionText}>BFR Option Available</Text>
                  </TouchableOpacity>
                )}

                {showBFRFeatures && bfrMode === 'REPLACE_ACCESSORIES' && (
                  <View style={styles.bfrReplaceContainer}>
                    <View style={styles.bfrReplaceHeader}>
                      <IconSymbol
                        ios_icon_name="waveform.path.ecg"
                        android_material_icon_name="favorite"
                        size={16}
                        color={colors.accent}
                      />
                      <Text style={styles.bfrSuggestionText}>BFR Suggestion</Text>
                      <View style={styles.bfrToggleContainer}>
                        <Text style={styles.bfrToggleLabel}>Use BFR Instead</Text>
                        <Switch
                          value={exSet.useBFRInstead || false}
                          onValueChange={(value) => handleToggleBFRInstead(exercise.id, value)}
                          trackColor={{ false: colors.border, true: colors.accent }}
                          thumbColor={colors.card}
                        />
                      </View>
                    </View>
                    {exSet.useBFRInstead && bfrSets[exercise.id] && (
                      <View style={styles.bfrSetsContainer}>
                        <Text style={styles.bfrProtocolLabel}>BFR Protocol: 30-15-15-15</Text>
                        {bfrSets[exercise.id].map((set, setIdx) => (
                          <View key={`bfr-set-${exercise.id}-${set.set_index}-${setIdx}`} style={styles.bfrSetRow}>
                            <Text style={styles.setLabel}>Set {set.set_index}</Text>
                            
                            <View style={styles.setInputs}>
                              <View style={styles.setInputGroup}>
                                <Text style={styles.setInputLabel}>Reps</Text>
                                <TextInput
                                  style={styles.setInput}
                                  value={set.reps}
                                  onChangeText={text =>
                                    handleBFRSetChange(exercise.id, set.set_index, 'reps', text)
                                  }
                                  keyboardType="numeric"
                                  placeholder="0"
                                  placeholderTextColor={colors.textSecondary}
                                />
                              </View>

                              <View style={styles.setInputGroup}>
                                <Text style={styles.setInputLabel}>Load ({userSettings.units})</Text>
                                <TextInput
                                  style={styles.setInput}
                                  value={set.weight}
                                  onChangeText={text =>
                                    handleBFRSetChange(exercise.id, set.set_index, 'weight', text)
                                  }
                                  keyboardType="numeric"
                                  placeholder="0"
                                  placeholderTextColor={colors.textSecondary}
                                />
                              </View>
                            </View>

                            <TouchableOpacity
                              style={styles.setCheckButton}
                              onPress={() => handleBFRSetComplete(exercise.id, set.set_index)}
                            >
                              <IconSymbol
                                ios_icon_name="checkmark.circle.fill"
                                android_material_icon_name="check_circle"
                                size={32}
                                color={set.completed ? '#10B981' : colors.textSecondary}
                              />
                            </TouchableOpacity>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                )}

                <TouchableOpacity
                  style={styles.lastSessionButton}
                  onPress={() => handleUseLastSession(exercise.id)}
                >
                  <IconSymbol
                    ios_icon_name="clock.arrow.circlepath"
                    android_material_icon_name="history"
                    size={16}
                    color={colors.primary}
                  />
                  <Text style={styles.lastSessionButtonText}>Use Last Session</Text>
                </TouchableOpacity>

                {!exSet.useBFRInstead && (
                  <View style={styles.setsContainer}>
                    {exSet.sets.map((set, setIndex) => {
                      const repColor = getRepColor(set.reps, exSet.targetReps);
                      
                      return (
                        <View key={`set-${exercise.id}-${set.set_index}-${setIndex}`} style={styles.setRow}>
                          <View style={styles.setLabelContainer}>
                            <Text style={styles.setLabel}>Set {set.set_index}</Text>
                            <TouchableOpacity
                              style={styles.cameraButtonSmall}
                              onPress={() => handleOpenCameraMonitor(exercise.id, set.set_index)}
                            >
                              <IconSymbol
                                ios_icon_name="camera.fill"
                                android_material_icon_name="camera_alt"
                                size={18}
                                color={colors.accent}
                              />
                            </TouchableOpacity>
                          </View>
                          
                          <View style={styles.setInputs}>
                            <View style={styles.repsControlGroup}>
                              <TouchableOpacity
                                style={styles.repsButtonTop}
                                onPress={() => handleRepsIncrement(exercise.id, set.set_index, 1)}
                              >
                                <IconSymbol
                                  ios_icon_name="plus"
                                  android_material_icon_name="add"
                                  size={14}
                                  color={colors.text}
                                />
                              </TouchableOpacity>
                              
                              <View style={styles.setInputGroup}>
                                <Text style={styles.setInputLabel}>Reps</Text>
                                <TextInput
                                  style={[styles.setInput, { color: repColor }]}
                                  value={set.reps}
                                  onChangeText={text =>
                                    handleSetChange(exercise.id, set.set_index, 'reps', text)
                                  }
                                  keyboardType="numeric"
                                  placeholder="0"
                                  placeholderTextColor={colors.textSecondary}
                                />
                              </View>
                              
                              <TouchableOpacity
                                style={styles.repsButtonBottom}
                                onPress={() => handleRepsIncrement(exercise.id, set.set_index, -1)}
                              >
                                <IconSymbol
                                  ios_icon_name="minus"
                                  android_material_icon_name="remove"
                                  size={14}
                                  color={colors.text}
                                />
                              </TouchableOpacity>
                            </View>

                            <View style={styles.setInputGroup}>
                              <Text style={styles.setInputLabel}>Load ({userSettings.units})</Text>
                              <TextInput
                                style={styles.setInput}
                                value={set.weight}
                                onChangeText={text =>
                                  handleSetChange(exercise.id, set.set_index, 'weight', text)
                                }
                                keyboardType="numeric"
                                placeholder="0"
                                placeholderTextColor={colors.textSecondary}
                              />
                            </View>

                            <TouchableOpacity
                              style={styles.resetButton}
                              onPress={() => {
                                handleSetChange(exercise.id, set.set_index, 'reps', exSet.targetReps.toString());
                                handleSetChange(exercise.id, set.set_index, 'weight', '');
                              }}
                            >
                              <IconSymbol
                                ios_icon_name="arrow.counterclockwise"
                                android_material_icon_name="refresh"
                                size={20}
                                color={colors.textSecondary}
                              />
                            </TouchableOpacity>
                          </View>

                          <TouchableOpacity
                            style={styles.setCheckButton}
                            onPress={() => handleToggleSetComplete(exercise.id, set.set_index)}
                          >
                            <IconSymbol
                              ios_icon_name="checkmark.circle.fill"
                              android_material_icon_name="check_circle"
                              size={32}
                              color={set.completed ? '#10B981' : colors.textSecondary}
                            />
                          </TouchableOpacity>
                        </View>
                      );
                    })}
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {absExercises.length > 0 && (
          <View style={styles.coreFinisherSection}>
            <View style={styles.coreFinisherHeader}>
              <View style={styles.coreFinisherIconContainer}>
                <IconSymbol
                  ios_icon_name="figure.core.training"
                  android_material_icon_name="fitness_center"
                  size={28}
                  color={colors.accent}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.coreFinisherTitle}>CORE FINISHER</Text>
                <Text style={styles.coreFinisherSubtitle}>
                  {absExercises.length} exercise{absExercises.length > 1 ? 's' : ''} - Complete after main workout
                </Text>
              </View>
            </View>

            {absExercises.map((absEx, absIndex) => (
              <View key={`abs-${absEx.id}-${absIndex}`} style={styles.coreFinisherCard}>
                <View style={styles.coreFinisherExerciseHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.coreFinisherExerciseName}>{absEx.name}</Text>
                    <View style={styles.coreFinisherCategoryBadge}>
                      <Text style={styles.coreFinisherCategoryText}>{absEx.category}</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.coreFinisherInstructions}>
                  <View style={styles.coreFinisherInstructionRow}>
                    <IconSymbol
                      ios_icon_name="square.stack.3d.up.fill"
                      android_material_icon_name="layers"
                      size={18}
                      color={colors.accent}
                    />
                    <Text style={styles.coreFinisherInstructionText}>3 sets × 10–12 reps</Text>
                  </View>
                  <View style={styles.coreFinisherInstructionRow}>
                    <IconSymbol
                      ios_icon_name="timer"
                      android_material_icon_name="timer"
                      size={18}
                      color={colors.accent}
                    />
                    <Text style={styles.coreFinisherInstructionText}>60–90 sec rest</Text>
                  </View>
                </View>

                <View style={styles.coreFinisherNote}>
                  <IconSymbol
                    ios_icon_name="lightbulb.fill"
                    android_material_icon_name="lightbulb"
                    size={16}
                    color={colors.warning}
                  />
                  <Text style={styles.coreFinisherNoteText}>{absEx.execution_note}</Text>
                </View>

                {absEx.weighted_option && (
                  <View style={styles.coreFinisherWeightOption}>
                    <Text style={styles.coreFinisherWeightLabel}>Use Weight</Text>
                    <Switch
                      value={absUseWeight[absEx.id] || false}
                      onValueChange={(value) => setAbsUseWeight(prev => ({ ...prev, [absEx.id]: value }))}
                      trackColor={{ false: colors.border, true: colors.accent }}
                      thumbColor={colors.card}
                    />
                  </View>
                )}

                {absSets[absEx.id] && absSets[absEx.id].length > 0 && (
                  <View style={styles.absSetsContainer}>
                    {absSets[absEx.id].map((set, setIdx) => (
                      <View key={`abs-set-${absEx.id}-${set.set_index}-${setIdx}`} style={styles.absSetRow}>
                        <Text style={styles.setLabel}>Set {set.set_index}</Text>
                        
                        <View style={styles.setInputs}>
                          <View style={styles.setInputGroup}>
                            <Text style={styles.setInputLabel}>Reps</Text>
                            <TextInput
                              style={styles.setInput}
                              value={set.reps}
                              onChangeText={text =>
                                handleAbsSetChange(absEx.id, set.set_index, 'reps', text)
                              }
                              keyboardType="numeric"
                              placeholder="0"
                              placeholderTextColor={colors.textSecondary}
                            />
                          </View>

                          {absUseWeight[absEx.id] && (
                            <View style={styles.setInputGroup}>
                              <Text style={styles.setInputLabel}>Load ({userSettings.units})</Text>
                              <TextInput
                                style={styles.setInput}
                                value={set.weight}
                                onChangeText={text =>
                                  handleAbsSetChange(absEx.id, set.set_index, 'weight', text)
                                }
                                keyboardType="numeric"
                                placeholder="0"
                                placeholderTextColor={colors.textSecondary}
                              />
                            </View>
                          )}
                        </View>

                        <TouchableOpacity
                          style={styles.setCheckButton}
                          onPress={() => handleAbsSetComplete(absEx.id, set.set_index)}
                        >
                          <IconSymbol
                            ios_icon_name="checkmark.circle.fill"
                            android_material_icon_name="check_circle"
                            size={32}
                            color={set.completed ? '#10B981' : colors.textSecondary}
                          />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {optionalBFRExercises.length > 0 && (
          <View style={styles.bfrOptionalSection}>
            <View style={styles.bfrOptionalHeader}>
              <View style={styles.bfrOptionalIconContainer}>
                <IconSymbol
                  ios_icon_name="waveform.path.ecg"
                  android_material_icon_name="favorite"
                  size={28}
                  color={colors.error}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.bfrOptionalTitle}>BFR OPTIONAL ADD-ON</Text>
                <Text style={styles.bfrOptionalSubtitle}>
                  {optionalBFRExercises.length} exercise{optionalBFRExercises.length > 1 ? 's' : ''} - Optional blood flow restriction training
                </Text>
              </View>
            </View>

            {optionalBFRExercises.map((bfrEx, bfrIndex) => (
              <View key={`optional-bfr-${bfrEx.id}-${bfrIndex}`} style={styles.bfrOptionalCard}>
                <View style={styles.bfrOptionalExerciseHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.bfrOptionalExerciseName}>{bfrEx.name}</Text>
                    <View style={styles.bfrOptionalCategoryBadge}>
                      <Text style={styles.bfrOptionalCategoryText}>{bfrEx.body_focus.toUpperCase()}</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.bfrOptionalInstructions}>
                  <View style={styles.bfrOptionalInstructionRow}>
                    <IconSymbol
                      ios_icon_name="square.stack.3d.up.fill"
                      android_material_icon_name="layers"
                      size={18}
                      color={colors.error}
                    />
                    <Text style={styles.bfrOptionalInstructionText}>4 sets: 30-15-15-15 reps</Text>
                  </View>
                  <View style={styles.bfrOptionalInstructionRow}>
                    <IconSymbol
                      ios_icon_name="timer"
                      android_material_icon_name="timer"
                      size={18}
                      color={colors.error}
                    />
                    <Text style={styles.bfrOptionalInstructionText}>30 sec rest (bands on)</Text>
                  </View>
                  <View style={styles.bfrOptionalInstructionRow}>
                    <IconSymbol
                      ios_icon_name="gauge.with.dots.needle.67percent"
                      android_material_icon_name="speed"
                      size={18}
                      color={colors.error}
                    />
                    <Text style={styles.bfrOptionalInstructionText}>Occlusion: {bfrEx.occlusion_percentage}</Text>
                  </View>
                </View>

                <View style={styles.bfrOptionalNote}>
                  <IconSymbol
                    ios_icon_name="exclamationmark.triangle.fill"
                    android_material_icon_name="warning"
                    size={16}
                    color={colors.warning}
                  />
                  <Text style={styles.bfrOptionalNoteText}>{bfrEx.notes}</Text>
                </View>

                {optionalBFRSets[bfrEx.id] && optionalBFRSets[bfrEx.id].length > 0 && (
                  <View style={styles.bfrOptionalSetsContainer}>
                    {optionalBFRSets[bfrEx.id].map((set, setIdx) => (
                      <View key={`optional-bfr-set-${bfrEx.id}-${set.set_index}-${setIdx}`} style={styles.bfrOptionalSetRow}>
                        <Text style={styles.setLabel}>Set {set.set_index}</Text>
                        
                        <View style={styles.setInputs}>
                          <View style={styles.setInputGroup}>
                            <Text style={styles.setInputLabel}>Reps</Text>
                            <TextInput
                              style={styles.setInput}
                              value={set.reps}
                              onChangeText={text =>
                                handleOptionalBFRSetChange(bfrEx.id, set.set_index, 'reps', text)
                              }
                              keyboardType="numeric"
                              placeholder="0"
                              placeholderTextColor={colors.textSecondary}
                            />
                          </View>

                          <View style={styles.setInputGroup}>
                            <Text style={styles.setInputLabel}>Load ({userSettings.units})</Text>
                            <TextInput
                              style={styles.setInput}
                              value={set.weight}
                              onChangeText={text =>
                                handleOptionalBFRSetChange(bfrEx.id, set.set_index, 'weight', text)
                              }
                              keyboardType="numeric"
                              placeholder="0"
                              placeholderTextColor={colors.textSecondary}
                            />
                          </View>
                        </View>

                        <TouchableOpacity
                          style={styles.setCheckButton}
                          onPress={() => handleOptionalBFRSetComplete(bfrEx.id, set.set_index)}
                        >
                          <IconSymbol
                            ios_icon_name="checkmark.circle.fill"
                            android_material_icon_name="check_circle"
                            size={32}
                            color={set.completed ? '#10B981' : colors.textSecondary}
                          />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        <TouchableOpacity
          style={[
            styles.completeButton,
            mainCompletedSets === mainTotalSets && styles.completeButtonActive,
          ]}
          onPress={handleCompleteWorkout}
          disabled={isCompleting}
        >
          <IconSymbol
            ios_icon_name="checkmark.circle.fill"
            android_material_icon_name="check_circle"
            size={24}
            color={colors.card}
          />
          <Text style={styles.completeButtonText}>
            {isCompleting ? 'Completing...' : 'Complete Workout'}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {cameraMonitorExercise && (
        <CameraFormMonitor
          visible={showCameraMonitor}
          onClose={() => {
            setShowCameraMonitor(false);
            setCameraMonitorExercise(null);
          }}
          exerciseName={cameraMonitorExercise.exerciseName}
          exerciseId={cameraMonitorExercise.exerciseId}
          targetReps={cameraMonitorExercise.targetReps}
          onComplete={handleCameraMonitorComplete}
        />
      )}

      <Modal
        visible={showBFRModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowBFRModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <IconSymbol
                ios_icon_name="waveform.path.ecg"
                android_material_icon_name="favorite"
                size={32}
                color={colors.accent}
              />
              <Text style={styles.modalTitle}>BFR Option</Text>
            </View>
            
            <Text style={styles.modalText}>
              You may perform this exercise using BFR (lighter load, higher reps) if preferred today.
            </Text>
            
            <Text style={styles.modalSubtext}>
              BFR training uses light loads (20-30% of your 1RM or 50% of your 12RM) with blood flow restriction to create a powerful muscle-building stimulus with minimal joint stress.
            </Text>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalButtonSecondary}
                onPress={() => setShowBFRModal(false)}
              >
                <Text style={styles.modalButtonSecondaryText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.modalButtonPrimary}
                onPress={handleOpenBFRSessions}
              >
                <IconSymbol
                  ios_icon_name="arrow.right.circle.fill"
                  android_material_icon_name="arrow_circle_right"
                  size={20}
                  color={colors.card}
                />
                <Text style={styles.modalButtonPrimaryText}>Open BFR Sessions</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showShareModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowShareModal(false)}
      >
        <View style={styles.shareModalOverlay}>
          <View style={styles.shareModalContent}>
            <View style={styles.shareModalHeader}>
              <Text style={styles.shareModalTitle}>Share Your Achievement! 🎉</Text>
              <TouchableOpacity
                style={styles.shareModalCloseButton}
                onPress={() => setShowShareModal(false)}
              >
                <IconSymbol
                  ios_icon_name="xmark.circle.fill"
                  android_material_icon_name="cancel"
                  size={28}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </View>

            <ScrollView 
              style={styles.shareModalScroll}
              contentContainerStyle={styles.shareModalScrollContent}
              showsVerticalScrollIndicator={false}
            >
              <WorkoutSummaryCard
                ref={summaryCardRef}
                programName="Unleash 10-Week Monster Confusion"
                weekNumber={parsedWorkout.weekNumber}
                dayNumber={getDayNumber(parsedWorkout.dayType)}
                dayType={parsedWorkout.dayType}
                totalSets={completedSets}
                totalVolume={totalVolume}
                units={userSettings.units}
                completedExercises={exerciseSets.filter(exSet =>
                  exSet.sets.every(s => s.completed)
                ).length}
                totalExercises={workoutExercisesList.length}
                absExercises={absExercises.length > 0 ? absExercises.length : undefined}
              />
            </ScrollView>

            <View style={styles.shareModalButtons}>
              <TouchableOpacity
                style={styles.shareButton}
                onPress={handleShareWorkout}
              >
                <IconSymbol
                  ios_icon_name="square.and.arrow.up.fill"
                  android_material_icon_name="share"
                  size={20}
                  color={colors.card}
                />
                <Text style={styles.shareButtonText}>Share on Social Media</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.shareCancelButton}
                onPress={() => {
                  setShowShareModal(false);
                  router.back();
                }}
              >
                <Text style={styles.shareCancelButtonText}>Maybe Later</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <TwoTwoTwoEducationModal
        visible={show222Education}
        onClose={handleCloseEducation}
      />
    </SafeAreaView>
  );
}

function getFocusLabel(dayType: 'Push' | 'Pull' | 'Legs'): string {
  switch (dayType) {
    case 'Push':
      return 'Chest, Shoulders & Triceps';
    case 'Pull':
      return 'Back, Biceps & Traps';
    case 'Legs':
      return 'Quads, Hamstrings & Calves';
    default:
      return '';
  }
}

function getRestTime(styleName: string): string {
  const restTimes: { [key: string]: string } = {
    '5×5': '2-3m',
    'Bulldozer Training': '15s',
    '20-Rep Squats': '5m',
    'Yates / High-Intensity': '3-5m',
    'Gironda 8×8': '15-30s',
    'Moderate Volume': '60-90s',
    'Singles / Doubles / Triples': '3-5m',
    'Max-OT': '2-3m',
    'Westside Conjugate': '45s-3m',
    'Burns': '15s',
    '10×3': '45s',
    'High-Rep Work': '45-60s',
  };
  return restTimes[styleName] || '60s';
}

function createStyles(colors: any) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      paddingTop: Platform.OS === 'android' ? 48 : 0,
    },
    headerBar: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 16,
      backgroundColor: colors.card,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.05)',
      elevation: 2,
    },
    backButton: {
      padding: 8,
      marginRight: 4,
    },
    headerCenter: {
      flex: 1,
      marginLeft: 8,
    },
    headerTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: colors.text,
    },
    headerSubtitle: {
      fontSize: 13,
      color: colors.textSecondary,
      marginTop: 2,
    },
    timerToggleButton: {
      padding: 8,
    },
    timerBar: {
      backgroundColor: colors.primary,
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    timerContent: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
    },
    timerText: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.card,
    },
    stopTimerButton: {
      backgroundColor: colors.card,
      paddingHorizontal: 16,
      paddingVertical: 6,
      borderRadius: 8,
    },
    stopTimerText: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.primary,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      padding: 16,
      paddingBottom: 120,
    },
    errorContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    errorText: {
      fontSize: 16,
      color: colors.textSecondary,
    },
    progressCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 20,
      marginBottom: 16,
      boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.08)',
      elevation: 4,
    },
    progressHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    progressTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
    },
    progressCount: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.primary,
    },
    progressBar: {
      height: 10,
      backgroundColor: colors.background,
      borderRadius: 5,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      backgroundColor: colors.primary,
      borderRadius: 5,
    },
    instructionsCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 20,
      marginBottom: 16,
      boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.08)',
      elevation: 4,
    },
    instructionsHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    instructionsIconContainer: {
      width: 48,
      height: 48,
      borderRadius: 12,
      backgroundColor: colors.primary + '15',
      justifyContent: 'center',
      alignItems: 'center',
    },
    instructionsTitleContainer: {
      flex: 1,
    },
    instructionsTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
    },
    instructionsSubtitle: {
      fontSize: 13,
      color: colors.textSecondary,
      marginTop: 2,
    },
    instructionsContent: {
      marginTop: 16,
      paddingTop: 16,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      gap: 12,
    },
    instructionsDescriptionBox: {
      backgroundColor: colors.primary + '10',
      padding: 12,
      borderRadius: 12,
      borderLeftWidth: 3,
      borderLeftColor: colors.primary,
    },
    instructionsDescriptionLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.primary,
      textTransform: 'uppercase',
      marginBottom: 6,
    },
    instructionsDescription: {
      fontSize: 14,
      color: colors.text,
      lineHeight: 20,
    },
    instructionsInstructionsBox: {
      backgroundColor: colors.accent + '10',
      padding: 12,
      borderRadius: 12,
      borderLeftWidth: 3,
      borderLeftColor: colors.accent,
    },
    instructionsInstructionsLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.accent,
      textTransform: 'uppercase',
      marginBottom: 6,
    },
    instructionsText: {
      fontSize: 14,
      color: colors.text,
      lineHeight: 20,
    },
    exerciseHintBox: {
      backgroundColor: colors.secondary + '10',
      padding: 12,
      borderRadius: 12,
      borderLeftWidth: 3,
      borderLeftColor: colors.secondary,
    },
    exerciseHintLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.secondary,
      textTransform: 'uppercase',
      marginBottom: 6,
    },
    exerciseHintText: {
      fontSize: 14,
      color: colors.text,
      lineHeight: 20,
      fontStyle: 'italic',
    },
    activationSection: {
      marginBottom: 16,
    },
    activationHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
      gap: 12,
    },
    activationIconContainer: {
      width: 48,
      height: 48,
      borderRadius: 12,
      backgroundColor: colors.secondary + '20',
      justifyContent: 'center',
      alignItems: 'center',
    },
    activationTitle: {
      fontSize: 18,
      fontWeight: '800',
      color: colors.secondary,
      letterSpacing: 1,
    },
    activationSubtitle: {
      fontSize: 13,
      color: colors.textSecondary,
      marginTop: 2,
    },
    activationCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 20,
      marginBottom: 12,
      boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.08)',
      elevation: 4,
      borderLeftWidth: 4,
      borderLeftColor: colors.secondary,
    },
    activationExerciseHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    activationExerciseName: {
      fontSize: 17,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 6,
    },
    activationCategoryBadge: {
      backgroundColor: colors.secondary + '20',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
      alignSelf: 'flex-start',
    },
    activationCategoryText: {
      fontSize: 11,
      fontWeight: '700',
      color: colors.secondary,
      textTransform: 'uppercase',
    },
    activationInstructions: {
      backgroundColor: colors.background,
      borderRadius: 12,
      padding: 14,
      marginBottom: 12,
      gap: 10,
    },
    activationInstructionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    activationInstructionText: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.text,
    },
    activationNote: {
      flexDirection: 'row',
      backgroundColor: colors.warning + '10',
      padding: 12,
      borderRadius: 10,
      gap: 10,
      alignItems: 'flex-start',
      marginBottom: 12,
      borderLeftWidth: 3,
      borderLeftColor: colors.warning,
    },
    activationNoteText: {
      flex: 1,
      fontSize: 13,
      color: colors.text,
      lineHeight: 18,
      fontStyle: 'italic',
    },
    activationSetsContainer: {
      gap: 8,
      marginTop: 8,
    },
    activationSetRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.background,
      padding: 12,
      borderRadius: 10,
      gap: 10,
    },
    exercisesSection: {
      marginBottom: 16,
    },
    sectionTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: colors.text,
      marginBottom: 16,
    },
    exerciseCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 20,
      marginBottom: 16,
      boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.08)',
      elevation: 4,
    },
    exerciseHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 16,
    },
    exerciseImageContainer: {
      width: 64,
      height: 64,
      borderRadius: 12,
      backgroundColor: colors.primary + '15',
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'hidden',
    },
    exerciseImage: {
      width: '100%',
      height: '100%',
    },
    exerciseHeaderInfo: {
      flex: 1,
      marginLeft: 16,
    },
    exerciseName: {
      fontSize: 17,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 4,
    },
    exerciseMuscle: {
      fontSize: 13,
      color: colors.textSecondary,
      fontWeight: '600',
    },
    exerciseExpandedContent: {
      marginBottom: 16,
      gap: 12,
    },
    exerciseDescriptionBox: {
      backgroundColor: colors.background,
      padding: 12,
      borderRadius: 10,
    },
    exerciseDescriptionLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.primary,
      textTransform: 'uppercase',
      marginBottom: 6,
    },
    exerciseDescriptionText: {
      fontSize: 14,
      color: colors.text,
      lineHeight: 20,
    },
    animationContainer: {
      backgroundColor: colors.background,
      padding: 12,
      borderRadius: 10,
    },
    animationLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.accent,
      textTransform: 'uppercase',
      marginBottom: 8,
    },
    animationImage: {
      width: '100%',
      height: 200,
      borderRadius: 8,
    },
    exerciseMetricsContainer: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      backgroundColor: colors.background,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
    },
    metricItem: {
      alignItems: 'center',
      gap: 6,
    },
    metricIconContainer: {
      width: 44,
      height: 44,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
    },
    metricLabel: {
      fontSize: 11,
      fontWeight: '600',
      color: colors.textSecondary,
      textTransform: 'uppercase',
    },
    metricValue: {
      fontSize: 16,
      fontWeight: '800',
    },
    coachingNoteBox: {
      backgroundColor: colors.primary + '10',
      padding: 14,
      borderRadius: 12,
      marginBottom: 12,
      borderLeftWidth: 4,
      borderLeftColor: colors.primary,
    },
    coachingNoteHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: 8,
    },
    coachingNoteLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.primary,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    coachingNoteText: {
      fontSize: 14,
      color: colors.text,
      lineHeight: 20,
      fontWeight: '500',
    },
    exerciseNotes: {
      flexDirection: 'row',
      backgroundColor: colors.accent + '10',
      padding: 12,
      borderRadius: 12,
      gap: 10,
      alignItems: 'flex-start',
      marginBottom: 12,
      borderLeftWidth: 3,
      borderLeftColor: colors.accent,
    },
    exerciseNotesText: {
      flex: 1,
      fontSize: 13,
      color: colors.text,
      lineHeight: 18,
    },
    bfrOptionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      backgroundColor: colors.accent + '15',
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 10,
      gap: 8,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.accent,
    },
    bfrOptionText: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.accent,
    },
    bfrReplaceContainer: {
      backgroundColor: colors.accent + '10',
      padding: 14,
      borderRadius: 12,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.accent,
    },
    bfrReplaceHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 10,
    },
    bfrSuggestionText: {
      flex: 1,
      fontSize: 14,
      fontWeight: '700',
      color: colors.accent,
    },
    bfrToggleContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    bfrToggleLabel: {
      fontSize: 12,
      color: colors.text,
      fontWeight: '600',
    },
    bfrSetsContainer: {
      marginTop: 12,
      gap: 8,
    },
    bfrProtocolLabel: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.accent,
      marginBottom: 8,
      textAlign: 'center',
    },
    bfrSetRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.background,
      padding: 12,
      borderRadius: 10,
      gap: 10,
    },
    startBFRButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.accent,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 10,
      gap: 8,
    },
    startBFRButtonText: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.card,
    },
    lastSessionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      backgroundColor: colors.primary + '15',
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 10,
      gap: 8,
      marginBottom: 12,
    },
    lastSessionButtonText: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.primary,
    },
    setsContainer: {
      gap: 10,
    },
    setsContainerDimmed: {
      opacity: 0.4,
    },
    setRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.background,
      padding: 14,
      borderRadius: 12,
      gap: 12,
    },
    setLabelContainer: {
      flexDirection: 'column',
      alignItems: 'center',
      gap: 6,
      width: 55,
    },
    setLabel: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.text,
    },
    cameraButtonSmall: {
      width: 36,
      height: 36,
      borderRadius: 8,
      backgroundColor: colors.accent + '20',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1.5,
      borderColor: colors.accent,
    },
    setInputs: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    repsControlGroup: {
      flexDirection: 'column',
      alignItems: 'center',
      gap: 4,
    },
    repsButtonTop: {
      width: 32,
      height: 28,
      borderRadius: 8,
      backgroundColor: colors.primary + '20',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.primary + '40',
    },
    repsButtonBottom: {
      width: 32,
      height: 28,
      borderRadius: 8,
      backgroundColor: colors.primary + '20',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.primary + '40',
    },
    setInputGroup: {
      flex: 1,
      backgroundColor: colors.card,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderWidth: 1.5,
      borderColor: colors.border,
    },
    setInputLabel: {
      fontSize: 10,
      fontWeight: '700',
      color: colors.textSecondary,
      textTransform: 'uppercase',
      marginBottom: 4,
    },
    setInput: {
      fontSize: 17,
      fontWeight: '700',
      color: colors.text,
      paddingVertical: 4,
      textAlign: 'center',
    },
    resetButton: {
      width: 40,
      height: 40,
      borderRadius: 10,
      backgroundColor: colors.card,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1.5,
      borderColor: colors.border,
    },
    setCheckButton: {
      padding: 4,
    },
    coreFinisherSection: {
      marginBottom: 16,
    },
    coreFinisherHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
      gap: 12,
    },
    coreFinisherIconContainer: {
      width: 48,
      height: 48,
      borderRadius: 12,
      backgroundColor: colors.accent + '20',
      justifyContent: 'center',
      alignItems: 'center',
    },
    coreFinisherTitle: {
      fontSize: 18,
      fontWeight: '800',
      color: colors.accent,
      letterSpacing: 1,
    },
    coreFinisherSubtitle: {
      fontSize: 13,
      color: colors.textSecondary,
      marginTop: 2,
    },
    coreFinisherCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 20,
      marginBottom: 12,
      boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.08)',
      elevation: 4,
      borderLeftWidth: 4,
      borderLeftColor: colors.accent,
    },
    coreFinisherExerciseHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    coreFinisherExerciseName: {
      fontSize: 17,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 6,
    },
    coreFinisherCategoryBadge: {
      backgroundColor: colors.accent + '20',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
      alignSelf: 'flex-start',
    },
    coreFinisherCategoryText: {
      fontSize: 11,
      fontWeight: '700',
      color: colors.accent,
      textTransform: 'uppercase',
    },
    coreFinisherInstructions: {
      backgroundColor: colors.background,
      borderRadius: 12,
      padding: 14,
      marginBottom: 12,
      gap: 10,
    },
    coreFinisherInstructionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    coreFinisherInstructionText: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.text,
    },
    coreFinisherNote: {
      flexDirection: 'row',
      backgroundColor: colors.warning + '10',
      padding: 12,
      borderRadius: 10,
      gap: 10,
      alignItems: 'flex-start',
      marginBottom: 12,
      borderLeftWidth: 3,
      borderLeftColor: colors.warning,
    },
    coreFinisherNoteText: {
      flex: 1,
      fontSize: 13,
      color: colors.text,
      lineHeight: 18,
      fontStyle: 'italic',
    },
    coreFinisherWeightOption: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: colors.background,
      padding: 12,
      borderRadius: 10,
      marginBottom: 12,
    },
    coreFinisherWeightLabel: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.text,
    },
    absSetsContainer: {
      gap: 8,
      marginTop: 8,
    },
    absSetRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.background,
      padding: 12,
      borderRadius: 10,
      gap: 10,
    },
    bfrOptionalSection: {
      marginBottom: 16,
    },
    bfrOptionalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
      gap: 12,
    },
    bfrOptionalIconContainer: {
      width: 48,
      height: 48,
      borderRadius: 12,
      backgroundColor: colors.error + '20',
      justifyContent: 'center',
      alignItems: 'center',
    },
    bfrOptionalTitle: {
      fontSize: 18,
      fontWeight: '800',
      color: colors.error,
      letterSpacing: 1,
    },
    bfrOptionalSubtitle: {
      fontSize: 13,
      color: colors.textSecondary,
      marginTop: 2,
    },
    bfrOptionalCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 20,
      marginBottom: 12,
      boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.08)',
      elevation: 4,
      borderLeftWidth: 4,
      borderLeftColor: colors.error,
    },
    bfrOptionalExerciseHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    bfrOptionalExerciseName: {
      fontSize: 17,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 6,
    },
    bfrOptionalCategoryBadge: {
      backgroundColor: colors.error + '20',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
      alignSelf: 'flex-start',
    },
    bfrOptionalCategoryText: {
      fontSize: 11,
      fontWeight: '700',
      color: colors.error,
      textTransform: 'uppercase',
    },
    bfrOptionalInstructions: {
      backgroundColor: colors.background,
      borderRadius: 12,
      padding: 14,
      marginBottom: 12,
      gap: 10,
    },
    bfrOptionalInstructionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    bfrOptionalInstructionText: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.text,
    },
    bfrOptionalNote: {
      flexDirection: 'row',
      backgroundColor: colors.warning + '10',
      padding: 12,
      borderRadius: 10,
      gap: 10,
      alignItems: 'flex-start',
      marginBottom: 12,
      borderLeftWidth: 3,
      borderLeftColor: colors.warning,
    },
    bfrOptionalNoteText: {
      flex: 1,
      fontSize: 13,
      color: colors.text,
      lineHeight: 18,
      fontStyle: 'italic',
    },
    bfrOptionalSetsContainer: {
      gap: 8,
      marginTop: 8,
    },
    bfrOptionalSetRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.background,
      padding: 12,
      borderRadius: 10,
      gap: 10,
    },
    completeButton: {
      backgroundColor: colors.primary,
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 18,
      borderRadius: 16,
      gap: 10,
      boxShadow: '0px 4px 12px rgba(99, 102, 241, 0.3)',
      elevation: 6,
      opacity: 0.6,
    },
    completeButtonActive: {
      opacity: 1,
      backgroundColor: colors.success,
      boxShadow: '0px 4px 12px rgba(16, 185, 129, 0.4)',
    },
    completeButtonText: {
      color: colors.card,
      fontSize: 18,
      fontWeight: '800',
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
    },
    modalContent: {
      backgroundColor: colors.card,
      borderRadius: 20,
      padding: 24,
      width: '100%',
      maxWidth: 400,
      boxShadow: '0px 8px 24px rgba(0, 0, 0, 0.2)',
      elevation: 8,
    },
    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 16,
    },
    modalTitle: {
      fontSize: 22,
      fontWeight: '800',
      color: colors.text,
    },
    modalText: {
      fontSize: 15,
      color: colors.text,
      lineHeight: 22,
      marginBottom: 12,
    },
    modalSubtext: {
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 19,
      marginBottom: 24,
    },
    modalButtons: {
      flexDirection: 'row',
      gap: 12,
    },
    modalButtonSecondary: {
      flex: 1,
      paddingVertical: 14,
      paddingHorizontal: 16,
      borderRadius: 12,
      backgroundColor: colors.background,
      alignItems: 'center',
    },
    modalButtonSecondaryText: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.text,
    },
    modalButtonPrimary: {
      flex: 1,
      flexDirection: 'row',
      paddingVertical: 14,
      paddingHorizontal: 16,
      borderRadius: 12,
      backgroundColor: colors.accent,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    modalButtonPrimaryText: {
      fontSize: 15,
      fontWeight: '800',
      color: colors.card,
    },
    shareModalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      justifyContent: 'flex-end',
    },
    shareModalContent: {
      backgroundColor: colors.card,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      paddingTop: 20,
      paddingBottom: 40,
      maxHeight: '90%',
      boxShadow: '0px -4px 24px rgba(0, 0, 0, 0.2)',
      elevation: 12,
    },
    shareModalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      marginBottom: 20,
    },
    shareModalTitle: {
      fontSize: 22,
      fontWeight: '800',
      color: colors.text,
    },
    shareModalCloseButton: {
      padding: 4,
    },
    shareModalScroll: {
      maxHeight: 500,
    },
    shareModalScrollContent: {
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingBottom: 20,
    },
    shareModalButtons: {
      paddingHorizontal: 20,
      paddingTop: 20,
      gap: 12,
    },
    shareButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primary,
      paddingVertical: 16,
      borderRadius: 16,
      gap: 10,
      boxShadow: '0px 4px 12px rgba(99, 102, 241, 0.3)',
      elevation: 6,
    },
    shareButtonText: {
      fontSize: 17,
      fontWeight: '800',
      color: colors.card,
    },
    shareCancelButton: {
      alignItems: 'center',
      paddingVertical: 12,
    },
    shareCancelButtonText: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.textSecondary,
    },

    // 2-2-2 Program Specific Styles
    twoTwoTwoInfoCard: {
      backgroundColor: colors.accent + '10',
      borderRadius: 16,
      padding: 20,
      marginBottom: 16,
      borderLeftWidth: 4,
      borderLeftColor: colors.accent,
      boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.08)',
      elevation: 4,
    },
    twoTwoTwoInfoHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginBottom: 12,
    },
    twoTwoTwoInfoTitle: {
      fontSize: 18,
      fontWeight: '800',
      color: colors.accent,
    },
    twoTwoTwoInfoText: {
      fontSize: 15,
      color: colors.text,
      lineHeight: 22,
    },
  });
}
