
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { useThemeColors } from '@/styles/commonStyles';
import { IconSymbol } from '@/components/IconSymbol';
import { getFirstTimeEducation } from '@/utils/twoTwoTwoHelpers';

interface TwoTwoTwoEducationModalProps {
  visible: boolean;
  onClose: () => void;
}

export function TwoTwoTwoEducationModal({
  visible,
  onClose,
}: TwoTwoTwoEducationModalProps) {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const education = getFirstTimeEducation();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <View style={styles.iconContainer}>
              <IconSymbol
                ios_icon_name="lightbulb.fill"
                android_material_icon_name="lightbulb"
                size={32}
                color={colors.accent}
              />
            </View>
            <Text style={styles.title}>{education.title}</Text>
          </View>

          <ScrollView
            style={styles.content}
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
          >
            {education.bullets.map((bullet, index) => (
              <View key={index} style={styles.bulletItem}>
                <View style={styles.bulletDot} />
                <Text style={styles.bulletText}>{bullet}</Text>
              </View>
            ))}
          </ScrollView>

          <TouchableOpacity style={styles.button} onPress={onClose}>
            <Text style={styles.buttonText}>{education.buttonText}</Text>
            <IconSymbol
              ios_icon_name="arrow.right.circle.fill"
              android_material_icon_name="arrow_forward"
              size={24}
              color={colors.card}
            />
          </TouchableOpacity>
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
      maxHeight: '80%',
      boxShadow: '0px 8px 32px rgba(0, 0, 0, 0.3)',
      elevation: 12,
    },
    header: {
      alignItems: 'center',
      marginBottom: 24,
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
      lineHeight: 28,
    },
    content: {
      maxHeight: 300,
    },
    contentContainer: {
      paddingBottom: 8,
    },
    bulletItem: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 16,
      paddingLeft: 8,
    },
    bulletDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.accent,
      marginTop: 6,
      marginRight: 12,
    },
    bulletText: {
      flex: 1,
      fontSize: 16,
      color: colors.text,
      lineHeight: 24,
    },
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.accent,
      paddingVertical: 16,
      borderRadius: 16,
      marginTop: 24,
      gap: 8,
      boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.2)',
      elevation: 6,
    },
    buttonText: {
      fontSize: 18,
      fontWeight: '800',
      color: colors.card,
    },
  });
}
