
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Modal,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useThemeColors } from '@/styles/commonStyles';
import { IconSymbol } from '@/components/IconSymbol';
import { useRouter } from 'expo-router';
import { useWorkoutStorage } from '@/hooks/useWorkoutStorage';
import { getTrainingProgramById } from '@/data/trainingPrograms';
import { getMonsterWeekPlan } from '@/data/monsterWeekPlan';
import { trainingStyles, trainingStylesMetadata } from '@/data/trainingStyles';
import { getProgram3Schedule, getProgram3PushMethod, getProgram3PullMethod, getProgram3LegsMethod } from '@/utils/programHelpers';
import { exercises } from '@/data/exercises';
import { MuscleGroup, TrainingStyleId, ProgramType, FreestyleMeta } from '@/types/workout';
import { getFreestyleExercises } from '@/utils/freestyleHelpers';

interface CalendarCell {
  week: number;
  dayType: 'Push' | 'Pull' | 'Legs' | 'Activation' | 'CS' | 'BBT' | 'LT' | 'Rest';
  trainingStyleName: string;
  trainingStyleId?: TrainingStyleId;
  shortLabel: string;
  exerciseIds?: string[];
  actualDate?: Date;
  hasFreestyleSession?: boolean;
  freestyleSessionId?: string;
}

interface ExerciseNote {
  exerciseName: string;
  note: string;
}

interface DayDetails {
  programType: ProgramType;
  week: number;
  dayLabel: string;
  methodName: string;
  methodDescription: string;
  sets: string;
  reps: string;
  rest: string;
  muscles: MuscleGroup[];
  exerciseNotes: ExerciseNote[];
  trainingStyleId?: TrainingStyleId;
  dayType: string;
  sessionNote?: string;
  freestyleMeta?: FreestyleMeta;
  workoutDayId?: string;
}

