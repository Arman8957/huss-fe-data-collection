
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeColors } from '@/styles/commonStyles';
import { IconSymbol } from '@/components/IconSymbol';
import { useRouter } from 'expo-router';
import { UserProgramDay, ValidationWarning, DayLabel, TrainingStyleId } from '@/types/workout';
import { autoGenerateSchedule, validateProgramSchedule, getMusclesForDayLabel } from '@/utils/customProgramHelpers';
import { useWorkoutStorage } from '@/hooks/useWorkoutStorage';
import { exercises } from '@/data/exercises';
import { trainingStyles } from '@/data/trainingStyles';

type ProgramStructure = 'PPL' | 'UL' | 'FB';

export default function AutoProgramCreatorScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { saveUserProgram, updateSelectedProgram, updateCurrentWeek, updateCurrentDayType } = useWorkoutStorage();
  
  const [programName, setProgramName] = useState('');
  const [weeks, setWeeks] = useState(8);
  const [daysPerWeek, setDaysPerWeek] = useState(3);
  const [structure, setStructure] = useState<ProgramStructure>('PPL');
  const [schedule, setSchedule] = useState<UserProgramDay[]>([]);
  const [warnings, setWarnings] = useState<ValidationWarning[]>([]);
  const [currentStep, setCurrentStep] = useState<'setup' | 'preview'>('setup');

  const handleGenerate = () => {
    if (!programName.trim()) {
      Alert.alert('Missing Name', 'Please enter a program name.');
      return;
    }
    
    const generated = autoGenerateSchedule(weeks, daysPerWeek, structure);
    setSchedule(generated);
    
    const validationWarnings = validateProgramSchedule(generated);
    setWarnings(validationWarnings);
    
    setCurrentStep('preview');
  };

  const handleDayLabelChange = (dayIndex: number, label: DayLabel) => {
    const updated = schedule.map(day => 
      day.dayIndex === dayIndex && day.week === 1 ? { ...day, label } : day
    );
    setSchedule(updated);
  };

  const handleActivationToggle = (dayIndex: number) => {
    const updated = schedule.map(day => 
      day.dayIndex === dayIndex && day.week === 1 ? { ...day, isActivation: !day.isActivation } : day
    );
    setSchedule(updated);
  };

  const handleRemoveExercise = (dayIndex: number, exerciseId: string) => {
    const updated = schedule.map(day => {
      if (day.dayIndex === dayIndex && day.week === 1) {
        return {
          ...day,
          exercises: day.exercises.filter(ex => ex.exerciseId !== exerciseId),
        };
      }
      return day;
    });
    setSchedule(updated);
  };

  const handleRevalidate = () => {
    const validationWarnings = validateProgramSchedule(schedule);
    setWarnings(validationWarnings);
  };

  const handleSave = async () => {
    try {
      const userProgramId = `auto_${Date.now()}`;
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
          <Text style={styles.headerTitle}>Auto Create Program</Text>
          <Text style={styles.headerSubtitle}>
            {currentStep === 'setup' && 'Configure & Generate'}
            {currentStep === 'preview' && 'Review & Customize'}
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
                placeholder="e.g., Auto PPL Program"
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

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Program Structure</Text>
              <View style={styles.structurePicker}>
                <TouchableOpacity
                  style={[styles.structureButton, structure === 'PPL' && styles.structureButtonActive]}
                  onPress={() => setStructure('PPL')}
                >
                  <Text style={[styles.structureButtonTitle, structure === 'PPL' && styles.structureButtonTitleActive]}>
                    Push/Pull/Legs
                  </Text>
                  <Text style={[styles.structureButtonDesc, structure === 'PPL' && styles.structureButtonDescActive]}>
                    Classic 3-day split
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.structureButton, structure === 'UL' && styles.structureButtonActive]}
                  onPress={() => setStructure('UL')}
                >
                  <Text style={[styles.structureButtonTitle, structure === 'UL' && styles.structureButtonTitleActive]}>
                    Upper/Lower
                  </Text>
                  <Text style={[styles.structureButtonDesc, structure === 'UL' && styles.structureButtonDescActive]}>
                    2-day split
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.structureButton, structure === 'FB' && styles.structureButtonActive]}
                  onPress={() => setStructure('FB')}
                >
                  <Text style={[styles.structureButtonTitle, structure === 'FB' && styles.structureButtonTitleActive]}>
                    Full Body
                  </Text>
                  <Text style={[styles.structureButtonDesc, structure === 'FB' && styles.structureButtonDescActive]}>
                    All muscles each day
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.infoBox}>
              <IconSymbol
                ios_icon_name="info.circle.fill"
                android_material_icon_name="info"
                size={24}
                color={colors.primary}
              />
              <Text style={styles.infoText}>
                The AI will automatically select exercises, balance muscle frequency, and ensure proper recovery between sessions. Rest days will be distributed evenly throughout the week.
              </Text>
            </View>

            <TouchableOpacity style={styles.primaryButton} onPress={handleGenerate}>
              <IconSymbol
                ios_icon_name="wand.and.stars"
                android_material_icon_name="auto_fix_high"
                size={24}
                color={colors.card}
              />
              <Text style={styles.primaryButtonText}>Generate Program</Text>
            </TouchableOpacity>
          </View>
        )}

        {currentStep === 'preview' && (
          <View style={styles.previewSection}>
            <Text style={styles.sectionTitle}>Generated Program Preview</Text>
            <Text style={styles.sectionDescription}>
              Review and customize your auto-generated program. You can rename days, toggle activation, or remove exercises.
            </Text>

            {schedule.filter(d => d.week === 1).map((day, index) => {
              const dayExercises = day.exercises.map(ex => 
                exercises.find(e => e.id === ex.exerciseId)
              ).filter(Boolean);

              const methodName = day.trainingStyleId 
                ? trainingStyles.find(s => s.id === day.trainingStyleId)?.name || 'Unknown'
                : 'No Method';

              return (
                <View key={index} style={styles.dayCard}>
                  <View style={styles.dayHeader}>
                    <Text style={styles.dayTitle}>
                      Day {day.dayIndex} - {day.isRest ? 'Rest' : day.label}
                    </Text>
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

                  {day.isRest ? (
                    <View style={styles.restDayIndicator}>
                      <IconSymbol
                        ios_icon_name="bed.double.fill"
                        android_material_icon_name="hotel"
                        size={24}
                        color={colors.textSecondary}
                      />
                      <Text style={styles.restDayText}>Rest Day</Text>
                    </View>
                  ) : (
                    <React.Fragment>
                      <View style={styles.methodBadge}>
                        <IconSymbol
                          ios_icon_name="flame.fill"
                          android_material_icon_name="local_fire_department"
                          size={16}
                          color={colors.accent}
                        />
                        <Text style={styles.methodBadgeText}>{methodName}</Text>
                      </View>

                      <View style={styles.labelPicker}>
                        {(['Push', 'Pull', 'Legs', 'Upper', 'Lower', 'Full'] as DayLabel[]).map(label => (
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

                      <View style={styles.exercisesList}>
                        <Text style={styles.exercisesTitle}>Exercises ({dayExercises.length})</Text>
                        {dayExercises.map((exercise, exIndex) => (
                          <View key={exIndex} style={styles.exerciseRow}>
                            <View style={styles.exerciseInfo}>
                              <Text style={styles.exerciseName}>{exercise?.name}</Text>
                              <Text style={styles.exerciseMuscle}>{exercise?.primary_muscle_group}</Text>
                            </View>
                            <TouchableOpacity
                              onPress={() => handleRemoveExercise(day.dayIndex, exercise?.id || '')}
                            >
                              <IconSymbol
                                ios_icon_name="trash.fill"
                                android_material_icon_name="delete"
                                size={20}
                                color={colors.error}
                              />
                            </TouchableOpacity>
                          </View>
                        ))}
                      </View>
                    </React.Fragment>
                  )}
                </View>
              );
            })}

            {warnings.length > 0 && (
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
              </View>
            )}

            <TouchableOpacity style={styles.secondaryButton} onPress={handleRevalidate}>
              <IconSymbol
                ios_icon_name="arrow.clockwise"
                android_material_icon_name="refresh"
                size={20}
                color={colors.primary}
              />
              <Text style={styles.secondaryButtonText}>Re-validate</Text>
            </TouchableOpacity>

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
              onPress={() => setCurrentStep('setup')}
            >
              <Text style={styles.secondaryButtonText}>Back to Setup</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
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
    structurePicker: {
      gap: 12,
    },
    structureButton: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      borderWidth: 2,
      borderColor: colors.border,
    },
    structureButtonActive: {
      borderColor: colors.primary,
      backgroundColor: colors.primary + '10',
    },
    structureButtonTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 4,
    },
    structureButtonTitleActive: {
      color: colors.primary,
    },
    structureButtonDesc: {
      fontSize: 14,
      color: colors.textSecondary,
    },
    structureButtonDescActive: {
      color: colors.primary,
    },
    infoBox: {
      flexDirection: 'row',
      backgroundColor: colors.primary + '15',
      borderRadius: 12,
      padding: 16,
      gap: 12,
      borderLeftWidth: 4,
      borderLeftColor: colors.primary,
    },
    infoText: {
      flex: 1,
      fontSize: 14,
      color: colors.text,
      lineHeight: 20,
    },
    primaryButton: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: colors.primary,
      borderRadius: 12,
      padding: 16,
      gap: 8,
      marginTop: 8,
    },
    primaryButtonText: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.card,
    },
    secondaryButton: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      gap: 8,
      marginTop: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    secondaryButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
    },
    previewSection: {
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
    methodBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: colors.accent + '15',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 8,
      alignSelf: 'flex-start',
    },
    methodBadgeText: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.accent,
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
    exercisesList: {
      gap: 8,
    },
    exercisesTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.textSecondary,
      marginBottom: 4,
    },
    exerciseRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: colors.background,
      borderRadius: 8,
      padding: 10,
    },
    exerciseInfo: {
      flex: 1,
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
    warningsSection: {
      gap: 12,
      marginTop: 8,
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
  });
}
