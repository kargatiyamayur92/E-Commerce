import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { productApi } from '../../api/product.api';
import { categoryApi } from '../../api/category.api';
import type { Category, Product } from '../../types';
import { extractErrorMessage } from '../../utils/formatters';

interface ProductState {
  items: Product[];
  selectedProduct: Product | null;
  categories: Category[];
  loading: boolean;
  error: string | null;
  searchQuery: string;
  selectedCategoryId: number | null;
  sortBy: 'featured' | 'price-asc' | 'price-desc' | 'name';
}

const initialState: ProductState = {
  items: [],
  selectedProduct: null,
  categories: [],
  loading: false,
  error: null,
  searchQuery: '',
  selectedCategoryId: null,
  sortBy: 'featured',
};

export const fetchProducts = createAsyncThunk(
  'products/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const res = await productApi.getAll();
      return res.data.data || [];
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to load products'));
    }
  }
);

export const fetchProductById = createAsyncThunk(
  'products/fetchById',
  async (id: number, { rejectWithValue }) => {
    try {
      const res = await productApi.getById(id);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to load product'));
    }
  }
);

export const fetchCategories = createAsyncThunk(
  'products/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const res = await categoryApi.getAll();
      return res.data.data || [];
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to load categories'));
    }
  }
);

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
    setSelectedCategoryId(state, action: PayloadAction<number | null>) {
      state.selectedCategoryId = action.payload;
    },
    setSortBy(
      state,
      action: PayloadAction<'featured' | 'price-asc' | 'price-desc' | 'name'>
    ) {
      state.sortBy = action.payload;
    },
    resetFilters(state) {
      state.searchQuery = '';
      state.selectedCategoryId = null;
      state.sortBy = 'featured';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.items = [];
        state.error = String(action.payload || 'Failed to load products');
      })
      .addCase(fetchProductById.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedProduct = action.payload;
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.loading = false;
        state.selectedProduct = null;
        state.error = String(action.payload || 'Product not found');
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload;
      });
  },
});

export const {
  setSearchQuery,
  setSelectedCategoryId,
  setSortBy,
  resetFilters,
} = productSlice.actions;
export default productSlice.reducer;
