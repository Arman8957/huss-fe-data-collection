
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeColors } from '@/styles/commonStyles';
import { IconSymbol } from '@/components/IconSymbol';
import { useRouter } from 'expo-router';
import { DayLabel, UserProgramDay, ValidationWarning, TrainingStyleId } from '@/types/workout';
import { exercises } from '@/data/exercises';
import { trainingStyles } from '@/data/trainingStyles';
import { validateProgramSchedule, getMusclesForDayLabel, getRecommendedExercises } from '@/utils/customProgramHelpers';
import { useWorkoutStorage } from '@/hooks/useWorkoutStorage';

export default function CustomProgramBuilderScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { saveUserProgram, updateSelectedProgram, updateCurrentWeek, updateCurrentDayType } = useWorkoutStorage();
  
  const [programName, setProgramName] = useState('');
  const [weeks, setWeeks] = useState(8);
  const [daysPerWeek, setDaysPerWeek] = useState(3);
  const [schedule, setSchedule] = useState<UserProgramDay[]>([]);
  const [currentStep, setCurrentStep] = useState<'setup' | 'days' | 'validation'>('setup');
  const [selectedDay, setSelectedDay] = useState<UserProgramDay | null>(null);
  const [showExercisePicker, setShowExercisePicker] = useState(false);
  const [showMethodPicker, setShowMethodPicker] = useState(false);
  const [warnings, setWarnings] = useState<ValidationWarning[]>([]);

  const handleSetupComplete = () => {
    if (!programName.trim()) {
      Alert.alert('Missing Name', 'Please enter a program name.');
      return;
    }
    
    // Initialize schedule with empty days
    const newSchedule: UserProgramDay[] = [];
    for (let i = 1; i <= daysPerWeek; i++) {
      newSchedule.push({
        week: 1,
        dayIndex: i,
        label: 'Custom',
        isActivation: false,
        isRest: false,
        exercises: [],
        trainingStyleId: 'style_moderate_volume',
      });
    }
    setSchedule(newSchedule);
    setCurrentStep('days');
  };

  const handleDayLabelChange = (dayIndex: number, label: DayLabel) => {
    const updated = schedule.map(day => {
      if (day.dayIndex === dayIndex) {
        // If changing to Rest, clear exercises and set isRest
        if (label === 'Rest') {
          return { ...day, label, isRest: true, exercises: [], isActivation: false };
        }
        // If changing from Rest to something else, unset isRest
        return { ...day, label, isRest: false };
      }
      return day;
    });
    setSchedule(updated);
  };

  const handleActivationToggle = (dayIndex: number) => {
    const updated = schedule.map(day => 
      day.dayIndex === dayIndex ? { ...day, isActivation: !day.isActivation } : day
    );
    setSchedule(updated);
  };

  const handleSelectExercises = (day: UserProgramDay) => {
    setSelectedDay(day);
    setShowExercisePicker(true);
  };

  const handleSelectMethod = (day: UserProgramDay) => {
    setSelectedDay(day);
    setShowMethodPicker(true);
  };

  const handleMethodSelect = (methodId: TrainingStyleId) => {
    if (!selectedDay) return;
    
    const updated = schedule.map(day => 
      day.dayIndex === selectedDay.dayIndex 
        ? { ...day, trainingStyleId: methodId }
        : day
    );
    setSchedule(updated);
    setShowMethodPicker(false);
    setSelectedDay(null);
  };

  const handleExerciseToggle = (exerciseId: string) => {
    if (!selectedDay) return;
    
    const updated = schedule.map(day => {
      if (day.dayIndex === selectedDay.dayIndex) {
        const hasExercise = day.exercises.some(ex => ex.exerciseId === exerciseId);
        if (hasExercise) {
          return {
            ...day,
            exercises: day.exercises.filter(ex => ex.exerciseId !== exerciseId),
          };
        } else {
          return {
            ...day,
            exercises: [...day.exercises, { exerciseId }],
          };
        }
      }
      return day;
    });
    setSchedule(updated);
  };

  const handleAutoFillExercises = () => {
    if (!selectedDay) return;
    
    const recommended = getRecommendedExercises(selectedDay.label, 6);
    const updated = schedule.map(day => 
      day.dayIndex === selectedDay.dayIndex 
        ? { ...day, exercises: recommended.map(ex => ({ exerciseId: ex.id })) }
        : day
    );
    setSchedule(updated);
    setShowExercisePicker(false);
    setSelectedDay(null);
  };

  const handleValidate = () => {
    const validationWarnings = validateProgramSchedule(schedule);
    setWarnings(validationWarnings);
    setCurrentStep('validation');
  };

  const handleSave = async () => {
    try {
      const userProgramId = `custom_${Date.now()}`;
      const userProgram = {
        id: userProgramId,
        name: programName,
        isCustom: true as const,
        weeks,
        daysPerWeek,
        schedule,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      await saveUserProgram(userProgram);
      
      // Activate the new program
      await updateSelectedProgram(userProgramId);
      await updateCurrentWeek(1);
      
      // Find first non-rest day
      const firstTrainingDay = schedule.find(d => d.week === 1 && !d.isRest);
      if (firstTrainingDay) {
        await updateCurrentDayType(firstTrainingDay.label as any);
      }
      
      Alert.alert(
        'Program Created & Activated!',
        `${programName} is now your active program. You can start training from the Today tab.`,
        [
          {
            text: 'Go to Today',
            onPress: () => router.replace('/(tabs)/today'),
          },
          {
            text: 'View Plan',
            onPress: () => router.replace('/(tabs)/plan'),
          },
        ]
      );
    } catch (error) {
      console.error('Error saving program:', error);
      Alert.alert('Error', 'Failed to save program. Please try again.');
    }
  };

  const styles = createStyles(colors);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <IconSymbol
            ios_icon_name="chevron.left"
            android_material_icon_name="arrow_back"
            size={24}
            color={colors.text}
          />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Create Custom Program</Text>
          <Text style={styles.headerSubtitle}>
            {currentStep === 'setup' && 'Step 1: Program Setup'}
            {currentStep === 'days' && 'Step 2: Define Days'}
            {currentStep === 'validation' && 'Step 3: Review & Save'}
          </Text>
        </View>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {currentStep === 'setup' && (
          <View style={styles.setupSection}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Program Name</Text>
              <TextInput
                style={styles.textInput}
                value={programName}
                onChangeText={setProgramName}
                placeholder="e.g., My Custom Split"
                placeholderTextColor={colors.textSecondary}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Length in Weeks</Text>
              <View style={styles.numberPicker}>
                <TouchableOpacity
                  style={styles.numberButton}
                  onPress={() => setWeeks(Math.max(1, weeks - 1))}
                >
                  <IconSymbol
                    ios_icon_name="minus.circle.fill"
                    android_material_icon_name="remove_circle"
                    size={32}
                    color={colors.primary}
                  />
                </TouchableOpacity>
                <Text style={styles.numberValue}>{weeks}</Text>
                <TouchableOpacity
                  style={styles.numberButton}
                  onPress={() => setWeeks(Math.min(12, weeks + 1))}
                >
                  <IconSymbol
                    ios_icon_name="plus.circle.fill"
                    android_material_icon_name="add_circle"
                    size={32}
                    color={colors.primary}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Days Per Week</Text>
              <View style={styles.numberPicker}>
                <TouchableOpacity
                  style={styles.numberButton}
                  onPress={() => setDaysPerWeek(Math.max(2, daysPerWeek - 1))}
                >
                  <IconSymbol
                    ios_icon_name="minus.circle.fill"
                    android_material_icon_name="remove_circle"
                    size={32}
                    color={colors.primary}
                  />
                </TouchableOpacity>
                <Text style={styles.numberValue}>{daysPerWeek}</Text>
                <TouchableOpacity
                  style={styles.numberButton}
                  onPress={() => setDaysPerWeek(Math.min(6, daysPerWeek + 1))}
                >
                  <IconSymbol
                    ios_icon_name="plus.circle.fill"
                    android_material_icon_name="add_circle"
                    size={32}
                    color={colors.primary}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity style={styles.primaryButton} onPress={handleSetupComplete}>
              <Text style={styles.primaryButtonText}>Continue to Days</Text>
              <IconSymbol
                ios_icon_name="arrow.right.circle.fill"
                android_material_icon_name="arrow_circle_right"
                size={24}
                color={colors.card}
              />
            </TouchableOpacity>
          </View>
        )}

        {currentStep === 'days' && (
          <View style={styles.daysSection}>
            <Text style={styles.sectionTitle}>Define Each Training Day</Text>
            <Text style={styles.sectionDescription}>
              Choose a label, training method, and exercises for each day. Activation days are lighter sessions.
            </Text>

            {schedule.map((day, index) => (
              <View key={index} style={styles.dayCard}>
                <View style={styles.dayHeader}>
                  <Text style={styles.dayTitle}>Day {day.dayIndex}</Text>
                  {!day.isRest && (
                    <TouchableOpacity
                      style={[styles.activationToggle, day.isActivation && styles.activationToggleActive]}
                      onPress={() => handleActivationToggle(day.dayIndex)}
                    >
                      <IconSymbol
                        ios_icon_name={day.isActivation ? 'bolt.fill' : 'bolt'}
                        android_material_icon_name="flash_on"
                        size={16}
                        color={day.isActivation ? colors.card : colors.textSecondary}
                      />
                      <Text style={[styles.activationToggleText, day.isActivation && styles.activationToggleTextActive]}>
                        Activation
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>

                <View style={styles.labelPicker}>
                  {(['Push', 'Pull', 'Legs', 'Upper', 'Lower', 'Full', 'Custom', 'Rest'] as DayLabel[]).map(label => (
                    <TouchableOpacity
                      key={label}
                      style={[styles.labelButton, day.label === label && styles.labelButtonActive]}
                      onPress={() => handleDayLabelChange(day.dayIndex, label)}
                    >
                      <Text style={[styles.labelButtonText, day.label === label && styles.labelButtonTextActive]}>
                        {label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {!day.isRest && (
                  <React.Fragment>
                    <TouchableOpacity
                      style={styles.selectMethodButton}
                      onPress={() => handleSelectMethod(day)}
                    >
                      <IconSymbol
                        ios_icon_name="flame.fill"
                        android_material_icon_name="local_fire_department"
                        size={20}
                        color={colors.accent}
                      />
                      <Text style={styles.selectMethodButtonText}>
                        {day.trainingStyleId 
                          ? trainingStyles.find(s => s.id === day.trainingStyleId)?.name || 'Select Method'
                          : 'Select Training Method'}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.selectExercisesButton}
                      onPress={() => handleSelectExercises(day)}
                    >
                      <IconSymbol
                        ios_icon_name="list.bullet"
                        android_material_icon_name="list"
                        size={20}
                        color={colors.primary}
                      />
                      <Text style={styles.selectExercisesButtonText}>
                        {day.exercises.length > 0 
                          ? `${day.exercises.length} exercises selected`
                          : 'Select exercises'}
                      </Text>
                    </TouchableOpacity>
                  </React.Fragment>
                )}

                {day.isRest && (
                  <View style={styles.restDayIndicator}>
                    <IconSymbol
                      ios_icon_name="bed.double.fill"
                      android_material_icon_name="hotel"
                      size={24}
                      color={colors.textSecondary}
                    />
                    <Text style={styles.restDayText}>Rest Day</Text>
                  </View>
                )}
              </View>
            ))}

            <TouchableOpacity style={styles.primaryButton} onPress={handleValidate}>
              <Text style={styles.primaryButtonText}>Validate & Review</Text>
              <IconSymbol
                ios_icon_name="checkmark.circle.fill"
                android_material_icon_name="check_circle"
                size={24}
                color={colors.card}
              />
            </TouchableOpacity>
          </View>
        )}

        {currentStep === 'validation' && (
          <View style={styles.validationSection}>
            <Text style={styles.sectionTitle}>Program Summary</Text>
            
            <View style={styles.summaryCard}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Program Name:</Text>
                <Text style={styles.summaryValue}>{programName}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Duration:</Text>
                <Text style={styles.summaryValue}>{weeks} weeks</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Training Days:</Text>
                <Text style={styles.summaryValue}>{schedule.filter(d => !d.isRest).length} per week</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Rest Days:</Text>
                <Text style={styles.summaryValue}>{schedule.filter(d => d.isRest).length} per week</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Total Exercises:</Text>
                <Text style={styles.summaryValue}>
                  {schedule.reduce((sum, day) => sum + day.exercises.length, 0)}
                </Text>
              </View>
            </View>

            {warnings.length > 0 ? (
              <View style={styles.warningsSection}>
                <Text style={styles.warningsTitle}>
                  <IconSymbol
                    ios_icon_name="exclamationmark.triangle.fill"
                    android_material_icon_name="warning"
                    size={20}
                    color={colors.warning}
                  />
                  {' '}Validation Warnings ({warnings.length})
                </Text>
                {warnings.map((warning, index) => (
                  <View 
                    key={index} 
                    style={[
                      styles.warningCard,
                      warning.severity === 'error' && styles.warningCardError,
                    ]}
                  >
                    <Text style={styles.warningMuscle}>{warning.muscle}</Text>
                    <Text style={styles.warningMessage}>{warning.message}</Text>
                  </View>
                ))}
                <Text style={styles.warningsNote}>
                  You can still save this program, but consider adjusting for optimal results.
                </Text>
              </View>
            ) : (
              <View style={styles.successSection}>
                <IconSymbol
                  ios_icon_name="checkmark.circle.fill"
                  android_material_icon_name="check_circle"
                  size={64}
                  color={colors.success}
                />
                <Text style={styles.successText}>Program Validated!</Text>
                <Text style={styles.successSubtext}>
                  Your program follows all recommended training principles.
                </Text>
              </View>
            )}

            <TouchableOpacity style={styles.primaryButton} onPress={handleSave}>
              <Text style={styles.primaryButtonText}>Start Training</Text>
              <IconSymbol
                ios_icon_name="checkmark.circle.fill"
                android_material_icon_name="check_circle"
                size={24}
                color={colors.card}
              />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.secondaryButton} 
              onPress={() => setCurrentStep('days')}
            >
              <Text style={styles.secondaryButtonText}>Back to Edit Days</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Exercise Picker Modal */}
      <Modal
        visible={showExercisePicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowExercisePicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Select Exercises - Day {selectedDay?.dayIndex}
              </Text>
              <TouchableOpacity onPress={() => setShowExercisePicker(false)}>
                <IconSymbol
                  ios_icon_name="xmark.circle.fill"
                  android_material_icon_name="cancel"
                  size={28}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </View>

            {selectedDay && selectedDay.label !== 'Custom' && (
              <TouchableOpacity
                style={styles.autoFillButton}
                onPress={handleAutoFillExercises}
              >
                <IconSymbol
                  ios_icon_name="wand.and.stars"
                  android_material_icon_name="auto_fix_high"
                  size={20}
                  color={colors.primary}
                />
                <Text style={styles.autoFillButtonText}>Auto-Fill Recommended</Text>
              </TouchableOpacity>
            )}

            <ScrollView style={styles.exerciseList}>
              {exercises.map(exercise => {
                const isSelected = selectedDay?.exercises.some(ex => ex.exerciseId === exercise.id);
                const muscles = selectedDay ? getMusclesForDayLabel(selectedDay.label) : [];
                const isRelevant = exercise.primaryMuscles?.some(m => muscles.includes(m));

                return (
                  <TouchableOpacity
                    key={exercise.id}
                    style={[
                      styles.exerciseItem,
                      isSelected && styles.exerciseItemSelected,
                      !isRelevant && selectedDay?.label !== 'Custom' && styles.exerciseItemDimmed,
                    ]}
                    onPress={() => handleExerciseToggle(exercise.id)}
                  >
                    <View style={styles.exerciseInfo}>
                      <Text style={styles.exerciseName}>{exercise.name}</Text>
                      <Text style={styles.exerciseMuscle}>{exercise.primary_muscle_group}</Text>
                    </View>
                    {isSelected && (
                      <IconSymbol
                        ios_icon_name="checkmark.circle.fill"
                        android_material_icon_name="check_circle"
                        size={24}
                        color={colors.success}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.modalButton}
                onPress={() => {
                  setShowExercisePicker(false);
                  setSelectedDay(null);
                }}
              >
                <Text style={styles.modalButtonText}>Done</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Training Method Picker Modal */}
      <Modal
        visible={showMethodPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowMethodPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Select Training Method - Day {selectedDay?.dayIndex}
              </Text>
              <TouchableOpacity onPress={() => setShowMethodPicker(false)}>
                <IconSymbol
                  ios_icon_name="xmark.circle.fill"
                  android_material_icon_name="cancel"
                  size={28}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.methodList}>
              {trainingStyles.map(style => {
                const isSelected = selectedDay?.trainingStyleId === style.id;
                
                return (
                  <TouchableOpacity
                    key={style.id}
                    style={[
                      styles.methodItem,
                      isSelected && styles.methodItemSelected,
                    ]}
                    onPress={() => handleMethodSelect(style.id)}
                  >
                    <View style={styles.methodInfo}>
                      <Text style={styles.methodName}>{style.name}</Text>
                      <Text style={styles.methodDescription}>{style.description}</Text>
                    </View>
                    {isSelected && (
                      <IconSymbol
                        ios_icon_name="checkmark.circle.fill"
                        android_material_icon_name="check_circle"
                        size={24}
                        color={colors.success}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function createStyles(colors: any) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      paddingTop: Platform.OS === 'android' ? 48 : 0,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    backButton: {
      marginRight: 12,
      padding: 4,
    },
    headerTitle: {
      fontSize: 24,
      fontWeight: '800',
      color: colors.text,
    },
    headerSubtitle: {
      fontSize: 14,
      color: colors.textSecondary,
      marginTop: 2,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      padding: 20,
      paddingBottom: 100,
    },
    setupSection: {
      gap: 24,
    },
    inputGroup: {
      gap: 8,
    },
    inputLabel: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
    },
    textInput: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      fontSize: 16,
      color: colors.text,
      borderWidth: 1,
      borderColor: colors.border,
    },
    numberPicker: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      gap: 32,
    },
    numberButton: {
      padding: 4,
    },
    numberValue: {
      fontSize: 32,
      fontWeight: '800',
      color: colors.primary,
      minWidth: 60,
      textAlign: 'center',
    },
    primaryButton: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: colors.primary,
      borderRadius: 12,
      padding: 16,
      gap: 8,
      marginTop: 16,
    },
    primaryButtonText: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.card,
    },
    secondaryButton: {
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      marginTop: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    secondaryButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
    },
    daysSection: {
      gap: 16,
    },
    sectionTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: colors.text,
    },
    sectionDescription: {
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
      marginBottom: 8,
    },
    dayCard: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      gap: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    dayHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    dayTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
    },
    activationToggle: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.background,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 8,
    },
    activationToggleActive: {
      backgroundColor: colors.activationColor,
    },
    activationToggleText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    activationToggleTextActive: {
      color: colors.card,
    },
    labelPicker: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    labelButton: {
      backgroundColor: colors.background,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
    },
    labelButtonActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    labelButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.text,
    },
    labelButtonTextActive: {
      color: colors.card,
    },
    selectMethodButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: colors.background,
      padding: 12,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.accent,
    },
    selectMethodButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.accent,
    },
    selectExercisesButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: colors.background,
      padding: 12,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.primary,
    },
    selectExercisesButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.primary,
    },
    restDayIndicator: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
      padding: 20,
      backgroundColor: colors.background,
      borderRadius: 8,
    },
    restDayText: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    validationSection: {
      gap: 20,
    },
    summaryCard: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      gap: 12,
    },
    summaryRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    summaryLabel: {
      fontSize: 14,
      color: colors.textSecondary,
    },
    summaryValue: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
    },
    warningsSection: {
      gap: 12,
    },
    warningsTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.warning,
    },
    warningCard: {
      backgroundColor: colors.warning + '15',
      borderRadius: 8,
      padding: 12,
      borderLeftWidth: 3,
      borderLeftColor: colors.warning,
    },
    warningCardError: {
      backgroundColor: colors.error + '15',
      borderLeftColor: colors.error,
    },
    warningMuscle: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 4,
    },
    warningMessage: {
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 18,
    },
    warningsNote: {
      fontSize: 12,
      color: colors.textSecondary,
      fontStyle: 'italic',
      marginTop: 8,
    },
    successSection: {
      alignItems: 'center',
      padding: 32,
      gap: 12,
    },
    successText: {
      fontSize: 20,
      fontWeight: '700',
      color: colors.success,
    },
    successSubtext: {
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: 'center',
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
      maxHeight: '80%',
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
      fontSize: 20,
      fontWeight: '800',
      color: colors.text,
      flex: 1,
    },
    autoFillButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: colors.primary + '15',
      margin: 16,
      marginBottom: 8,
      padding: 12,
      borderRadius: 8,
    },
    autoFillButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.primary,
    },
    exerciseList: {
      maxHeight: 400,
      paddingHorizontal: 16,
    },
    exerciseItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: colors.background,
      borderRadius: 8,
      padding: 12,
      marginBottom: 8,
    },
    exerciseItemSelected: {
      backgroundColor: colors.success + '15',
      borderWidth: 1,
      borderColor: colors.success,
    },
    exerciseItemDimmed: {
      opacity: 0.5,
    },
    exerciseInfo: {
      flex: 1,
    },
    exerciseName: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 2,
    },
    exerciseMuscle: {
      fontSize: 12,
      color: colors.textSecondary,
    },
    methodList: {
      maxHeight: 500,
      paddingHorizontal: 16,
      paddingVertical: 8,
    },
    methodItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: colors.background,
      borderRadius: 8,
      padding: 12,
      marginBottom: 8,
    },
    methodItemSelected: {
      backgroundColor: colors.success + '15',
      borderWidth: 1,
      borderColor: colors.success,
    },
    methodInfo: {
      flex: 1,
      marginRight: 8,
    },
    methodName: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 4,
    },
    methodDescription: {
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 18,
    },
    modalFooter: {
      padding: 16,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    modalButton: {
      backgroundColor: colors.primary,
      borderRadius: 12,
      padding: 16,
      alignItems: 'center',
    },
    modalButtonText: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.card,
    },
  });
}
