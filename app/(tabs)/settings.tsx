
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
  Switch,
  Modal,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useWorkoutStorage } from '@/hooks/useWorkoutStorage';
import { useBFRStorage } from '@/hooks/useBFRStorage';
import { IconSymbol } from '@/components/IconSymbol';
import { useThemeColors } from '@/styles/commonStyles';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { BFRIntegrationMode } from '@/types/bfr';
import { AbsScheduleMode } from '@/types/workout';
import { getAbsScheduleDescription } from '@/utils/absHelpers';
import { getTrainingProgramById } from '@/data/trainingPrograms';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SELECTED_PROGRAM_KEY = '@selected_program';

export default function SettingsScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  
  const { 
    clearAllData, 
    userSettings, 
    saveUserSettings,
    updateUnits, 
    updateNotifications,
    updateAbsScheduleMode,
    workoutCompletions,
    setLogs,
    isDarkMode,
    setIsDarkMode,
    selectedProgram,
    updateSelectedProgram,
    isPremiumUser,
    setIsPremiumUser,
  } = useWorkoutStorage();

  const {
    bfrProfile,
    bfrIntegrationPreference,
    updateBFRIntegrationMode,
    updateIPCPreference,
  } = useBFRStorage();

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date(userSettings.start_date));
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [showAbsModal, setShowAbsModal] = useState(false);
  const [notificationTiming, setNotificationTiming] = useState<'day_before' | 'same_day' | 'both'>('both');

  const currentProgram = selectedProgram ? getTrainingProgramById(selectedProgram) : null;

  const handleResetProgram = () => {
    Alert.alert(
      'Reset Cycle - First Confirmation',
      'This will clear all WorkoutCompletion and SetLog entries, but will NOT delete your training plan. Are you sure you want to continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Continue',
          style: 'destructive',
          onPress: () => {
            // Second verification
            Alert.alert(
              'Reset Cycle - Final Confirmation',
              'This action cannot be undone. All your workout progress will be permanently deleted. Are you absolutely sure?',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Reset Everything',
                  style: 'destructive',
                  onPress: async () => {
                    await clearAllData();
                    Alert.alert('Success', 'Your cycle has been reset.');
                  },
                },
              ]
            );
          },
        },
      ]
    );
  };

  const handleChangeProgram = () => {
    Alert.alert(
      'Change Training Program',
      'Changing your program will reset all your progress. This action cannot be undone. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Change Program',
          style: 'destructive',
          onPress: async () => {
            try {
              // Clear all workout data
              await clearAllData();
              // Clear the selected program
              await AsyncStorage.removeItem(SELECTED_PROGRAM_KEY);
              // Navigate to program selection
              router.push('/program-selection');
            } catch (error) {
              console.error('Error changing program:', error);
              Alert.alert('Error', 'Failed to change program. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleToggleUnits = () => {
    const newUnits = userSettings.units === 'kg' ? 'lb' : 'kg';
    updateUnits(newUnits);
  };

  const handleToggleNotifications = (value: boolean) => {
    updateNotifications(value);
    if (value) {
      setShowNotificationModal(true);
    }
  };

  const handleToggleDarkMode = async (value: boolean) => {
    await setIsDarkMode(value);
  };

  const handleEditStartDate = () => {
    setShowDatePicker(true);
  };

  const handleDateChange = (event: any, date?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    
    if (date) {
      setSelectedDate(date);
      if (Platform.OS === 'android') {
        confirmStartDate(date);
      }
    }
  };

  const confirmStartDate = async (date: Date) => {
    const updatedSettings = {
      ...userSettings,
      start_date: date,
    };
    await saveUserSettings(updatedSettings);
    setShowDatePicker(false);
    Alert.alert('Success', 'Start date updated successfully.');
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleBFRModeChange = async (mode: BFRIntegrationMode) => {
    if (mode !== 'OFF' && !bfrProfile) {
      Alert.alert(
        'BFR Profile Required',
        'You must complete your BFR profile before enabling BFR integration. Would you like to set up your profile now?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Set Up Profile',
            onPress: () => router.push('/bfr/profile-setup'),
          },
        ]
      );
      return;
    }

    await updateBFRIntegrationMode(mode);
    
    let modeLabel = mode;
    if (mode === 'COMPLEMENT') modeLabel = 'Complement';
    else if (mode === 'REPLACE_ACCESSORIES') modeLabel = 'Replace';
    else if (mode === 'OFF') modeLabel = 'Off';
    
    Alert.alert('Success', `BFR integration mode set to: ${modeLabel}`);
  };

  const handleToggleIPC = async (value: boolean) => {
    await updateIPCPreference(value);
  };

  const handleAbsModeChange = async (mode: AbsScheduleMode) => {
    await updateAbsScheduleMode(mode);
    setShowAbsModal(false);
    Alert.alert('Success', `Abs training schedule updated to: ${getAbsScheduleDescription(mode)}`);
  };

  const handleOpenBFRModule = () => {
    router.push('/(tabs)/bfr');
  };

  const handleOpenExecutionNotes = () => {
    router.push('/execution-notes');
  };

  const completedWorkouts = workoutCompletions.filter(c => c.completed).length;
  const totalVolume = setLogs.reduce((sum, log) => {
    if (log.completed) {
      return sum + (log.weight * log.reps);
    }
    return sum;
  }, 0);

  const styles = createStyles(colors);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.header}>Settings</Text>

        {/* Premium Features Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Premium Features</Text>

          <View style={styles.settingRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>Premium Status</Text>
              <Text style={styles.settingDescription}>
                {isPremiumUser ? 'Premium active - All features unlocked' : 'Upgrade required for custom programs'}
              </Text>
            </View>
            <Switch
              value={isPremiumUser}
              onValueChange={setIsPremiumUser}
              trackColor={{ false: colors.textSecondary, true: colors.accent }}
              thumbColor={Platform.OS === 'ios' ? undefined : '#fff'}
            />
          </View>

          {isPremiumUser && (
            <View style={styles.premiumActiveCard}>
              <IconSymbol
                ios_icon_name="crown.fill"
                android_material_icon_name="workspace_premium"
                size={32}
                color={colors.accent}
              />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.premiumActiveTitle}>Premium Active</Text>
                <Text style={styles.premiumActiveDescription}>
                  You have access to all premium features including custom program creation
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Appearance Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Appearance</Text>

          <View style={styles.settingRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>Dark Mode</Text>
              <Text style={styles.settingDescription}>
                {isDarkMode ? 'Dark theme enabled' : 'Light theme enabled'}
              </Text>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={handleToggleDarkMode}
              trackColor={{ false: colors.textSecondary, true: colors.primary }}
              thumbColor={Platform.OS === 'ios' ? undefined : '#fff'}
            />
          </View>
        </View>

        {/* Camera Features Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Camera Features</Text>
          
          <TouchableOpacity
            style={[styles.button, styles.cameraTestButton]}
            onPress={() => router.push('/camera-test')}
          >
            <IconSymbol
              ios_icon_name="camera.fill"
              android_material_icon_name="camera_alt"
              size={20}
              color="#fff"
            />
            <Text style={[styles.buttonText, styles.cameraTestButtonText]}>
              Test Camera Rep Counter
            </Text>
          </TouchableOpacity>
          
          <Text style={styles.cameraTestDescription}>
            Test the camera&apos;s ability to count reps and provide form feedback with a 10 push-up challenge
          </Text>
        </View>

        {/* Program Guidelines Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Program Guidelines</Text>
          
          <TouchableOpacity
            style={[styles.button, styles.guidelinesButton]}
            onPress={handleOpenExecutionNotes}
          >
            <IconSymbol
              ios_icon_name="doc.text.fill"
              android_material_icon_name="description"
              size={20}
              color="#fff"
            />
            <Text style={[styles.buttonText, styles.guidelinesButtonText]}>
              View Execution Notes
            </Text>
          </TouchableOpacity>
          
          <Text style={styles.guidelinesDescription}>
            Important rules for correct usage, safety, and progression
          </Text>

          <TouchableOpacity
            style={[styles.button, styles.trainingMethodsButton]}
            onPress={() => router.push('/training-methods')}
          >
            <IconSymbol
              ios_icon_name="book.fill"
              android_material_icon_name="menu_book"
              size={20}
              color="#fff"
            />
            <Text style={[styles.buttonText, styles.trainingMethodsButtonText]}>
              Training Methods Library
            </Text>
          </TouchableOpacity>
          
          <Text style={styles.guidelinesDescription}>
            Learn about all training methods used in the program
          </Text>
        </View>

        {/* Abs Training Section - UPDATED WITH DIFFERENT COLOR */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Abs Training</Text>
          
          <TouchableOpacity 
            style={styles.absSettingRow}
            onPress={() => setShowAbsModal(true)}
          >
            <View style={styles.absIconContainer}>
              <IconSymbol
                ios_icon_name="figure.core.training"
                android_material_icon_name="fitness_center"
                size={24}
                color="#10b981"
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>Abs Schedule</Text>
              <Text style={styles.settingDescription}>
                {getAbsScheduleDescription(userSettings.abs_schedule_mode)}
              </Text>
            </View>
            <IconSymbol
              ios_icon_name="chevron.right"
              android_material_icon_name="chevron_right"
              size={20}
              color={colors.textSecondary}
            />
          </TouchableOpacity>

          {userSettings.abs_schedule_mode !== 'none' && (
            <View style={styles.absInfoCard}>
              <Text style={styles.infoLabel}>Core Finisher Details</Text>
              <Text style={styles.settingDescription}>
                • 3 sets × 10–12 reps per exercise{'\n'}
                • 60–90 sec rest between sets{'\n'}
                • Automatic exercise selection{'\n'}
                • No repeats within the same week
              </Text>
            </View>
          )}
        </View>

        {/* BFR Integration Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>BFR Integration</Text>
          
          <View style={styles.bfrModeContainer}>
            <Text style={styles.settingLabel}>Integration Mode</Text>
            <Text style={styles.bfrModeDescription}>
              Control how BFR appears in Monster Confusion workouts
            </Text>
            
            <View style={styles.bfrModeButtons}>
              <TouchableOpacity
                style={[
                  styles.bfrModeButton,
                  bfrIntegrationPreference.mode === 'OFF' && styles.bfrModeButtonActive,
                ]}
                onPress={() => handleBFRModeChange('OFF')}
              >
                <Text
                  style={[
                    styles.bfrModeButtonText,
                    bfrIntegrationPreference.mode === 'OFF' && styles.bfrModeButtonTextActive,
                  ]}
                >
                  OFF
                </Text>
                <Text
                  style={[
                    styles.bfrModeButtonSubtext,
                    bfrIntegrationPreference.mode === 'OFF' && styles.bfrModeButtonSubtextActive,
                  ]}
                >
                  No BFR
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.bfrModeButton,
                  bfrIntegrationPreference.mode === 'COMPLEMENT' && styles.bfrModeButtonActive,
                ]}
                onPress={() => handleBFRModeChange('COMPLEMENT')}
              >
                <Text
                  style={[
                    styles.bfrModeButtonText,
                    bfrIntegrationPreference.mode === 'COMPLEMENT' && styles.bfrModeButtonTextActive,
                  ]}
                >
                  COMPLEMENT
                </Text>
                <Text
                  style={[
                    styles.bfrModeButtonSubtext,
                    bfrIntegrationPreference.mode === 'COMPLEMENT' && styles.bfrModeButtonSubtextActive,
                  ]}
                >
                  Add BFR (Recommended)
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.bfrModeButton,
                  bfrIntegrationPreference.mode === 'REPLACE_ACCESSORIES' && styles.bfrModeButtonActive,
                ]}
                onPress={() => handleBFRModeChange('REPLACE_ACCESSORIES')}
              >
                <Text
                  style={[
                    styles.bfrModeButtonText,
                    bfrIntegrationPreference.mode === 'REPLACE_ACCESSORIES' && styles.bfrModeButtonTextActive,
                  ]}
                >
                  REPLACE
                </Text>
                <Text
                  style={[
                    styles.bfrModeButtonSubtext,
                    bfrIntegrationPreference.mode === 'REPLACE_ACCESSORIES' && styles.bfrModeButtonSubtextActive,
                  ]}
                >
                  Swap Accessories
                </Text>
              </TouchableOpacity>
            </View>

            {bfrIntegrationPreference.mode === 'COMPLEMENT' && (
              <View style={styles.complementInfo}>
                <IconSymbol
                  ios_icon_name="info.circle.fill"
                  android_material_icon_name="info"
                  size={20}
                  color={colors.bfrPrimary}
                />
                <Text style={styles.complementInfoText}>
                  BFR exercises will be added at the end of your workout, focusing on 2 muscles of that day.
                </Text>
              </View>
            )}

            {!bfrProfile && bfrIntegrationPreference.mode !== 'OFF' && (
              <View style={styles.warningCard}>
                <IconSymbol
                  ios_icon_name="exclamationmark.triangle.fill"
                  android_material_icon_name="warning"
                  size={20}
                  color="#ff9500"
                />
                <Text style={styles.warningText}>
                  Complete your BFR profile to enable integration
                </Text>
              </View>
            )}

            {bfrProfile && (
              <View style={styles.successCard}>
                <IconSymbol
                  ios_icon_name="checkmark.circle.fill"
                  android_material_icon_name="check_circle"
                  size={20}
                  color="#34c759"
                />
                <Text style={styles.successText}>
                  BFR Profile Complete
                </Text>
              </View>
            )}
          </View>

          {/* IPC Option */}
          {bfrIntegrationPreference.mode !== 'OFF' && bfrProfile && (
            <View style={styles.ipcContainer}>
              <View style={styles.ipcHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.settingLabel}>Ischemic Pre-Conditioning (IPC)</Text>
                  <Text style={styles.settingDescription}>
                    Offer IPC before heavy workouts (8 reps or less)
                  </Text>
                </View>
                <Switch
                  value={bfrIntegrationPreference.enableIPC || false}
                  onValueChange={handleToggleIPC}
                  trackColor={{ false: colors.textSecondary, true: colors.bfrPrimary }}
                  thumbColor={Platform.OS === 'ios' ? undefined : '#fff'}
                />
              </View>
              
              {bfrIntegrationPreference.enableIPC && (
                <View style={styles.ipcDetails}>
                  <Text style={styles.ipcDetailsTitle}>IPC Protocol:</Text>
                  <Text style={styles.ipcDetailsText}>
                    • 2-3 cycles of 5 minutes passive limb occlusion{'\n'}
                    • Upper limbs: 60-80% LOP (Push/Pull days){'\n'}
                    • Lower limbs: 80-100% LOP (Leg days){'\n'}
                    • Rest: 2-5 minutes between cycles
                  </Text>
                </View>
              )}
            </View>
          )}

          <TouchableOpacity
            style={[styles.button, styles.bfrButton]}
            onPress={handleOpenBFRModule}
          >
            <IconSymbol
              ios_icon_name="waveform.path.ecg"
              android_material_icon_name="monitor_heart"
              size={20}
              color="#fff"
            />
            <Text style={[styles.buttonText, styles.bfrButtonText]}>
              Open BFR Module
            </Text>
          </TouchableOpacity>
        </View>

        {/* Preferences Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>

          <TouchableOpacity style={styles.settingRow} onPress={handleToggleUnits}>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>Weight Units</Text>
              <Text style={styles.settingDescription}>
                Toggle between kilograms and pounds
              </Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={styles.settingValue}>{userSettings.units.toUpperCase()}</Text>
              <IconSymbol
                ios_icon_name="arrow.left.arrow.right"
                android_material_icon_name="swap_horiz"
                size={20}
                color={colors.primary}
              />
            </View>
          </TouchableOpacity>

          <View style={styles.settingRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>Workout Reminders</Text>
              <Text style={styles.settingDescription}>
                {userSettings.notifications_enabled 
                  ? 'Reminders enabled' 
                  : 'Enable to get workout reminders'}
              </Text>
            </View>
            <Switch
              value={userSettings.notifications_enabled}
              onValueChange={handleToggleNotifications}
              trackColor={{ false: colors.textSecondary, true: colors.primary }}
              thumbColor={Platform.OS === 'ios' ? undefined : '#fff'}
            />
          </View>

          {userSettings.notifications_enabled && (
            <TouchableOpacity 
              style={styles.notificationTimingCard}
              onPress={() => setShowNotificationModal(true)}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.notificationTimingLabel}>Reminder Timing</Text>
                <Text style={styles.notificationTimingValue}>
                  {notificationTiming === 'day_before' && 'Day Before Workout'}
                  {notificationTiming === 'same_day' && 'Same Day as Workout'}
                  {notificationTiming === 'both' && 'Day Before & Same Day'}
                </Text>
              </View>
              <IconSymbol
                ios_icon_name="chevron.right"
                android_material_icon_name="chevron_right"
                size={20}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
          )}
        </View>

        {/* Program Info Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Program Info</Text>
          
          <TouchableOpacity style={styles.settingRow} onPress={handleEditStartDate}>
            <View style={{ flex: 1 }}>
              <Text style={styles.infoLabel}>Start Date</Text>
              <Text style={styles.infoValue}>{formatDate(new Date(userSettings.start_date))}</Text>
            </View>
            <IconSymbol
              ios_icon_name="calendar"
              android_material_icon_name="event"
              size={20}
              color={colors.primary}
            />
          </TouchableOpacity>

          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Completed Workouts</Text>
            <Text style={styles.infoValue}>{completedWorkouts}</Text>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Total Volume</Text>
            <Text style={styles.infoValue}>
              {totalVolume.toFixed(0)} {userSettings.units}
            </Text>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Total Sets Logged</Text>
            <Text style={styles.infoValue}>{setLogs.filter(l => l.completed).length}</Text>
          </View>

          {/* Current Program Section - Moved here */}
          {currentProgram && (
            <View style={styles.programCard}>
              <View style={styles.programHeader}>
                <IconSymbol
                  ios_icon_name="figure.strengthtraining.traditional"
                  android_material_icon_name="fitness_center"
                  size={32}
                  color={colors.primary}
                />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.programName}>{currentProgram.name}</Text>
                  <View style={styles.programBadges}>
                    {currentProgram.duration_weeks && (
                      <View style={styles.programBadge}>
                        <Text style={styles.programBadgeText}>{currentProgram.duration_weeks} Weeks</Text>
                      </View>
                    )}
                  </View>
                </View>
              </View>
              <Text style={styles.programDescription}>{currentProgram.description}</Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.button, styles.changeProgramButton]}
            onPress={handleChangeProgram}
          >
            <IconSymbol
              ios_icon_name="arrow.triangle.2.circlepath"
              android_material_icon_name="sync"
              size={20}
              color={colors.primary}
            />
            <Text style={[styles.buttonText, styles.changeProgramButtonText]}>
              Change Program
            </Text>
          </TouchableOpacity>
        </View>

        {/* Data Management Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data Management</Text>

          <TouchableOpacity
            style={[styles.button, styles.dangerButton]}
            onPress={handleResetProgram}
          >
            <IconSymbol
              ios_icon_name="trash.fill"
              android_material_icon_name="delete"
              size={20}
              color="#fff"
            />
            <Text style={[styles.buttonText, styles.dangerButtonText]}>
              Reset Cycle
            </Text>
          </TouchableOpacity>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>App Version</Text>
            <Text style={styles.infoValue}>1.0.0</Text>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Program</Text>
            <Text style={styles.infoValue}>Monster Confusion Multi-Program Builder</Text>
          </View>
        </View>
      </ScrollView>

      {/* Date Picker Modal */}
      {showDatePicker && (
        Platform.OS === 'ios' ? (
          <Modal
            visible={showDatePicker}
            transparent
            animationType="slide"
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Select Start Date</Text>
                </View>
                <DateTimePicker
                  value={selectedDate}
                  mode="date"
                  display="spinner"
                  onChange={handleDateChange}
                  maximumDate={new Date()}
                />
                <View style={styles.modalButtons}>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.modalButtonCancel]}
                    onPress={() => setShowDatePicker(false)}
                  >
                    <Text style={styles.modalButtonTextCancel}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.modalButtonConfirm]}
                    onPress={() => confirmStartDate(selectedDate)}
                  >
                    <Text style={styles.modalButtonTextConfirm}>Confirm</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        ) : (
          <DateTimePicker
            value={selectedDate}
            mode="date"
            display="default"
            onChange={handleDateChange}
            maximumDate={new Date()}
          />
        )
      )}

      {/* Abs Schedule Modal */}
      <Modal
        visible={showAbsModal}
        transparent
        animationType="slide"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Abs Training Schedule</Text>
            </View>
            
            <Text style={styles.modalDescription}>
              Choose how often you want to train abs as a core finisher
            </Text>

            <TouchableOpacity
              style={[
                styles.timingOption,
                userSettings.abs_schedule_mode === 'none' && styles.timingOptionActive,
              ]}
              onPress={() => handleAbsModeChange('none')}
            >
              <IconSymbol
                ios_icon_name={userSettings.abs_schedule_mode === 'none' ? 'checkmark.circle.fill' : 'circle'}
                android_material_icon_name={userSettings.abs_schedule_mode === 'none' ? 'check_circle' : 'radio_button_unchecked'}
                size={24}
                color={userSettings.abs_schedule_mode === 'none' ? colors.primary : colors.textSecondary}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.timingOptionTitle}>No Abs Training</Text>
                <Text style={styles.timingOptionDescription}>
                  Skip abs exercises entirely
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.timingOption,
                userSettings.abs_schedule_mode === 'D1_3' && styles.timingOptionActive,
              ]}
              onPress={() => handleAbsModeChange('D1_3')}
            >
              <IconSymbol
                ios_icon_name={userSettings.abs_schedule_mode === 'D1_3' ? 'checkmark.circle.fill' : 'circle'}
                android_material_icon_name={userSettings.abs_schedule_mode === 'D1_3' ? 'check_circle' : 'radio_button_unchecked'}
                size={24}
                color={userSettings.abs_schedule_mode === 'D1_3' ? colors.primary : colors.textSecondary}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.timingOptionTitle}>2 Days Per Week</Text>
                <Text style={styles.timingOptionDescription}>
                  Train abs on Day 1 (Push) and Day 5 (Legs)
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.timingOption,
                userSettings.abs_schedule_mode === 'D1_3_5' && styles.timingOptionActive,
              ]}
              onPress={() => handleAbsModeChange('D1_3_5')}
            >
              <IconSymbol
                ios_icon_name={userSettings.abs_schedule_mode === 'D1_3_5' ? 'checkmark.circle.fill' : 'circle'}
                android_material_icon_name={userSettings.abs_schedule_mode === 'D1_3_5' ? 'check_circle' : 'radio_button_unchecked'}
                size={24}
                color={userSettings.abs_schedule_mode === 'D1_3_5' ? colors.primary : colors.textSecondary}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.timingOptionTitle}>3 Days Per Week</Text>
                <Text style={styles.timingOptionDescription}>
                  Train abs on Day 1 (Push), Day 3 (Pull), and Day 5 (Legs)
                </Text>
              </View>
            </TouchableOpacity>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonConfirm]}
                onPress={() => setShowAbsModal(false)}
              >
                <Text style={styles.modalButtonTextConfirm}>Done</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Notification Timing Modal */}
      <Modal
        visible={showNotificationModal}
        transparent
        animationType="slide"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Reminder Timing</Text>
            </View>
            
            <Text style={styles.modalDescription}>
              Choose when you&apos;d like to receive workout reminders
            </Text>

            <TouchableOpacity
              style={[
                styles.timingOption,
                notificationTiming === 'day_before' && styles.timingOptionActive,
              ]}
              onPress={() => setNotificationTiming('day_before')}
            >
              <IconSymbol
                ios_icon_name={notificationTiming === 'day_before' ? 'checkmark.circle.fill' : 'circle'}
                android_material_icon_name={notificationTiming === 'day_before' ? 'check_circle' : 'radio_button_unchecked'}
                size={24}
                color={notificationTiming === 'day_before' ? colors.primary : colors.textSecondary}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.timingOptionTitle}>Day Before</Text>
                <Text style={styles.timingOptionDescription}>
                  Get reminded the evening before your workout
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.timingOption,
                notificationTiming === 'same_day' && styles.timingOptionActive,
              ]}
              onPress={() => setNotificationTiming('same_day')}
            >
              <IconSymbol
                ios_icon_name={notificationTiming === 'same_day' ? 'checkmark.circle.fill' : 'circle'}
                android_material_icon_name={notificationTiming === 'same_day' ? 'check_circle' : 'radio_button_unchecked'}
                size={24}
                color={notificationTiming === 'same_day' ? colors.primary : colors.textSecondary}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.timingOptionTitle}>Same Day</Text>
                <Text style={styles.timingOptionDescription}>
                  Get reminded on the morning of your workout
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.timingOption,
                notificationTiming === 'both' && styles.timingOptionActive,
              ]}
              onPress={() => setNotificationTiming('both')}
            >
              <IconSymbol
                ios_icon_name={notificationTiming === 'both' ? 'checkmark.circle.fill' : 'circle'}
                android_material_icon_name={notificationTiming === 'both' ? 'check_circle' : 'radio_button_unchecked'}
                size={24}
                color={notificationTiming === 'both' ? colors.primary : colors.textSecondary}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.timingOptionTitle}>Both</Text>
                <Text style={styles.timingOptionDescription}>
                  Get reminded the day before and on the day of your workout
                </Text>
              </View>
            </TouchableOpacity>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonConfirm]}
                onPress={() => setShowNotificationModal(false)}
              >
                <Text style={styles.modalButtonTextConfirm}>Done</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    scrollContent: {
      padding: 20,
      paddingBottom: 120,
    },
    header: {
      fontSize: 32,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 24,
    },
    section: {
      marginBottom: 32,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 16,
    },
    programCard: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
      elevation: 2,
    },
    programHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    programName: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 6,
    },
    programBadges: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    programBadge: {
      backgroundColor: colors.background,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
    },
    programBadgeActivation: {
      backgroundColor: colors.accent + '20',
    },
    programBadgeText: {
      fontSize: 10,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    programDescription: {
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 18,
    },
    changeProgramButton: {
      backgroundColor: colors.card,
      borderWidth: 2,
      borderColor: colors.primary,
    },
    changeProgramButtonText: {
      color: colors.primary,
    },
    settingRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: colors.card,
      padding: 16,
      borderRadius: 12,
      marginBottom: 12,
      boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
      elevation: 2,
    },
    absSettingRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: '#10b981' + '15',
      padding: 16,
      borderRadius: 12,
      marginBottom: 12,
      boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
      elevation: 2,
      borderLeftWidth: 4,
      borderLeftColor: '#10b981',
    },
    absIconContainer: {
      width: 48,
      height: 48,
      borderRadius: 12,
      backgroundColor: '#10b981' + '20',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    absInfoCard: {
      backgroundColor: '#10b981' + '10',
      padding: 16,
      borderRadius: 12,
      marginBottom: 12,
      boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
      elevation: 2,
      borderLeftWidth: 3,
      borderLeftColor: '#10b981',
    },
    settingLabel: {
      fontSize: 16,
      color: colors.text,
      flex: 1,
      fontWeight: '600',
    },
    settingDescription: {
      fontSize: 13,
      color: colors.textSecondary,
      marginTop: 4,
    },
    settingValue: {
      fontSize: 16,
      color: colors.textSecondary,
      fontWeight: '700',
    },
    button: {
      backgroundColor: colors.card,
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 16,
      borderRadius: 12,
      marginBottom: 12,
      gap: 8,
      boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
      elevation: 2,
    },
    buttonText: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
    },
    dangerButton: {
      backgroundColor: '#ff3b30',
    },
    dangerButtonText: {
      color: '#fff',
    },
    bfrButton: {
      backgroundColor: colors.bfrPrimary,
    },
    bfrButtonText: {
      color: '#fff',
    },
    guidelinesButton: {
      backgroundColor: colors.accent,
    },
    guidelinesButtonText: {
      color: '#fff',
    },
    trainingMethodsButton: {
      backgroundColor: colors.primary,
    },
    trainingMethodsButtonText: {
      color: '#fff',
    },
    guidelinesDescription: {
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: 'center',
      marginTop: -4,
      fontStyle: 'italic',
    },
    cameraTestButton: {
      backgroundColor: '#3b82f6',
    },
    cameraTestButtonText: {
      color: '#fff',
    },
    cameraTestDescription: {
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: 'center',
      marginTop: -4,
      fontStyle: 'italic',
    },
    infoCard: {
      backgroundColor: colors.card,
      padding: 16,
      borderRadius: 12,
      marginBottom: 12,
      boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
      elevation: 2,
    },
    infoLabel: {
      fontSize: 14,
      color: colors.textSecondary,
      marginBottom: 4,
    },
    infoValue: {
      fontSize: 18,
      fontWeight: '600',
      color: colors.text,
    },
    bfrModeContainer: {
      backgroundColor: colors.bfrPrimary + '20',
      padding: 16,
      borderRadius: 12,
      marginBottom: 12,
      boxShadow: '0px 4px 8px rgba(139, 92, 246, 0.3)',
      elevation: 4,
      borderWidth: 2,
      borderColor: colors.bfrPrimary,
    },
    bfrModeDescription: {
      fontSize: 14,
      color: colors.text,
      marginTop: 4,
      marginBottom: 16,
      fontWeight: '500',
    },
    bfrModeButtons: {
      flexDirection: 'row',
      gap: 8,
    },
    bfrModeButton: {
      flex: 1,
      backgroundColor: colors.card,
      padding: 12,
      borderRadius: 8,
      alignItems: 'center',
      borderWidth: 2,
      borderColor: colors.border,
    },
    bfrModeButtonActive: {
      backgroundColor: colors.bfrPrimary,
      borderColor: colors.bfrPrimary,
    },
    bfrModeButtonText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 4,
    },
    bfrModeButtonTextActive: {
      color: '#fff',
    },
    bfrModeButtonSubtext: {
      fontSize: 10,
      color: colors.textSecondary,
      textAlign: 'center',
    },
    bfrModeButtonSubtextActive: {
      color: '#fff',
      opacity: 0.9,
    },
    complementInfo: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      backgroundColor: colors.card,
      padding: 12,
      borderRadius: 8,
      marginTop: 12,
      gap: 8,
    },
    complementInfoText: {
      flex: 1,
      fontSize: 13,
      color: colors.text,
      lineHeight: 18,
    },
    warningCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#fff3cd',
      padding: 12,
      borderRadius: 8,
      marginTop: 12,
      gap: 8,
    },
    warningText: {
      flex: 1,
      fontSize: 14,
      color: '#856404',
      fontWeight: '500',
    },
    successCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#d4edda',
      padding: 12,
      borderRadius: 8,
      marginTop: 12,
      gap: 8,
    },
    successText: {
      flex: 1,
      fontSize: 14,
      color: '#155724',
      fontWeight: '500',
    },
    ipcContainer: {
      backgroundColor: colors.card,
      padding: 16,
      borderRadius: 12,
      marginBottom: 12,
      boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
      elevation: 2,
    },
    ipcHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    ipcDetails: {
      marginTop: 12,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    ipcDetailsTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 8,
    },
    ipcDetailsText: {
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 20,
    },
    notificationTimingCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      padding: 16,
      borderRadius: 12,
      marginTop: 8,
      boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
      elevation: 2,
    },
    notificationTimingLabel: {
      fontSize: 14,
      color: colors.textSecondary,
      marginBottom: 4,
    },
    notificationTimingValue: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      backgroundColor: colors.card,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      paddingBottom: Platform.OS === 'ios' ? 40 : 20,
      padding: 20,
    },
    modalHeader: {
      paddingBottom: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      marginBottom: 16,
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
      textAlign: 'center',
    },
    modalDescription: {
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: 'center',
      marginBottom: 20,
    },
    timingOption: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.background,
      padding: 16,
      borderRadius: 12,
      marginBottom: 12,
      gap: 12,
      borderWidth: 2,
      borderColor: 'transparent',
    },
    timingOptionActive: {
      borderColor: colors.primary,
      backgroundColor: colors.primary + '10',
    },
    timingOptionTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 4,
    },
    timingOptionDescription: {
      fontSize: 13,
      color: colors.textSecondary,
    },
    modalButtons: {
      flexDirection: 'row',
      marginTop: 8,
      gap: 12,
    },
    modalButton: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
    },
    modalButtonCancel: {
      backgroundColor: colors.background,
    },
    modalButtonConfirm: {
      backgroundColor: colors.primary,
    },
    modalButtonTextCancel: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
    },
    modalButtonTextConfirm: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.card,
    },
    premiumActiveCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.accent + '15',
      borderRadius: 12,
      padding: 16,
      marginTop: 12,
      borderLeftWidth: 4,
      borderLeftColor: colors.accent,
    },
    premiumActiveTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.accent,
      marginBottom: 4,
    },
    premiumActiveDescription: {
      fontSize: 13,
      color: colors.text,
      lineHeight: 18,
    },
  });
}
