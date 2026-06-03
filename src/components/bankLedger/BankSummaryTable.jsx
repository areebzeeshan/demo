import React, { useMemo } from 'react';
import { Card, CardContent } from '../../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from '../../components/ui/table';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import moment from 'moment';

const BankSummaryTable = ({ banks, onViewDetails }) => {
  const totals = useMemo(() => {
    return Object.values(banks).reduce((acc, data) => ({
      debit: acc.debit + data.totalDebit,
      credit: acc.credit + data.totalCredit,
      balance: acc.balance + data.balance
    }), { debit: 0, credit: 0, balance: 0 });
  }, [banks]);

  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Bank Name</TableHead>
              <TableHead className="text-center">Total Debit</TableHead>
              <TableHead className="text-center">Total Credit</TableHead>
              <TableHead className="text-center">Current Balance</TableHead>
              <TableHead className="text-center">Last Transaction</TableHead>
              <TableHead className="text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Object.entries(banks).map(([bankName, data]) => (
              <TableRow key={bankName}>
                <TableCell className="font-medium">{bankName}</TableCell>
                <TableCell className="text-center text-red-600">
                  PKR {Math.round(data.totalDebit).toLocaleString()}
                </TableCell>
                <TableCell className="text-center text-green-600">
                  PKR {Math.round(data.totalCredit).toLocaleString()}
                </TableCell>
                <TableCell className={`text-center ${data.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  PKR {Math.abs(Math.round(data.balance)).toLocaleString()}
                  {data.balance >= 0 ? ' Cr' : ' Dr'}
                </TableCell>
                <TableCell className="text-center">
                  {data.lastTransaction ? (
                    <>
                      {moment(data.lastTransaction.date).format('DD-MM-YYYY')}
                      <Badge className="ml-2" variant={data.lastTransaction.methodType === 'bank-payment' ? 'destructive' : 'success'}>
                        {data.lastTransaction.methodType === 'bank-payment' ? 'Payment' : 'Received'}
                      </Badge>
                    </>
                  ) : '-'}
                </TableCell>
                <TableCell className="text-center">
                  <Button variant="outline" onClick={() => onViewDetails(bankName)}>
                    View Details
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell>Total</TableCell>
              <TableCell className="text-center text-red-600">
                PKR {Math.round(totals.debit).toLocaleString()}
              </TableCell>
              <TableCell className="text-center text-green-600">
                PKR {Math.round(totals.credit).toLocaleString()}
              </TableCell>
              <TableCell className={`text-center ${totals.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                PKR {Math.abs(Math.round(totals.balance)).toLocaleString()}
                {totals.balance >= 0 ? ' Cr' : ' Dr'}
              </TableCell>
              <TableCell colSpan={2}></TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </CardContent>
    </Card>
  );
};

export default BankSummaryTable;
