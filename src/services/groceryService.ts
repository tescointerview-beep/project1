import { ApiResponse, Category, Product, ProductQueryParams } from '../types';
import { apiClient } from './apiClient';

export const groceryService = {
  async getCategories(): Promise<Category[]> {
    const response = await apiClient.get<ApiResponse<Category[]>>('/categories');
    return response.data.data;
  },

  async getProducts(params?: ProductQueryParams): Promise<Product[]> {
    const response = await apiClient.get<ApiResponse<Product[]>>('/products', {
      params,
    });
    return response.data.data;
  },

  async getFeaturedProducts(): Promise<Product[]> {
    const response = await apiClient.get<ApiResponse<Product[]>>('/products', {
      params: { featuredOnly: true, sortBy: 'featured' },
    });
    return response.data.data;
  },

  async getProductById(productId: string): Promise<Product> {
    const response = await apiClient.get<ApiResponse<Product>>(`/products/${productId}`);
    return response.data.data;
  },
};
