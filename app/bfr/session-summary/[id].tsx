
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IconSymbol } from '@/components/IconSymbol';
import { colors } from '@/styles/commonStyles';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useBFRStorage } from '@/hooks/useBFRStorage';
import { bfrSessionTemplates } from '@/data/bfrSessionTemplates';

export default function BFRSessionSummaryScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { getBFRSessionLogById, completeBFRSessionLog, getBFRSetLogsForSession } = useBFRStorage();

  const [perceivedTightness, setPerceivedTightness] = useState('7');
  const [overallDifficulty, setOverallDifficulty] = useState('7');
  const [notes, setNotes] = useState('');

  const sessionLog = getBFRSessionLogById(id as string);
  const session = sessionLog
    ? bfrSessionTemplates.find(s => s.id === sessionLog.bfr_session_template_id)
    : null;
  const setLogs = sessionLog ? getBFRSetLogsForSession(sessionLog.id) : [];

  const handleSaveAndExit = async () => {
    if (!sessionLog) return;

    const tightnessRating = parseInt(perceivedTightness) || 0;
    const difficultyRating = parseInt(overallDifficulty) || 0;

    if (tightnessRating < 1 || tightnessRating > 10) {
      Alert.alert('Invalid Rating', 'Perceived tightness must be between 1 and 10.');
      return;
    }

    if (difficultyRating < 1 || difficultyRating > 10) {
      Alert.alert('Invalid Rating', 'Overall difficulty must be between 1 and 10.');
      return;
    }

    await completeBFRSessionLog(
      sessionLog.id,
      tightnessRating,
      difficultyRating,
      notes || undefined
    );

    Alert.alert('Session Saved!', 'Your BFR session has been logged successfully.', [
      {
        text: 'OK',
        onPress: () => {
          // Navigate back to BFR home
          router.replace('/(tabs)/bfr' as any);
        },
      },
    ]);
  };

  if (!sessionLog || !session) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Session not found</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.errorButton}>
            <Text style={styles.errorButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const completedSets = setLogs.filter(log => log.completed).length;
  const totalVolume = setLogs.reduce(
    (sum, log) => sum + log.weight_used * log.reps_done,
    0
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View style={{ width: 40 }} />
        <Text style={styles.title}>Session Summary</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Session Info */}
        <View style={styles.infoCard}>
          <View style={styles.successIcon}>
            <IconSymbol
              ios_icon_name="checkmark.circle.fill"
              android_material_icon_name="check_circle"
              size={64}
              color={colors.success}
            />
          </View>
          <Text style={styles.sessionName}>{session.name}</Text>
          <Text style={styles.sessionSubtitle}>
            {session.focus_area} • {session.goal_type}
          </Text>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{completedSets}</Text>
              <Text style={styles.statLabel}>Sets</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{totalVolume.toFixed(0)}</Text>
              <Text style={styles.statLabel}>Total Volume</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{sessionLog.limb_used}</Text>
              <Text style={styles.statLabel}>Limb</Text>
            </View>
          </View>
        </View>

        {/* Ratings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Session Ratings</Text>

          <View style={styles.ratingCard}>
            <View style={styles.ratingHeader}>
              <IconSymbol
                ios_icon_name="gauge"
                android_material_icon_name="speed"
                size={24}
                color={colors.primary}
              />
              <Text style={styles.ratingLabel}>Perceived Tightness (1-10)</Text>
            </View>
            <Text style={styles.ratingDescription}>
              How tight did the bands feel during the session?
            </Text>
            <TextInput
              style={styles.ratingInput}
              placeholder="7"
              placeholderTextColor={colors.textSecondary}
              keyboardType="number-pad"
              value={perceivedTightness}
              onChangeText={setPerceivedTightness}
              maxLength={2}
            />
          </View>

          <View style={styles.ratingCard}>
            <View style={styles.ratingHeader}>
              <IconSymbol
                ios_icon_name="chart.bar.fill"
                android_material_icon_name="bar_chart"
                size={24}
                color={colors.primary}
              />
              <Text style={styles.ratingLabel}>Overall Difficulty (1-10)</Text>
            </View>
            <Text style={styles.ratingDescription}>
              How challenging was this session overall?
            </Text>
            <TextInput
              style={styles.ratingInput}
              placeholder="7"
              placeholderTextColor={colors.textSecondary}
              keyboardType="number-pad"
              value={overallDifficulty}
              onChangeText={setOverallDifficulty}
              maxLength={2}
            />
          </View>
        </View>

        {/* Notes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Session Notes (Optional)</Text>
          <TextInput
            style={styles.notesInput}
            placeholder="Add any notes about this session..."
            placeholderTextColor={colors.textSecondary}
            multiline
            numberOfLines={4}
            value={notes}
            onChangeText={setNotes}
          />
        </View>

        {/* Save Button */}
        <TouchableOpacity style={styles.saveButton} onPress={handleSaveAndExit}>
          <Text style={styles.saveButtonText}>Save & Exit</Text>
        </TouchableOpacity>

        {/* Bottom padding */}
        <View style={{ height: 120 }} />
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
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
  },
  successIcon: {
    marginBottom: 16,
  },
  sessionName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  sessionSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
  },
  ratingCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
  },
  ratingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  ratingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  ratingDescription: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 12,
    lineHeight: 18,
  },
  ratingInput: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
  },
  notesInput: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    fontSize: 14,
    color: colors.text,
    minHeight: 120,
    textAlignVertical: 'top',
  },
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.background,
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
