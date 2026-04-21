
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeColors } from '@/styles/commonStyles';
import { useWorkoutStorage } from '@/hooks/useWorkoutStorage';
import { useBFRStorage } from '@/hooks/useBFRStorage';
import { workoutDays } from '@/data/workoutPlan';
import { trainingStyles } from '@/data/trainingStyles';
import { bfrSessionTemplates } from '@/data/bfrSessionTemplates';
import { IconSymbol } from '@/components/IconSymbol';
import { useRouter } from 'expo-router';
import { ProgramType } from '@/types/workout';

export default function HistoryScreen() {
  const colors = useThemeColors();
  const { workoutCompletions, setLogs, userSettings, userPrograms } = useWorkoutStorage();
  const { bfrSessionLogs, bfrSetLogs } = useBFRStorage();
  const router = useRouter();
  
  const [showBFRSessions, setShowBFRSessions] = useState(false);
  const [programTypeFilter, setProgramTypeFilter] = useState<ProgramType | 'ALL'>('ALL');

  // Get completed workouts sorted by date (most recent first)
  const completedWorkouts = workoutCompletions
    .filter(c => c.completed)
    .sort((a, b) => new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime());

  // Apply program type filter
  const filteredWorkouts = programTypeFilter === 'ALL'
    ? completedWorkouts
    : completedWorkouts.filter(c => c.programType === programTypeFilter);

  // Get completed BFR sessions sorted by date (most recent first)
  const completedBFRSessions = bfrSessionLogs
    .filter(s => s.completed)
    .sort((a, b) => new Date(b.completed_at!).getTime() - new Date(a.completed_at!).getTime());

  // Combine and sort all sessions if showing BFR
  const allSessions = showBFRSessions
    ? [
        ...filteredWorkouts.map(w => ({ type: 'workout' as const, data: w })),
        ...completedBFRSessions.map(b => ({ type: 'bfr' as const, data: b })),
      ].sort((a, b) => {
        const dateA = a.type === 'workout' 
          ? new Date(a.data.completed_at).getTime()
          : new Date(a.data.completed_at!).getTime();
        const dateB = b.type === 'workout'
          ? new Date(b.data.completed_at).getTime()
          : new Date(b.data.completed_at!).getTime();
        return dateB - dateA;
      })
    : filteredWorkouts.map(w => ({ type: 'workout' as const, data: w }));

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const calculateVolume = (workoutDayId: string): number => {
    const workoutLogs = setLogs.filter(
      log => log.workout_day_id === workoutDayId && log.completed
    );
    
    return workoutLogs.reduce((sum, log) => {
      return sum + (log.weight * log.reps);
    }, 0);
  };

  const calculateBFRVolume = (sessionLogId: string): number => {
    const sessionLogs = bfrSetLogs.filter(
      log => log.bfr_session_log_id === sessionLogId && log.completed
    );
    
    return sessionLogs.reduce((sum, log) => {
      return sum + (log.weight_used * log.reps_done);
    }, 0);
  };

  const handleWorkoutPress = (workoutDayId: string) => {
    router.push(`/workout/${workoutDayId}`);
  };

  const handleBFRSessionPress = (sessionLogId: string) => {
    router.push(`/bfr/log-detail/${sessionLogId}`);
  };

  const styles = createStyles(colors);

  if (completedWorkouts.length === 0 && completedBFRSessions.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.emptyContainer}>
          <IconSymbol
            ios_icon_name="clock.fill"
            android_material_icon_name="history"
            size={80}
            color={colors.textSecondary}
          />
          <Text style={styles.emptyTitle}>No History Yet</Text>
          <Text style={styles.emptyText}>
            Complete your first workout to see it here!
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const totalWorkouts = completedWorkouts.length;
  const totalBFRSessions = completedBFRSessions.length;
  const totalSets = setLogs.filter(l => l.completed).length;
  const totalBFRSets = bfrSetLogs.filter(l => l.completed).length;
  const totalVolume = setLogs
    .filter(l => l.completed)
    .reduce((sum, log) => sum + log.weight * log.reps, 0);

  // Count workouts by type
  const builtInCount = completedWorkouts.filter(w => w.programType === 'BUILT_IN').length;
  const customCount = completedWorkouts.filter(w => w.programType === 'CUSTOM').length;
  const freestyleCount = completedWorkouts.filter(w => w.programType === 'FREESTYLE').length;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.header}>History</Text>

        <View style={styles.statsCard}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{totalWorkouts}</Text>
            <Text style={styles.statLabel}>Workouts</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{totalSets}</Text>
            <Text style={styles.statLabel}>Sets</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {Math.round(totalVolume / 1000)}k
            </Text>
            <Text style={styles.statLabel}>Volume ({userSettings.units})</Text>
          </View>
        </View>

        {/* Program Type Filter */}
        <View style={styles.filterCard}>
          <Text style={styles.filterTitle}>Filter by Type</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterButtons}
          >
            <TouchableOpacity
              style={[
                styles.filterButton,
                programTypeFilter === 'ALL' && styles.filterButtonActive,
              ]}
              onPress={() => setProgramTypeFilter('ALL')}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  programTypeFilter === 'ALL' && styles.filterButtonTextActive,
                ]}
              >
                All ({totalWorkouts})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.filterButton,
                programTypeFilter === 'BUILT_IN' && styles.filterButtonActive,
              ]}
              onPress={() => setProgramTypeFilter('BUILT_IN')}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  programTypeFilter === 'BUILT_IN' && styles.filterButtonTextActive,
                ]}
              >
                Built-in ({builtInCount})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.filterButton,
                programTypeFilter === 'CUSTOM' && styles.filterButtonActive,
              ]}
              onPress={() => setProgramTypeFilter('CUSTOM')}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  programTypeFilter === 'CUSTOM' && styles.filterButtonTextActive,
                ]}
              >
                Custom ({customCount})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.filterButton,
                programTypeFilter === 'FREESTYLE' && styles.filterButtonActive,
              ]}
              onPress={() => setProgramTypeFilter('FREESTYLE')}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  programTypeFilter === 'FREESTYLE' && styles.filterButtonTextActive,
                ]}
              >
                Freestyle ({freestyleCount})
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {totalBFRSessions > 0 && (
          <View style={styles.bfrToggleCard}>
            <View style={styles.bfrToggleHeader}>
              <IconSymbol
                ios_icon_name="waveform.path.ecg"
                android_material_icon_name="favorite"
                size={20}
                color={colors.accent}
              />
              <Text style={styles.bfrToggleTitle}>Show BFR Sessions</Text>
              <Switch
                value={showBFRSessions}
                onValueChange={setShowBFRSessions}
                trackColor={{ false: colors.border, true: colors.accent }}
                thumbColor={colors.card}
              />
            </View>
            {showBFRSessions && (
              <View style={styles.bfrStatsRow}>
                <View style={styles.bfrStatItem}>
                  <Text style={styles.bfrStatValue}>{totalBFRSessions}</Text>
                  <Text style={styles.bfrStatLabel}>BFR Sessions</Text>
                </View>
                <View style={styles.bfrStatItem}>
                  <Text style={styles.bfrStatValue}>{totalBFRSets}</Text>
                  <Text style={styles.bfrStatLabel}>BFR Sets</Text>
                </View>
              </View>
            )}
          </View>
        )}

        <View style={styles.sessionsSection}>
          {allSessions.map((session, index) => {
            if (session.type === 'workout') {
              const completion = session.data;
              
              // Handle FREESTYLE workouts
              if (completion.programType === 'FREESTYLE' && completion.freestyleMeta) {
                const { dayType, methodId } = completion.freestyleMeta;
                const trainingStyle = trainingStyles.find(s => s.id === methodId);
                const volume = calculateVolume(completion.workout_day_id);
                const setsCount = setLogs.filter(
                  log => log.workout_day_id === completion.workout_day_id && log.completed
                ).length;

                return (
                  <TouchableOpacity
                    key={`freestyle-${index}`}
                    style={styles.freestyleCard}
                    onPress={() => handleWorkoutPress(completion.workout_day_id)}
                  >
                    <View style={styles.workoutCardHeader}>
                      <View style={styles.freestyleBadge}>
                        <IconSymbol
                          ios_icon_name="bolt.fill"
                          android_material_icon_name="flash_on"
                          size={14}
                          color={colors.card}
                        />
                        <Text style={styles.freestyleBadgeText}>Freestyle</Text>
                      </View>
                      <Text style={styles.workoutDate}>
                        {formatDate(completion.completed_at)}
                      </Text>
                    </View>

                    <Text style={styles.freestyleTitle}>
                      Freestyle – {dayType} – {trainingStyle?.name || 'Unknown Method'}
                    </Text>

                    <Text style={styles.freestyleFocusLabel}>
                      {getFocusLabelForDayType(dayType)}
                    </Text>

                    <View style={styles.workoutStats}>
                      <View style={styles.workoutStatItem}>
                        <IconSymbol
                          ios_icon_name="list.bullet"
                          android_material_icon_name="format_list_bulleted"
                          size={16}
                          color={colors.textSecondary}
                        />
                        <Text style={styles.workoutStatText}>{setsCount} sets</Text>
                      </View>
                      <View style={styles.workoutStatItem}>
                        <IconSymbol
                          ios_icon_name="scalemass.fill"
                          android_material_icon_name="fitness_center"
                          size={16}
                          color={colors.textSecondary}
                        />
                        <Text style={styles.workoutStatText}>
                          {volume.toFixed(0)} {userSettings.units}
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              }

              // Handle CUSTOM workouts
              if (completion.programType === 'CUSTOM') {
                const volume = calculateVolume(completion.workout_day_id);
                const setsCount = setLogs.filter(
                  log => log.workout_day_id === completion.workout_day_id && log.completed
                ).length;

                // Try to find the custom program
                const customProgram = userPrograms.find(p => 
                  p.schedule.some(day => `custom_${p.id}_w${day.week}_d${day.dayIndex}` === completion.workout_day_id)
                );

                return (
                  <TouchableOpacity
                    key={`custom-${index}`}
                    style={styles.customCard}
                    onPress={() => handleWorkoutPress(completion.workout_day_id)}
                  >
                    <View style={styles.workoutCardHeader}>
                      <View style={styles.customBadge}>
                        <IconSymbol
                          ios_icon_name="star.fill"
                          android_material_icon_name="star"
                          size={14}
                          color={colors.card}
                        />
                        <Text style={styles.customBadgeText}>Custom</Text>
                      </View>
                      <Text style={styles.workoutDate}>
                        {formatDate(completion.completed_at)}
                      </Text>
                    </View>

                    <Text style={styles.workoutFocus}>
                      {customProgram?.name || 'Custom Workout'}
                    </Text>

                    <View style={styles.workoutStats}>
                      <View style={styles.workoutStatItem}>
                        <IconSymbol
                          ios_icon_name="list.bullet"
                          android_material_icon_name="format_list_bulleted"
                          size={16}
                          color={colors.textSecondary}
                        />
                        <Text style={styles.workoutStatText}>{setsCount} sets</Text>
                      </View>
                      <View style={styles.workoutStatItem}>
                        <IconSymbol
                          ios_icon_name="scalemass.fill"
                          android_material_icon_name="fitness_center"
                          size={16}
                          color={colors.textSecondary}
                        />
                        <Text style={styles.workoutStatText}>
                          {volume.toFixed(0)} {userSettings.units}
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              }

              // Handle BUILT_IN workouts (default)
              const workout = workoutDays.find(w => w.id === completion.workout_day_id);
              if (!workout) return null;

              const trainingStyle = trainingStyles.find(
                s => s.id === workout.training_style_id
              );
              const volume = calculateVolume(workout.id);
              const setsCount = setLogs.filter(
                log => log.workout_day_id === workout.id && log.completed
              ).length;

              return (
                <TouchableOpacity
                  key={`workout-${index}`}
                  style={styles.workoutCard}
                  onPress={() => handleWorkoutPress(workout.id)}
                >
                  <View style={styles.workoutCardHeader}>
                    <View
                      style={[
                        styles.dayTypeBadge,
                        { backgroundColor: getDayTypeColor(workout.day_type, colors) },
                      ]}
                    >
                      <Text style={styles.dayTypeText}>{workout.day_type}</Text>
                    </View>
                    <Text style={styles.workoutDate}>
                      {formatDate(completion.completed_at)}
                    </Text>
                  </View>

                  <Text style={styles.workoutFocus}>{workout.focus_label}</Text>

                  {trainingStyle && (
                    <Text style={styles.workoutStyle}>{trainingStyle.name} Training</Text>
                  )}

                  <View style={styles.workoutStats}>
                    <View style={styles.workoutStatItem}>
                      <IconSymbol
                        ios_icon_name="list.bullet"
                        android_material_icon_name="format_list_bulleted"
                        size={16}
                        color={colors.textSecondary}
                      />
                      <Text style={styles.workoutStatText}>{setsCount} sets</Text>
                    </View>
                    <View style={styles.workoutStatItem}>
                      <IconSymbol
                        ios_icon_name="scalemass.fill"
                        android_material_icon_name="fitness_center"
                        size={16}
                        color={colors.textSecondary}
                      />
                      <Text style={styles.workoutStatText}>
                        {volume.toFixed(0)} {userSettings.units}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            } else {
              // BFR Session
              const bfrSession = session.data;
              const template = bfrSessionTemplates.find(
                t => t.id === bfrSession.bfr_session_template_id
              );
              if (!template) return null;

              const volume = calculateBFRVolume(bfrSession.id);
              const setsCount = bfrSetLogs.filter(
                log => log.bfr_session_log_id === bfrSession.id && log.completed
              ).length;

              return (
                <TouchableOpacity
                  key={`bfr-${index}`}
                  style={styles.bfrSessionCard}
                  onPress={() => handleBFRSessionPress(bfrSession.id)}
                >
                  <View style={styles.bfrSessionHeader}>
                    <View style={styles.bfrSessionBadge}>
                      <IconSymbol
                        ios_icon_name="waveform.path.ecg"
                        android_material_icon_name="favorite"
                        size={16}
                        color={colors.card}
                      />
                      <Text style={styles.bfrSessionBadgeText}>BFR Session</Text>
                    </View>
                    <Text style={styles.workoutDate}>
                      {formatDate(bfrSession.completed_at!)}
                    </Text>
                  </View>

                  <Text style={styles.bfrSessionName}>{template.name}</Text>
                  <Text style={styles.bfrSessionFocus}>
                    {template.focus_area} • {template.goal_type}
                  </Text>

                  <View style={styles.workoutStats}>
                    <View style={styles.workoutStatItem}>
                      <IconSymbol
                        ios_icon_name="list.bullet"
                        android_material_icon_name="format_list_bulleted"
                        size={16}
                        color={colors.textSecondary}
                      />
                      <Text style={styles.workoutStatText}>{setsCount} sets</Text>
                    </View>
                    <View style={styles.workoutStatItem}>
                      <IconSymbol
                        ios_icon_name="chart.bar.fill"
                        android_material_icon_name="bar_chart"
                        size={16}
                        color={colors.textSecondary}
                      />
                      <Text style={styles.workoutStatText}>
                        Difficulty: {bfrSession.overall_difficulty_rating}/10
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            }
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function getDayTypeColor(dayType: string, colors: any): string {
  switch (dayType) {
    case 'Push':
      return colors.primary;
    case 'Pull':
      return colors.secondary;
    case 'Legs':
      return colors.accent;
    default:
      return colors.textSecondary;
  }
}

function getFocusLabelForDayType(dayType: 'PUSH' | 'PULL' | 'LEGS'): string {
  switch (dayType) {
    case 'PUSH':
      return 'Chest, Shoulders & Triceps';
    case 'PULL':
      return 'Back, Biceps & Traps';
    case 'LEGS':
      return 'Quads, Hamstrings & Calves';
    default:
      return '';
  }
}

function createStyles(colors: any) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      paddingTop: Platform.OS === 'android' ? 48 : 0,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      padding: 16,
      paddingBottom: 100,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 32,
    },
    emptyTitle: {
      fontSize: 24,
      fontWeight: '700',
      color: colors.text,
      marginTop: 24,
      marginBottom: 12,
      textAlign: 'center',
    },
    emptyText: {
      fontSize: 16,
      color: colors.textSecondary,
      textAlign: 'center',
      lineHeight: 24,
    },
    header: {
      fontSize: 32,
      fontWeight: '800',
      color: colors.text,
      marginBottom: 20,
    },
    statsCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 20,
      flexDirection: 'row',
      justifyContent: 'space-around',
      marginBottom: 16,
      boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
      elevation: 3,
    },
    statItem: {
      alignItems: 'center',
    },
    statValue: {
      fontSize: 28,
      fontWeight: '800',
      color: colors.primary,
      marginBottom: 4,
    },
    statLabel: {
      fontSize: 12,
      color: colors.textSecondary,
      textAlign: 'center',
    },
    statDivider: {
      width: 1,
      backgroundColor: colors.border,
    },
    filterCard: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
      elevation: 3,
    },
    filterTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 12,
    },
    filterButtons: {
      flexDirection: 'row',
      gap: 8,
    },
    filterButton: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
    },
    filterButtonActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    filterButtonText: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.text,
    },
    filterButtonTextActive: {
      color: colors.card,
    },
    bfrToggleCard: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
      elevation: 3,
      borderWidth: 1,
      borderColor: colors.accent,
    },
    bfrToggleHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    bfrToggleTitle: {
      flex: 1,
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
    },
    bfrStatsRow: {
      flexDirection: 'row',
      marginTop: 16,
      paddingTop: 16,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      gap: 24,
    },
    bfrStatItem: {
      flex: 1,
      alignItems: 'center',
    },
    bfrStatValue: {
      fontSize: 24,
      fontWeight: '800',
      color: colors.accent,
      marginBottom: 4,
    },
    bfrStatLabel: {
      fontSize: 11,
      color: colors.textSecondary,
      textAlign: 'center',
    },
    sessionsSection: {
      gap: 12,
    },
    workoutCard: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
      elevation: 3,
    },
    workoutCardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    dayTypeBadge: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 12,
    },
    dayTypeText: {
      color: colors.card,
      fontSize: 12,
      fontWeight: '700',
    },
    workoutDate: {
      fontSize: 12,
      color: colors.textSecondary,
    },
    workoutFocus: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 4,
    },
    workoutStyle: {
      fontSize: 14,
      color: colors.primary,
      marginBottom: 12,
    },
    workoutStats: {
      flexDirection: 'row',
      gap: 16,
    },
    workoutStatItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    workoutStatText: {
      fontSize: 12,
      color: colors.textSecondary,
    },
    freestyleCard: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
      elevation: 3,
      borderWidth: 2,
      borderColor: colors.warning,
    },
    freestyleBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 12,
      backgroundColor: colors.warning,
    },
    freestyleBadgeText: {
      color: colors.card,
      fontSize: 12,
      fontWeight: '700',
    },
    freestyleTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 4,
    },
    freestyleFocusLabel: {
      fontSize: 14,
      color: colors.warning,
      marginBottom: 12,
    },
    customCard: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
      elevation: 3,
      borderWidth: 2,
      borderColor: colors.secondary,
    },
    customBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 12,
      backgroundColor: colors.secondary,
    },
    customBadgeText: {
      color: colors.card,
      fontSize: 12,
      fontWeight: '700',
    },
    bfrSessionCard: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
      elevation: 3,
      borderWidth: 1,
      borderColor: colors.accent,
    },
    bfrSessionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    bfrSessionBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 12,
      backgroundColor: colors.accent,
    },
    bfrSessionBadgeText: {
      color: colors.card,
      fontSize: 12,
      fontWeight: '700',
    },
    bfrSessionName: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 4,
    },
    bfrSessionFocus: {
      fontSize: 14,
      color: colors.accent,
      marginBottom: 12,
    },
  });
}
