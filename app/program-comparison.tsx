
import React, { useState, useMemo } from 'react';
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
import { IconSymbol } from '@/components/IconSymbol';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { getTrainingProgramById, getAllTrainingPrograms, TrainingProgram } from '@/data/trainingPrograms';
import { useWorkoutStorage } from '@/hooks/useWorkoutStorage';
import { trainingStyles } from '@/data/trainingStyles';
import { getMonsterWeekPlan } from '@/data/monsterWeekPlan';
import { UserProgram, MuscleGroup } from '@/types/workout';
import { exercises } from '@/data/exercises';
import { workoutExercises } from '@/data/workoutExercises';

interface ProgramData {
  id: string;
  name: string;
  weeks: number;
  daysPerWeek: number;
  methods: string[];
  exercises: { [dayType: string]: string[] };
  volumeMetrics: { [muscle: string]: number };
  workingDays: number;
  activationDays: number;
  totalExercises: number;
  isCustom: boolean;
}

export default function ProgramComparisonScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const params = useLocalSearchParams();
  const programAId = params.programAId as string;
  const programBId = params.programBId as string | undefined;
  
  const { getUserProgram, userPrograms } = useWorkoutStorage();
  const [showProgramSelector, setShowProgramSelector] = useState(!programBId);
  const [selectedProgramB, setSelectedProgramB] = useState<string | null>(programBId || null);

  // Get program data
  const getProgramById = (id: string): TrainingProgram | UserProgram | undefined => {
    const isCustom = id.startsWith('custom_') || id.startsWith('auto_');
    return isCustom ? getUserProgram(id) : getTrainingProgramById(id);
  };

  // Extract program data for comparison
  const extractProgramData = (programId: string): ProgramData | null => {
    const program = getProgramById(programId);
    if (!program) return null;

    const isCustom = 'isCustom' in program;
    const name = isCustom ? program.name : program.name;
    const weeks = isCustom ? program.weeks : program.duration_weeks;

    // Get methods used
    const methodsSet = new Set<string>();
    const exercisesByDay: { [dayType: string]: Set<string> } = {};
    let workingDays = 0;
    let activationDays = 0;
    let totalExercises = 0;

    if (isCustom) {
      // Custom program
      const daysPerWeek = program.daysPerWeek;
      program.schedule.forEach(day => {
        if (!day.isRest) {
          workingDays++;
          if (day.isActivation) {
            activationDays++;
          }
          if (day.trainingStyleId) {
            const style = trainingStyles.find(s => s.id === day.trainingStyleId);
            if (style) methodsSet.add(style.name);
          }
          
          const dayLabel = day.label;
          if (!exercisesByDay[dayLabel]) {
            exercisesByDay[dayLabel] = new Set();
          }
          day.exercises.forEach(ex => {
            const exercise = exercises.find(e => e.id === ex.exerciseId);
            if (exercise) {
              exercisesByDay[dayLabel].add(exercise.name);
              totalExercises++;
            }
          });
        }
      });
    } else {
      // Built-in program
      for (let week = 1; week <= weeks; week++) {
        const dayTypes: Array<'Push' | 'Pull' | 'Legs'> = ['Push', 'Pull', 'Legs'];
        dayTypes.forEach(dayType => {
          const plan = getMonsterWeekPlan(week, dayType);
          if (plan) {
            workingDays++;
            methodsSet.add(plan.style_name);
            
            if (!exercisesByDay[dayType]) {
              exercisesByDay[dayType] = new Set();
            }
            
            // Get exercises for this day
            const dayExercises = workoutExercises.filter(
              ex => ex.workout_day_id === `week_${week}_${dayType.toLowerCase()}`
            );
            dayExercises.forEach(ex => {
              const exercise = exercises.find(e => e.id === ex.exercise_template_id);
              if (exercise) {
                exercisesByDay[dayType].add(exercise.name);
                totalExercises++;
              }
            });
          }
        });
      }
    }

    // Convert exercises sets to arrays
    const exercisesObj: { [dayType: string]: string[] } = {};
    Object.keys(exercisesByDay).forEach(dayType => {
      exercisesObj[dayType] = Array.from(exercisesByDay[dayType]);
    });

    // Calculate volume metrics
    const volumeMetrics = calculateVolumeMetrics(program);

    return {
      id: programId,
      name,
      weeks,
      daysPerWeek: isCustom ? program.daysPerWeek : 3,
      methods: Array.from(methodsSet),
      exercises: exercisesObj,
      volumeMetrics,
      workingDays,
      activationDays,
      totalExercises,
      isCustom,
    };
  };

  const calculateVolumeMetrics = (program: TrainingProgram | UserProgram): { [muscle: string]: number } => {
    const metrics: { [muscle: string]: number } = {
      Chest: 0,
      Back: 0,
      Shoulders: 0,
      Arms: 0,
      Quads: 0,
      Hamstrings: 0,
      Calves: 0,
      Glutes: 0,
      Core: 0,
    };

    const isCustom = 'isCustom' in program;
    const weeks = isCustom ? program.weeks : program.duration_weeks;

    if (isCustom) {
      // Custom program
      program.schedule.forEach(day => {
        if (!day.isRest) {
          const volumeMultiplier = day.isActivation ? 0.25 : 1.0;
          
          day.exercises.forEach(ex => {
            const exercise = exercises.find(e => e.id === ex.exerciseId);
            if (exercise && exercise.primaryMuscles) {
              exercise.primaryMuscles.forEach(muscle => {
                if (muscle === 'Biceps' || muscle === 'Triceps') {
                  metrics.Arms = (metrics.Arms || 0) + volumeMultiplier;
                } else if (metrics[muscle] !== undefined) {
                  metrics[muscle] += volumeMultiplier;
                }
              });
            }
          });
        }
      });
    } else {
      // Built-in program
      for (let week = 1; week <= weeks; week++) {
        const dayTypes: Array<'Push' | 'Pull' | 'Legs'> = ['Push', 'Pull', 'Legs'];
        dayTypes.forEach(dayType => {
          const plan = getMonsterWeekPlan(week, dayType);
          if (plan) {
            // Get exercises for this day
            const dayExercises = workoutExercises.filter(
              ex => ex.workout_day_id === `week_${week}_${dayType.toLowerCase()}`
            );
            
            dayExercises.forEach(ex => {
              const exercise = exercises.find(e => e.id === ex.exercise_template_id);
              if (exercise && exercise.primaryMuscles) {
                exercise.primaryMuscles.forEach(muscle => {
                  if (muscle === 'Biceps' || muscle === 'Triceps') {
                    metrics.Arms = (metrics.Arms || 0) + 1.0;
                  } else if (metrics[muscle] !== undefined) {
                    metrics[muscle] += 1.0;
                  }
                });
              }
            });
          }
        });
      }
    }

    // Average per week
    Object.keys(metrics).forEach(muscle => {
      metrics[muscle] = metrics[muscle] / weeks;
    });

    return metrics;
  };

  const programA = useMemo(() => extractProgramData(programAId), [programAId]);
  const programB = useMemo(() => selectedProgramB ? extractProgramData(selectedProgramB) : null, [selectedProgramB]);

  const handleSelectProgramB = (programId: string) => {
    if (programId === programAId) {
      Alert.alert('Invalid Selection', 'Please select a different program to compare.');
      return;
    }
    console.log('Selected program B:', programId);
    setSelectedProgramB(programId);
    setShowProgramSelector(false);
  };

  const renderProgramSelector = () => {
    const builtInPrograms = getAllTrainingPrograms();
    const allPrograms = [
      ...builtInPrograms,
      ...userPrograms,
    ];

    return (
      <Modal
        visible={showProgramSelector}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => router.back()}
      >
        <SafeAreaView style={styles.modalContainer} edges={['top']}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => router.back()} style={styles.modalCloseButton}>
              <IconSymbol
                ios_icon_name="xmark"
                android_material_icon_name="close"
                size={24}
                color={colors.text}
              />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Select Program to Compare</Text>
            <View style={{ width: 24 }} />
          </View>

          <ScrollView style={styles.modalScrollView} contentContainerStyle={styles.modalScrollContent}>
            {allPrograms.map((program) => {
              const isCustom = 'isCustom' in program;
              const id = isCustom ? program.id : program.id;
              const name = isCustom ? program.name : program.name;
              const isDisabled = id === programAId;

              return (
                <TouchableOpacity
                  key={id}
                  style={[styles.programSelectorCard, isDisabled && styles.programSelectorCardDisabled]}
                  onPress={() => !isDisabled && handleSelectProgramB(id)}
                  disabled={isDisabled}
                >
                  <View style={styles.programSelectorIcon}>
                    <IconSymbol
                      ios_icon_name={isCustom ? 'star.fill' : 'figure.strengthtraining.traditional'}
                      android_material_icon_name={isCustom ? 'star' : 'fitness_center'}
                      size={32}
                      color={isDisabled ? colors.textSecondary : (isCustom ? colors.accent : colors.primary)}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.programSelectorName, isDisabled && styles.programSelectorNameDisabled]}>
                      {name}
                    </Text>
                    {isDisabled && (
                      <Text style={styles.programSelectorDisabledText}>Currently selected as Program A</Text>
                    )}
                  </View>
                  {!isDisabled && (
                    <IconSymbol
                      ios_icon_name="chevron.right"
                      android_material_icon_name="chevron_right"
                      size={24}
                      color={colors.textSecondary}
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    );
  };

  const renderVolumeChart = () => {
    if (!programA || !programB) return null;

    const muscles = ['Chest', 'Back', 'Shoulders', 'Arms', 'Quads', 'Hamstrings', 'Calves', 'Glutes', 'Core'];
    const maxVolume = Math.max(
      ...muscles.map(m => Math.max(programA.volumeMetrics[m] || 0, programB.volumeMetrics[m] || 0))
    );

    return (
      <View style={styles.volumeChartContainer}>
        <Text style={styles.sectionTitle}>Weekly Volume Comparison</Text>
        <Text style={styles.sectionSubtitle}>Average volume hits per week (Full day = 1.0, Activation = 0.25)</Text>

        {muscles.map((muscle, index) => {
          const volumeA = programA.volumeMetrics[muscle] || 0;
          const volumeB = programB.volumeMetrics[muscle] || 0;
          const widthA = maxVolume > 0 ? (volumeA / maxVolume) * 100 : 0;
          const widthB = maxVolume > 0 ? (volumeB / maxVolume) * 100 : 0;

          return (
            <View key={index} style={styles.volumeRow}>
              <Text style={styles.muscleLabel}>{muscle}</Text>
              <View style={styles.volumeBarsContainer}>
                <View style={styles.volumeBarRow}>
                  <View style={[styles.volumeBar, styles.volumeBarA, { width: `${widthA}%` }]} />
                  <Text style={styles.volumeValue}>{volumeA.toFixed(1)}</Text>
                </View>
                <View style={styles.volumeBarRow}>
                  <View style={[styles.volumeBar, styles.volumeBarB, { width: `${widthB}%` }]} />
                  <Text style={styles.volumeValue}>{volumeB.toFixed(1)}</Text>
                </View>
              </View>
            </View>
          );
        })}

        <View style={styles.volumeLegend}>
          <View style={styles.volumeLegendItem}>
            <View style={[styles.volumeLegendColor, { backgroundColor: colors.primary }]} />
            <Text style={styles.volumeLegendText}>{programA.name}</Text>
          </View>
          <View style={styles.volumeLegendItem}>
            <View style={[styles.volumeLegendColor, { backgroundColor: colors.secondary }]} />
            <Text style={styles.volumeLegendText}>{programB.name}</Text>
          </View>
        </View>
      </View>
    );
  };

  const renderExerciseComparison = () => {
    if (!programA || !programB) return null;

    const allDayTypes = new Set([
      ...Object.keys(programA.exercises),
      ...Object.keys(programB.exercises),
    ]);

    return (
      <View style={styles.exerciseComparisonContainer}>
        <Text style={styles.sectionTitle}>Exercise Comparison by Day Type</Text>

        {Array.from(allDayTypes).map((dayType, index) => {
          const exercisesA = programA.exercises[dayType] || [];
          const exercisesB = programB.exercises[dayType] || [];
          
          const onlyInA = exercisesA.filter(ex => !exercisesB.includes(ex));
          const onlyInB = exercisesB.filter(ex => !exercisesA.includes(ex));
          const inBoth = exercisesA.filter(ex => exercisesB.includes(ex));

          return (
            <View key={index} style={styles.dayTypeComparisonCard}>
              <Text style={styles.dayTypeTitle}>{dayType}</Text>
              
              <View style={styles.exerciseComparisonRow}>
                <View style={styles.exerciseColumn}>
                  <Text style={styles.exerciseColumnTitle}>{programA.name}</Text>
                  {exercisesA.length === 0 ? (
                    <Text style={styles.noExercisesText}>No exercises</Text>
                  ) : (
                    exercisesA.map((ex, i) => (
                      <View key={i} style={styles.exerciseItem}>
                        <IconSymbol
                          ios_icon_name={inBoth.includes(ex) ? 'checkmark.circle.fill' : (onlyInA.includes(ex) ? 'plus.circle.fill' : 'circle.fill')}
                          android_material_icon_name={inBoth.includes(ex) ? 'check_circle' : (onlyInA.includes(ex) ? 'add_circle' : 'circle')}
                          size={16}
                          color={inBoth.includes(ex) ? colors.success : (onlyInA.includes(ex) ? colors.primary : colors.textSecondary)}
                        />
                        <Text style={[
                          styles.exerciseText,
                          onlyInA.includes(ex) && styles.exerciseTextHighlight,
                        ]}>
                          {ex}
                        </Text>
                      </View>
                    ))
                  )}
                </View>

                <View style={styles.exerciseColumn}>
                  <Text style={styles.exerciseColumnTitle}>{programB.name}</Text>
                  {exercisesB.length === 0 ? (
                    <Text style={styles.noExercisesText}>No exercises</Text>
                  ) : (
                    exercisesB.map((ex, i) => (
                      <View key={i} style={styles.exerciseItem}>
                        <IconSymbol
                          ios_icon_name={inBoth.includes(ex) ? 'checkmark.circle.fill' : (onlyInB.includes(ex) ? 'plus.circle.fill' : 'circle.fill')}
                          android_material_icon_name={inBoth.includes(ex) ? 'check_circle' : (onlyInB.includes(ex) ? 'add_circle' : 'circle')}
                          size={16}
                          color={inBoth.includes(ex) ? colors.success : (onlyInB.includes(ex) ? colors.secondary : colors.textSecondary)}
                        />
                        <Text style={[
                          styles.exerciseText,
                          onlyInB.includes(ex) && styles.exerciseTextHighlight,
                        ]}>
                          {ex}
                        </Text>
                      </View>
                    ))
                  )}
                </View>
              </View>
            </View>
          );
        })}
      </View>
    );
  };

  const styles = createStyles(colors);

  if (!programA) {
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
          <Text style={styles.headerTitle}>Program Not Found</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>Program A could not be found.</Text>
        </View>
      </SafeAreaView>
    );
  }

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
        <Text style={styles.headerTitle}>Compare Programs</Text>
        <View style={{ width: 24 }} />
      </View>

      {!programB ? (
        <View style={styles.selectProgramPrompt}>
          <IconSymbol
            ios_icon_name="arrow.left.arrow.right.circle.fill"
            android_material_icon_name="compare_arrows"
            size={64}
            color={colors.primary}
          />
          <Text style={styles.selectProgramTitle}>Select a program to compare</Text>
          <Text style={styles.selectProgramSubtitle}>
            Comparing: {programA.name}
          </Text>
          <TouchableOpacity
            style={styles.selectProgramButton}
            onPress={() => setShowProgramSelector(true)}
          >
            <Text style={styles.selectProgramButtonText}>Choose Program B</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Program Headers */}
          <View style={styles.programHeadersContainer}>
            <View style={styles.programHeaderCard}>
              <Text style={styles.programHeaderLabel}>Program A</Text>
              <Text style={styles.programHeaderName}>{programA.name}</Text>
              <View style={styles.programHeaderBadge}>
                <Text style={styles.programHeaderBadgeText}>
                  {programA.isCustom ? 'Custom' : 'Built-In'}
                </Text>
              </View>
            </View>

            <View style={styles.programHeaderCard}>
              <Text style={styles.programHeaderLabel}>Program B</Text>
              <Text style={styles.programHeaderName}>{programB.name}</Text>
              <View style={styles.programHeaderBadge}>
                <Text style={styles.programHeaderBadgeText}>
                  {programB.isCustom ? 'Custom' : 'Built-In'}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.changeProgramButton}
                onPress={() => setShowProgramSelector(true)}
              >
                <Text style={styles.changeProgramButtonText}>Change</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Side-by-Side Comparison */}
          <View style={styles.comparisonCard}>
            <Text style={styles.sectionTitle}>Program Overview</Text>
            
            <View style={styles.comparisonRow}>
              <Text style={styles.comparisonLabel}>Duration</Text>
              <Text style={styles.comparisonValueA}>{programA.weeks} weeks</Text>
              <Text style={styles.comparisonValueB}>{programB.weeks} weeks</Text>
            </View>

            <View style={styles.comparisonRow}>
              <Text style={styles.comparisonLabel}>Days/Week</Text>
              <Text style={styles.comparisonValueA}>{programA.daysPerWeek}</Text>
              <Text style={styles.comparisonValueB}>{programB.daysPerWeek}</Text>
            </View>

            <View style={styles.comparisonRow}>
              <Text style={styles.comparisonLabel}>Working Days</Text>
              <Text style={styles.comparisonValueA}>{programA.workingDays}</Text>
              <Text style={styles.comparisonValueB}>{programB.workingDays}</Text>
            </View>

            <View style={styles.comparisonRow}>
              <Text style={styles.comparisonLabel}>Activation Days</Text>
              <Text style={styles.comparisonValueA}>{programA.activationDays}</Text>
              <Text style={styles.comparisonValueB}>{programB.activationDays}</Text>
            </View>

            <View style={styles.comparisonRow}>
              <Text style={styles.comparisonLabel}>Total Exercises</Text>
              <Text style={styles.comparisonValueA}>{programA.totalExercises}</Text>
              <Text style={styles.comparisonValueB}>{programB.totalExercises}</Text>
            </View>
          </View>

          {/* Methods Used */}
          <View style={styles.comparisonCard}>
            <Text style={styles.sectionTitle}>Training Methods</Text>
            
            <View style={styles.methodsComparisonRow}>
              <View style={styles.methodsColumn}>
                <Text style={styles.methodsColumnTitle}>{programA.name}</Text>
                <View style={styles.methodsGrid}>
                  {programA.methods.map((method, index) => (
                    <View key={index} style={styles.methodBadge}>
                      <Text style={styles.methodBadgeText}>{method}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.methodsColumn}>
                <Text style={styles.methodsColumnTitle}>{programB.name}</Text>
                <View style={styles.methodsGrid}>
                  {programB.methods.map((method, index) => (
                    <View key={index} style={styles.methodBadge}>
                      <Text style={styles.methodBadgeText}>{method}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          </View>

          {/* Volume Chart */}
          {renderVolumeChart()}

          {/* Exercise Comparison */}
          {renderExerciseComparison()}
        </ScrollView>
      )}

      {renderProgramSelector()}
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
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    backButton: {
      padding: 8,
    },
    headerTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: colors.text,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      padding: 16,
      paddingBottom: 120,
    },
    emptyState: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 40,
    },
    emptyStateText: {
      fontSize: 16,
      color: colors.textSecondary,
      textAlign: 'center',
    },
    selectProgramPrompt: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 40,
      gap: 16,
    },
    selectProgramTitle: {
      fontSize: 24,
      fontWeight: '700',
      color: colors.text,
      textAlign: 'center',
    },
    selectProgramSubtitle: {
      fontSize: 16,
      color: colors.textSecondary,
      textAlign: 'center',
    },
    selectProgramButton: {
      backgroundColor: colors.primary,
      paddingHorizontal: 32,
      paddingVertical: 16,
      borderRadius: 12,
      marginTop: 16,
    },
    selectProgramButtonText: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.card,
    },
    programHeadersContainer: {
      flexDirection: 'row',
      gap: 12,
      marginBottom: 16,
    },
    programHeaderCard: {
      flex: 1,
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
      elevation: 3,
    },
    programHeaderLabel: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.textSecondary,
      marginBottom: 4,
    },
    programHeaderName: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 8,
    },
    programHeaderBadge: {
      backgroundColor: colors.primary + '20',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 6,
      alignSelf: 'flex-start',
    },
    programHeaderBadgeText: {
      fontSize: 11,
      fontWeight: '600',
      color: colors.primary,
    },
    changeProgramButton: {
      marginTop: 8,
      paddingVertical: 6,
      paddingHorizontal: 12,
      backgroundColor: colors.background,
      borderRadius: 6,
      alignSelf: 'flex-start',
    },
    changeProgramButtonText: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.primary,
    },
    comparisonCard: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
      elevation: 3,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '800',
      color: colors.text,
      marginBottom: 16,
    },
    sectionSubtitle: {
      fontSize: 13,
      color: colors.textSecondary,
      marginBottom: 12,
      lineHeight: 18,
    },
    comparisonRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    comparisonLabel: {
      flex: 1,
      fontSize: 14,
      fontWeight: '600',
      color: colors.text,
    },
    comparisonValueA: {
      width: 80,
      fontSize: 14,
      fontWeight: '700',
      color: colors.primary,
      textAlign: 'center',
    },
    comparisonValueB: {
      width: 80,
      fontSize: 14,
      fontWeight: '700',
      color: colors.secondary,
      textAlign: 'center',
    },
    methodsComparisonRow: {
      flexDirection: 'row',
      gap: 12,
    },
    methodsColumn: {
      flex: 1,
    },
    methodsColumnTitle: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.textSecondary,
      marginBottom: 8,
    },
    methodsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    methodBadge: {
      backgroundColor: colors.accent + '20',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 6,
    },
    methodBadgeText: {
      fontSize: 11,
      fontWeight: '600',
      color: colors.accent,
    },
    volumeChartContainer: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
      elevation: 3,
    },
    volumeRow: {
      marginBottom: 16,
    },
    muscleLabel: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 8,
    },
    volumeBarsContainer: {
      gap: 6,
    },
    volumeBarRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    volumeBar: {
      height: 24,
      borderRadius: 4,
      minWidth: 2,
    },
    volumeBarA: {
      backgroundColor: colors.primary,
    },
    volumeBarB: {
      backgroundColor: colors.secondary,
    },
    volumeValue: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.textSecondary,
      width: 40,
    },
    volumeLegend: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 24,
      marginTop: 16,
      paddingTop: 16,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    volumeLegendItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    volumeLegendColor: {
      width: 16,
      height: 16,
      borderRadius: 4,
    },
    volumeLegendText: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.text,
    },
    exerciseComparisonContainer: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
      elevation: 3,
    },
    dayTypeComparisonCard: {
      marginBottom: 20,
      paddingBottom: 20,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    dayTypeTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 12,
    },
    exerciseComparisonRow: {
      flexDirection: 'row',
      gap: 12,
    },
    exerciseColumn: {
      flex: 1,
    },
    exerciseColumnTitle: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.textSecondary,
      marginBottom: 8,
    },
    exerciseItem: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 6,
      marginBottom: 6,
    },
    exerciseText: {
      flex: 1,
      fontSize: 12,
      color: colors.text,
      lineHeight: 18,
    },
    exerciseTextHighlight: {
      fontWeight: '700',
    },
    noExercisesText: {
      fontSize: 12,
      color: colors.textSecondary,
      fontStyle: 'italic',
    },
    modalContainer: {
      flex: 1,
      backgroundColor: colors.background,
      paddingTop: Platform.OS === 'android' ? 48 : 0,
    },
    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    modalCloseButton: {
      padding: 8,
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
    },
    modalScrollView: {
      flex: 1,
    },
    modalScrollContent: {
      padding: 16,
      paddingBottom: 120,
    },
    programSelectorCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      gap: 12,
      boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
      elevation: 3,
    },
    programSelectorCardDisabled: {
      opacity: 0.5,
    },
    programSelectorIcon: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.background,
      justifyContent: 'center',
      alignItems: 'center',
    },
    programSelectorName: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 4,
    },
    programSelectorNameDisabled: {
      color: colors.textSecondary,
    },
    programSelectorDisabledText: {
      fontSize: 12,
      color: colors.textSecondary,
    },
  });
}
