
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeColors } from '@/styles/commonStyles';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useBFRStorage } from '@/hooks/useBFRStorage';
import { exercises } from '@/data/exercises';
import { bfrExerciseLinks } from '@/data/bfrExerciseLinks';
import { bfrSessionTemplates } from '@/data/bfrSessionTemplates';
import { IconSymbol } from '@/components/IconSymbol';
import { BFRLimbUsed } from '@/types/bfr';

interface SetData {
  weight: string;
  reps: string;
  rpe: string;
  completed: boolean;
}

interface ExerciseSetData {
  exercise_template_id: string;
  sets: SetData[];
}

export default function BFRSessionRunnerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const colors = useThemeColors();
  const { bfrProfile, saveBFRSessionLog, saveBFRSetLog } = useBFRStorage();

  const sessionTemplate = bfrSessionTemplates.find(t => t.id === id);

  const [exerciseSets, setExerciseSets] = useState<ExerciseSetData[]>([]);
  const [sessionStartTime, setSessionStartTime] = useState<Date>(new Date());
  const [tightnessLevel, setTightnessLevel] = useState('');
  const [notes, setNotes] = useState('');
  const [restTimerVisible, setRestTimerVisible] = useState(false);
  const [restTimeRemaining, setRestTimeRemaining] = useState(30);

  // Get exercises for this session template
  const sessionExercises = bfrExerciseLinks
    .filter(link => link.session_template_id === id)
    .sort((a, b) => a.order_index - b.order_index)
    .map(link => exercises.find(ex => ex.id === link.exercise_template_id))
    .filter(ex => ex !== undefined);

  useEffect(() => {
    if (sessionTemplate) {
      initializeSession();
    }
  }, [sessionTemplate, initializeSession]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (restTimerVisible && restTimeRemaining > 0) {
      interval = setInterval(() => {
        setRestTimeRemaining(prev => {
          if (prev <= 1) {
            setRestTimerVisible(false);
            return 30;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [restTimerVisible, restTimeRemaining]);

  const initializeSession = () => {
    const initialSets: ExerciseSetData[] = sessionExercises.map(exercise => {
      const sets: SetData[] = [];
      // Default to 4 sets for BFR (30-15-15-15 protocol)
      for (let i = 0; i < 4; i++) {
        sets.push({
          weight: '',
          reps: i === 0 ? '30' : '15',
          rpe: '',
          completed: false,
        });
      }
      return {
        exercise_template_id: exercise!.id,
        sets,
      };
    });
    setExerciseSets(initialSets);
  };

  const handleSetChange = (
    exerciseId: string,
    setIndex: number,
    field: 'weight' | 'reps' | 'rpe',
    value: string
  ) => {
    setExerciseSets(prev =>
      prev.map(exSet => {
        if (exSet.exercise_template_id === exerciseId) {
          const updatedSets = exSet.sets.map((set, idx) => {
            if (idx === setIndex) {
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

  const handleToggleSetComplete = (exerciseId: string, setIndex: number) => {
    setExerciseSets(prev =>
      prev.map(exSet => {
        if (exSet.exercise_template_id === exerciseId) {
          const updatedSets = exSet.sets.map((set, idx) => {
            if (idx === setIndex) {
              return { ...set, completed: !set.completed };
            }
            return set;
          });
          return { ...exSet, sets: updatedSets };
        }
        return exSet;
      })
    );

    // Start rest timer after completing a set
    startRestTimer();
  };

  const startRestTimer = () => {
    setRestTimeRemaining(30);
    setRestTimerVisible(true);
  };

  const handleCancelSession = () => {
    Alert.alert(
      'Cancel Session?',
      'Are you sure you want to cancel this BFR session? Your progress will not be saved.',
      [
        { text: 'Continue Session', style: 'cancel' },
        {
          text: 'Cancel Session',
          style: 'destructive',
          onPress: () => router.back(),
        },
      ]
    );
  };

  const handleFinishSession = async () => {
    if (!sessionTemplate || !bfrProfile) {
      Alert.alert('Error', 'Session template or profile not found.');
      return;
    }

    const sessionEndTime = new Date();
    const durationMinutes = Math.round(
      (sessionEndTime.getTime() - sessionStartTime.getTime()) / 60000
    );

    // Determine limb used based on focus area
    let limbUsed: BFRLimbUsed = 'Upper';
    if (sessionTemplate.focus_area === 'Lower') {
      limbUsed = 'Lower';
    } else if (sessionTemplate.focus_area === 'Full Body') {
      limbUsed = 'Both';
    }

    // Create session log
    const sessionLogId = `bfr_session_${Date.now()}`;
    await saveBFRSessionLog({
      id: sessionLogId,
      session_template_id: sessionTemplate.id,
      started_at: sessionStartTime,
      completed_at: sessionEndTime,
      duration_minutes: durationMinutes,
      limb_used: limbUsed,
      perceived_tightness_rating: parseInt(tightnessLevel, 10) || 0,
      overall_difficulty_rating: 0,
      notes: notes,
      completed: true,
    });

    // Save all set logs
    for (const exSet of exerciseSets) {
      for (let i = 0; i < exSet.sets.length; i++) {
        const set = exSet.sets[i];
        if (set.completed) {
          await saveBFRSetLog({
            id: `bfr_set_${Date.now()}_${exSet.exercise_template_id}_${i}`,
            bfr_session_log_id: sessionLogId,
            exercise_template_id: exSet.exercise_template_id,
            set_index: i + 1,
            weight_used: parseFloat(set.weight) || 0,
            reps_done: parseInt(set.reps, 10) || 0,
            rpe: parseInt(set.rpe, 10) || 0,
            completed: true,
          });
        }
      }
    }

    Alert.alert(
      'Session Complete! 💪',
      `Great work! Your BFR session has been logged.\n\nDuration: ${durationMinutes} minutes`,
      [
        {
          text: 'OK',
          onPress: () => router.push('/(tabs)/bfr'),
        },
      ]
    );
  };

  const getGoalColor = (goalType: string) => {
    switch (goalType) {
      case 'Hypertrophy':
        return colors.hypertrophy;
      case 'Conditioning':
        return colors.conditioning;
      case 'Deload':
        return colors.deload;
      case 'RehabStyle':
        return colors.rehab;
      default:
        return colors.primary;
    }
  };

  if (!sessionTemplate) {
    return (
      <SafeAreaView style={createStyles(colors).container} edges={['top']}>
        <View style={createStyles(colors).errorContainer}>
          <Text style={createStyles(colors).errorText}>Session template not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const totalSets = exerciseSets.reduce((sum, exSet) => sum + exSet.sets.length, 0);
  const completedSets = exerciseSets.reduce(
    (sum, exSet) => sum + exSet.sets.filter(s => s.completed).length,
    0
  );

  const styles = createStyles(colors);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.headerBar}>
        <TouchableOpacity style={styles.backButton} onPress={handleCancelSession}>
          <IconSymbol
            ios_icon_name="xmark"
            android_material_icon_name="close"
            size={24}
            color={colors.text}
          />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>{sessionTemplate.name}</Text>
          <Text style={styles.headerSubtitle}>BFR Session</Text>
        </View>
        <View style={styles.headerRight} />
      </View>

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
                  backgroundColor: getGoalColor(sessionTemplate.goal_type),
                },
              ]}
            />
          </View>
        </View>

        <View style={[styles.infoCard, { borderLeftColor: getGoalColor(sessionTemplate.goal_type) }]}>
          <View style={styles.infoHeader}>
            <IconSymbol
              ios_icon_name="info.circle.fill"
              android_material_icon_name="info"
              size={24}
              color={getGoalColor(sessionTemplate.goal_type)}
            />
            <Text style={styles.infoTitle}>Session Guidelines</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Load:</Text>
            <Text style={styles.infoValue}>{sessionTemplate.recommended_load_notes}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Tightness:</Text>
            <Text style={styles.infoValue}>{sessionTemplate.perceived_tightness_target}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Pattern:</Text>
            <Text style={styles.infoValue}>{sessionTemplate.work_rest_pattern}</Text>
          </View>
        </View>

        <View style={styles.tightnessCard}>
          <Text style={styles.tightnessLabel}>Perceived Tightness (1-10)</Text>
          <TextInput
            style={styles.tightnessInput}
            value={tightnessLevel}
            onChangeText={setTightnessLevel}
            keyboardType="numeric"
            placeholder="Rate 1-10"
            placeholderTextColor={colors.textSecondary}
          />
        </View>

        <View style={styles.exercisesSection}>
          <Text style={styles.sectionTitle}>Exercises</Text>

          {sessionExercises.map((exercise, index) => {
            if (!exercise) return null;

            const exSet = exerciseSets.find(es => es.exercise_template_id === exercise.id);
            if (!exSet) return null;

            return (
              <View key={index} style={styles.exerciseCard}>
                <View style={styles.exerciseHeader}>
                  <View style={styles.exerciseImageContainer}>
                    <IconSymbol
                      ios_icon_name="figure.strengthtraining.traditional"
                      android_material_icon_name="fitness_center"
                      size={36}
                      color={getGoalColor(sessionTemplate.goal_type)}
                    />
                  </View>
                  <View style={styles.exerciseHeaderInfo}>
                    <Text style={styles.exerciseName}>{exercise.name}</Text>
                    <Text style={styles.exerciseMuscle}>{exercise.primary_muscle_group}</Text>
                  </View>
                </View>

                {/* Sets, Reps, Rest Info with Colored Icons */}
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
                    <Text style={[styles.metricValue, { color: colors.success }]}>4</Text>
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
                    <Text style={[styles.metricValue, { color: colors.error }]}>30-15-15-15</Text>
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
                    <Text style={[styles.metricValue, { color: colors.primary }]}>30-45s</Text>
                  </View>
                </View>

                <View style={styles.setsContainer}>
                  {exSet.sets.map((set, setIndex) => (
                    <View key={setIndex} style={styles.setRow}>
                      <Text style={styles.setLabel}>Set {setIndex + 1}</Text>

                      <View style={styles.setInputs}>
                        <View style={styles.setInputGroup}>
                          <TextInput
                            style={styles.setInput}
                            value={set.weight}
                            onChangeText={text =>
                              handleSetChange(exercise.id, setIndex, 'weight', text)
                            }
                            keyboardType="numeric"
                            placeholder="0"
                            placeholderTextColor={colors.textSecondary}
                          />
                          <Text style={styles.setInputUnit}>kg</Text>
                        </View>

                        <Text style={styles.setInputSeparator}>×</Text>

                        <View style={styles.setInputGroup}>
                          <TextInput
                            style={styles.setInput}
                            value={set.reps}
                            onChangeText={text =>
                              handleSetChange(exercise.id, setIndex, 'reps', text)
                            }
                            keyboardType="numeric"
                            placeholder={setIndex === 0 ? '30' : '15'}
                            placeholderTextColor={colors.textSecondary}
                          />
                          <Text style={styles.setInputUnit}>reps</Text>
                        </View>

                        <View style={styles.setInputGroup}>
                          <TextInput
                            style={styles.setInput}
                            value={set.rpe}
                            onChangeText={text =>
                              handleSetChange(exercise.id, setIndex, 'rpe', text)
                            }
                            keyboardType="numeric"
                            placeholder="RPE"
                            placeholderTextColor={colors.textSecondary}
                          />
                        </View>
                      </View>

                      <TouchableOpacity
                        style={styles.setCheckButton}
                        onPress={() => handleToggleSetComplete(exercise.id, setIndex)}
                      >
                        <IconSymbol
                          ios_icon_name={set.completed ? 'checkmark.circle.fill' : 'circle'}
                          android_material_icon_name={
                            set.completed ? 'check_circle' : 'radio_button_unchecked'
                          }
                          size={32}
                          color={set.completed ? colors.success : colors.textSecondary}
                        />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.notesCard}>
          <Text style={styles.notesLabel}>Session Notes (Optional)</Text>
          <TextInput
            style={styles.notesInput}
            value={notes}
            onChangeText={setNotes}
            placeholder="How did the session feel? Any observations?"
            placeholderTextColor={colors.textSecondary}
            multiline
            numberOfLines={4}
          />
        </View>

        <TouchableOpacity
          style={[
            styles.finishButton,
            completedSets === totalSets && styles.finishButtonActive,
          ]}
          onPress={handleFinishSession}
        >
          <IconSymbol
            ios_icon_name="checkmark.circle.fill"
            android_material_icon_name="check_circle"
            size={24}
            color={colors.card}
          />
          <Text style={styles.finishButtonText}>Finish Session</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Rest Timer Modal */}
      <Modal visible={restTimerVisible} transparent={true} animationType="fade">
        <View style={styles.timerOverlay}>
          <View style={styles.timerContent}>
            <IconSymbol
              ios_icon_name="timer"
              android_material_icon_name="timer"
              size={48}
              color={colors.primary}
            />
            <Text style={styles.timerTitle}>Rest Timer</Text>
            <Text style={styles.timerValue}>{restTimeRemaining}s</Text>
            <TouchableOpacity
              style={styles.timerButton}
              onPress={() => setRestTimerVisible(false)}
            >
              <Text style={styles.timerButtonText}>Skip</Text>
            </TouchableOpacity>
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
    headerRight: {
      width: 40,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      padding: 16,
      paddingBottom: 100,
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
      borderRadius: 5,
    },
    infoCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 20,
      marginBottom: 16,
      boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.08)',
      elevation: 4,
      borderLeftWidth: 4,
    },
    infoHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginBottom: 16,
    },
    infoTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
    },
    infoRow: {
      flexDirection: 'row',
      marginBottom: 10,
    },
    infoLabel: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.textSecondary,
      width: 90,
    },
    infoValue: {
      flex: 1,
      fontSize: 14,
      color: colors.text,
      lineHeight: 20,
    },
    tightnessCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 20,
      marginBottom: 16,
      boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.08)',
      elevation: 4,
    },
    tightnessLabel: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 12,
    },
    tightnessInput: {
      backgroundColor: colors.background,
      borderRadius: 12,
      padding: 16,
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
      borderWidth: 1.5,
      borderColor: colors.border,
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
      fontSize: 14,
      fontWeight: '800',
    },
    setsContainer: {
      gap: 10,
    },
    setRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.background,
      padding: 14,
      borderRadius: 12,
      gap: 12,
    },
    setLabel: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.text,
      width: 55,
    },
    setInputs: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    setInputGroup: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      borderRadius: 10,
      paddingHorizontal: 8,
      borderWidth: 1.5,
      borderColor: colors.border,
    },
    setInput: {
      flex: 1,
      fontSize: 15,
      fontWeight: '700',
      color: colors.text,
      paddingVertical: 8,
      textAlign: 'center',
    },
    setInputUnit: {
      fontSize: 11,
      color: colors.textSecondary,
      fontWeight: '600',
      marginLeft: 2,
    },
    setInputSeparator: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.textSecondary,
    },
    setCheckButton: {
      padding: 4,
    },
    notesCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 20,
      marginBottom: 16,
      boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.08)',
      elevation: 4,
    },
    notesLabel: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 12,
    },
    notesInput: {
      backgroundColor: colors.background,
      borderRadius: 12,
      padding: 16,
      fontSize: 15,
      color: colors.text,
      borderWidth: 1.5,
      borderColor: colors.border,
      minHeight: 100,
      textAlignVertical: 'top',
    },
    finishButton: {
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
    finishButtonActive: {
      opacity: 1,
      backgroundColor: colors.success,
      boxShadow: '0px 4px 12px rgba(16, 185, 129, 0.4)',
    },
    finishButtonText: {
      color: colors.card,
      fontSize: 18,
      fontWeight: '800',
    },
    timerOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    timerContent: {
      backgroundColor: colors.card,
      borderRadius: 24,
      padding: 40,
      alignItems: 'center',
      gap: 16,
      boxShadow: '0px 8px 24px rgba(0, 0, 0, 0.2)',
      elevation: 8,
    },
    timerTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: colors.text,
    },
    timerValue: {
      fontSize: 56,
      fontWeight: '800',
      color: colors.primary,
    },
    timerButton: {
      backgroundColor: colors.primary,
      paddingHorizontal: 32,
      paddingVertical: 12,
      borderRadius: 12,
    },
    timerButtonText: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.card,
    },
  });
}
