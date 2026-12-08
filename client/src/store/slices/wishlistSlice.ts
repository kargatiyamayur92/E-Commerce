import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { wishlistApi } from '../../api/wishlist.api';
import type { WishlistItem } from '../../types';
import { extractErrorMessage } from '../../utils/formatters';

interface WishlistState {
  items: WishlistItem[];
  loading: boolean;
}

const initialState: WishlistState = {
  items: [],
  loading: false,
};

export const fetchWishlist = createAsyncThunk(
  'wishlist/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const res = await wishlistApi.getWishlist();
      const lists = res.data.data || [];
      return lists.flatMap((w) => w.items || []);
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Wishlist is empty'));
    }
  }
);

export const addWishlistItem = createAsyncThunk(
  'wishlist/add',
  async (productId: number, { dispatch, rejectWithValue }) => {
    try {
      await wishlistApi.addItem(productId);
      await dispatch(fetchWishlist());
      return true;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Could not add to wishlist'));
    }
  }
);

export const removeWishlistItem = createAsyncThunk(
  'wishlist/remove',
  async (productId: number, { dispatch, rejectWithValue }) => {
    try {
      await wishlistApi.removeItem(productId);
      await dispatch(fetchWishlist());
      return true;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Could not remove item'));
    }
  }
);

export const clearUserWishlist = createAsyncThunk(
  'wishlist/clear',
  async (_, { rejectWithValue }) => {
    try {
      await wishlistApi.clearWishlist();
      return true;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Could not clear wishlist'));
    }
  }
);

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    resetWishlistState(state) {
      state.items = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchWishlist.rejected, (state) => {
        state.loading = false;
        state.items = [];
      })
      .addCase(clearUserWishlist.fulfilled, (state) => {
        state.items = [];
      });
  },
});

export const { resetWishlistState } = wishlistSlice.actions;
export default wishlistSlice.reducer;
