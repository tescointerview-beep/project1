import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  CategoryCard,
  COLORS,
  EmptyState,
  LoadingView,
  SPACING,
} from '../components';
import {
  useAppSelector,
  useCatalogBootstrap,
  useResponsiveLayout,
} from '../hooks';
import { selectAllProducts, selectCategories } from '../store';
import { Category, MainTabParamList, RootStackParamList } from '../types';

type CategoriesNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'CategoriesTab'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export function CategoriesScreen() {
  const navigation = useNavigation<CategoriesNavigationProp>();
  const { status, error, reload } = useCatalogBootstrap();
  const layout = useResponsiveLayout();

  const categories = useAppSelector(selectCategories);
  const products = useAppSelector(selectAllProducts);

  const handleCategoryPress = (category: Category) => {
    navigation.navigate('ProductListing', {
      categoryId: category.id,
      title: category.name,
    });
  };

  if (status === 'loading' && categories.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <LoadingView message="Loading grocery aisles..." />
      </SafeAreaView>
    );
  }

  if (status === 'failed' && categories.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <EmptyState
          emoji="🥦"
          title="Unable to load categories"
          subtitle={error ?? 'Please try again.'}
          actionLabel="Retry"
          onAction={reload}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View
        style={[
          styles.centeredContainer,
          {
            maxWidth: layout.contentMaxWidth,
            paddingHorizontal: layout.horizontalPadding,
          },
        ]}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Grocery Aisles</Text>
          <Text style={styles.subtitle}>
            {categories.length} categories · {products.length} fresh items
          </Text>
        </View>

        <FlatList
          key={`categories-cols-${layout.categoryColumns}`}
          data={categories}
          numColumns={layout.categoryColumns}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={{ gap: layout.gridGap, marginBottom: layout.gridGap }}
          renderItem={({ item }) => (
            <CategoryCard
              category={item}
              variant="grid"
              width={layout.categoryCardWidth}
              onPress={handleCategoryPress}
            />
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
  },
  centeredContainer: {
    flex: 1,
    width: '100%',
  },
  header: {
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  listContent: {
    paddingBottom: SPACING.xl,
  },
});
