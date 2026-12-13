import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import { groceryService } from '../services';
import { Category, CategoryId, Product } from '../types';

export type LoadingStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface CatalogState {
  categories: Category[];
  products: Product[];
  status: LoadingStatus;
  error: string | null;
}

const initialState: CatalogState = {
  categories: [],
  products: [],
  status: 'idle',
  error: null,
};

export const loadCatalog = createAsyncThunk(
  'catalog/loadCatalog',
  async (_, { rejectWithValue }) => {
    try {
      const [categories, products] = await Promise.all([
        groceryService.getCategories(),
        groceryService.getProducts(),
      ]);
      return { categories, products };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to load grocery catalog.';
      return rejectWithValue(message);
    }
  },
);

const catalogSlice = createSlice({
  name: 'catalog',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(loadCatalog.pending, state => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loadCatalog.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.categories = action.payload.categories;
        state.products = action.payload.products;
      })
      .addCase(loadCatalog.rejected, (state, action) => {
        state.status = 'failed';
        state.error =
          (action.payload as string | undefined) ?? 'Unable to load products.';
      });
  },
});

export const catalogReducer = catalogSlice.reducer;

export const selectCategories = (state: { catalog: CatalogState }) =>
  state.catalog.categories;

export const selectAllProducts = (state: { catalog: CatalogState }) =>
  state.catalog.products;

export const selectCatalogStatus = (state: { catalog: CatalogState }) =>
  state.catalog.status;

export const selectCatalogError = (state: { catalog: CatalogState }) =>
  state.catalog.error;

export const selectFeaturedProducts = createSelector(
  [selectAllProducts],
  products => products.filter(product => product.isFeatured),
);

export const selectDealsProducts = createSelector(
  [selectAllProducts],
  products =>
    products.filter(
      product =>
        product.originalPrice !== undefined &&
        product.originalPrice > product.price,
    ),
);

export const selectProductById = (
  state: { catalog: CatalogState },
  productId: string,
): Product | undefined =>
  state.catalog.products.find(product => product.id === productId);

export const selectCategoryById = (
  state: { catalog: CatalogState },
  categoryId?: CategoryId,
): Category | undefined =>
  categoryId
    ? state.catalog.categories.find(category => category.id === categoryId)
    : undefined;
