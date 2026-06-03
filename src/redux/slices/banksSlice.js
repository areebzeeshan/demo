import { db } from '../../config/firebase';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';

// Async thunk for fetching banks
export const fetchBanks = createAsyncThunk(
  'banks/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const q = query(collection(db, 'bank'), orderBy('bankName'));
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

const banksSlice = createSlice({
  name: 'banks',
  initialState: {
    data: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBanks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBanks.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchBanks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default banksSlice.reducer;
