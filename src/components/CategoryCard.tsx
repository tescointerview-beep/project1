import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Category } from '../types';
import { COLORS, RADIUS, SPACING } from './theme';

interface CategoryCardProps {
  category: Category;
  variant?: 'grid' | 'compact';
  width?: number;
  onPress: (category: Category) => void;
}

export function CategoryCard({
  category,
  variant = 'grid',
  width,
  onPress,
}: CategoryCardProps) {
  if (variant === 'compact') {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${category.name}, ${category.productCount} items`}
        testID={`category-compact-${category.id}`}
        onPress={() => onPress(category)}
        style={({ pressed }) => [
          styles.compactCard,
          { backgroundColor: category.backgroundColor },
          pressed && styles.pressed,
        ]}
      >
        <Text style={styles.compactEmoji}>{category.emoji}</Text>
        <Text style={styles.compactName} numberOfLines={2}>
          {category.name}
        </Text>
        <Text style={[styles.compactCount, { color: category.accentColor }]}>
          {category.productCount} items
        </Text>
      </Pressable>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${category.name}, ${category.productCount} items`}
      testID={`category-card-${category.id}`}
      onPress={() => onPress(category)}
      style={({ pressed }) => [
        styles.gridCard,
        width !== undefined && { width },
        pressed && styles.pressed,
      ]}
    >
      <View
        style={[
          styles.iconCircle,
          { backgroundColor: category.backgroundColor },
        ]}
      >
        <Text style={styles.gridEmoji}>{category.emoji}</Text>
      </View>

      <Text style={styles.gridName} numberOfLines={2}>
        {category.name}
      </Text>
      <Text style={styles.gridDescription} numberOfLines={2}>
        {category.description}
      </Text>

      <View
        style={[
          styles.countPill,
          { backgroundColor: category.backgroundColor },
        ]}
      >
        <Text style={[styles.countText, { color: category.accentColor }]}>
          {category.productCount} products
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.9,
  },
  compactCard: {
    width: 118,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    justifyContent: 'space-between',
    marginRight: SPACING.sm,
  },
  compactEmoji: {
    fontSize: 34,
    marginBottom: SPACING.xs,
  },
  compactName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    lineHeight: 17,
    minHeight: 34,
  },
  compactCount: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: SPACING.xs,
  },
  gridCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    justifyContent: 'space-between',
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  gridEmoji: {
    fontSize: 30,
  },
  gridName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  gridDescription: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 17,
    marginBottom: SPACING.md,
  },
  countPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  countText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
