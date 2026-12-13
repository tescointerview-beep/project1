import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { fireEvent, render } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { ProductListingScreen } from '../src/screens';
import { CATEGORIES, PRODUCTS } from '../src/services';
import { createTestStore, selectCartItemCount } from '../src/store';

const Stack = createNativeStackNavigator();

async function renderListingScreen() {
  const store = createTestStore({
    catalog: {
      categories: CATEGORIES,
      products: PRODUCTS,
      status: 'succeeded',
      error: null,
    },
  });

  const utils = await render(
    <Provider store={store}>
      <NavigationContainer>
        <Stack.Navigator>
          <Stack.Screen
            name="ProductListing"
            component={ProductListingScreen}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </Provider>,
  );

  return { store, ...utils };
}

describe('ProductListingScreen', () => {
  it('filters products by search query and category chip and adds to cart', async () => {
    const { store, getByTestId } = await renderListingScreen();

    expect(getByTestId('listing-result-count')).toHaveTextContent('50 products');

    await fireEvent.press(getByTestId('filter-category-bakery'));
    expect(getByTestId('listing-result-count')).toHaveTextContent('6 products');

    await fireEvent.changeText(
      getByTestId('listing-search-input'),
      'Sourdough',
    );
    expect(getByTestId('listing-result-count')).toHaveTextContent('1 product');

    await fireEvent.press(getByTestId('add-to-cart-p14'));
    expect(selectCartItemCount(store.getState())).toBe(1);
  });
});
