import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CartItem } from '../types';
import { QuantityStepper } from './QuantityStepper';
import { COLORS, formatPrice, RADIUS, SPACING } from './theme';

interface CartItemRowProps {
  item: CartItem;
  onPressProduct: (productId: string) => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
}

export function CartItemRow({
  item,
  onPressProduct,
  onUpdateQuantity,
  onRemove,
}: CartItemRowProps) {
  const { product, quantity } = item;
  const lineTotal = product.price * quantity;

  return (
    <View testID={`cart-item-${product.id}`} style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View ${product.name}`}
        onPress={() => onPressProduct(product.id)}
        style={[styles.thumbnail, { backgroundColor: product.tileBackground }]}
      >
        <Text style={styles.emoji}>{product.emoji}</Text>
      </Pressable>

      <View style={styles.details}>
        <View style={styles.topLine}>
          <Pressable
            onPress={() => onPressProduct(product.id)}
            style={styles.titleWrapper}
          >
            <Text style={styles.name} numberOfLines={2}>
              {product.name}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remove ${product.name}`}
            testID={`remove-cart-item-${product.id}`}
            onPress={() => onRemove(product.id)}
            style={styles.removeButton}
          >
            <Text style={styles.removeText}>Remove</Text>
          </Pressable>
        </View>

        <Text style={styles.unit}>
          {product.unit} · {formatPrice(product.price)} each
        </Text>

        <View style={styles.bottomLine}>
          <QuantityStepper
            compact
            quantity={quantity}
            maxQuantity={product.stockQuantity}
            testIDPrefix={`cart-stepper-${product.id}`}
            onIncrement={() => onUpdateQuantity(product.id, quantity + 1)}
            onDecrement={() => onUpdateQuantity(product.id, quantity - 1)}
          />
          <Text testID={`cart-line-total-${product.id}`} style={styles.lineTotal}>
            {formatPrice(lineTotal)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  thumbnail: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  emoji: {
    fontSize: 34,
  },
  details: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  titleWrapper: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    lineHeight: 20,
  },
  removeButton: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.dangerLight,
  },
  removeText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.danger,
  },
  unit: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginVertical: SPACING.xs,
  },
  bottomLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.xs,
  },
  lineTotal: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
});
