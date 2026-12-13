import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import App from '../App';

describe('FreshBasket App', () => {
  it('renders Home screen and loads grocery catalog', async () => {
    const { getByText } = await render(<App />);

    await waitFor(() => {
      expect(getByText('FreshBasket')).toBeTruthy();
      expect(getByText('Shop by Category')).toBeTruthy();
    });
  });
});
