
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useThemeColors } from '@/styles/commonStyles';
import { trainingStyles } from '@/data/trainingStyles';
import { workoutExercises } from '@/data/workoutExercises';
import { exercises } from '@/data/exercises';
import { getMonsterWeekPlan } from '@/data/monsterWeekPlan';
import { useWorkoutStorage } from '@/hooks/useWorkoutStorage';
import { IconSymbol } from '@/components/IconSymbol';
import { MuscleGroupImage } from '@/components/MuscleGroupImage';
import { Logo } from '@/components/Logo';
import { useRouter } from 'expo-router';
import { getAbsExercisesForWorkout } from '@/utils/absHelpers';
import { getActivationExercisesForWorkout } from '@/utils/activationHelpers';
import { getBfrExercisesForWorkout } from '@/utils/bfrHelpers';
import { useBFRStorage } from '@/hooks/useBFRStorage';
import { getActivationExercises } from '@/data/activationExercises';
import { getBFRComplementExercises } from '@/utils/bfrHelpers';
import { getTrainingProgramById } from '@/data/trainingPrograms';
import { PremiumBanner } from '@/components/PremiumBanner';
import { getNextTwoTwoTwoWorkout } from '@/utils/twoTwoTwoHelpers';
import { twoTwoTwoProgram } from '@/data/programs/twoTwoTwoProgram';


