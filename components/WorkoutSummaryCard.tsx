
import React from 'react';
import { View, Text, StyleSheet, Image, Platform } from 'react-native';
import { useThemeColors } from '@/styles/commonStyles';
import { IconSymbol } from '@/components/IconSymbol';

interface WorkoutSummaryCardProps {
  programName: string;
  weekNumber: number;
  dayNumber: number;
  dayType: 'Push' | 'Pull' | 'Legs';
  totalSets: number;
  totalVolume: number;
  units: 'kg' | 'lb';
  completedExercises: number;
  totalExercises: number;
  absExercises?: number;
}

export const WorkoutSummaryCard = React.forwardRef<View, WorkoutSummaryCardProps>(
  (props, ref) => {
    const {
      programName,
      weekNumber,
      dayNumber,
      dayType,
      totalSets,
      totalVolume,
      units,
      completedExercises,
      totalExercises,
      absExercises,
    } = props;

    const colors = useThemeColors();
    const styles = createStyles(colors);

    const getFocusLabel = (type: 'Push' | 'Pull' | 'Legs'): string => {
      switch (type) {
        case 'Push':
          return 'Chest, Shoulders & Triceps';
        case 'Pull':
          return 'Back, Biceps & Traps';
        case 'Legs':
          return 'Quads, Hamstrings & Calves';
      }
    };

    return (
      <View ref={ref} style={styles.container}>
        {/* Header with Logo */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Image
              source={require('@/assets/images/final_quest_240x240.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>WORKOUT COMPLETE</Text>
            <Text style={styles.headerSubtitle}>Monster Confusion Builder</Text>
          </View>
        </View>

        {/* Program Info */}
        <View style={styles.programSection}>
          <View style={styles.programBadge}>
            <IconSymbol
              ios_icon_name="flame.fill"
              android_material_icon_name="local_fire_department"
              size={20}
              color={colors.accent}
            />
            <Text style={styles.programBadgeText}>UNLEASH</Text>
          </View>
          <Text style={styles.programName}>{programName}</Text>
          <Text style={styles.programProgress}>
            Week {weekNumber}, Day {dayNumber}
          </Text>
        </View>

        {/* Day Type Banner */}
        <View style={styles.dayTypeBanner}>
          <Text style={styles.dayTypeText}>{dayType.toUpperCase()} DAY</Text>
          <Text style={styles.focusLabel}>{getFocusLabel(dayType)}</Text>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, { backgroundColor: colors.success + '20' }]}>
              <IconSymbol
                ios_icon_name="checkmark.circle.fill"
                android_material_icon_name="check_circle"
                size={28}
                color={colors.success}
              />
            </View>
            <Text style={styles.statValue}>{completedExercises}/{totalExercises}</Text>
            <Text style={styles.statLabel}>Exercises</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, { backgroundColor: colors.primary + '20' }]}>
              <IconSymbol
                ios_icon_name="square.stack.3d.up.fill"
                android_material_icon_name="layers"
                size={28}
                color={colors.primary}
              />
            </View>
            <Text style={styles.statValue}>{totalSets}</Text>
            <Text style={styles.statLabel}>Total Sets</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, { backgroundColor: colors.accent + '20' }]}>
              <IconSymbol
                ios_icon_name="scalemass.fill"
                android_material_icon_name="fitness_center"
                size={28}
                color={colors.accent}
              />
            </View>
            <Text style={styles.statValue}>{totalVolume.toFixed(0)}</Text>
            <Text style={styles.statLabel}>Volume ({units})</Text>
          </View>
        </View>

        {/* Abs Badge (if applicable) */}
        {absExercises && absExercises > 0 && (
          <View style={styles.absBadge}>
            <IconSymbol
              ios_icon_name="figure.core.training"
              android_material_icon_name="fitness_center"
              size={18}
              color={colors.card}
            />
            <Text style={styles.absBadgeText}>
              + {absExercises} Core Exercise{absExercises > 1 ? 's' : ''}
            </Text>
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.footerDivider} />
          <Text style={styles.footerText}>
            💪 Keep pushing! Every rep counts.
          </Text>
          <Text style={styles.footerHashtags}>
            #MonsterConfusion #WorkoutComplete #FitnessJourney
          </Text>
        </View>
      </View>
    );
  }
);

WorkoutSummaryCard.displayName = 'WorkoutSummaryCard';

function createStyles(colors: any) {
  return StyleSheet.create({
    container: {
      width: 400,
      backgroundColor: colors.card,
      borderRadius: 24,
      padding: 24,
      boxShadow: '0px 8px 32px rgba(0, 0, 0, 0.15)',
      elevation: 8,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 20,
      gap: 12,
    },
    logoContainer: {
      width: 56,
      height: 56,
      borderRadius: 12,
      backgroundColor: colors.primary + '15',
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'hidden',
    },
    logo: {
      width: 48,
      height: 48,
    },
    headerTextContainer: {
      flex: 1,
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: '800',
      color: colors.success,
      letterSpacing: 1,
    },
    headerSubtitle: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.textSecondary,
      marginTop: 2,
    },
    programSection: {
      alignItems: 'center',
      marginBottom: 20,
      paddingVertical: 16,
      backgroundColor: colors.background,
      borderRadius: 16,
    },
    programBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.accent + '20',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 20,
      gap: 6,
      marginBottom: 12,
    },
    programBadgeText: {
      fontSize: 12,
      fontWeight: '800',
      color: colors.accent,
      letterSpacing: 1.5,
    },
    programName: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      textAlign: 'center',
      marginBottom: 6,
    },
    programProgress: {
      fontSize: 20,
      fontWeight: '800',
      color: colors.primary,
      textAlign: 'center',
    },
    dayTypeBanner: {
      backgroundColor: colors.primary,
      paddingVertical: 14,
      paddingHorizontal: 20,
      borderRadius: 12,
      marginBottom: 20,
      alignItems: 'center',
    },
    dayTypeText: {
      fontSize: 18,
      fontWeight: '800',
      color: colors.card,
      letterSpacing: 2,
      marginBottom: 4,
    },
    focusLabel: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.card,
      opacity: 0.9,
    },
    statsGrid: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 16,
      gap: 10,
    },
    statCard: {
      flex: 1,
      backgroundColor: colors.background,
      borderRadius: 12,
      padding: 14,
      alignItems: 'center',
      gap: 8,
    },
    statIconContainer: {
      width: 48,
      height: 48,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
    },
    statValue: {
      fontSize: 20,
      fontWeight: '800',
      color: colors.text,
    },
    statLabel: {
      fontSize: 11,
      fontWeight: '600',
      color: colors.textSecondary,
      textAlign: 'center',
    },
    absBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.accent,
      paddingVertical: 10,
      paddingHorizontal: 16,
      borderRadius: 10,
      gap: 8,
      marginBottom: 16,
    },
    absBadgeText: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.card,
    },
    footer: {
      alignItems: 'center',
      paddingTop: 16,
    },
    footerDivider: {
      width: '100%',
      height: 2,
      backgroundColor: colors.border,
      marginBottom: 12,
      borderRadius: 1,
    },
    footerText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.text,
      textAlign: 'center',
      marginBottom: 8,
    },
    footerHashtags: {
      fontSize: 11,
      fontWeight: '600',
      color: colors.textSecondary,
      textAlign: 'center',
    },
  });
}
