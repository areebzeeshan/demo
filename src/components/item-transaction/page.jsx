import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { format } from "date-fns";
import moment from "moment";

const ItemTransactionDialog = ({ isOpen, onClose, product, transactions }) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Transaction History - <span className="font-bold">{product?.description}</span></DialogTitle>
          <DialogDescription>
            View all transactions for this product
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-sm font-medium">Purchase Price</p>
              <p className="text-sm text-gray-500">{product?.purchasePrice || 0}</p>
            </div>
            <div>
              <p className="text-sm font-medium">Sale Price</p>
              <p className="text-sm text-gray-500">{product?.salePrice || 0}</p>
            </div>
          </div>

          <div className="border rounded-lg">
            <div className="max-h-[60vh] overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Invoice No</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Rate</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Batch No</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions?.map((transaction, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        {transaction.date}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            transaction.type === "purchase"
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {transaction.type}
                        </span>
                      </TableCell>
                      <TableCell>{transaction.invoiceNo || transaction.challanNo}</TableCell>
                      <TableCell>{transaction.quantity || "-"}</TableCell>
                      <TableCell>{transaction.rate || "-"}</TableCell>
                      <TableCell>{transaction.amount || "-"}</TableCell>
                      <TableCell>{transaction.batchNo || "-"}</TableCell>
                    </TableRow>
                  ))}
                  {(!transactions || transactions.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-4">
                        No transactions found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ItemTransactionDialog;
