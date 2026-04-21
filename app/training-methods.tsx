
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
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useThemeColors } from '@/styles/commonStyles';
import { trainingStyles } from '@/data/trainingStyles';
import { IconSymbol } from '@/components/IconSymbol';

export default function TrainingMethodsScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { methodId } = useLocalSearchParams<{ methodId?: string }>();
  
  const [expandedMethod, setExpandedMethod] = useState<string | null>(methodId || null);

  const handleToggleMethod = (id: string) => {
    setExpandedMethod(expandedMethod === id ? null : id);
  };

  const styles = createStyles(colors);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <IconSymbol
            ios_icon_name="chevron.left"
            android_material_icon_name="arrow_back"
            size={24}
            color={colors.text}
          />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Training Methods</Text>
          <Text style={styles.headerSubtitle}>Library of all training styles</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.introCard}>
          <IconSymbol
            ios_icon_name="book.fill"
            android_material_icon_name="menu_book"
            size={32}
            color={colors.primary}
          />
          <Text style={styles.introTitle}>Training Methods Library</Text>
          <Text style={styles.introText}>
            Explore all the training methods used in the Monster Confusion program. 
            Each method has unique characteristics designed to stimulate different aspects of muscle growth and strength.
          </Text>
        </View>

        {trainingStyles.map((method, index) => {
          const isExpanded = expandedMethod === method.id;
          
          return (
            <View key={index} style={styles.methodCard}>
              <TouchableOpacity
                style={styles.methodHeader}
                onPress={() => handleToggleMethod(method.id)}
                activeOpacity={0.7}
              >
                <View style={styles.methodIconContainer}>
                  <IconSymbol
                    ios_icon_name="figure.strengthtraining.traditional"
                    android_material_icon_name="fitness_center"
                    size={24}
                    color={colors.primary}
                  />
                </View>
                <View style={styles.methodHeaderInfo}>
                  <Text style={styles.methodName}>{method.name}</Text>
                  <Text style={styles.methodDescription}>{method.description}</Text>
                </View>
                <IconSymbol
                  ios_icon_name={isExpanded ? 'chevron.up' : 'chevron.down'}
                  android_material_icon_name={isExpanded ? 'expand_less' : 'expand_more'}
                  size={24}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>

              {isExpanded && (
                <View style={styles.methodExpandedContent}>
                  <View style={styles.instructionsBox}>
                    <View style={styles.instructionsHeader}>
                      <IconSymbol
                        ios_icon_name="list.bullet.clipboard"
                        android_material_icon_name="assignment"
                        size={20}
                        color={colors.accent}
                      />
                      <Text style={styles.instructionsLabel}>How to Execute</Text>
                    </View>
                    <Text style={styles.instructionsText}>{method.instructions}</Text>
                  </View>
                </View>
              )}
            </View>
          );
        })}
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
      paddingHorizontal: 16,
      paddingVertical: 16,
      backgroundColor: colors.card,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.05)',
      elevation: 2,
    },
    backButton: {
      padding: 8,
      marginRight: 4,
    },
    headerCenter: {
      flex: 1,
      marginLeft: 8,
    },
    headerTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: colors.text,
    },
    headerSubtitle: {
      fontSize: 13,
      color: colors.textSecondary,
      marginTop: 2,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      padding: 16,
      paddingBottom: 100,
    },
    introCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 20,
      marginBottom: 20,
      alignItems: 'center',
      boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.08)',
      elevation: 4,
    },
    introTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: colors.text,
      marginTop: 12,
      marginBottom: 8,
      textAlign: 'center',
    },
    introText: {
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: 'center',
      lineHeight: 20,
    },
    methodCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      marginBottom: 12,
      boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.08)',
      elevation: 4,
      overflow: 'hidden',
    },
    methodHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
    },
    methodIconContainer: {
      width: 48,
      height: 48,
      borderRadius: 12,
      backgroundColor: colors.primary + '15',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    methodHeaderInfo: {
      flex: 1,
    },
    methodName: {
      fontSize: 17,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 4,
    },
    methodDescription: {
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 18,
    },
    methodExpandedContent: {
      paddingHorizontal: 16,
      paddingBottom: 16,
    },
    instructionsBox: {
      backgroundColor: colors.background,
      borderRadius: 12,
      padding: 14,
      borderLeftWidth: 3,
      borderLeftColor: colors.accent,
    },
    instructionsHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 10,
    },
    instructionsLabel: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.accent,
      textTransform: 'uppercase',
    },
    instructionsText: {
      fontSize: 14,
      color: colors.text,
      lineHeight: 20,
    },
  });
}
