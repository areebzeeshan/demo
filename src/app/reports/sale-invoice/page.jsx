"use client";

import ProtectedRoute from "../../../components/templates/ProtectedRoute";
import React, { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { FaEdit } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card";
import { LoadingSpinner } from "../../../components/loader/loadingSpinner";
import { fetchSaleInvoices } from "../../../redux/slices/saleInvoicesSlice";

const InvoiceReportPage = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  
  const { data: invoices, loading, error } = useSelector((state) => state.saleInvoices);
  
  // Get unique invoices by invoiceNo
  const uniqueInvoices = useMemo(() => {
    const invoiceMap = new Map();
    invoices.forEach((invoice) => {
      if (!invoiceMap.has(invoice.invoiceNo)) {
        invoiceMap.set(invoice.invoiceNo, invoice);
      }
    });
    return Array.from(invoiceMap.values());
  }, [invoices]);

  useEffect(() => {
    dispatch(fetchSaleInvoices());
  }, [dispatch]);

  const handleEditClick = (id) => {
    router.push(`/transaction/generate-sale-invoice/${id}`);
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="flex justify-center items-center h-screen">
          <LoadingSpinner />
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="container mx-auto p-4 bg-white">
        <h1 className="text-2xl font-bold mb-6">Invoice Report</h1>
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}
        {uniqueInvoices.length === 0 && !loading ? (
          <p key="no-invoices" className="text-gray-500 text-center py-8">No invoices found</p>
        ) : (
          uniqueInvoices.map((invoice) => (
            <Card
              key={invoice.id}
              className="mb-4 border border-gray-200 rounded-md"
            >
              <CardHeader className="bg-gray-100 p-2">
                <CardTitle className="flex justify-between items-center">
                  <span className="text-sm">
                    Invoice #{" "}
                    <span className="text-white bg-primary rounded-md px-1">
                      {invoice.invoiceNo}
                    </span>
                  </span>
                  <button
                    onClick={() => handleEditClick(invoice.id)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <FaEdit size={20} />
                  </button>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-2">
                <div className="space-y-2">
                  <p className="text-sm">
                    <span className="font-semibold">Date:</span> {invoice.date}
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold">Customer:</span>{" "}
                    {invoice.customer}
                  </p>
                  <div className="flex justify-between items-center">
                    <p className="text-sm">
                      <span className="font-semibold">Order No:</span>{" "}
                      {invoice.orderNo}
                    </p>
                    <p>
                      <span className="font-semibold">Total Amount:</span> Rs.{" "}
                      {invoice.products
                        ?.reduce(
                          (total, product) =>
                            total + (parseFloat(product.amount) || 0),
                          0
                        )
                        .toFixed(2)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </ProtectedRoute>
  );
};

export default InvoiceReportPage;
