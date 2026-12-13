import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Product } from '../types';
import { Badge } from './Badge';
import { QuantityStepper } from './QuantityStepper';
import {
  calculateDiscountPercent,
  COLORS,
  formatPrice,
  RADIUS,
  SPACING,
} from './theme';

interface ProductCardProps {
  product: Product;
  quantityInCart: number;
  width?: number;
  onPress: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
}

export function ProductCard({
  product,
  quantityInCart,
  width,
  onPress,
  onAddToCart,
  onUpdateQuantity,
}: ProductCardProps) {
  const discountPercent = calculateDiscountPercent(
    product.price,
    product.originalPrice,
  );

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, ${formatPrice(product.price)}`}
      testID={`product-card-${product.id}`}
      onPress={() => onPress(product)}
      style={({ pressed }) => [
        styles.card,
        width !== undefined && { width },
        pressed && styles.cardPressed,
      ]}
    >
      <View style={[styles.imageTile, { backgroundColor: product.tileBackground }]}>
        <Text style={styles.emoji}>{product.emoji}</Text>
        <View style={styles.badgeRow}>
          {discountPercent !== null && (
            <Badge
              label={`${discountPercent}% OFF`}
              backgroundColor={COLORS.danger}
              textColor={COLORS.white}
            />
          )}
          {product.isOrganic && (
            <Badge
              label="Organic"
              backgroundColor={COLORS.primaryLight}
              textColor={COLORS.primaryDark}
            />
          )}
        </View>
      </View>

      <View style={styles.body}>
        <Text style={styles.brand} numberOfLines={1}>
          {product.brand}
        </Text>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>

        <View style={styles.metaRow}>
          <Text style={styles.unit} numberOfLines={1}>
            {product.unit}
          </Text>
          <Text style={styles.rating}>★ {product.rating.toFixed(1)}</Text>
        </View>

        <View style={styles.footer}>
          <View style={styles.priceGroup}>
            <Text style={styles.price}>{formatPrice(product.price)}</Text>
            {product.originalPrice !== undefined && (
              <Text style={styles.originalPrice}>
                {formatPrice(product.originalPrice)}
              </Text>
            )}
          </View>

          {quantityInCart > 0 ? (
            <QuantityStepper
              compact
              quantity={quantityInCart}
              maxQuantity={product.stockQuantity}
              testIDPrefix={`product-stepper-${product.id}`}
              onIncrement={() =>
                onUpdateQuantity(product.id, quantityInCart + 1)
              }
              onDecrement={() =>
                onUpdateQuantity(product.id, quantityInCart - 1)
              }
            />
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Add ${product.name} to cart`}
              testID={`add-to-cart-${product.id}`}
              disabled={!product.inStock}
              onPress={() => onAddToCart(product)}
              style={({ pressed }) => [
                styles.addButton,
                !product.inStock && styles.addButtonDisabled,
                pressed && styles.addButtonPressed,
              ]}
            >
              <Text style={styles.addButtonText}>
                {product.inStock ? '+ Add' : 'Out'}
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  cardPressed: {
    opacity: 0.94,
  },
  imageTile: {
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  emoji: {
    fontSize: 48,
  },
  badgeRow: {
    position: 'absolute',
    top: SPACING.sm,
    left: SPACING.sm,
    right: SPACING.sm,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  body: {
    padding: SPACING.md,
    flex: 1,
    justifyContent: 'space-between',
  },
  brand: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 2,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    lineHeight: 19,
    minHeight: 38,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  unit: {
    fontSize: 12,
    color: COLORS.textSecondary,
    flex: 1,
    marginRight: SPACING.xs,
  },
  rating: {
    fontSize: 12,
    fontWeight: '600',
    color: '#D97706',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.xs,
  },
  priceGroup: {
    flexShrink: 1,
  },
  price: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  originalPrice: {
    fontSize: 11,
    color: COLORS.textMuted,
    textDecorationLine: 'line-through',
  },
  addButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    height: 32,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonPressed: {
    backgroundColor: COLORS.primaryDark,
  },
  addButtonDisabled: {
    backgroundColor: COLORS.textMuted,
  },
  addButtonText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
});
