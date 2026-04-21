
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Modal,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeColors } from '@/styles/commonStyles';
import { IconSymbol } from '@/components/IconSymbol';
import { useRouter } from 'expo-router';
import { useWorkoutStorage } from '@/hooks/useWorkoutStorage';

const INSPIRATIONAL_MESSAGE = "Your body is like a car. Training is like turning on the air-conditioning on a hot day. If the windows are wide open, no matter how cold you set the AC, the cabin will never cool efficiently. The same applies to your health — if you train hard while your internal systems are imbalanced, deficient, inflamed, or hormonally disrupted, you waste effort, lose results, and risk burnout. Before pushing harder, close the 'windows' by addressing what is fighting your progress internally.";

const COPYRIGHT_NOTICE = "© 2025 Dr Hussein Shehata — All Rights Reserved. Do not copy, reuse, screenshot or commercially reproduce.";

const SUBTITLE_TEXT = "Fix the inside first — hormones, nutrients, energy systems, sleep, digestion, and inflammation matter as much as the workout.";

const HEALTH_CHECKS_INFO = [
  {
    title: 'Hormonal Balance',
    items: [
      'Testosterone levels (free and total)',
      'Cortisol patterns (morning and evening)',
      'Thyroid function (TSH, T3, T4)',
      'Growth hormone and IGF-1',
      'Insulin sensitivity',
    ],
  },
  {
    title: 'Inflammation Markers',
    items: [
      'C-reactive protein (CRP)',
      'Erythrocyte sedimentation rate (ESR)',
      'Homocysteine levels',
      'Omega-3 to Omega-6 ratio',
    ],
  },
  {
    title: 'Nutrient Levels',
    items: [
      'Vitamin D (aim for 40-60 ng/mL)',
      'B vitamins (especially B12 and folate)',
      'Magnesium and zinc',
      'Iron and ferritin',
      'Electrolyte balance',
    ],
  },
  {
    title: 'Metabolic Health',
    items: [
      'Fasting glucose and HbA1c',
      'Lipid panel (cholesterol, triglycerides)',
      'Liver enzymes',
      'Kidney function markers',
    ],
  },
];

const SUPPLEMENTS_INFO = [
  {
    category: 'Foundation Supplements (Essentials)',
    items: [
      { name: 'Creatine HCL', dosage: '3-5g daily', timing: 'Any time' },
      { name: 'Protein Powder (Isolate)', dosage: '20-40g per serving', timing: 'Post-workout or as needed', note: 'Isolate recommended for fat loss' },
      { name: 'Omega-3 Fish Oil', dosage: '2-3g EPA+DHA daily', timing: 'With meals' },
      { name: 'Vitamin D3', dosage: '2000-5000 IU daily', timing: 'With fat-containing meal' },
      { name: 'Magnesium', dosage: '300-400mg daily', timing: 'Evening' },
      { name: 'EAAs (Essential Amino Acids)', dosage: '10-15g', timing: 'Intra-workout or between meals' },
      { name: 'L-Carnitine', dosage: '2-3g daily', timing: 'Pre-workout or with meals' },
    ],
  },
  {
    category: 'Performance Enhancers',
    items: [
      { name: 'Caffeine', dosage: '200-400mg', timing: 'Pre-workout' },
      { name: 'Beta-Alanine', dosage: '3-5g daily', timing: 'Any time (split doses)' },
      { name: 'Citrulline Malate', dosage: '6-8g', timing: 'Pre-workout' },
      { name: 'Betaine', dosage: '2.5g daily', timing: 'Any time' },
    ],
  },
  {
    category: 'Recovery Support',
    items: [
      { name: 'Zinc', dosage: '15-30mg daily', timing: 'Evening with food' },
      { name: 'Vitamin C', dosage: '500-1000mg daily', timing: 'With meals' },
      { name: 'Curcumin', dosage: '500-1000mg', timing: 'With black pepper and fat' },
      { name: 'Ashwagandha', dosage: '300-600mg', timing: 'Evening' },
      { name: 'Glutamine', dosage: '5-10g', timing: 'Post-workout or before bed' },
    ],
  },
  {
    category: 'Optional Recommended',
    items: [
      { name: 'HMB (β-Hydroxy β-Methylbutyrate)', dosage: '3g daily', timing: 'Split into 3 doses' },
      { name: 'Collagen Peptides', dosage: '10-20g daily', timing: 'Any time' },
      { name: 'Probiotics', dosage: 'Per product label', timing: 'Morning with food' },
    ],
  },
];

