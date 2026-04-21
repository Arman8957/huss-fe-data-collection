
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
import { useThemeColors } from '@/styles/commonStyles';
import { useRouter } from 'expo-router';
import { useBFRStorage } from '@/hooks/useBFRStorage';
import { BFRIntegrationMode } from '@/types/bfr';

export default function BFRIntegrationScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { bfrIntegrationPreference, updateBFRIntegrationMode, updateIPCPreference, updatePEICPreference } = useBFRStorage();

  const modes: {
    id: BFRIntegrationMode;
    label: string;
    description: string;
    infoBox?: string;
    icon: string;
    androidIcon: string;
  }[] = [
    {
      id: 'OFF',
      label: 'Off',
      description:
        'BFR module is completely separate. No integration with Monster Confusion workouts.',
      icon: 'xmark.circle',
      androidIcon: 'cancel',
    },
    {
      id: 'COMPLEMENT',
      label: 'Complement',
      description:
        'BFR exercises will be added as finishers at the end of your scheduled workouts, focusing on 2 muscles from that day.',
      infoBox: 'BFR finishers will be added as additional exercises after your main workout, targeting key muscle groups for enhanced hypertrophy with reduced load.',
      icon: 'plus.circle',
      androidIcon: 'add_circle',
    },
    {
      id: 'REPLACE_ACCESSORIES',
      label: 'Replace',
      description:
        'Replace specific high-volume accessory exercises with BFR 30-15-15-15 protocol. Main compound lifts remain unchanged.',
      infoBox: 'Specific high-volume exercises will be swapped to the BFR 30-15-15-15 reps protocol. This is NOT the recommended option - Complement is preferred for optimal results.',
      icon: 'arrow.triangle.2.circlepath',
      androidIcon: 'sync',
    },
  ];

  const handleModeChange = async (mode: BFRIntegrationMode) => {
    if (mode === 'REPLACE_ACCESSORIES') {
      Alert.alert(
        'Replace Accessory Work',
        'This will replace isolation and accessory exercises in your Monster Confusion workouts with BFR alternatives. Main compound lifts will not be affected. Continue?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Enable',
            onPress: async () => {
              await updateBFRIntegrationMode(mode);
              Alert.alert('Integration Updated', 'BFR integration mode has been updated.');
            },
          },
        ]
      );
    } else {
      await updateBFRIntegrationMode(mode);
      Alert.alert('Integration Updated', 'BFR integration mode has been updated.');
    }
  };

  const styles = createStyles(colors);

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
        <Text style={styles.title}>MC Integration</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.infoCard}>
          <IconSymbol
            ios_icon_name="info.circle.fill"
            android_material_icon_name="info"
            size={24}
            color={colors.primary}
          />
          <Text style={styles.infoText}>
            Choose how BFR training integrates with your Monster Confusion workouts. You can
            keep them separate or add BFR elements to your main training.
          </Text>
        </View>

        <View style={styles.modesSection}>
          {modes.map(mode => {
            const isActive = bfrIntegrationPreference.mode === mode.id;
            return (
              <View key={mode.id}>
                <TouchableOpacity
                  style={[styles.modeCard, isActive && styles.modeCardActive]}
                  onPress={() => handleModeChange(mode.id)}
                >
                  <View style={styles.modeHeader}>
                    <View
                      style={[
                        styles.modeIconContainer,
                        isActive && styles.modeIconContainerActive,
                      ]}
                    >
                      <IconSymbol
                        ios_icon_name={mode.icon as any}
                        android_material_icon_name={mode.androidIcon}
                        size={24}
                        color={isActive ? colors.background : colors.primary}
                      />
                    </View>
                    <View style={styles.modeTitleContainer}>
                      <Text style={[styles.modeLabel, isActive && styles.modeLabelActive]}>
                        {mode.label}
                      </Text>
                      {isActive && (
                        <View style={styles.activeBadge}>
                          <Text style={styles.activeBadgeText}>Active</Text>
                        </View>
                      )}
                    </View>
                    <View
                      style={[styles.radioOuter, isActive && styles.radioOuterActive]}
                    >
                      {isActive && <View style={styles.radioInner} />}
                    </View>
                  </View>
                  <Text style={styles.modeDescription}>{mode.description}</Text>
                </TouchableOpacity>
                
                {/* Info box for Complement and Replace modes */}
                {mode.infoBox && isActive && (
                  <View style={styles.infoBoxContainer}>
                    <IconSymbol
                      ios_icon_name="info.circle"
                      android_material_icon_name="info"
                      size={16}
                      color={colors.accent}
                    />
                    <Text style={styles.infoBoxText}>{mode.infoBox}</Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {/* IPC and PEIC toggles - only show when BFR is enabled */}
        {bfrIntegrationPreference.mode !== 'OFF' && (
          <View style={styles.additionalOptionsSection}>
            <Text style={styles.sectionTitle}>Additional Options</Text>
            
            {/* IPC Toggle */}
            <TouchableOpacity
              style={styles.toggleCard}
              onPress={() => updateIPCPreference(!bfrIntegrationPreference.enableIPC)}
            >
              <View style={styles.toggleContent}>
                <View style={styles.toggleIconContainer}>
                  <IconSymbol
                    ios_icon_name="bolt.heart.fill"
                    android_material_icon_name="favorite"
                    size={24}
                    color={colors.primary}
                  />
                </View>
                <View style={styles.toggleTextContainer}>
                  <Text style={styles.toggleLabel}>Ischemic Pre-Conditioning (IPC)</Text>
                  <Text style={styles.toggleDescription}>
                    2-3 cycles of passive limb occlusion before heavy workouts (≤8 reps)
                  </Text>
                </View>
                <View
                  style={[
                    styles.toggleSwitch,
                    bfrIntegrationPreference.enableIPC && styles.toggleSwitchActive,
                  ]}
                >
                  <View
                    style={[
                      styles.toggleSwitchThumb,
                      bfrIntegrationPreference.enableIPC && styles.toggleSwitchThumbActive,
                    ]}
                  />
                </View>
              </View>
            </TouchableOpacity>

            {/* PEIC Toggle */}
            <TouchableOpacity
              style={styles.toggleCard}
              onPress={() => updatePEICPreference(!bfrIntegrationPreference.enablePEIC)}
            >
              <View style={styles.toggleContent}>
                <View style={styles.toggleIconContainer}>
                  <IconSymbol
                    ios_icon_name="heart.circle.fill"
                    android_material_icon_name="favorite"
                    size={24}
                    color={colors.secondary}
                  />
                </View>
                <View style={styles.toggleTextContainer}>
                  <Text style={styles.toggleLabel}>Post-Exercise Ischemic Conditioning (PEIC)</Text>
                  <Text style={styles.toggleDescription}>
                    Recovery protocol after workouts and on rest days
                  </Text>
                </View>
                <View
                  style={[
                    styles.toggleSwitch,
                    bfrIntegrationPreference.enablePEIC && styles.toggleSwitchActive,
                  ]}
                >
                  <View
                    style={[
                      styles.toggleSwitchThumb,
                      bfrIntegrationPreference.enablePEIC && styles.toggleSwitchThumbActive,
                    ]}
                  />
                </View>
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* Bottom padding */}
        <View style={{ height: 100 }} />
      </ScrollView>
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
      flexDirection: 'row',
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 16,
      marginBottom: 24,
      alignItems: 'flex-start',
    },
    infoText: {
      flex: 1,
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
      marginLeft: 12,
    },
    modesSection: {
      gap: 12,
      marginBottom: 24,
    },
    modeCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 16,
      borderWidth: 2,
      borderColor: 'transparent',
    },
    modeCardActive: {
      borderColor: colors.primary,
    },
    modeHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    modeIconContainer: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.primary + '20',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    modeIconContainerActive: {
      backgroundColor: colors.primary,
    },
    modeTitleContainer: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    modeLabel: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
    },
    modeLabelActive: {
      color: colors.primary,
    },
    activeBadge: {
      backgroundColor: colors.primary + '20',
      borderRadius: 12,
      paddingVertical: 2,
      paddingHorizontal: 8,
    },
    activeBadgeText: {
      fontSize: 11,
      fontWeight: '600',
      color: colors.primary,
    },
    radioOuter: {
      width: 24,
      height: 24,
      borderRadius: 12,
      borderWidth: 2,
      borderColor: colors.textSecondary,
      justifyContent: 'center',
      alignItems: 'center',
    },
    radioOuterActive: {
      borderColor: colors.primary,
    },
    radioInner: {
      width: 12,
      height: 12,
      borderRadius: 6,
      backgroundColor: colors.primary,
    },
    modeDescription: {
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
    },
    infoBoxContainer: {
      flexDirection: 'row',
      backgroundColor: colors.accent + '15',
      borderRadius: 12,
      padding: 12,
      marginTop: 8,
      marginBottom: 4,
      alignItems: 'flex-start',
      borderLeftWidth: 3,
      borderLeftColor: colors.accent,
    },
    infoBoxText: {
      flex: 1,
      fontSize: 13,
      color: colors.text,
      lineHeight: 18,
      marginLeft: 8,
    },
    additionalOptionsSection: {
      marginTop: 8,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 16,
    },
    toggleCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 16,
      marginBottom: 12,
    },
    toggleContent: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    toggleIconContainer: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.highlight,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    toggleTextContainer: {
      flex: 1,
    },
    toggleLabel: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 4,
    },
    toggleDescription: {
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 18,
    },
    toggleSwitch: {
      width: 50,
      height: 30,
      borderRadius: 15,
      backgroundColor: colors.border,
      padding: 2,
      justifyContent: 'center',
    },
    toggleSwitchActive: {
      backgroundColor: colors.primary,
    },
    toggleSwitchThumb: {
      width: 26,
      height: 26,
      borderRadius: 13,
      backgroundColor: colors.card,
      boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.2)',
      elevation: 2,
    },
    toggleSwitchThumbActive: {
      alignSelf: 'flex-end',
    },
  });
}
