import { configureStore } from '@reduxjs/toolkit';
import tradePartnersReducer from './slices/tradePartnersSlice';
import productsReducer from './slices/productsSlice';
import chartsOfAccountsReducer from './slices/chartsOfAccountsSlice';
import banksReducer from './slices/banksSlice';
import expensesReducer from './slices/expensesSlice';
import saleInvoicesReducer from './slices/saleInvoicesSlice';
import salesReducer from './slices/salesSlice';
import listsReducer from './slices/listsSlices';
import purchaseInvoicesReducer from './slices/purchaseInvoicesSlice';
import purchasesReducer from './slices/purchasesSlice';
import bankVouchersReducer from './slices/bankVouchersSlice';

export const store = configureStore({
  reducer: {
    tradePartners: tradePartnersReducer,
    products: productsReducer,
    chartsOfAccounts: chartsOfAccountsReducer,
    banks: banksReducer,
    expenses: expensesReducer,
    saleInvoices: saleInvoicesReducer,
    sales: salesReducer,
    lists: listsReducer,
    purchaseInvoices: purchaseInvoicesReducer,
    purchases: purchasesReducer,
    bankVouchers: bankVouchersReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // Required for Firestore timestamps
    }), 
});

export default store;
