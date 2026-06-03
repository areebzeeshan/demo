import { db } from '../../config/firebase';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';

// Async thunk for fetching banks
export const fetchBankVouchers = createAsyncThunk(
  'bankVouchers/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const q = query(collection(db, 'bankVoucher'), orderBy('date', 'desc'));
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

const bankVouchersSlice = createSlice({
  name: 'bankVouchers',
  initialState: {
    data: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBankVouchers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBankVouchers.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchBankVouchers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default bankVouchersSlice.reducer;
