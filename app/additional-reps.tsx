
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Platform,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useThemeColors } from '@/styles/commonStyles';
import { useWorkoutStorage } from '@/hooks/useWorkoutStorage';
import { useBFRStorage } from '@/hooks/useBFRStorage';
import { IconSymbol } from '@/components/IconSymbol';
import { getActivationExercises } from '@/data/activationExercises';
import { getAbsExercisesForWorkout } from '@/utils/absHelpers';
import { bfrExercises } from '@/data/bfrExercises';
import { getTrainingProgram } from '@/data/trainingPrograms';
import * as Haptics from 'expo-haptics';

interface ActivationSetData {
  set_index: number;
  reps: string;
  weight: string;
  completed: boolean;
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

export default function AdditionalRepsScreen() {
  const { workoutId } = useLocalSearchParams<{ workoutId: string }>();
  const router = useRouter();
  const colors = useThemeColors();
  const { userSettings, absWorkoutLogs, saveAbsWorkoutLog } = useWorkoutStorage();
  const { bfrIntegrationPreference } = useBFRStorage();

  const [activationExercises, setActivationExercises] = useState<any[]>([]);
  const [activationSets, setActivationSets] = useState<{ [key: string]: ActivationSetData[] }>({});
  const [absExercises, setAbsExercises] = useState<any[]>([]);
  const [absUseWeight, setAbsUseWeight] = useState<{ [key: string]: boolean }>({});
  const [absSets, setAbsSets] = useState<{ [key: string]: AbsSetData[] }>({});
  const [optionalBFRExercises, setOptionalBFRExercises] = useState<any[]>([]);
  const [optionalBFRSets, setOptionalBFRSets] = useState<{ [key: string]: BFRSetData[] }>({});

  const parseWorkoutId = (id: string): { weekNumber: number; dayType: 'Push' | 'Pull' | 'Legs' } | null => {
    const match = id.match(/^w(\d+)_(push|pull|legs)$/i);
    if (!match) return null;
    
    const weekNumber = parseInt(match[1], 10);
    const dayTypeRaw = match[2];
    const dayType = dayTypeRaw.charAt(0).toUpperCase() + dayTypeRaw.slice(1).toLowerCase() as 'Push' | 'Pull' | 'Legs';
    
    return { weekNumber, dayType };
  };

  const parsedWorkout = workoutId ? parseWorkoutId(workoutId) : null;

  // Get current program to check for activation sets
  const currentProgram = userSettings.selectedProgram ? getTrainingProgram(userSettings.selectedProgram) : null;
  const hasActivationSets = currentProgram?.has_activation_sets || false;

  useEffect(() => {
    if (!parsedWorkout) return;

    console.log('=== LOADING ADDITIONAL EXERCISES ===');
    console.log('Workout ID:', workoutId);
    console.log('Parsed Workout:', parsedWorkout);

    // Load activation exercises
    if (hasActivationSets && (parsedWorkout.dayType === 'Push' || parsedWorkout.dayType === 'Legs')) {
      const activationExs = getActivationExercises(parsedWorkout.dayType, parsedWorkout.weekNumber);
      console.log('Loaded activation exercises:', activationExs.map(e => e.name));
      setActivationExercises(activationExs);

      const setsData: { [key: string]: ActivationSetData[] } = {};
      activationExs.forEach(ex => {
        setsData[ex.id] = [
          { set_index: 1, reps: '12', weight: '0', completed: false },
          { set_index: 2, reps: '12', weight: '0', completed: false },
          { set_index: 3, reps: '12', weight: '0', completed: false },
        ];
      });
      setActivationSets(setsData);
    }

    // Load abs exercises
    const weekNumber = parsedWorkout.weekNumber;
    const usedAbsLogs = absWorkoutLogs.filter(log => log.week_number === weekNumber);
    const usedExerciseIds = usedAbsLogs.map(log => log.abs_exercise_id);
    const selectedAbs = getAbsExercisesForWorkout(
      workoutId!,
      userSettings.abs_schedule_mode,
      usedExerciseIds
    );
    console.log('Loaded abs exercises:', selectedAbs.map(e => e.name));
    setAbsExercises(selectedAbs);

    const weightTracking: { [key: string]: boolean } = {};
    const absSetsData: { [key: string]: AbsSetData[] } = {};
    selectedAbs.forEach(ex => {
      weightTracking[ex.id] = false;
      absSetsData[ex.id] = [
        { set_index: 1, reps: '12', weight: '0', completed: false },
        { set_index: 2, reps: '12', weight: '0', completed: false },
        { set_index: 3, reps: '12', weight: '0', completed: false },
      ];
    });
    setAbsUseWeight(weightTracking);
    setAbsSets(absSetsData);

    // Load optional BFR exercises
    if (bfrIntegrationPreference.mode !== 'OFF') {
      let bfrExs: any[] = [];
      
      if (parsedWorkout.dayType === 'Push') {
        bfrExs = bfrExercises.filter(ex => 
          ex.body_focus === 'upper_body' || ex.body_focus === 'arms'
        ).slice(0, 3);
      } else if (parsedWorkout.dayType === 'Pull') {
        bfrExs = bfrExercises.filter(ex => 
          ex.body_focus === 'upper_body' || ex.body_focus === 'arms'
        ).slice(0, 3);
      } else if (parsedWorkout.dayType === 'Legs') {
        bfrExs = bfrExercises.filter(ex => 
          ex.body_focus === 'legs'
        ).slice(0, 3);
      }
      
      console.log('Loaded optional BFR exercises:', bfrExs.map(e => e.name));
      setOptionalBFRExercises(bfrExs);

      const bfrSetsData: { [key: string]: BFRSetData[] } = {};
      bfrExs.forEach(ex => {
        bfrSetsData[ex.id] = [
          { set_index: 1, reps: '30', weight: '0', completed: false },
          { set_index: 2, reps: '15', weight: '0', completed: false },
          { set_index: 3, reps: '15', weight: '0', completed: false },
          { set_index: 4, reps: '15', weight: '0', completed: false },
        ];
      });
      setOptionalBFRSets(bfrSetsData);
    }

    console.log('=== ADDITIONAL EXERCISES LOADED ===');
  }, [workoutId, parsedWorkout, hasActivationSets, bfrIntegrationPreference.mode]);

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
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleFinish = async () => {
    if (!parsedWorkout) return;

    // Save abs workout logs
    for (const absEx of absExercises) {
      await saveAbsWorkoutLog({
        user_id: userSettings.user_id,
        workout_day_id: workoutId!,
        abs_exercise_id: absEx.id,
        week_number: parsedWorkout.weekNumber,
        completed: true,
        used_weight: absUseWeight[absEx.id] || false,
      });
    }

    Alert.alert(
      'Additional Exercises Complete! 💪',
      'Great work on completing the additional exercises!',
      [
        {
          text: 'Done',
          onPress: () => router.back(),
        },
      ]
    );
  };

  // Calculate progress
  const activationTotalSets = activationExercises.reduce((sum, ex) => {
    const sets = activationSets[ex.id] || [];
    return sum + sets.length;
  }, 0);

  const activationCompletedSets = activationExercises.reduce((sum, ex) => {
    const sets = activationSets[ex.id] || [];
    return sum + sets.filter(s => s.completed).length;
  }, 0);

  const absTotalSets = absExercises.reduce((sum, ex) => {
    const sets = absSets[ex.id] || [];
    return sum + sets.length;
  }, 0);

  const absCompletedSets = absExercises.reduce((sum, ex) => {
    const sets = absSets[ex.id] || [];
    return sum + sets.filter(s => s.completed).length;
  }, 0);

  const bfrTotalSets = optionalBFRExercises.reduce((sum, ex) => {
    const sets = optionalBFRSets[ex.id] || [];
    return sum + sets.length;
  }, 0);

  const bfrCompletedSets = optionalBFRExercises.reduce((sum, ex) => {
    const sets = optionalBFRSets[ex.id] || [];
    return sum + sets.filter(s => s.completed).length;
  }, 0);

  const totalSets = activationTotalSets + absTotalSets + bfrTotalSets;
  const completedSets = activationCompletedSets + absCompletedSets + bfrCompletedSets;

  const styles = createStyles(colors);

  if (!parsedWorkout) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Invalid workout</Text>
        </View>
      </SafeAreaView>
    );
  }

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
          <Text style={styles.headerTitle}>Additional Exercises</Text>
          <Text style={styles.headerSubtitle}>Activation, Core & BFR</Text>
        </View>
        <View style={{ width: 40 }} />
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
                },
              ]}
            />
          </View>
        </View>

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
                  {activationExercises.length} exercise{activationExercises.length > 1 ? 's' : ''}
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
                  {absExercises.length} exercise{absExercises.length > 1 ? 's' : ''}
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
                  {optionalBFRExercises.length} exercise{optionalBFRExercises.length > 1 ? 's' : ''}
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
          style={styles.finishButton}
          onPress={handleFinish}
        >
          <IconSymbol
            ios_icon_name="checkmark.circle.fill"
            android_material_icon_name="check_circle"
            size={24}
            color={colors.card}
          />
          <Text style={styles.finishButtonText}>Finish Additional Exercises</Text>
        </TouchableOpacity>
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
    setLabel: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.text,
    },
    setInputs: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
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
    setCheckButton: {
      padding: 4,
    },
    finishButton: {
      backgroundColor: colors.success,
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 18,
      borderRadius: 16,
      gap: 10,
      boxShadow: '0px 4px 12px rgba(16, 185, 129, 0.4)',
      elevation: 6,
    },
    finishButtonText: {
      color: colors.card,
      fontSize: 18,
      fontWeight: '800',
    },
  });
}
