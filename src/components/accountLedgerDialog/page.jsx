import React, { useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { ScrollArea } from "../ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter,
} from "../ui/table";
import { Badge } from "../ui/badge";
import moment from "moment";

const AccountLedgerDialog = ({
  showTransactions,
  selectedAccount,
  transactions,
  setShowTransactions,
}) => {
  // Calculate running balance and format transactions
  const processedTransactions = useMemo(() => {
    let balance = Math.round(Number(selectedAccount?.openingBalance || 0));
    return transactions
      .sort((a, b) => {
        const dateA = moment(a.date || a.orderDate || a.createdAt);
        const dateB = moment(b.date || b.orderDate || b.createdAt);
        return dateA.isValid() && dateB.isValid() ? dateB - dateA : 0; // Sort descending
      })
      .map((transaction) => {
        // Determine transaction type based on methodType for bank vouchers
        let transactionType = transaction.type;
        if (transaction.methodType) {
          transactionType =
            transaction.methodType === "bank-payment"
              ? "debit"
              : transaction.methodType === "bank-receiving"
              ? "credit"
              : transaction.type;
        }

        // Get the raw amounts and ensure they're numbers
        const rawDebit =
          transactionType === "debit"
            ? Number(transaction?.debit || transaction?.amount || 0)
            : 0;
        const rawCredit =
          transactionType === "credit"
            ? Number(transaction?.credit || transaction?.amount || 0)
            : 0;

        // Round the amounts to integers
        const debit = Math.round(rawDebit);
        const credit = Math.round(rawCredit);
        balance = Math.round(balance + credit - debit);

        // Parse and format date
        const rawDate =
          transaction.date || transaction.orderDate || transaction.createdAt;
        const dateToFormat = rawDate?.toDate ? rawDate.toDate() : rawDate;
        const parsedDate = moment(
          dateToFormat,
          ["YYYY-MM-DD", "DD-MM-YYYY", moment.ISO_8601],
          true
        );
        const formattedDate = parsedDate.isValid()
          ? parsedDate.format("DD-MM-YYYY")
          : "-";

        // Format description based on transaction type
        let description = transaction.description || "";
        if (transaction.methodType?.includes("bank-")) {
          const transactionText =
            transaction.methodType === "bank-payment" ? "Payment" : "Received";
          description = `Bank ${transactionText} - ${transaction.bank || ""} ${
            transaction.cheque === "yes" && transaction.chequeNo
              ? `- Cheque #${transaction.chequeNo}`
              : ""
          }`.trim();
        } else if (transaction.invoiceNo) {
          description = `Invoice #${transaction.invoiceNo}`;
        } else if (transaction.orderNo) {
          description = `Order #${transaction.orderNo}`;
        }

        return {
          ...transaction,
          date: formattedDate,
          type: transactionType,
          debit,
          credit,
          balance,
          description: description || "-",
        };
      });
  }, [transactions, selectedAccount]);

  // Calculate totals
  const totals = useMemo(() => {
    return processedTransactions.reduce(
      (acc, curr) => ({
        debit: Math.round(acc.debit + (curr.debit || 0)),
        credit: Math.round(acc.credit + (curr.credit || 0)),
        tax: acc.tax + Number(curr.taxAmount || 0),
        advAmount: acc.advAmount + Number(curr.advanceAmount || 0),
      }),
      { debit: 0, credit: 0, tax: 0, advAmount: 0 }
    );
  }, [processedTransactions]);

  const renderTableContent = (transactions) => (
    <>
      <TableHeader>
        <TableRow>
          <TableHead>Date</TableHead>
          <TableHead>Type</TableHead>
          <TableHead className="text-center">Debit</TableHead>
          <TableHead className="text-center">Credit</TableHead>
          <TableHead className="text-center">S.Tax</TableHead>
          <TableHead className="text-center">A.Tax</TableHead>
          <TableHead>Description</TableHead>
          <TableHead className="text-right">Balance</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {transactions.map((transaction, index) => (
          <TableRow key={`${transaction.id}-${index}`}>
            <TableCell>{transaction?.date}</TableCell>
            <TableCell>
              <Badge
                variant={
                  transaction.type === "credit" ? "success" : "destructive"
                }
              >
                {transaction.methodType
                  ? transaction.methodType === "bank-payment"
                    ? "Payment"
                    : "Received"
                  : transaction.type}
              </Badge>
            </TableCell>
            <TableCell className="text-center text-red-600">
              {transaction.debit > 0
                ? `PKR ${Math.round(transaction.debit).toLocaleString()}`
                : "0"}
            </TableCell>
            <TableCell className="text-center text-green-600">
              {transaction.credit > 0
                ? `PKR ${Math.round(transaction.credit).toLocaleString()}`
                : "0"}
            </TableCell>
            <TableCell className="text-center">
              {Number(transaction?.taxAmount || 0).toLocaleString()}
            </TableCell>
            <TableCell className="text-center">
              {Number(transaction?.advanceAmount || 0).toLocaleString()}
            </TableCell>
            <TableCell>{transaction.description}</TableCell>
            <TableCell
              className={`text-right ${
                transaction.balance >= 0 ? "text-green-600" : "text-red-600"
              }`}
            >
              PKR {Math.abs(Math.round(transaction.balance)).toLocaleString()}
              {transaction.balance >= 0 ? " Cr" : " Dr"}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow className="font-bold">
          <TableCell colSpan={2}>Total</TableCell>
          <TableCell className="text-center text-red-600">
            PKR {Math.round(totals.debit).toLocaleString()}
          </TableCell>
          <TableCell className="text-center text-green-600">
            PKR {Math.round(totals.credit).toLocaleString()}
          </TableCell>
          <TableCell className="text-center">
            PKR {Math.round(totals.tax).toLocaleString()}
          </TableCell>
          <TableCell className="text-center">
            PKR {Math.round(totals.advAmount).toLocaleString()}
          </TableCell>
          <TableCell></TableCell>
          <TableCell
            className={`text-right ${
              processedTransactions[processedTransactions.length - 1]
                ?.balance >= 0
                ? "text-green-600"
                : "text-red-600"
            }`}
          >
            PKR{" "}
            {Math.abs(
              Math.round(
                processedTransactions[processedTransactions.length - 1]
                  ?.balance || 0
              )
            ).toLocaleString()}
            {processedTransactions[processedTransactions.length - 1]?.balance >=
            0
              ? " Cr"
              : " Dr"}
          </TableCell>
        </TableRow>
      </TableFooter>
    </>
  );

  return (
    <Dialog
      open={showTransactions}
      onOpenChange={() => setShowTransactions(false)}
    >
      <DialogContent className="max-w-5xl">
        <DialogHeader>
          <DialogTitle>Transaction History</DialogTitle>
          <DialogDescription>
            {selectedAccount?.name} - All transactions
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-[400px]">
          <Table>{renderTableContent(processedTransactions)}</Table>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default AccountLedgerDialog;
