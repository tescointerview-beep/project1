import { PRODUCTS } from '../src/services';
import {
  addToCart,
  clearCart,
  createTestStore,
  FREE_DELIVERY_THRESHOLD,
  removeFromCart,
  selectCartItemCount,
  selectCartItems,
  selectCartSavings,
  selectCartSubtotal,
  selectCartTotal,
  selectDeliveryFee,
  STANDARD_DELIVERY_FEE,
  updateQuantity,
} from '../src/store';

describe('cartSlice', () => {
  const discountedApple = PRODUCTS[0];
  const avocado = PRODUCTS[1];

  it('adds items to the cart and calculates subtotal, savings, and delivery', () => {
    const store = createTestStore();

    store.dispatch(addToCart({ product: discountedApple, quantity: 2 }));
    store.dispatch(addToCart({ product: avocado, quantity: 1 }));

    const state = store.getState();
    expect(selectCartItems(state)).toHaveLength(2);
    expect(selectCartItemCount(state)).toBe(3);

    const expectedSubtotal = Number(
      (discountedApple.price * 2 + avocado.price).toFixed(2),
    );
    expect(selectCartSubtotal(state)).toBe(expectedSubtotal);
    expect(selectCartSavings(state)).toBe(2);
    expect(selectDeliveryFee(state)).toBe(STANDARD_DELIVERY_FEE);
    expect(selectCartTotal(state)).toBe(
      Number((expectedSubtotal + STANDARD_DELIVERY_FEE).toFixed(2)),
    );
  });

  it('waives delivery fee when subtotal meets free delivery threshold', () => {
    const store = createTestStore();

    store.dispatch(addToCart({ product: discountedApple, quantity: 8 }));
    const state = store.getState();

    expect(selectCartSubtotal(state)).toBeGreaterThanOrEqual(
      FREE_DELIVERY_THRESHOLD,
    );
    expect(selectDeliveryFee(state)).toBe(0);
    expect(selectCartTotal(state)).toBe(selectCartSubtotal(state));
  });

  it('updates item quantity and removes item when quantity reaches zero', () => {
    const store = createTestStore();

    store.dispatch(addToCart({ product: avocado, quantity: 2 }));
    store.dispatch(updateQuantity({ productId: avocado.id, quantity: 5 }));
    expect(selectCartItemCount(store.getState())).toBe(5);

    store.dispatch(updateQuantity({ productId: avocado.id, quantity: 0 }));
    expect(selectCartItems(store.getState())).toHaveLength(0);
  });

  it('caps added quantity at available stockQuantity', () => {
    const store = createTestStore();

    store.dispatch(
      addToCart({
        product: discountedApple,
        quantity: discountedApple.stockQuantity + 20,
      }),
    );

    expect(selectCartItemCount(store.getState())).toBe(
      discountedApple.stockQuantity,
    );
  });

  it('removes a specific item and clears the entire cart', () => {
    const store = createTestStore();

    store.dispatch(addToCart({ product: discountedApple, quantity: 1 }));
    store.dispatch(addToCart({ product: avocado, quantity: 2 }));

    store.dispatch(removeFromCart(discountedApple.id));
    expect(selectCartItems(store.getState())).toHaveLength(1);
    expect(selectCartItems(store.getState())[0].product.id).toBe(avocado.id);

    store.dispatch(clearCart());
    expect(selectCartItems(store.getState())).toHaveLength(0);
    expect(selectCartTotal(store.getState())).toBe(0);
  });
});
