
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  WorkoutSession, 
  ExerciseProgress, 
  SetLog, 
  WorkoutCompletion, 
  UserSettings,
  AbsScheduleMode,
  AbsWorkoutLog,
  UserProgram,
  FreestyleState,
  ProgramType,
  FreestyleMeta,
  ProgramId,
} from '@/types/workout';
import { getTrainingProgramById } from '@/data/trainingPrograms';

const STORAGE_KEY = '@workout_sessions';
const START_DATE_KEY = '@program_start_date';
const SET_LOGS_KEY = '@set_logs';
const WORKOUT_COMPLETIONS_KEY = '@workout_completions';
const USER_SETTINGS_KEY = '@user_settings';
const DARK_MODE_KEY = '@dark_mode';
const ABS_WORKOUT_LOGS_KEY = '@abs_workout_logs';
const SELECTED_PROGRAM_KEY = '@selected_program';
const SELECTED_PROGRAM_TYPE_KEY = '@selected_program_type';
const CURRENT_WEEK_KEY = '@current_week';
const CURRENT_DAY_TYPE_KEY = '@current_day_type';
const USER_PROGRAMS_KEY = '@user_programs';
const IS_PREMIUM_USER_KEY = '@is_premium_user';
const FREESTYLE_STATE_KEY = '@freestyle_state';

const DEFAULT_USER_ID = 'default_user'; // For single-user app

const DEFAULT_SETTINGS: UserSettings = {
  user_id: DEFAULT_USER_ID,
  start_date: new Date(),
  units: 'kg',
  notifications_enabled: true,
  abs_schedule_mode: 'none',
  hide_rest_days: false,
  selectedProgram: 'monster_10_classic',
};

