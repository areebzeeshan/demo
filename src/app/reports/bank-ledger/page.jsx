"use client";

import React, { useEffect, useState } from 'react';
import ProtectedRoute from '../../../components/templates/ProtectedRoute';
import { collection, getDocs, query } from 'firebase/firestore';
import { db } from '../../../config/firebase';
import moment from 'moment';
import BankSummaryTable from '../../../components/bankLedger/BankSummaryTable';
import BankTransactionsDialog from '../../../components/bankLedger/BankTransactionsDialog';

const BankLedger = () => {
  const [bankTransactions, setBankTransactions] = useState({});
  const [selectedBank, setSelectedBank] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBankVouchers = async () => {
      try {
        const vouchersQuery = query(collection(db, 'bankVoucher'));
        const vouchersSnapshot = await getDocs(vouchersQuery);
        
        const transactionsByBank = {};
        
        vouchersSnapshot.forEach((doc) => {
          const voucher = { id: doc.id, ...doc.data() };
          const bankName = voucher.bank;
          
          if (!transactionsByBank[bankName]) {
            transactionsByBank[bankName] = {
              transactions: [],
              totalDebit: 0,
              totalCredit: 0,
              balance: 0,
              lastTransaction: null
            };
          }
          
          // Get the raw amounts from debit/credit fields
          const debit = Number(voucher.debit || 0);
          const credit = Number(voucher.credit || 0);
          
          // Format description based on transaction type
          let description = voucher.description || "";
          if (voucher.methodType) {
            description = `${voucher.methodType === "bank-payment" ? "Payment" : "Received"} - ${
              voucher.bank || ""
            } ${
              voucher.cheque === "yes" && voucher.chequeNo
                ? `- Cheque #${voucher.chequeNo}`
                : voucher.cheque === "no" ? "- Cash" : ""
            }`.trim();
          }

          const transaction = {
            ...voucher,
            debit,
            credit,
            date: voucher.date?.toDate ? voucher.date.toDate() : voucher.date,
            description
          };
          
          transactionsByBank[bankName].transactions.push(transaction);
          transactionsByBank[bankName].totalDebit += debit;
          transactionsByBank[bankName].totalCredit += credit;
          transactionsByBank[bankName].balance = transactionsByBank[bankName].totalCredit - transactionsByBank[bankName].totalDebit;
          
          // Track last transaction
          if (!transactionsByBank[bankName].lastTransaction || 
              moment(transaction.date).isAfter(moment(transactionsByBank[bankName].lastTransaction.date))) {
            transactionsByBank[bankName].lastTransaction = transaction;
          }
        });
        
        // Sort transactions by date for each bank
        Object.keys(transactionsByBank).forEach(bank => {
          transactionsByBank[bank].transactions.sort((a, b) => moment(b.date) - moment(a.date));
        });
        
        setBankTransactions(transactionsByBank);
      } catch (error) {
        console.error('Error fetching bank vouchers:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBankVouchers();
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <ProtectedRoute>
      <div className="container mx-auto p-6">
        <h2 className="text-3xl font-bold mb-6">Bank Ledger</h2>
        
        <BankSummaryTable 
          banks={bankTransactions} 
          onViewDetails={setSelectedBank} 
        />

        <BankTransactionsDialog 
          bank={selectedBank}
          transactions={bankTransactions[selectedBank]?.transactions || []}
          balance={bankTransactions[selectedBank]?.balance || 0}
          isOpen={!!selectedBank}
          onClose={() => setSelectedBank(null)}
        />
      </div>
    </ProtectedRoute>
  );
};

export default BankLedger;
