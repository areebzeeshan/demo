"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { NTNnumber } from "../../../components/sampleData/data";
import InvoiceLayout from "../../../components/invoiceLayout/page";
import moment from "moment";

export default function PreviewInvoicePage() {
  const searchParams = useSearchParams();
  const invoiceData = searchParams.get("data")
    ? JSON.parse(decodeURIComponent(searchParams.get("data")))
    : null;

  useEffect(() => {
    if (invoiceData) {
      window.print();
    }
  }, [invoiceData]);

  if (!invoiceData) {
    return <div>No invoice data found</div>;
  }

  // Format date consistently
  const formatDate = (dateString) => {
    if (!dateString) return "-";
    try {
      return moment(dateString).format("YYYY-MM-DD");
    } catch (error) {
      return "-";
    }
  };

  return (
    <InvoiceLayout>
      <div className="p-8 mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold mb-2">NTN # {NTNnumber}</h1>
          <h2 className="text-4xl font-bold">
            {invoiceData.type === "sale" ? "Sales Invoice" : "Purchase Invoice"}
          </h2>
        </div>

        {/* Invoice Details */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <p>
              <strong>Invoice No:</strong> {invoiceData.invoiceNo}
            </p>
            <p>
              <strong>Date:</strong> {formatDate(invoiceData.date)}
            </p>
            <p>
              <strong>Order No:</strong> {invoiceData.orderNo || "-"}
            </p>
          </div>
          <div>
            <p>
              <strong>
                {invoiceData.type === "sale" ? "Customer" : "Supplier"}:
              </strong>{" "}
              {invoiceData.customer}
            </p>
            <p>
              <strong>Order Date:</strong> {formatDate(invoiceData.orderDate)}
            </p>
          </div>
        </div>

        {/* Products Table */}
        <table className="w-full mb-8 mx-4 border-collapse">
          <thead>
            <tr className="border-b-2 border-gray-300">
              <th className="py-2 text-left">S.No.</th>
              <th className="py-2 text-left">Product Description</th>
              <th className="py-2 text-left">P.Size</th>
              <th className="py-2 text-left">Qty</th>
              <th className="py-2 text-left">Batch No</th>
              <th className="py-2 text-left">Mfg. Date</th>
              <th className="py-2 text-left">Exp. Date</th>
              <th className="py-2 text-right">Rate</th>
              <th className="py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {invoiceData.products.map((product, index) => (
              <tr key={index} className="border-b border-gray-200">
                <td className="py-2">{index + 1}</td>
                <td className="py-2">{product.productDescription}</td>
                <td className="py-2">{product.packSize}</td>
                <td className="py-2">{product.quantity}</td>
                <td className="py-2">{product.batchNo || "-"}</td>
                <td className="py-2">{formatDate(product.mfgDate)}</td>
                <td className="py-2">{formatDate(product.expDate)}</td>
                <td className="py-2 text-right">{product.rate}</td>
                <td className="py-2 text-right">{product.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Total */}
        {invoiceData?.type === "purchase" ? (
          <div className="flex justify-end">
            <div className="text-right w-2/5">
              <p>
                Total Amount:{" "}
                <span className="font-bold">
                  PKR {invoiceData?.totalAmount}
                </span>
              </p>
              <hr className="my-2 border-t-2" />
              <p>
                Tax Amount:{" "}
                <span className="font-bold">PKR {invoiceData?.taxAmount}</span>
              </p>
              <hr className="my-2 border-t-2" />
              <p>
                Advance Amount:{" "}
                <span className="font-bold">
                  PKR {invoiceData?.advanceAmount}
                </span>
              </p>
              <hr className="my-2 border-t-2" />
              <p>
                Net Payable:{" "}
                <span className="font-bold">PKR {invoiceData?.netPayable}</span>
              </p>
              <hr className="my-2 border-t-2" />
            </div>
          </div>
        ) : (
          <div className="flex justify-end">
            <div className="text-right w-2/5">
              <p>
                Total Amount:{" "}
                <span className="font-bold">
                  PKR {invoiceData?.totalAmount}
                </span>
              </p>
            </div>
          </div>
        )}

        {/* Print-only styles */}
        <style jsx global>{`
          @media print {
            @page {
              margin: 1cm;
            }

            body {
              print-color-adjust: exact;
              -webkit-print-color-adjust: exact;
            }

            button {
              display: none !important;
            }
          }
        `}</style>
      </div>
    </InvoiceLayout>
  );
}
