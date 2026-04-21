
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Platform,
} from 'react-native';
import { useThemeColors } from '@/styles/commonStyles';
import { IconSymbol } from '@/components/IconSymbol';
import { trainingStyles } from '@/data/trainingStyles';
import { trainingStylesMetadata } from '@/data/trainingStyles';
import { TrainingStyleId } from '@/types/workout';

export interface MethodTimelineItem {
  methodId: TrainingStyleId;
  methodName: string;
  weekNumber?: number;
  isUsed?: boolean;
  isCurrent?: boolean;
}

interface MethodCyclePreviewProps {
  timeline: MethodTimelineItem[];
  title?: string;
  subtitle?: string;
  showWeekNumbers?: boolean;
  mode?: 'program' | 'freestyle';
}

export function MethodCyclePreview({
  timeline,
  title = 'Method Cycle Preview',
  subtitle,
  showWeekNumbers = false,
  mode = 'program',
}: MethodCyclePreviewProps) {
  const colors = useThemeColors();
  const [selectedMethod, setSelectedMethod] = useState<TrainingStyleId | null>(null);

  const handleMethodPress = (methodId: TrainingStyleId) => {
    setSelectedMethod(methodId);
  };

  const handleCloseModal = () => {
    setSelectedMethod(null);
  };

  const selectedMethodData = selectedMethod
    ? trainingStyles.find(s => s.id === selectedMethod)
    : null;

  const selectedMethodMetadata = selectedMethod
    ? trainingStylesMetadata[selectedMethod]
    : null;

  const styles = createStyles(colors);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <IconSymbol
          ios_icon_name="arrow.triangle.2.circlepath"
          android_material_icon_name="sync"
          size={20}
          color={colors.primary}
        />
        <Text style={styles.title}>{title}</Text>
      </View>

      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.timelineContainer}
      >
        {timeline.map((item, index) => {
          const isFirst = index === 0;
          const isLast = index === timeline.length - 1;
          const isUsed = item.isUsed || false;
          const isCurrent = item.isCurrent || false;

          return (
            <React.Fragment key={index}>
              <TouchableOpacity
                style={[
                  styles.methodCard,
                  isUsed && styles.methodCardUsed,
                  isCurrent && styles.methodCardCurrent,
                ]}
                onPress={() => handleMethodPress(item.methodId)}
              >
                {showWeekNumbers && item.weekNumber && (
                  <Text style={styles.weekLabel}>Week {item.weekNumber}</Text>
                )}
                <Text
                  style={[
                    styles.methodName,
                    isUsed && styles.methodNameUsed,
                    isCurrent && styles.methodNameCurrent,
                  ]}
                  numberOfLines={2}
                >
                  {item.methodName}
                </Text>
                {isCurrent && (
                  <View style={styles.currentBadge}>
                    <IconSymbol
                      ios_icon_name="star.fill"
                      android_material_icon_name="star"
                      size={12}
                      color={colors.card}
                    />
                  </View>
                )}
                {isUsed && !isCurrent && (
                  <View style={styles.usedBadge}>
                    <IconSymbol
                      ios_icon_name="checkmark"
                      android_material_icon_name="check"
                      size={12}
                      color={colors.textSecondary}
                    />
                  </View>
                )}
              </TouchableOpacity>

              {!isLast && (
                <View style={styles.arrow}>
                  <IconSymbol
                    ios_icon_name="arrow.right"
                    android_material_icon_name="arrow_forward"
                    size={16}
                    color={colors.textSecondary}
                  />
                </View>
              )}
            </React.Fragment>
          );
        })}
      </ScrollView>

      {/* Method Details Modal */}
      <Modal
        visible={selectedMethod !== null}
        animationType="slide"
        transparent={true}
        onRequestClose={handleCloseModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {selectedMethodData?.name || 'Method Details'}
              </Text>
              <TouchableOpacity onPress={handleCloseModal} style={styles.closeButton}>
                <IconSymbol
                  ios_icon_name="xmark.circle.fill"
                  android_material_icon_name="cancel"
                  size={28}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.modalScroll}
              contentContainerStyle={styles.modalScrollContent}
              showsVerticalScrollIndicator={false}
            >
              {/* Description */}
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Description</Text>
                <Text style={styles.modalSectionText}>
                  {selectedMethodData?.description || 'No description available.'}
                </Text>
              </View>

              {/* Sets/Reps/Rest Rules */}
              {selectedMethodMetadata && (
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Sets/Reps/Rest Rules</Text>
                  <View style={styles.rulesGrid}>
                    {selectedMethodMetadata.sets && (
                      <View style={styles.ruleItem}>
                        <Text style={styles.ruleLabel}>Sets:</Text>
                        <Text style={styles.ruleValue}>{selectedMethodMetadata.sets}</Text>
                      </View>
                    )}
                    {selectedMethodMetadata.reps && (
                      <View style={styles.ruleItem}>
                        <Text style={styles.ruleLabel}>Reps:</Text>
                        <Text style={styles.ruleValue}>{selectedMethodMetadata.reps}</Text>
                      </View>
                    )}
                    {selectedMethodMetadata.repsRange && (
                      <View style={styles.ruleItem}>
                        <Text style={styles.ruleLabel}>Reps Range:</Text>
                        <Text style={styles.ruleValue}>{selectedMethodMetadata.repsRange}</Text>
                      </View>
                    )}
                    {selectedMethodMetadata.targetRepsTotal && (
                      <View style={styles.ruleItem}>
                        <Text style={styles.ruleLabel}>Target Reps:</Text>
                        <Text style={styles.ruleValue}>
                          {selectedMethodMetadata.targetRepsTotal} total
                        </Text>
                      </View>
                    )}
                    {selectedMethodMetadata.restSeconds && (
                      <View style={styles.ruleItem}>
                        <Text style={styles.ruleLabel}>Rest:</Text>
                        <Text style={styles.ruleValue}>
                          {selectedMethodMetadata.restSeconds}s
                        </Text>
                      </View>
                    )}
                    {selectedMethodMetadata.restSecondsBetweenBursts && (
                      <View style={styles.ruleItem}>
                        <Text style={styles.ruleLabel}>Rest (bursts):</Text>
                        <Text style={styles.ruleValue}>
                          {selectedMethodMetadata.restSecondsBetweenBursts}s
                        </Text>
                      </View>
                    )}
                    {selectedMethodMetadata.durationSeconds && (
                      <View style={styles.ruleItem}>
                        <Text style={styles.ruleLabel}>Duration:</Text>
                        <Text style={styles.ruleValue}>
                          {selectedMethodMetadata.durationSeconds}s
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              )}

              {/* Instructions */}
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Full Instructions</Text>
                <Text style={styles.modalSectionText}>
                  {selectedMethodData?.instructions || 'No instructions available.'}
                </Text>
              </View>

              {/* Best Muscle Focus */}
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Best Muscle Focus</Text>
                <Text style={styles.modalSectionText}>
                  {getMuscleFocus(selectedMethod)}
                </Text>
              </View>

              {/* Intensity Notes */}
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Intensity Notes</Text>
                <Text style={styles.modalSectionText}>
                  {getIntensityNotes(selectedMethod)}
                </Text>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function getMuscleFocus(methodId: TrainingStyleId | null): string {
  if (!methodId) return 'All muscle groups';

  switch (methodId) {
    case 'style_5x5':
      return 'Compound movements: Chest, Back, Legs, Shoulders. Best for overall strength and mass.';
    case 'style_max_ot':
      return 'Heavy compound lifts: Chest, Back, Legs, Shoulders. Excellent for dense muscle growth.';
    case 'style_bulldozer':
      return 'All muscle groups. Great for hypertrophy through rest-pause volume.';
    case 'style_burns':
      return 'All muscle groups. Extreme metabolic stress for hypertrophy.';
    case 'style_gironda_8x8':
      return 'All muscle groups. Excellent pump and metabolic stress for hypertrophy.';
    case 'style_10x3':
      return 'Compound movements: Chest, Back, Legs, Shoulders. Strength-speed development.';
    case 'style_high_reps':
      return 'All muscle groups. Great for muscle endurance, conditioning, and hypertrophy.';
    case 'style_yates':
      return 'All muscle groups. Maximum intensity for muscle growth.';
    case 'style_westside':
      return 'Compound movements: Chest, Back, Legs, Shoulders. Maximal strength and explosive power.';
    case 'style_20rep_squats':
      return 'Legs (Quads, Hamstrings, Glutes). Full-body metabolic stress.';
    case 'style_moderate_volume':
      return 'All muscle groups. Classic bodybuilding approach for balanced development.';
    case 'style_singles_doubles_triples':
      return 'Compound movements: Chest, Back, Legs, Shoulders. Neural adaptation and maximal strength.';
    case 'style_activation':
      return 'All muscle groups. Light priming and blood flow, not for hypertrophy.';
    default:
      return 'All muscle groups';
  }
}

function getIntensityNotes(methodId: TrainingStyleId | null): string {
  if (!methodId) return 'Moderate intensity';

  switch (methodId) {
    case 'style_5x5':
      return 'High intensity (80-85% 1RM). Heavy loads for strength and mass. Requires full recovery between sets.';
    case 'style_max_ot':
      return 'Very high intensity (85-90% 1RM). Maximum overload for dense muscle growth. Long rest periods essential.';
    case 'style_bulldozer':
      return 'Moderate-high intensity (70-75% 1RM). Rest-pause technique creates high density without complete failure.';
    case 'style_burns':
      return 'Moderate intensity (50-60% 1RM). Extreme metabolic stress through rest-pause. Expect intense burn and lactate accumulation.';
    case 'style_gironda_8x8':
      return 'Moderate intensity (60-65% 1RM). Short rest creates incredible pump and metabolic stress. Time under tension is key.';
    case 'style_10x3':
      return 'High intensity (80-85% 1RM). Speed and crisp form emphasized. Builds strength-speed and neural adaptation.';
    case 'style_high_reps':
      return 'Moderate intensity (60-70% 1RM). Focus on pump, metabolic stress, and muscle endurance. Great for work capacity.';
    case 'style_yates':
      return 'Maximum intensity (90-100% 1RM). One all-out set to complete failure. Requires complete mental focus.';
    case 'style_westside':
      return 'Very high intensity (90-100% 1RM for ME, 60% for DE). Combines maximal strength and explosive power training.';
    case 'style_20rep_squats':
      return 'High intensity (10-12RM weight for 20 reps). Extreme psychological and metabolic challenge. Deep breathing essential.';
    case 'style_moderate_volume':
      return 'Moderate intensity (70-80% 1RM). Classic bodybuilding approach with controlled tempo and mind-muscle connection.';
    case 'style_singles_doubles_triples':
      return 'Maximum intensity (90-100% 1RM). Heavy low-rep work for neural adaptation and strength plateau breaking.';
    case 'style_activation':
      return 'Very low intensity (minimal resistance). Not a workout - light priming and blood flow only. Zero fatigue.';
    default:
      return 'Moderate intensity';
  }
}

function createStyles(colors: any) {
  return StyleSheet.create({
    container: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
      elevation: 3,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 8,
    },
    title: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
    },
    subtitle: {
      fontSize: 13,
      color: colors.textSecondary,
      marginBottom: 12,
    },
    timelineContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 8,
    },
    methodCard: {
      backgroundColor: colors.background,
      borderRadius: 10,
      padding: 12,
      minWidth: 100,
      maxWidth: 120,
      borderWidth: 2,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 80,
    },
    methodCardUsed: {
      backgroundColor: colors.textSecondary + '10',
      borderColor: colors.textSecondary + '40',
      opacity: 0.6,
    },
    methodCardCurrent: {
      backgroundColor: colors.primary + '20',
      borderColor: colors.primary,
      borderWidth: 3,
      opacity: 1,
    },
    weekLabel: {
      fontSize: 10,
      fontWeight: '600',
      color: colors.textSecondary,
      marginBottom: 4,
      textTransform: 'uppercase',
    },
    methodName: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.text,
      textAlign: 'center',
    },
    methodNameUsed: {
      color: colors.textSecondary,
    },
    methodNameCurrent: {
      color: colors.primary,
    },
    currentBadge: {
      position: 'absolute',
      top: 4,
      right: 4,
      backgroundColor: colors.primary,
      borderRadius: 10,
      width: 20,
      height: 20,
      justifyContent: 'center',
      alignItems: 'center',
    },
    usedBadge: {
      position: 'absolute',
      top: 4,
      right: 4,
      backgroundColor: colors.background,
      borderRadius: 10,
      width: 20,
      height: 20,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
    },
    arrow: {
      marginHorizontal: 8,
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
      maxHeight: '85%',
      paddingTop: 20,
      paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingBottom: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: colors.text,
      flex: 1,
    },
    closeButton: {
      padding: 4,
    },
    modalScroll: {
      flex: 1,
    },
    modalScrollContent: {
      padding: 20,
    },
    modalSection: {
      marginBottom: 24,
    },
    modalSectionTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 8,
    },
    modalSectionText: {
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 22,
    },
    rulesGrid: {
      gap: 12,
    },
    ruleItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: colors.background,
      padding: 12,
      borderRadius: 8,
    },
    ruleLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.text,
    },
    ruleValue: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.primary,
    },
  });
}
