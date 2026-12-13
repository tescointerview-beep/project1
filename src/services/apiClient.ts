import axios, {
  AxiosError,
  AxiosHeaders,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';
import { ApiResponse, Product, ProductQueryParams, ProductSortOption } from '../types';
import { CATEGORIES, PRODUCTS } from './mockData';

const isTestEnv =
  (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process?.env
    ?.NODE_ENV === 'test';
const MOCK_LATENCY_MS = isTestEnv ? 0 : 120;

function delay(ms: number): Promise<void> {
  if (ms <= 0) {
    return Promise.resolve();
  }
  return new Promise(resolve => {
    setTimeout(resolve, ms);
  });
}

function sortProducts(items: Product[], sortBy: ProductSortOption = 'featured'): Product[] {
  const sorted = [...items];
  switch (sortBy) {
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price);
    case 'rating':
      return sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    case 'name':
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case 'featured':
    default:
      return sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  }
}

function filterProducts(params?: ProductQueryParams): Product[] {
  let result = [...PRODUCTS];

  if (params?.categoryId) {
    result = result.filter(product => product.categoryId === params.categoryId);
  }

  if (params?.featuredOnly) {
    result = result.filter(product => product.isFeatured);
  }

  if (params?.search && params.search.trim().length > 0) {
    const query = params.search.trim().toLowerCase();
    result = result.filter(
      product =>
        product.name.toLowerCase().includes(query) ||
        product.brand.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.tags.some(tag => tag.toLowerCase().includes(query)),
    );
  }

  return sortProducts(result, params?.sortBy);
}

function createSuccessResponse<T>(
  config: InternalAxiosRequestConfig,
  payload: T,
  total: number,
): AxiosResponse<ApiResponse<T>> {
  return {
    data: {
      data: payload,
      total,
      timestamp: new Date().toISOString(),
    },
    status: 200,
    statusText: 'OK',
    headers: new AxiosHeaders({ 'content-type': 'application/json' }),
    config,
  };
}

function createNotFoundError(
  config: InternalAxiosRequestConfig,
  message: string,
): AxiosError {
  return new AxiosError(
    message,
    'ERR_BAD_REQUEST',
    config,
    undefined,
    {
      data: { message },
      status: 404,
      statusText: 'Not Found',
      headers: new AxiosHeaders({ 'content-type': 'application/json' }),
      config,
    },
  );
}

async function mockAdapter(config: InternalAxiosRequestConfig): Promise<AxiosResponse> {
  await delay(MOCK_LATENCY_MS);

  const url = config.url ?? '';

  if (url === '/categories') {
    return createSuccessResponse(config, CATEGORIES, CATEGORIES.length);
  }

  if (url === '/products') {
    const filtered = filterProducts(config.params as ProductQueryParams | undefined);
    return createSuccessResponse(config, filtered, filtered.length);
  }

  if (url.startsWith('/products/')) {
    const productId = url.replace('/products/', '').trim();
    const product = PRODUCTS.find(item => item.id === productId);
    if (!product) {
      throw createNotFoundError(config, `Product "${productId}" not found.`);
    }
    return createSuccessResponse(config, product, 1);
  }

  throw createNotFoundError(config, `Endpoint "${url}" not found.`);
}

export const apiClient = axios.create({
  baseURL: 'https://api.freshbasket.local/v1',
  timeout: 5000,
  adapter: mockAdapter,
});
