import { createSelector, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { CartItem, Product } from '../types';

export const FREE_DELIVERY_THRESHOLD = 35;
export const STANDARD_DELIVERY_FEE = 4.99;

export interface CartState {
  items: Record<string, CartItem>;
}

const initialState: CartState = {
  items: {},
};

interface AddToCartPayload {
  product: Product;
  quantity?: number;
}

interface UpdateQuantityPayload {
  productId: string;
  quantity: number;
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action: PayloadAction<AddToCartPayload>) {
      const { product, quantity = 1 } = action.payload;
      if (!product.inStock || quantity <= 0) {
        return;
      }

      const existing = state.items[product.id];
      const nextQuantity = Math.min(
        (existing?.quantity ?? 0) + quantity,
        product.stockQuantity,
      );

      state.items[product.id] = {
        product,
        quantity: nextQuantity,
      };
    },

    removeFromCart(state, action: PayloadAction<string>) {
      delete state.items[action.payload];
    },

    updateQuantity(state, action: PayloadAction<UpdateQuantityPayload>) {
      const { productId, quantity } = action.payload;
      const existing = state.items[productId];
      if (!existing) {
        return;
      }

      if (quantity <= 0) {
        delete state.items[productId];
        return;
      }

      existing.quantity = Math.min(quantity, existing.product.stockQuantity);
    },

    clearCart(state) {
      state.items = {};
    },
  },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart } =
  cartSlice.actions;

export const cartReducer = cartSlice.reducer;

const selectCartMap = (state: { cart: CartState }) => state.cart.items;

export const selectCartItems = createSelector([selectCartMap], items =>
  Object.values(items),
);

export const selectCartItemCount = createSelector([selectCartItems], items =>
  items.reduce((sum, item) => sum + item.quantity, 0),
);

export const selectCartSubtotal = createSelector([selectCartItems], items =>
  Number(
    items
      .reduce((sum, item) => sum + item.product.price * item.quantity, 0)
      .toFixed(2),
  ),
);

export const selectCartSavings = createSelector([selectCartItems], items =>
  Number(
    items
      .reduce((sum, item) => {
        const original = item.product.originalPrice ?? item.product.price;
        return sum + Math.max(0, original - item.product.price) * item.quantity;
      }, 0)
      .toFixed(2),
  ),
);

export const selectDeliveryFee = createSelector(
  [selectCartSubtotal, selectCartItemCount],
  (subtotal, count) => {
    if (count === 0 || subtotal >= FREE_DELIVERY_THRESHOLD) {
      return 0;
    }
    return STANDARD_DELIVERY_FEE;
  },
);

export const selectCartTotal = createSelector(
  [selectCartSubtotal, selectDeliveryFee],
  (subtotal, deliveryFee) => Number((subtotal + deliveryFee).toFixed(2)),
);

export const selectProductQuantityInCart = (
  state: { cart: CartState },
  productId: string,
): number => state.cart.items[productId]?.quantity ?? 0;
