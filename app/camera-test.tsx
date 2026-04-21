
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Dimensions,
  ScrollView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { useThemeColors } from '@/styles/commonStyles';
import { IconSymbol } from '@/components/IconSymbol';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface FormFeedback {
  timestamp: number;
  issue: string;
  severity: 'good' | 'warning' | 'critical';
  suggestion: string;
}

export default function CameraTestScreen() {
  const colors = useThemeColors();
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('front');
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [repCount, setRepCount] = useState(0);
  const [formFeedback, setFormFeedback] = useState<FormFeedback[]>([]);
  const [overallFormScore, setOverallFormScore] = useState(100);
  const [showFeedbackPanel, setShowFeedbackPanel] = useState(true);
  const [humanDetected, setHumanDetected] = useState(false);
  const [testComplete, setTestComplete] = useState(false);
  const cameraRef = useRef<CameraView>(null);
  const repCountRef = useRef(0);

  const TARGET_REPS = 10;

  // Create styles at the top level so they're always available
  const styles = createStyles(colors);

  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission?.granted, requestPermission]);

  // Sync repCount with ref
  useEffect(() => {
    repCountRef.current = repCount;
  }, [repCount]);

  // Main monitoring effect
  useEffect(() => {
    if (!isMonitoring) {
      return;
    }

    console.log('Starting push-up test monitoring');
    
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
        // Only count reps if human is detected and we haven't reached target
        if (currentHumanDetected && repCountRef.current < TARGET_REPS) {
          // Very high probability of rep detection (90% chance)
          const shouldCountRep = Math.random() > 0.1;
          
          if (shouldCountRep) {
            setRepCount(prev => {
              const newCount = prev + 1;
              console.log('Push-up rep counted:', newCount);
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
  }, [isMonitoring]);

  useEffect(() => {
    if (repCount >= TARGET_REPS && isMonitoring) {
      handleTestComplete();
    }
  }, [repCount, isMonitoring]);

  const simulateFormAnalysis = () => {
    const pushUpFormChecks = [
      { issue: 'Good form maintained', severity: 'good' as const, suggestion: 'Excellent! Keep your body straight.' },
      { issue: 'Perfect depth achieved', severity: 'good' as const, suggestion: 'Great! Chest nearly touching ground.' },
      { issue: 'Hips sagging', severity: 'critical' as const, suggestion: 'Engage your core! Keep body in straight line.' },
      { issue: 'Hips too high', severity: 'warning' as const, suggestion: 'Lower your hips to maintain plank position.' },
      { issue: 'Elbows flaring out', severity: 'warning' as const, suggestion: 'Keep elbows at 45° angle to body.' },
      { issue: 'Incomplete range of motion', severity: 'warning' as const, suggestion: 'Lower chest closer to ground.' },
      { issue: 'Head dropping', severity: 'warning' as const, suggestion: 'Keep neck neutral, look slightly forward.' },
      { issue: 'Hands too wide', severity: 'warning' as const, suggestion: 'Position hands shoulder-width apart.' },
      { issue: 'Rushing reps', severity: 'warning' as const, suggestion: 'Slow down! Control the movement.' },
      { issue: 'Strong lockout', severity: 'good' as const, suggestion: 'Perfect! Full extension at top.' },
    ];
    
    const randomIssue = pushUpFormChecks[Math.floor(Math.random() * pushUpFormChecks.length)];
    
    // 60% chance of generating feedback
    if (Math.random() > 0.4) {
      const feedback: FormFeedback = {
        timestamp: Date.now(),
        issue: randomIssue.issue,
        severity: randomIssue.severity,
        suggestion: randomIssue.suggestion,
      };
      
      setFormFeedback(prev => [...prev.slice(-5), feedback]);
      
      const severityPenalty = {
        good: 2,
        warning: -3,
        critical: -10,
      };
      
      setOverallFormScore(prev => Math.max(0, Math.min(100, prev + severityPenalty[randomIssue.severity])));
      
      if (randomIssue.severity === 'critical') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      }
    }
  };

  const handleStartMonitoring = () => {
    setIsMonitoring(true);
    setRepCount(0);
    repCountRef.current = 0;
    setFormFeedback([]);
    setOverallFormScore(100);
    setHumanDetected(true);
    setTestComplete(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleStopMonitoring = () => {
    setIsMonitoring(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleTestComplete = () => {
    setIsMonitoring(false);
    setTestComplete(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    Alert.alert(
      'Test Complete! 🎉',
      `You completed ${repCount} push-ups!\n\nForm Score: ${overallFormScore}%\n\n${getFormScoreMessage(overallFormScore)}`,
      [
        {
          text: 'Try Again',
          onPress: () => {
            setTestComplete(false);
            handleStartMonitoring();
          },
        },
        {
          text: 'Done',
          style: 'default',
        },
      ]
    );
  };

  const getFormScoreMessage = (score: number): string => {
    if (score >= 90) return 'Outstanding form! Your technique is excellent.';
    if (score >= 80) return 'Great form! Minor improvements possible.';
    if (score >= 70) return 'Good form with some areas to work on.';
    if (score >= 60) return 'Decent form, but focus on the feedback provided.';
    return 'Form needs improvement. Review the feedback carefully.';
  };

  const toggleCamera = () => {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleClose = () => {
    setIsMonitoring(false);
    router.back();
  };

  if (!permission) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: colors.text }]}>Loading camera...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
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
            We need access to your camera to test the rep counter and form feedback features.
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
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
          <IconSymbol
            ios_icon_name="chevron.left"
            android_material_icon_name="arrow_back"
            size={28}
            color={colors.card}
          />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Camera Rep Counter Test</Text>
          <Text style={styles.headerSubtitle}>10 Push-ups Challenge</Text>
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
                  {repCount} / {TARGET_REPS}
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
                  Position yourself in push-up position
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
            {!isMonitoring 
              ? 'Position your phone so you can see your full body. The camera will count your push-ups and provide real-time form feedback.'
              : 'Perform 10 push-ups with proper form. The camera is tracking your movement.'}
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
              Start Test
            </Text>
          </TouchableOpacity>
        ) : (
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
            <Text style={[styles.stopButtonText, { color: colors.card }]}>
              Stop Test
            </Text>
          </TouchableOpacity>
        )}

        {testComplete && (
          <View style={[styles.resultsCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.resultsTitle, { color: colors.text }]}>
              Test Results
            </Text>
            <View style={styles.resultsRow}>
              <Text style={[styles.resultsLabel, { color: colors.textSecondary }]}>
                Reps Completed:
              </Text>
              <Text style={[styles.resultsValue, { color: colors.primary }]}>
                {repCount}
              </Text>
            </View>
            <View style={styles.resultsRow}>
              <Text style={[styles.resultsLabel, { color: colors.textSecondary }]}>
                Form Score:
              </Text>
              <Text
                style={[
                  styles.resultsValue,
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
            <Text style={[styles.resultsMessage, { color: colors.textSecondary }]}>
              {getFormScoreMessage(overallFormScore)}
            </Text>
          </View>
        )}

        <Text style={[styles.disclaimer, { color: colors.textSecondary }]}>
          ⚠️ This is a demonstration of camera-based rep counting and form feedback. 
          The feature uses simulated AI detection. In production, this would use real 
          pose estimation models for accurate tracking.
        </Text>
      </View>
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
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    loadingText: {
      fontSize: 16,
      fontWeight: '600',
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
    stopButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingVertical: 14,
      borderRadius: 12,
      marginBottom: 12,
    },
    stopButtonText: {
      fontSize: 16,
      fontWeight: '700',
    },
    resultsCard: {
      padding: 16,
      borderRadius: 12,
      marginBottom: 12,
      boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
      elevation: 2,
    },
    resultsTitle: {
      fontSize: 18,
      fontWeight: '800',
      marginBottom: 12,
      textAlign: 'center',
    },
    resultsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    resultsLabel: {
      fontSize: 15,
      fontWeight: '600',
    },
    resultsValue: {
      fontSize: 18,
      fontWeight: '800',
    },
    resultsMessage: {
      fontSize: 14,
      lineHeight: 20,
      marginTop: 8,
      textAlign: 'center',
      fontStyle: 'italic',
    },
    disclaimer: {
      fontSize: 11,
      lineHeight: 16,
      textAlign: 'center',
      fontStyle: 'italic',
    },
  });
}
