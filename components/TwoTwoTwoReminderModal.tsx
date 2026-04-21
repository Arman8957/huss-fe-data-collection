
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useThemeColors } from '@/styles/commonStyles';
import { IconSymbol } from '@/components/IconSymbol';

interface TwoTwoTwoReminderModalProps {
  visible: boolean;
  onYes: () => void;
  onNotNow: () => void;
}

export function TwoTwoTwoReminderModal({
  visible,
  onYes,
  onNotNow,
}: TwoTwoTwoReminderModalProps) {
  const colors = useThemeColors();
  const styles = createStyles(colors);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onNotNow}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <View style={styles.iconContainer}>
              <IconSymbol
                ios_icon_name="bell.fill"
                android_material_icon_name="notifications"
                size={32}
                color={colors.accent}
              />
            </View>
            <Text style={styles.title}>Training Day Reminders</Text>
          </View>

          <Text style={styles.message}>
            Do you want reminders on your 2-2-2 training days?
            {'\n\n'}
            We&apos;ll send you a notification at 7pm on your scheduled workout days to help you stay consistent.
          </Text>

          <View style={styles.buttons}>
            <TouchableOpacity style={styles.buttonNotNow} onPress={onNotNow}>
              <Text style={styles.buttonNotNowText}>Not now</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.buttonYes} onPress={onYes}>
              <Text style={styles.buttonYesText}>Yes</Text>
              <IconSymbol
                ios_icon_name="checkmark.circle.fill"
                android_material_icon_name="check_circle"
                size={20}
                color={colors.card}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function createStyles(colors: any) {
  return StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
    },
    container: {
      backgroundColor: colors.card,
      borderRadius: 24,
      padding: 24,
      width: '100%',
      maxWidth: 400,
      boxShadow: '0px 8px 32px rgba(0, 0, 0, 0.3)',
      elevation: 12,
    },
    header: {
      alignItems: 'center',
      marginBottom: 20,
    },
    iconContainer: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: colors.accent + '20',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 16,
    },
    title: {
      fontSize: 22,
      fontWeight: '800',
      color: colors.text,
      textAlign: 'center',
    },
    message: {
      fontSize: 15,
      color: colors.textSecondary,
      lineHeight: 22,
      textAlign: 'center',
      marginBottom: 24,
    },
    buttons: {
      flexDirection: 'row',
      gap: 12,
    },
    buttonNotNow: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
      backgroundColor: colors.background,
      borderWidth: 2,
      borderColor: colors.border,
    },
    buttonNotNowText: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
    },
    buttonYes: {
      flex: 1,
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 14,
      borderRadius: 12,
      backgroundColor: colors.accent,
      gap: 8,
      boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.2)',
      elevation: 6,
    },
    buttonYesText: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.card,
    },
  });
}
