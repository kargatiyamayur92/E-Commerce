import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { cartApi } from '../../api/cart.api';
import type { CartItem } from '../../types';
import { extractErrorMessage } from '../../utils/formatters';

interface CartState {
  items: CartItem[];
  loading: boolean;
  error: string | null;
}

const initialState: CartState = {
  items: [],
  loading: false,
  error: null,
};

export const fetchCart = createAsyncThunk(
  'cart/fetchCart',
  async (_, { rejectWithValue }) => {
    try {
      const res = await cartApi.getCart();
      const carts = res.data.data || [];
      return carts.flatMap((c) => c.items || []);
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Cart is empty'));
    }
  }
);

export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async (
    { variantId, quantity }: { variantId: number; quantity: number },
    { dispatch, rejectWithValue }
  ) => {
    try {
      await cartApi.addItem(variantId, quantity);
      await dispatch(fetchCart());
      return true;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Could not add to cart'));
    }
  }
);

export const updateCartItemQuantity = createAsyncThunk(
  'cart/updateQuantity',
  async (
    { cartIteamId, quantity }: { cartIteamId: number; quantity: number },
    { dispatch, rejectWithValue }
  ) => {
    try {
      await cartApi.updateItem(cartIteamId, quantity);
      await dispatch(fetchCart());
      return true;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Could not update quantity'));
    }
  }
);

export const removeFromCart = createAsyncThunk(
  'cart/removeItem',
  async (variantId: number, { dispatch, rejectWithValue }) => {
    try {
      await cartApi.removeItem(variantId);
      await dispatch(fetchCart());
      return true;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Could not remove item'));
    }
  }
);

export const clearUserCart = createAsyncThunk(
  'cart/clearCart',
  async (_, { rejectWithValue }) => {
    try {
      await cartApi.clearCart();
      return true;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Could not clear cart'));
    }
  }
);

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    resetCartState(state) {
      state.items = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
        state.error = null;
      })
      .addCase(fetchCart.rejected, (state) => {
        state.loading = false;
        state.items = [];
      })
      .addCase(clearUserCart.fulfilled, (state) => {
        state.items = [];
      });
  },
});

export const { resetCartState } = cartSlice.actions;
export default cartSlice.reducer;
