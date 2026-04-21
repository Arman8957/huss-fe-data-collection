
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeColors } from '@/styles/commonStyles';
import { IconSymbol } from '@/components/IconSymbol';
import { useRouter } from 'expo-router';
import { createAllSessions, WorkoutSession } from '@/utils/sessionHelpers';
import { trainingStyles } from '@/data/trainingStyles';
import { useWorkoutStorage } from '@/hooks/useWorkoutStorage';

type ProgramFilter = 'All' | 'Classic' | 'Modernized' | 'Beast';
type DayTypeFilter = 'All' | 'Push' | 'Pull' | 'Legs' | 'Activation';
type MuscleFilter = 'All' | 'Chest' | 'Back' | 'Shoulders' | 'Biceps' | 'Triceps' | 'Quads' | 'Hamstrings' | 'Calves' | 'Activation';

export default function ProgramSearchScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { updateSelectedProgram, updateCurrentWeek, updateCurrentDayType } = useWorkoutStorage();
  
  const [allSessions, setAllSessions] = useState<WorkoutSession[]>([]);
  const [filteredSessions, setFilteredSessions] = useState<WorkoutSession[]>([]);
  
  // Filter states
  const [searchText, setSearchText] = useState('');
  const [selectedProgram, setSelectedProgram] = useState<ProgramFilter>('All');
  const [selectedDayType, setSelectedDayType] = useState<DayTypeFilter>('All');
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleFilter>('All');
  const [selectedMethod, setSelectedMethod] = useState<string>('All');
  
  // Load all sessions on mount
  useEffect(() => {
    const sessions = createAllSessions();
    setAllSessions(sessions);
    setFilteredSessions(sessions);
    console.log(`Loaded ${sessions.length} workout sessions`);
  }, []);
  
  // Filter sessions whenever filters change
  useEffect(() => {
    filterSessions();
  }, [searchText, selectedProgram, selectedDayType, selectedMuscle, selectedMethod, allSessions]);
  
  const filterSessions = useCallback(() => {
    let filtered = [...allSessions];
    
    // Text search
    if (searchText.trim()) {
      const searchLower = searchText.toLowerCase();
      filtered = filtered.filter(session => {
        return (
          session.title.toLowerCase().includes(searchLower) ||
          session.programName.toLowerCase().includes(searchLower) ||
          session.trainingStyleName.toLowerCase().includes(searchLower) ||
          session.mainMuscles.some(m => m.toLowerCase().includes(searchLower))
        );
      });
    }
    
    // Program filter
    if (selectedProgram !== 'All') {
      const programMap: Record<ProgramFilter, string> = {
        'All': '',
        'Classic': 'program_1_classic',
        'Modernized': 'program_2_modernized',
        'Beast': 'program_3_huss_beast',
      };
      filtered = filtered.filter(s => s.programId === programMap[selectedProgram]);
    }
    
    // Day type filter
    if (selectedDayType !== 'All') {
      filtered = filtered.filter(s => s.dayType === selectedDayType);
    }
    
    // Muscle filter
    if (selectedMuscle !== 'All') {
      filtered = filtered.filter(session => {
        return session.mainMuscles.includes(selectedMuscle);
      });
    }
    
    // Method filter
    if (selectedMethod !== 'All') {
      filtered = filtered.filter(s => s.trainingStyleName === selectedMethod);
    }
    
    setFilteredSessions(filtered);
  }, [searchText, selectedProgram, selectedDayType, selectedMuscle, selectedMethod, allSessions]);
  
  const handleSessionTap = async (session: WorkoutSession) => {
    console.log('Selected session:', session);
    
    // Set the program context
    await updateSelectedProgram(session.programId);
    await updateCurrentWeek(session.week);
    await updateCurrentDayType(session.dayType);
    
    // Navigate to the specific workout detail screen
    const workoutId = `w${session.week}_${session.dayType.toLowerCase()}`;
    console.log('Navigating to workout:', workoutId);
    router.push(`/workout/${workoutId}`);
  };
  
  const renderSessionItem = ({ item }: { item: WorkoutSession }) => (
    <TouchableOpacity
      style={styles.sessionCard}
      onPress={() => handleSessionTap(item)}
    >
      <View style={styles.sessionHeader}>
        <View
          style={[
            styles.dayTypeIndicator,
            { backgroundColor: getDayTypeColor(item.dayType, colors) },
          ]}
        />
        <View style={styles.sessionInfo}>
          <Text style={styles.sessionTitle}>{item.title}</Text>
          <Text style={styles.sessionProgram}>{item.programName}</Text>
          <View style={styles.sessionMeta}>
            <View style={styles.methodBadge}>
              <IconSymbol
                ios_icon_name="bolt.fill"
                android_material_icon_name="flash_on"
                size={12}
                color={colors.primary}
              />
              <Text style={styles.methodBadgeText}>{item.trainingStyleName}</Text>
            </View>
            <View style={styles.musclesList}>
              {item.mainMuscles.map((muscle, index) => (
                <View key={index} style={styles.muscleBadge}>
                  <Text style={styles.muscleBadgeText}>{muscle}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
        <IconSymbol
          ios_icon_name="chevron.right"
          android_material_icon_name="chevron_right"
          size={20}
          color={colors.textSecondary}
        />
      </View>
    </TouchableOpacity>
  );
  
  const styles = createStyles(colors);
  
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <IconSymbol
            ios_icon_name="chevron.left"
            android_material_icon_name="arrow_back"
            size={24}
            color={colors.text}
          />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Search Workouts</Text>
          <Text style={styles.headerSubtitle}>
            {filteredSessions.length} of {allSessions.length} sessions
          </Text>
        </View>
      </View>
      
      {/* Search Input */}
      <View style={styles.searchContainer}>
        <IconSymbol
          ios_icon_name="magnifyingglass"
          android_material_icon_name="search"
          size={20}
          color={colors.textSecondary}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by title, program, method, or muscle..."
          placeholderTextColor={colors.textSecondary}
          value={searchText}
          onChangeText={setSearchText}
        />
        {searchText.length > 0 && (
          <TouchableOpacity onPress={() => setSearchText('')}>
            <IconSymbol
              ios_icon_name="xmark.circle.fill"
              android_material_icon_name="cancel"
              size={20}
              color={colors.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>
      
      {/* Filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filtersContainer}
        contentContainerStyle={styles.filtersContent}
      >
        {/* Program Filter */}
        <View style={styles.filterGroup}>
          <Text style={styles.filterLabel}>Program</Text>
          <View style={styles.filterButtons}>
            {(['All', 'Classic', 'Modernized', 'Beast'] as ProgramFilter[]).map((program) => (
              <TouchableOpacity
                key={program}
                style={[
                  styles.filterButton,
                  selectedProgram === program && styles.filterButtonActive,
                ]}
                onPress={() => setSelectedProgram(program)}
              >
                <Text
                  style={[
                    styles.filterButtonText,
                    selectedProgram === program && styles.filterButtonTextActive,
                  ]}
                >
                  {program}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        
        {/* Day Type Filter */}
        <View style={styles.filterGroup}>
          <Text style={styles.filterLabel}>Day Type</Text>
          <View style={styles.filterButtons}>
            {(['All', 'Push', 'Pull', 'Legs', 'Activation'] as DayTypeFilter[]).map((dayType) => (
              <TouchableOpacity
                key={dayType}
                style={[
                  styles.filterButton,
                  selectedDayType === dayType && styles.filterButtonActive,
                ]}
                onPress={() => setSelectedDayType(dayType)}
              >
                <Text
                  style={[
                    styles.filterButtonText,
                    selectedDayType === dayType && styles.filterButtonTextActive,
                  ]}
                >
                  {dayType}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        
        {/* Muscle Filter */}
        <View style={styles.filterGroup}>
          <Text style={styles.filterLabel}>Muscle</Text>
          <View style={styles.filterButtons}>
            {(['All', 'Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Quads', 'Hamstrings', 'Calves', 'Activation'] as MuscleFilter[]).map((muscle) => (
              <TouchableOpacity
                key={muscle}
                style={[
                  styles.filterButton,
                  selectedMuscle === muscle && styles.filterButtonActive,
                ]}
                onPress={() => setSelectedMuscle(muscle)}
              >
                <Text
                  style={[
                    styles.filterButtonText,
                    selectedMuscle === muscle && styles.filterButtonTextActive,
                  ]}
                >
                  {muscle}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        
        {/* Method Filter */}
        <View style={styles.filterGroup}>
          <Text style={styles.filterLabel}>Method</Text>
          <View style={styles.filterButtons}>
            <TouchableOpacity
              style={[
                styles.filterButton,
                selectedMethod === 'All' && styles.filterButtonActive,
              ]}
              onPress={() => setSelectedMethod('All')}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  selectedMethod === 'All' && styles.filterButtonTextActive,
                ]}
              >
                All
              </Text>
            </TouchableOpacity>
            {trainingStyles.map((style) => (
              <TouchableOpacity
                key={style.id}
                style={[
                  styles.filterButton,
                  selectedMethod === style.name && styles.filterButtonActive,
                ]}
                onPress={() => setSelectedMethod(style.name)}
              >
                <Text
                  style={[
                    styles.filterButtonText,
                    selectedMethod === style.name && styles.filterButtonTextActive,
                  ]}
                >
                  {style.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
      
      {/* Results */}
      <View style={styles.resultsContainer}>
        {filteredSessions.length === 0 ? (
          <View style={styles.emptyState}>
            <IconSymbol
              ios_icon_name="magnifyingglass"
              android_material_icon_name="search"
              size={64}
              color={colors.textSecondary}
            />
            <Text style={styles.emptyStateTitle}>No workouts found</Text>
            <Text style={styles.emptyStateText}>
              Try adjusting your filters or search terms
            </Text>
          </View>
        ) : (
          <FlatList
            data={filteredSessions}
            renderItem={renderSessionItem}
            keyExtractor={(item, index) => `${item.programId}_${item.week}_${item.dayType}_${index}`}
            contentContainerStyle={styles.sessionsList}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

function getDayTypeColor(dayType: string, colors: any): string {
  switch (dayType) {
    case 'Push':
      return colors.primary;
    case 'Pull':
      return colors.secondary;
    case 'Legs':
      return colors.accent;
    case 'Activation':
      return colors.activationColor;
    default:
      return colors.textSecondary;
  }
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
      padding: 16,
      paddingBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    backButton: {
      width: 40,
      height: 40,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 8,
    },
    headerTitleContainer: {
      flex: 1,
    },
    headerTitle: {
      fontSize: 24,
      fontWeight: '800',
      color: colors.text,
      marginBottom: 2,
    },
    headerSubtitle: {
      fontSize: 13,
      color: colors.textSecondary,
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      margin: 16,
      marginBottom: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 12,
      gap: 10,
      boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
      elevation: 2,
    },
    searchInput: {
      flex: 1,
      fontSize: 15,
      color: colors.text,
    },
    filtersContainer: {
      maxHeight: 200,
      marginBottom: 12,
    },
    filtersContent: {
      paddingHorizontal: 16,
      gap: 16,
    },
    filterGroup: {
      marginBottom: 12,
    },
    filterLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.textSecondary,
      marginBottom: 8,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    filterButtons: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    filterButton: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
    },
    filterButtonActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    filterButtonText: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.text,
    },
    filterButtonTextActive: {
      color: colors.card,
    },
    resultsContainer: {
      flex: 1,
    },
    sessionsList: {
      padding: 16,
      paddingBottom: 100,
    },
    sessionCard: {
      backgroundColor: colors.card,
      borderRadius: 12,
      marginBottom: 12,
      boxShadow: '0px 2px 6px rgba(0, 0, 0, 0.1)',
      elevation: 2,
    },
    sessionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 14,
    },
    dayTypeIndicator: {
      width: 4,
      height: 60,
      borderRadius: 2,
      marginRight: 12,
    },
    sessionInfo: {
      flex: 1,
    },
    sessionTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 4,
    },
    sessionProgram: {
      fontSize: 13,
      color: colors.textSecondary,
      marginBottom: 8,
    },
    sessionMeta: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      flexWrap: 'wrap',
    },
    methodBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.primary + '20',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 6,
    },
    methodBadgeText: {
      fontSize: 11,
      fontWeight: '700',
      color: colors.primary,
    },
    musclesList: {
      flexDirection: 'row',
      gap: 6,
      flexWrap: 'wrap',
    },
    muscleBadge: {
      backgroundColor: colors.accent + '20',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
    },
    muscleBadgeText: {
      fontSize: 10,
      fontWeight: '600',
      color: colors.accent,
    },
    emptyState: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 40,
      paddingTop: 60,
    },
    emptyStateTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: colors.text,
      marginTop: 20,
      marginBottom: 8,
    },
    emptyStateText: {
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: 'center',
      lineHeight: 20,
    },
  });
}
