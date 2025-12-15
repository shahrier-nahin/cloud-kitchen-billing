import { createSlice } from '@reduxjs/toolkit';
import type { PackagesState, PackageType } from '@/types';

const initialState: PackagesState = {
  packageTypes: [
    { id: 'economy', name: 'Economy', defaultUnitPrice: 150 },
    { id: 'standard', name: 'Standard', defaultUnitPrice: 250 },
    { id: 'premium', name: 'Premium', defaultUnitPrice: 400 },
  ],
};

const packagesSlice = createSlice({
  name: 'packages',
  initialState,
  reducers: {
    // Reducers for future package management if needed
  },
});

export default packagesSlice.reducer;
