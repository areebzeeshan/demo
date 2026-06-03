import { db } from "../../config/firebase";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { collection, query, orderBy, getDocs, where } from "firebase/firestore";

// Async thunk for fetching banks
const formatChallanNo = (challanNo) => {
  return challanNo ? challanNo.replace(/^INV-/, "").padStart(5, "0") : "00000";
};

export const fetchSales = createAsyncThunk(
  "sales/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const q = query(collection(db, "sales"), orderBy("challanNo", "asc"));
      const querySnapshot = await getDocs(q);
      
      // Add formattedChallanNo and sort by it
      const salesData = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        formattedChallanNo: formatChallanNo(doc.data().challanNo)
      }));
      
      // Sort by formattedChallanNo
      return salesData.sort((a, b) => 
        a.formattedChallanNo.localeCompare(b.formattedChallanNo)
      );
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const salesSlice = createSlice({
  name: "sales",
  initialState: {
    data: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSales.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSales.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchSales.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default salesSlice.reducer;
