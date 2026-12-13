import React, { useMemo, useState } from 'react';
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
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  CategoryCard,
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
  FREE_DELIVERY_THRESHOLD,
  selectAllProducts,
  selectCartItemCount,
  selectCategories,
  selectDealsProducts,
  selectFeaturedProducts,
  updateQuantity,
} from '../store';
import { Category, MainTabParamList, Product, RootStackParamList } from '../types';

type HomeNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'HomeTab'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export function HomeScreen() {
  const navigation = useNavigation<HomeNavigationProp>();
  const dispatch = useAppDispatch();
  const { status, error, reload } = useCatalogBootstrap();
  const layout = useResponsiveLayout();

  const [searchQuery, setSearchQuery] = useState('');

  const categories = useAppSelector(selectCategories);
  const allProducts = useAppSelector(selectAllProducts);
  const featuredProducts = useAppSelector(selectFeaturedProducts);
  const dealsProducts = useAppSelector(selectDealsProducts);
  const cartItemsMap = useAppSelector(state => state.cart.items);
  const cartCount = useAppSelector(selectCartItemCount);

  const showcaseProducts = useMemo(
    () => featuredProducts.slice(0, 8),
    [featuredProducts],
  );

  const handleSearchSubmit = () => {
    const trimmed = searchQuery.trim();
    navigation.navigate('ProductListing', {
      initialSearch: trimmed,
      title: trimmed ? `Results for "${trimmed}"` : 'All Groceries',
    });
  };

  const handleCategoryPress = (category: Category) => {
    navigation.navigate('ProductListing', {
      categoryId: category.id,
      title: category.name,
    });
  };

  const handleProductPress = (product: Product) => {
    navigation.navigate('ProductDetails', { productId: product.id });
  };

  if (status === 'loading' && allProducts.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <LoadingView />
      </SafeAreaView>
    );
  }

  if (status === 'failed' && allProducts.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <EmptyState
          emoji="🧺"
          title="Could not load FreshBasket"
          subtitle={error ?? 'Please try refreshing the catalog.'}
          actionLabel="Retry"
          onAction={reload}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingHorizontal: layout.horizontalPadding },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.centeredContainer, { maxWidth: layout.contentMaxWidth }]}>
          <View style={styles.header}>
            <View>
              <Text style={styles.brandTitle}>FreshBasket</Text>
              <Text style={styles.brandSubtitle}>
                Farm-fresh groceries at your doorstep
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Open cart with ${cartCount} items`}
              testID="home-cart-pill"
              onPress={() => navigation.navigate('CartTab')}
              style={({ pressed }) => [
                styles.cartPill,
                pressed && styles.cartPillPressed,
              ]}
            >
              <Text style={styles.cartPillText}>🛒 {cartCount}</Text>
            </Pressable>
          </View>

          <View style={styles.searchWrapper}>
            <SearchBar
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmit={handleSearchSubmit}
              testID="home-search-input"
            />
          </View>

          <View style={styles.heroBanner}>
            <View style={styles.heroTextCol}>
              <Text style={styles.heroEyebrow}>WEEKLY SAVINGS</Text>
              <Text style={styles.heroTitle}>
                Free delivery on orders ${FREE_DELIVERY_THRESHOLD}+
              </Text>
              <Text style={styles.heroSubtitle}>
                {dealsProducts.length} fresh deals & {allProducts.length} handpicked items ready now.
              </Text>
              <Pressable
                accessibilityRole="button"
                testID="home-shop-featured-btn"
                onPress={() =>
                  navigation.navigate('ProductListing', {
                    featuredOnly: true,
                    title: 'Featured Groceries',
                  })
                }
                style={({ pressed }) => [
                  styles.heroButton,
                  pressed && styles.heroButtonPressed,
                ]}
              >
                <Text style={styles.heroButtonText}>Shop Featured</Text>
              </Pressable>
            </View>
            <Text style={styles.heroEmoji}>🥗</Text>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Shop by Category</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('CategoriesTab')}
            >
              <Text style={styles.seeAllText}>See All</Text>
            </Pressable>
          </View>

          <FlatList
            horizontal
            data={categories}
            keyExtractor={item => item.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesList}
            renderItem={({ item }) => (
              <CategoryCard
                category={item}
                variant="compact"
                onPress={handleCategoryPress}
              />
            )}
          />

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured Groceries</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                navigation.navigate('ProductListing', {
                  title: 'All Groceries',
                })
              }
            >
              <Text style={styles.seeAllText}>Browse All</Text>
            </Pressable>
          </View>

          <View style={[styles.productGrid, { gap: layout.gridGap }]}>
            {showcaseProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                width={layout.productCardWidth}
                quantityInCart={cartItemsMap[product.id]?.quantity ?? 0}
                onPress={handleProductPress}
                onAddToCart={selected =>
                  dispatch(addToCart({ product: selected, quantity: 1 }))
                }
                onUpdateQuantity={(productId, quantity) =>
                  dispatch(updateQuantity({ productId, quantity }))
                }
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: SPACING.xl,
    alignItems: 'center',
  },
  centeredContainer: {
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
  },
  brandTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.primaryDark,
    letterSpacing: -0.5,
  },
  brandSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  cartPill: {
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.pill,
  },
  cartPillPressed: {
    opacity: 0.85,
  },
  cartPillText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  searchWrapper: {
    marginBottom: SPACING.lg,
  },
  heroBanner: {
    backgroundColor: COLORS.primaryDark,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.xl,
  },
  heroTextCol: {
    flex: 1,
    paddingRight: SPACING.md,
  },
  heroEyebrow: {
    fontSize: 11,
    fontWeight: '800',
    color: '#BBF7D0',
    letterSpacing: 1,
    marginBottom: SPACING.xs,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.white,
    lineHeight: 25,
    marginBottom: SPACING.xs,
  },
  heroSubtitle: {
    fontSize: 13,
    color: '#DCFCE7',
    lineHeight: 18,
    marginBottom: SPACING.md,
  },
  heroButton: {
    backgroundColor: COLORS.white,
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.pill,
  },
  heroButtonPressed: {
    opacity: 0.9,
  },
  heroButtonText: {
    color: COLORS.primaryDark,
    fontSize: 13,
    fontWeight: '800',
  },
  heroEmoji: {
    fontSize: 56,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
  categoriesList: {
    paddingBottom: SPACING.lg,
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