export default function ProgramCalendarScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { 
    userSettings, 
    updateSelectedProgram, 
    updateCurrentWeek, 
    updateCurrentDayType, 
    getUserProgram, 
    updateUserProgram,
    workoutCompletions,
    updateSelectedProgramType,
  } = useWorkoutStorage();
  
  const [calendarData, setCalendarData] = useState<CalendarCell[][]>([]);
  const [dayTypeColumns, setDayTypeColumns] = useState<string[]>([]);
  const [totalWeeks, setTotalWeeks] = useState<number>(10);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedDayDetails, setSelectedDayDetails] = useState<DayDetails | null>(null);
  const [selectedCell, setSelectedCell] = useState<CalendarCell | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [tempDate, setTempDate] = useState(new Date());
  const [programStartDate, setProgramStartDate] = useState<Date | null>(null);
  
  const selectedProgramId = userSettings.selectedProgram || 'monster_10_classic';
  const selectedProgram = selectedProgramId.startsWith('custom_') || selectedProgramId.startsWith('auto_')
    ? getUserProgram(selectedProgramId)
    : getTrainingProgramById(selectedProgramId);
  
  const isActiveProgram = userSettings.selectedProgram === selectedProgramId;
  
  useEffect(() => {
    if (selectedProgram) {
      checkAndLoadStartDate();
    }
  }, [selectedProgram]);
  
  useEffect(() => {
    if (selectedProgram && programStartDate) {
      buildCalendarData();
    }
  }, [selectedProgram, programStartDate, workoutCompletions]);
  
  const checkAndLoadStartDate = async () => {
    if (!selectedProgram) return;
    
    // Check if program has a start date
    if ('isCustom' in selectedProgram && selectedProgram.programStartDate) {
      setProgramStartDate(new Date(selectedProgram.programStartDate));
    } else {
      // Show date picker for first time
      setShowDatePicker(true);
    }
  };
  
  const handleDateConfirm = async (event: any, date?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    
    if (date) {
      setProgramStartDate(date);
      
      // Save to program if custom
      if (selectedProgram && 'isCustom' in selectedProgram) {
        await updateUserProgram(selectedProgram.id, {
          programStartDate: date.toISOString(),
        });
      }
    }
  };
  
  const calculateActualDate = (week: number, dayIndex: number): Date => {
    if (!programStartDate) return new Date();
    
    const offsetDays = (week - 1) * 7 + dayIndex;
    const actualDate = new Date(programStartDate);
    actualDate.setDate(actualDate.getDate() + offsetDays);
    return actualDate;
  };
  
  const hasFreestyleSessionOnDate = (date: Date): { has: boolean; sessionId?: string } => {
    const dateStr = date.toISOString().split('T')[0];
    const completion = workoutCompletions.find(completion => {
      if (completion.programType !== 'FREESTYLE') return false;
      const completionDateStr = new Date(completion.completed_at).toISOString().split('T')[0];
      return completionDateStr === dateStr;
    });
    
    return {
      has: !!completion,
      sessionId: completion?.workout_day_id,
    };
  };
  
  const formatDayOfWeek = (date: Date): string => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days[date.getDay()];
  };
  
  const formatDayOfMonth = (date: Date): number => {
    return date.getDate();
  };
  
  const buildCalendarData = () => {
    if (!selectedProgram || !programStartDate) return;
    
    // Check if it's a custom program
    if ('isCustom' in selectedProgram && selectedProgram.isCustom) {
      buildCustomProgramCalendar();
      return;
    }
    
    // Built-in program logic
    const weeks = selectedProgram.duration_weeks;
    setTotalWeeks(weeks);
    
    let dayTypes: string[] = [];
    
    if (selectedProgram.id === 'beast_8') {
      dayTypes = ['Day 1', 'Day 3', 'Day 5', 'Legs'];
    } else if (selectedProgram.id === 'monster_10_modern') {
      dayTypes = ['Push', 'Pull', 'Activation', 'Legs'];
    } else {
      dayTypes = ['Push', 'Pull', 'Legs'];
    }
    
    setDayTypeColumns(dayTypes);
    
    const grid: CalendarCell[][] = [];
    
    for (let week = 1; week <= weeks; week++) {
      const row: CalendarCell[] = [];
      
      if (selectedProgram.id === 'beast_8') {
        const schedule = getProgram3Schedule(week);
        
        const day1Method = schedule.day1 === 'Push' 
          ? getProgram3PushMethod(week, true)
          : getProgram3PullMethod(week, true);
        const day1Date = calculateActualDate(week, 0);
        const day1Freestyle = hasFreestyleSessionOnDate(day1Date);
        row.push({
          week,
          dayType: schedule.day1,
          trainingStyleName: day1Method,
          shortLabel: schedule.day1 === 'Push' ? 'Pu' : 'Pl',
          actualDate: day1Date,
          hasFreestyleSession: day1Freestyle.has,
          freestyleSessionId: day1Freestyle.sessionId,
        });
        
        const day3Method = schedule.day3 === 'Push'
          ? getProgram3PushMethod(week, false)
          : getProgram3PullMethod(week, false);
        const day3Date = calculateActualDate(week, 2);
        const day3Freestyle = hasFreestyleSessionOnDate(day3Date);
        row.push({
          week,
          dayType: schedule.day3,
          trainingStyleName: day3Method,
          shortLabel: schedule.day3 === 'Push' ? 'Pu' : 'Pl',
          actualDate: day3Date,
          hasFreestyleSession: day3Freestyle.has,
          freestyleSessionId: day3Freestyle.sessionId,
        });
        
        const day5Method = schedule.day5 === 'Push'
          ? getProgram3PushMethod(week, false)
          : getProgram3PullMethod(week, false);
        const day5Date = calculateActualDate(week, 4);
        const day5Freestyle = hasFreestyleSessionOnDate(day5Date);
        row.push({
          week,
          dayType: schedule.day5,
          trainingStyleName: day5Method,
          shortLabel: schedule.day5 === 'Push' ? 'Pu' : 'Pl',
          actualDate: day5Date,
          hasFreestyleSession: day5Freestyle.has,
          freestyleSessionId: day5Freestyle.sessionId,
        });
        
        const legsMethod = getProgram3LegsMethod(week);
        const legsDate = calculateActualDate(week, 6);
        const legsFreestyle = hasFreestyleSessionOnDate(legsDate);
        row.push({
          week,
          dayType: 'Legs',
          trainingStyleName: legsMethod,
          shortLabel: 'L',
          actualDate: legsDate,
          hasFreestyleSession: legsFreestyle.has,
          freestyleSessionId: legsFreestyle.sessionId,
        });
      } else {
        for (let dayIndex = 0; dayIndex < dayTypes.length; dayIndex++) {
          const dayType = dayTypes[dayIndex];
          const plan = getMonsterWeekPlan(week, dayType as any);
          const cellDate = calculateActualDate(week, dayIndex);
          const freestyleInfo = hasFreestyleSessionOnDate(cellDate);
          if (plan) {
            const style = trainingStyles.find(s => s.id === plan.style_key);
            row.push({
              week,
              dayType: dayType as any,
              trainingStyleName: style?.name || plan.style_name,
              trainingStyleId: plan.style_key,
              shortLabel: getShortLabel(dayType),
              actualDate: cellDate,
              hasFreestyleSession: freestyleInfo.has,
              freestyleSessionId: freestyleInfo.sessionId,
            });
          } else {
            row.push({
              week,
              dayType: dayType as any,
              trainingStyleName: '-',
              shortLabel: getShortLabel(dayType),
              actualDate: cellDate,
              hasFreestyleSession: freestyleInfo.has,
              freestyleSessionId: freestyleInfo.sessionId,
            });
          }
        }
      }
      
      grid.push(row);
    }
    
    setCalendarData(grid);
  };
  
  const buildCustomProgramCalendar = () => {
    if (!selectedProgram || !('isCustom' in selectedProgram) || !programStartDate) return;
    
    const customProgram = selectedProgram;
    const weeks = customProgram.weeks;
    setTotalWeeks(weeks);
    
    // Get unique day labels from schedule
    const weekOneDays = customProgram.schedule.filter(d => d.week === 1);
    const dayLabels = weekOneDays.map(d => d.label);
    setDayTypeColumns(dayLabels);
    
    const grid: CalendarCell[][] = [];
    
    for (let week = 1; week <= weeks; week++) {
      const row: CalendarCell[] = [];
      
      weekOneDays.forEach((day, dayIndex) => {
        const style = day.trainingStyleId 
          ? trainingStyles.find(s => s.id === day.trainingStyleId)
          : null;
        const cellDate = calculateActualDate(week, dayIndex);
        const freestyleInfo = hasFreestyleSessionOnDate(cellDate);
        
        row.push({
          week,
          dayType: day.label as any,
          trainingStyleName: day.isRest ? 'Rest' : (style?.name || 'Custom'),
          trainingStyleId: day.trainingStyleId,
          shortLabel: getShortLabel(day.label),
          exerciseIds: day.exercises.map(ex => ex.exerciseId),
          actualDate: cellDate,
          hasFreestyleSession: freestyleInfo.has,
          freestyleSessionId: freestyleInfo.sessionId,
        });
      });
      
      grid.push(row);
    }
    
    setCalendarData(grid);
  };
  
  const getShortLabel = (dayType: string): string => {
    switch (dayType) {
      case 'Push':
        return 'Pu';
      case 'Pull':
        return 'Pl';
      case 'Legs':
        return 'L';
      case 'Activation':
        return 'A';
      case 'Upper':
        return 'Up';
      case 'Lower':
        return 'Lo';
      case 'Full':
        return 'FB';
      case 'Rest':
        return 'R';
      default:
        return dayType.substring(0, 2);
    }
  };
  
  const handleCellTap = async (cell: CalendarCell) => {
    console.log('Cell tapped:', cell);
    
    // Check if this cell has a Freestyle session
    if (cell.hasFreestyleSession && cell.actualDate && cell.freestyleSessionId) {
      const dateStr = cell.actualDate.toISOString().split('T')[0];
      const freestyleCompletion = workoutCompletions.find(completion => {
        if (completion.programType !== 'FREESTYLE') return false;
        const completionDateStr = new Date(completion.completed_at).toISOString().split('T')[0];
        return completionDateStr === dateStr;
      });
      
      if (freestyleCompletion) {
        // Build details for Freestyle session
        const details = buildFreestyleDayDetails(cell, freestyleCompletion);
        setSelectedDayDetails(details);
        setSelectedCell(cell);
        setShowDetailsModal(true);
        return;
      }
    }
    
    // Build day details for regular program days
    const details = buildDayDetails(cell);
    setSelectedDayDetails(details);
    setSelectedCell(cell);
    setShowDetailsModal(true);
  };
  
  const buildFreestyleDayDetails = (cell: CalendarCell, completion: any): DayDetails => {
    const freestyleMeta = completion.freestyleMeta;
    
    if (!freestyleMeta) {
      // Fallback if no meta
      return {
        programType: 'FREESTYLE',
        week: cell.week,
        dayLabel: `Freestyle – ${cell.dayType}`,
        methodName: 'Freestyle',
        methodDescription: 'On-the-fly training session',
        sets: 'Varies',
        reps: 'Varies',
        rest: 'Varies',
        muscles: getMusclesForDay(cell),
        exerciseNotes: [],
        dayType: cell.dayType,
        workoutDayId: completion.workout_day_id,
      };
    }
    
    const methodId = freestyleMeta.methodId;
    const dayType = freestyleMeta.dayType;
    
    const style = trainingStyles.find(s => s.id === methodId);
    const metadata = trainingStylesMetadata[methodId];
    
    // Build sets/reps/rest info
    let sets = 'Varies';
    let reps = 'Varies';
    let rest = 'Varies';
    
    if (metadata) {
      if (metadata.sets) {
        sets = `${metadata.sets} sets`;
      }
      if (metadata.reps) {
        reps = `${metadata.reps} reps`;
      } else if (metadata.repsRange) {
        reps = `${metadata.repsRange} reps`;
      } else if (metadata.targetRepsTotal) {
        reps = `${metadata.targetRepsTotal} total reps`;
      }
      if (metadata.restSeconds) {
        rest = `${metadata.restSeconds}s rest`;
      } else if (metadata.durationSeconds) {
        rest = `${metadata.durationSeconds}s duration`;
      }
    }
    
    // Get exercises for this freestyle session
    const freestyleExercises = getFreestyleExercises(dayType, methodId);
    
    // Get muscles from exercises
    const muscleSet = new Set<MuscleGroup>();
    freestyleExercises.forEach(ex => {
      const exercise = exercises.find(e => e.id === ex.exerciseId);
      if (exercise && exercise.primaryMuscles) {
        exercise.primaryMuscles.forEach(m => muscleSet.add(m));
      }
    });
    
    // Get exercise notes from freestyle exercises
    const exerciseNotes: ExerciseNote[] = freestyleExercises
      .filter(ex => ex.planNote)
      .map(ex => {
        const exercise = exercises.find(e => e.id === ex.exerciseId);
        return {
          exerciseName: exercise?.name || 'Exercise',
          note: ex.planNote,
        };
      });
    
    return {
      programType: 'FREESTYLE',
      week: cell.week,
      dayLabel: `Freestyle – ${dayType}`,
      methodName: style?.name || 'Freestyle',
      methodDescription: style?.description || 'On-the-fly training session',
      sets,
      reps,
      rest,
      muscles: Array.from(muscleSet),
      exerciseNotes,
      trainingStyleId: methodId as TrainingStyleId,
      dayType: dayType,
      sessionNote: completion.sessionNote,
      freestyleMeta,
      workoutDayId: completion.workout_day_id,
    };
  };
  
  const buildDayDetails = (cell: CalendarCell): DayDetails => {
    // Determine program type
    let programType: ProgramType = 'BUILT_IN';
    if (selectedProgram && 'isCustom' in selectedProgram) {
      programType = 'CUSTOM';
    }
    
    // Get training style details
    let trainingStyleId: TrainingStyleId | undefined = cell.trainingStyleId;
    
    // If no trainingStyleId, try to find it from the plan
    if (!trainingStyleId && selectedProgram && !('isCustom' in selectedProgram)) {
      const plan = getMonsterWeekPlan(cell.week, cell.dayType as any);
      trainingStyleId = plan?.style_key;
    }
    
    const style = trainingStyleId ? trainingStyles.find(s => s.id === trainingStyleId) : null;
    const metadata = trainingStyleId ? trainingStylesMetadata[trainingStyleId] : null;
    
    // Build sets/reps/rest info
    let sets = 'Varies';
    let reps = 'Varies';
    let rest = 'Varies';
    
    if (metadata) {
      if (metadata.sets) {
        sets = `${metadata.sets} sets`;
      }
      if (metadata.reps) {
        reps = `${metadata.reps} reps`;
      } else if (metadata.repsRange) {
        reps = `${metadata.repsRange} reps`;
      } else if (metadata.targetRepsTotal) {
        reps = `${metadata.targetRepsTotal} total reps`;
      }
      if (metadata.restSeconds) {
        rest = `${metadata.restSeconds}s rest`;
      } else if (metadata.durationSeconds) {
        rest = `${metadata.durationSeconds}s duration`;
      }
    }
    
    // Get muscles worked
    const muscles = getMusclesForDay(cell);
    
    // Get exercise notes
    const exerciseNotes = getExerciseNotesForDay(cell);
    
    return {
      programType,
      week: cell.week,
      dayLabel: `Week ${cell.week} – ${cell.dayType}`,
      methodName: style?.name || cell.trainingStyleName,
      methodDescription: style?.description || 'Training session',
      sets,
      reps,
      rest,
      muscles,
      exerciseNotes,
      trainingStyleId,
      dayType: cell.dayType,
    };
  };
  
  const getMusclesForDay = (cell: CalendarCell): MuscleGroup[] => {
    const muscleSet = new Set<MuscleGroup>();
    
    // If custom program with exercise IDs
    if (cell.exerciseIds && cell.exerciseIds.length > 0) {
      cell.exerciseIds.forEach(exId => {
        const exercise = exercises.find(ex => ex.id === exId);
        if (exercise && exercise.primaryMuscles) {
          exercise.primaryMuscles.forEach(m => muscleSet.add(m));
        }
      });
    } else {
      // Use day type to determine muscles
      switch (cell.dayType) {
        case 'Push':
          muscleSet.add('Chest');
          muscleSet.add('Shoulders');
          muscleSet.add('Triceps');
          break;
        case 'Pull':
          muscleSet.add('Back');
          muscleSet.add('Biceps');
          muscleSet.add('Traps');
          break;
        case 'Legs':
          muscleSet.add('Quads');
          muscleSet.add('Hamstrings');
          muscleSet.add('Calves');
          muscleSet.add('Glutes');
          break;
        case 'Activation':
          muscleSet.add('Core');
          break;
        case 'Upper':
          muscleSet.add('Chest');
          muscleSet.add('Back');
          muscleSet.add('Shoulders');
          muscleSet.add('Biceps');
          muscleSet.add('Triceps');
          break;
        case 'Lower':
          muscleSet.add('Quads');
          muscleSet.add('Hamstrings');
          muscleSet.add('Calves');
          muscleSet.add('Glutes');
          break;
        case 'Full':
          muscleSet.add('Chest');
          muscleSet.add('Back');
          muscleSet.add('Shoulders');
          muscleSet.add('Quads');
          muscleSet.add('Hamstrings');
          break;
      }
    }
    
    return Array.from(muscleSet);
  };
  
  const getExerciseNotesForDay = (cell: CalendarCell): ExerciseNote[] => {
    const notes: ExerciseNote[] = [];
    
    // For custom programs, get notes from schedule
    if (selectedProgram && 'isCustom' in selectedProgram) {
      const customProgram = selectedProgram;
      const daySchedule = customProgram.schedule.find(
        d => d.week === cell.week && d.label === cell.dayType
      );
      
      if (daySchedule) {
        daySchedule.exercises.forEach(ex => {
          if (ex.planNote) {
            const exercise = exercises.find(e => e.id === ex.exerciseId);
            if (exercise) {
              notes.push({
                exerciseName: exercise.name,
                note: ex.planNote,
              });
            }
          }
        });
      }
    }
    
    // For built-in programs, notes would come from monsterWeekPlan if we add them there
    // Currently built-in programs don't have per-exercise notes, only exercise_hint
    
    return notes;
  };
  
  const handleOpenInToday = async () => {
    if (!selectedDayDetails) return;
    
    const { programType, week, dayType, trainingStyleId, freestyleMeta, workoutDayId } = selectedDayDetails;
    
    // Close modal first
    setShowDetailsModal(false);
    
    if (programType === 'FREESTYLE') {
      // For FREESTYLE history entries, navigate to the workout detail (history view)
      if (workoutDayId) {
        router.push(`/workout/${workoutDayId}`);
      }
    } else if (programType === 'BUILT_IN') {
      // For BUILT-IN programs
      if (selectedProgram && !('isCustom' in selectedProgram)) {
        await updateSelectedProgram(selectedProgram.id);
        await updateSelectedProgramType('BUILT_IN');
        await updateCurrentWeek(week);
        await updateCurrentDayType(dayType as any);
        router.push('/(tabs)/today');
      }
    } else if (programType === 'CUSTOM') {
      // For CUSTOM programs
      if (selectedProgram && 'isCustom' in selectedProgram) {
        await updateSelectedProgram(selectedProgram.id);
        await updateSelectedProgramType('CUSTOM');
        await updateCurrentWeek(week);
        await updateCurrentDayType(dayType as any);
        router.push('/(tabs)/today');
      }
    }
  };
  
  const styles = createStyles(colors);
  
  if (!selectedProgram) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <IconSymbol
              ios_icon_name="chevron.left"
              android_material_icon_name="arrow_back"
              size={24}
              color={colors.text}
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Program Calendar</Text>
        </View>
        
        <View style={styles.emptyState}>
          <IconSymbol
            ios_icon_name="calendar"
            android_material_icon_name="calendar_today"
            size={64}
            color={colors.textSecondary}
          />
          <Text style={styles.emptyStateTitle}>No Program Selected</Text>
          <Text style={styles.emptyStateText}>
            Please select a training program first to view the calendar.
          </Text>
          <TouchableOpacity
            style={styles.selectProgramButton}
            onPress={() => router.push('/program-selection')}
          >
            <IconSymbol
              ios_icon_name="list.bullet"
              android_material_icon_name="list"
              size={20}
              color={colors.card}
            />
            <Text style={styles.selectProgramButtonText}>Select Program</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }
  
  const programName = 'isCustom' in selectedProgram ? selectedProgram.name : selectedProgram.name;
  
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* View-Only Mode Banner */}
      {!isActiveProgram && (
        <View style={styles.viewOnlyBanner}>
          <View style={styles.viewOnlyBannerContent}>
            <IconSymbol
              ios_icon_name="eye.fill"
              android_material_icon_name="visibility"
              size={20}
              color={colors.warning}
            />
            <Text style={styles.viewOnlyBannerText}>Viewing Program Only (Not Active)</Text>
          </View>
          <TouchableOpacity
            style={styles.activateProgramButton}
            onPress={async () => {
              Alert.alert(
                'Activate Program',
                `Do you want to make "${programName}" your active program?`,
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Activate',
                    onPress: async () => {
                      await updateSelectedProgram(selectedProgramId);
                      await updateSelectedProgramType(
                        'isCustom' in selectedProgram ? 'CUSTOM' : 'BUILT_IN'
                      );
                      await updateCurrentWeek(1);
                      Alert.alert('Success', 'Program activated!');
                    },
                  },
                ]
              );
            }}
          >
            <Text style={styles.activateProgramButtonText}>Activate Program</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <IconSymbol
            ios_icon_name="chevron.left"
            android_material_icon_name="arrow_back"
            size={24}
            color={colors.text}
          />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Program Calendar</Text>
          <Text style={styles.headerSubtitle}>{programName}</Text>
        </View>
        {programStartDate && (
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowDatePicker(true)}
          >
            <IconSymbol
              ios_icon_name="calendar"
              android_material_icon_name="calendar_today"
              size={20}
              color={colors.primary}
            />
          </TouchableOpacity>
        )}
      </View>
      
      {!programStartDate ? (
        <View style={styles.datePickerPrompt}>
          <IconSymbol
            ios_icon_name="calendar.badge.plus"
            android_material_icon_name="event"
            size={48}
            color={colors.primary}
          />
          <Text style={styles.datePickerPromptTitle}>Select Start Date</Text>
          <Text style={styles.datePickerPromptText}>
            Choose when you want to start this program
          </Text>
          <TouchableOpacity
            style={styles.selectDateButton}
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={styles.selectDateButtonText}>Select Date</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.calendarHeader}>
            <View style={styles.weekColumnHeader}>
              <Text style={styles.weekColumnHeaderText}>Week</Text>
            </View>
            {dayTypeColumns.map((dayType, index) => (
              <View key={index} style={styles.dayColumnHeader}>
                <Text style={styles.dayColumnHeaderText}>{dayType}</Text>
              </View>
            ))}
          </View>
          
          {calendarData.map((row, weekIndex) => (
            <View key={weekIndex} style={styles.calendarRow}>
              <View style={styles.weekCell}>
                <Text style={styles.weekCellText}>{weekIndex + 1}</Text>
              </View>
              {row.map((cell, cellIndex) => (
                <TouchableOpacity
                  key={cellIndex}
                  style={[
                    styles.dayCell,
                    { backgroundColor: getDayTypeColor(cell.dayType, colors) + '15' },
                  ]}
                  onPress={() => handleCellTap(cell)}
                >
                  {cell.actualDate && (
                    <React.Fragment>
                      <Text style={[styles.dayCellDayOfWeek, { color: getDayTypeColor(cell.dayType, colors) }]}>
                        {formatDayOfWeek(cell.actualDate)}
                      </Text>
                      <Text style={[styles.dayCellDayOfMonth, { color: getDayTypeColor(cell.dayType, colors) }]}>
                        {formatDayOfMonth(cell.actualDate)}
                      </Text>
                    </React.Fragment>
                  )}
                  <Text style={styles.dayCellMethod} numberOfLines={2}>
                    {cell.trainingStyleName}
                  </Text>
                  {cell.hasFreestyleSession && (
                    <View style={styles.freestyleBadge}>
                      <Text style={styles.freestyleBadgeText}>F</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          ))}
        </ScrollView>
      )}

      {/* Date Picker Modal */}
      {showDatePicker && (
        <Modal
          visible={showDatePicker}
          transparent
          animationType="slide"
          onRequestClose={() => setShowDatePicker(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.datePickerModal}>
              <View style={styles.datePickerHeader}>
                <Text style={styles.datePickerTitle}>Select Program Start Date</Text>
                <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                  <IconSymbol
                    ios_icon_name="xmark.circle.fill"
                    android_material_icon_name="cancel"
                    size={28}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>
              
              <DateTimePicker
                value={tempDate}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleDateConfirm}
                style={styles.datePicker}
              />
              
              {Platform.OS === 'ios' && (
                <View style={styles.datePickerFooter}>
                  <TouchableOpacity
                    style={styles.datePickerButton}
                    onPress={() => handleDateConfirm(null, tempDate)}
                  >
                    <Text style={styles.datePickerButtonText}>Confirm</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        </Modal>
      )}

      {/* Day Details Modal */}
      <Modal
        visible={showDetailsModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowDetailsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {selectedDayDetails?.dayLabel}
              </Text>
              <TouchableOpacity onPress={() => setShowDetailsModal(false)}>
                <IconSymbol
                  ios_icon_name="xmark.circle.fill"
                  android_material_icon_name="cancel"
                  size={28}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </View>

            {selectedDayDetails && (
              <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
                {selectedCell?.actualDate && (
                  <View style={styles.dateSection}>
                    <IconSymbol
                      ios_icon_name="calendar"
                      android_material_icon_name="calendar_today"
                      size={20}
                      color={colors.primary}
                    />
                    <Text style={styles.dateText}>
                      {selectedCell.actualDate.toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </Text>
                  </View>
                )}

                <View style={styles.detailSection}>
                  <View style={styles.detailHeader}>
                    <IconSymbol
                      ios_icon_name="flame.fill"
                      android_material_icon_name="local_fire_department"
                      size={24}
                      color={colors.accent}
                    />
                    <Text style={styles.detailSectionTitle}>Training Method</Text>
                  </View>
                  <Text style={styles.methodNameLarge}>{selectedDayDetails.methodName}</Text>
                  <Text style={styles.methodDescriptionText}>{selectedDayDetails.methodDescription}</Text>
                </View>

                <View style={styles.detailSection}>
                  <View style={styles.detailHeader}>
                    <IconSymbol
                      ios_icon_name="chart.bar.fill"
                      android_material_icon_name="bar_chart"
                      size={24}
                      color={colors.primary}
                    />
                    <Text style={styles.detailSectionTitle}>Workout Structure</Text>
                  </View>
                  <View style={styles.structureGrid}>
                    <View style={styles.structureItem}>
                      <Text style={styles.structureLabel}>Sets</Text>
                      <Text style={styles.structureValue}>{selectedDayDetails.sets}</Text>
                    </View>
                    <View style={styles.structureItem}>
                      <Text style={styles.structureLabel}>Reps</Text>
                      <Text style={styles.structureValue}>{selectedDayDetails.reps}</Text>
                    </View>
                    <View style={styles.structureItem}>
                      <Text style={styles.structureLabel}>Rest</Text>
                      <Text style={styles.structureValue}>{selectedDayDetails.rest}</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.detailSection}>
                  <View style={styles.detailHeader}>
                    <IconSymbol
                      ios_icon_name="figure.strengthtraining.traditional"
                      android_material_icon_name="fitness_center"
                      size={24}
                      color={colors.secondary}
                    />
                    <Text style={styles.detailSectionTitle}>Muscles Worked</Text>
                  </View>
                  <View style={styles.musclesGrid}>
                    {selectedDayDetails.muscles.map((muscle, index) => (
                      <View key={index} style={styles.muscleBadge}>
                        <Text style={styles.muscleBadgeText}>{muscle}</Text>
                      </View>
                    ))}
                  </View>
                </View>

                {selectedDayDetails.sessionNote && (
                  <View style={styles.detailSection}>
                    <View style={styles.detailHeader}>
                      <IconSymbol
                        ios_icon_name="note.text"
                        android_material_icon_name="note"
                        size={24}
                        color={colors.accent}
                      />
                      <Text style={styles.detailSectionTitle}>Session Note</Text>
                    </View>
                    <View style={styles.sessionNoteBox}>
                      <Text style={styles.sessionNoteText}>{selectedDayDetails.sessionNote}</Text>
                    </View>
                  </View>
                )}

                {selectedDayDetails.exerciseNotes.length > 0 && (
                  <View style={styles.detailSection}>
                    <View style={styles.detailHeader}>
                      <IconSymbol
                        ios_icon_name="note.text"
                        android_material_icon_name="note"
                        size={24}
                        color={colors.accent}
                      />
                      <Text style={styles.detailSectionTitle}>Key Notes</Text>
                    </View>
                    {selectedDayDetails.exerciseNotes.map((note, index) => (
                      <View key={index} style={styles.noteItem}>
                        <View style={styles.noteBullet}>
                          <IconSymbol
                            ios_icon_name="circle.fill"
                            android_material_icon_name="circle"
                            size={6}
                            color={colors.primary}
                          />
                        </View>
                        <View style={styles.noteContent}>
                          <Text style={styles.noteExerciseName}>{note.exerciseName}</Text>
                          <Text style={styles.noteText}>{note.note}</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </ScrollView>
            )}

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.openTodayButton}
                onPress={handleOpenInToday}
              >
                <IconSymbol
                  ios_icon_name="play.circle.fill"
                  android_material_icon_name="play_circle"
                  size={24}
                  color={colors.card}
                />
                <Text style={styles.openTodayButtonText}>
                  {selectedDayDetails?.programType === 'FREESTYLE' ? 'View Workout' : 'Open in Today'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function getDayTypeColor(dayType: string, colors: any): string {
  switch (dayType) {
    case 'Push':
    case 'Pu':
      return colors.primary;
    case 'Pull':
    case 'Pl':
      return colors.secondary;
    case 'Legs':
    case 'L':
    case 'LT':
      return colors.accent;
    case 'Activation':
    case 'A':
      return colors.activationColor;
    case 'CS':
      return colors.primary;
    case 'BBT':
      return colors.secondary;
    case 'Upper':
    case 'Up':
      return colors.primary;
    case 'Lower':
    case 'Lo':
      return colors.accent;
    case 'Full':
    case 'FB':
      return colors.secondary;
    case 'Rest':
    case 'R':
      return colors.textSecondary;
    default:
      return colors.textSecondary;
  }
}

function createStyles(colors: any) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      paddingTop: Platform.OS === 'android' ? 48 : 0,
    },
    viewOnlyBanner: {
      backgroundColor: colors.warning + '20',
      borderBottomWidth: 2,
      borderBottomColor: colors.warning,
      paddingHorizontal: 16,
      paddingVertical: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    viewOnlyBannerContent: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      flex: 1,
    },
    viewOnlyBannerText: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.warning,
      flex: 1,
    },
    activateProgramButton: {
      backgroundColor: colors.primary,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 8,
    },
    activateProgramButtonText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.card,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
      paddingBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    backButton: {
      width: 40,
      height: 40,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 8,
    },
    headerTitleContainer: {
      flex: 1,
    },
    headerTitle: {
      fontSize: 24,
      fontWeight: '800',
      color: colors.text,
      marginBottom: 2,
    },
    headerSubtitle: {
      fontSize: 13,
      color: colors.textSecondary,
    },
    dateButton: {
      width: 40,
      height: 40,
      justifyContent: 'center',
      alignItems: 'center',
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      padding: 16,
      paddingBottom: 100,
    },
    calendarHeader: {
      flexDirection: 'row',
      marginBottom: 8,
    },
    weekColumnHeader: {
      width: 60,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 8,
    },
    weekColumnHeaderText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.textSecondary,
      textTransform: 'uppercase',
    },
    dayColumnHeader: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 8,
      marginHorizontal: 2,
    },
    dayColumnHeaderText: {
      fontSize: 11,
      fontWeight: '700',
      color: colors.textSecondary,
      textTransform: 'uppercase',
      textAlign: 'center',
    },
    calendarRow: {
      flexDirection: 'row',
      marginBottom: 8,
    },
    weekCell: {
      width: 60,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: colors.card,
      borderRadius: 8,
      marginRight: 4,
      paddingVertical: 12,
    },
    weekCellText: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
    },
    dayCell: {
      flex: 1,
      borderRadius: 8,
      padding: 8,
      marginHorizontal: 2,
      minHeight: 80,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
    },
    dayCellDayOfWeek: {
      fontSize: 11,
      fontWeight: '700',
      marginBottom: 2,
    },
    dayCellDayOfMonth: {
      fontSize: 18,
      fontWeight: '800',
      marginBottom: 4,
    },
    dayCellMethod: {
      fontSize: 9,
      fontWeight: '600',
      color: colors.text,
      textAlign: 'center',
      lineHeight: 11,
    },
    freestyleBadge: {
      position: 'absolute',
      top: 4,
      right: 4,
      width: 16,
      height: 16,
      borderRadius: 8,
      backgroundColor: colors.warning,
      justifyContent: 'center',
      alignItems: 'center',
    },
    freestyleBadgeText: {
      fontSize: 10,
      fontWeight: '800',
      color: colors.card,
    },
    emptyState: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 40,
    },
    emptyStateTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: colors.text,
      marginTop: 20,
      marginBottom: 8,
    },
    emptyStateText: {
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: 'center',
      lineHeight: 20,
      marginBottom: 32,
    },
    selectProgramButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: colors.primary,
      paddingHorizontal: 24,
      paddingVertical: 14,
      borderRadius: 12,
      boxShadow: '0px 4px 8px rgba(41, 98, 255, 0.3)',
      elevation: 4,
    },
    selectProgramButtonText: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.card,
    },
    datePickerPrompt: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 40,
      gap: 16,
    },
    datePickerPromptTitle: {
      fontSize: 24,
      fontWeight: '800',
      color: colors.text,
      marginTop: 16,
    },
    datePickerPromptText: {
      fontSize: 16,
      color: colors.textSecondary,
      textAlign: 'center',
      lineHeight: 22,
    },
    selectDateButton: {
      backgroundColor: colors.primary,
      paddingHorizontal: 32,
      paddingVertical: 16,
      borderRadius: 12,
      marginTop: 16,
    },
    selectDateButtonText: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.card,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      justifyContent: 'flex-end',
    },
    datePickerModal: {
      backgroundColor: colors.card,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    },
    datePickerHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 20,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    datePickerTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: colors.text,
    },
    datePicker: {
      width: '100%',
      height: 200,
    },
    datePickerFooter: {
      padding: 20,
      paddingTop: 0,
    },
    datePickerButton: {
      backgroundColor: colors.primary,
      borderRadius: 12,
      padding: 16,
      alignItems: 'center',
    },
    datePickerButtonText: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.card,
    },
    modalContent: {
      backgroundColor: colors.card,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      maxHeight: '85%',
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 20,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    modalTitle: {
      fontSize: 22,
      fontWeight: '800',
      color: colors.text,
      flex: 1,
    },
    modalBody: {
      padding: 20,
      maxHeight: 450,
    },
    dateSection: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: colors.primary + '15',
      padding: 12,
      borderRadius: 8,
      marginBottom: 16,
    },
    dateText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.primary,
      flex: 1,
    },
    detailSection: {
      marginBottom: 24,
    },
    detailHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 12,
    },
    detailSectionTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
    },
    methodNameLarge: {
      fontSize: 24,
      fontWeight: '800',
      color: colors.primary,
      marginBottom: 8,
    },
    methodDescriptionText: {
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
    },
    structureGrid: {
      flexDirection: 'row',
      gap: 12,
    },
    structureItem: {
      flex: 1,
      backgroundColor: colors.background,
      borderRadius: 12,
      padding: 16,
      alignItems: 'center',
    },
    structureLabel: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.textSecondary,
      marginBottom: 4,
      textTransform: 'uppercase',
    },
    structureValue: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      textAlign: 'center',
    },
    musclesGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    muscleBadge: {
      backgroundColor: colors.primary + '15',
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.primary + '30',
    },
    muscleBadgeText: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.primary,
    },
    sessionNoteBox: {
      backgroundColor: colors.background,
      padding: 12,
      borderRadius: 8,
      borderLeftWidth: 3,
      borderLeftColor: colors.accent,
    },
    sessionNoteText: {
      fontSize: 14,
      color: colors.text,
      lineHeight: 20,
    },
    noteItem: {
      flexDirection: 'row',
      marginBottom: 12,
      paddingLeft: 4,
    },
    noteBullet: {
      width: 20,
      paddingTop: 8,
      alignItems: 'center',
    },
    noteContent: {
      flex: 1,
      backgroundColor: colors.background,
      padding: 12,
      borderRadius: 8,
      borderLeftWidth: 3,
      borderLeftColor: colors.primary,
    },
    noteExerciseName: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 4,
    },
    noteText: {
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 18,
    },
    modalFooter: {
      padding: 20,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    openTodayButton: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 8,
      backgroundColor: colors.primary,
      borderRadius: 12,
      padding: 16,
    },
    openTodayButtonText: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.card,
    },
  });
}
