import React, { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  Badge,
  calculateDiscountPercent,
  COLORS,
  EmptyState,
  formatPrice,
  LoadingView,
  QuantityStepper,
  RADIUS,
  SPACING,
} from '../components';
import { useAppDispatch, useAppSelector, useResponsiveLayout } from '../hooks';
import { groceryService } from '../services';
import {
  addToCart,
  selectCategoryById,
  selectProductById,
  selectProductQuantityInCart,
  updateQuantity,
} from '../store';
import { Product, RootStackParamList } from '../types';

type DetailsNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'ProductDetails'
>;
type DetailsRouteProp = RouteProp<RootStackParamList, 'ProductDetails'>;

export function ProductDetailsScreen() {
  const navigation = useNavigation<DetailsNavigationProp>();
  const route = useRoute<DetailsRouteProp>();
  const dispatch = useAppDispatch();
  const layout = useResponsiveLayout();

  const { productId } = route.params;

  const storeProduct = useAppSelector(state =>
    selectProductById(state, productId),
  );
  const [fetchedProduct, setFetchedProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState<boolean>(!storeProduct);
  const [error, setError] = useState<string | null>(null);
  const [pendingQuantity, setPendingQuantity] = useState<number>(1);

  const product = storeProduct ?? fetchedProduct;
  const category = useAppSelector(state =>
    selectCategoryById(state, product?.categoryId),
  );
  const quantityInCart = useAppSelector(state =>
    selectProductQuantityInCart(state, productId),
  );

  useEffect(() => {
    let active = true;
    if (storeProduct) {
      setLoading(false);
      return;
    }

    setLoading(true);
    groceryService
      .getProductById(productId)
      .then(result => {
        if (active) {
          setFetchedProduct(result);
          setError(null);
        }
      })
      .catch(err => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to load product.',
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [productId, storeProduct]);

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <LoadingView message="Loading product details..." />
      </SafeAreaView>
    );
  }

  if (!product) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <EmptyState
          emoji="🥬"
          title="Product not found"
          subtitle={error ?? 'This grocery item is currently unavailable.'}
          actionLabel="Go Back"
          onAction={() => navigation.goBack()}
        />
      </SafeAreaView>
    );
  }

  const discountPercent = calculateDiscountPercent(
    product.price,
    product.originalPrice,
  );

  const handleAdd = () => {
    dispatch(addToCart({ product, quantity: pendingQuantity }));
    setPendingQuantity(1);
  };

  const handleViewCart = () => {
    navigation.navigate('MainTabs', { screen: 'CartTab' });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingHorizontal: layout.horizontalPadding },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.centeredContainer, { maxWidth: layout.contentMaxWidth }]}>
          <View
            style={[
              styles.heroTile,
              { backgroundColor: product.tileBackground },
            ]}
          >
            <Text style={styles.heroEmoji}>{product.emoji}</Text>
            <View style={styles.heroBadges}>
              {discountPercent !== null && (
                <Badge
                  label={`Save ${discountPercent}%`}
                  backgroundColor={COLORS.danger}
                  textColor={COLORS.white}
                />
              )}
              {product.isOrganic && (
                <Badge
                  label="USDA Organic"
                  backgroundColor={COLORS.primaryLight}
                  textColor={COLORS.primaryDark}
                />
              )}
              <Badge
                label={
                  product.inStock
                    ? `In Stock (${product.stockQuantity})`
                    : 'Out of Stock'
                }
                backgroundColor={
                  product.inStock ? COLORS.surface : COLORS.dangerLight
                }
                textColor={product.inStock ? COLORS.textPrimary : COLORS.danger}
              />
            </View>
          </View>

          <View style={styles.infoBlock}>
            <View style={styles.brandRow}>
              <Text style={styles.brand}>{product.brand}</Text>
              {category && (
                <Text style={styles.categoryLabel}>
                  {category.emoji} {category.name}
                </Text>
              )}
            </View>

            <Text testID="details-product-name" style={styles.title}>
              {product.name}
            </Text>

            <View style={styles.ratingRow}>
              <Text style={styles.rating}>
                ★ {product.rating.toFixed(1)} ({product.reviewCount} reviews)
              </Text>
              <Text style={styles.dot}>·</Text>
              <Text style={styles.origin}>Origin: {product.origin}</Text>
            </View>

            <View style={styles.priceRow}>
              <Text testID="details-product-price" style={styles.price}>
                {formatPrice(product.price)}
              </Text>
              {product.originalPrice !== undefined && (
                <Text style={styles.originalPrice}>
                  {formatPrice(product.originalPrice)}
                </Text>
              )}
              <Text style={styles.unit}>/ {product.unit}</Text>
            </View>

            <Text style={styles.sectionHeading}>About this item</Text>
            <Text style={styles.description}>{product.description}</Text>

            <View style={styles.tagsRow}>
              {product.tags.map(tag => (
                <View key={tag} style={styles.tagPill}>
                  <Text style={styles.tagText}>#{tag}</Text>
                </View>
              ))}
            </View>

            <View style={styles.nutritionCard}>
              <Text style={styles.sectionHeading}>Nutrition Facts</Text>
              <Text style={styles.servingSize}>
                Serving size: {product.nutrition.servingSize}
              </Text>
              <View style={styles.nutritionGrid}>
                <View style={styles.nutritionCell}>
                  <Text style={styles.nutritionValue}>
                    {product.nutrition.calories}
                  </Text>
                  <Text style={styles.nutritionLabel}>Calories</Text>
                </View>
                <View style={styles.nutritionCell}>
                  <Text style={styles.nutritionValue}>
                    {product.nutrition.protein}
                  </Text>
                  <Text style={styles.nutritionLabel}>Protein</Text>
                </View>
                <View style={styles.nutritionCell}>
                  <Text style={styles.nutritionValue}>
                    {product.nutrition.carbs}
                  </Text>
                  <Text style={styles.nutritionLabel}>Carbs</Text>
                </View>
                <View style={styles.nutritionCell}>
                  <Text style={styles.nutritionValue}>
                    {product.nutrition.fat}
                  </Text>
                  <Text style={styles.nutritionLabel}>Fat</Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          { paddingHorizontal: layout.horizontalPadding },
        ]}
      >
        <View style={[styles.bottomBarInner, { maxWidth: layout.contentMaxWidth }]}>
          {quantityInCart > 0 ? (
            <>
              <QuantityStepper
                quantity={quantityInCart}
                maxQuantity={product.stockQuantity}
                testIDPrefix="details-cart-stepper"
                onIncrement={() =>
                  dispatch(
                    updateQuantity({
                      productId: product.id,
                      quantity: quantityInCart + 1,
                    }),
                  )
                }
                onDecrement={() =>
                  dispatch(
                    updateQuantity({
                      productId: product.id,
                      quantity: quantityInCart - 1,
                    }),
                  )
                }
              />
              <Pressable
                accessibilityRole="button"
                testID="details-view-cart-btn"
                onPress={handleViewCart}
                style={({ pressed }) => [
                  styles.primaryCta,
                  pressed && styles.primaryCtaPressed,
                ]}
              >
                <Text style={styles.primaryCtaText}>
                  View Cart ({quantityInCart}) ·{' '}
                  {formatPrice(product.price * quantityInCart)}
                </Text>
              </Pressable>
            </>
          ) : (
            <>
              <QuantityStepper
                quantity={pendingQuantity}
                maxQuantity={product.stockQuantity}
                testIDPrefix="details-pending-stepper"
                onIncrement={() =>
                  setPendingQuantity(prev =>
                    Math.min(prev + 1, product.stockQuantity),
                  )
                }
                onDecrement={() =>
                  setPendingQuantity(prev => Math.max(1, prev - 1))
                }
              />
              <Pressable
                accessibilityRole="button"
                testID="details-add-to-cart-btn"
                disabled={!product.inStock}
                onPress={handleAdd}
                style={({ pressed }) => [
                  styles.primaryCta,
                  !product.inStock && styles.primaryCtaDisabled,
                  pressed && styles.primaryCtaPressed,
                ]}
              >
                <Text style={styles.primaryCtaText}>
                  Add to Cart · {formatPrice(product.price * pendingQuantity)}
                </Text>
              </Pressable>
            </>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xl,
    alignItems: 'center',
  },
  centeredContainer: {
    width: '100%',
  },
  heroTile: {
    height: 220,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
    position: 'relative',
  },
  heroEmoji: {
    fontSize: 96,
  },
  heroBadges: {
    position: 'absolute',
    top: SPACING.md,
    left: SPACING.md,
    right: SPACING.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  infoBlock: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
  },
  brandRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  brand: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  categoryLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.textPrimary,
    lineHeight: 30,
    marginBottom: SPACING.sm,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    marginBottom: SPACING.md,
  },
  rating: {
    fontSize: 13,
    fontWeight: '700',
    color: '#D97706',
  },
  dot: {
    color: COLORS.textMuted,
  },
  origin: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: SPACING.sm,
    paddingBottom: SPACING.lg,
    marginBottom: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  price: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  originalPrice: {
    fontSize: 16,
    color: COLORS.textMuted,
    textDecorationLine: 'line-through',
  },
  unit: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  description: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 21,
    marginBottom: SPACING.md,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  tagPill: {
    backgroundColor: COLORS.surfaceMuted,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  tagText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  nutritionCard: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  servingSize: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  nutritionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  nutritionCell: {
    alignItems: 'center',
    flex: 1,
  },
  nutritionValue: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  nutritionLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  bottomBar: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  bottomBarInner: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  primaryCta: {
    flex: 1,
    height: 46,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
  },
  primaryCtaPressed: {
    backgroundColor: COLORS.primaryDark,
  },
  primaryCtaDisabled: {
    backgroundColor: COLORS.textMuted,
  },
  primaryCtaText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },
});