const PROTEIN_INTAKE_INFO = {
  title: 'Daily Protein Intake Guidelines',
  description: 'Adequate protein is essential for muscle growth, recovery, and body composition.',
  recommendation: {
    metric: '1.2-1.5g per kg of target lean body weight',
    imperial: '0.55-0.68g per lb of target lean body weight',
  },
  note: 'Calculate based on your TARGET lean body weight, not current weight. For example, if your target lean body weight is 80kg (176lb), aim for 96-120g of protein daily.',
  tips: [
    'Spread protein intake across 3-5 meals for optimal muscle protein synthesis',
    'Aim for 20-40g of protein per meal',
    'Include a protein source within 2 hours post-workout',
    'Prioritize whole food sources: lean meats, fish, eggs, dairy',
    'Use protein powder to supplement, not replace whole foods',
  ],
};

const WATER_INTAKE_INFO = {
  title: 'Daily Water Intake Guidelines',
  description: 'Proper hydration is crucial for performance, recovery, and overall health.',
  guidelines: [
    {
      category: 'Baseline Intake',
      amount: '3-4 liters/day',
      description: 'For average adult males during normal activity',
    },
    {
      category: 'Training Days',
      amount: '4-6 liters/day',
      description: 'Add 500-1000ml per hour of intense training',
    },
    {
      category: 'Hot Weather',
      amount: '+1-2 liters/day',
      description: 'Increase intake during hot or humid conditions',
    },
  ],
  tips: [
    'Drink 500ml upon waking to rehydrate',
    'Sip water consistently throughout the day',
    'Monitor urine color (pale yellow is ideal)',
    'Add electrolytes during intense or long training sessions',
    'Drink 500ml 2 hours before training',
    'Consume 150-250ml every 15-20 minutes during training',
  ],
};

