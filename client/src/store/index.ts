import { configureStore } from '@reduxjs/toolkit';
import billingReducer from './slices/billingSlice';
import packagesReducer from './slices/packagesSlice';

export const store = configureStore({
  reducer: {
    billing: billingReducer,
    packages: packagesReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
