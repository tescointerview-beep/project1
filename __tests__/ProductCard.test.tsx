import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { ProductCard } from '../src/components';
import { PRODUCTS } from '../src/services';

describe('ProductCard', () => {
  const sampleProduct = PRODUCTS[0];

  it('renders product details and handles add to cart', async () => {
    const onPress = jest.fn();
    const onAddToCart = jest.fn();
    const onUpdateQuantity = jest.fn();

    const { getByText, getByTestId } = await render(
      <ProductCard
        product={sampleProduct}
        quantityInCart={0}
        onPress={onPress}
        onAddToCart={onAddToCart}
        onUpdateQuantity={onUpdateQuantity}
      />,
    );

    expect(getByText(sampleProduct.name)).toBeTruthy();
    expect(getByText(`$${sampleProduct.price.toFixed(2)}`)).toBeTruthy();

    await fireEvent.press(getByTestId(`add-to-cart-${sampleProduct.id}`));
    expect(onAddToCart).toHaveBeenCalledWith(sampleProduct);

    await fireEvent.press(getByTestId(`product-card-${sampleProduct.id}`));
    expect(onPress).toHaveBeenCalledWith(sampleProduct);
  });

  it('renders quantity stepper when item is already in cart', async () => {
    const onUpdateQuantity = jest.fn();

    const { getByTestId } = await render(
      <ProductCard
        product={sampleProduct}
        quantityInCart={2}
        onPress={jest.fn()}
        onAddToCart={jest.fn()}
        onUpdateQuantity={onUpdateQuantity}
      />,
    );

    expect(
      getByTestId(`product-stepper-${sampleProduct.id}-value`),
    ).toHaveTextContent('2');

    await fireEvent.press(
      getByTestId(`product-stepper-${sampleProduct.id}-increment`),
    );
    expect(onUpdateQuantity).toHaveBeenCalledWith(sampleProduct.id, 3);

    await fireEvent.press(
      getByTestId(`product-stepper-${sampleProduct.id}-decrement`),
    );
    expect(onUpdateQuantity).toHaveBeenCalledWith(sampleProduct.id, 1);
  });
});
