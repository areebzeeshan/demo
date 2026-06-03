import { PayloadAction } from '@reduxjs/toolkit';

interface Purchase {
  id: string;
  productId: string;
  challanNo: string;
  quantity: number;
  amount: number;
  // Add other purchase properties as needed
  [key: string]: any;
}

interface PurchasesState {
  data: Purchase[];
  currentPurchases: Purchase[];
  loading: boolean;
  error: string | null;
}

declare const purchasesSlice: {
  reducer: (state: PurchasesState | undefined, action: PayloadAction<any>) => PurchasesState;
  actions: {
    // Add any actions here if needed
  };
  getInitialState: () => PurchasesState;
};

export default purchasesSlice;

export declare const fetchPurchases: any;
export declare const fetchPurchasesByProductId: any;
export declare const fetchPurchasesByChallanNo: any;
export declare const updatePurchase: any;
export declare const createPurchase: any;
