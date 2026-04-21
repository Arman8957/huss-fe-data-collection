
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeColors } from '@/styles/commonStyles';
import { trainingStyles } from '@/data/trainingStyles';
import { getMonsterWeekPlan } from '@/data/monsterWeekPlan';
import { workoutExercises } from '@/data/workoutExercises';
import { exercises } from '@/data/exercises';
import { useWorkoutStorage } from '@/hooks/useWorkoutStorage';
import { useBFRStorage } from '@/hooks/useBFRStorage';
import { IconSymbol } from '@/components/IconSymbol';
import { useRouter } from 'expo-router';
import { getAbsExercisesForWorkout } from '@/utils/absHelpers';
import { getBFRComplementExercises } from '@/utils/bfrHelpers';
import { getActivationExercises } from '@/data/activationExercises';
import { getTrainingProgramById } from '@/data/trainingPrograms';
import { PremiumModal } from '@/components/PremiumModal';
import { getProgramSchedule } from '@/data/programScheduleHelpers';

export default function PlannerScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { isWorkoutCompleted, userSettings, getSetLogsForExercise, absWorkoutLogs, updateHideRestDays, isPremiumUser, getUserProgram } = useWorkoutStorage();
  const { bfrIntegrationPreference } = useBFRStorage();
  const [workoutDates, setWorkoutDates] = useState<{ [key: string]: Date }>({});
  const [showScheduleWarning, setShowScheduleWarning] = useState(false);
  const [missedDays, setMissedDays] = useState(0);
  const [showRestDays, setShowRestDays] = useState(!userSettings.hide_rest_days);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [selectedWorkout, setSelectedWorkout] = useState<{
    weekNumber: number;
    dayType: 'Push' | 'Pull' | 'Legs';
    isCompleted: boolean;
  } | null>(null);

  // Get schedule from selected program using getProgramSchedule
  const schedule = getProgramSchedule(
    userSettings.selectedProgram || 'monster_10_classic',
    userSettings
  );
  const weeks = schedule?.weeks ?? [];

  // Get selected program info
  const selectedProgram = getTrainingProgramById(userSettings.selectedProgram || 'monster_10_classic');
  const programWeeks = selectedProgram?.duration_weeks || 10;
  const hasActivation = selectedProgram?.id === 'beast_8'; // Beast program has activation
  const hasAlternating = selectedProgram?.id === 'monster_10_modern' || selectedProgram?.id === 'beast_8';

  useEffect(() => {
    if (userSettings.start_date) {
      calculateWorkoutDates();
    }
  }, [userSettings.start_date, userSettings.selectedProgram]);

  // Sync showRestDays with userSettings
  useEffect(() => {
    setShowRestDays(!userSettings.hide_rest_days);
  }, [userSettings.hide_rest_days]);

  const calculateWorkoutDates = () => {
    const startDate = new Date(userSettings.start_date);
    const dates: { [key: string]: Date } = {};
    
    // Use the schedule from getProgramSchedule
    if (!schedule) {
      console.log('No schedule available');
      return;
    }

    // Calculate dates based on the schedule structure
    schedule.weeks.forEach((week) => {
      const weekStartDay = (week.weekNumber - 1) * 7;
      
      week.days.forEach((day, index) => {
        // Map dayIndex to actual day offsets
        // For 3-day programs: days 1, 3, 5 (offsets 0, 2, 4)
        // For 4-day programs: days 1, 2, 4, 5 or similar patterns
        let dayOffset: number;
        
        if (week.days.length === 3) {
          // 3-day program: Mon, Wed, Fri pattern
          dayOffset = index * 2; // 0, 2, 4
        } else if (week.days.length === 4) {
          // 4-day program: Mon, Tue, Thu, Fri pattern
          const offsets = [0, 1, 3, 4];
          dayOffset = offsets[index] || index;
        } else {
          dayOffset = index;
        }
        
        const workoutDate = new Date(startDate);
        workoutDate.setDate(startDate.getDate() + weekStartDay + dayOffset);
        dates[day.id] = workoutDate;
      });

      // Add rest days
      if (week.days.length === 3) {
        // 3-day program: rest on days 2, 4, 6, 7
        const restDayOffsets = [1, 3, 5, 6];
        restDayOffsets.forEach((offset) => {
          const restDate = new Date(startDate);
          restDate.setDate(startDate.getDate() + weekStartDay + offset);
          const restDayNumber = offset === 1 ? 2 : offset === 3 ? 4 : offset === 5 ? 6 : 7;
          dates[`w${week.weekNumber}_rest${restDayNumber}`] = restDate;
        });
      } else if (week.days.length === 4) {
        // 4-day program: rest on days 3, 6, 7
        const restDayOffsets = [2, 5, 6];
        restDayOffsets.forEach((offset) => {
          const restDate = new Date(startDate);
          restDate.setDate(startDate.getDate() + weekStartDay + offset);
          const restDayNumber = offset === 2 ? 3 : offset === 5 ? 6 : 7;
          dates[`w${week.weekNumber}_rest${restDayNumber}`] = restDate;
        });
      }
    });
    
    setWorkoutDates(dates);
    checkScheduleAdherence(dates);
  };

  const checkScheduleAdherence = (dates: { [key: string]: Date }) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let missed = 0;
    
    Object.entries(dates).forEach(([workoutId, scheduledDate]) => {
      if (workoutId.includes('rest')) return;
      
      const scheduled = new Date(scheduledDate);
      scheduled.setHours(0, 0, 0, 0);
      
      if (scheduled < today && !isWorkoutCompleted(workoutId)) {
        missed++;
      }
    });
    
    setMissedDays(missed);
    
    if (missed > 0) {
      setShowScheduleWarning(true);
    }
  };

  const handleWorkoutPress = (weekNumber: number, dayType: 'Push' | 'Pull' | 'Legs', isCompleted: boolean) => {
    // Check if this is a custom program and user is not premium
    const currentProgram = getUserProgram(userSettings.selectedProgram || '');
    if (currentProgram && currentProgram.isCustom && !isPremiumUser) {
      setShowPremiumModal(true);
      return;
    }

    setSelectedWorkout({ weekNumber, dayType, isCompleted });
  };

  const handleLearnMore = () => {
    setShowPremiumModal(false);
    router.push('/(tabs)/settings');
  };

  const handleContinueWithWarning = () => {
    setShowScheduleWarning(false);
    Alert.alert(
      'Schedule Adjusted',
      'Your remaining workouts have been rescheduled based on today&apos;s date. Stay consistent for best results!',
      [{ text: 'OK' }]
    );
  };

  const handleToggleRestDays = async () => {
    const newValue = !showRestDays;
    setShowRestDays(newValue);
    await updateHideRestDays(!newValue);
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const getDayOfWeek = (date: Date): string => {
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  };

  const getTrainingStyleForDay = (weekNumber: number, dayLabel: string): { styleName: string; exerciseHint: string } => {
    // Try to get from monsterWeekPlan for backward compatibility
    const weekPlan = getMonsterWeekPlan(weekNumber, dayLabel as 'Push' | 'Pull' | 'Legs');
    if (weekPlan) {
      return {
        styleName: weekPlan.style_name,
        exerciseHint: weekPlan.exercise_hint,
      };
    }
    
    // Default fallback
    return {
      styleName: '5x5',
      exerciseHint: 'Focus on compound movements',
    };
  };

  const styles = createStyles(colors);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Planner</Text>
          <Text style={styles.headerSubtitle}>
            {selectedProgram?.name || 'Training Schedule'}
          </Text>
        </View>
        <View style={styles.headerButtons}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => router.push('/program-calendar')}
          >
            <IconSymbol
              ios_icon_name="calendar"
              android_material_icon_name="calendar_today"
              size={20}
              color={colors.primary}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => router.push('/program-search')}
          >
            <IconSymbol
              ios_icon_name="magnifyingglass"
              android_material_icon_name="search"
              size={20}
              color={colors.primary}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.toggleButton}
            onPress={handleToggleRestDays}
          >
            <IconSymbol
              ios_icon_name={showRestDays ? 'eye.fill' : 'eye.slash.fill'}
              android_material_icon_name={showRestDays ? 'visibility' : 'visibility_off'}
              size={20}
              color={colors.primary}
            />
            <Text style={styles.toggleButtonText}>
              {showRestDays ? 'Hide' : 'Show'} Rest Days
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {weeks.map((week) => {
          return (
            <View key={week.weekNumber} style={styles.weekCard}>
              <View style={styles.weekHeader}>
                <View style={styles.weekHeaderLeft}>
                  <Text style={styles.weekTitle}>Week {week.weekNumber}</Text>
                  <Text style={styles.weekSubtitle}>
                    {week.days.length === 3 
                      ? 'Push / Pull / Legs Split'
                      : week.weekNumber % 2 === 1 
                        ? 'Push-Pull-Push-Legs' 
                        : 'Pull-Push-Pull-Legs'}
                  </Text>
                </View>
                <View style={styles.weekBadge}>
                  <Text style={styles.weekBadgeText}>7 days</Text>
                </View>
              </View>

              {week.days.map((day, dayIndex) => {
                const isCompleted = isWorkoutCompleted(day.id);
                const workoutDate = workoutDates[day.id];
                const trainingInfo = getTrainingStyleForDay(week.weekNumber, day.label);
                
                // Determine actual day number for display
                let dayNumber: number;
                if (week.days.length === 3) {
                  dayNumber = dayIndex === 0 ? 1 : dayIndex === 1 ? 3 : 5;
                } else if (week.days.length === 4) {
                  dayNumber = dayIndex === 0 ? 1 : dayIndex === 1 ? 2 : dayIndex === 2 ? 4 : 5;
                } else {
                  dayNumber = dayIndex + 1;
                }

                return (
                  <React.Fragment key={day.id}>
                    <TouchableOpacity
                      style={[
                        styles.workoutItem,
                        isCompleted && styles.workoutItemCompleted,
                      ]}
                      onPress={() => handleWorkoutPress(week.weekNumber, day.label as 'Push' | 'Pull' | 'Legs', isCompleted)}
                    >
                      <View
                        style={[
                          styles.dayTypeIndicator,
                          { backgroundColor: getDayTypeColor(day.label, colors) },
                        ]}
                      />
                      <View style={styles.workoutInfo}>
                        <View style={styles.workoutHeader}>
                          <Text style={styles.workoutDayNumber}>Day {dayNumber}</Text>
                          <Text style={styles.workoutDayType}>{day.label}</Text>
                          <View style={styles.styleBadge}>
                            <Text style={styles.styleBadgeText}>{trainingInfo.styleName}</Text>
                          </View>
                        </View>
                        {workoutDate && (
                          <Text style={styles.workoutDate}>
                            {getDayOfWeek(workoutDate)}, {formatDate(workoutDate)}
                          </Text>
                        )}
                        <Text style={styles.workoutFocus}>
                          {getFocusLabel(day.label as 'Push' | 'Pull' | 'Legs')}
                        </Text>
                        {hasActivation && (day.label === 'Push' || day.label === 'Legs') && (
                          <View style={styles.activationBadge}>
                            <IconSymbol
                              ios_icon_name="bolt.fill"
                              android_material_icon_name="flash_on"
                              size={12}
                              color={colors.activationColor}
                            />
                            <Text style={styles.activationBadgeText}>
                              {day.label === 'Push' ? 'Back + Biceps Activation' : 
                               day.label === 'Legs' ? 'Chest + Shoulders + Triceps Activation' : ''}
                            </Text>
                          </View>
                        )}
                      </View>
                      {isCompleted ? (
                        <IconSymbol
                          ios_icon_name="checkmark.circle.fill"
                          android_material_icon_name="check_circle"
                          size={24}
                          color={colors.success}
                        />
                      ) : (
                        <IconSymbol
                          ios_icon_name="circle"
                          android_material_icon_name="radio_button_unchecked"
                          size={24}
                          color={colors.textSecondary}
                        />
                      )}
                    </TouchableOpacity>

                    {/* Rest Days */}
                    {showRestDays && (
                      <>
                        {week.days.length === 3 ? (
                          // 3-day program rest days
                          <>
                            {(dayIndex === 0 || dayIndex === 1) && (
                              <View style={styles.restDayContainer}>
                                <View style={styles.restDayIndicator} />
                                <View style={styles.restDayContent}>
                                  <Text style={styles.restDayLabel}>
                                    Rest Day {dayIndex === 0 ? '2' : '4'}
                                  </Text>
                                  {workoutDates[`w${week.weekNumber}_rest${dayIndex === 0 ? 2 : 4}`] && (
                                    <Text style={styles.restDayDate}>
                                      {getDayOfWeek(workoutDates[`w${week.weekNumber}_rest${dayIndex === 0 ? 2 : 4}`])}, {formatDate(workoutDates[`w${week.weekNumber}_rest${dayIndex === 0 ? 2 : 4}`])}
                                    </Text>
                                  )}
                                  <Text style={styles.restDayDescription}>Recovery and adaptation</Text>
                                </View>
                                <IconSymbol
                                  ios_icon_name="bed.double.fill"
                                  android_material_icon_name="hotel"
                                  size={20}
                                  color={colors.textSecondary}
                                />
                              </View>
                            )}
                            {dayIndex === 2 && (
                              <>
                                <View style={styles.restDayContainer}>
                                  <View style={styles.restDayIndicator} />
                                  <View style={styles.restDayContent}>
                                    <Text style={styles.restDayLabel}>Rest Day 6</Text>
                                    {workoutDates[`w${week.weekNumber}_rest6`] && (
                                      <Text style={styles.restDayDate}>
                                        {getDayOfWeek(workoutDates[`w${week.weekNumber}_rest6`])}, {formatDate(workoutDates[`w${week.weekNumber}_rest6`])}
                                      </Text>
                                    )}
                                    <Text style={styles.restDayDescription}>Recovery and adaptation</Text>
                                  </View>
                                  <IconSymbol
                                    ios_icon_name="bed.double.fill"
                                    android_material_icon_name="hotel"
                                    size={20}
                                    color={colors.textSecondary}
                                  />
                                </View>
                                <View style={styles.restDayContainer}>
                                  <View style={styles.restDayIndicator} />
                                  <View style={styles.restDayContent}>
                                    <Text style={styles.restDayLabel}>Rest Day 7</Text>
                                    {workoutDates[`w${week.weekNumber}_rest7`] && (
                                      <Text style={styles.restDayDate}>
                                        {getDayOfWeek(workoutDates[`w${week.weekNumber}_rest7`])}, {formatDate(workoutDates[`w${week.weekNumber}_rest7`])}
                                      </Text>
                                    )}
                                    <Text style={styles.restDayDescription}>Recovery and adaptation</Text>
                                  </View>
                                  <IconSymbol
                                    ios_icon_name="bed.double.fill"
                                    android_material_icon_name="hotel"
                                    size={20}
                                    color={colors.textSecondary}
                                  />
                                </View>
                              </>
                            )}
                          </>
                        ) : (
                          // 4-day program rest days
                          <>
                            {dayIndex === 1 && (
                              <View style={styles.restDayContainer}>
                                <View style={styles.restDayIndicator} />
                                <View style={styles.restDayContent}>
                                  <Text style={styles.restDayLabel}>Rest Day 3</Text>
                                  {workoutDates[`w${week.weekNumber}_rest3`] && (
                                    <Text style={styles.restDayDate}>
                                      {getDayOfWeek(workoutDates[`w${week.weekNumber}_rest3`])}, {formatDate(workoutDates[`w${week.weekNumber}_rest3`])}
                                    </Text>
                                  )}
                                  <Text style={styles.restDayDescription}>Recovery and adaptation</Text>
                                </View>
                                <IconSymbol
                                  ios_icon_name="bed.double.fill"
                                  android_material_icon_name="hotel"
                                  size={20}
                                  color={colors.textSecondary}
                                />
                              </View>
                            )}
                            {dayIndex === 3 && (
                              <>
                                <View style={styles.restDayContainer}>
                                  <View style={styles.restDayIndicator} />
                                  <View style={styles.restDayContent}>
                                    <Text style={styles.restDayLabel}>Rest Day 6</Text>
                                    {workoutDates[`w${week.weekNumber}_rest6`] && (
                                      <Text style={styles.restDayDate}>
                                        {getDayOfWeek(workoutDates[`w${week.weekNumber}_rest6`])}, {formatDate(workoutDates[`w${week.weekNumber}_rest6`])}
                                      </Text>
                                    )}
                                    <Text style={styles.restDayDescription}>Recovery and adaptation</Text>
                                  </View>
                                  <IconSymbol
                                    ios_icon_name="bed.double.fill"
                                    android_material_icon_name="hotel"
                                    size={20}
                                    color={colors.textSecondary}
                                  />
                                </View>
                                <View style={styles.restDayContainer}>
                                  <View style={styles.restDayIndicator} />
                                  <View style={styles.restDayContent}>
                                    <Text style={styles.restDayLabel}>Rest Day 7</Text>
                                    {workoutDates[`w${week.weekNumber}_rest7`] && (
                                      <Text style={styles.restDayDate}>
                                        {getDayOfWeek(workoutDates[`w${week.weekNumber}_rest7`])}, {formatDate(workoutDates[`w${week.weekNumber}_rest7`])}
                                      </Text>
                                    )}
                                    <Text style={styles.restDayDescription}>Recovery and adaptation</Text>
                                  </View>
                                  <IconSymbol
                                    ios_icon_name="bed.double.fill"
                                    android_material_icon_name="hotel"
                                    size={20}
                                    color={colors.textSecondary}
                                  />
                                </View>
                              </>
                            )}
                          </>
                        )}
                      </>
                    )}
                  </React.Fragment>
                );
              })}
            </View>
          );
        })}
      </ScrollView>

      {/* Workout Details Modal */}
      <Modal
        visible={selectedWorkout !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedWorkout(null)}
      >
        {selectedWorkout && (
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalTitle}>
                    Week {selectedWorkout.weekNumber} - {selectedWorkout.dayType}
                  </Text>
                  <Text style={styles.modalSubtitle}>
                    {getFocusLabel(selectedWorkout.dayType)}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.modalCloseButton}
                  onPress={() => setSelectedWorkout(null)}
                >
                  <IconSymbol
                    ios_icon_name="xmark.circle.fill"
                    android_material_icon_name="cancel"
                    size={28}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
                {/* Training Style Info */}
                {(() => {
                  const weekPlan = getMonsterWeekPlan(selectedWorkout.weekNumber, selectedWorkout.dayType);
                  const trainingStyle = weekPlan ? trainingStyles.find(s => s.id === weekPlan.style_key) : null;
                  
                  return weekPlan && trainingStyle ? (
                    <View style={styles.styleInfoSection}>
                      <View style={styles.styleInfoHeader}>
                        <Text style={styles.styleInfoTitle}>{weekPlan.style_name} Training</Text>
                        <TouchableOpacity
                          style={styles.viewMethodButtonSmall}
                          onPress={() => {
                            setSelectedWorkout(null);
                            router.push({
                              pathname: '/training-methods',
                              params: { methodId: trainingStyle.id }
                            });
                          }}
                        >
                          <IconSymbol
                            ios_icon_name="info.circle"
                            android_material_icon_name="info"
                            size={14}
                            color={colors.primary}
                          />
                          <Text style={styles.viewMethodButtonSmallText}>Details</Text>
                        </TouchableOpacity>
                      </View>
                      <Text style={styles.styleInfoDescription}>{trainingStyle.description}</Text>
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
                  ) : null;
                })()}

                {/* Exercise List */}
                <View style={styles.exerciseListSection}>
                  <Text style={styles.sectionTitle}>Main Exercises</Text>
                  {(() => {
                    // Find the workout day ID from the schedule
                    const weekData = weeks.find(w => w.weekNumber === selectedWorkout.weekNumber);
                    const dayData = weekData?.days.find(d => d.label === selectedWorkout.dayType);
                    const workoutId = dayData?.id || `w${selectedWorkout.weekNumber}_${selectedWorkout.dayType.toLowerCase()}`;
                    
                    const workoutExercisesList = workoutExercises
                      .filter(we => we.workout_day_id === workoutId)
                      .sort((a, b) => a.order_index - b.order_index);

                    return workoutExercisesList.map((workoutExercise, index) => {
                      const exercise = exercises.find(e => e.id === workoutExercise.exercise_template_id);
                      if (!exercise) return null;

                      return (
                        <View key={index} style={styles.exerciseDetailItem}>
                          <View style={styles.exerciseDetailHeader}>
                            <View style={styles.exerciseIconContainer}>
                              <IconSymbol
                                ios_icon_name="figure.strengthtraining.traditional"
                                android_material_icon_name="fitness_center"
                                size={24}
                                color={colors.primary}
                              />
                            </View>
                            <View style={styles.exerciseDetailInfo}>
                              <Text style={styles.exerciseDetailName}>{exercise.name}</Text>
                              <Text style={styles.exerciseDetailMuscle}>{exercise.primary_muscle_group}</Text>
                            </View>
                          </View>
                          <View style={styles.exerciseDetailTarget}>
                            <Text style={styles.exerciseDetailTargetLabel}>Target:</Text>
                            <Text style={styles.exerciseDetailTargetValue}>
                              {workoutExercise.target_sets} × {workoutExercise.target_reps}
                            </Text>
                          </View>
                          {workoutExercise.target_notes && (
                            <Text style={styles.exerciseDetailNotes}>{workoutExercise.target_notes}</Text>
                          )}
                        </View>
                      );
                    });
                  })()}
                </View>

                {/* Activation Exercises - MOVED BELOW MAIN EXERCISES */}
                {hasActivation && (selectedWorkout.dayType === 'Push' || selectedWorkout.dayType === 'Legs') && (
                  <View style={styles.activationSection}>
                    <View style={styles.activationHeader}>
                      <IconSymbol
                        ios_icon_name="bolt.fill"
                        android_material_icon_name="flash_on"
                        size={20}
                        color={colors.activationColor}
                      />
                      <Text style={styles.activationTitle}>Muscle Activation Sets</Text>
                    </View>
                    <Text style={styles.activationDescription}>
                      Perform these exercises BEFORE your main workout to activate antagonist muscles.
                    </Text>
                    {getActivationExercises(selectedWorkout.dayType, selectedWorkout.weekNumber).map((exercise, index) => (
                      <View key={index} style={styles.activationExerciseItem}>
                        <View style={styles.activationExerciseHeader}>
                          <Text style={styles.activationExerciseName}>{exercise.name}</Text>
                          <View style={styles.activationMuscleBadge}>
                            <Text style={styles.activationMuscleText}>{exercise.primary_muscle_group}</Text>
                          </View>
                        </View>
                        <Text style={styles.activationExerciseTarget}>2-3 sets × 10-12 reps | 30-60s rest</Text>
                        <Text style={styles.activationExerciseNote}>{exercise.notes}</Text>
                      </View>
                    ))}
                  </View>
                )}

                {/* Abs Exercises if applicable */}
                {(() => {
                  const weekData = weeks.find(w => w.weekNumber === selectedWorkout.weekNumber);
                  const dayData = weekData?.days.find(d => d.label === selectedWorkout.dayType);
                  const workoutId = dayData?.id || `w${selectedWorkout.weekNumber}_${selectedWorkout.dayType.toLowerCase()}`;
                  
                  const usedAbsLogs = absWorkoutLogs.filter(log => log.week_number === selectedWorkout.weekNumber);
                  const usedExerciseIds = usedAbsLogs.map(log => log.abs_exercise_id);
                  const absExercisesList = getAbsExercisesForWorkout(
                    workoutId,
                    userSettings.abs_schedule_mode,
                    usedExerciseIds
                  );

                  return absExercisesList.length > 0 ? (
                    <View style={styles.absInfoSection}>
                      <View style={styles.absInfoHeader}>
                        <IconSymbol
                          ios_icon_name="figure.core.training"
                          android_material_icon_name="fitness_center"
                          size={20}
                          color={colors.accent}
                        />
                        <Text style={styles.absInfoTitle}>Core Finisher ({absExercisesList.length} exercises)</Text>
                      </View>
                      {absExercisesList.map((absExercise, index) => (
                        <View key={index} style={styles.absExerciseDetail}>
                          <View style={styles.absExerciseHeader}>
                            <Text style={styles.absExerciseName}>{absExercise.name}</Text>
                            <View style={styles.absCategoryBadge}>
                              <Text style={styles.absCategoryText}>{absExercise.category}</Text>
                            </View>
                          </View>
                          <Text style={styles.absExerciseTarget}>3 sets × 10–15 reps | 60–90 sec rest</Text>
                          <Text style={styles.absExerciseNote}>{absExercise.execution_note}</Text>
                        </View>
                      ))}
                    </View>
                  ) : null;
                })()}

                {/* BFR Complement Exercises if enabled */}
                {bfrIntegrationPreference.mode === 'COMPLEMENT' && (
                  <View style={styles.bfrInfoSection}>
                    <View style={styles.bfrInfoHeader}>
                      <IconSymbol
                        ios_icon_name="bolt.heart.fill"
                        android_material_icon_name="favorite"
                        size={20}
                        color={colors.bfrPrimary}
                      />
                      <Text style={styles.bfrInfoTitle}>BFR Finisher (2 exercises)</Text>
                    </View>
                    {getBFRComplementExercises(selectedWorkout.dayType).map((bfrExercise, index) => (
                      <View key={index} style={styles.bfrExerciseDetail}>
                        <View style={styles.bfrExerciseHeader}>
                          <Text style={styles.bfrExerciseName}>{bfrExercise.name}</Text>
                          <View style={styles.bfrBadge}>
                            <Text style={styles.bfrBadgeText}>BFR</Text>
                          </View>
                        </View>
                        <Text style={styles.bfrExerciseTarget}>
                          {bfrExercise.sets} sets × {bfrExercise.reps} | {bfrExercise.rest_seconds}s rest
                        </Text>
                        <Text style={styles.bfrExerciseOcclusion}>
                          LOP: {bfrExercise.occlusion_percentage}
                        </Text>
                        <Text style={styles.bfrExerciseNote}>{bfrExercise.notes}</Text>
                      </View>
                    ))}
                  </View>
                )}

                {/* Completion Status */}
                {selectedWorkout.isCompleted ? (
                  <View style={styles.completedSection}>
                    <IconSymbol
                      ios_icon_name="checkmark.circle.fill"
                      android_material_icon_name="check_circle"
                      size={48}
                      color={colors.success}
                    />
                    <Text style={styles.completedText}>Workout Completed!</Text>
                    <Text style={styles.completedSubtext}>
                      View detailed logs and progress in the History tab.
                    </Text>
                  </View>
                ) : (
                  <View style={styles.pendingSection}>
                    <IconSymbol
                      ios_icon_name="clock.fill"
                      android_material_icon_name="schedule"
                      size={48}
                      color={colors.primary}
                    />
                    <Text style={styles.pendingText}>Workout Pending</Text>
                    <Text style={styles.pendingSubtext}>
                      Start this workout from the Today tab when you&apos;re ready to train.
                    </Text>
                  </View>
                )}
              </ScrollView>

              <View style={styles.modalFooter}>
                {selectedWorkout.isCompleted ? (
                  <TouchableOpacity
                    style={styles.modalButtonPrimary}
                    onPress={() => {
                      setSelectedWorkout(null);
                      router.push('/(tabs)/history');
                    }}
                  >
                    <IconSymbol
                      ios_icon_name="chart.bar.fill"
                      android_material_icon_name="bar_chart"
                      size={20}
                      color={colors.card}
                    />
                    <Text style={styles.modalButtonPrimaryText}>View History</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={styles.modalButtonPrimary}
                    onPress={() => {
                      setSelectedWorkout(null);
                      router.push('/(tabs)/today');
                    }}
                  >
                    <IconSymbol
                      ios_icon_name="play.circle.fill"
                      android_material_icon_name="play_circle"
                      size={20}
                      color={colors.card}
                    />
                    <Text style={styles.modalButtonPrimaryText}>Go to Today</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={styles.modalButtonSecondary}
                  onPress={() => setSelectedWorkout(null)}
                >
                  <Text style={styles.modalButtonSecondaryText}>Close</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      </Modal>

      {/* Schedule Warning Modal */}
      <Modal
        visible={showScheduleWarning}
        transparent
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.warningIconContainer}>
              <IconSymbol
                ios_icon_name="exclamationmark.triangle.fill"
                android_material_icon_name="warning"
                size={48}
                color={colors.warning}
              />
            </View>
            
            <Text style={styles.modalTitle}>Schedule Deviation Detected</Text>
            
            <Text style={styles.modalText}>
              You have {missedDays} missed workout{missedDays > 1 ? 's' : ''} according to your original schedule.
            </Text>
            
            <Text style={styles.modalSubtext}>
              For optimal results, it&apos;s important to follow the program consistently. 
              However, we&apos;ve adjusted your remaining workouts to help you get back on track.
            </Text>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalButtonPrimary}
                onPress={handleContinueWithWarning}
              >
                <Text style={styles.modalButtonPrimaryText}>Continue Training</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <PremiumModal
        visible={showPremiumModal}
        onClose={() => setShowPremiumModal(false)}
        onLearnMore={handleLearnMore}
      />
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
    case 'Legs + Triceps':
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
    header: {
      padding: 16,
      paddingBottom: 8,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    headerTitle: {
      fontSize: 28,
      fontWeight: '800',
      color: colors.text,
      marginBottom: 4,
    },
    headerSubtitle: {
      fontSize: 14,
      color: colors.textSecondary,
    },
    headerButtons: {
      flexDirection: 'row',
      gap: 8,
      alignItems: 'center',
    },
    iconButton: {
      width: 40,
      height: 40,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: colors.card,
      borderRadius: 20,
      boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
      elevation: 2,
    },
    toggleButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 20,
      gap: 6,
      boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
      elevation: 2,
    },
    toggleButtonText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.primary,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      padding: 16,
      paddingTop: 8,
      paddingBottom: 100,
    },
    weekCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
      boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
      elevation: 3,
    },
    weekHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
      paddingBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    weekHeaderLeft: {
      flex: 1,
    },
    weekTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 4,
    },
    weekSubtitle: {
      fontSize: 13,
      color: colors.textSecondary,
      fontStyle: 'italic',
    },
    weekBadge: {
      backgroundColor: colors.background,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 12,
    },
    weekBadgeText: {
      fontSize: 12,
      color: colors.textSecondary,
      fontWeight: '600',
    },
    workoutItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.background,
      borderRadius: 12,
      padding: 12,
      marginBottom: 8,
    },
    workoutItemCompleted: {
      backgroundColor: colors.highlight,
    },
    dayTypeIndicator: {
      width: 4,
      height: 70,
      borderRadius: 2,
      marginRight: 12,
    },
    workoutInfo: {
      flex: 1,
    },
    workoutHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 4,
    },
    workoutDayNumber: {
      fontSize: 14,
      fontWeight: '800',
      color: colors.primary,
      backgroundColor: colors.primary + '20',
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 6,
    },
    workoutDayType: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
    },
    styleBadge: {
      backgroundColor: colors.primary + '20',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
    },
    styleBadgeText: {
      fontSize: 11,
      fontWeight: '700',
      color: colors.primary,
    },
    workoutDate: {
      fontSize: 12,
      color: colors.accent,
      fontWeight: '600',
      marginBottom: 3,
    },
    workoutFocus: {
      fontSize: 13,
      color: colors.textSecondary,
      marginBottom: 3,
    },
    activationBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.activationColor + '15',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
      alignSelf: 'flex-start',
      marginTop: 4,
    },
    activationBadgeText: {
      fontSize: 10,
      fontWeight: '700',
      color: colors.activationColor,
    },
    restDayContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.success + '10',
      borderRadius: 12,
      padding: 10,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: colors.success + '30',
      borderStyle: 'dashed',
    },
    restDayIndicator: {
      width: 4,
      height: 40,
      borderRadius: 2,
      marginRight: 12,
      backgroundColor: colors.success,
    },
    restDayContent: {
      flex: 1,
    },
    restDayLabel: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.success,
      marginBottom: 2,
    },
    restDayDate: {
      fontSize: 11,
      color: colors.success,
      fontWeight: '600',
      marginBottom: 2,
    },
    restDayDescription: {
      fontSize: 12,
      color: colors.textSecondary,
      fontStyle: 'italic',
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      backgroundColor: colors.card,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      maxHeight: '90%',
      boxShadow: '0px -4px 24px rgba(0, 0, 0, 0.2)',
      elevation: 8,
    },
    modalHeader: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      padding: 20,
      paddingBottom: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    modalTitle: {
      fontSize: 22,
      fontWeight: '800',
      color: colors.text,
      marginBottom: 4,
    },
    modalSubtitle: {
      fontSize: 14,
      color: colors.textSecondary,
    },
    modalCloseButton: {
      padding: 4,
    },
    modalBody: {
      maxHeight: 500,
      paddingHorizontal: 20,
      paddingVertical: 16,
    },
    styleInfoSection: {
      marginBottom: 20,
    },
    styleInfoHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    styleInfoTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.primary,
      flex: 1,
    },
    viewMethodButtonSmall: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
      backgroundColor: colors.primary + '15',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 6,
    },
    viewMethodButtonSmallText: {
      fontSize: 11,
      fontWeight: '600',
      color: colors.primary,
    },
    styleInfoDescription: {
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
    activationSection: {
      backgroundColor: colors.activationColor + '10',
      borderRadius: 12,
      padding: 16,
      marginBottom: 20,
      borderLeftWidth: 3,
      borderLeftColor: colors.activationColor,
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
      color: colors.activationColor,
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
      backgroundColor: colors.activationColor + '20',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
      marginLeft: 8,
    },
    activationMuscleText: {
      fontSize: 10,
      fontWeight: '600',
      color: colors.activationColor,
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
      lineHeight: 17,
    },
    exerciseListSection: {
      marginBottom: 20,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 12,
    },
    exerciseDetailItem: {
      backgroundColor: colors.background,
      borderRadius: 12,
      padding: 12,
      marginBottom: 10,
    },
    exerciseDetailHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    exerciseIconContainer: {
      width: 48,
      height: 48,
      borderRadius: 8,
      backgroundColor: colors.highlight,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    exerciseDetailInfo: {
      flex: 1,
    },
    exerciseDetailName: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 2,
    },
    exerciseDetailMuscle: {
      fontSize: 12,
      color: colors.textSecondary,
    },
    exerciseDetailTarget: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 6,
    },
    exerciseDetailTargetLabel: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.textSecondary,
      marginRight: 6,
    },
    exerciseDetailTargetValue: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.primary,
    },
    exerciseDetailNotes: {
      fontSize: 12,
      color: colors.textSecondary,
      lineHeight: 17,
      fontStyle: 'italic',
    },
    absInfoSection: {
      backgroundColor: colors.accent + '10',
      borderRadius: 12,
      padding: 16,
      marginBottom: 20,
      borderLeftWidth: 3,
      borderLeftColor: colors.accent,
    },
    absInfoHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 12,
    },
    absInfoTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.accent,
    },
    absExerciseDetail: {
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
      fontSize: 15,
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
    absExerciseTarget: {
      fontSize: 13,
      color: colors.textSecondary,
      marginBottom: 6,
    },
    absExerciseNote: {
      fontSize: 12,
      color: colors.textSecondary,
      fontStyle: 'italic',
      lineHeight: 17,
    },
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
      marginBottom: 4,
    },
    bfrExerciseOcclusion: {
      fontSize: 12,
      color: colors.bfrPrimary,
      fontWeight: '600',
      marginBottom: 6,
    },
    bfrExerciseNote: {
      fontSize: 12,
      color: colors.textSecondary,
      fontStyle: 'italic',
      lineHeight: 17,
    },
    completedSection: {
      alignItems: 'center',
      paddingVertical: 20,
    },
    completedText: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.success,
      marginTop: 12,
      marginBottom: 8,
    },
    completedSubtext: {
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: 'center',
    },
    pendingSection: {
      alignItems: 'center',
      paddingVertical: 20,
    },
    pendingText: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.primary,
      marginTop: 12,
      marginBottom: 8,
    },
    pendingSubtext: {
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: 'center',
    },
    modalFooter: {
      padding: 20,
      paddingTop: 16,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    modalButtons: {
      width: '100%',
      gap: 12,
    },
    modalButtonPrimary: {
      width: '100%',
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 14,
      paddingHorizontal: 16,
      borderRadius: 12,
      backgroundColor: colors.primary,
      gap: 8,
      marginBottom: 12,
    },
    modalButtonPrimaryText: {
      fontSize: 16,
      fontWeight: '800',
      color: colors.card,
    },
    modalButtonSecondary: {
      width: '100%',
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
    warningIconContainer: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: colors.warning + '20',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 20,
      alignSelf: 'center',
    },
    modalText: {
      fontSize: 15,
      color: colors.text,
      lineHeight: 22,
      textAlign: 'center',
      marginBottom: 12,
    },
    modalSubtext: {
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 19,
      textAlign: 'center',
      marginBottom: 24,
    },
  });
}
