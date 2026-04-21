import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Switch,
  Platform,
} from 'react-native';
import { IconSymbol } from '@/components/IconSymbol';

interface SetData {
  set_index: number;
  reps: string;
  weight: string;
  completed: boolean;
}

export interface ActivationExercise {
  id: string;
  name: string;
  primary_muscle_group: string;
  notes?: string;
}

export interface AbsExercise {
  id: string;
  name: string;
  category: string;
  execution_note: string;
  weighted_option?: boolean;
}

export interface BFRExercise {
  id: string;
  name: string;
  body_focus: string;
  occlusion_percentage: string;
  notes: string;
}

export interface AdditionalExercisesSectionProps {
  colors: any;
  units: string;
  
  // Activation exercises
  activationExercises: ActivationExercise[];
  activationSets: { [key: string]: SetData[] };
  onActivationSetChange: (exerciseId: string, setIndex: number, field: 'reps' | 'weight', value: string) => void;
  onActivationSetComplete: (exerciseId: string, setIndex: number) => void;
  
  // Abs exercises
  absExercises: AbsExercise[];
  absUseWeight: { [key: string]: boolean };
  absSets: { [key: string]: SetData[] };
  onAbsUseWeightChange: (exerciseId: string, value: boolean) => void;
  onAbsSetChange: (exerciseId: string, setIndex: number, field: 'reps' | 'weight', value: string) => void;
  onAbsSetComplete: (exerciseId: string, setIndex: number) => void;
  
  // Optional BFR exercises
  optionalBFRExercises: BFRExercise[];
  optionalBFRSets: { [key: string]: SetData[] };
  onOptionalBFRSetChange: (exerciseId: string, setIndex: number, field: 'reps' | 'weight', value: string) => void;
  onOptionalBFRSetComplete: (exerciseId: string, setIndex: number) => void;
}

export function AdditionalExercisesSection({
  colors,
  units,
  activationExercises,
  activationSets,
  onActivationSetChange,
  onActivationSetComplete,
  absExercises,
  absUseWeight,
  absSets,
  onAbsUseWeightChange,
  onAbsSetChange,
  onAbsSetComplete,
  optionalBFRExercises,
  optionalBFRSets,
  onOptionalBFRSetChange,
  onOptionalBFRSetComplete,
}: AdditionalExercisesSectionProps) {
  const styles = createStyles(colors);

  // Don't render if there are no additional exercises
  if (activationExercises.length === 0 && absExercises.length === 0 && optionalBFRExercises.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      {/* Activation Exercises Section */}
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
                              onActivationSetChange(actEx.id, set.set_index, 'reps', text)
                            }
                            keyboardType="numeric"
                            placeholder="0"
                            placeholderTextColor={colors.textSecondary}
                          />
                        </View>

                        <View style={styles.setInputGroup}>
                          <Text style={styles.setInputLabel}>Load ({units})</Text>
                          <TextInput
                            style={styles.setInput}
                            value={set.weight}
                            onChangeText={text =>
                              onActivationSetChange(actEx.id, set.set_index, 'weight', text)
                            }
                            keyboardType="numeric"
                            placeholder="0"
                            placeholderTextColor={colors.textSecondary}
                          />
                        </View>
                      </View>

                      <TouchableOpacity
                        style={styles.setCheckButton}
                        onPress={() => onActivationSetComplete(actEx.id, set.set_index)}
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

      {/* Core Finisher Section */}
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
                    onValueChange={(value) => onAbsUseWeightChange(absEx.id, value)}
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
                              onAbsSetChange(absEx.id, set.set_index, 'reps', text)
                            }
                            keyboardType="numeric"
                            placeholder="0"
                            placeholderTextColor={colors.textSecondary}
                          />
                        </View>

                        {absUseWeight[absEx.id] && (
                          <View style={styles.setInputGroup}>
                            <Text style={styles.setInputLabel}>Load ({units})</Text>
                            <TextInput
                              style={styles.setInput}
                              value={set.weight}
                              onChangeText={text =>
                                onAbsSetChange(absEx.id, set.set_index, 'weight', text)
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
                        onPress={() => onAbsSetComplete(absEx.id, set.set_index)}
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

      {/* Optional BFR Section */}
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
                              onOptionalBFRSetChange(bfrEx.id, set.set_index, 'reps', text)
                            }
                            keyboardType="numeric"
                            placeholder="0"
                            placeholderTextColor={colors.textSecondary}
                          />
                        </View>

                        <View style={styles.setInputGroup}>
                          <Text style={styles.setInputLabel}>Load ({units})</Text>
                          <TextInput
                            style={styles.setInput}
                            value={set.weight}
                            onChangeText={text =>
                              onOptionalBFRSetChange(bfrEx.id, set.set_index, 'weight', text)
                            }
                            keyboardType="numeric"
                            placeholder="0"
                            placeholderTextColor={colors.textSecondary}
                          />
                        </View>
                      </View>

                      <TouchableOpacity
                        style={styles.setCheckButton}
                        onPress={() => onOptionalBFRSetComplete(bfrEx.id, set.set_index)}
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
    </View>
  );
}

function createStyles(colors: any) {
  return StyleSheet.create({
    container: {
      marginTop: 16,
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
  });
}

export default AdditionalExercisesSection;
