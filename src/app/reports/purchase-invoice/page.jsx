"use client";

import ProtectedRoute from "../../../components/templates/ProtectedRoute";
import React, { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card";
import { FaEdit } from "react-icons/fa";
import { useRouter } from "next/navigation";
import { LoadingSpinner } from "../../../components/loader/loadingSpinner";
import { useDispatch, useSelector } from "react-redux";
import { fetchPurchaseInvoices } from "../../../redux/slices/purchaseInvoicesSlice";

const InvoiceReportPage = () => {
  const dispatch = useDispatch();
  const { data: invoices, loading, error } = useSelector((state) => state.purchaseInvoices);
  const router = useRouter();

  useEffect(() => {
    dispatch(fetchPurchaseInvoices());
  }, [dispatch]);

  const handleEditClick = (id) => {
    router.push(`/transaction/generate-purchase-invoice/${id}`);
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
        <h1 className="text-2xl font-bold mb-6">Purchase Invoice Report</h1>
        {invoices.map((invoice) => (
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
        ))}
      </div>
    </ProtectedRoute>
  );
};

export default InvoiceReportPage;
