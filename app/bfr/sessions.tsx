
import React from 'react';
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
import { IconSymbol } from '@/components/IconSymbol';
import { colors } from '@/styles/commonStyles';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { bfrSessionTemplates } from '@/data/bfrSessionTemplates';
import { bfrExerciseLinks } from '@/data/bfrExerciseLinks';
import { useBFRStorage } from '@/hooks/useBFRStorage';
import { BFRGoalType, BFRFocusArea } from '@/types/bfr';

export default function BFRSessionsScreen() {
  const router = useRouter();
  const { filter } = useLocalSearchParams();
  const { canStartBFRSession } = useBFRStorage();

  const handleStartSession = (sessionId: string) => {
    if (!canStartBFRSession()) {
      Alert.alert(
        'Profile Required',
        'Please complete your BFR profile and acknowledge safety guidelines before starting a session.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Set Up Profile', onPress: () => router.push('/bfr/profile-setup' as any) },
        ]
      );
      return;
    }

    router.push(`/bfr/session-runner/${sessionId}` as any);
  };

  const getGoalTypeColor = (goalType: BFRGoalType): string => {
    switch (goalType) {
      case 'Hypertrophy': return colors.hypertrophy;
      case 'Conditioning': return colors.conditioning;
      case 'Deload': return colors.deload;
      case 'RehabStyle': return colors.rehab;
      default: return colors.bfrPrimary;
    }
  };

  const getFocusAreaIcon = (focusArea: BFRFocusArea): { ios: string; android: string } => {
    switch (focusArea) {
      case 'Upper':
        return { ios: 'figure.arms.open', android: 'accessibility' };
      case 'Lower':
        return { ios: 'figure.walk', android: 'directions_walk' };
      case 'Full Body':
        return { ios: 'figure.strengthtraining.traditional', android: 'fitness_center' };
      default:
        return { ios: 'figure.strengthtraining.traditional', android: 'fitness_center' };
    }
  };

  const getGoalTypeIcon = (goalType: BFRGoalType): { ios: string; android: string } => {
    switch (goalType) {
      case 'Hypertrophy':
        return { ios: 'chart.line.uptrend.xyaxis', android: 'trending_up' };
      case 'Conditioning':
        return { ios: 'heart.fill', android: 'favorite' };
      case 'Deload':
        return { ios: 'leaf.fill', android: 'eco' };
      case 'RehabStyle':
        return { ios: 'cross.case.fill', android: 'local_hospital' };
      default:
        return { ios: 'star.fill', android: 'star' };
    }
  };

  // Filter sessions if filter param is provided
  let filteredSessions = bfrSessionTemplates;
  if (filter) {
    filteredSessions = bfrSessionTemplates.filter(
      session => session.focus_area === filter
    );
  }

  // Group sessions by goal type
  const sessionsByGoal = filteredSessions.reduce((acc, session) => {
    if (!acc[session.goal_type]) {
      acc[session.goal_type] = [];
    }
    acc[session.goal_type].push(session);
    return acc;
  }, {} as Record<BFRGoalType, typeof bfrSessionTemplates>);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <IconSymbol
            ios_icon_name="chevron.left"
            android_material_icon_name="arrow_back"
            size={24}
            color={colors.text}
          />
        </TouchableOpacity>
        <Text style={styles.title}>BFR Sessions</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Info Banner */}
        <View style={styles.infoBanner}>
          <IconSymbol
            ios_icon_name="info.circle.fill"
            android_material_icon_name="info"
            size={24}
            color={colors.bfrPrimary}
          />
          <Text style={styles.infoBannerText}>
            Choose a BFR session template based on your training goal and focus area.
          </Text>
        </View>

        {/* Sessions grouped by goal type */}
        {Object.entries(sessionsByGoal).map(([goalType, sessions]) => {
          const goalColor = getGoalTypeColor(goalType as BFRGoalType);
          const goalIcon = getGoalTypeIcon(goalType as BFRGoalType);

          return (
            <View key={goalType} style={styles.goalSection}>
              <View style={[styles.goalHeader, { backgroundColor: goalColor + '15' }]}>
                <IconSymbol
                  ios_icon_name={goalIcon.ios}
                  android_material_icon_name={goalIcon.android}
                  size={24}
                  color={goalColor}
                />
                <Text style={[styles.goalTitle, { color: goalColor }]}>{goalType}</Text>
              </View>

              {sessions.map(session => {
                const focusIcon = getFocusAreaIcon(session.focus_area);
                const exerciseCount = bfrExerciseLinks.filter(
                  link => link.bfr_session_template_id === session.id
                ).length;

                return (
                  <TouchableOpacity
                    key={session.id}
                    style={[styles.sessionCard, { borderLeftColor: goalColor, borderLeftWidth: 4 }]}
                    onPress={() => handleStartSession(session.id)}
                  >
                    <View style={styles.sessionHeader}>
                      <View style={[styles.sessionIconBadge, { backgroundColor: goalColor + '20' }]}>
                        <IconSymbol
                          ios_icon_name={focusIcon.ios}
                          android_material_icon_name={focusIcon.android}
                          size={28}
                          color={goalColor}
                        />
                      </View>
                      <View style={styles.sessionHeaderText}>
                        <Text style={styles.sessionName}>{session.name}</Text>
                        <View style={styles.sessionMeta}>
                          <View style={styles.sessionMetaItem}>
                            <IconSymbol
                              ios_icon_name="figure.arms.open"
                              android_material_icon_name="accessibility"
                              size={14}
                              color={colors.textSecondary}
                            />
                            <Text style={styles.sessionMetaText}>{session.focus_area}</Text>
                          </View>
                          <View style={styles.sessionMetaItem}>
                            <IconSymbol
                              ios_icon_name="clock.fill"
                              android_material_icon_name="schedule"
                              size={14}
                              color={colors.textSecondary}
                            />
                            <Text style={styles.sessionMetaText}>{session.est_duration_minutes} min</Text>
                          </View>
                          <View style={styles.sessionMetaItem}>
                            <IconSymbol
                              ios_icon_name="list.bullet"
                              android_material_icon_name="list"
                              size={14}
                              color={colors.textSecondary}
                            />
                            <Text style={styles.sessionMetaText}>{exerciseCount} exercises</Text>
                          </View>
                        </View>
                      </View>
                    </View>

                    <Text style={styles.sessionDescription}>{session.description}</Text>

                    <View style={styles.sessionFooter}>
                      <View style={styles.sessionDetails}>
                        <View style={styles.sessionDetailItem}>
                          <IconSymbol
                            ios_icon_name="scalemass.fill"
                            android_material_icon_name="fitness_center"
                            size={16}
                            color={goalColor}
                          />
                          <Text style={styles.sessionDetailText} numberOfLines={1}>
                            {session.recommended_load_notes}
                          </Text>
                        </View>
                        <View style={styles.sessionDetailItem}>
                          <IconSymbol
                            ios_icon_name="hand.raised.fill"
                            android_material_icon_name="pan_tool"
                            size={16}
                            color={goalColor}
                          />
                          <Text style={styles.sessionDetailText} numberOfLines={1}>
                            {session.perceived_tightness_target}
                          </Text>
                        </View>
                      </View>

                      <TouchableOpacity
                        style={[styles.startButton, { backgroundColor: goalColor }]}
                        onPress={() => handleStartSession(session.id)}
                      >
                        <Text style={styles.startButtonText}>Start</Text>
                        <IconSymbol
                          ios_icon_name="arrow.right"
                          android_material_icon_name="arrow_forward"
                          size={18}
                          color={colors.card}
                        />
                      </TouchableOpacity>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          );
        })}

        {/* Bottom padding for tab bar */}
        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: Platform.OS === 'android' ? 48 : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.05)',
    elevation: 2,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: colors.background,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bfrPrimary + '15',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.bfrPrimary + '30',
  },
  infoBannerText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    lineHeight: 20,
  },
  goalSection: {
    marginBottom: 24,
  },
  goalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    marginBottom: 12,
  },
  goalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  sessionCard: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 20,
    marginBottom: 12,
    boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.08)',
    elevation: 3,
  },
  sessionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 12,
  },
  sessionIconBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sessionHeaderText: {
    flex: 1,
  },
  sessionName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
  },
  sessionMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  sessionMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sessionMetaText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  sessionDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: 16,
  },
  sessionFooter: {
    gap: 12,
  },
  sessionDetails: {
    gap: 8,
  },
  sessionDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sessionDetailText: {
    flex: 1,
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    paddingVertical: 14,
    gap: 8,
    boxShadow: '0px 4px 12px rgba(139, 92, 246, 0.3)',
    elevation: 4,
  },
  startButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.card,
  },
});
