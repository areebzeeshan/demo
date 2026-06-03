import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { ScrollArea } from '../../components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Badge } from '../../components/ui/badge';
import moment from 'moment';

const BankTransactionsDialog = ({ bank, transactions, balance, isOpen, onClose }) => {
  const calculateRunningBalance = (transactions, index) => {
    return transactions
      .slice(0, index + 1)
      .reduce((acc, curr) => acc + (curr.credit - curr.debit), 0);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl">
        <DialogHeader>
          <DialogTitle className="flex justify-between items-center">
            <span>{bank} - Transaction History</span>
            <span className={`${balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              Balance: PKR {Math.abs(Math.round(balance || 0)).toLocaleString()}
              {balance >= 0 ? ' Cr' : ' Dr'}
            </span>
          </DialogTitle>
        </DialogHeader>
        <ScrollArea className="h-[500px] w-full">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-center">Debit</TableHead>
                <TableHead className="text-center">Credit</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Running Balance</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((transaction, index) => {
                const runningBalance = calculateRunningBalance(transactions, index);

                return (
                  <TableRow key={transaction.id}>
                    <TableCell>{moment(transaction.date).format('DD-MM-YYYY')}</TableCell>
                    <TableCell>
                      <Badge variant={transaction.methodType === 'bank-payment' ? 'destructive' : 'success'}>
                        {transaction.methodType === 'bank-payment' ? 'Payment' : 'Received'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center text-red-600">
                      {transaction.debit > 0 ? `PKR ${Math.round(transaction.debit).toLocaleString()}` : '0'}
                    </TableCell>
                    <TableCell className="text-center text-green-600">
                      {transaction.credit > 0 ? `PKR ${Math.round(transaction.credit).toLocaleString()}` : '0'}
                    </TableCell>
                    <TableCell>
                      {transaction.description}
                    </TableCell>
                    <TableCell className={`text-right ${runningBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      PKR {Math.abs(Math.round(runningBalance)).toLocaleString()}
                      {runningBalance >= 0 ? ' Cr' : ' Dr'}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default BankTransactionsDialog;
