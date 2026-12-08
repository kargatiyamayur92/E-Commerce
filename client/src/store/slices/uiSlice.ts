import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export type SidebarFormMode = 'none' | 'filter' | 'quick-contact' | 'quick-address';

interface UiState {
  mobileMenuOpen: boolean;
  sidebarFormOpen: boolean;
  sidebarFormMode: SidebarFormMode;
}

const initialState: UiState = {
  mobileMenuOpen: false,
  sidebarFormOpen: false,
  sidebarFormMode: 'none',
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleMobileMenu(state) {
      state.mobileMenuOpen = !state.mobileMenuOpen;
    },
    closeMobileMenu(state) {
      state.mobileMenuOpen = false;
    },
    openSidebarForm(state, action: PayloadAction<SidebarFormMode>) {
      state.sidebarFormMode = action.payload;
      state.sidebarFormOpen = true;
    },
    closeSidebarForm(state) {
      state.sidebarFormOpen = false;
      state.sidebarFormMode = 'none';
    },
  },
});

export const {
  toggleMobileMenu,
  closeMobileMenu,
  openSidebarForm,
  closeSidebarForm,
} = uiSlice.actions;
export default uiSlice.reducer;
