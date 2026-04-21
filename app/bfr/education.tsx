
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
import { IconSymbol } from '@/components/IconSymbol';
import { colors } from '@/styles/commonStyles';
import { useRouter } from 'expo-router';
import { bfrEducationArticles } from '@/data/bfrArticles';
import { BFRArticleCategory } from '@/types/bfr';

export default function BFREducationScreen() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<BFRArticleCategory | null>(null);
  const [expandedArticle, setExpandedArticle] = useState<string | null>(null);

  const categories: { id: BFRArticleCategory; label: string; icon: string; androidIcon: string }[] = [
    { id: 'Basics', label: 'Basics', icon: 'lightbulb.fill', androidIcon: 'lightbulb' },
    { id: 'Safety', label: 'Safety', icon: 'shield.fill', androidIcon: 'shield' },
    { id: 'Programming', label: 'Programming', icon: 'calendar', androidIcon: 'event' },
    { id: 'Recovery', label: 'Recovery', icon: 'heart.fill', androidIcon: 'favorite' },
    { id: 'Rehab', label: 'Rehab', icon: 'cross.case.fill', androidIcon: 'medical_services' },
  ];

  const filteredArticles = selectedCategory
    ? bfrEducationArticles.filter(a => a.category === selectedCategory)
    : bfrEducationArticles;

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
        <Text style={styles.title}>BFR Education</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Category Filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}
          contentContainerStyle={styles.categoryContent}
        >
          <TouchableOpacity
            style={[styles.categoryChip, !selectedCategory && styles.categoryChipActive]}
            onPress={() => setSelectedCategory(null)}
          >
            <Text style={[styles.categoryText, !selectedCategory && styles.categoryTextActive]}>
              All
            </Text>
          </TouchableOpacity>
          {categories.map(cat => (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.categoryChip,
                selectedCategory === cat.id && styles.categoryChipActive,
              ]}
              onPress={() => setSelectedCategory(cat.id)}
            >
              <IconSymbol
                ios_icon_name={cat.icon as any}
                android_material_icon_name={cat.androidIcon}
                size={16}
                color={selectedCategory === cat.id ? colors.background : colors.text}
              />
              <Text
                style={[
                  styles.categoryText,
                  selectedCategory === cat.id && styles.categoryTextActive,
                ]}
              >
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Articles */}
        <View style={styles.articlesSection}>
          {filteredArticles.map(article => {
            const isExpanded = expandedArticle === article.id;
            return (
              <View key={article.id} style={styles.articleCard}>
                <TouchableOpacity
                  style={styles.articleHeader}
                  onPress={() => setExpandedArticle(isExpanded ? null : article.id)}
                >
                  <View style={styles.articleTitleContainer}>
                    <Text style={styles.articleTitle}>{article.title}</Text>
                    <Text style={styles.articleCategory}>{article.category}</Text>
                  </View>
                  <IconSymbol
                    ios_icon_name={isExpanded ? 'chevron.up' : 'chevron.down'}
                    android_material_icon_name={isExpanded ? 'expand_less' : 'expand_more'}
                    size={24}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>

                {isExpanded && (
                  <View style={styles.articleContent}>
                    <Text style={styles.articleSummary}>{article.summary}</Text>
                    <Text style={styles.articleText}>{article.body_content}</Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {/* Bottom padding */}
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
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
    paddingBottom: 20,
  },
  categoryScroll: {
    maxHeight: 60,
    marginVertical: 16,
  },
  categoryContent: {
    paddingHorizontal: 20,
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    gap: 6,
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  categoryTextActive: {
    color: colors.background,
  },
  articlesSection: {
    paddingHorizontal: 20,
    gap: 12,
  },
  articleCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    overflow: 'hidden',
  },
  articleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  articleTitleContainer: {
    flex: 1,
    marginRight: 12,
  },
  articleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  articleCategory: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  articleContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  articleSummary: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
    lineHeight: 20,
  },
  articleText: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 22,
  },
});
