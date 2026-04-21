
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useThemeColors } from '@/styles/commonStyles';
import { IconSymbol } from '@/components/IconSymbol';

interface PremiumBannerProps {
  message: string;
  onLearnMore?: () => void;
}

export function PremiumBanner({ message, onLearnMore }: PremiumBannerProps) {
  const colors = useThemeColors();
  const styles = createStyles(colors);

  return (
    <View style={styles.banner}>
      <View style={styles.iconContainer}>
        <IconSymbol
          ios_icon_name="crown.fill"
          android_material_icon_name="workspace_premium"
          size={16}
          color={colors.accent}
        />
      </View>
      <Text style={styles.text}>{message}</Text>
      {onLearnMore && (
        <TouchableOpacity onPress={onLearnMore} style={styles.learnMoreButton}>
          <Text style={styles.learnMoreText}>Learn more</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

function createStyles(colors: any) {
  return StyleSheet.create({
    banner: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(255, 215, 0, 0.15)',
      borderRadius: 10,
      padding: 10,
      gap: 8,
      borderLeftWidth: 3,
      borderLeftColor: colors.accent,
    },
    iconContainer: {
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: colors.accent + '20',
      justifyContent: 'center',
      alignItems: 'center',
    },
    text: {
      flex: 1,
      fontSize: 12,
      color: colors.text,
      lineHeight: 16,
    },
    learnMoreButton: {
      paddingHorizontal: 8,
      paddingVertical: 4,
    },
    learnMoreText: {
      fontSize: 11,
      fontWeight: '600',
      color: colors.accent,
      textDecorationLine: 'underline',
    },
  });
}
