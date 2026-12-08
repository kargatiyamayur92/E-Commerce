import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { orderApi } from '../../api/order.api';
import type { Order } from '../../types';
import { extractErrorMessage } from '../../utils/formatters';

interface OrderState {
  myOrders: Order[];
  selectedOrder: Order | null;
  loading: boolean;
  error: string | null;
}

const initialState: OrderState = {
  myOrders: [],
  selectedOrder: null,
  loading: false,
  error: null,
};

export const fetchMyOrders = createAsyncThunk(
  'orders/fetchMyOrders',
  async (_, { rejectWithValue }) => {
    try {
      const res = await orderApi.getMyOrders();
      return res.data.data || [];
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'No orders found'));
    }
  }
);

export const fetchOrderById = createAsyncThunk(
  'orders/fetchById',
  async (id: number, { rejectWithValue }) => {
    try {
      const res = await orderApi.getOrderById(id);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Order not found'));
    }
  }
);

export const cancelUserOrder = createAsyncThunk(
  'orders/cancel',
  async (id: number, { dispatch, rejectWithValue }) => {
    try {
      await orderApi.cancelOrder(id);
      await dispatch(fetchMyOrders());
      return id;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Could not cancel order'));
    }
  }
);

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearOrdersState(state) {
      state.myOrders = [];
      state.selectedOrder = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyOrders.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.myOrders = action.payload;
        state.error = null;
      })
      .addCase(fetchMyOrders.rejected, (state, action) => {
        state.loading = false;
        state.myOrders = [];
        state.error = String(action.payload || '');
      })
      .addCase(fetchOrderById.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedOrder = action.payload;
      })
      .addCase(fetchOrderById.rejected, (state) => {
        state.loading = false;
        state.selectedOrder = null;
      });
  },
});

export const { clearOrdersState } = orderSlice.actions;
export default orderSlice.reducer;
