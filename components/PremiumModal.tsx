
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

interface PremiumModalProps {
  visible: boolean;
  onClose: () => void;
  onLearnMore?: () => void;
}

export function PremiumModal({ visible, onClose, onLearnMore }: PremiumModalProps) {
  const colors = useThemeColors();
  const styles = createStyles(colors);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.iconContainer}>
            <IconSymbol
              ios_icon_name="crown.fill"
              android_material_icon_name="workspace_premium"
              size={64}
              color={colors.accent}
            />
          </View>

          <Text style={styles.modalTitle}>Premium Feature</Text>
          
          <Text style={styles.modalDescription}>
            This feature requires Premium. Upgrade to unlock custom program creation and advanced training features.
          </Text>

          <View style={styles.featuresList}>
            <View style={styles.featureItem}>
              <IconSymbol
                ios_icon_name="checkmark.circle.fill"
                android_material_icon_name="check_circle"
                size={20}
                color={colors.success}
              />
              <Text style={styles.featureText}>Create unlimited custom programs</Text>
            </View>
            <View style={styles.featureItem}>
              <IconSymbol
                ios_icon_name="checkmark.circle.fill"
                android_material_icon_name="check_circle"
                size={20}
                color={colors.success}
              />
              <Text style={styles.featureText}>AI-powered program generation</Text>
            </View>
            <View style={styles.featureItem}>
              <IconSymbol
                ios_icon_name="checkmark.circle.fill"
                android_material_icon_name="check_circle"
                size={20}
                color={colors.success}
              />
              <Text style={styles.featureText}>Advanced workout customization</Text>
            </View>
            <View style={styles.featureItem}>
              <IconSymbol
                ios_icon_name="checkmark.circle.fill"
                android_material_icon_name="check_circle"
                size={20}
                color={colors.success}
              />
              <Text style={styles.featureText}>Priority support</Text>
            </View>
          </View>

          <View style={styles.buttonContainer}>
            {onLearnMore && (
              <TouchableOpacity
                style={styles.learnMoreButton}
                onPress={onLearnMore}
              >
                <IconSymbol
                  ios_icon_name="info.circle.fill"
                  android_material_icon_name="info"
                  size={20}
                  color={colors.primary}
                />
                <Text style={styles.learnMoreButtonText}>Learn More</Text>
              </TouchableOpacity>
            )}
            
            <TouchableOpacity
              style={styles.okButton}
              onPress={onClose}
            >
              <Text style={styles.okButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function createStyles(colors: any) {
  return StyleSheet.create({
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
    },
    modalContent: {
      backgroundColor: colors.card,
      borderRadius: 20,
      padding: 24,
      width: '100%',
      maxWidth: 400,
      boxShadow: '0px 8px 24px rgba(0, 0, 0, 0.3)',
      elevation: 8,
    },
    iconContainer: {
      width: 96,
      height: 96,
      borderRadius: 48,
      backgroundColor: colors.accent + '20',
      justifyContent: 'center',
      alignItems: 'center',
      alignSelf: 'center',
      marginBottom: 20,
    },
    modalTitle: {
      fontSize: 24,
      fontWeight: '800',
      color: colors.text,
      textAlign: 'center',
      marginBottom: 12,
    },
    modalDescription: {
      fontSize: 15,
      color: colors.textSecondary,
      textAlign: 'center',
      lineHeight: 22,
      marginBottom: 24,
    },
    featuresList: {
      gap: 12,
      marginBottom: 24,
    },
    featureItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    featureText: {
      flex: 1,
      fontSize: 14,
      color: colors.text,
      lineHeight: 20,
    },
    buttonContainer: {
      gap: 12,
    },
    learnMoreButton: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 14,
      paddingHorizontal: 20,
      borderRadius: 12,
      backgroundColor: colors.primary + '15',
      gap: 8,
    },
    learnMoreButtonText: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.primary,
    },
    okButton: {
      paddingVertical: 14,
      paddingHorizontal: 20,
      borderRadius: 12,
      backgroundColor: colors.background,
      alignItems: 'center',
    },
    okButtonText: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
    },
  });
}
