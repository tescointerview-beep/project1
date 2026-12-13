import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { fireEvent, render } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { CartScreen } from '../src/screens';
import { PRODUCTS } from '../src/services';
import { addToCart, createTestStore } from '../src/store';

async function renderCartScreen(store = createTestStore()) {
  const result = await render(
    <Provider store={store}>
      <NavigationContainer>
        <CartScreen />
      </NavigationContainer>
    </Provider>,
  );

  return {
    store,
    ...result,
  };
}

describe('CartScreen', () => {
  it('renders empty state when cart has no items', async () => {
    const { getByText } = await renderCartScreen();
    expect(getByText('Your FreshBasket cart is empty')).toBeTruthy();
    expect(getByText('Start Shopping')).toBeTruthy();
  });

  it('updates item quantities, removes items, and displays totals', async () => {
    const store = createTestStore();
    const apple = PRODUCTS[0];
    const banana = PRODUCTS[4];

    store.dispatch(addToCart({ product: apple, quantity: 1 }));
    store.dispatch(addToCart({ product: banana, quantity: 2 }));

    const { getByTestId, queryByTestId } = await renderCartScreen(store);

    expect(getByTestId('cart-item-count-text')).toHaveTextContent('3 items');
    expect(getByTestId('cart-subtotal')).toHaveTextContent('$8.97');
    expect(getByTestId('cart-delivery-fee')).toHaveTextContent('$4.99');
    expect(getByTestId('cart-total')).toHaveTextContent('$13.96');

    await fireEvent.press(getByTestId(`cart-stepper-${apple.id}-increment`));
    expect(getByTestId('cart-item-count-text')).toHaveTextContent('4 items');
    expect(getByTestId('cart-subtotal')).toHaveTextContent('$13.96');

    await fireEvent.press(getByTestId(`remove-cart-item-${banana.id}`));
    expect(queryByTestId(`cart-item-${banana.id}`)).toBeNull();
    expect(getByTestId('cart-item-count-text')).toHaveTextContent('2 items');
  });
});
