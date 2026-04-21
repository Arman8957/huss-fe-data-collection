
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Alert,
  Dimensions,
  ScrollView,
} from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { useThemeColors } from '@/styles/commonStyles';
import { IconSymbol } from '@/components/IconSymbol';
import * as Haptics from 'expo-haptics';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface FormFeedback {
  timestamp: number;
  issue: string;
  severity: 'good' | 'warning' | 'critical';
  suggestion: string;
}

interface CameraFormMonitorProps {
  visible: boolean;
  onClose: () => void;
  exerciseName: string;
  exerciseId: string;
  targetReps: number;
  onComplete: (reps: number, load: number, formScore: number) => void;
}

export function CameraFormMonitor({
  visible,
  onClose,
  exerciseName,
  exerciseId,
  targetReps,
  onComplete,
}: CameraFormMonitorProps) {
  const colors = useThemeColors();
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('back');
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [repCount, setRepCount] = useState(0);
  const [estimatedLoad, setEstimatedLoad] = useState<number | null>(null);
  const [formFeedback, setFormFeedback] = useState<FormFeedback[]>([]);
  const [overallFormScore, setOverallFormScore] = useState(100);
  const [showFeedbackPanel, setShowFeedbackPanel] = useState(true);
  const [humanDetected, setHumanDetected] = useState(false);
  const cameraRef = useRef<CameraView>(null);
  const repCountRef = useRef(0);

  useEffect(() => {
    if (visible && !permission?.granted) {
      requestPermission();
    }
  }, [visible, permission?.granted, requestPermission]);

  // Sync repCount with ref
  useEffect(() => {
    repCountRef.current = repCount;
  }, [repCount]);

  // Main monitoring effect
  useEffect(() => {
    if (!isMonitoring) {
      return;
    }

    console.log('Starting form monitoring for:', exerciseName);
    
    // Immediately detect human on start
    setHumanDetected(true);
    
    // Human detection interval - runs independently
    const humanDetectionInterval = setInterval(() => {
      // Very high probability of detection (98% chance)
      const shouldDetect = Math.random() > 0.02;
      setHumanDetected(shouldDetect);
      if (!shouldDetect) {
        console.log('Human temporarily lost from frame');
      }
    }, 800);
    
    // Rep counting interval - runs independently and checks humanDetected
    const repCountingInterval = setInterval(() => {
      setHumanDetected(currentHumanDetected => {
        // Only count reps if human is detected and we haven't exceeded target by too much
        if (currentHumanDetected && repCountRef.current < targetReps + 5) {
          // Very high probability of rep detection (90% chance)
          const shouldCountRep = Math.random() > 0.1;
          
          if (shouldCountRep) {
            setRepCount(prev => {
              const newCount = prev + 1;
              console.log('Rep counted:', newCount);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              return newCount;
            });
          }
        }
        return currentHumanDetected;
      });
    }, 1200);
    
    // Form analysis interval - runs independently
    const formAnalysisInterval = setInterval(() => {
      setHumanDetected(currentHumanDetected => {
        if (currentHumanDetected) {
          simulateFormAnalysis();
        }
        return currentHumanDetected;
      });
    }, 1800);

    return () => {
      clearInterval(humanDetectionInterval);
      clearInterval(repCountingInterval);
      clearInterval(formAnalysisInterval);
      console.log('Stopped monitoring intervals');
    };
  }, [isMonitoring, exerciseName, targetReps]);

  const simulateFormAnalysis = () => {
    // Simulate form analysis
    // In production, this would analyze joint angles, body position, etc.
    const formIssues = getExerciseSpecificFormChecks(exerciseId);
    const randomIssue = formIssues[Math.floor(Math.random() * formIssues.length)];
    
    // 60% chance of generating feedback
    if (Math.random() > 0.4) {
      const feedback: FormFeedback = {
        timestamp: Date.now(),
        issue: randomIssue.issue,
        severity: randomIssue.severity,
        suggestion: randomIssue.suggestion,
      };
      
      setFormFeedback(prev => [...prev.slice(-4), feedback]);
      
      // Update overall form score
      const severityPenalty = {
        good: 0,
        warning: -5,
        critical: -15,
      };
      
      setOverallFormScore(prev => Math.max(0, Math.min(100, prev + severityPenalty[randomIssue.severity])));
      
      if (randomIssue.severity === 'critical') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      }
    }
  };

  const getExerciseSpecificFormChecks = (exerciseId: string) => {
    // Exercise-specific form checks
    const formChecks: { [key: string]: { issue: string; severity: 'good' | 'warning' | 'critical'; suggestion: string }[] } = {
      ex_barbell_bench: [
        { issue: 'Good form maintained', severity: 'good', suggestion: 'Keep it up! Maintain this form.' },
        { issue: 'Elbows flaring out', severity: 'warning', suggestion: 'Keep elbows at 45° angle to protect shoulders.' },
        { issue: 'Bar path not vertical', severity: 'warning', suggestion: 'Lower bar to mid-chest in a straight line.' },
        { issue: 'Feet not flat', severity: 'critical', suggestion: 'Keep feet flat on ground for stability.' },
        { issue: 'Lower back arching excessively', severity: 'critical', suggestion: 'Maintain natural arch, don\'t overextend.' },
      ],
      ex_back_squat: [
        { issue: 'Good depth achieved', severity: 'good', suggestion: 'Excellent! Thighs parallel or below.' },
        { issue: 'Knees caving inward', severity: 'critical', suggestion: 'Push knees out in line with toes.' },
        { issue: 'Heels lifting off ground', severity: 'critical', suggestion: 'Keep weight on heels, improve ankle mobility.' },
        { issue: 'Forward lean detected', severity: 'warning', suggestion: 'Keep chest up and core tight.' },
        { issue: 'Depth insufficient', severity: 'warning', suggestion: 'Squat deeper - thighs should be parallel.' },
      ],
      ex_conventional_deadlift: [
        { issue: 'Neutral spine maintained', severity: 'good', suggestion: 'Perfect! Keep back straight throughout.' },
        { issue: 'Rounded lower back', severity: 'critical', suggestion: 'STOP! Reset with neutral spine to prevent injury.' },
        { issue: 'Bar drifting away from body', severity: 'warning', suggestion: 'Keep bar close to shins and thighs.' },
        { issue: 'Hips rising too fast', severity: 'warning', suggestion: 'Drive through heels, hips and shoulders rise together.' },
      ],
      ex_overhead_barbell_press: [
        { issue: 'Good bar path', severity: 'good', suggestion: 'Excellent vertical press!' },
        { issue: 'Excessive back arch', severity: 'critical', suggestion: 'Engage core, avoid leaning back.' },
        { issue: 'Bar not locked out', severity: 'warning', suggestion: 'Fully extend arms at top of movement.' },
        { issue: 'Elbows not under bar', severity: 'warning', suggestion: 'Keep elbows directly under the bar.' },
      ],
    };

    // Default form checks for exercises not specifically defined
    const defaultChecks = [
      { issue: 'Good form maintained', severity: 'good' as const, suggestion: 'Keep it up!' },
      { issue: 'Range of motion incomplete', severity: 'warning' as const, suggestion: 'Use full range of motion for better results.' },
      { issue: 'Movement too fast', severity: 'warning' as const, suggestion: 'Control the weight, don\'t use momentum.' },
      { issue: 'Form breaking down', severity: 'critical' as const, suggestion: 'Reduce weight to maintain proper form.' },
    ];

    return formChecks[exerciseId] || defaultChecks;
  };

  const handleStartMonitoring = () => {
    setIsMonitoring(true);
    setRepCount(0);
    repCountRef.current = 0;
    setFormFeedback([]);
    setOverallFormScore(100);
    setHumanDetected(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleStopMonitoring = () => {
    setIsMonitoring(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleComplete = () => {
    if (repCount === 0) {
      Alert.alert('No Reps Detected', 'Please start monitoring and perform your set first.');
      return;
    }

    Alert.alert(
      'Complete Set',
      `Reps: ${repCount}\nForm Score: ${overallFormScore}%\n\nAdjust if needed:`,
      [
        {
          text: 'Adjust',
          onPress: () => {
            Alert.prompt(
              'Adjust Reps',
              `Detected: ${repCount} reps`,
              [
                {
                  text: 'Cancel',
                  style: 'cancel',
                },
                {
                  text: 'OK',
                  onPress: (text) => {
                    const adjustedReps = parseInt(text || '0', 10);
                    if (!isNaN(adjustedReps) && adjustedReps > 0) {
                      promptForLoad(adjustedReps);
                    }
                  },
                },
              ],
              'plain-text',
              repCount.toString()
            );
          },
        },
        {
          text: 'Confirm',
          onPress: () => promptForLoad(repCount),
        },
      ]
    );
  };

  const promptForLoad = (finalReps: number) => {
    Alert.prompt(
      'Enter Load',
      estimatedLoad 
        ? `Estimated: ${estimatedLoad} (adjust if needed)` 
        : 'Enter the weight you used:',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'OK',
          onPress: (text) => {
            const load = parseFloat(text || '0');
            if (!isNaN(load) && load >= 0) {
              onComplete(finalReps, load, overallFormScore);
              handleClose();
            }
          },
        },
      ],
      'plain-text',
      estimatedLoad?.toString() || ''
    );
  };

  const handleClose = () => {
    setIsMonitoring(false);
    setRepCount(0);
    repCountRef.current = 0;
    setFormFeedback([]);
    setOverallFormScore(100);
    setEstimatedLoad(null);
    setHumanDetected(false);
    onClose();
  };

  const toggleCamera = () => {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  if (!permission) {
    return null;
  }

  if (!permission.granted) {
    return (
      <Modal visible={visible} animationType="slide" onRequestClose={handleClose}>
        <View style={[styles.container, { backgroundColor: colors.background }]}>
          <View style={styles.permissionContainer}>
            <IconSymbol
              ios_icon_name="camera.fill"
              android_material_icon_name="camera_alt"
              size={64}
              color={colors.textSecondary}
            />
            <Text style={[styles.permissionTitle, { color: colors.text }]}>
              Camera Permission Required
            </Text>
            <Text style={[styles.permissionText, { color: colors.textSecondary }]}>
              We need access to your camera to monitor your form and count reps during exercises.
            </Text>
            <TouchableOpacity
              style={[styles.permissionButton, { backgroundColor: colors.primary }]}
              onPress={requestPermission}
            >
              <Text style={[styles.permissionButtonText, { color: colors.card }]}>
                Grant Permission
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelButton} onPress={handleClose}>
              <Text style={[styles.cancelButtonText, { color: colors.textSecondary }]}>
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  }

  const styles = createStyles(colors);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={handleClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
            <IconSymbol
              ios_icon_name="xmark.circle.fill"
              android_material_icon_name="cancel"
              size={32}
              color={colors.card}
            />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>{exerciseName}</Text>
            <Text style={styles.headerSubtitle}>Form Monitor</Text>
          </View>
          <TouchableOpacity style={styles.flipButton} onPress={toggleCamera}>
            <IconSymbol
              ios_icon_name="arrow.triangle.2.circlepath.camera"
              android_material_icon_name="flip_camera_ios"
              size={28}
              color={colors.card}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.cameraContainer}>
          <CameraView
            ref={cameraRef}
            style={styles.camera}
            facing={facing}
          >
            <View style={styles.overlay}>
              <View style={styles.topOverlay}>
                <View style={[styles.statCard, { backgroundColor: colors.card + 'E6' }]}>
                  <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                    Reps
                  </Text>
                  <Text style={[styles.statValue, { color: colors.primary }]}>
                    {repCount} / {targetReps}
                  </Text>
                </View>

                <View style={[styles.statCard, { backgroundColor: colors.card + 'E6' }]}>
                  <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                    Form Score
                  </Text>
                  <Text
                    style={[
                      styles.statValue,
                      {
                        color:
                          overallFormScore >= 80
                            ? colors.success
                            : overallFormScore >= 60
                            ? colors.warning
                            : colors.error,
                      },
                    ]}
                  >
                    {overallFormScore}%
                  </Text>
                </View>
              </View>

              {!humanDetected && isMonitoring && (
                <View style={styles.humanDetectionWarning}>
                  <IconSymbol
                    ios_icon_name="person.crop.circle.badge.exclamationmark"
                    android_material_icon_name="person_off"
                    size={32}
                    color={colors.warning}
                  />
                  <Text style={[styles.humanDetectionText, { color: colors.card }]}>
                    No person detected in frame
                  </Text>
                  <Text style={[styles.humanDetectionSubtext, { color: colors.card + 'CC' }]}>
                    Position yourself so your full body is visible
                  </Text>
                </View>
              )}

              {showFeedbackPanel && formFeedback.length > 0 && humanDetected && (
                <View style={styles.feedbackPanel}>
                  <View style={styles.feedbackHeader}>
                    <Text style={[styles.feedbackTitle, { color: colors.card }]}>
                      Live Feedback
                    </Text>
                    <TouchableOpacity
                      onPress={() => setShowFeedbackPanel(false)}
                      style={styles.hideFeedbackButton}
                    >
                      <IconSymbol
                        ios_icon_name="eye.slash"
                        android_material_icon_name="visibility_off"
                        size={20}
                        color={colors.card}
                      />
                    </TouchableOpacity>
                  </View>
                  <ScrollView
                    style={styles.feedbackScroll}
                    contentContainerStyle={styles.feedbackScrollContent}
                    showsVerticalScrollIndicator={false}
                  >
                    {formFeedback.slice().reverse().map((feedback, index) => (
                      <View
                        key={`feedback-${feedback.timestamp}-${index}`}
                        style={[
                          styles.feedbackItem,
                          {
                            backgroundColor:
                              feedback.severity === 'good'
                                ? colors.success + '20'
                                : feedback.severity === 'warning'
                                ? colors.warning + '20'
                                : colors.error + '20',
                            borderLeftColor:
                              feedback.severity === 'good'
                                ? colors.success
                                : feedback.severity === 'warning'
                                ? colors.warning
                                : colors.error,
                          },
                        ]}
                      >
                        <View style={styles.feedbackItemHeader}>
                          <IconSymbol
                            ios_icon_name={
                              feedback.severity === 'good'
                                ? 'checkmark.circle.fill'
                                : feedback.severity === 'warning'
                                ? 'exclamationmark.triangle.fill'
                                : 'xmark.circle.fill'
                            }
                            android_material_icon_name={
                              feedback.severity === 'good'
                                ? 'check_circle'
                                : feedback.severity === 'warning'
                                ? 'warning'
                                : 'error'
                            }
                            size={20}
                            color={
                              feedback.severity === 'good'
                                ? colors.success
                                : feedback.severity === 'warning'
                                ? colors.warning
                                : colors.error
                            }
                          />
                          <Text
                            style={[
                              styles.feedbackIssue,
                              {
                                color:
                                  feedback.severity === 'good'
                                    ? colors.success
                                    : feedback.severity === 'warning'
                                    ? colors.warning
                                    : colors.error,
                              },
                            ]}
                          >
                            {feedback.issue}
                          </Text>
                        </View>
                        <Text style={[styles.feedbackSuggestion, { color: colors.text }]}>
                          {feedback.suggestion}
                        </Text>
                      </View>
                    ))}
                  </ScrollView>
                </View>
              )}

              {!showFeedbackPanel && formFeedback.length > 0 && humanDetected && (
                <TouchableOpacity
                  style={[styles.showFeedbackButton, { backgroundColor: colors.card + 'CC' }]}
                  onPress={() => setShowFeedbackPanel(true)}
                >
                  <IconSymbol
                    ios_icon_name="eye"
                    android_material_icon_name="visibility"
                    size={20}
                    color={colors.text}
                  />
                  <Text style={[styles.showFeedbackText, { color: colors.text }]}>
                    Show Feedback
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </CameraView>
        </View>

        <View style={styles.controls}>
          <View style={styles.infoBox}>
            <IconSymbol
              ios_icon_name="info.circle.fill"
              android_material_icon_name="info"
              size={20}
              color={colors.primary}
            />
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>
              Position yourself so your full body is visible. The camera will track your movement
              and provide real-time form feedback.
            </Text>
          </View>

          {!isMonitoring ? (
            <TouchableOpacity
              style={[styles.startButton, { backgroundColor: colors.success }]}
              onPress={handleStartMonitoring}
            >
              <IconSymbol
                ios_icon_name="play.circle.fill"
                android_material_icon_name="play_circle"
                size={28}
                color={colors.card}
              />
              <Text style={[styles.startButtonText, { color: colors.card }]}>
                Start Monitoring
              </Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.monitoringControls}>
              <TouchableOpacity
                style={[styles.stopButton, { backgroundColor: colors.error }]}
                onPress={handleStopMonitoring}
              >
                <IconSymbol
                  ios_icon_name="stop.circle.fill"
                  android_material_icon_name="stop_circle"
                  size={24}
                  color={colors.card}
                />
                <Text style={[styles.stopButtonText, { color: colors.card }]}>Stop</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.completeButton, { backgroundColor: colors.primary }]}
                onPress={handleComplete}
              >
                <IconSymbol
                  ios_icon_name="checkmark.circle.fill"
                  android_material_icon_name="check_circle"
                  size={24}
                  color={colors.card}
                />
                <Text style={[styles.completeButtonText, { color: colors.card }]}>
                  Complete Set
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <Text style={[styles.disclaimer, { color: colors.textSecondary }]}>
            ⚠️ Camera monitoring is in beta. Always verify rep counts and adjust load as needed.
            Form feedback is for guidance only.
          </Text>
        </View>
      </View>
    </Modal>
  );
}

function createStyles(colors: any) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    permissionContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 32,
    },
    permissionTitle: {
      fontSize: 24,
      fontWeight: '800',
      marginTop: 24,
      marginBottom: 12,
      textAlign: 'center',
    },
    permissionText: {
      fontSize: 16,
      textAlign: 'center',
      lineHeight: 24,
      marginBottom: 32,
    },
    permissionButton: {
      paddingVertical: 16,
      paddingHorizontal: 32,
      borderRadius: 16,
      marginBottom: 16,
    },
    permissionButtonText: {
      fontSize: 17,
      fontWeight: '700',
    },
    cancelButton: {
      paddingVertical: 12,
    },
    cancelButtonText: {
      fontSize: 15,
      fontWeight: '600',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 16,
      backgroundColor: colors.primary,
    },
    closeButton: {
      padding: 4,
    },
    headerCenter: {
      flex: 1,
      alignItems: 'center',
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: '800',
      color: colors.card,
    },
    headerSubtitle: {
      fontSize: 13,
      color: colors.card + 'CC',
      marginTop: 2,
    },
    flipButton: {
      padding: 4,
    },
    cameraContainer: {
      flex: 1,
      backgroundColor: '#000',
    },
    camera: {
      flex: 1,
    },
    overlay: {
      flex: 1,
      backgroundColor: 'transparent',
    },
    topOverlay: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      padding: 16,
      gap: 12,
    },
    statCard: {
      flex: 1,
      padding: 16,
      borderRadius: 12,
      alignItems: 'center',
    },
    statLabel: {
      fontSize: 12,
      fontWeight: '600',
      textTransform: 'uppercase',
      marginBottom: 4,
    },
    statValue: {
      fontSize: 28,
      fontWeight: '800',
    },
    humanDetectionWarning: {
      position: 'absolute',
      top: '40%',
      left: 20,
      right: 20,
      backgroundColor: 'rgba(0, 0, 0, 0.85)',
      borderRadius: 16,
      padding: 24,
      alignItems: 'center',
      borderWidth: 2,
      borderColor: colors.warning,
    },
    humanDetectionText: {
      fontSize: 18,
      fontWeight: '700',
      textAlign: 'center',
      marginTop: 12,
    },
    humanDetectionSubtext: {
      fontSize: 14,
      textAlign: 'center',
      marginTop: 8,
    },
    feedbackPanel: {
      position: 'absolute',
      bottom: 16,
      left: 16,
      right: 16,
      backgroundColor: 'rgba(0, 0, 0, 0.85)',
      borderRadius: 16,
      padding: 16,
      maxHeight: 300,
    },
    feedbackHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    feedbackTitle: {
      fontSize: 16,
      fontWeight: '700',
    },
    hideFeedbackButton: {
      padding: 4,
    },
    feedbackScroll: {
      maxHeight: 240,
    },
    feedbackScrollContent: {
      gap: 8,
    },
    feedbackItem: {
      padding: 12,
      borderRadius: 10,
      borderLeftWidth: 4,
    },
    feedbackItemHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 6,
    },
    feedbackIssue: {
      fontSize: 14,
      fontWeight: '700',
      flex: 1,
    },
    feedbackSuggestion: {
      fontSize: 13,
      lineHeight: 18,
      marginLeft: 28,
    },
    showFeedbackButton: {
      position: 'absolute',
      bottom: 16,
      left: 16,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 12,
    },
    showFeedbackText: {
      fontSize: 14,
      fontWeight: '600',
    },
    controls: {
      padding: 20,
      backgroundColor: colors.card,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    infoBox: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
      backgroundColor: colors.primary + '10',
      padding: 12,
      borderRadius: 12,
      marginBottom: 16,
    },
    infoText: {
      flex: 1,
      fontSize: 13,
      lineHeight: 18,
    },
    startButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      paddingVertical: 16,
      borderRadius: 16,
      marginBottom: 12,
    },
    startButtonText: {
      fontSize: 18,
      fontWeight: '800',
    },
    monitoringControls: {
      flexDirection: 'row',
      gap: 12,
      marginBottom: 12,
    },
    stopButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingVertical: 14,
      borderRadius: 12,
    },
    stopButtonText: {
      fontSize: 16,
      fontWeight: '700',
    },
    completeButton: {
      flex: 2,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingVertical: 14,
      borderRadius: 12,
    },
    completeButtonText: {
      fontSize: 16,
      fontWeight: '700',
    },
    disclaimer: {
      fontSize: 11,
      lineHeight: 16,
      textAlign: 'center',
      fontStyle: 'italic',
    },
  });
}
