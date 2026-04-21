
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeColors } from '@/styles/commonStyles';
import { IconSymbol } from '@/components/IconSymbol';
import { useRouter } from 'expo-router';
import { useWorkoutStorage } from '@/hooks/useWorkoutStorage';
import { trainingStyles } from '@/data/trainingStyles';
import {
  getLastSession,
  getUsedMethods,
  getAvailableMethods,
  getAllowedDayTypes,
  createFreestyleSession,
  getFreestyleFocusLabel,
  suggestFreestyleWorkout,
} from '@/utils/freestyleHelpers';
import { MethodCyclePreview } from '@/components/MethodCyclePreview';
import { buildFreestyleMethodTimeline } from '@/utils/methodCycleHelpers';

export default function FreestyleWorkoutScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { 
    freestyleState, 
    updateFreestyleWeeksPlanned, 
    addFreestyleSession,
    resetFreestyleState,
    updateSelectedProgram,
    updateSelectedProgramType,
    updateCurrentWeek,
    updateCurrentDayType,
  } = useWorkoutStorage();

  const [isSetup, setIsSetup] = useState(false);
  const [selectedWeeks, setSelectedWeeks] = useState(4);
  const [selectedDayType, setSelectedDayType] = useState<'PUSH' | 'PULL' | 'LEGS' | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [aiSuggestionReason, setAiSuggestionReason] = useState<string | null>(null);

  useEffect(() => {
    // Check if freestyle is already set up
    if (freestyleState.active && freestyleState.weeksPlanned > 0) {
      setIsSetup(true);
      setSelectedWeeks(freestyleState.weeksPlanned);
    }
  }, [freestyleState]);

  const handleSetupComplete = async () => {
    if (selectedWeeks < 1 || selectedWeeks > 5) {
      Alert.alert('Invalid Input', 'Please select a program length between 1 and 5 weeks.');
      return;
    }

    await updateFreestyleWeeksPlanned(selectedWeeks);
    setIsSetup(true);
  };

  const handleResetFreestyle = () => {
    Alert.alert(
      'Reset Freestyle Mode',
      'This will clear all your freestyle sessions and start fresh. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await resetFreestyleState();
            setIsSetup(false);
            setSelectedDayType(null);
            setSelectedMethod(null);
            setSelectedWeeks(4);
          },
        },
      ]
    );
  };

  const handleAISuggest = () => {
    console.log('AI Suggest button pressed');
    
    // Get AI suggestion
    const suggestion = suggestFreestyleWorkout(freestyleState, trainingStyles);
    
    console.log('AI Suggestion:', suggestion);
    
    // Auto-fill the selectors
    setSelectedDayType(suggestion.dayType);
    setSelectedMethod(suggestion.methodId);
    setAiSuggestionReason(suggestion.reason);
    
    // Show a brief alert
    Alert.alert(
      'AI Suggestion Applied',
      `Suggested: ${suggestion.dayType} – ${trainingStyles.find(s => s.id === suggestion.methodId)?.name}\n\n${suggestion.reason}`,
      [{ text: 'Got it!', style: 'default' }]
    );
  };

  const handleStartFreestyleSession = async () => {
    if (!selectedDayType || !selectedMethod) {
      Alert.alert('Incomplete Selection', 'Please select both a day type and a training method.');
      return;
    }

    // Create and save the freestyle session
    const session = createFreestyleSession(selectedDayType, selectedMethod);
    await addFreestyleSession(session);

    // Set global state for Today screen
    await updateSelectedProgramType('FREESTYLE');
    await updateSelectedProgram('FREESTYLE');
    await updateCurrentWeek(1);
    await updateCurrentDayType(selectedDayType as any);

    // Clear AI suggestion reason
    setAiSuggestionReason(null);

    // Navigate to Today screen
    // The Today screen will detect FREESTYLE mode and render accordingly
    router.push('/(tabs)/today');
  };

  const styles = createStyles(colors);

  // STEP 1: Setup screen
  if (!isSetup) {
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
          <Text style={styles.headerTitle}>Freestyle Setup</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.setupCard}>
            <IconSymbol
              ios_icon_name="bolt.fill"
              android_material_icon_name="flash_on"
              size={64}
              color={colors.accent}
            />
            <Text style={styles.setupTitle}>Freestyle / On-the-Fly Mode</Text>
            <Text style={styles.setupDescription}>
              Go to the gym and decide TODAY what to do. Choose your day type (Push/Pull/Legs) and training method on the fly, with smart rules to keep you progressing.
            </Text>

            <View style={styles.rulesBox}>
              <Text style={styles.rulesTitle}>Rules:</Text>
              <View style={styles.ruleItem}>
                <IconSymbol
                  ios_icon_name="checkmark.circle.fill"
                  android_material_icon_name="check_circle"
                  size={20}
                  color={colors.success}
                />
                <Text style={styles.ruleText}>No consecutive days of the same type</Text>
              </View>
              <View style={styles.ruleItem}>
                <IconSymbol
                  ios_icon_name="checkmark.circle.fill"
                  android_material_icon_name="check_circle"
                  size={20}
                  color={colors.success}
                />
                <Text style={styles.ruleText}>Full list of training methods available</Text>
              </View>
              <View style={styles.ruleItem}>
                <IconSymbol
                  ios_icon_name="checkmark.circle.fill"
                  android_material_icon_name="check_circle"
                  size={20}
                  color={colors.success}
                />
                <Text style={styles.ruleText}>Methods cycle: use all before repeating</Text>
              </View>
              <View style={styles.ruleItem}>
                <IconSymbol
                  ios_icon_name="checkmark.circle.fill"
                  android_material_icon_name="check_circle"
                  size={20}
                  color={colors.success}
                />
                <Text style={styles.ruleText}>Auto-reset after full cycle (≤5 weeks)</Text>
              </View>
            </View>

            <View style={styles.weeksSelector}>
              <Text style={styles.weeksSelectorTitle}>Program Length (weeks)</Text>
              <View style={styles.weeksButtons}>
                {[1, 2, 3, 4, 5].map(weeks => (
                  <TouchableOpacity
                    key={weeks}
                    style={[
                      styles.weekButton,
                      selectedWeeks === weeks && styles.weekButtonSelected,
                    ]}
                    onPress={() => setSelectedWeeks(weeks)}
                  >
                    <Text
                      style={[
                        styles.weekButtonText,
                        selectedWeeks === weeks && styles.weekButtonTextSelected,
                      ]}
                    >
                      {weeks}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <TouchableOpacity style={styles.setupButton} onPress={handleSetupComplete}>
              <Text style={styles.setupButtonText}>Start Freestyle Mode</Text>
              <IconSymbol
                ios_icon_name="arrow.right.circle.fill"
                android_material_icon_name="arrow_forward"
                size={24}
                color={colors.card}
              />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // STEP 2 & 3: Main freestyle screen
  const lastSession = getLastSession(freestyleState);
  const usedMethods = getUsedMethods(freestyleState);
  const availableMethods = getAvailableMethods(trainingStyles, usedMethods, freestyleState.weeksPlanned);
  const allowedDayTypes = getAllowedDayTypes(freestyleState);

  const totalMethods = trainingStyles.filter(s => s.id !== 'style_activation').length;
  const cycleProgress = (usedMethods.length / totalMethods) * 100;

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
        <Text style={styles.headerTitle}>Freestyle Workout</Text>
        <TouchableOpacity onPress={handleResetFreestyle} style={styles.resetButton}>
          <IconSymbol
            ios_icon_name="arrow.clockwise"
            android_material_icon_name="refresh"
            size={24}
            color={colors.error}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Last Session Summary */}
        {lastSession && (
          <View style={styles.lastSessionCard}>
            <View style={styles.lastSessionHeader}>
              <IconSymbol
                ios_icon_name="clock.fill"
                android_material_icon_name="history"
                size={20}
                color={colors.textSecondary}
              />
              <Text style={styles.lastSessionTitle}>Last Session</Text>
            </View>
            <View style={styles.lastSessionContent}>
              <View style={styles.lastSessionItem}>
                <Text style={styles.lastSessionLabel}>Date:</Text>
                <Text style={styles.lastSessionValue}>
                  {new Date(lastSession.date).toLocaleDateString()}
                </Text>
              </View>
              <View style={styles.lastSessionItem}>
                <Text style={styles.lastSessionLabel}>Type:</Text>
                <View style={[styles.dayTypeBadgeSmall, { backgroundColor: getDayTypeColor(lastSession.dayType, colors) }]}>
                  <Text style={styles.dayTypeBadgeSmallText}>{lastSession.dayType}</Text>
                </View>
              </View>
              <View style={styles.lastSessionItem}>
                <Text style={styles.lastSessionLabel}>Method:</Text>
                <Text style={styles.lastSessionValue}>
                  {trainingStyles.find(s => s.id === lastSession.methodId)?.name || 'Unknown'}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Method Cycle Preview */}
        <MethodCyclePreview
          timeline={buildFreestyleMethodTimeline(freestyleState, selectedMethod || undefined)}
          title="Method Cycle View"
          subtitle={`${usedMethods.length} of ${totalMethods} methods used${cycleProgress === 100 && freestyleState.weeksPlanned <= 5 ? ' • Cycle complete!' : ''}`}
          showWeekNumbers={false}
          mode="freestyle"
        />

        {/* Method Cycle Progress */}
        <View style={styles.progressCard}>
          <Text style={styles.progressTitle}>Method Cycle Progress</Text>
          <View style={styles.progressBarContainer}>
            <View style={[styles.progressBar, { width: `${cycleProgress}%` }]} />
          </View>
          <Text style={styles.progressText}>
            {usedMethods.length} of {totalMethods} methods used
          </Text>
          {cycleProgress === 100 && freestyleState.weeksPlanned <= 5 && (
            <View style={styles.cycleResetBanner}>
              <IconSymbol
                ios_icon_name="arrow.clockwise.circle.fill"
                android_material_icon_name="autorenew"
                size={20}
                color={colors.success}
              />
              <Text style={styles.cycleResetText}>Cycle complete! All methods available again.</Text>
            </View>
          )}
        </View>

        {/* Freestyle Calendar Preview */}
        {freestyleState.sessions.length > 0 && (
          <View style={styles.calendarCard}>
            <View style={styles.calendarHeader}>
              <IconSymbol
                ios_icon_name="calendar"
                android_material_icon_name="calendar_today"
                size={20}
                color={colors.primary}
              />
              <Text style={styles.calendarTitle}>Recent Freestyle Sessions</Text>
            </View>
            <Text style={styles.calendarSubtitle}>
              Last {Math.min(14, freestyleState.sessions.length)} days
            </Text>
            <View style={styles.calendarGrid}>
              {freestyleState.sessions
                .slice(-14)
                .reverse()
                .map((session, index) => {
                  const sessionDate = new Date(session.date);
                  const dayLabel = sessionDate.toLocaleDateString('en-US', { weekday: 'short' });
                  const dateLabel = sessionDate.getDate();
                  
                  return (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.calendarCell,
                        { backgroundColor: getDayTypeColor(session.dayType, colors) + '20' },
                      ]}
                      onPress={() => {
                        Alert.alert(
                          'Freestyle Session',
                          `${session.dayType} - ${trainingStyles.find(s => s.id === session.methodId)?.name || 'Unknown'}\n${sessionDate.toLocaleDateString()}`,
                          [{ text: 'OK' }]
                        );
                      }}
                    >
                      <Text style={styles.calendarCellDay}>{dayLabel}</Text>
                      <Text style={styles.calendarCellDate}>{dateLabel}</Text>
                      <View
                        style={[
                          styles.calendarCellBadge,
                          { backgroundColor: getDayTypeColor(session.dayType, colors) },
                        ]}
                      >
                        <Text style={styles.calendarCellBadgeText}>
                          {session.dayType === 'PUSH' ? 'Pu' : session.dayType === 'PULL' ? 'Pl' : 'L'}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
            </View>
          </View>
        )}

        {/* AI Suggest Button */}
        <TouchableOpacity style={styles.aiSuggestButton} onPress={handleAISuggest}>
          <IconSymbol
            ios_icon_name="sparkles"
            android_material_icon_name="auto_awesome"
            size={24}
            color={colors.card}
          />
          <Text style={styles.aiSuggestButtonText}>AI Suggest Today</Text>
        </TouchableOpacity>

        {/* AI Suggestion Reason */}
        {aiSuggestionReason && (
          <View style={styles.aiSuggestionReasonCard}>
            <View style={styles.aiSuggestionReasonHeader}>
              <IconSymbol
                ios_icon_name="lightbulb.fill"
                android_material_icon_name="lightbulb"
                size={20}
                color={colors.warning}
              />
              <Text style={styles.aiSuggestionReasonTitle}>AI Suggestion</Text>
            </View>
            <Text style={styles.aiSuggestionReasonText}>{aiSuggestionReason}</Text>
          </View>
        )}

        {/* Day Type Selector */}
        <View style={styles.selectorCard}>
          <Text style={styles.selectorTitle}>1. Choose Day Type</Text>
          <View style={styles.dayTypeButtons}>
            {(['PUSH', 'PULL', 'LEGS'] as const).map(dayType => {
              const allowed = allowedDayTypes[dayType].allowed;
              const reason = allowedDayTypes[dayType].reason;

              return (
                <TouchableOpacity
                  key={dayType}
                  style={[
                    styles.dayTypeButton,
                    selectedDayType === dayType && styles.dayTypeButtonSelected,
                    !allowed && styles.dayTypeButtonDisabled,
                  ]}
                  onPress={() => {
                    if (allowed) {
                      setSelectedDayType(dayType);
                      setSelectedMethod(null); // Reset method when day type changes
                    } else {
                      Alert.alert('Not Allowed', reason || 'This day type is not allowed today.');
                    }
                  }}
                  disabled={!allowed}
                >
                  <Text
                    style={[
                      styles.dayTypeButtonText,
                      selectedDayType === dayType && styles.dayTypeButtonTextSelected,
                      !allowed && styles.dayTypeButtonTextDisabled,
                    ]}
                  >
                    {dayType}
                  </Text>
                  {selectedDayType === dayType && (
                    <Text style={styles.dayTypeFocusLabel}>
                      {getFreestyleFocusLabel(dayType)}
                    </Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Method Selector */}
        {selectedDayType && (
          <View style={styles.selectorCard}>
            <Text style={styles.selectorTitle}>2. Choose Training Method</Text>
            <Text style={styles.selectorSubtitle}>
              {availableMethods.length} method{availableMethods.length !== 1 ? 's' : ''} available
            </Text>
            <View style={styles.methodsList}>
              {availableMethods.map(method => (
                <TouchableOpacity
                  key={method.id}
                  style={[
                    styles.methodCard,
                    selectedMethod === method.id && styles.methodCardSelected,
                  ]}
                  onPress={() => setSelectedMethod(method.id)}
                >
                  <View style={styles.methodCardHeader}>
                    <Text
                      style={[
                        styles.methodCardTitle,
                        selectedMethod === method.id && styles.methodCardTitleSelected,
                      ]}
                    >
                      {method.name}
                    </Text>
                    {selectedMethod === method.id && (
                      <IconSymbol
                        ios_icon_name="checkmark.circle.fill"
                        android_material_icon_name="check_circle"
                        size={24}
                        color={colors.primary}
                      />
                    )}
                  </View>
                  <Text style={styles.methodCardDescription}>{method.description}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Start Button */}
        {selectedDayType && selectedMethod && (
          <TouchableOpacity style={styles.startButton} onPress={handleStartFreestyleSession}>
            <Text style={styles.startButtonText}>Start Freestyle Session</Text>
            <IconSymbol
              ios_icon_name="arrow.right.circle.fill"
              android_material_icon_name="arrow_forward"
              size={24}
              color={colors.card}
            />
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function getDayTypeColor(dayType: string, colors: any): string {
  switch (dayType) {
    case 'PUSH':
      return colors.primary;
    case 'PULL':
      return colors.secondary;
    case 'LEGS':
      return colors.accent;
    default:
      return colors.textSecondary;
  }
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
    resetButton: {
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
      paddingBottom: 100,
    },
    setupCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 24,
      alignItems: 'center',
      boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)',
      elevation: 4,
    },
    setupTitle: {
      fontSize: 24,
      fontWeight: '800',
      color: colors.text,
      marginTop: 16,
      marginBottom: 12,
      textAlign: 'center',
    },
    setupDescription: {
      fontSize: 15,
      color: colors.textSecondary,
      textAlign: 'center',
      lineHeight: 22,
      marginBottom: 24,
    },
    rulesBox: {
      backgroundColor: colors.background,
      borderRadius: 12,
      padding: 16,
      width: '100%',
      marginBottom: 24,
    },
    rulesTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 12,
    },
    ruleItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginBottom: 8,
    },
    ruleText: {
      flex: 1,
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
    },
    weeksSelector: {
      width: '100%',
      marginBottom: 24,
    },
    weeksSelectorTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 12,
      textAlign: 'center',
    },
    weeksButtons: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 12,
    },
    weekButton: {
      width: 50,
      height: 50,
      borderRadius: 25,
      backgroundColor: colors.background,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: colors.border,
    },
    weekButtonSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    weekButtonText: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
    },
    weekButtonTextSelected: {
      color: colors.card,
    },
    setupButton: {
      backgroundColor: colors.primary,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 16,
      paddingHorizontal: 24,
      borderRadius: 12,
      gap: 8,
      width: '100%',
      boxShadow: '0px 4px 8px rgba(41, 98, 255, 0.3)',
      elevation: 4,
    },
    setupButtonText: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.card,
    },
    lastSessionCard: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
      elevation: 3,
    },
    lastSessionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 12,
    },
    lastSessionTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
    },
    lastSessionContent: {
      gap: 8,
    },
    lastSessionItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    lastSessionLabel: {
      fontSize: 14,
      color: colors.textSecondary,
    },
    lastSessionValue: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.text,
    },
    dayTypeBadgeSmall: {
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 12,
    },
    dayTypeBadgeSmallText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.card,
    },
    progressCard: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
      elevation: 3,
    },
    progressTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 12,
    },
    progressBarContainer: {
      height: 8,
      backgroundColor: colors.background,
      borderRadius: 4,
      overflow: 'hidden',
      marginBottom: 8,
    },
    progressBar: {
      height: '100%',
      backgroundColor: colors.primary,
      borderRadius: 4,
    },
    progressText: {
      fontSize: 13,
      color: colors.textSecondary,
      textAlign: 'center',
    },
    cycleResetBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: colors.success + '15',
      padding: 10,
      borderRadius: 8,
      marginTop: 12,
    },
    cycleResetText: {
      flex: 1,
      fontSize: 13,
      color: colors.success,
      fontWeight: '600',
    },
    selectorCard: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
      elevation: 3,
    },
    selectorTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 8,
    },
    selectorSubtitle: {
      fontSize: 13,
      color: colors.textSecondary,
      marginBottom: 16,
    },
    dayTypeButtons: {
      gap: 12,
    },
    dayTypeButton: {
      backgroundColor: colors.background,
      borderRadius: 12,
      padding: 16,
      borderWidth: 2,
      borderColor: colors.border,
    },
    dayTypeButtonSelected: {
      backgroundColor: colors.primary + '15',
      borderColor: colors.primary,
    },
    dayTypeButtonDisabled: {
      opacity: 0.4,
    },
    dayTypeButtonText: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
      textAlign: 'center',
    },
    dayTypeButtonTextSelected: {
      color: colors.primary,
    },
    dayTypeButtonTextDisabled: {
      color: colors.textSecondary,
    },
    dayTypeFocusLabel: {
      fontSize: 13,
      color: colors.textSecondary,
      textAlign: 'center',
      marginTop: 4,
    },
    methodsList: {
      gap: 12,
    },
    methodCard: {
      backgroundColor: colors.background,
      borderRadius: 12,
      padding: 14,
      borderWidth: 2,
      borderColor: colors.border,
    },
    methodCardSelected: {
      backgroundColor: colors.primary + '15',
      borderColor: colors.primary,
    },
    methodCardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 6,
    },
    methodCardTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      flex: 1,
    },
    methodCardTitleSelected: {
      color: colors.primary,
    },
    methodCardDescription: {
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 18,
    },
    startButton: {
      backgroundColor: colors.primary,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 16,
      paddingHorizontal: 24,
      borderRadius: 12,
      gap: 8,
      boxShadow: '0px 4px 8px rgba(41, 98, 255, 0.3)',
      elevation: 4,
      marginTop: 8,
    },
    startButtonText: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.card,
    },
    aiSuggestButton: {
      backgroundColor: colors.accent,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 16,
      paddingHorizontal: 24,
      borderRadius: 12,
      gap: 8,
      marginBottom: 16,
      boxShadow: '0px 4px 8px rgba(251, 191, 36, 0.3)',
      elevation: 4,
    },
    aiSuggestButtonText: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.card,
    },
    aiSuggestionReasonCard: {
      backgroundColor: colors.warning + '15',
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      borderLeftWidth: 4,
      borderLeftColor: colors.warning,
    },
    aiSuggestionReasonHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 8,
    },
    aiSuggestionReasonTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.warning,
      textTransform: 'uppercase',
    },
    aiSuggestionReasonText: {
      fontSize: 14,
      color: colors.text,
      lineHeight: 20,
    },
    calendarCard: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
      elevation: 3,
    },
    calendarHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 4,
    },
    calendarTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
    },
    calendarSubtitle: {
      fontSize: 13,
      color: colors.textSecondary,
      marginBottom: 12,
    },
    calendarGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    calendarCell: {
      width: 60,
      borderRadius: 8,
      padding: 8,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
    },
    calendarCellDay: {
      fontSize: 10,
      fontWeight: '600',
      color: colors.textSecondary,
      marginBottom: 2,
    },
    calendarCellDate: {
      fontSize: 16,
      fontWeight: '800',
      color: colors.text,
      marginBottom: 4,
    },
    calendarCellBadge: {
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 4,
    },
    calendarCellBadgeText: {
      fontSize: 10,
      fontWeight: '800',
      color: colors.card,
    },
  });
}
