
import React, { useState } from 'react';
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
import { getTrainingProgramById, TrainingProgram } from '@/data/trainingPrograms';
import { useWorkoutStorage } from '@/hooks/useWorkoutStorage';
import { trainingStyles } from '@/data/trainingStyles';
import { getMonsterWeekPlan } from '@/data/monsterWeekPlan';
import { UserProgram, MuscleGroup } from '@/types/workout';
import { exercises } from '@/data/exercises';
import { MethodCyclePreview } from '@/components/MethodCyclePreview';
import { twoTwoTwoProgram } from '@/data/programs/twoTwoTwoProgram';
import {
  buildProgramMethodTimeline,
  buildCustomProgramMethodTimeline,
  buildProgramWeeklyMethodBreakdown,
  buildCustomProgramWeeklyMethodBreakdown,
} from '@/utils/methodCycleHelpers';

export default function ProgramPreviewScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const params = useLocalSearchParams();
  const programId = params.programId as string | undefined;
  
  const {
    userSettings,
    updateSelectedProgram,
    updateSelectedProgramType,
    updateCurrentWeek,
    updateCurrentDayType,
    getUserProgram,
    saveUserProgram,
    isPremiumUser,
  } = useWorkoutStorage();

  const [isActivating, setIsActivating] = useState(false);
  const [showWeeklyBreakdown, setShowWeeklyBreakdown] = useState(false);
  const [showActivationModal, setShowActivationModal] = useState(false);

  // Create styles early so they can be used in early returns
  const styles = createStyles(colors);

  // Check if programId is undefined
  if (!programId) {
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
          <Text style={styles.emptyStateText}>No program ID provided.</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Determine if this is a built-in or custom program
  const isCustomProgram = programId.startsWith('custom_') || programId.startsWith('auto_');
  const is222Program = programId === '222-program';
  const program: TrainingProgram | UserProgram | undefined = isCustomProgram
    ? getUserProgram(programId)
    : getTrainingProgramById(programId);

  if (!program) {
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
          <Text style={styles.emptyStateText}>This program could not be found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const isActiveProgram = userSettings.selectedProgram === programId;
  const programName = 'isCustom' in program ? program.name : program.name;
  const programWeeks = 'isCustom' in program ? program.weeks : program.duration_weeks;
  const programType = 'isCustom' in program ? 'CUSTOM' : 'BUILT_IN';

  // Build method timeline (skip for 2-2-2 program)
  const methodTimeline = is222Program ? [] : (isCustomProgram
    ? buildCustomProgramMethodTimeline(program as UserProgram)
    : buildProgramMethodTimeline(programId, programWeeks));

  // Build weekly breakdown (skip for 2-2-2 program)
  const weeklyBreakdown = is222Program ? [] : (isCustomProgram
    ? buildCustomProgramWeeklyMethodBreakdown(program as UserProgram)
    : buildProgramWeeklyMethodBreakdown(programId, programWeeks));

  // Get day split summary
  const getDaySplitSummary = (): string => {
    if (is222Program) {
      return '2 days/week: Workout A (Tuesday), Workout B (Friday)';
    }
    
    if ('isCustom' in program) {
      // Custom program
      const weekOneDays = program.schedule.filter(d => d.week === 1 && !d.isRest);
      const dayLabels = weekOneDays.map(d => d.label);
      return `${program.daysPerWeek} days/week: ${dayLabels.join(', ')}`;
    } else {
      // Built-in program
      if (program.id === 'monster_10_modern' || program.id === 'beast_8') {
        return '4 days/week: Alternating Push/Pull/Legs';
      } else {
        return '3 days/week: Push, Pull, Legs';
      }
    }
  };

  // Get methods used
  const getMethodsUsed = (): string[] => {
    if (is222Program) {
      return ['Moderate Volume (2 sets per exercise)'];
    }
    
    if ('isCustom' in program) {
      // Custom program
      const methodIds = new Set<string>();
      program.schedule.forEach(day => {
        if (day.trainingStyleId) {
          methodIds.add(day.trainingStyleId);
        }
      });
      return Array.from(methodIds).map(id => {
        const style = trainingStyles.find(s => s.id === id);
        return style?.name || 'Unknown';
      });
    } else {
      // Built-in program - get all unique methods from all weeks
      const methodNames = new Set<string>();
      for (let week = 1; week <= program.duration_weeks; week++) {
        const pushPlan = getMonsterWeekPlan(week, 'Push');
        const pullPlan = getMonsterWeekPlan(week, 'Pull');
        const legsPlan = getMonsterWeekPlan(week, 'Legs');
        
        if (pushPlan) methodNames.add(pushPlan.style_name);
        if (pullPlan) methodNames.add(pullPlan.style_name);
        if (legsPlan) methodNames.add(legsPlan.style_name);
      }
      return Array.from(methodNames);
    }
  };

  // Get muscles trained
  const getMusclesTrained = (): MuscleGroup[] => {
    const muscles = new Set<MuscleGroup>();
    
    if (is222Program) {
      // 2-2-2 program trains full body
      muscles.add('Chest');
      muscles.add('Back');
      muscles.add('Quads');
      muscles.add('Hamstrings');
      muscles.add('Glutes');
      return Array.from(muscles);
    }
    
    if ('isCustom' in program) {
      // Custom program
      program.schedule.forEach(day => {
        day.exercises.forEach(ex => {
          const exercise = exercises.find(e => e.id === ex.exerciseId);
          if (exercise && exercise.primaryMuscles) {
            exercise.primaryMuscles.forEach(m => muscles.add(m));
          }
        });
      });
    } else {
      // Built-in program - standard muscle groups
      muscles.add('Chest');
      muscles.add('Back');
      muscles.add('Shoulders');
      muscles.add('Triceps');
      muscles.add('Biceps');
      muscles.add('Quads');
      muscles.add('Hamstrings');
      muscles.add('Calves');
      muscles.add('Glutes');
      muscles.add('Traps');
    }
    
    return Array.from(muscles);
  };

  const handleActivateProgram = async () => {
    if (isActiveProgram) {
      Alert.alert('Already Active', 'This program is already your active program.');
      return;
    }

    // Show confirmation modal
    setShowActivationModal(true);
  };

  const confirmActivation = async () => {
    setShowActivationModal(false);
    setIsActivating(true);

    try {
      // Set program as active
      await updateSelectedProgram(programId);
      await updateSelectedProgramType(programType);
      
      // Reset to week 1
      await updateCurrentWeek(1);
      
      // Set to first non-rest day
      if ('isCustom' in program) {
        const firstWorkoutDay = program.schedule.find(d => d.week === 1 && !d.isRest);
        if (firstWorkoutDay) {
          await updateCurrentDayType(firstWorkoutDay.label as any);
        }
      } else if (is222Program) {
        // For 2-2-2 program, start with "Push" (we'll use this as Workout A)
        await updateCurrentDayType('Push');
      } else {
        await updateCurrentDayType('Push');
      }

      Alert.alert(
        'Program Activated',
        `${programName} is now your active program. Head to the Today tab to start training!`,
        [
          {
            text: 'Go to Today',
            onPress: () => router.push('/(tabs)/today'),
          },
          {
            text: 'Go to Planner',
            onPress: () => router.push('/(tabs)/plan'),
          },
        ]
      );
    } catch (error) {
      console.error('Error activating program:', error);
      Alert.alert('Error', 'Failed to activate program. Please try again.');
    } finally {
      setIsActivating(false);
    }
  };

  const handleMakeCopy = async () => {
    if (!isPremiumUser) {
      Alert.alert(
        'Premium Feature',
        'Making copies of programs is a Premium feature. For now you can try it in demo mode.',
        [{ text: 'OK' }]
      );
    }

    try {
      let copiedProgram: UserProgram;

      if ('isCustom' in program) {
        // Copy custom program
        copiedProgram = {
          ...program,
          id: `custom_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          name: `${program.name} (Copy)`,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
      } else {
        // Copy built-in program to custom
        const weekOneDays: any[] = [];
        
        // Build schedule from built-in program
        for (let week = 1; week <= program.duration_weeks; week++) {
          const dayTypes: Array<'Push' | 'Pull' | 'Legs'> = ['Push', 'Pull', 'Legs'];
          
          dayTypes.forEach((dayType, index) => {
            const plan = getMonsterWeekPlan(week, dayType);
            if (plan) {
              weekOneDays.push({
                week,
                dayIndex: index * 2 + 1, // Days 1, 3, 5
                label: dayType,
                isActivation: false,
                isRest: false,
                exercises: [], // Would need to populate from workoutExercises
                trainingStyleId: plan.style_key,
              });
            }
          });

          // Add rest days
          [2, 4, 6, 7].forEach(dayIndex => {
            weekOneDays.push({
              week,
              dayIndex,
              label: 'Rest',
              isActivation: false,
              isRest: true,
              exercises: [],
              trainingStyleId: undefined,
            });
          });
        }

        copiedProgram = {
          id: `custom_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          name: `${program.name} (Copy)`,
          isCustom: true,
          weeks: program.duration_weeks,
          daysPerWeek: 3,
          schedule: weekOneDays,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
      }

      await saveUserProgram(copiedProgram);

      Alert.alert(
        'Copy Created',
        `A copy of ${programName} has been created. Would you like to view it?`,
        [
          {
            text: 'View Copy',
            onPress: () => {
              router.replace({
                pathname: '/program-preview',
                params: { programId: copiedProgram.id },
              });
            },
          },
          { text: 'Stay Here', style: 'cancel' },
        ]
      );
    } catch (error) {
      console.error('Error copying program:', error);
      Alert.alert('Error', 'Failed to copy program. Please try again.');
    }
  };

  const handleViewWeekPlan = () => {
    router.push('/(tabs)/plan');
  };

  const handleViewCalendar = () => {
    router.push('/program-calendar');
  };

  const handleViewMethods = () => {
    router.push('/training-methods');
  };

  const handleComparePrograms = () => {
    router.push({
      pathname: '/program-comparison',
      params: { programAId: programId },
    });
  };

  const daySplitSummary = getDaySplitSummary();
  const methodsUsed = getMethodsUsed();
  const musclesTrained = getMusclesTrained();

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
        <Text style={styles.headerTitle}>Program Preview</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Active Program Badge */}
        {isActiveProgram && (
          <View style={styles.activeBadge}>
            <IconSymbol
              ios_icon_name="checkmark.circle.fill"
              android_material_icon_name="check_circle"
              size={20}
              color={colors.success}
            />
            <Text style={styles.activeBadgeText}>ACTIVE PROGRAM</Text>
          </View>
        )}

        {/* Program Header */}
        <View style={styles.programHeader}>
          <View style={[styles.programIconContainer, is222Program && styles.programIconContainer222]}>
            <IconSymbol
              ios_icon_name={is222Program ? 'bolt.fill' : (programType === 'CUSTOM' ? 'star.fill' : 'figure.strengthtraining.traditional')}
              android_material_icon_name={is222Program ? 'flash_on' : (programType === 'CUSTOM' ? 'star' : 'fitness_center')}
              size={48}
              color={is222Program ? colors.accent : (programType === 'CUSTOM' ? colors.accent : colors.primary)}
            />
          </View>
          <Text style={styles.programName}>{programName}</Text>
          <View style={styles.programTypeBadge}>
            <Text style={styles.programTypeBadgeText}>
              {is222Program ? 'Quick-Fit Program' : (programType === 'CUSTOM' ? 'Custom Program' : 'Built-In Program')}
            </Text>
          </View>
        </View>

        {/* Program Info Cards */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <IconSymbol
              ios_icon_name="calendar"
              android_material_icon_name="calendar_today"
              size={20}
              color={colors.primary}
            />
            <Text style={styles.infoLabel}>Duration:</Text>
            <Text style={styles.infoValue}>
              {is222Program ? 'Year-round (52 weeks)' : `${programWeeks} weeks`}
            </Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <IconSymbol
              ios_icon_name="list.bullet"
              android_material_icon_name="list"
              size={20}
              color={colors.secondary}
            />
            <Text style={styles.infoLabel}>Day Split:</Text>
          </View>
          <Text style={styles.infoDescription}>{daySplitSummary}</Text>
        </View>

        {/* 2-2-2 Program Structure */}
        {is222Program && (
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <IconSymbol
                ios_icon_name="dumbbell.fill"
                android_material_icon_name="fitness_center"
                size={20}
                color={colors.accent}
              />
              <Text style={styles.infoLabel}>Program Structure:</Text>
            </View>
            {twoTwoTwoProgram.structure.map((workout, index) => (
              <View key={index} style={styles.workoutStructure}>
                <Text style={styles.workoutDay}>{workout.day}</Text>
                <Text style={styles.workoutFocus}>{workout.focus}</Text>
                {workout.exercises.map((exercise, exIndex) => (
                  <View key={exIndex} style={styles.exerciseRow}>
                    <Text style={styles.exerciseName}>• {exercise.name}</Text>
                    <Text style={styles.exerciseDetails}>
                      {exercise.sets} sets × {exercise.reps} reps
                      {exercise.cue && ` (${exercise.cue})`}
                    </Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        )}

        {/* 2-2-2 Program Notes */}
        {is222Program && (
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <IconSymbol
                ios_icon_name="lightbulb.fill"
                android_material_icon_name="lightbulb"
                size={20}
                color={colors.accent}
              />
              <Text style={styles.infoLabel}>Important Notes:</Text>
            </View>
            {twoTwoTwoProgram.notes.map((note, index) => (
              <Text key={index} style={styles.noteText}>• {note}</Text>
            ))}
          </View>
        )}

        {/* Method Cycle Preview (skip for 2-2-2) */}
        {!is222Program && methodTimeline.length > 0 && (
          <MethodCyclePreview
            timeline={methodTimeline}
            title="Method Cycle Preview"
            subtitle={`${methodTimeline.length} unique training methods in this program`}
            showWeekNumbers={true}
            mode="program"
          />
        )}

        {/* Weekly Method Breakdown (skip for 2-2-2) */}
        {!is222Program && weeklyBreakdown.length > 0 && (
          <View style={styles.infoCard}>
            <TouchableOpacity
              style={styles.breakdownHeader}
              onPress={() => setShowWeeklyBreakdown(!showWeeklyBreakdown)}
            >
              <View style={styles.infoRow}>
                <IconSymbol
                  ios_icon_name="calendar.badge.clock"
                  android_material_icon_name="event_note"
                  size={20}
                  color={colors.accent}
                />
                <Text style={styles.infoLabel}>Week-by-Week Method Schedule</Text>
              </View>
              <IconSymbol
                ios_icon_name={showWeeklyBreakdown ? 'chevron.up' : 'chevron.down'}
                android_material_icon_name={showWeeklyBreakdown ? 'expand_less' : 'expand_more'}
                size={20}
                color={colors.textSecondary}
              />
            </TouchableOpacity>

            {showWeeklyBreakdown && (
              <View style={styles.breakdownContent}>
                {Array.from({ length: programWeeks }, (_, i) => i + 1).map(week => {
                  const weekMethods = weeklyBreakdown.filter(b => b.week === week);
                  return (
                    <View key={week} style={styles.weekBreakdownItem}>
                      <Text style={styles.weekBreakdownTitle}>Week {week}</Text>
                      {weekMethods.map((method, index) => (
                        <View key={index} style={styles.methodBreakdownRow}>
                          <Text style={styles.methodBreakdownDayType}>{method.dayType}:</Text>
                          <Text style={styles.methodBreakdownName}>{method.methodName}</Text>
                        </View>
                      ))}
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        )}

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <IconSymbol
              ios_icon_name="flame.fill"
              android_material_icon_name="local_fire_department"
              size={20}
              color={colors.accent}
            />
            <Text style={styles.infoLabel}>Training Methods:</Text>
          </View>
          <View style={styles.methodsGrid}>
            {methodsUsed.map((method, index) => (
              <View key={index} style={styles.methodBadge}>
                <Text style={styles.methodBadgeText}>{method}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <IconSymbol
              ios_icon_name="figure.strengthtraining.traditional"
              android_material_icon_name="fitness_center"
              size={20}
              color={colors.primary}
            />
            <Text style={styles.infoLabel}>Muscles Trained:</Text>
          </View>
          <View style={styles.musclesGrid}>
            {musclesTrained.map((muscle, index) => (
              <View key={index} style={styles.muscleBadge}>
                <Text style={styles.muscleBadgeText}>{muscle}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsSection}>
          <Text style={styles.actionsSectionTitle}>Actions</Text>

          {!is222Program && (
            <React.Fragment>
              <TouchableOpacity style={styles.actionButton} onPress={handleViewWeekPlan}>
                <IconSymbol
                  ios_icon_name="calendar.badge.clock"
                  android_material_icon_name="event"
                  size={24}
                  color={colors.primary}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.actionButtonTitle}>View Week Plan</Text>
                  <Text style={styles.actionButtonDesc}>See the full weekly schedule</Text>
                </View>
                <IconSymbol
                  ios_icon_name="chevron.right"
                  android_material_icon_name="chevron_right"
                  size={20}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionButton} onPress={handleViewCalendar}>
                <IconSymbol
                  ios_icon_name="calendar"
                  android_material_icon_name="calendar_today"
                  size={24}
                  color={colors.secondary}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.actionButtonTitle}>View Calendar</Text>
                  <Text style={styles.actionButtonDesc}>See the program calendar</Text>
                </View>
                <IconSymbol
                  ios_icon_name="chevron.right"
                  android_material_icon_name="chevron_right"
                  size={20}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionButton} onPress={handleViewMethods}>
                <IconSymbol
                  ios_icon_name="book.fill"
                  android_material_icon_name="menu_book"
                  size={24}
                  color={colors.accent}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.actionButtonTitle}>View Methods</Text>
                  <Text style={styles.actionButtonDesc}>Learn about training methods</Text>
                </View>
                <IconSymbol
                  ios_icon_name="chevron.right"
                  android_material_icon_name="chevron_right"
                  size={20}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionButton} onPress={handleComparePrograms}>
                <IconSymbol
                  ios_icon_name="arrow.left.arrow.right"
                  android_material_icon_name="compare_arrows"
                  size={24}
                  color={colors.primary}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.actionButtonTitle}>Compare Programs</Text>
                  <Text style={styles.actionButtonDesc}>Compare with other programs</Text>
                </View>
                <IconSymbol
                  ios_icon_name="chevron.right"
                  android_material_icon_name="chevron_right"
                  size={20}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </React.Fragment>
          )}

          <TouchableOpacity style={styles.actionButton} onPress={handleMakeCopy}>
            <IconSymbol
              ios_icon_name="doc.on.doc"
              android_material_icon_name="content_copy"
              size={24}
              color={colors.accent}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.actionButtonTitle}>Make a Copy</Text>
              <Text style={styles.actionButtonDesc}>Create a customizable copy</Text>
            </View>
            <IconSymbol
              ios_icon_name="chevron.right"
              android_material_icon_name="chevron_right"
              size={20}
              color={colors.textSecondary}
            />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Activate Button (Fixed at bottom) */}
      {!isActiveProgram && (
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.activateButton, isActivating && styles.activateButtonDisabled]}
            onPress={handleActivateProgram}
            disabled={isActivating}
          >
            <IconSymbol
              ios_icon_name="play.circle.fill"
              android_material_icon_name="play_circle"
              size={24}
              color={colors.card}
            />
            <Text style={styles.activateButtonText}>
              {isActivating ? 'Activating...' : `Activate ${is222Program ? '2-2-2' : ''} Program`}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Activation Confirmation Modal */}
      <Modal
        visible={showActivationModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowActivationModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <IconSymbol
                ios_icon_name="exclamationmark.triangle.fill"
                android_material_icon_name="warning"
                size={48}
                color={colors.accent}
              />
              <Text style={styles.modalTitle}>Activate Program?</Text>
            </View>
            
            <Text style={styles.modalMessage}>
              Do you want to activate the {programName} as your main training plan?
              {'\n\n'}
              This will replace your current active program and reset your progress to Week 1.
            </Text>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => setShowActivationModal(false)}
              >
                <Text style={styles.modalButtonTextCancel}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonActivate]}
                onPress={confirmActivation}
              >
                <Text style={styles.modalButtonTextActivate}>Activate</Text>
              </TouchableOpacity>
            </View>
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
    activeBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: colors.success + '15',
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 12,
      marginBottom: 16,
      borderWidth: 2,
      borderColor: colors.success,
    },
    activeBadgeText: {
      fontSize: 14,
      fontWeight: '800',
      color: colors.success,
      letterSpacing: 0.5,
    },
    programHeader: {
      alignItems: 'center',
      marginBottom: 24,
    },
    programIconContainer: {
      width: 96,
      height: 96,
      borderRadius: 48,
      backgroundColor: colors.card,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 16,
      boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)',
      elevation: 4,
    },
    programIconContainer222: {
      backgroundColor: colors.accent + '20',
    },
    programName: {
      fontSize: 24,
      fontWeight: '800',
      color: colors.text,
      textAlign: 'center',
      marginBottom: 8,
    },
    programTypeBadge: {
      backgroundColor: colors.primary + '20',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 12,
    },
    programTypeBadgeText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.primary,
    },
    infoCard: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
      elevation: 3,
    },
    infoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 8,
    },
    infoLabel: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.text,
      flex: 1,
    },
    infoValue: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.primary,
    },
    infoDescription: {
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
    },
    workoutStructure: {
      backgroundColor: colors.background,
      borderRadius: 8,
      padding: 12,
      marginTop: 12,
    },
    workoutDay: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 4,
    },
    workoutFocus: {
      fontSize: 13,
      color: colors.textSecondary,
      marginBottom: 8,
    },
    exerciseRow: {
      marginBottom: 6,
    },
    exerciseName: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 2,
    },
    exerciseDetails: {
      fontSize: 13,
      color: colors.textSecondary,
      marginLeft: 12,
    },
    noteText: {
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 20,
      marginTop: 4,
    },
    breakdownHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    breakdownContent: {
      marginTop: 16,
      gap: 12,
    },
    weekBreakdownItem: {
      backgroundColor: colors.background,
      borderRadius: 8,
      padding: 12,
    },
    weekBreakdownTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 8,
    },
    methodBreakdownRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 4,
    },
    methodBreakdownDayType: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.textSecondary,
      width: 60,
    },
    methodBreakdownName: {
      fontSize: 13,
      color: colors.text,
      flex: 1,
    },
    methodsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginTop: 4,
    },
    methodBadge: {
      backgroundColor: colors.accent + '20',
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 8,
    },
    methodBadgeText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.accent,
    },
    musclesGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginTop: 4,
    },
    muscleBadge: {
      backgroundColor: colors.primary + '20',
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 8,
    },
    muscleBadgeText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.primary,
    },
    actionsSection: {
      marginTop: 12,
    },
    actionsSectionTitle: {
      fontSize: 18,
      fontWeight: '800',
      color: colors.text,
      marginBottom: 12,
    },
    actionButton: {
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
    actionButtonTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 2,
    },
    actionButtonDesc: {
      fontSize: 13,
      color: colors.textSecondary,
    },
    footer: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      padding: 20,
      paddingBottom: Platform.OS === 'ios' ? 40 : 20,
      backgroundColor: colors.card,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      boxShadow: '0px -4px 12px rgba(0, 0, 0, 0.1)',
      elevation: 8,
    },
    activateButton: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: colors.primary,
      paddingVertical: 16,
      borderRadius: 12,
      gap: 8,
      boxShadow: '0px 4px 8px rgba(41, 98, 255, 0.3)',
      elevation: 4,
    },
    activateButtonDisabled: {
      opacity: 0.6,
    },
    activateButtonText: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.card,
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
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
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
      boxShadow: '0px 8px 24px rgba(0, 0, 0, 0.3)',
      elevation: 8,
    },
    modalHeader: {
      alignItems: 'center',
      marginBottom: 20,
    },
    modalTitle: {
      fontSize: 22,
      fontWeight: '800',
      color: colors.text,
      marginTop: 12,
      textAlign: 'center',
    },
    modalMessage: {
      fontSize: 15,
      color: colors.textSecondary,
      lineHeight: 22,
      textAlign: 'center',
      marginBottom: 24,
    },
    modalButtons: {
      flexDirection: 'row',
      gap: 12,
    },
    modalButton: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    modalButtonCancel: {
      backgroundColor: colors.background,
      borderWidth: 2,
      borderColor: colors.border,
    },
    modalButtonActivate: {
      backgroundColor: colors.primary,
      boxShadow: '0px 4px 8px rgba(41, 98, 255, 0.3)',
      elevation: 4,
    },
    modalButtonTextCancel: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
    },
    modalButtonTextActivate: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.card,
    },
  });
}
