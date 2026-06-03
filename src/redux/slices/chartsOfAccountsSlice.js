import { db } from '../../config/firebase';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';

// Async thunk for fetching charts of accounts
export const fetchChartsOfAccounts = createAsyncThunk(
  'chartsOfAccounts/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const q = query(collection(db, 'chartOfAccounts'), orderBy('accountCode'));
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

const chartsOfAccountsSlice = createSlice({
  name: 'chartsOfAccounts',
  initialState: {
    data: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchChartsOfAccounts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchChartsOfAccounts.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchChartsOfAccounts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default chartsOfAccountsSlice.reducer;
