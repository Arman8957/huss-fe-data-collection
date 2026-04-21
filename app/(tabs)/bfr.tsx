
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeColors } from '@/styles/commonStyles';
import { IconSymbol } from '@/components/IconSymbol';
import { useBFRStorage } from '@/hooks/useBFRStorage';
import { useRouter } from 'expo-router';

const BFR_DISCLAIMER = `Blood Flow Restriction (BFR) training is a specialized technique that involves restricting venous blood flow to working muscles using specialized cuffs or bands. This method allows for significant muscle growth and strength gains using lighter loads (20-30% of 1RM or 50% of 12RM), reducing joint stress while maximizing hypertrophy.

⚠️ IMPORTANT SAFETY INFORMATION:
• Consult a healthcare professional before starting BFR training
• Do not use if you have cardiovascular conditions, blood clotting disorders, or varicose veins
• Stop immediately if you experience sharp pain, numbness, or discoloration
• Never restrict blood flow for more than 5-10 minutes continuously
• Use only approved BFR equipment designed for this purpose

This app provides educational information and training protocols. You assume all responsibility for your safety and health when using BFR techniques.`;

export default function BFRScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { bfrProfile, canStartBFRSession, loading } = useBFRStorage();
  const [showDisclaimer, setShowDisclaimer] = useState(false);

  const styles = createStyles(colors);

  // Safe check for profile completion
  const isProfileComplete = bfrProfile !== null && 
    bfrProfile.experience_level !== 'NONE' && 
    bfrProfile.safety_acknowledged === true;

  const handleProfileSetup = () => {
    router.push('/bfr/profile-setup');
  };

  const handleViewSessions = () => {
    if (!isProfileComplete) {
      handleProfileSetup();
      return;
    }
    router.push('/bfr/sessions');
  };

  const handleViewHistory = () => {
    if (!isProfileComplete) {
      handleProfileSetup();
      return;
    }
    router.push('/bfr/history');
  };

  const handleEducation = () => {
    router.push('/bfr/education');
  };

  const handleIntegration = () => {
    if (!isProfileComplete) {
      handleProfileSetup();
      return;
    }
    router.push('/bfr/integration');
  };

  // Show loading state
  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>BFR Training</Text>
        <Text style={styles.headerSubtitle}>Blood Flow Restriction</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Status Card */}
        <View style={[styles.statusCard, isProfileComplete && styles.statusCardComplete]}>
          <View style={styles.statusIconContainer}>
            <IconSymbol
              ios_icon_name={isProfileComplete ? 'checkmark.circle.fill' : 'exclamationmark.circle.fill'}
              android_material_icon_name={isProfileComplete ? 'check_circle' : 'error'}
              size={32}
              color={isProfileComplete ? colors.success : colors.warning}
            />
          </View>
          <View style={styles.statusContent}>
            <Text style={styles.statusTitle}>
              {isProfileComplete ? 'Profile Complete' : 'Profile Setup Required'}
            </Text>
            <Text style={styles.statusDescription}>
              {isProfileComplete
                ? 'Your BFR profile is set up and ready to use.'
                : 'Complete your profile to unlock BFR training features.'}
            </Text>
          </View>
          {!isProfileComplete && (
            <TouchableOpacity style={styles.setupButton} onPress={handleProfileSetup}>
              <Text style={styles.setupButtonText}>Setup</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Disclaimer Card */}
        <TouchableOpacity
          style={styles.disclaimerCard}
          onPress={() => setShowDisclaimer(!showDisclaimer)}
        >
          <View style={styles.disclaimerHeader}>
            <IconSymbol
              ios_icon_name="exclamationmark.triangle.fill"
              android_material_icon_name="warning"
              size={24}
              color={colors.warning}
            />
            <Text style={styles.disclaimerTitle}>Safety Disclaimer</Text>
            <IconSymbol
              ios_icon_name={showDisclaimer ? 'chevron.up' : 'chevron.down'}
              android_material_icon_name={showDisclaimer ? 'expand_less' : 'expand_more'}
              size={24}
              color={colors.textSecondary}
            />
          </View>
          {showDisclaimer && (
            <Text style={styles.disclaimerText}>{BFR_DISCLAIMER}</Text>
          )}
        </TouchableOpacity>

        {/* BFR Features */}
        <View style={styles.featuresSection}>
          <Text style={styles.sectionTitle}>BFR Features</Text>

          <TouchableOpacity
            style={[styles.featureCard, !isProfileComplete && styles.featureCardDisabled]}
            onPress={handleViewSessions}
            disabled={!isProfileComplete}
          >
            <View style={styles.featureIconContainer}>
              <IconSymbol
                ios_icon_name="play.circle.fill"
                android_material_icon_name="play_circle"
                size={28}
                color={isProfileComplete ? colors.primary : colors.textSecondary}
              />
            </View>
            <View style={styles.featureContent}>
              <Text style={[styles.featureTitle, !isProfileComplete && styles.featureTitleDisabled]}>
                View BFR Sessions
              </Text>
              <Text style={styles.featureDescription}>
                Browse and start BFR training sessions
              </Text>
            </View>
            <IconSymbol
              ios_icon_name="chevron.right"
              android_material_icon_name="chevron_right"
              size={20}
              color={colors.textSecondary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.featureCard, !isProfileComplete && styles.featureCardDisabled]}
            onPress={handleViewHistory}
            disabled={!isProfileComplete}
          >
            <View style={styles.featureIconContainer}>
              <IconSymbol
                ios_icon_name="clock.arrow.circlepath"
                android_material_icon_name="history"
                size={28}
                color={isProfileComplete ? colors.secondary : colors.textSecondary}
              />
            </View>
            <View style={styles.featureContent}>
              <Text style={[styles.featureTitle, !isProfileComplete && styles.featureTitleDisabled]}>
                My BFR Logs
              </Text>
              <Text style={styles.featureDescription}>
                View your BFR training history
              </Text>
            </View>
            <IconSymbol
              ios_icon_name="chevron.right"
              android_material_icon_name="chevron_right"
              size={20}
              color={colors.textSecondary}
            />
          </TouchableOpacity>

          <TouchableOpacity style={styles.featureCard} onPress={handleEducation}>
            <View style={styles.featureIconContainer}>
              <IconSymbol
                ios_icon_name="book.fill"
                android_material_icon_name="menu_book"
                size={28}
                color={colors.accent}
              />
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Education & Research</Text>
              <Text style={styles.featureDescription}>
                Learn about BFR science and protocols
              </Text>
            </View>
            <IconSymbol
              ios_icon_name="chevron.right"
              android_material_icon_name="chevron_right"
              size={20}
              color={colors.textSecondary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.featureCard, !isProfileComplete && styles.featureCardDisabled]}
            onPress={handleIntegration}
            disabled={!isProfileComplete}
          >
            <View style={styles.featureIconContainer}>
              <IconSymbol
                ios_icon_name="waveform.path.ecg"
                android_material_icon_name="monitor_heart"
                size={28}
                color={isProfileComplete ? colors.error : colors.textSecondary}
              />
            </View>
            <View style={styles.featureContent}>
              <Text style={[styles.featureTitle, !isProfileComplete && styles.featureTitleDisabled]}>
                Monster Confusion Integration
              </Text>
              <Text style={styles.featureDescription}>
                Configure BFR integration with your workouts
              </Text>
            </View>
            <IconSymbol
              ios_icon_name="chevron.right"
              android_material_icon_name="chevron_right"
              size={20}
              color={colors.textSecondary}
            />
          </TouchableOpacity>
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
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    loadingText: {
      fontSize: 16,
      color: colors.textSecondary,
    },
    header: {
      padding: 16,
      paddingBottom: 8,
    },
    headerTitle: {
      fontSize: 28,
      fontWeight: '800',
      color: colors.text,
      marginBottom: 4,
    },
    headerSubtitle: {
      fontSize: 14,
      color: colors.textSecondary,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      padding: 16,
      paddingTop: 8,
      paddingBottom: 100,
    },
    statusCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 20,
      marginBottom: 16,
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: colors.warning,
      boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.08)',
      elevation: 4,
    },
    statusCardComplete: {
      borderColor: colors.success,
    },
    statusIconContainer: {
      marginRight: 16,
    },
    statusContent: {
      flex: 1,
    },
    statusTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 4,
    },
    statusDescription: {
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 18,
    },
    setupButton: {
      backgroundColor: colors.primary,
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 10,
    },
    setupButtonText: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.card,
    },
    disclaimerCard: {
      backgroundColor: colors.warning + '15',
      borderRadius: 16,
      padding: 20,
      marginBottom: 24,
      borderLeftWidth: 4,
      borderLeftColor: colors.warning,
    },
    disclaimerHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    disclaimerTitle: {
      flex: 1,
      fontSize: 16,
      fontWeight: '700',
      color: colors.warning,
    },
    disclaimerText: {
      fontSize: 13,
      color: colors.text,
      lineHeight: 20,
      marginTop: 12,
    },
    featuresSection: {
      marginBottom: 16,
    },
    sectionTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: colors.text,
      marginBottom: 16,
    },
    featureCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 16,
      marginBottom: 12,
      flexDirection: 'row',
      alignItems: 'center',
      boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.06)',
      elevation: 2,
    },
    featureCardDisabled: {
      opacity: 0.5,
    },
    featureIconContainer: {
      width: 48,
      height: 48,
      borderRadius: 12,
      backgroundColor: colors.background,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 14,
    },
    featureContent: {
      flex: 1,
    },
    featureTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 4,
    },
    featureTitleDisabled: {
      color: colors.textSecondary,
    },
    featureDescription: {
      fontSize: 12,
      color: colors.textSecondary,
      lineHeight: 16,
    },
  });
}
