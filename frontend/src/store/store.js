import { configureStore, createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({ name: 'ui', initialState: { menuOpen: false }, reducers: { setMenuOpen: (state, action) => { state.menuOpen = action.payload; } } });
export const { setMenuOpen } = uiSlice.actions;
export const store = configureStore({ reducer: { ui: uiSlice.reducer } });
