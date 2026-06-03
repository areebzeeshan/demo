import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { X } from "lucide-react";
import { Label } from "../ui/label";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  or,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "../../config/firebase";

const AddTransactionDialog = ({
  showAddTransactionModal,
  setShowAddTransactionModal,
  selectedAccount,
  fetchTransactionHistory,
  fetchCustomerLedger,
}) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const formData = new FormData(e.target);
      let currentBalance = formData.get("balance");
      let amount = Number(formData.get("amount"));
      let newBalance =
        currentBalance >= amount
          ? currentBalance
          : amount >= currentBalance
          ? currentBalance
          : 0;
      const data = {
        date: formData.get("date"),
        type: formData.get("type"),
        amount: Number(formData.get("amount")),
        description: formData.get("description"),
      };

      const accountRef = doc(db, "accountLedger", selectedAccount.id);
      const accountDoc = await getDoc(accountRef);
      if (accountDoc.exists()) {
        const history = accountDoc.data().history || [];
        await updateDoc(accountRef, {
          history: [...history, data],
          lastTransaction: formData.get("date"),
          // balance: currentBalance,
        });
      } else {
        await addDoc(collection(db, "accountLedger"), {
          history: [data],
          lastTransaction: formData.get("date"),
          // balance: currentBalance,
        });
      }
      await fetchTransactionHistory(selectedAccount);
      await fetchCustomerLedger();
    } catch (error) {
      console.error("Error adding transaction:", error);
    } finally {
      setIsLoading(false);
      setShowAddTransactionModal(false);
    }
  };

  return (
    <Dialog
      open={showAddTransactionModal}
      onOpenChange={() => setShowAddTransactionModal(false)}
      className="bg-white dark:bg-slate-900 rounded-lg shadow-lg overflow-hidden"
    >
      <DialogContent className="p-6">
        <DialogHeader className="flex items-center justify-between mb-4">
          <DialogTitle className="text-lg font-semibold">
            Add Transaction
          </DialogTitle>
          <DialogDescription>
            <p>Enter the details of the latest transaction</p>
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-1">
              <Label htmlFor="date">Date</Label>
              <Input
                type="date"
                name="date"
                placeholder="Date"
                required
                className="mt-1"
              />
            </div>
            <div className="col-span-1">
              <Label htmlFor="type">Type</Label>
              <Select
                name="type"
                placeholder="Select Type"
                required
                className="mt-1"
              >
                <SelectTrigger>
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="credit">Credit</SelectItem>
                  <SelectItem value="debit">Debit</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="mt-4">
            <Label htmlFor="amount">Amount</Label>
            <Input
              type="number"
              name="amount"
              placeholder="Enter Amount"
              required
              className="mt-1"
            />
          </div>
          {/* <div className="mt-4">
            <Label htmlFor="balance">Balance</Label>
            <Input
              type="number"
              name="balance"
              placeholder="Enter Balance (if any)"
              className="mt-1"
            />
          </div> */}
          <div className="mt-4">
            <Label htmlFor="description">Description</Label>
            <Input
              type="text"
              name="description"
              placeholder="Enter Description"
              className="mt-1"
            />
          </div>
          <div className="mt-4 flex justify-center">
            <Button type="submit" variant="default" disabled={isLoading}>
              {isLoading ? "Adding..." : "Add Transaction"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddTransactionDialog;
