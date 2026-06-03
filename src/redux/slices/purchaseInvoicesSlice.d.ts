import { PayloadAction } from '@reduxjs/toolkit';

interface PurchaseInvoice {
  id: string;
  // Add other invoice properties as needed
  [key: string]: any;
}

interface PurchaseInvoicesState {
  data: PurchaseInvoice[];
  currentInvoice: PurchaseInvoice | null;
  loading: boolean;
  error: string | null;
}

declare const purchaseInvoicesSlice: {
  reducer: (state: PurchaseInvoicesState | undefined, action: PayloadAction<any>) => PurchaseInvoicesState;
  actions: {
    // Add any actions here if needed
  };
  getInitialState: () => PurchaseInvoicesState;
};

export default purchaseInvoicesSlice;

export declare const fetchPurchaseInvoices: any; // Temporarily typed as any to avoid circular dependencies
export declare const fetchPurchaseInvoiceById: any; // Temporarily typed as any to avoid circular dependencies
