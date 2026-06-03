import { db } from "../../config/firebase";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { collection, query, orderBy, getDocs, where } from "firebase/firestore";

// Async thunk for fetching banks
export const fetchSaleInvoices = createAsyncThunk(
  "saleInvoices/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const q = query(
        collection(db, "invoices"),
        orderBy("invoiceNo", "asc"),
        where("type", "==", "sale")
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

const saleInvoicesSlice = createSlice({
  name: "saleInvoices",
  initialState: {
    data: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSaleInvoices.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSaleInvoices.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchSaleInvoices.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default saleInvoicesSlice.reducer;
