"use client";
import ProtectedRoute from "../../../components/templates/ProtectedRoute";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { ArrowUpDown, Loader2, Calendar } from "lucide-react";
import React, { useEffect, useState } from "react";
import { MdOutlineCollectionsBookmark } from "react-icons/md";
import { toast, Toaster } from "sonner";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { fetchPurchases } from "../../../redux/slices/purchasesSlice";

const PurchaseRegister = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const { data: purchaseRegister, loading, error } = useSelector((state) => state.purchases);
  const [filteredData, setFilteredData] = useState([]);
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "descending",
  });
  const [dateRange, setDateRange] = useState({
    startDate: "",
    endDate: "",
  });

  useEffect(() => {
    fetchInitialData();
  }, [dispatch]);

  // Update filtered data when purchaseRegister changes
  useEffect(() => {
    setFilteredData([...purchaseRegister]);
  }, [purchaseRegister]);

  useEffect(() => {
    filterData();
  }, [dateRange, purchaseRegister]);

  const fetchInitialData = async () => {
    try {
      await dispatch(fetchPurchases()).unwrap();
    } catch (error) {
      toast.error("Error fetching initial data", error);
    }
  };

  const filterData = () => {
    let filtered = [...purchaseRegister];

    if (dateRange.startDate && dateRange.endDate) {
      filtered = filtered.filter((item) => {
        const itemDate = new Date(item.date);
        const start = new Date(dateRange.startDate);
        const end = new Date(dateRange.endDate);
        return itemDate >= start && itemDate <= end;
      });
    }

    setFilteredData(filtered);
  };

  const handleDateRangeChange = (field, value) => {
    setDateRange((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const clearFilters = () => {
    setDateRange({
      startDate: "",
      endDate: "",
    });
    setFilteredData(purchaseRegister);
  };

  const sortData = (key) => {
    let direction = "descending";
    if (sortConfig.key === key && sortConfig.direction === "descending") {
      direction = "ascending";
    }
    setSortConfig({ key, direction });

    const sortedData = [...filteredData].sort((a, b) => {
      if (key === "amount") {
        return direction === "descending"
          ? parseFloat(b[key]) - parseFloat(a[key])
          : parseFloat(a[key]) - parseFloat(b[key]);
      }

      if (a[key] < b[key]) return direction === "descending" ? 1 : -1;
      if (a[key] > b[key]) return direction === "descending" ? -1 : 1;
      return 0;
    });

    setFilteredData(sortedData);
  };

  const handlePrint = (purchaseId) => {
    const printWindow = window.open(`/invoice/purchase/${purchaseId}`, "_blank");

    printWindow.onload = () => {
      const checkDataLoaded = setInterval(() => {
        if (printWindow.document.querySelector(".printable")) {
          clearInterval(checkDataLoaded);
          printWindow.print();
        }
      }, 100);
    };
  };

  const getSortIcon = (key) => {
    if (sortConfig.key === key) {
      return (
        <ArrowUpDown
          className={`ml-2 h-4 w-4 ${
            sortConfig.direction === "ascending" ? "transform rotate-180" : ""
          }`}
        />
      );
    }
    return <ArrowUpDown className="ml-2 h-4 w-4" />;
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Loading...</span>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <Toaster position="top-right" />
      <div className="container mx-auto p-6">
        <h1 className="text-3xl font-bold mb-4">Purchase Register</h1>

        {/* Date Filter Section */}
        <div className="mb-6 p-4 bg-white rounded-lg shadow-md">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Filter by Date Range
          </h2>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <label className="font-medium">Start Date:</label>
              <Input
                type="date"
                value={dateRange.startDate}
                onChange={(e) =>
                  handleDateRangeChange("startDate", e.target.value)
                }
                className="w-40"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="font-medium">End Date:</label>
              <Input
                type="date"
                value={dateRange.endDate}
                onChange={(e) =>
                  handleDateRangeChange("endDate", e.target.value)
                }
                className="w-40"
              />
            </div>
            <Button variant="outline" onClick={clearFilters} className="ml-2">
              Clear Filters
            </Button>
          </div>
        </div>

        <div className="mt-8 bg-white rounded-lg shadow-md p-6">
          <div className="overflow-auto max-h-[calc(100vh-300px)]">
            <div className="min-w-full inline-block align-middle">
              <div className="overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-left w-36">
                        Challan No
                      </TableHead>
                      <TableHead className="text-left w-24">Date</TableHead>
                      <TableHead className="text-left w-36">Supplier</TableHead>
                      <TableHead className="text-left w-40">Product</TableHead>
                      <TableHead className="text-center">Pack Size</TableHead>
                      <TableHead className="text-center">Quantity</TableHead>
                      <TableHead className="text-center">Amount</TableHead>
                      <TableHead className="text-left w-24">Batch No</TableHead>
                      <TableHead className="text-left w-24">
                        Order Date
                      </TableHead>
                      <TableHead className="text-left w-24">Order No</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredData ? (
                      filteredData.map((purchase, index) => (
                        <TableRow key={purchase.id} className="cursor-pointer">
                          <TableCell className="text-left">
                            <span className="text-xs">{purchase.challanNo || "-"}</span>
                          </TableCell>
                          <TableCell className="text-left">
                            <span className="text-xs">{purchase.date || "-"}</span>
                          </TableCell>
                          <TableCell className="text-left">
                            <span className="text-xs">{purchase.supplier || "-"}</span>
                          </TableCell>
                          <TableCell className="text-left">
                            <span className="text-xs">
                              {purchase.productDescription || "-"}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="text-xs">
                              {purchase?.packSize || "-"}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="text-xs">{purchase.quantity || "-"}</span>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="text-xs">{purchase.amount || "-"}</span>
                          </TableCell>
                          <TableCell className="text-left">
                            <span className="text-xs">{purchase.batchNo || "-"}</span>
                          </TableCell>
                          <TableCell className="text-left">
                            <span className="text-xs">
                              {purchase.orderDate || "-"}
                            </span>
                          </TableCell>
                          <TableCell className="text-left">
                            <span className="text-xs">
                              {purchase.orderNo || "-"}
                            </span>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={10} className="text-center">
                          No purchases found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
          <div className="flex justify-end mt-5">
            <p className="text-lg">
              Total Purchases:{" "}
              <span className="font-bold">
                Rs.{" "}
                {filteredData
                  .reduce(
                    (acc, purchase) => acc + (parseFloat(purchase.amount) || 0),
                    0
                  )
                  .toLocaleString()}
              </span>
            </p>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default PurchaseRegister;
