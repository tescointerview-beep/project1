import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import {
  CompositeNavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  COLORS,
  EmptyState,
  LoadingView,
  ProductCard,
  RADIUS,
  SearchBar,
  SPACING,
} from '../components';
import {
  useAppDispatch,
  useAppSelector,
  useCatalogBootstrap,
  useResponsiveLayout,
} from '../hooks';
import {
  addToCart,
  selectAllProducts,
  selectCategories,
  updateQuantity,
} from '../store';
import {
  CategoryId,
  MainTabParamList,
  Product,
  ProductSortOption,
  RootStackParamList,
} from '../types';

type ListingNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'BrowseTab'>,
  NativeStackNavigationProp<RootStackParamList>
>;

type ListingRouteProp =
  | RouteProp<RootStackParamList, 'ProductListing'>
  | RouteProp<MainTabParamList, 'BrowseTab'>;

const SORT_OPTIONS: { key: ProductSortOption; label: string }[] = [
  { key: 'featured', label: 'Featured' },
  { key: 'price-asc', label: 'Price: Low' },
  { key: 'price-desc', label: 'Price: High' },
  { key: 'rating', label: 'Top Rated' },
  { key: 'name', label: 'A–Z' },
];

export function ProductListingScreen() {
  const navigation = useNavigation<ListingNavigationProp>();
  const route = useRoute<ListingRouteProp>();
  const dispatch = useAppDispatch();
  const { status, error, reload } = useCatalogBootstrap();
  const layout = useResponsiveLayout();

  const params = route.params;
  const isTabScreen = route.name === 'BrowseTab';

  const [selectedCategory, setSelectedCategory] = useState<CategoryId | undefined>(
    params?.categoryId,
  );
  const [featuredOnly, setFeaturedOnly] = useState<boolean>(
    Boolean(params?.featuredOnly),
  );
  const [searchQuery, setSearchQuery] = useState<string>(
    params?.initialSearch ?? '',
  );
  const [sortBy, setSortBy] = useState<ProductSortOption>('featured');

  useEffect(() => {
    if (params?.categoryId !== undefined) {
      setSelectedCategory(params.categoryId);
    }
    if (params?.featuredOnly !== undefined) {
      setFeaturedOnly(params.featuredOnly);
    }
    if (params?.initialSearch !== undefined) {
      setSearchQuery(params.initialSearch);
    }
  }, [params?.categoryId, params?.featuredOnly, params?.initialSearch]);

  const categories = useAppSelector(selectCategories);
  const allProducts = useAppSelector(selectAllProducts);
  const cartItemsMap = useAppSelector(state => state.cart.items);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = allProducts.filter(product => {
      if (selectedCategory && product.categoryId !== selectedCategory) {
        return false;
      }
      if (featuredOnly && !product.isFeatured) {
        return false;
      }
      if (query.length > 0) {
        const matchesQuery =
          product.name.toLowerCase().includes(query) ||
          product.brand.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query) ||
          product.tags.some(tag => tag.toLowerCase().includes(query));
        if (!matchesQuery) {
          return false;
        }
      }
      return true;
    });

    const sorted = [...filtered];
    switch (sortBy) {
      case 'price-asc':
        return sorted.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return sorted.sort((a, b) => b.price - a.price);
      case 'rating':
        return sorted.sort(
          (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
        );
      case 'name':
        return sorted.sort((a, b) => a.name.localeCompare(b.name));
      case 'featured':
      default:
        return sorted.sort(
          (a, b) => Number(b.isFeatured) - Number(a.isFeatured),
        );
    }
  }, [allProducts, featuredOnly, searchQuery, selectedCategory, sortBy]);

  const resetFilters = () => {
    setSelectedCategory(undefined);
    setFeaturedOnly(false);
    setSearchQuery('');
    setSortBy('featured');
  };

  const handleProductPress = (product: Product) => {
    navigation.navigate('ProductDetails', { productId: product.id });
  };

  if (status === 'loading' && allProducts.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={isTabScreen ? ['top'] : []}>
        <LoadingView />
      </SafeAreaView>
    );
  }

  if (status === 'failed' && allProducts.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={isTabScreen ? ['top'] : []}>
        <EmptyState
          emoji="🛒"
          title="Unable to load products"
          subtitle={error ?? 'Please try again.'}
          actionLabel="Retry"
          onAction={reload}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={isTabScreen ? ['top'] : []}>
      <View
        style={[
          styles.centeredContainer,
          {
            maxWidth: layout.contentMaxWidth,
            paddingHorizontal: layout.horizontalPadding,
          },
        ]}
      >
        {isTabScreen && (
          <View style={styles.tabHeader}>
            <Text style={styles.tabTitle}>All Groceries</Text>
          </View>
        )}

        <View style={styles.searchContainer}>
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            testID="listing-search-input"
          />
        </View>

        <View style={styles.filtersBlock}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipScroll}
          >
            <Pressable
              accessibilityRole="button"
              testID="filter-category-all"
              onPress={() => setSelectedCategory(undefined)}
              style={[
                styles.chip,
                selectedCategory === undefined && styles.chipActive,
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  selectedCategory === undefined && styles.chipTextActive,
                ]}
              >
                All
              </Text>
            </Pressable>

            {categories.map(category => {
              const active = selectedCategory === category.id;
              return (
                <Pressable
                  key={category.id}
                  accessibilityRole="button"
                  testID={`filter-category-${category.id}`}
                  onPress={() =>
                    setSelectedCategory(active ? undefined : category.id)
                  }
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {category.emoji} {category.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipScroll}
          >
            <Pressable
              accessibilityRole="button"
              testID="filter-featured-toggle"
              onPress={() => setFeaturedOnly(prev => !prev)}
              style={[styles.sortChip, featuredOnly && styles.sortChipActive]}
            >
              <Text
                style={[
                  styles.sortChipText,
                  featuredOnly && styles.sortChipTextActive,
                ]}
              >
                ★ Featured Only
              </Text>
            </Pressable>

            {SORT_OPTIONS.map(option => {
              const active = sortBy === option.key;
              return (
                <Pressable
                  key={option.key}
                  accessibilityRole="button"
                  testID={`sort-option-${option.key}`}
                  onPress={() => setSortBy(option.key)}
                  style={[styles.sortChip, active && styles.sortChipActive]}
                >
                  <Text
                    style={[
                      styles.sortChipText,
                      active && styles.sortChipTextActive,
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <View style={styles.resultsMeta}>
          <Text testID="listing-result-count" style={styles.resultsCount}>
            {filteredProducts.length}{' '}
            {filteredProducts.length === 1 ? 'product' : 'products'}
          </Text>
          {(selectedCategory !== undefined ||
            featuredOnly ||
            searchQuery.length > 0) && (
            <Pressable
              accessibilityRole="button"
              testID="reset-filters-btn"
              onPress={resetFilters}
            >
              <Text style={styles.resetText}>Reset Filters</Text>
            </Pressable>
          )}
        </View>

        {filteredProducts.length === 0 ? (
          <EmptyState
            emoji="🔍"
            title="No groceries match your filters"
            subtitle="Try clearing your search or choosing another grocery aisle."
            actionLabel="Reset Filters"
            onAction={resetFilters}
          />
        ) : (
          <FlatList
            key={`products-cols-${layout.productColumns}`}
            data={filteredProducts}
            numColumns={layout.productColumns}
            keyExtractor={item => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            columnWrapperStyle={{
              gap: layout.gridGap,
              marginBottom: layout.gridGap,
            }}
            renderItem={({ item }) => (
              <ProductCard
                product={item}
                width={layout.productCardWidth}
                quantityInCart={cartItemsMap[item.id]?.quantity ?? 0}
                onPress={handleProductPress}
                onAddToCart={selected =>
                  dispatch(addToCart({ product: selected, quantity: 1 }))
                }
                onUpdateQuantity={(productId, quantity) =>
                  dispatch(updateQuantity({ productId, quantity }))
                }
              />
            )}
          />
        )}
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
  tabHeader: {
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  tabTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  searchContainer: {
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
  },
  filtersBlock: {
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  chipScroll: {
    gap: SPACING.sm,
    paddingRight: SPACING.md,
  },
  chip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  chipTextActive: {
    color: COLORS.white,
  },
  sortChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surfaceMuted,
  },
  sortChipActive: {
    backgroundColor: COLORS.primaryLight,
  },
  sortChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  sortChipTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '700',
  },
  resultsMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: SPACING.sm,
  },
  resultsCount: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  resetText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  listContent: {
    paddingBottom: SPACING.xl,
  },
});