export default function EssentialsScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { userSettings } = useWorkoutStorage();
  const styles = createStyles(colors);

  const [showHealthChecks, setShowHealthChecks] = useState(false);
  const [showSupplements, setShowSupplements] = useState(false);
  const [showProteinIntake, setShowProteinIntake] = useState(false);
  const [showWaterIntake, setShowWaterIntake] = useState(false);
  
  // Protein calculator state
  const [targetWeight, setTargetWeight] = useState('');
  const [calculatorUnit, setCalculatorUnit] = useState<'kg' | 'lb'>(userSettings.units);

  // Calculate protein range
  const calculateProteinRange = () => {
    const weight = parseFloat(targetWeight);
    if (isNaN(weight) || weight <= 0) {
      return null;
    }

    let weightInKg = weight;
    if (calculatorUnit === 'lb') {
      weightInKg = weight * 0.453592; // Convert lb to kg
    }

    const minProtein = weightInKg * 1.2;
    const maxProtein = weightInKg * 1.5;

    return {
      kg: {
        min: minProtein.toFixed(0),
        max: maxProtein.toFixed(0),
      },
      lb: {
        min: (minProtein * 2.20462).toFixed(0),
        max: (maxProtein * 2.20462).toFixed(0),
      },
    };
  };

  const proteinRange = calculateProteinRange();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Essentials</Text>
        <Text style={styles.headerSubtitle}>Health Foundation & Optimization</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Inspirational Message Box */}
        <View style={styles.infoBox}>
          <View style={styles.infoBoxHeader}>
            <IconSymbol
              ios_icon_name="lightbulb.fill"
              android_material_icon_name="lightbulb"
              size={24}
              color={colors.accent}
            />
            <Text style={styles.infoBoxTitle}>Health Foundation First</Text>
          </View>
          <Text style={styles.messageText}>{INSPIRATIONAL_MESSAGE}</Text>
          <Text style={styles.copyrightText}>{COPYRIGHT_NOTICE}</Text>
          <Text style={styles.subtitleText}>{SUBTITLE_TEXT}</Text>
        </View>

        {/* Health Checks Card */}
        <TouchableOpacity style={styles.card} onPress={() => setShowHealthChecks(true)}>
          <View style={styles.cardIconContainer}>
            <IconSymbol
              ios_icon_name="heart.text.square.fill"
              android_material_icon_name="favorite"
              size={32}
              color={colors.error}
            />
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>Health Checks</Text>
            <Text style={styles.cardDescription}>
              Monitor your internal health markers: hormones, inflammation, nutrient levels, and more.
            </Text>
          </View>
          <IconSymbol
            ios_icon_name="chevron.right"
            android_material_icon_name="chevron_right"
            size={24}
            color={colors.textSecondary}
          />
        </TouchableOpacity>

        {/* Supplements Card */}
        <TouchableOpacity style={styles.card} onPress={() => setShowSupplements(true)}>
          <View style={styles.cardIconContainer}>
            <IconSymbol
              ios_icon_name="pills.fill"
              android_material_icon_name="medication"
              size={32}
              color={colors.success}
            />
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>Supplements</Text>
            <Text style={styles.cardDescription}>
              Track your supplement regimen to support recovery, performance, and overall health.
            </Text>
          </View>
          <IconSymbol
            ios_icon_name="chevron.right"
            android_material_icon_name="chevron_right"
            size={24}
            color={colors.textSecondary}
          />
        </TouchableOpacity>

        {/* Protein Intake Card */}
        <TouchableOpacity style={styles.card} onPress={() => setShowProteinIntake(true)}>
          <View style={styles.cardIconContainer}>
            <IconSymbol
              ios_icon_name="fork.knife"
              android_material_icon_name="restaurant"
              size={32}
              color={colors.secondary}
            />
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>Protein Intake</Text>
            <Text style={styles.cardDescription}>
              Daily protein recommendations based on target lean body weight.
            </Text>
          </View>
          <IconSymbol
            ios_icon_name="chevron.right"
            android_material_icon_name="chevron_right"
            size={24}
            color={colors.textSecondary}
          />
        </TouchableOpacity>

        {/* Water Intake Card - UPDATED ICON TO BLUE WATER DROP */}
        <TouchableOpacity style={styles.card} onPress={() => setShowWaterIntake(true)}>
          <View style={[styles.cardIconContainer, { backgroundColor: '#3B82F6' + '20' }]}>
            <IconSymbol
              ios_icon_name="drop.fill"
              android_material_icon_name="water_drop"
              size={32}
              color="#3B82F6"
            />
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>Water Intake</Text>
            <Text style={styles.cardDescription}>
              Daily hydration guidelines for optimal performance and recovery.
            </Text>
          </View>
          <IconSymbol
            ios_icon_name="chevron.right"
            android_material_icon_name="chevron_right"
            size={24}
            color={colors.textSecondary}
          />
        </TouchableOpacity>

        {/* Additional Info Section */}
        <View style={styles.infoSection}>
          <Text style={styles.infoSectionTitle}>Why Essentials Matter</Text>
          <View style={styles.infoItem}>
            <IconSymbol
              ios_icon_name="checkmark.circle.fill"
              android_material_icon_name="check_circle"
              size={20}
              color={colors.success}
            />
            <Text style={styles.infoItemText}>
              Optimize hormone levels for better muscle growth and recovery
            </Text>
          </View>
          <View style={styles.infoItem}>
            <IconSymbol
              ios_icon_name="checkmark.circle.fill"
              android_material_icon_name="check_circle"
              size={20}
              color={colors.success}
            />
            <Text style={styles.infoItemText}>
              Reduce inflammation to improve training capacity
            </Text>
          </View>
          <View style={styles.infoItem}>
            <IconSymbol
              ios_icon_name="checkmark.circle.fill"
              android_material_icon_name="check_circle"
              size={20}
              color={colors.success}
            />
            <Text style={styles.infoItemText}>
              Address nutrient deficiencies that limit performance
            </Text>
          </View>
          <View style={styles.infoItem}>
            <IconSymbol
              ios_icon_name="checkmark.circle.fill"
              android_material_icon_name="check_circle"
              size={20}
              color={colors.success}
            />
            <Text style={styles.infoItemText}>
              Support sleep quality and energy systems
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Health Checks Modal */}
      <Modal
        visible={showHealthChecks}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowHealthChecks(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Health Checks</Text>
              <TouchableOpacity onPress={() => setShowHealthChecks(false)}>
                <IconSymbol
                  ios_icon_name="xmark.circle.fill"
                  android_material_icon_name="cancel"
                  size={28}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              {HEALTH_CHECKS_INFO.map((section, index) => (
                <View key={index} style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>{section.title}</Text>
                  {section.items.map((item, itemIndex) => (
                    <View key={itemIndex} style={styles.modalItem}>
                      <IconSymbol
                        ios_icon_name="circle.fill"
                        android_material_icon_name="circle"
                        size={8}
                        color={colors.primary}
                      />
                      <Text style={styles.modalItemText}>{item}</Text>
                    </View>
                  ))}
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Supplements Modal */}
      <Modal
        visible={showSupplements}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowSupplements(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Supplements</Text>
              <TouchableOpacity onPress={() => setShowSupplements(false)}>
                <IconSymbol
                  ios_icon_name="xmark.circle.fill"
                  android_material_icon_name="cancel"
                  size={28}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              {SUPPLEMENTS_INFO.map((category, index) => (
                <View key={index} style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>{category.category}</Text>
                  {category.items.map((item, itemIndex) => (
                    <View key={itemIndex} style={styles.supplementItem}>
                      <Text style={styles.supplementName}>{item.name}</Text>
                      <Text style={styles.supplementDosage}>Dosage: {item.dosage}</Text>
                      <Text style={styles.supplementTiming}>Timing: {item.timing}</Text>
                      {item.note && (
                        <Text style={styles.supplementNote}>Note: {item.note}</Text>
                      )}
                    </View>
                  ))}
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Protein Intake Modal */}
      <Modal
        visible={showProteinIntake}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowProteinIntake(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{PROTEIN_INTAKE_INFO.title}</Text>
              <TouchableOpacity onPress={() => setShowProteinIntake(false)}>
                <IconSymbol
                  ios_icon_name="xmark.circle.fill"
                  android_material_icon_name="cancel"
                  size={28}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              <Text style={styles.waterDescription}>{PROTEIN_INTAKE_INFO.description}</Text>
              
              {/* Protein Calculator */}
              <View style={styles.calculatorContainer}>
                <View style={styles.calculatorHeader}>
                  <IconSymbol
                    ios_icon_name="function"
                    android_material_icon_name="calculate"
                    size={24}
                    color={colors.secondary}
                  />
                  <Text style={styles.calculatorTitle}>Protein Calculator</Text>
                </View>
                
                <Text style={styles.calculatorDescription}>
                  Enter your target lean body weight to calculate your daily protein range
                </Text>

                <View style={styles.inputRow}>
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Target Weight</Text>
                    <TextInput
                      style={styles.input}
                      value={targetWeight}
                      onChangeText={setTargetWeight}
                      keyboardType="numeric"
                      placeholder="Enter weight"
                      placeholderTextColor={colors.textSecondary}
                    />
                  </View>
                  
                  <View style={styles.unitToggleContainer}>
                    <Text style={styles.inputLabel}>Unit</Text>
                    <View style={styles.unitToggle}>
                      <TouchableOpacity
                        style={[
                          styles.unitButton,
                          calculatorUnit === 'kg' && styles.unitButtonActive,
                        ]}
                        onPress={() => setCalculatorUnit('kg')}
                      >
                        <Text
                          style={[
                            styles.unitButtonText,
                            calculatorUnit === 'kg' && styles.unitButtonTextActive,
                          ]}
                        >
                          kg
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          styles.unitButton,
                          calculatorUnit === 'lb' && styles.unitButtonActive,
                        ]}
                        onPress={() => setCalculatorUnit('lb')}
                      >
                        <Text
                          style={[
                            styles.unitButtonText,
                            calculatorUnit === 'lb' && styles.unitButtonTextActive,
                          ]}
                        >
                          lb
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>

                {proteinRange && (
                  <View style={styles.resultsContainer}>
                    <Text style={styles.resultsTitle}>Your Daily Protein Range</Text>
                    
                    <View style={styles.resultCard}>
                      <View style={styles.resultRow}>
                        <Text style={styles.resultLabel}>In Grams:</Text>
                        <Text style={styles.resultValue}>
                          {proteinRange.kg.min}g - {proteinRange.kg.max}g
                        </Text>
                      </View>
                    </View>

                    <View style={styles.conversionCard}>
                      <Text style={styles.conversionTitle}>
                        Based on 1.2-1.5g per kg of target weight
                      </Text>
                      {calculatorUnit === 'lb' && (
                        <Text style={styles.conversionNote}>
                          (Your {targetWeight}lb = {(parseFloat(targetWeight) * 0.453592).toFixed(1)}kg)
                        </Text>
                      )}
                    </View>

                    <View style={styles.exampleCard}>
                      <IconSymbol
                        ios_icon_name="lightbulb.fill"
                        android_material_icon_name="lightbulb"
                        size={20}
                        color={colors.accent}
                      />
                      <Text style={styles.exampleText}>
                        Spread this across 3-5 meals for optimal muscle protein synthesis
                      </Text>
                    </View>
                  </View>
                )}
              </View>

              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Recommendation</Text>
                <View style={styles.proteinRecommendationCard}>
                  <Text style={styles.proteinRecommendationMetric}>
                    {PROTEIN_INTAKE_INFO.recommendation.metric}
                  </Text>
                  <Text style={styles.proteinRecommendationImperial}>
                    ({PROTEIN_INTAKE_INFO.recommendation.imperial})
                  </Text>
                </View>
                <Text style={styles.proteinNote}>{PROTEIN_INTAKE_INFO.note}</Text>
              </View>

              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Tips</Text>
                {PROTEIN_INTAKE_INFO.tips.map((tip, index) => (
                  <View key={index} style={styles.modalItem}>
                    <IconSymbol
                      ios_icon_name="checkmark.circle.fill"
                      android_material_icon_name="check_circle"
                      size={16}
                      color={colors.success}
                    />
                    <Text style={styles.modalItemText}>{tip}</Text>
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Water Intake Modal */}
      <Modal
        visible={showWaterIntake}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowWaterIntake(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{WATER_INTAKE_INFO.title}</Text>
              <TouchableOpacity onPress={() => setShowWaterIntake(false)}>
                <IconSymbol
                  ios_icon_name="xmark.circle.fill"
                  android_material_icon_name="cancel"
                  size={28}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              <Text style={styles.waterDescription}>{WATER_INTAKE_INFO.description}</Text>
              
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Guidelines</Text>
                {WATER_INTAKE_INFO.guidelines.map((guideline, index) => (
                  <View key={index} style={styles.waterGuidelineItem}>
                    <View style={styles.waterGuidelineHeader}>
                      <IconSymbol
                        ios_icon_name="drop.fill"
                        android_material_icon_name="water_drop"
                        size={20}
                        color="#3B82F6"
                      />
                      <Text style={styles.waterGuidelineCategory}>{guideline.category}</Text>
                    </View>
                    <Text style={styles.waterGuidelineAmount}>{guideline.amount}</Text>
                    <Text style={styles.waterGuidelineDescription}>{guideline.description}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Hydration Tips</Text>
                {WATER_INTAKE_INFO.tips.map((tip, index) => (
                  <View key={index} style={styles.modalItem}>
                    <IconSymbol
                      ios_icon_name="checkmark.circle.fill"
                      android_material_icon_name="check_circle"
                      size={16}
                      color={colors.success}
                    />
                    <Text style={styles.modalItemText}>{tip}</Text>
                  </View>
                ))}
              </View>
            </ScrollView>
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
    infoBox: {
      backgroundColor: colors.accent + '15',
      borderRadius: 16,
      padding: 20,
      marginBottom: 20,
      borderLeftWidth: 4,
      borderLeftColor: colors.accent,
      boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.08)',
      elevation: 4,
    },
    infoBoxHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginBottom: 12,
    },
    infoBoxTitle: {
      fontSize: 18,
      fontWeight: '800',
      color: colors.accent,
    },
    messageText: {
      fontSize: 15,
      lineHeight: 22,
      color: colors.text,
      marginBottom: 12,
    },
    copyrightText: {
      fontSize: 10,
      fontStyle: 'italic',
      color: colors.textSecondary,
      marginBottom: 12,
      lineHeight: 14,
    },
    subtitleText: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.text,
      lineHeight: 18,
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 20,
      marginBottom: 16,
      flexDirection: 'row',
      alignItems: 'center',
      boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.08)',
      elevation: 4,
    },
    cardIconContainer: {
      width: 56,
      height: 56,
      borderRadius: 14,
      backgroundColor: colors.background,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 16,
    },
    cardContent: {
      flex: 1,
    },
    cardTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 6,
    },
    cardDescription: {
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 18,
    },
    infoSection: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 20,
      marginTop: 8,
      boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.08)',
      elevation: 4,
    },
    infoSectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 16,
    },
    infoItem: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 12,
      gap: 12,
    },
    infoItemText: {
      flex: 1,
      fontSize: 14,
      color: colors.text,
      lineHeight: 20,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      backgroundColor: colors.card,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      maxHeight: '85%',
      paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 20,
      paddingBottom: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    modalTitle: {
      fontSize: 22,
      fontWeight: '800',
      color: colors.text,
    },
    modalScroll: {
      padding: 20,
    },
    modalSection: {
      marginBottom: 24,
    },
    modalSectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.primary,
      marginBottom: 12,
    },
    modalItem: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 10,
      gap: 10,
      paddingLeft: 8,
    },
    modalItemText: {
      flex: 1,
      fontSize: 14,
      color: colors.text,
      lineHeight: 20,
    },
    supplementItem: {
      backgroundColor: colors.background,
      padding: 14,
      borderRadius: 12,
      marginBottom: 10,
      borderLeftWidth: 3,
      borderLeftColor: colors.success,
    },
    supplementName: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 6,
    },
    supplementDosage: {
      fontSize: 13,
      color: colors.text,
      marginBottom: 4,
    },
    supplementTiming: {
      fontSize: 13,
      color: colors.textSecondary,
      fontStyle: 'italic',
    },
    supplementNote: {
      fontSize: 12,
      color: colors.accent,
      marginTop: 6,
      fontWeight: '600',
    },
    calculatorContainer: {
      backgroundColor: colors.secondary + '10',
      borderRadius: 16,
      padding: 20,
      marginBottom: 24,
      borderWidth: 2,
      borderColor: colors.secondary + '30',
    },
    calculatorHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 12,
    },
    calculatorTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: colors.secondary,
    },
    calculatorDescription: {
      fontSize: 14,
      color: colors.text,
      marginBottom: 20,
      lineHeight: 20,
    },
    inputRow: {
      flexDirection: 'row',
      gap: 12,
      marginBottom: 20,
    },
    inputContainer: {
      flex: 1,
    },
    inputLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 8,
    },
    input: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 14,
      fontSize: 16,
      color: colors.text,
      borderWidth: 2,
      borderColor: colors.border,
    },
    unitToggleContainer: {
      width: 100,
    },
    unitToggle: {
      flexDirection: 'row',
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 4,
      borderWidth: 2,
      borderColor: colors.border,
    },
    unitButton: {
      flex: 1,
      paddingVertical: 8,
      alignItems: 'center',
      borderRadius: 8,
    },
    unitButtonActive: {
      backgroundColor: colors.secondary,
    },
    unitButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    unitButtonTextActive: {
      color: '#fff',
    },
    resultsContainer: {
      marginTop: 8,
    },
    resultsTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 12,
      textAlign: 'center',
    },
    resultCard: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
      elevation: 3,
    },
    resultRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    resultLabel: {
      fontSize: 14,
      color: colors.textSecondary,
      fontWeight: '600',
    },
    resultValue: {
      fontSize: 24,
      fontWeight: '800',
      color: colors.secondary,
    },
    conversionCard: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 12,
      marginBottom: 12,
      alignItems: 'center',
    },
    conversionTitle: {
      fontSize: 13,
      color: colors.textSecondary,
      textAlign: 'center',
      marginBottom: 4,
    },
    conversionNote: {
      fontSize: 12,
      color: colors.textSecondary,
      fontStyle: 'italic',
      textAlign: 'center',
    },
    exampleCard: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      backgroundColor: colors.accent + '15',
      borderRadius: 12,
      padding: 12,
      gap: 10,
    },
    exampleText: {
      flex: 1,
      fontSize: 13,
      color: colors.text,
      lineHeight: 18,
    },
    proteinRecommendationCard: {
      backgroundColor: colors.secondary + '15',
      padding: 16,
      borderRadius: 12,
      marginBottom: 12,
      alignItems: 'center',
    },
    proteinRecommendationMetric: {
      fontSize: 20,
      fontWeight: '800',
      color: colors.secondary,
      marginBottom: 4,
    },
    proteinRecommendationImperial: {
      fontSize: 14,
      color: colors.textSecondary,
    },
    proteinNote: {
      fontSize: 13,
      color: colors.text,
      lineHeight: 19,
      fontStyle: 'italic',
    },
    waterDescription: {
      fontSize: 15,
      color: colors.text,
      lineHeight: 22,
      marginBottom: 20,
    },
    waterGuidelineItem: {
      backgroundColor: colors.background,
      padding: 16,
      borderRadius: 12,
      marginBottom: 12,
      borderLeftWidth: 3,
      borderLeftColor: '#3B82F6',
    },
    waterGuidelineHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginBottom: 8,
    },
    waterGuidelineCategory: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
    },
    waterGuidelineAmount: {
      fontSize: 20,
      fontWeight: '800',
      color: '#3B82F6',
      marginBottom: 6,
    },
    waterGuidelineDescription: {
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 18,
    },
  });
}
