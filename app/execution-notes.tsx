
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/styles/commonStyles';
import { IconSymbol } from '@/components/IconSymbol';
import { useRouter } from 'expo-router';

export default function ExecutionNotesScreen() {
  const router = useRouter();

  const notes = [
    {
      number: '1️⃣',
      title: 'Workout Duration Rule',
      icon: 'timer',
      iconAndroid: 'schedule',
      points: [
        'Aim to complete all sessions in under 60 minutes.',
        'Preferred target is 45–60 minutes to maximize hormonal response, focus, and intensity density.',
        'If volume becomes too long, reduce accessory work first, not compounds.',
      ],
    },
    {
      number: '2️⃣',
      title: 'Adaptability + Personal Split',
      icon: 'calendar',
      iconAndroid: 'event',
      points: [
        'The Monster Confusion Cycle is designed around a 3-day Push / Pull / Legs example but can be adapted to any preferred split or weekly rhythm.',
        'Users may adjust rest days, but must NOT modify weekly method order for a given muscle group.',
      ],
    },
    {
      number: '3️⃣',
      title: 'Westside Days — Customization Allowed',
      icon: 'dumbbell',
      iconAndroid: 'fitness_center',
      points: [
        'Max Effort variations may change weekly based on sticking points.',
        'Dynamic work must follow short-rest breathing (15 deep breaths).',
        'Assistance work should target known weak links.',
      ],
    },
    {
      number: '4️⃣',
      title: 'Bulldozer Rest-Pause Execution',
      icon: 'pause.circle',
      iconAndroid: 'pause_circle',
      points: [
        'Choose a moderately heavy weight that you can perform with clean reps.',
        'Perform as many reps as possible WITHOUT failure.',
        'Rest 10–15 deep breaths, repeat until target total reps (20, 50, or 100) is achieved.',
        'Do not push to technical breakdown.',
      ],
    },
    {
      number: '5️⃣',
      title: 'Yates Day Caution Rules',
      icon: 'exclamationmark.triangle',
      iconAndroid: 'warning',
      points: [
        'Use rest-pause, forced reps, static holds, and controlled negatives only for upper-body work.',
        'DO NOT apply extreme negatives or high-risk intensification methods to:',
        '  - Squats',
        '  - Deadlifts',
        'Primary goal is controlled high-effort output, not reckless failure.',
      ],
    },
    {
      number: '6️⃣',
      title: '20-Rep Squat Protocol',
      icon: 'figure.strengthtraining.traditional',
      iconAndroid: 'fitness_center',
      points: [
        'Treated as a mental + metabolic challenge set.',
        'Use a weight around your ~10–12 rep max.',
        'Perform continuous reps with deep breaths between reps, without racking bar.',
      ],
    },
    {
      number: '7️⃣',
      title: 'General Safety + Common Sense',
      icon: 'shield.checkered',
      iconAndroid: 'verified_user',
      points: [
        'Warm-up sets do not count toward prescribed working sets.',
        'Technique must remain strict regardless of rep target.',
        'If joint pain appears (not muscular burn), reduce load immediately.',
        'If performance crashes, switch to earlier week style or deload.',
      ],
    },
    {
      number: '8️⃣',
      title: 'Load Selection Guidelines',
      icon: 'scalemass',
      iconAndroid: 'scale',
      points: [
        'When unsure, start lighter and add load next session.',
        'The program\'s power is variation, not ego loading.',
        'Log perceived exertion to track recovery trends.',
      ],
    },
    {
      number: '9️⃣',
      title: 'Recovery Priorities',
      icon: 'bed.double',
      iconAndroid: 'hotel',
      points: [
        'Sleep, hydration, protein intake, and stress management are required to extract benefits.',
        'Muscle confusion works only with adequate recovery resources.',
      ],
    },
    {
      number: '🔟',
      title: 'When to Modify Volume',
      icon: 'slider.horizontal.3',
      iconAndroid: 'tune',
      points: [
        'Reduce accessory work if:',
        '  - You exceed 60 min frequently',
        '  - CNS fatigue persists >1 week',
        '  - Strength rapidly declines',
        'Increase rest between weeks if needed; progression is more important than calendar speed.',
      ],
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <IconSymbol
            ios_icon_name="chevron.left"
            android_material_icon_name="arrow_back"
            size={24}
            color={colors.text}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Execution Notes</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.introCard}>
          <IconSymbol
            ios_icon_name="info.circle.fill"
            android_material_icon_name="info"
            size={32}
            color={colors.primary}
          />
          <Text style={styles.introTitle}>Important Execution Notes</Text>
          <Text style={styles.introText}>
            These rules ensure correct usage, safety, and progression throughout the Monster Confusion Cycle.
          </Text>
        </View>

        {notes.map((note, index) => (
          <View key={index} style={styles.noteCard}>
            <View style={styles.noteHeader}>
              <View style={styles.iconContainer}>
                <IconSymbol
                  ios_icon_name={note.icon}
                  android_material_icon_name={note.iconAndroid}
                  size={24}
                  color={colors.primary}
                />
              </View>
              <View style={styles.noteTitleContainer}>
                <Text style={styles.noteNumber}>{note.number}</Text>
                <Text style={styles.noteTitle}>{note.title}</Text>
              </View>
            </View>
            <View style={styles.noteContent}>
              {note.points.map((point, pointIndex) => (
                <View key={pointIndex} style={styles.pointRow}>
                  <Text style={styles.bullet}>•</Text>
                  <Text style={styles.pointText}>{point}</Text>
                </View>
              ))}
            </View>
          </View>
        ))}

        <View style={styles.finalMessageCard}>
          <IconSymbol
            ios_icon_name="bolt.fill"
            android_material_icon_name="flash_on"
            size={28}
            color={colors.accent}
          />
          <Text style={styles.finalMessageTitle}>Final Message</Text>
          <Text style={styles.finalMessageText}>
            The Monster Confusion Cycle is not designed for comfort or routine familiarity. 
            It is built to force adaptation through stimulus rotation, strategic discomfort, 
            and performance variability while preventing plateauing of neuromuscular demand, 
            speed, strength, and hypertrophy patterns.
          </Text>
        </View>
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
    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.05)',
    elevation: 2,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 120,
  },
  introCard: {
    backgroundColor: colors.card,
    padding: 20,
    borderRadius: 16,
    marginBottom: 24,
    alignItems: 'center',
    boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.1)',
    elevation: 3,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  introTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
    marginTop: 12,
    marginBottom: 8,
    textAlign: 'center',
  },
  introText: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  noteCard: {
    backgroundColor: colors.card,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
    elevation: 2,
  },
  noteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  noteTitleContainer: {
    flex: 1,
  },
  noteNumber: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 2,
  },
  noteTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  noteContent: {
    paddingLeft: 4,
  },
  pointRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  bullet: {
    fontSize: 16,
    color: colors.primary,
    marginRight: 8,
    marginTop: 2,
  },
  pointText: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
  finalMessageCard: {
    backgroundColor: colors.accent + '15',
    padding: 20,
    borderRadius: 16,
    marginTop: 8,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.accent,
    boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.1)',
    elevation: 3,
  },
  finalMessageTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginTop: 12,
    marginBottom: 12,
    textAlign: 'center',
  },
  finalMessageText: {
    fontSize: 15,
    color: colors.text,
    textAlign: 'center',
    lineHeight: 24,
    fontWeight: '500',
  },
});
