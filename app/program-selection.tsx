
import React, { useState } from 'react';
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
import { getAllTrainingPrograms, TrainingProgram } from '@/data/trainingPrograms';
import { useWorkoutStorage } from '@/hooks/useWorkoutStorage';

export default function ProgramSelectionScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { userPrograms, isPremiumUser, selectedProgram } = useWorkoutStorage();

  // Get only active (non-dormant) programs
  const activePrograms = getAllTrainingPrograms();

  const handleProgramTap = (programId: string) => {
    console.log('Program tapped:', programId);
    // Navigate to preview screen WITHOUT activating
    router.push({
      pathname: '/program-preview',
      params: { programId },
    });
  };

  const handleCreateCustomProgram = () => {
    if (!isPremiumUser) {
      Alert.alert(
        'Premium Preview',
        'Custom Program Builder is a Premium feature. For now you can use it in demo mode.',
        [{ text: 'OK', onPress: () => router.push('/custom-program-builder') }]
      );
      return;
    }
    router.push('/custom-program-builder');
  };

  const handleAutoCreateProgram = () => {
    if (!isPremiumUser) {
      Alert.alert(
        'Premium Preview',
        'Auto Program Creator is a Premium feature. For now you can use it in demo mode.',
        [{ text: 'OK', onPress: () => router.push('/auto-program-creator') }]
      );
      return;
    }
    router.push('/auto-program-creator');
  };

  const renderProgramCard = (program: TrainingProgram) => {
    return (
      <TouchableOpacity
        key={program.id}
        style={styles.programCard}
        onPress={() => handleProgramTap(program.id)}
      >
        <View style={styles.programHeader}>
          <View style={styles.programIconContainer}>
            <IconSymbol
              ios_icon_name="figure.strengthtraining.traditional"
              android_material_icon_name="fitness_center"
              size={32}
              color={colors.primary}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.programName}>
              {program.name}
            </Text>
            <View style={styles.programBadges}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {program.duration_weeks} Weeks
                </Text>
              </View>
              {program.id === 'monster_10_modern' && (
                <View style={[styles.badge, styles.badgeActivation]}>
                  <Text style={styles.badgeText}>
                    Activation Sets
                  </Text>
                </View>
              )}
              {(program.id === 'monster_10_modern' || program.id === 'beast_8') && (
                <View style={[styles.badge, styles.badgeAlternating]}>
                  <Text style={styles.badgeText}>
                    Alternating
                  </Text>
                </View>
              )}
            </View>
          </View>
          <IconSymbol
            ios_icon_name="chevron.right"
            android_material_icon_name="chevron_right"
            size={24}
            color={colors.textSecondary}
          />
        </View>
        
        <Text style={styles.programDescription}>
          {program.description}
        </Text>

        {program.id === 'monster_10_classic' && (
          <View style={styles.programFeatures}>
            <Text style={styles.featuresTitle}>Features:</Text>
            <View style={styles.featureItem}>
              <IconSymbol
                ios_icon_name="checkmark"
                android_material_icon_name="check"
                size={16}
                color={colors.success}
              />
              <Text style={styles.featureText}>10-week Push/Pull/Legs schedule</Text>
            </View>
            <View style={styles.featureItem}>
              <IconSymbol
                ios_icon_name="checkmark"
                android_material_icon_name="check"
                size={16}
                color={colors.success}
              />
              <Text style={styles.featureText}>Weekly method rotation</Text>
            </View>
            <View style={styles.featureItem}>
              <IconSymbol
                ios_icon_name="checkmark"
                android_material_icon_name="check"
                size={16}
                color={colors.success}
              />
              <Text style={styles.featureText}>Optional BFR integration</Text>
            </View>
            <View style={styles.featureItem}>
              <IconSymbol
                ios_icon_name="checkmark"
                android_material_icon_name="check"
                size={16}
                color={colors.success}
              />
              <Text style={styles.featureText}>Optional Abs/Core system</Text>
            </View>
          </View>
        )}

        {program.id === 'monster_10_modern' && (
          <View style={styles.programFeatures}>
            <Text style={styles.featuresTitle}>Features:</Text>
            <View style={styles.featureItem}>
              <IconSymbol
                ios_icon_name="checkmark"
                android_material_icon_name="check"
                size={16}
                color={colors.success}
              />
              <Text style={styles.featureText}>All Classic program features</Text>
            </View>
            <View style={styles.featureItem}>
              <IconSymbol
                ios_icon_name="star.fill"
                android_material_icon_name="star"
                size={16}
                color={colors.accent}
              />
              <Text style={styles.featureText}>Push days: Back + Biceps activation (2-3 sets)</Text>
            </View>
            <View style={styles.featureItem}>
              <IconSymbol
                ios_icon_name="star.fill"
                android_material_icon_name="star"
                size={16}
                color={colors.accent}
              />
              <Text style={styles.featureText}>Legs days: Chest + Shoulders + Triceps activation (2-3 sets)</Text>
            </View>
            <View style={styles.featureItem}>
              <IconSymbol
                ios_icon_name="checkmark"
                android_material_icon_name="check"
                size={16}
                color={colors.success}
              />
              <Text style={styles.featureText}>Weekly exercise rotation for variety</Text>
            </View>
          </View>
        )}

        {program.id === 'beast_8' && (
          <View style={styles.programFeatures}>
            <Text style={styles.featuresTitle}>Features:</Text>
            <View style={styles.featureItem}>
              <IconSymbol
                ios_icon_name="checkmark"
                android_material_icon_name="check"
                size={16}
                color={colors.success}
              />
              <Text style={styles.featureText}>8-week condensed program</Text>
            </View>
            <View style={styles.featureItem}>
              <IconSymbol
                ios_icon_name="star.fill"
                android_material_icon_name="star"
                size={16}
                color={colors.accent}
              />
              <Text style={styles.featureText}>Alternating weekly schedule (Push-Pull-Push-Legs / Pull-Push-Pull-Legs)</Text>
            </View>
            <View style={styles.featureItem}>
              <IconSymbol
                ios_icon_name="checkmark"
                android_material_icon_name="check"
                size={16}
                color={colors.success}
              />
              <Text style={styles.featureText}>All activation sets from Modernized program</Text>
            </View>
            <View style={styles.featureItem}>
              <IconSymbol
                ios_icon_name="checkmark"
                android_material_icon_name="check"
                size={16}
                color={colors.success}
              />
              <Text style={styles.featureText}>Optimized Legs plan (Max-OT and 10×3 removed)</Text>
            </View>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const styles = createStyles(colors);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Browse Programs</Text>
        <Text style={styles.headerSubtitle}>
          Tap any program to preview details before activating
        </Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {activePrograms.map(program => renderProgramCard(program))}

        {/* Custom Programs Section */}
        {userPrograms.length > 0 && (
          <View style={styles.customProgramsSection}>
            <Text style={styles.customProgramsTitle}>Custom Programs</Text>
            {userPrograms.map(program => (
              <TouchableOpacity
                key={program.id}
                style={styles.customProgramCard}
                onPress={() => handleProgramTap(program.id)}
              >
                <View style={styles.programHeader}>
                  <View style={styles.programIconContainer}>
                    <IconSymbol
                      ios_icon_name="star.fill"
                      android_material_icon_name="star"
                      size={32}
                      color={colors.accent}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.programName}>
                      {program.name}
                    </Text>
                    <View style={styles.programBadges}>
                      <View style={styles.badge}>
                        <Text style={styles.badgeText}>
                          {program.weeks} Weeks
                        </Text>
                      </View>
                      <View style={styles.badge}>
                        <Text style={styles.badgeText}>
                          {program.daysPerWeek} Days/Week
                        </Text>
                      </View>
                      <View style={[styles.badge, styles.badgeCustom]}>
                        <Text style={styles.badgeText}>
                          Custom
                        </Text>
                      </View>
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
            ))}
          </View>
        )}

        {/* Create Custom Program Buttons */}
        <View style={styles.createProgramSection}>
          <Text style={styles.createProgramTitle}>Create Your Own Program</Text>
          
          <TouchableOpacity
            style={styles.createButton}
            onPress={handleCreateCustomProgram}
          >
            <IconSymbol
              ios_icon_name="plus.circle.fill"
              android_material_icon_name="add_circle"
              size={24}
              color={colors.primary}
            />
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={styles.createButtonTitle}>Create Custom Program</Text>
                {!isPremiumUser && (
                  <View style={styles.premiumBadge}>
                    <IconSymbol
                      ios_icon_name="crown.fill"
                      android_material_icon_name="workspace_premium"
                      size={12}
                      color={colors.accent}
                    />
                  </View>
                )}
              </View>
              <Text style={styles.createButtonDesc}>Manually design your training split</Text>
            </View>
            <IconSymbol
              ios_icon_name="chevron.right"
              android_material_icon_name="chevron_right"
              size={20}
              color={colors.textSecondary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.createButton}
            onPress={handleAutoCreateProgram}
          >
            <IconSymbol
              ios_icon_name="wand.and.stars"
              android_material_icon_name="auto_fix_high"
              size={24}
              color={colors.accent}
            />
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={styles.createButtonTitle}>Auto Create Program</Text>
                {!isPremiumUser && (
                  <View style={styles.premiumBadge}>
                    <IconSymbol
                      ios_icon_name="crown.fill"
                      android_material_icon_name="workspace_premium"
                      size={12}
                      color={colors.accent}
                    />
                  </View>
                )}
              </View>
              <Text style={styles.createButtonDesc}>AI-generated based on your preferences</Text>
            </View>
            <IconSymbol
              ios_icon_name="chevron.right"
              android_material_icon_name="chevron_right"
              size={20}
              color={colors.textSecondary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.createButton, styles.freestyleButton]}
            onPress={() => router.push('/freestyle-workout')}
          >
            <IconSymbol
              ios_icon_name="bolt.fill"
              android_material_icon_name="flash_on"
              size={24}
              color={colors.accent}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.createButtonTitle}>Freestyle / On-the-Fly</Text>
              <Text style={styles.createButtonDesc}>Decide today what to train</Text>
            </View>
            <IconSymbol
              ios_icon_name="chevron.right"
              android_material_icon_name="chevron_right"
              size={20}
              color={colors.textSecondary}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.infoBox}>
          <IconSymbol
            ios_icon_name="info.circle.fill"
            android_material_icon_name="info"
            size={24}
            color={colors.primary}
          />
          <Text style={styles.infoText}>
            Browse programs freely. Tap any program to preview details, then activate it when you&apos;re ready to start training.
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
      paddingTop: Platform.OS === 'android' ? 48 : 0,
    },
    header: {
      padding: 20,
      paddingBottom: 16,
    },
    headerTitle: {
      fontSize: 32,
      fontWeight: '800',
      color: colors.text,
      marginBottom: 8,
    },
    headerSubtitle: {
      fontSize: 16,
      color: colors.textSecondary,
      lineHeight: 22,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      padding: 20,
      paddingTop: 0,
      paddingBottom: 120,
    },
    programCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 20,
      marginBottom: 16,
      borderWidth: 2,
      borderColor: 'transparent',
      boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)',
      elevation: 4,
    },
    programHeader: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 12,
      gap: 12,
    },
    programIconContainer: {
      width: 56,
      height: 56,
      borderRadius: 12,
      backgroundColor: colors.background,
      justifyContent: 'center',
      alignItems: 'center',
    },
    programName: {
      fontSize: 20,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 8,
    },
    programBadges: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    badge: {
      backgroundColor: colors.background,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
    },
    badgeActivation: {
      backgroundColor: colors.accent + '20',
    },
    badgeAlternating: {
      backgroundColor: colors.secondary + '20',
    },
    badgeText: {
      fontSize: 11,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    programDescription: {
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
      marginBottom: 16,
    },
    programFeatures: {
      backgroundColor: colors.background,
      borderRadius: 12,
      padding: 12,
    },
    featuresTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 8,
    },
    featureItem: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 6,
      gap: 8,
    },
    featureText: {
      flex: 1,
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 18,
    },
    infoBox: {
      flexDirection: 'row',
      backgroundColor: colors.primary + '15',
      borderRadius: 12,
      padding: 16,
      gap: 12,
      marginTop: 8,
      borderLeftWidth: 4,
      borderLeftColor: colors.primary,
    },
    infoText: {
      flex: 1,
      fontSize: 14,
      color: colors.text,
      lineHeight: 20,
    },
    customProgramsSection: {
      marginTop: 24,
      gap: 12,
    },
    customProgramsTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: colors.text,
      marginBottom: 8,
    },
    customProgramCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 20,
      marginBottom: 12,
      borderWidth: 2,
      borderColor: 'transparent',
      boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)',
      elevation: 4,
    },
    badgeCustom: {
      backgroundColor: colors.accent + '20',
    },
    createProgramSection: {
      marginTop: 24,
      gap: 12,
    },
    createProgramTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: colors.text,
      marginBottom: 8,
    },
    createButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      gap: 12,
      borderWidth: 1,
      borderColor: colors.border,
      boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
      elevation: 3,
    },
    createButtonTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 2,
    },
    createButtonDesc: {
      fontSize: 13,
      color: colors.textSecondary,
    },
    premiumBadge: {
      width: 20,
      height: 20,
      borderRadius: 10,
      backgroundColor: colors.accent + '20',
      justifyContent: 'center',
      alignItems: 'center',
    },
    freestyleButton: {
      borderWidth: 2,
      borderColor: colors.accent + '40',
      backgroundColor: colors.accent + '10',
    },
  });
}
