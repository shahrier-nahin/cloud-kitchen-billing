import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { BillingState, CorporateBill, EventBill, CorporateLineItem, EventPackage } from '@/types';
import { numberToWords, generateBillId, generateId } from '@/lib/utils';

// Load initial state from localStorage
const loadInitialState = (): BillingState => {
  try {
    const saved = localStorage.getItem('billingState');
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (error) {
    console.error('Failed to load billing state from localStorage:', error);
  }
  
  return {
    corporateBills: [],
    eventBills: [],
    currentBillingType: 'Corporate',
  };
};

const initialState: BillingState = loadInitialState();

const billingSlice = createSlice({
  name: 'billing',
  initialState,
  reducers: {
    // Set current billing type
    setCurrentBillingType: (state, action: PayloadAction<'Corporate' | 'Event'>) => {
      state.currentBillingType = action.payload;
      saveBillingState(state);
    },

    // Corporate Bill Actions
    addCorporateBill: (state, action: PayloadAction<Omit<CorporateBill, 'id' | 'totalAmount' | 'amountInWords'>>) => {
      const totalAmount = action.payload.lineItems.reduce((sum, item) => sum + item.lineTotal, 0);
      const bill: CorporateBill = {
        ...action.payload,
        id: generateBillId('Corporate'),
        totalAmount,
        amountInWords: numberToWords(totalAmount),
      };
      state.corporateBills.push(bill);
      saveBillingState(state);
    },

    updateCorporateBill: (state, action: PayloadAction<CorporateBill>) => {
      const index = state.corporateBills.findIndex(b => b.id === action.payload.id);
      if (index !== -1) {
        const totalAmount = action.payload.lineItems.reduce((sum, item) => sum + item.lineTotal, 0);
        state.corporateBills[index] = {
          ...action.payload,
          totalAmount,
          amountInWords: numberToWords(totalAmount),
        };
        saveBillingState(state);
      }
    },

    deleteCorporateBill: (state, action: PayloadAction<string>) => {
      state.corporateBills = state.corporateBills.filter(b => b.id !== action.payload);
      saveBillingState(state);
    },

    // Event Bill Actions
    addEventBill: (state, action: PayloadAction<Omit<EventBill, 'id' | 'totalAmount' | 'amountInWords'>>) => {
      const totalAmount = action.payload.packages.reduce((sum, pkg) => sum + pkg.lineTotal, 0);
      const bill: EventBill = {
        ...action.payload,
        id: generateBillId('Event'),
        totalAmount,
        amountInWords: numberToWords(totalAmount),
      };
      state.eventBills.push(bill);
      saveBillingState(state);
    },

    updateEventBill: (state, action: PayloadAction<EventBill>) => {
      const index = state.eventBills.findIndex(b => b.id === action.payload.id);
      if (index !== -1) {
        const totalAmount = action.payload.packages.reduce((sum, pkg) => sum + pkg.lineTotal, 0);
        state.eventBills[index] = {
          ...action.payload,
          totalAmount,
          amountInWords: numberToWords(totalAmount),
        };
        saveBillingState(state);
      }
    },

    deleteEventBill: (state, action: PayloadAction<string>) => {
      state.eventBills = state.eventBills.filter(b => b.id !== action.payload);
      saveBillingState(state);
    },

    // Load initial data (for seeding)
    loadInitialData: (state, action: PayloadAction<{ corporate: CorporateBill[]; event: EventBill[] }>) => {
      state.corporateBills = action.payload.corporate;
      state.eventBills = action.payload.event;
      saveBillingState(state);
    },
  },
});

// Helper function to save state to localStorage
function saveBillingState(state: BillingState) {
  try {
    localStorage.setItem('billingState', JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save billing state to localStorage:', error);
  }
}

export const {
  setCurrentBillingType,
  addCorporateBill,
  updateCorporateBill,
  deleteCorporateBill,
  addEventBill,
  updateEventBill,
  deleteEventBill,
  loadInitialData,
} = billingSlice.actions;

export default billingSlice.reducer;
