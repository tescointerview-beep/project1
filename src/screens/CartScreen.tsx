import React from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  CartItemRow,
  COLORS,
  EmptyState,
  formatPrice,
  RADIUS,
  SPACING,
} from '../components';
import { useAppDispatch, useAppSelector, useResponsiveLayout } from '../hooks';
import {
  clearCart,
  FREE_DELIVERY_THRESHOLD,
  removeFromCart,
  selectCartItemCount,
  selectCartItems,
  selectCartSavings,
  selectCartSubtotal,
  selectCartTotal,
  selectDeliveryFee,
  updateQuantity,
} from '../store';
import { MainTabParamList, RootStackParamList } from '../types';

type CartNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'CartTab'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export function CartScreen() {
  const navigation = useNavigation<CartNavigationProp>();
  const dispatch = useAppDispatch();
  const layout = useResponsiveLayout();

  const items = useAppSelector(selectCartItems);
  const itemCount = useAppSelector(selectCartItemCount);
  const subtotal = useAppSelector(selectCartSubtotal);
  const savings = useAppSelector(selectCartSavings);
  const deliveryFee = useAppSelector(selectDeliveryFee);
  const total = useAppSelector(selectCartTotal);

  const remainingForFreeDelivery = Math.max(
    0,
    FREE_DELIVERY_THRESHOLD - subtotal,
  );
  const deliveryProgress = Math.min(1, subtotal / FREE_DELIVERY_THRESHOLD);

  const handleCheckout = () => {
    Alert.alert(
      'Order Confirmed',
      `Your FreshBasket order of ${itemCount} ${
        itemCount === 1 ? 'item' : 'items'
      } (${formatPrice(total)}) has been placed!`,
      [
        {
          text: 'Done',
          onPress: () => dispatch(clearCart()),
        },
      ],
    );
  };

  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <EmptyState
          emoji="🛒"
          title="Your FreshBasket cart is empty"
          subtitle="Add fresh fruits, dairy, pantry staples, and more to start your order."
          actionLabel="Start Shopping"
          onAction={() => navigation.navigate('BrowseTab')}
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
          <View>
            <Text style={styles.title}>Your Cart</Text>
            <Text testID="cart-item-count-text" style={styles.subtitle}>
              {itemCount} {itemCount === 1 ? 'item' : 'items'}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            testID="clear-cart-btn"
            onPress={() => dispatch(clearCart())}
            style={styles.clearButton}
          >
            <Text style={styles.clearButtonText}>Clear All</Text>
          </Pressable>
        </View>

        <View style={styles.deliveryBanner}>
          <Text style={styles.deliveryText}>
            {remainingForFreeDelivery === 0
              ? '🎉 You unlocked FREE delivery!'
              : `Add ${formatPrice(remainingForFreeDelivery)} more for FREE delivery`}
          </Text>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.round(deliveryProgress * 100)}%` },
              ]}
            />
          </View>
        </View>

        <FlatList
          data={items}
          keyExtractor={item => item.product.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <CartItemRow
              item={item}
              onPressProduct={productId =>
                navigation.navigate('ProductDetails', { productId })
              }
              onUpdateQuantity={(productId, quantity) =>
                dispatch(updateQuantity({ productId, quantity }))
              }
              onRemove={productId => dispatch(removeFromCart(productId))}
            />
          )}
        />
      </View>

      <View
        style={[
          styles.summaryFooter,
          { paddingHorizontal: layout.horizontalPadding },
        ]}
      >
        <View
          style={[
            styles.summaryInner,
            { maxWidth: layout.contentMaxWidth },
          ]}
        >
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text testID="cart-subtotal" style={styles.summaryValue}>
              {formatPrice(subtotal)}
            </Text>
          </View>

          {savings > 0 && (
            <View style={styles.summaryRow}>
              <Text style={styles.savingsLabel}>Deal Savings</Text>
              <Text testID="cart-savings" style={styles.savingsValue}>
                −{formatPrice(savings)}
              </Text>
            </View>
          )}

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Delivery Fee</Text>
            <Text testID="cart-delivery-fee" style={styles.summaryValue}>
              {deliveryFee === 0 ? 'FREE' : formatPrice(deliveryFee)}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text testID="cart-total" style={styles.totalValue}>
              {formatPrice(total)}
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            testID="checkout-btn"
            onPress={handleCheckout}
            style={({ pressed }) => [
              styles.checkoutButton,
              pressed && styles.checkoutButtonPressed,
            ]}
          >
            <Text style={styles.checkoutButtonText}>
              Place Order · {formatPrice(total)}
            </Text>
          </Pressable>
        </View>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  clearButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.dangerLight,
  },
  clearButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.danger,
  },
  deliveryBanner: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  deliveryText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primaryDark,
    marginBottom: SPACING.sm,
  },
  progressTrack: {
    height: 6,
    backgroundColor: '#BBF7D0',
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.pill,
  },
  listContent: {
    paddingBottom: SPACING.md,
  },
  summaryFooter: {
    width: '100%',
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  summaryInner: {
    width: '100%',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  summaryLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  savingsLabel: {
    fontSize: 14,
    color: COLORS.primaryDark,
    fontWeight: '600',
  },
  savingsValue: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.sm,
  },
  totalLabel: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  checkoutButton: {
    marginTop: SPACING.md,
    height: 48,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkoutButtonPressed: {
    backgroundColor: COLORS.primaryDark,
  },
  checkoutButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '800',
  },
});
