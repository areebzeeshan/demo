import { db } from '../../config/firebase';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';

// Async thunk for fetching trade partners
export const fetchTradePartners = createAsyncThunk(
  'tradePartners/fetchAll',
  async (_, { rejectWithValue }) => {
    console.log('Fetching trade partners from Firestore...');
    try {
      const q = query(collection(db, 'tradePartners'), orderBy('name'));
      const querySnapshot = await getDocs(q);
      const partners = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      console.log('Fetched trade partners:', partners);
      return partners;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const tradePartnersSlice = createSlice({
  name: 'tradePartners',
  initialState: {
    data: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTradePartners.pending, (state) => {
        console.log('fetchTradePartners.pending');
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTradePartners.fulfilled, (state, action) => {
        console.log('fetchTradePartners.fulfilled', { payload: action.payload });
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchTradePartners.rejected, (state, action) => {
        console.error('fetchTradePartners.rejected', action.payload);
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default tradePartnersSlice.reducer;