export default function TodayScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { userSettings, saveUserSettings, isWorkoutCompleted, absWorkoutLogs, isPremiumUser, getUserProgram } = useWorkoutStorage();
  const { bfrIntegrationPreference } = useBFRStorage();

  // Get current program to know if this program uses activation sets
  const selectedProgram = userSettings.selectedProgram
    ? getTrainingProgramById(userSettings.selectedProgram)
    : getTrainingProgramById('monster_10_classic');

  const hasActivationSets = selectedProgram?.has_activation_sets || false;
  const is222Program = selectedProgram?.program_id === '222-program';

  const [todayWorkout, setTodayWorkout] = useState<{
    weekNumber: number;
    dayType: 'Push' | 'Pull' | 'Legs';
    workoutId: string;
  } | null>(null);

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Check if current program is custom and user is not premium
  const currentProgram = getUserProgram(userSettings.selectedProgram || '');
  const showPremiumBanner = currentProgram && currentProgram.isCustom && !isPremiumUser;

  // Memoize the calculation function with only stable dependencies
  const calculateTodayWorkout = useCallback(() => {
    if (!userSettings.start_date) {
      console.log('No start date set');
      setTodayWorkout(null);
      return;
    }

    // Special handling for 2-2-2 program
    if (is222Program) {
      const today = new Date();
      const currentDayOfWeek = today.getDay(); // 0 = Sunday, 1 = Monday, etc.
      
      const days = userSettings.twoTwoTwoSettings?.preferredDays || ['Tuesday', 'Friday'];
      const weekdayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

      const todayName = weekdayNames[currentDayOfWeek];

      let workoutType: 'A' | 'B' | null = null;

      if (todayName === days[0]) workoutType = 'A';
      if (todayName === days[1]) workoutType = 'B';

      if (workoutType) {
        const mappedDayType = workoutType === 'A' ? 'Push' : 'Legs'; // Addons logic
        console.log('2-2-2 Today\'s workout:', workoutType, 'mapped to', mappedDayType);
        setTodayWorkout({
          weekNumber: 1,
          dayType: mappedDayType,
          workoutId: workoutType === 'A' ? '222-A' : '222-B',
        });
      } else {
        console.log('2-2-2 Rest day');
        setTodayWorkout(null);
      }

      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startDate = new Date(userSettings.start_date);
    startDate.setHours(0, 0, 0, 0);
    
    const daysSinceStart = Math.floor(
      (today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    console.log('Days since start:', daysSinceStart);

    if (daysSinceStart < 0) {
      console.log('Program not started yet');
      setTodayWorkout(null);
      return;
    }

    const weekNumber = Math.floor(daysSinceStart / 7) + 1;
    const dayInWeek = daysSinceStart % 7;

    console.log('Week:', weekNumber, 'Day in week:', dayInWeek);

    if (weekNumber > 10) {
      console.log('Program completed!');
      setTodayWorkout(null);
      return;
    }

    let dayType: 'Push' | 'Pull' | 'Legs' | null = null;
    
    if (dayInWeek === 0) dayType = 'Push';
    else if (dayInWeek === 2) dayType = 'Pull';
    else if (dayInWeek === 4) dayType = 'Legs';

    if (!dayType) {
      console.log('Rest day');
      setTodayWorkout(null);
      return;
    }

    const workoutId = `w${weekNumber}_${dayType.toLowerCase()}`;
    
    console.log('Today\'s workout:', workoutId);
    setTodayWorkout({ weekNumber, dayType, workoutId });
  }, [userSettings.start_date, userSettings.twoTwoTwoSettings, is222Program]);

  // Run calculation when dependencies change
  useEffect(() => {
    calculateTodayWorkout();
  }, [calculateTodayWorkout]);

  const handleStartProgram = () => {
    setShowDatePicker(true);
  };

  const handleDateChange = (event: any, date?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    
    if (date) {
      setSelectedDate(date);
      if (Platform.OS === 'android') {
        confirmStartDate(date);
      }
    }
  };

  const confirmStartDate = async (date: Date) => {
    const updatedSettings = {
      ...userSettings,
      start_date: date,
    };
    await saveUserSettings(updatedSettings);
    setShowDatePicker(false);
  };

  const handleStartWorkout = () => {
    if (!todayWorkout) return;
    
    // Note: The workout screen will handle fetching and combining all exercises
    // (activation, main, abs, BFR) internally when the workout is loaded
    router.push(`/workout/${todayWorkout.workoutId}`);
  };

  const handleLearnMore = () => {
    router.push('/(tabs)/settings');
  };

  const handleFreestyleMode = () => {
    router.push('/freestyle-workout');
  };

  const styles = createStyles(colors);

  if (!userSettings.start_date) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.logoHeader}>
          <Logo size="small" />
        </View>
        <View style={styles.emptyContainer}>
          <IconSymbol
            ios_icon_name="figure.strengthtraining.traditional"
            android_material_icon_name="fitness_center"
            size={80}
            color={colors.primary}
          />
          <Text style={styles.emptyTitle}>Start 10-Week Cycle</Text>
          <Text style={styles.emptyText}>
            Ready to begin your Monster Confusion journey? Choose your start date to begin the 10-week muscle building program.
          </Text>
          <TouchableOpacity style={styles.startButton} onPress={handleStartProgram}>
            <IconSymbol
              ios_icon_name="calendar.badge.plus"
              android_material_icon_name="event"
              size={24}
              color={colors.card}
            />
            <Text style={styles.startButtonText}>Choose Start Date</Text>
          </TouchableOpacity>

          <View style={styles.orDivider}>
            <View style={styles.orLine} />
            <Text style={styles.orText}>OR</Text>
            <View style={styles.orLine} />
          </View>

          <TouchableOpacity style={styles.freestyleButton} onPress={handleFreestyleMode}>
            <IconSymbol
              ios_icon_name="bolt.fill"
              android_material_icon_name="flash_on"
              size={24}
              color={colors.accent}
            />
            <Text style={styles.freestyleButtonText}>Try Freestyle Mode</Text>
          </TouchableOpacity>
        </View>

        {showDatePicker && (
          Platform.OS === 'ios' ? (
            <Modal
              visible={showDatePicker}
              transparent
              animationType="slide"
            >
              <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>Select Start Date</Text>
                  </View>
                  <DateTimePicker
                    value={selectedDate}
                    mode="date"
                    display="spinner"
                    onChange={handleDateChange}
                    maximumDate={new Date()}
                  />
                  <View style={styles.modalButtons}>
                    <TouchableOpacity
                      style={[styles.modalButton, styles.modalButtonCancel]}
                      onPress={() => setShowDatePicker(false)}
                    >
                      <Text style={styles.modalButtonTextCancel}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.modalButton, styles.modalButtonConfirm]}
                      onPress={() => confirmStartDate(selectedDate)}
                    >
                      <Text style={styles.modalButtonTextConfirm}>Confirm</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </Modal>
          ) : (
            <DateTimePicker
              value={selectedDate}
              mode="date"
              display="default"
              onChange={handleDateChange}
              maximumDate={new Date()}
            />
          )
        )}
      </SafeAreaView>
    );
  }

  // Check if today's workout is completed (outside of the memoized calculation)
  const isCompleted = todayWorkout ? isWorkoutCompleted(todayWorkout.workoutId) : false;

  if (!todayWorkout || isCompleted) {
    // Special handling for 2-2-2 program rest days
    if (is222Program && !isCompleted) {
      const today = new Date();
      const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const currentDayOfWeek = daysOfWeek[today.getDay()];
      const nextWorkout = getNextTwoTwoTwoWorkout(currentDayOfWeek, userSettings.twoTwoTwoSettings?.preferredDays);

      return (
        <SafeAreaView style={styles.container} edges={['top']}>
          <View style={styles.logoHeader}>
            <Logo size="small" />
          </View>
          <View style={styles.emptyContainer}>
            <IconSymbol
              ios_icon_name="figure.cooldown"
              android_material_icon_name="self_improvement"
              size={80}
              color={colors.accent}
            />
            <Text style={styles.emptyTitle}>Rest Day</Text>
            <Text style={styles.emptyText}>
              Today is a rest day. Recovery is essential for muscle growth and strength gains.
            </Text>
            {nextWorkout && (
              <>
                <View style={styles.nextWorkoutCard}>
                  <Text style={styles.nextWorkoutLabel}>Next Workout</Text>
                  <Text style={styles.nextWorkoutTitle}>{nextWorkout.workout.title}</Text>
                  <Text style={styles.nextWorkoutSubtitle}>
                    {nextWorkout.workout.dayOfWeek} ({nextWorkout.daysUntil} day{nextWorkout.daysUntil > 1 ? 's' : ''})
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.startNextWorkoutButton}
                  onPress={() => router.push(`/workout/${nextWorkout.workout.workoutId}`)}
                >
                  <Text style={styles.startNextWorkoutButtonText}>Start Next 2-2-2 Workout</Text>
                  <IconSymbol
                    ios_icon_name="arrow.right.circle.fill"
                    android_material_icon_name="arrow_forward"
                    size={24}
                    color={colors.card}
                  />
                </TouchableOpacity>
              </>
            )}
          </View>
        </SafeAreaView>
      );
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startDate = new Date(userSettings.start_date);
    startDate.setHours(0, 0, 0, 0);
    const daysSinceStart = Math.floor(
      (today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
    );
    const weekNumber = Math.floor(daysSinceStart / 7) + 1;

    const isProgramCompleted = weekNumber > 10 && !is222Program;

    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.logoHeader}>
          <Logo size="small" />
        </View>
        <View style={styles.emptyContainer}>
          <IconSymbol
            ios_icon_name={isProgramCompleted ? 'trophy.fill' : 'checkmark.circle.fill'}
            android_material_icon_name={isProgramCompleted ? 'emoji_events' : 'check_circle'}
            size={80}
            color={isProgramCompleted ? colors.accent : colors.success}
          />
          <Text style={styles.emptyTitle}>
            {isProgramCompleted ? 'Program Complete!' : isCompleted ? 'Workout Complete!' : 'Rest Day'}
          </Text>
          <Text style={styles.emptyText}>
            {isProgramCompleted
              ? 'Congratulations! You&apos;ve completed the 10-week Monster Confusion program. Check your progress in the History tab.'
              : isCompleted
              ? 'Great job! You&apos;ve completed today&apos;s workout. Come back tomorrow for your next session!'
              : 'Today is a rest day. Recovery is essential for muscle growth. Come back tomorrow for your next workout!'}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // Special rendering for 2-2-2 program
  if (is222Program) {
    const today = new Date();
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const currentDayOfWeek = daysOfWeek[today.getDay()];
    const days = userSettings.twoTwoTwoSettings?.preferredDays || ['Tuesday', 'Friday'];
    
    // Determine workout type based on current day
    let workoutType: 'A' | 'B' | null = null;
    if (currentDayOfWeek === days[0]) workoutType = 'A';
    if (currentDayOfWeek === days[1]) workoutType = 'B';

    if (!workoutType) {
      return (
        <SafeAreaView style={styles.container} edges={['top']}>
          <View style={styles.logoHeader}>
            <Logo size="small" />
          </View>
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>Workout not found</Text>
          </View>
        </SafeAreaView>
      );
    }

    const workoutIndex = workoutType === 'A' ? 0 : 1;
    const todayWorkout222 = {
      workoutId: workoutType === 'A' ? '222-A' : '222-B',
      workoutType: workoutType,
      title: `2-2-2 Quick-Fit – Workout ${workoutType}`,
      tagline: '4 movement patterns · 2 sets each · High effort',
      exercises: twoTwoTwoProgram.structure[workoutIndex].exercises,
      dayOfWeek: days[workoutIndex],
    };

    // Get activation exercises for 2-2-2 program
    const activationExercisesList = hasActivationSets && todayWorkout
      ? getActivationExercises(todayWorkout.dayType, todayWorkout.weekNumber)
      : [];

    // Get abs exercises for 2-2-2 program
    let absWorkoutId = '';
    let finalDayType: 'Push' | 'Pull' | 'Legs' = todayWorkout.dayType;

    if (is222Program) {
      if (todayWorkout.workoutId === '222-A') {
        absWorkoutId = 'w1_push';
        finalDayType = 'Push';
      } else {
        absWorkoutId = 'w1_legs';
        finalDayType = 'Legs';
      }
    }

    const usedAbsLogs = absWorkoutLogs.filter(log => log.week_number === todayWorkout.weekNumber);
    const usedExerciseIds = usedAbsLogs.map(log => log.abs_exercise_id);
    const absExercisesList = absWorkoutId
      ? getAbsExercisesForWorkout(absWorkoutId, userSettings.abs_schedule_mode, usedExerciseIds)
      : [];

    // Get BFR complement exercises if applicable
    const bfrComplementExercises = bfrIntegrationPreference.mode === 'COMPLEMENT'
      ? getBFRComplementExercises(finalDayType)
      : [];

    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.logoHeader}>
          <Logo size="small" />
        </View>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {showPremiumBanner && (
            <View style={styles.premiumBannerContainer}>
              <PremiumBanner 
                message="Premium Preview Mode - You're using a custom program in demo mode"
                onLearnMore={handleLearnMore}
              />
            </View>
          )}

          <View style={styles.header}>
            <Text style={styles.headerTitle}>Today&apos;s Workout</Text>
            <View style={[styles.dayTypeBadge, { backgroundColor: colors.accent }]}>
              <Text style={styles.dayTypeText}>Workout {todayWorkout222.workoutType}</Text>
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.twoTwoTwoHeader}>
              <Text style={styles.twoTwoTwoTitle}>2-2-2 Quick-Fit Program</Text>
              <Text style={styles.twoTwoTwoSubtitle}>
                Two workouts per week. Two exercises per workout. Two intense sets each. Designed for busy people in their 40s.
              </Text>
            </View>

            <View style={styles.twoTwoTwoInfoStrip}>
              <View style={styles.twoTwoTwoInfoLeft}>
                <Text style={styles.twoTwoTwoInfoLabel}>Today</Text>
                <Text style={styles.twoTwoTwoInfoValue}>Workout {todayWorkout222.workoutType}</Text>
              </View>
              <View style={styles.twoTwoTwoInfoRight}>
                <Text style={styles.twoTwoTwoInfoLabel}>Structure</Text>
                <Text style={styles.twoTwoTwoInfoValue}>{todayWorkout222.tagline}</Text>
              </View>
            </View>

            <View style={styles.exercisesSection}>
              <Text style={styles.sectionTitle}>Exercises ({todayWorkout222.exercises.length})</Text>
              {todayWorkout222.exercises.map((exercise, index) => (
                <View key={index} style={styles.exerciseItem}>
                  <View style={styles.exerciseImageContainer}>
                    <IconSymbol
                      ios_icon_name="figure.strengthtraining.traditional"
                      android_material_icon_name="fitness_center"
                      size={32}
                      color={colors.primary}
                    />
                  </View>
                  <View style={styles.exerciseInfo}>
                    <Text style={styles.exerciseName}>{exercise.name}</Text>
                    <Text style={styles.exerciseReps}>
                      {exercise.sets} sets × {exercise.reps} reps
                    </Text>
                    {exercise.cue && (
                      <Text style={styles.exerciseCue}>{exercise.cue}</Text>
                    )}
                  </View>
                </View>
              ))}
            </View>

            {/* Muscle Activation section for 2-2-2 */}
            {activationExercisesList.length > 0 && (
              <View style={styles.activationSection}>
                <View style={styles.activationHeader}>
                  <IconSymbol
                    ios_icon_name="bolt.fill"
                    android_material_icon_name="flash_on"
                    size={20}
                    color={colors.accent}
                  />
                  <Text style={styles.activationTitle}>Muscle Activation Sets</Text>
                </View>
                <Text style={styles.activationDescription}>
                  Perform these exercises to activate antagonist muscles.
                </Text>

                {activationExercisesList.map((exercise, index) => (
                  <View key={index} style={styles.activationExerciseItem}>
                    <View style={styles.activationExerciseHeader}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.activationExerciseName}>{exercise.name}</Text>
                        <View style={styles.activationMuscleBadge}>
                          <Text style={styles.activationMuscleText}>{exercise.primary_muscle_group}</Text>
                        </View>
                      </View>
                    </View>
                    <Text style={styles.activationExerciseTarget}>
                      {exercise.default_sets} sets × {exercise.default_reps} reps
                    </Text>
                    {exercise.notes && (
                      <Text style={styles.activationExerciseNote}>{exercise.notes}</Text>
                    )}
                  </View>
                ))}
              </View>
            )}

            {/* Abs section for 2-2-2 */}
            {absExercisesList.length > 0 && (
              <View style={styles.absSection}>
                <View style={styles.absSectionHeader}>
                  <IconSymbol
                    ios_icon_name="figure.core.training"
                    android_material_icon_name="fitness_center"
                    size={20}
                    color={colors.accent}
                  />
                  <Text style={styles.absSectionTitle}>Core Finisher ({absExercisesList.length} exercises)</Text>
                </View>
                {absExercisesList.map((absExercise, index) => (
                  <View key={index} style={styles.absExerciseItem}>
                    <View style={styles.absExerciseHeader}>
                      <Text style={styles.absExerciseName}>{absExercise.name}</Text>
                      <View style={styles.absCategoryBadge}>
                        <Text style={styles.absCategoryText}>{absExercise.category}</Text>
                      </View>
                    </View>
                    <Text style={styles.absExerciseDetails}>3 sets × 10–15 reps</Text>
                    <Text style={styles.absExerciseNote}>{absExercise.execution_note}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* BFR Complement / Finisher section for 2-2-2 */}
            {bfrComplementExercises.length > 0 && (
              <View style={styles.bfrInfoSection}>
                <View style={styles.bfrInfoHeader}>
                  <IconSymbol
                    ios_icon_name="bolt.heart.fill"
                    android_material_icon_name="favorite"
                    size={20}
                    color={colors.bfrPrimary}
                  />
                  <Text style={styles.bfrInfoTitle}>BFR Finisher ({bfrComplementExercises.length} exercises)</Text>
                </View>

                {bfrComplementExercises.map((bfrExercise, index) => (
                  <View key={index} style={styles.bfrExerciseDetail}>
                    <View style={styles.bfrExerciseHeader}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.bfrExerciseName}>{bfrExercise.name}</Text>
                        <View style={styles.bfrBadge}>
                          <Text style={styles.bfrBadgeText}>BFR</Text>
                        </View>
                      </View>
                    </View>
                    <Text style={styles.bfrExerciseTarget}>
                      {bfrExercise.sets} sets × {bfrExercise.reps} | {bfrExercise.rest_seconds}s rest
                    </Text>
                    {bfrExercise.notes && (
                      <Text style={styles.bfrExerciseNote}>{bfrExercise.notes}</Text>
                    )}
                  </View>
                ))}
              </View>
            )}

            <View style={styles.twoTwoTwoNotesSection}>
              <View style={styles.twoTwoTwoNotesHeader}>
                <IconSymbol
                  ios_icon_name="lightbulb.fill"
                  android_material_icon_name="lightbulb"
                  size={20}
                  color={colors.accent}
                />
                <Text style={styles.twoTwoTwoNotesTitle}>Program Notes</Text>
              </View>
              {twoTwoTwoProgram.notes.map((note, index) => (
                <View key={index} style={styles.twoTwoTwoNoteItem}>
                  <View style={styles.twoTwoTwoNoteBullet} />
                  <Text style={styles.twoTwoTwoNoteText}>{note}</Text>
                </View>
              ))}
            </View>
            
            <TouchableOpacity style={styles.startWorkoutButton} onPress={handleStartWorkout}>
              <Text style={styles.startWorkoutButtonText}>Start Workout</Text>
              <IconSymbol
                ios_icon_name="arrow.right.circle.fill"
                android_material_icon_name="arrow_forward"
                size={24}
                color={colors.card}
              />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const weekPlan = getMonsterWeekPlan(todayWorkout.weekNumber, todayWorkout.dayType);
  
  if (!weekPlan) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.logoHeader}>
          <Logo size="small" />
        </View>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>Workout not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const trainingStyle = trainingStyles.find(s => s.id === weekPlan.style_key);
  
  const workoutExercisesList = workoutExercises
    .filter(we => we.workout_day_id === todayWorkout.workoutId)
    .sort((a, b) => a.order_index - b.order_index);

  const focusLabel = getFocusLabel(todayWorkout.dayType);

  const usedAbsLogs = absWorkoutLogs.filter(log => log.week_number === todayWorkout.weekNumber);
  const usedExerciseIds = usedAbsLogs.map(log => log.abs_exercise_id);
  const absExercisesList = getAbsExercisesForWorkout(
    todayWorkout.workoutId,
    userSettings.abs_schedule_mode,
    usedExerciseIds
  );

  // Get activation exercises if applicable
  const activationExercisesList = hasActivationSets && (todayWorkout.dayType === 'Push' || todayWorkout.dayType === 'Legs')
    ? getActivationExercises(todayWorkout.dayType, todayWorkout.weekNumber)
    : [];

  // Get BFR complement exercises if applicable
  const bfrComplementExercises = bfrIntegrationPreference.mode === 'COMPLEMENT'
    ? getBFRComplementExercises(todayWorkout.dayType)
    : [];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.logoHeader}>
        <Logo size="small" />
      </View>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {showPremiumBanner && (
          <View style={styles.premiumBannerContainer}>
            <PremiumBanner 
              message="Premium Preview Mode - You're using a custom program in demo mode"
              onLearnMore={handleLearnMore}
            />
          </View>
        )}

        <View style={styles.header}>
          <Text style={styles.headerTitle}>Today&apos;s Workout</Text>
          <View style={[styles.dayTypeBadge, { backgroundColor: getDayTypeColor(todayWorkout.dayType, colors) }]}>
            <Text style={styles.dayTypeText}>{todayWorkout.dayType}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.weekBadge}>
            <Text style={styles.weekBadgeText}>Week {todayWorkout.weekNumber}</Text>
          </View>

          <Text style={styles.focusLabel}>{focusLabel}</Text>

          <MuscleGroupImage dayType={todayWorkout.dayType} />
          
          {trainingStyle && (
            <View style={styles.styleSection}>
              <View style={styles.styleTitleRow}>
                <Text style={styles.styleTitle}>{weekPlan.style_name} Training</Text>
                <TouchableOpacity
                  style={styles.viewMethodButton}
                  onPress={() => router.push({
                    pathname: '/training-methods',
                    params: { methodId: trainingStyle.id }
                  })}
                >
                  <IconSymbol
                    ios_icon_name="info.circle"
                    android_material_icon_name="info"
                    size={16}
                    color={colors.primary}
                  />
                  <Text style={styles.viewMethodButtonText}>View Details</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.styleDescription}>{trainingStyle.description}</Text>
              <View style={styles.exerciseHintBox}>
                <IconSymbol
                  ios_icon_name="lightbulb.fill"
                  android_material_icon_name="lightbulb"
                  size={16}
                  color={colors.accent}
                />
                <Text style={styles.exerciseHintText}>{weekPlan.exercise_hint}</Text>
              </View>
            </View>
          )}

          <View style={styles.exercisesSection}>
            <Text style={styles.sectionTitle}>Main Exercises ({workoutExercisesList.length})</Text>
            {workoutExercisesList.map((workoutExercise, index) => {
              const exercise = exercises.find(e => e.id === workoutExercise.exercise_template_id);
              if (!exercise) return null;

              return (
                <View key={index} style={styles.exerciseItem}>
                  <View style={styles.exerciseImageContainer}>
                    <IconSymbol
                      ios_icon_name="figure.strengthtraining.traditional"
                      android_material_icon_name="fitness_center"
                      size={32}
                      color={colors.primary}
                    />
                  </View>
                  <View style={styles.exerciseInfo}>
                    <Text style={styles.exerciseName}>{exercise.name}</Text>
                    <Text style={styles.exerciseMuscle}>{exercise.primary_muscle_group}</Text>
                    <Text style={styles.exerciseReps}>
                      {workoutExercise.target_sets} × {workoutExercise.target_reps}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>

          {/* SUPERSET SECTION - Display if present */}
          {weekPlan.supersets && weekPlan.supersets.length > 0 && (
            <View style={styles.supersetSection}>
              <View style={styles.supersetHeader}>
                <IconSymbol
                  ios_icon_name="flame.fill"
                  android_material_icon_name="local_fire_department"
                  size={20}
                  color={colors.error}
                />
                <Text style={styles.supersetTitle}>Supersets / Finishers</Text>
              </View>
              {weekPlan.supersets.map((superset, index) => (
                <View key={index} style={styles.supersetCard}>
                  <Text style={styles.supersetCardTitle}>{superset.title}</Text>
                  <Text style={styles.supersetCardDescription}>{superset.description}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Muscle Activation section - NOW AFTER MAIN EXERCISES */}
          {activationExercisesList.length > 0 && (
            <View style={styles.activationSection}>
              <View style={styles.activationHeader}>
                <IconSymbol
                  ios_icon_name="bolt.fill"
                  android_material_icon_name="flash_on"
                  size={20}
                  color={colors.accent}
                />
                <Text style={styles.activationTitle}>Muscle Activation Sets</Text>
              </View>
              <Text style={styles.activationDescription}>
                Perform these exercises to warm up and activate the target muscles before your main workout.
              </Text>

              {activationExercisesList.map((exercise, index) => (
                <View key={index} style={styles.activationExerciseItem}>
                  <View style={styles.activationExerciseHeader}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.activationExerciseName}>{exercise.name}</Text>
                      <View style={styles.activationMuscleBadge}>
                        <Text style={styles.activationMuscleText}>{exercise.primary_muscle_group}</Text>
                      </View>
                    </View>
                  </View>
                  <Text style={styles.activationExerciseTarget}>
                    {exercise.default_sets} sets × {exercise.default_reps} reps
                  </Text>
                  {exercise.notes && (
                    <Text style={styles.activationExerciseNote}>{exercise.notes}</Text>
                  )}
                </View>
              ))}
            </View>
          )}

          {absExercisesList.length > 0 && (
            <View style={styles.absSection}>
              <View style={styles.absSectionHeader}>
                <IconSymbol
                  ios_icon_name="figure.core.training"
                  android_material_icon_name="fitness_center"
                  size={20}
                  color={colors.accent}
                />
                <Text style={styles.absSectionTitle}>Core Finisher ({absExercisesList.length} exercises)</Text>
              </View>
              {absExercisesList.map((absExercise, index) => (
                <View key={index} style={styles.absExerciseItem}>
                  <View style={styles.absExerciseHeader}>
                    <Text style={styles.absExerciseName}>{absExercise.name}</Text>
                    <View style={styles.absCategoryBadge}>
                      <Text style={styles.absCategoryText}>{absExercise.category}</Text>
                    </View>
                  </View>
                  <Text style={styles.absExerciseDetails}>3 sets × 10–15 reps</Text>
                  <Text style={styles.absExerciseNote}>{absExercise.execution_note}</Text>
                </View>
              ))}
            </View>
          )}

          {/* BFR Complement / Finisher section */}
          {bfrComplementExercises.length > 0 && (
            <View style={styles.bfrInfoSection}>
              <View style={styles.bfrInfoHeader}>
                <IconSymbol
                  ios_icon_name="bolt.heart.fill"
                  android_material_icon_name="favorite"
                  size={20}
                  color={colors.bfrPrimary}
                />
                <Text style={styles.bfrInfoTitle}>BFR Finisher ({bfrComplementExercises.length} exercises)</Text>
              </View>

              {bfrComplementExercises.map((bfrExercise, index) => (
                <View key={index} style={styles.bfrExerciseDetail}>
                  <View style={styles.bfrExerciseHeader}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.bfrExerciseName}>{bfrExercise.name}</Text>
                      <View style={styles.bfrBadge}>
                        <Text style={styles.bfrBadgeText}>BFR</Text>
                      </View>
                    </View>
                  </View>
                  <Text style={styles.bfrExerciseTarget}>
                    {bfrExercise.sets} sets × {bfrExercise.reps} | {bfrExercise.rest_seconds}s rest
                  </Text>
                  {bfrExercise.notes && (
                    <Text style={styles.bfrExerciseNote}>{bfrExercise.notes}</Text>
                  )}
                </View>
              ))}
            </View>
          )}
          
          <TouchableOpacity style={styles.startWorkoutButton} onPress={handleStartWorkout}>
            <Text style={styles.startWorkoutButtonText}>Start Workout</Text>
            <IconSymbol
              ios_icon_name="arrow.right.circle.fill"
              android_material_icon_name="arrow_forward"
              size={24}
              color={colors.card}
            />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function getDayTypeColor(dayType: string, colors: any): string {
  switch (dayType) {
    case 'Push':
      return colors.primary;
    case 'Pull':
      return colors.secondary;
    case 'Legs':
      return colors.accent;
    default:
      return colors.textSecondary;
  }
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

function createStyles(colors: any) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      paddingTop: Platform.OS === 'android' ? 48 : 0,
    },
    logoHeader: {
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      padding: 16,
      paddingBottom: 100,
    },
    premiumBannerContainer: {
      marginBottom: 16,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 32,
    },
    emptyTitle: {
      fontSize: 24,
      fontWeight: '700',
      color: colors.text,
      marginTop: 24,
      marginBottom: 12,
      textAlign: 'center',
    },
    emptyText: {
      fontSize: 16,
      color: colors.textSecondary,
      textAlign: 'center',
      marginBottom: 32,
      lineHeight: 24,
    },
    startButton: {
      backgroundColor: colors.primary,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 32,
      paddingVertical: 16,
      borderRadius: 12,
      gap: 8,
      boxShadow: '0px 4px 8px rgba(41, 98, 255, 0.3)',
      elevation: 4,
    },
    startButtonText: {
      color: colors.card,
      fontSize: 18,
      fontWeight: '700',
    },
    orDivider: {
      flexDirection: 'row',
      alignItems: 'center',
      marginVertical: 20,
      width: '100%',
    },
    orLine: {
      flex: 1,
      height: 1,
      backgroundColor: colors.border,
    },
    orText: {
      marginHorizontal: 16,
      fontSize: 14,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    freestyleButton: {
      backgroundColor: colors.accent + '20',
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 32,
      paddingVertical: 16,
      borderRadius: 12,
      gap: 8,
      borderWidth: 2,
      borderColor: colors.accent,
    },
    freestyleButtonText: {
      color: colors.accent,
      fontSize: 18,
      fontWeight: '700',
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    headerTitle: {
      fontSize: 28,
      fontWeight: '800',
      color: colors.text,
    },
    dayTypeBadge: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
    },
    dayTypeText: {
      color: colors.card,
      fontSize: 14,
      fontWeight: '700',
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 20,
      boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
      elevation: 3,
    },
    weekBadge: {
      alignSelf: 'flex-start',
      backgroundColor: colors.highlight,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 12,
      marginBottom: 12,
    },
    weekBadgeText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.primary,
    },
    focusLabel: {
      fontSize: 20,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 16,
    },
    styleSection: {
      marginBottom: 24,
    },
    styleTitleRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    styleTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.primary,
      flex: 1,
    },
    viewMethodButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.primary + '15',
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 8,
    },
    viewMethodButtonText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.primary,
    },
    styleDescription: {
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
      marginBottom: 12,
    },
    exerciseHintBox: {
      flexDirection: 'row',
      backgroundColor: colors.accent + '15',
      padding: 12,
      borderRadius: 10,
      gap: 10,
      alignItems: 'flex-start',
      borderLeftWidth: 3,
      borderLeftColor: colors.accent,
    },
    exerciseHintText: {
      flex: 1,
      fontSize: 13,
      color: colors.text,
      lineHeight: 18,
      fontStyle: 'italic',
    },
    exercisesSection: {
      marginBottom: 24,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 12,
    },
    exerciseItem: {
      flexDirection: 'row',
      marginBottom: 12,
      backgroundColor: colors.background,
      borderRadius: 8,
      padding: 12,
    },
    exerciseImageContainer: {
      width: 60,
      height: 60,
      borderRadius: 8,
      backgroundColor: colors.highlight,
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'hidden',
    },
    exerciseInfo: {
      flex: 1,
      marginLeft: 12,
      justifyContent: 'center',
    },
    exerciseName: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 2,
    },
    exerciseMuscle: {
      fontSize: 12,
      color: colors.textSecondary,
      marginBottom: 2,
    },
    exerciseReps: {
      fontSize: 12,
      color: colors.primary,
      fontWeight: '600',
    },

    // SUPERSET SECTION
    supersetSection: {
      backgroundColor: colors.error + '10',
      borderRadius: 12,
      padding: 16,
      marginBottom: 24,
      borderLeftWidth: 3,
      borderLeftColor: colors.error,
    },
    supersetHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 12,
    },
    supersetTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.error,
    },
    supersetCard: {
      backgroundColor: colors.card,
      borderRadius: 8,
      padding: 14,
      marginBottom: 10,
    },
    supersetCardTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 8,
    },
    supersetCardDescription: {
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 19,
    },

    // ABS / CORE
    absSection: {
      backgroundColor: colors.accent + '10',
      borderRadius: 12,
      padding: 16,
      marginBottom: 24,
      borderLeftWidth: 3,
      borderLeftColor: colors.accent,
    },
    absSectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 16,
    },
    absSectionTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.accent,
    },
    absExerciseItem: {
      backgroundColor: colors.card,
      borderRadius: 8,
      padding: 12,
      marginBottom: 10,
    },
    absExerciseHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 6,
    },
    absExerciseName: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.text,
      flex: 1,
    },
    absCategoryBadge: {
      backgroundColor: colors.accent + '20',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
      marginLeft: 8,
    },
    absCategoryText: {
      fontSize: 10,
      fontWeight: '600',
      color: colors.accent,
    },
    absExerciseDetails: {
      fontSize: 12,
      color: colors.textSecondary,
      marginBottom: 4,
    },
    absExerciseNote: {
      fontSize: 11,
      color: colors.textSecondary,
      fontStyle: 'italic',
      lineHeight: 16,
    },

    // ACTIVATION
    activationSection: {
      backgroundColor: colors.accent + '10',
      borderRadius: 12,
      padding: 16,
      marginBottom: 20,
      borderLeftWidth: 3,
      borderLeftColor: colors.accent,
    },
    activationHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 8,
    },
    activationTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.accent,
    },
    activationDescription: {
      fontSize: 13,
      color: colors.textSecondary,
      marginBottom: 12,
      fontStyle: 'italic',
    },
    activationExerciseItem: {
      backgroundColor: colors.card,
      borderRadius: 8,
      padding: 12,
      marginBottom: 10,
    },
    activationExerciseHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 6,
    },
    activationExerciseName: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.text,
      flex: 1,
    },
    activationMuscleBadge: {
      backgroundColor: colors.accent + '20',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
      marginLeft: 8,
    },
    activationMuscleText: {
      fontSize: 10,
      fontWeight: '600',
      color: colors.accent,
    },
    activationExerciseTarget: {
      fontSize: 13,
      color: colors.textSecondary,
      marginBottom: 6,
    },
    activationExerciseNote: {
      fontSize: 12,
      color: colors.textSecondary,
      fontStyle: 'italic',
    },

    // BFR FINISHER
    bfrInfoSection: {
      backgroundColor: colors.bfrPrimary + '10',
      borderRadius: 12,
      padding: 16,
      marginBottom: 20,
      borderLeftWidth: 3,
      borderLeftColor: colors.bfrPrimary,
    },
    bfrInfoHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 12,
    },
    bfrInfoTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.bfrPrimary,
    },
    bfrExerciseDetail: {
      backgroundColor: colors.card,
      borderRadius: 8,
      padding: 12,
      marginBottom: 10,
    },
    bfrExerciseHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 6,
    },
    bfrExerciseName: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.text,
      flex: 1,
    },
    bfrBadge: {
      backgroundColor: colors.bfrPrimary + '20',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
      marginLeft: 8,
    },
    bfrBadgeText: {
      fontSize: 10,
      fontWeight: '600',
      color: colors.bfrPrimary,
    },
    bfrExerciseTarget: {
      fontSize: 13,
      color: colors.textSecondary,
      marginBottom: 6,
    },
    bfrExerciseNote: {
      fontSize: 12,
      color: colors.textSecondary,
      fontStyle: 'italic',
    },

    // START BUTTON + MODAL
    startWorkoutButton: {
      backgroundColor: colors.primary,
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 16,
      borderRadius: 12,
      gap: 8,
      boxShadow: '0px 4px 8px rgba(41, 98, 255, 0.3)',
      elevation: 4,
    },
    startWorkoutButtonText: {
      color: colors.card,
      fontSize: 18,
      fontWeight: '700',
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      backgroundColor: colors.card,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    },
    modalHeader: {
      padding: 20,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
      textAlign: 'center',
    },
    modalButtons: {
      flexDirection: 'row',
      padding: 20,
      gap: 12,
    },
    modalButton: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
    },
    modalButtonCancel: {
      backgroundColor: colors.background,
    },
    modalButtonConfirm: {
      backgroundColor: colors.primary,
    },
    modalButtonTextCancel: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
    },
    modalButtonTextConfirm: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.card,
    },

    // 2-2-2 Program Specific Styles
    twoTwoTwoHeader: {
      backgroundColor: colors.accent + '10',
      padding: 20,
      borderRadius: 12,
      marginBottom: 16,
      borderLeftWidth: 4,
      borderLeftColor: colors.accent,
    },
    twoTwoTwoTitle: {
      fontSize: 22,
      fontWeight: '800',
      color: colors.text,
      marginBottom: 8,
    },
    twoTwoTwoSubtitle: {
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
    },
    twoTwoTwoInfoStrip: {
      flexDirection: 'row',
      backgroundColor: colors.background,
      borderRadius: 12,
      padding: 16,
      marginBottom: 20,
      gap: 16,
    },
    twoTwoTwoInfoLeft: {
      flex: 1,
      borderRightWidth: 1,
      borderRightColor: colors.border,
      paddingRight: 16,
    },
    twoTwoTwoInfoRight: {
      flex: 1,
      paddingLeft: 16,
    },
    twoTwoTwoInfoLabel: {
      fontSize: 11,
      fontWeight: '700',
      color: colors.textSecondary,
      textTransform: 'uppercase',
      marginBottom: 4,
    },
    twoTwoTwoInfoValue: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.text,
    },
    exerciseCue: {
      fontSize: 11,
      color: colors.accent,
      fontWeight: '600',
      marginTop: 2,
    },
    twoTwoTwoNotesSection: {
      backgroundColor: colors.primary + '10',
      padding: 16,
      borderRadius: 12,
      marginBottom: 20,
      borderLeftWidth: 3,
      borderLeftColor: colors.primary,
    },
    twoTwoTwoNotesHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 12,
    },
    twoTwoTwoNotesTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.primary,
    },
    twoTwoTwoNoteItem: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 8,
      paddingLeft: 4,
    },
    twoTwoTwoNoteBullet: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.primary,
      marginTop: 6,
      marginRight: 10,
    },
    twoTwoTwoNoteText: {
      flex: 1,
      fontSize: 14,
      color: colors.text,
      lineHeight: 20,
    },
    nextWorkoutCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 20,
      marginTop: 24,
      marginBottom: 16,
      boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)',
      elevation: 4,
      borderLeftWidth: 4,
      borderLeftColor: colors.accent,
    },
    nextWorkoutLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.textSecondary,
      textTransform: 'uppercase',
      marginBottom: 8,
    },
    nextWorkoutTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 4,
    },
    nextWorkoutSubtitle: {
      fontSize: 14,
      color: colors.textSecondary,
    },
    startNextWorkoutButton: {
      backgroundColor: colors.accent,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 32,
      paddingVertical: 16,
      borderRadius: 12,
      gap: 8,
      boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.2)',
      elevation: 4,
    },
    startNextWorkoutButtonText: {
      color: colors.card,
      fontSize: 18,
      fontWeight: '700',
    },
  });
}
