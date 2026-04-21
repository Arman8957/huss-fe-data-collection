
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
import { useRouter } from 'expo-router';
import { useBFRStorage } from '@/hooks/useBFRStorage';
import { bfrSessionTemplates } from '@/data/bfrSessionTemplates';

export default function BFRHistoryScreen() {
  const router = useRouter();
  const { bfrSessionLogs } = useBFRStorage();

  const completedLogs = bfrSessionLogs
    .filter(log => log.completed)
    .sort((a, b) => {
      const dateA = a.completed_at ? a.completed_at.getTime() : 0;
      const dateB = b.completed_at ? b.completed_at.getTime() : 0;
      return dateB - dateA;
    });

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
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
        <Text style={styles.title}>My BFR Logs</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Safety Reminder */}
        <View style={styles.safetyReminder}>
          <IconSymbol
            ios_icon_name="info.circle.fill"
            android_material_icon_name="info"
            size={20}
            color={colors.primary}
          />
          <Text style={styles.safetyText}>
            Review your past sessions to track progress and adjust future training.
          </Text>
        </View>

        {completedLogs.length === 0 ? (
          <View style={styles.emptyState}>
            <IconSymbol
              ios_icon_name="clock"
              android_material_icon_name="history"
              size={64}
              color={colors.textSecondary}
            />
            <Text style={styles.emptyText}>No BFR Sessions Yet</Text>
            <Text style={styles.emptySubtext}>
              Complete your first BFR session to see it here
            </Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={() => router.push('/bfr/sessions' as any)}
            >
              <Text style={styles.emptyButtonText}>Browse Sessions</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.logsList}>
            {completedLogs.map(log => {
              const session = bfrSessionTemplates.find(
                s => s.id === log.bfr_session_template_id
              );
              if (!session) return null;

              const completedDate = log.completed_at || log.started_at;

              return (
                <TouchableOpacity
                  key={log.id}
                  style={styles.logCard}
                  onPress={() => router.push(`/bfr/log-detail/${log.id}` as any)}
                >
                  <View style={styles.logHeader}>
                    <View style={styles.logIcon}>
                      <IconSymbol
                        ios_icon_name="checkmark.circle.fill"
                        android_material_icon_name="check_circle"
                        size={32}
                        color={colors.success}
                      />
                    </View>
                    <View style={styles.logInfo}>
                      <Text style={styles.logName}>{session.name}</Text>
                      <Text style={styles.logDate}>
                        {formatDate(completedDate)} at {formatTime(completedDate)}
                      </Text>
                      <View style={styles.logMeta}>
                        <Text style={styles.logMetaText}>{session.focus_area}</Text>
                        <Text style={styles.logMetaDot}>•</Text>
                        <Text style={styles.logMetaText}>{log.limb_used}</Text>
                        <Text style={styles.logMetaDot}>•</Text>
                        <Text style={styles.logMetaText}>
                          Completed
                        </Text>
                      </View>
                    </View>
                    <IconSymbol
                      ios_icon_name="chevron.right"
                      android_material_icon_name="chevron_right"
                      size={24}
                      color={colors.textSecondary}
                    />
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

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
  safetyReminder: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary + '20',
    borderRadius: 12,
    padding: 12,
    marginBottom: 24,
    gap: 12,
  },
  safetyText: {
    flex: 1,
    fontSize: 13,
    color: colors.text,
    lineHeight: 18,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: 24,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
  emptyButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
    marginTop: 24,
  },
  emptyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.background,
  },
  logsList: {
    gap: 12,
  },
  logCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
  },
  logHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logIcon: {
    marginRight: 12,
  },
  logInfo: {
    flex: 1,
  },
  logName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  logDate: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  logMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  logMetaText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  logMetaDot: {
    fontSize: 12,
    color: colors.textSecondary,
  },
});
