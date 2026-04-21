
import { StyleSheet, Text, View, Pressable, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useThemeColors } from '@/styles/commonStyles';
import { IconSymbol } from '@/components/IconSymbol';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Modal() {
  const colors = useThemeColors();
  const styles = createStyles(colors);

  const handleNavigateToPlan = () => {
    router.push('/(tabs)/plan');
  };

  const handleNavigateToBFR = () => {
    router.push('/(tabs)/bfr');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Training Options</Text>
        <Pressable onPress={() => router.back()} style={styles.closeButton}>
          <IconSymbol
            ios_icon_name="xmark.circle.fill"
            android_material_icon_name="close"
            size={28}
            color={colors.textSecondary}
          />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Pressable style={styles.optionCard} onPress={handleNavigateToPlan}>
          <View style={[styles.iconContainer, { backgroundColor: colors.primary + '20' }]}>
            <IconSymbol
              ios_icon_name="calendar.badge.checkmark"
              android_material_icon_name="event_available"
              size={40}
              color={colors.primary}
            />
          </View>
          <View style={styles.optionContent}>
            <Text style={styles.optionTitle}>10-Week Plan</Text>
            <Text style={styles.optionDescription}>
              View your complete Monster Confusion training schedule with all workouts and training styles
            </Text>
          </View>
          <IconSymbol
            ios_icon_name="chevron.right"
            android_material_icon_name="chevron_right"
            size={24}
            color={colors.textSecondary}
          />
        </Pressable>

        <Pressable style={styles.optionCard} onPress={handleNavigateToBFR}>
          <View style={[styles.iconContainer, { backgroundColor: colors.accent + '20' }]}>
            <IconSymbol
              ios_icon_name="waveform.path.ecg"
              android_material_icon_name="favorite"
              size={40}
              color={colors.accent}
            />
          </View>
          <View style={styles.optionContent}>
            <Text style={styles.optionTitle}>BFR Training</Text>
            <Text style={styles.optionDescription}>
              Blood Flow Restriction training for enhanced muscle growth with lighter loads
            </Text>
          </View>
          <IconSymbol
            ios_icon_name="chevron.right"
            android_material_icon_name="chevron_right"
            size={24}
            color={colors.textSecondary}
          />
        </Pressable>

        <View style={styles.infoBox}>
          <IconSymbol
            ios_icon_name="info.circle.fill"
            android_material_icon_name="info"
            size={24}
            color={colors.primary}
          />
          <Text style={styles.infoText}>
            Choose your training approach. The 10-Week Plan follows the Monster Confusion protocol, 
            while BFR Training offers an alternative method for muscle development.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(colors: any) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 20,
      paddingBottom: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    title: {
      fontSize: 24,
      fontWeight: '800',
      color: colors.text,
    },
    closeButton: {
      padding: 4,
    },
    content: {
      padding: 20,
      paddingBottom: 40,
    },
    optionCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
      boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.08)',
      elevation: 4,
    },
    iconContainer: {
      width: 64,
      height: 64,
      borderRadius: 16,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 16,
    },
    optionContent: {
      flex: 1,
    },
    optionTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 4,
    },
    optionDescription: {
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
    },
    infoBox: {
      flexDirection: 'row',
      backgroundColor: colors.primary + '10',
      padding: 16,
      borderRadius: 12,
      gap: 12,
      marginTop: 8,
      borderLeftWidth: 3,
      borderLeftColor: colors.primary,
    },
    infoText: {
      flex: 1,
      fontSize: 14,
      color: colors.text,
      lineHeight: 20,
    },
  });
}
