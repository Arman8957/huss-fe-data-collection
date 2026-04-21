
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IconSymbol } from '@/components/IconSymbol';
import { colors } from '@/styles/commonStyles';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useBFRStorage } from '@/hooks/useBFRStorage';
import { bfrSessionTemplates } from '@/data/bfrSessionTemplates';
import { exercises } from '@/data/exercises';

export default function BFRLogDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { getBFRSessionLogById, getBFRSetLogsForSession } = useBFRStorage();

  const sessionLog = getBFRSessionLogById(id as string);
  const session = sessionLog
    ? bfrSessionTemplates.find(s => s.id === sessionLog.bfr_session_template_id)
    : null;
  const setLogs = sessionLog ? getBFRSetLogsForSession(sessionLog.id) : [];

  if (!sessionLog || !session) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Session log not found</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.errorButton}>
            <Text style={styles.errorButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  // Group sets by exercise
  const exerciseGroups = setLogs.reduce((acc, log) => {
    if (!acc[log.exercise_template_id]) {
      acc[log.exercise_template_id] = [];
    }
    acc[log.exercise_template_id].push(log);
    return acc;
  }, {} as Record<string, typeof setLogs>);

  const totalVolume = setLogs.reduce(
    (sum, log) => sum + log.weight_used * log.reps_done,
    0
  );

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
        <Text style={styles.title}>Session Details</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Session Info */}
        <View style={styles.infoCard}>
          <Text style={styles.sessionName}>{session.name}</Text>
          <Text style={styles.sessionDate}>
            {formatDate(sessionLog.started_at)}
          </Text>
          <Text style={styles.sessionTime}>
            Started at {formatTime(sessionLog.started_at)}
          </Text>

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <IconSymbol
                ios_icon_name="target"
                android_material_icon_name="track_changes"
                size={20}
                color={colors.primary}
              />
              <Text style={styles.metaText}>{session.focus_area}</Text>
            </View>
            <View style={styles.metaItem}>
              <IconSymbol
                ios_icon_name="figure.strengthtraining.traditional"
                android_material_icon_name="fitness_center"
                size={20}
                color={colors.primary}
              />
              <Text style={styles.metaText}>{session.goal_type}</Text>
            </View>
            <View style={styles.metaItem}>
              <IconSymbol
                ios_icon_name="hand.raised.fill"
                android_material_icon_name="back_hand"
                size={20}
                color={colors.primary}
              />
              <Text style={styles.metaText}>{sessionLog.limb_used}</Text>
            </View>
          </View>
        </View>

        {/* Ratings */}
        <View style={styles.ratingsCard}>
          <Text style={styles.cardTitle}>Session Ratings</Text>
          <View style={styles.ratingsRow}>
            <View style={styles.ratingItem}>
              <Text style={styles.ratingValue}>
                {sessionLog.perceived_tightness_rating}/10
              </Text>
              <Text style={styles.ratingLabel}>Tightness</Text>
            </View>
            <View style={styles.ratingItem}>
              <Text style={styles.ratingValue}>
                {sessionLog.overall_difficulty_rating}/10
              </Text>
              <Text style={styles.ratingLabel}>Difficulty</Text>
            </View>
            <View style={styles.ratingItem}>
              <Text style={styles.ratingValue}>{totalVolume.toFixed(0)}</Text>
              <Text style={styles.ratingLabel}>Volume</Text>
            </View>
          </View>
        </View>

        {/* Notes */}
        {sessionLog.notes && (
          <View style={styles.notesCard}>
            <Text style={styles.cardTitle}>Session Notes</Text>
            <Text style={styles.notesText}>{sessionLog.notes}</Text>
          </View>
        )}

        {/* Exercise Sets */}
        <View style={styles.exercisesSection}>
          <Text style={styles.sectionTitle}>Exercises & Sets</Text>
          {Object.entries(exerciseGroups).map(([exerciseId, logs]) => {
            const exercise = exercises.find(ex => ex.id === exerciseId);
            if (!exercise) return null;

            const sortedLogs = logs.sort((a, b) => a.set_index - b.set_index);

            return (
              <View key={exerciseId} style={styles.exerciseCard}>
                <Text style={styles.exerciseName}>{exercise.name}</Text>
                <View style={styles.setsTable}>
                  <View style={styles.tableHeader}>
                    <Text style={[styles.tableHeaderText, { flex: 1 }]}>Set</Text>
                    <Text style={[styles.tableHeaderText, { flex: 1 }]}>Weight</Text>
                    <Text style={[styles.tableHeaderText, { flex: 1 }]}>Reps</Text>
                    <Text style={[styles.tableHeaderText, { flex: 1 }]}>RPE</Text>
                  </View>
                  {sortedLogs.map(log => (
                    <View key={log.id} style={styles.tableRow}>
                      <Text style={[styles.tableCell, { flex: 1 }]}>{log.set_index}</Text>
                      <Text style={[styles.tableCell, { flex: 1 }]}>
                        {log.weight_used.toFixed(1)}
                      </Text>
                      <Text style={[styles.tableCell, { flex: 1 }]}>{log.reps_done}</Text>
                      <Text style={[styles.tableCell, { flex: 1 }]}>{log.rpe}</Text>
                    </View>
                  ))}
                </View>
              </View>
            );
          })}
        </View>

        {/* Bottom padding */}
        <View style={{ height: 40 }} />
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
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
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
  infoCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  sessionName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
  },
  sessionDate: {
    fontSize: 16,
    color: colors.text,
    marginBottom: 4,
  },
  sessionTime: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 16,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  ratingsCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
  },
  ratingsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  ratingItem: {
    alignItems: 'center',
  },
  ratingValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 4,
  },
  ratingLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  notesCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  notesText: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  exercisesSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
  },
  exerciseCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  setsTable: {
    gap: 8,
  },
  tableHeader: {
    flexDirection: 'row',
    paddingBottom: 8,
    borderBottomWidth: 2,
    borderBottomColor: colors.border,
  },
  tableHeaderText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    textAlign: 'center',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 8,
  },
  tableCell: {
    fontSize: 14,
    color: colors.text,
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: colors.text,
    marginBottom: 20,
  },
  errorButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  errorButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.background,
  },
});
