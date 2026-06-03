import { db } from "../../config/firebase";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { collection, query, orderBy, getDocs, where } from "firebase/firestore";

// Async thunk for fetching banks
export const fetchPurchaseInvoices = createAsyncThunk(
  "purchaseInvoices/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const q = query(
        collection(db, "invoices"),
        orderBy("invoiceNo", "asc"),
        where("type", "==", "purchase")
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const purchaseInvoicesSlice = createSlice({
  name: "purchaseInvoices",
  initialState: {
    data: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPurchaseInvoices.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPurchaseInvoices.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchPurchaseInvoices.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default purchaseInvoicesSlice.reducer;
