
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
import { useThemeColors } from '@/styles/commonStyles';
import { useRouter } from 'expo-router';
import { useBFRStorage } from '@/hooks/useBFRStorage';
import { BFRExperienceLevel } from '@/types/bfr';

export default function BFRProfileSetupScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { saveBFRProfile, bfrProfile } = useBFRStorage();
  const [selectedLevel, setSelectedLevel] = useState<BFRExperienceLevel | null>(
    bfrProfile?.experience_level || null
  );
  const [safetyAcknowledged, setSafetyAcknowledged] = useState(
    bfrProfile?.safety_acknowledged || false
  );
  const [medicalClearance, setMedicalClearance] = useState(
    bfrProfile?.medical_clearance_confirmed || false
  );
  const [perceivedTightnessInstruction, setPerceivedTightnessInstruction] = useState(
    bfrProfile?.perceived_tightness_instruction || 
    'Aim for 6-7 out of 10 tightness. You should feel a pump but not numbness or severe pain.'
  );
  const [upperLimbNotes, setUpperLimbNotes] = useState(
    bfrProfile?.preferred_upper_limb_notes || ''
  );
  const [lowerLimbNotes, setLowerLimbNotes] = useState(
    bfrProfile?.preferred_lower_limb_notes || ''
  );

  const levels: { id: BFRExperienceLevel; label: string; description: string }[] = [
    {
      id: 'Beginner',
      label: 'Beginner',
      description: 'New to BFR training. Start with 40-50% occlusion and lighter loads.',
    },
    {
      id: 'Intermediate',
      label: 'Intermediate',
      description: 'Some BFR experience. Comfortable with 50-60% occlusion.',
    },
    {
      id: 'Advanced',
      label: 'Advanced',
      description: 'Experienced with BFR. Can handle 60-80% occlusion percentages.',
    },
  ];

  const handleSave = async () => {
    if (!selectedLevel) {
      Alert.alert('Select Experience Level', 'Please select your BFR experience level.');
      return;
    }

    if (!safetyAcknowledged) {
      Alert.alert(
        'Acknowledge Safety',
        'Please read and acknowledge the safety guidelines before continuing.'
      );
      return;
    }

    const profile = await saveBFRProfile(
      selectedLevel,
      safetyAcknowledged,
      medicalClearance,
      perceivedTightnessInstruction,
      upperLimbNotes || undefined,
      lowerLimbNotes || undefined
    );

    if (profile) {
      Alert.alert(
        'Profile Saved',
        'Your BFR profile has been saved successfully! You can now access BFR sessions and features.',
        [{ text: 'OK', onPress: () => router.back() }]
      );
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
        <Text style={styles.title}>BFR Profile Setup</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Experience Level */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Experience Level</Text>
          <Text style={styles.sectionSubtitle}>
            Select your current BFR training experience
          </Text>

          {levels.map(level => (
            <TouchableOpacity
              key={level.id}
              style={[
                styles.levelCard,
                selectedLevel === level.id && styles.levelCardActive,
              ]}
              onPress={() => setSelectedLevel(level.id)}
            >
              <View style={styles.levelHeader}>
                <Text
                  style={[
                    styles.levelLabel,
                    selectedLevel === level.id && styles.levelLabelActive,
                  ]}
                >
                  {level.label}
                </Text>
                <View
                  style={[
                    styles.radioOuter,
                    selectedLevel === level.id && styles.radioOuterActive,
                  ]}
                >
                  {selectedLevel === level.id && <View style={styles.radioInner} />}
                </View>
              </View>
              <Text style={styles.levelDescription}>{level.description}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Perceived Tightness Instruction */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Perceived Tightness Guidance</Text>
          <Text style={styles.sectionSubtitle}>
            Your personal reminder for target tightness level
          </Text>
          <TextInput
            style={styles.textInput}
            value={perceivedTightnessInstruction}
            onChangeText={setPerceivedTightnessInstruction}
            placeholder="e.g., Aim for 6-7 out of 10 tightness"
            placeholderTextColor={colors.textSecondary}
            multiline
          />
        </View>

        {/* Optional Limb Notes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Limb Preferences (Optional)</Text>
          <Text style={styles.sectionSubtitle}>
            Add any notes about band placement or pressure preferences
          </Text>
          
          <Text style={styles.inputLabel}>Upper Limb Notes</Text>
          <TextInput
            style={styles.textInput}
            value={upperLimbNotes}
            onChangeText={setUpperLimbNotes}
            placeholder="e.g., Prefer bands slightly lower on arms"
            placeholderTextColor={colors.textSecondary}
            multiline
          />

          <Text style={styles.inputLabel}>Lower Limb Notes</Text>
          <TextInput
            style={styles.textInput}
            value={lowerLimbNotes}
            onChangeText={setLowerLimbNotes}
            placeholder="e.g., Need higher pressure on legs"
            placeholderTextColor={colors.textSecondary}
            multiline
          />
        </View>

        {/* Safety Acknowledgement */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Safety Acknowledgement</Text>
          
          <View style={styles.safetyCard}>
            <IconSymbol
              ios_icon_name="exclamationmark.triangle.fill"
              android_material_icon_name="warning"
              size={32}
              color={colors.accent}
            />
            <Text style={styles.safetyText}>
              I understand that BFR training involves risks and is not suitable for everyone. I have
              read the safety guidelines and will consult a healthcare professional before starting
              BFR training, especially if I have any medical conditions.
            </Text>
          </View>

          <TouchableOpacity
            style={styles.checkboxContainer}
            onPress={() => setSafetyAcknowledged(!safetyAcknowledged)}
          >
            <View style={[styles.checkbox, safetyAcknowledged && styles.checkboxActive]}>
              {safetyAcknowledged && (
                <IconSymbol
                  ios_icon_name="checkmark"
                  android_material_icon_name="check"
                  size={20}
                  color={colors.background}
                />
              )}
            </View>
            <Text style={styles.checkboxLabel}>
              I acknowledge the safety guidelines and risks
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.checkboxContainer}
            onPress={() => setMedicalClearance(!medicalClearance)}
          >
            <View style={[styles.checkbox, medicalClearance && styles.checkboxActive]}>
              {medicalClearance && (
                <IconSymbol
                  ios_icon_name="checkmark"
                  android_material_icon_name="check"
                  size={20}
                  color={colors.background}
                />
              )}
            </View>
            <Text style={styles.checkboxLabel}>
              I have medical clearance or no contraindications
            </Text>
          </TouchableOpacity>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[
            styles.saveButton,
            (!selectedLevel || !safetyAcknowledged) && styles.saveButtonDisabled,
          ]}
          onPress={handleSave}
          disabled={!selectedLevel || !safetyAcknowledged}
        >
          <Text style={styles.saveButtonText}>
            {bfrProfile ? 'Update Profile' : 'Create Profile'}
          </Text>
        </TouchableOpacity>

        {/* Bottom padding */}
        <View style={{ height: 40 }} />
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
    section: {
      marginBottom: 32,
    },
    sectionTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 8,
    },
    sectionSubtitle: {
      fontSize: 14,
      color: colors.textSecondary,
      marginBottom: 16,
    },
    levelCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 16,
      marginBottom: 12,
      borderWidth: 2,
      borderColor: 'transparent',
    },
    levelCardActive: {
      borderColor: colors.primary,
    },
    levelHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    levelLabel: {
      fontSize: 18,
      fontWeight: '600',
      color: colors.text,
    },
    levelLabelActive: {
      color: colors.primary,
    },
    levelDescription: {
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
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
    inputLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 8,
      marginTop: 12,
    },
    textInput: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      fontSize: 14,
      color: colors.text,
      minHeight: 80,
      textAlignVertical: 'top',
    },
    safetyCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 20,
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 16,
      borderWidth: 2,
      borderColor: colors.accent,
    },
    safetyText: {
      flex: 1,
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
      marginLeft: 16,
    },
    checkboxContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    checkbox: {
      width: 28,
      height: 28,
      borderRadius: 8,
      borderWidth: 2,
      borderColor: colors.textSecondary,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    checkboxActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    checkboxLabel: {
      flex: 1,
      fontSize: 14,
      color: colors.text,
      fontWeight: '600',
    },
    saveButton: {
      backgroundColor: colors.primary,
      borderRadius: 16,
      padding: 18,
      alignItems: 'center',
    },
    saveButtonDisabled: {
      opacity: 0.5,
    },
    saveButtonText: {
      fontSize: 18,
      fontWeight: 'bold',
      color: colors.background,
    },
  });
}
