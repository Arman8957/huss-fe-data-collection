
import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { useThemeColors } from '@/styles/commonStyles';

type MuscleGroup = 'Chest' | 'Shoulders' | 'Triceps' | 'Back' | 'Biceps' | 'Traps' | 'Quads' | 'Hamstrings' | 'Calves';

interface MuscleGroupImageProps {
  dayType: 'Push' | 'Pull' | 'Legs';
}

export function MuscleGroupImage({ dayType }: MuscleGroupImageProps) {
  const colors = useThemeColors();

  const getMuscleGroups = (): { name: string; highlighted: boolean }[] => {
    switch (dayType) {
      case 'Push':
        return [
          { name: 'Chest', highlighted: true },
          { name: 'Shoulders', highlighted: true },
          { name: 'Triceps', highlighted: true },
          { name: 'Back', highlighted: false },
          { name: 'Biceps', highlighted: false },
          { name: 'Traps', highlighted: false },
        ];
      case 'Pull':
        return [
          { name: 'Chest', highlighted: false },
          { name: 'Shoulders', highlighted: false },
          { name: 'Triceps', highlighted: false },
          { name: 'Back', highlighted: true },
          { name: 'Biceps', highlighted: true },
          { name: 'Traps', highlighted: true },
        ];
      case 'Legs':
        return [
          { name: 'Quads', highlighted: true },
          { name: 'Hamstrings', highlighted: true },
          { name: 'Calves', highlighted: true },
        ];
      default:
        return [];
    }
  };

  const getImageUrl = (): string => {
    switch (dayType) {
      case 'Push':
        // Better Push day image - muscular chest/shoulders focus
        return 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=800&q=80';
      case 'Pull':
        // Pull day image - back focus
        return 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&q=80';
      case 'Legs':
        // Legs day image - leg focus
        return 'https://images.unsplash.com/photo-1434682881908-b43d0467b798?w=800&q=80';
      default:
        return 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80';
    }
  };

  const muscleGroups = getMuscleGroups();
  const styles = createStyles(colors);

  return (
    <View style={styles.container}>
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: getImageUrl() }}
          style={styles.heroImage}
          resizeMode="cover"
        />
        <View style={styles.imageOverlay} />
      </View>

      {/* Muscle Labels */}
      <View style={styles.labelsContainer}>
        {muscleGroups.filter(m => m.highlighted).map((muscle, index) => (
          <View key={index} style={styles.labelItem}>
            <View style={styles.labelDot} />
            <Text style={styles.labelText}>{muscle.name}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function createStyles(colors: any) {
  return StyleSheet.create({
    container: {
      alignItems: 'center',
      backgroundColor: colors.highlight,
      borderRadius: 16,
      marginBottom: 20,
      overflow: 'hidden',
    },
    imageContainer: {
      width: '100%',
      height: 200,
      position: 'relative',
    },
    heroImage: {
      width: '100%',
      height: '100%',
    },
    imageOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.3)',
    },
    labelsContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: 12,
      paddingHorizontal: 20,
      paddingVertical: 16,
      backgroundColor: colors.card,
    },
    labelItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    labelDot: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: '#ff6b35',
    },
    labelText: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.text,
    },
  });
}
