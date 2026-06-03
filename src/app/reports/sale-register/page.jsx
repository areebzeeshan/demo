"use client";
import moment from "moment";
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
import { fetchSales } from "../../../redux/slices/salesSlice";

const SaleRegister = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const { data: saleRegister, loading, error } = useSelector((state) => state.sales);
  const [filteredData, setFilteredData] = useState([]);
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "ascending",
  });
  const [dateRange, setDateRange] = useState({
    startDate: "",
    endDate: "",
  });

  useEffect(() => {
    fetchInitialData();
  }, [dispatch]);

  // Update filtered data when saleRegister changes
  useEffect(() => {
    setFilteredData([...saleRegister]);
  }, [saleRegister]);

  useEffect(() => {
    filterData();
  }, [dateRange, saleRegister]);

  const fetchInitialData = async () => {
    try {
      await dispatch(fetchSales()).unwrap();
    } catch (error) {
      toast.error("Error fetching sales data", error);
    }
  };

  const filterData = () => {
    let filtered = [...saleRegister];

    if (dateRange.startDate && dateRange.endDate) {
      filtered = filtered.filter((item) => {
        const itemDate = moment(item.date, 'DD-MM-YYYY');
        const start = moment(dateRange.startDate, 'DD-MM-YYYY');
        const end = moment(dateRange.endDate, 'DD-MM-YYYY');
        return itemDate.isSameOrAfter(start, 'day') && itemDate.isSameOrBefore(end, 'day');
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
    setFilteredData(saleRegister);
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
        <h1 className="text-3xl font-bold mb-4">Sale Register</h1>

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
                      <TableHead className="text-left w-24">
                        Invoice No
                      </TableHead>
                      <TableHead className="text-left w-24">Date</TableHead>
                      <TableHead className="text-left w-36">Customer</TableHead>
                      <TableHead className="text-left w-40">Product</TableHead>
                      <TableHead className="text-center">Pack Size</TableHead>
                      <TableHead className="text-center">Quantity</TableHead>
                      <TableHead className="text-left w-24">Batch No</TableHead>
                      <TableHead className="text-left w-24">
                        Order Date
                      </TableHead>
                      <TableHead className="text-left w-24">Order No</TableHead>
                      <TableHead className="text-center">Amount</TableHead>
                      {/* <TableHead className="text-right">Actions</TableHead> */}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredData ? (
                      filteredData.map((sale, index) => (
                        <TableRow key={sale.id} className="cursor-pointer">
                          <TableCell className="text-left">
                            <span className="text-xs">
                              {sale.formattedChallanNo || "-"}
                            </span>
                          </TableCell>
                          <TableCell className="text-left">
                            <span className="text-xs">{sale.date || "-"}</span>
                          </TableCell>
                          <TableCell className="text-left">
                            <span className="text-xs">{sale.customer || "-"}</span>
                          </TableCell>
                          <TableCell className="text-left">
                            <span className="text-xs">
                              {sale.productDescription || "-"}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="text-xs">
                              {sale?.packSize || "-"}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="text-xs">{sale.quantity || "-"}</span>
                          </TableCell>

                          <TableCell className="text-left">
                            <span className="text-xs">{sale.batchNo || "-"}</span>
                          </TableCell>

                          <TableCell className="text-left">
                            <span className="text-xs">
                              {sale.orderDate || "-"}
                            </span>
                          </TableCell>
                          <TableCell className="text-left">
                            <span className="text-xs">
                              {sale.orderNo || "-"}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="text-xs">{sale.amount || "-"}</span>
                          </TableCell>
                          {/* <TableCell>
                            <div className="flex gap-2 justify-end">
                              <Button
                                variant="ghost"
                                size="icon"
                                disabled={
                                  loading.update || loading.delete === sale.id
                                }
                                onClick={(e) => {
                                  e.stopPropagation();
                                  startEditing(sale);
                                }}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                disabled={
                                  loading.update || loading.delete === sale.id
                                }
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDelete(sale.id);
                                }}
                              >
                                {loading.delete === sale.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <Trash2 className="h-4 w-4" />
                                )}
                              </Button>
                            </div>
                          </TableCell> */}
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={9} className="text-center">
                          No sales found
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
              Total Sales:{" "}
              <span className="font-bold">
                Rs.{" "}
                {filteredData
                  .reduce(
                    (acc, sale) => acc + (parseFloat(sale.amount) || 0),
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

export default SaleRegister;
