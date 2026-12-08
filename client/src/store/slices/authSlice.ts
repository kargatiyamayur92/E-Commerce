
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

import { authApi } from '../../api/auth.api';
import type { LoginPayload, RegisterPayload } from '../../api/auth.api';

import { userApi } from '../../api/user.api';
import type { User } from '../../types';

import { extractErrorMessage } from '../../utils/formatters';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  initialized: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  initialized: false,
  error: null,
};

// Fetch current user
export const fetchCurrentUser = createAsyncThunk(
  'auth/fetchCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const res = await userApi.getProfile();
      return res.data.data;
    } catch {
      try {
        const meRes = await authApi.getMe();
        return meRes.data.data;
      } catch (err) {
        return rejectWithValue(
          extractErrorMessage(err, 'Not authenticated')
        );
      }
    }
  }
);

// Login
export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (payload: LoginPayload, { dispatch, rejectWithValue }) => {
    try {
      await authApi.login(payload);
      return await dispatch(fetchCurrentUser()).unwrap();
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(err, 'Login failed')
      );
    }
  }
);

// Register
export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async (payload: RegisterPayload, { rejectWithValue }) => {
    try {
      const res = await authApi.register(payload);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(err, 'Registration failed')
      );
    }
  }
);

// Logout
export const logoutUser = createAsyncThunk(
  'auth/logoutUser',
  async (_, { rejectWithValue }) => {
    try {
      await authApi.logout();
      return true;
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(err, 'Logout failed')
      );
    }
  }
);

// Update profile
export const updateUserProfile = createAsyncThunk(
  'auth/updateUserProfile',
  async (name: string, { rejectWithValue }) => {
    try {
      const res = await userApi.updateProfile(name);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(err, 'Failed to update profile')
      );
    }
  }
);

// Upload profile image
export const uploadUserAvatar = createAsyncThunk(
  'auth/uploadUserAvatar',
  async (file: File, { rejectWithValue }) => {
    try {
      const res = await userApi.uploadProfileImage(file);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(err, 'Failed to upload profile image')
      );
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,

  reducers: {
    // Update avatar URL in Redux
    setUserAvatar(state, action: PayloadAction<string | null>) {
      if (state.user) {
        state.user.image = action.payload;
      }
    },

    clearAuthError(state) {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder
      // Fetch current user
      .addCase(fetchCurrentUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.initialized = true;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.loading = false;
        state.initialized = true;
        state.user = null;
        state.isAuthenticated = false;
      })

      // Login
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = String(action.payload || 'Login failed');
      })

      // Register
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = String(action.payload || 'Registration failed');
      })

      // Logout
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
      })

      // Update profile
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        if (state.user) {
          state.user = {
            ...state.user,
            ...action.payload,
          };
        }
      })

      // Upload avatar
      .addCase(uploadUserAvatar.fulfilled, (state, action) => {
        if (state.user) {
          state.user = {
            ...state.user,
            ...action.payload,
          };
        }
      })
      .addCase(uploadUserAvatar.rejected, (state, action) => {
        state.error = String(
          action.payload || 'Failed to upload profile image'
        );
      });
  },
});

export const { setUserAvatar, clearAuthError } = authSlice.actions;

export default authSlice.reducer;