export function useWorkoutStorage() {
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [loading, setLoading] = useState(true);
  const [setLogs, setSetLogs] = useState<SetLog[]>([]);
  const [workoutCompletions, setWorkoutCompletions] = useState<WorkoutCompletion[]>([]);
  const [isDarkMode, setIsDarkModeState] = useState(true); // DEFAULT TO DARK MODE
  const [absWorkoutLogs, setAbsWorkoutLogs] = useState<AbsWorkoutLog[]>([]);
  const [selectedProgram, setSelectedProgram] = useState<string | null>(null);
  const [selectedProgramType, setSelectedProgramType] = useState<ProgramType>('BUILT_IN');
  const [currentWeek, setCurrentWeek] = useState<number>(1);
  const [currentDayType, setCurrentDayType] = useState<'Push' | 'Pull' | 'Legs' | 'Activation'>('Push');
  const [userPrograms, setUserPrograms] = useState<UserProgram[]>([]);
  const [isPremiumUser, setIsPremiumUserState] = useState(false);
  const [freestyleState, setFreestyleStateState] = useState<FreestyleState>({
    active: false,
    weeksPlanned: 4,
    sessions: [],
  });
  const [userSettings, setUserSettings] = useState<UserSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [
        sessionsData, 
        startDateData, 
        setLogsData, 
        completionsData,
        settingsData,
        darkModeData,
        absLogsData,
        programData,
        programTypeData,
        weekData,
        dayTypeData,
        userProgramsData,
        isPremiumData,
        freestyleData,
      ] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEY),
        AsyncStorage.getItem(START_DATE_KEY),
        AsyncStorage.getItem(SET_LOGS_KEY),
        AsyncStorage.getItem(WORKOUT_COMPLETIONS_KEY),
        AsyncStorage.getItem(USER_SETTINGS_KEY),
        AsyncStorage.getItem(DARK_MODE_KEY),
        AsyncStorage.getItem(ABS_WORKOUT_LOGS_KEY),
        AsyncStorage.getItem(SELECTED_PROGRAM_KEY),
        AsyncStorage.getItem(SELECTED_PROGRAM_TYPE_KEY),
        AsyncStorage.getItem(CURRENT_WEEK_KEY),
        AsyncStorage.getItem(CURRENT_DAY_TYPE_KEY),
        AsyncStorage.getItem(USER_PROGRAMS_KEY),
        AsyncStorage.getItem(IS_PREMIUM_USER_KEY),
        AsyncStorage.getItem(FREESTYLE_STATE_KEY),
      ]);

      if (sessionsData) {
        const parsed = JSON.parse(sessionsData);
        const sessionsWithDates = parsed.map((s: any) => ({
          ...s,
          date: new Date(s.date),
        }));
        setSessions(sessionsWithDates);
      }

      if (startDateData) {
        setStartDate(new Date(startDateData));
      }

      if (setLogsData) {
        const parsed = JSON.parse(setLogsData);
        const logsWithDates = parsed.map((log: any) => ({
          ...log,
          logged_at: new Date(log.logged_at),
        }));
        setSetLogs(logsWithDates);
      }

      if (completionsData) {
        const parsed = JSON.parse(completionsData);
        const completionsWithDates = parsed.map((c: any) => ({
          ...c,
          completed_at: new Date(c.completed_at),
          // Default to BUILT_IN for old entries without programType
          programType: c.programType || 'BUILT_IN',
          freestyleMeta: c.freestyleMeta || undefined,
          sessionNote: c.sessionNote || undefined,
        }));
        setWorkoutCompletions(completionsWithDates);
      }

      if (programData) {
        setSelectedProgram(programData);
      }

      if (programTypeData) {
        setSelectedProgramType(JSON.parse(programTypeData));
      }

      // Load and validate settings
      let mergedSettings = { ...DEFAULT_SETTINGS };
      
      if (settingsData) {
        const parsed = JSON.parse(settingsData);
        mergedSettings = {
          ...mergedSettings,
          ...parsed,
          start_date: new Date(parsed.start_date),
          abs_schedule_mode: parsed.abs_schedule_mode || 'none',
          hide_rest_days: parsed.hide_rest_days !== undefined ? parsed.hide_rest_days : false,
        };
      }

      // Validate selectedProgram and fallback to safe default
      let safeSelectedProgram: ProgramId = (programData || mergedSettings.selectedProgram || 'monster_10_classic') as ProgramId;

      if (!getTrainingProgramById(safeSelectedProgram)) {
        // Fallback if old/invalid value from previous versions
        console.log('Invalid program ID detected, falling back to monster_10_classic');
        safeSelectedProgram = 'monster_10_classic';
      }

      const normalizedSettings: UserSettings = {
        ...mergedSettings,
        selectedProgram: safeSelectedProgram,
      };

      setUserSettings(normalizedSettings);

      if (darkModeData) {
        setIsDarkModeState(JSON.parse(darkModeData));
      } else {
        // If no preference saved, default to dark mode
        setIsDarkModeState(true);
      }

      if (absLogsData) {
        const parsed = JSON.parse(absLogsData);
        const logsWithDates = parsed.map((log: any) => ({
          ...log,
          logged_at: new Date(log.logged_at),
        }));
        setAbsWorkoutLogs(logsWithDates);
      }

      if (weekData) {
        setCurrentWeek(JSON.parse(weekData));
      }

      if (dayTypeData) {
        setCurrentDayType(JSON.parse(dayTypeData));
      }

      if (userProgramsData) {
        const parsed = JSON.parse(userProgramsData);
        const programsWithDates = parsed.map((p: any) => ({
          ...p,
          createdAt: new Date(p.createdAt),
          updatedAt: new Date(p.updatedAt),
        }));
        setUserPrograms(programsWithDates);
      }

      if (isPremiumData) {
        setIsPremiumUserState(JSON.parse(isPremiumData));
      } else {
        // Default to false
        setIsPremiumUserState(false);
      }

      if (freestyleData) {
        const parsed = JSON.parse(freestyleData);
        setFreestyleStateState(parsed);
      }
    } catch (error) {
      console.error('Error loading workout data:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveSession = async (session: WorkoutSession) => {
    try {
      const updatedSessions = [...sessions, session];
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedSessions));
      setSessions(updatedSessions);
    } catch (error) {
      console.error('Error saving session:', error);
    }
  };

  const updateSession = async (workoutDayId: string, exercises: ExerciseProgress[]) => {
    try {
      const existingIndex = sessions.findIndex(s => s.workout_day_id === workoutDayId);
      let updatedSessions: WorkoutSession[];

      if (existingIndex >= 0) {
        updatedSessions = [...sessions];
        updatedSessions[existingIndex] = {
          ...updatedSessions[existingIndex],
          exercises,
          completed: exercises.every(e => e.completed),
        };
      } else {
        const newSession: WorkoutSession = {
          workout_day_id: workoutDayId,
          date: new Date(),
          exercises,
          completed: exercises.every(e => e.completed),
        };
        updatedSessions = [...sessions, newSession];
      }

      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedSessions));
      setSessions(updatedSessions);
    } catch (error) {
      console.error('Error updating session:', error);
    }
  };

  const getSessionForWorkout = (workoutDayId: string): WorkoutSession | undefined => {
    return sessions.find(s => s.workout_day_id === workoutDayId);
  };

  const setStartDateAndSave = async (date: Date) => {
    try {
      await AsyncStorage.setItem(START_DATE_KEY, date.toISOString());
      setStartDate(date);
      
      // Also update user settings
      const updatedSettings = { ...userSettings, start_date: date };
      await saveUserSettings(updatedSettings);
    } catch (error) {
      console.error('Error saving start date:', error);
    }
  };

  // NEW: Save a set log
  const saveSetLog = async (setLog: Omit<SetLog, 'id' | 'logged_at'>) => {
    try {
      const newLog: SetLog = {
        ...setLog,
        id: `set_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        logged_at: new Date(),
      };
      
      const updatedLogs = [...setLogs, newLog];
      await AsyncStorage.setItem(SET_LOGS_KEY, JSON.stringify(updatedLogs));
      setSetLogs(updatedLogs);
      
      return newLog;
    } catch (error) {
      console.error('Error saving set log:', error);
      return null;
    }
  };

  // NEW: Get set logs for a specific workout and exercise
  const getSetLogsForExercise = (workoutDayId: string, exerciseTemplateId: string): SetLog[] => {
    return setLogs.filter(
      log => log.workout_day_id === workoutDayId && log.exercise_template_id === exerciseTemplateId
    ).sort((a, b) => a.set_index - b.set_index);
  };

  // UPDATED: Mark workout as complete with optional programType, freestyleMeta, and sessionNote
  const markWorkoutComplete = async (
    workoutDayId: string,
    programType: ProgramType = 'BUILT_IN',
    freestyleMeta?: FreestyleMeta,
    sessionNote?: string
  ) => {
    try {
      const completion: WorkoutCompletion = {
        id: `completion_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        user_id: DEFAULT_USER_ID,
        workout_day_id: workoutDayId,
        completed: true,
        completed_at: new Date(),
        programType,
        freestyleMeta,
        sessionNote,
      };

      const updatedCompletions = [...workoutCompletions, completion];
      await AsyncStorage.setItem(WORKOUT_COMPLETIONS_KEY, JSON.stringify(updatedCompletions));
      setWorkoutCompletions(updatedCompletions);
      
      return completion;
    } catch (error) {
      console.error('Error marking workout complete:', error);
      return null;
    }
  };

  // NEW: Check if workout is completed
  const isWorkoutCompleted = (workoutDayId: string): boolean => {
    return workoutCompletions.some(
      c => c.workout_day_id === workoutDayId && c.completed
    );
  };

  // NEW: Get workout completion
  const getWorkoutCompletion = (workoutDayId: string): WorkoutCompletion | undefined => {
    return workoutCompletions.find(c => c.workout_day_id === workoutDayId);
  };

  // NEW: Save user settings
  const saveUserSettings = async (settings: UserSettings) => {
    try {
      await AsyncStorage.setItem(USER_SETTINGS_KEY, JSON.stringify(settings));
      setUserSettings(settings);
    } catch (error) {
      console.error('Error saving user settings:', error);
    }
  };

  // NEW: Update units preference
  const updateUnits = async (units: 'kg' | 'lb') => {
    const updatedSettings = { ...userSettings, units };
    await saveUserSettings(updatedSettings);
  };

  // NEW: Update notifications preference
  const updateNotifications = async (enabled: boolean) => {
    const updatedSettings = { ...userSettings, notifications_enabled: enabled };
    await saveUserSettings(updatedSettings);
  };

  // NEW: Update abs schedule mode
  const updateAbsScheduleMode = async (mode: AbsScheduleMode) => {
    const updatedSettings = { ...userSettings, abs_schedule_mode: mode };
    await saveUserSettings(updatedSettings);
  };

  // NEW: Update hide rest days preference
  const updateHideRestDays = async (hide: boolean) => {
    const updatedSettings = { ...userSettings, hide_rest_days: hide };
    await saveUserSettings(updatedSettings);
  };

  // NEW: Save abs workout log
  const saveAbsWorkoutLog = async (log: Omit<AbsWorkoutLog, 'id' | 'logged_at'>) => {
    try {
      const newLog: AbsWorkoutLog = {
        ...log,
        id: `abs_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        logged_at: new Date(),
      };
      
      const updatedLogs = [...absWorkoutLogs, newLog];
      await AsyncStorage.setItem(ABS_WORKOUT_LOGS_KEY, JSON.stringify(updatedLogs));
      setAbsWorkoutLogs(updatedLogs);
      
      return newLog;
    } catch (error) {
      console.error('Error saving abs workout log:', error);
      return null;
    }
  };

  // NEW: Get abs exercises used in a specific week
  const getAbsExercisesForWeek = (weekNumber: number): AbsWorkoutLog[] => {
    return absWorkoutLogs.filter(log => log.week_number === weekNumber);
  };

  // NEW: Dark mode management
  const setIsDarkMode = async (value: boolean) => {
    try {
      await AsyncStorage.setItem(DARK_MODE_KEY, JSON.stringify(value));
      setIsDarkModeState(value);
    } catch (error) {
      console.error('Error saving dark mode preference:', error);
    }
  };

  // UPDATED: Update selected program with ProgramId validation
  const updateSelectedProgram = async (programId: string) => {
    try {
      // Validate that the program exists
      const program = getTrainingProgramById(programId as ProgramId);
      if (!program) {
        console.error('Invalid program ID:', programId);
        return;
      }

      await AsyncStorage.setItem(SELECTED_PROGRAM_KEY, programId);
      setSelectedProgram(programId);
      
      // Also update in user settings
      const updatedSettings = { ...userSettings, selectedProgram: programId };
      await saveUserSettings(updatedSettings);
    } catch (error) {
      console.error('Error updating selected program:', error);
    }
  };

  // NEW: Update selected program type
  const updateSelectedProgramType = async (programType: ProgramType) => {
    try {
      await AsyncStorage.setItem(SELECTED_PROGRAM_TYPE_KEY, JSON.stringify(programType));
      setSelectedProgramType(programType);
    } catch (error) {
      console.error('Error updating selected program type:', error);
    }
  };

  // NEW: Update current week
  const updateCurrentWeek = async (week: number) => {
    try {
      await AsyncStorage.setItem(CURRENT_WEEK_KEY, JSON.stringify(week));
      setCurrentWeek(week);
    } catch (error) {
      console.error('Error updating current week:', error);
    }
  };

  // NEW: Update current day type
  const updateCurrentDayType = async (dayType: 'Push' | 'Pull' | 'Legs' | 'Activation') => {
    try {
      await AsyncStorage.setItem(CURRENT_DAY_TYPE_KEY, JSON.stringify(dayType));
      setCurrentDayType(dayType);
    } catch (error) {
      console.error('Error updating current day type:', error);
    }
  };

  // NEW: Save user program
  const saveUserProgram = async (program: UserProgram) => {
    try {
      const updatedPrograms = [...userPrograms, program];
      await AsyncStorage.setItem(USER_PROGRAMS_KEY, JSON.stringify(updatedPrograms));
      setUserPrograms(updatedPrograms);
    } catch (error) {
      console.error('Error saving user program:', error);
      throw error;
    }
  };

  // NEW: Update user program
  const updateUserProgram = async (programId: string, updates: Partial<UserProgram>) => {
    try {
      const updatedPrograms = userPrograms.map(p => 
        p.id === programId ? { ...p, ...updates, updatedAt: new Date() } : p
      );
      await AsyncStorage.setItem(USER_PROGRAMS_KEY, JSON.stringify(updatedPrograms));
      setUserPrograms(updatedPrograms);
    } catch (error) {
      console.error('Error updating user program:', error);
      throw error;
    }
  };

  // NEW: Delete user program
  const deleteUserProgram = async (programId: string) => {
    try {
      const updatedPrograms = userPrograms.filter(p => p.id !== programId);
      await AsyncStorage.setItem(USER_PROGRAMS_KEY, JSON.stringify(updatedPrograms));
      setUserPrograms(updatedPrograms);
    } catch (error) {
      console.error('Error deleting user program:', error);
      throw error;
    }
  };

  // NEW: Get user program by ID
  const getUserProgram = (programId: string): UserProgram | undefined => {
    return userPrograms.find(p => p.id === programId);
  };

  // NEW: Toggle premium user status
  const setIsPremiumUser = async (value: boolean) => {
    try {
      await AsyncStorage.setItem(IS_PREMIUM_USER_KEY, JSON.stringify(value));
      setIsPremiumUserState(value);
    } catch (error) {
      console.error('Error saving premium user status:', error);
    }
  };

  // ============================================================
  // FREESTYLE MODE METHODS
  // ============================================================

  const saveFreestyleState = async (state: FreestyleState) => {
    try {
      await AsyncStorage.setItem(FREESTYLE_STATE_KEY, JSON.stringify(state));
      setFreestyleStateState(state);
    } catch (error) {
      console.error('Error saving freestyle state:', error);
    }
  };

  const updateFreestyleWeeksPlanned = async (weeks: number) => {
    const updated = { ...freestyleState, weeksPlanned: weeks, active: true };
    await saveFreestyleState(updated);
  };

  const addFreestyleSession = async (session: { date: string; dayType: 'PUSH' | 'PULL' | 'LEGS'; methodId: string }) => {
    const updated = {
      ...freestyleState,
      active: true,
      sessions: [...freestyleState.sessions, session],
    };
    await saveFreestyleState(updated);
  };

  const resetFreestyleState = async () => {
    const reset: FreestyleState = {
      active: false,
      weeksPlanned: 4,
      sessions: [],
    };
    await saveFreestyleState(reset);
  };

  const clearAllData = async () => {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEY, 
        START_DATE_KEY, 
        SET_LOGS_KEY, 
        WORKOUT_COMPLETIONS_KEY,
        USER_SETTINGS_KEY,
        DARK_MODE_KEY,
        ABS_WORKOUT_LOGS_KEY,
        // Note: We don't clear SELECTED_PROGRAM_KEY so user doesn't have to reselect
        // Note: We don't clear IS_PREMIUM_USER_KEY so premium status persists
      ]);
      setSessions([]);
      setStartDate(null);
      setSetLogs([]);
      setWorkoutCompletions([]);
      setAbsWorkoutLogs([]);
      setUserSettings({
        user_id: DEFAULT_USER_ID,
        start_date: new Date(),
        units: 'kg',
        notifications_enabled: true,
        abs_schedule_mode: 'none',
        hide_rest_days: false,
        selectedProgram: selectedProgram || 'monster_10_classic',
      });
      setIsDarkModeState(true); // Reset to dark mode default
    } catch (error) {
      console.error('Error clearing data:', error);
    }
  };

  return {
    sessions,
    startDate,
    loading,
    setLogs,
    workoutCompletions,
    userSettings,
    isDarkMode,
    absWorkoutLogs,
    selectedProgram,
    selectedProgramType,
    currentWeek,
    currentDayType,
    userPrograms,
    isPremiumUser,
    freestyleState,
    saveSession,
    updateSession,
    getSessionForWorkout,
    setStartDate: setStartDateAndSave,
    clearAllData,
    // Set log methods
    saveSetLog,
    getSetLogsForExercise,
    // Workout completion methods
    markWorkoutComplete,
    isWorkoutCompleted,
    getWorkoutCompletion,
    // User settings methods
    saveUserSettings,
    updateUnits,
    updateNotifications,
    updateAbsScheduleMode,
    updateHideRestDays,
    // Abs methods
    saveAbsWorkoutLog,
    getAbsExercisesForWeek,
    // Dark mode
    setIsDarkMode,
    // Program selection
    updateSelectedProgram,
    updateSelectedProgramType,
    updateCurrentWeek,
    updateCurrentDayType,
    // User programs
    saveUserProgram,
    updateUserProgram,
    deleteUserProgram,
    getUserProgram,
    // Premium user
    setIsPremiumUser,
    // Freestyle mode
    saveFreestyleState,
    updateFreestyleWeeksPlanned,
    addFreestyleSession,
    resetFreestyleState,
  };
}
