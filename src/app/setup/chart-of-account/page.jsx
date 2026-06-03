"use client";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  updateDoc
} from "firebase/firestore";
import { Loader2 } from "lucide-react";
import moment from "moment";
import React, { useEffect, useState } from "react";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { toast, Toaster } from "sonner";
import { ACCOUNT_TYPES } from "../../../components/sampleData/data";
import ProtectedRoute from "../../../components/templates/ProtectedRoute";
import { Button } from "../../../components/ui/button";
import { Card, CardContent } from "../../../components/ui/card";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { db } from "../../../config/firebase";
import { fetchChartsOfAccounts } from "../../../redux";

const ChartOfAccount = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const dispatch = useDispatch();
  const chartsOfAccountsState = useSelector((state) => state.chartsOfAccounts || {});
  const { data: accounts = [], loading = false, error = null } = chartsOfAccountsState;
  const [expandedAccounts, setExpandedAccounts] = useState({});
  
  const [editMode, setEditMode] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    accountCode: "",
    accountName: "",
    accountType: "",
    description: "",
    isActive: true,
    isSystemAccount: false,
    createdAt: moment().format("YYYY-MM-DD"),
  });


  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSelectChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Fetch accounts on component mount
  useEffect(() => {
    dispatch(fetchChartsOfAccounts());
  }, [dispatch]);

  // Show error toast if there's an error
  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  // Add these functions inside the ChartOfAccount component, before the return statement

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.accountCode ||
      !formData.accountName ||
      !formData.accountType
    ) {
      toast.error("Please fill all required fields");
      return;
    }

    setIsSubmitting(true);
    try {
      const accountData = {
        ...formData,
        updatedAt: new Date().toISOString(),
      };

      if (editMode) {
        await updateDoc(doc(db, "chartOfAccounts", currentId), accountData);
        toast.success("Account updated successfully");
      } else {
        accountData.createdAt = new Date().toISOString();
        await addDoc(collection(db, "chartOfAccounts"), accountData);
        toast.success("Account created successfully");
      }

      // Reset form
      setFormData({
        accountCode: "",
        accountName: "",
        accountType: "",
        description: "",
        isActive: true,
        isSystemAccount: false,
      });

      setEditMode(false);
      setCurrentId(null);
      setShowForm(false);
      dispatch(fetchChartsOfAccounts());
    } catch (error) {
      console.error("Error saving account:", error);
      toast.error("Failed to save account");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (account) => {
    setFormData({
      accountCode: account.accountCode,
      accountName: account.accountName,
      accountType: account.accountType,
      description: account.description || "",
      isActive: account.isActive,
      isSystemAccount: account.isSystemAccount || false,
    });
    setEditMode(true);
    setCurrentId(account.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this account?")) {
      return;
    }

    setDeleteLoading(true);
    try {
      await deleteDoc(doc(db, "chartOfAccounts", id));
      toast.success("Account deleted successfully");
      dispatch(fetchChartsOfAccounts());
    } catch (error) {
      console.error("Error deleting account:", error);
      toast.error("Failed to delete account");
    } finally {
      setDeleteLoading(false);
    }
  };

  // Return accounts as a flat list
  const getAccountsList = (accounts) => {
    return accounts.map(account => ({
      ...account,
      children: []
    }));
  };

  const renderAccountRow = (account) => {
    return (
      <React.Fragment key={account.id}>
        <TableRow>
          <TableCell>
            <div className="flex items-center">
              {account.accountCode}
            </div>
          </TableCell>
          <TableCell>{account.accountName}</TableCell>
          <TableCell>{account.accountType}</TableCell>
          <TableCell>
            <span
              className={`px-2 py-1 rounded-full text-xs ${
                account.isActive
                  ? "bg-green-100 text-green-800"
                  : "bg-gray-100 text-gray-800"
              }`}
            >
              {account.isActive ? "Active" : "Inactive"}
            </span>
          </TableCell>
          <TableCell className="text-right space-x-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleEdit(account)}
              disabled={loading}
            >
              <FiEdit className="h-4 w-4" />
            </Button>
            {!account.isSystemAccount && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleDelete(account.id)}
                disabled={deleteLoading}
              >
                <FiTrash2 className="h-4 w-4 text-red-500" />
              </Button>
            )}
          </TableCell>
        </TableRow>

      </React.Fragment>
    );
  };

  // Rest of your component code (handleSubmit, handleEdit, handleDelete, etc.)
  // ...

  return (
    <ProtectedRoute>
      <Toaster position="top-right" />
      <div className="container mx-auto p-4 space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Chart of Accounts</h1>
          <Button onClick={() => setShowForm(!showForm)}>
            {showForm ? "Hide Form" : "Add New Account"}
          </Button>
        </div>

        {showForm && (
          <Card>
            <CardContent className="p-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="accountType">Account Type *</Label>
                      <Select
                        value={formData.accountType}
                        onValueChange={(value) =>
                          handleSelectChange("accountType", value)
                        }
                        required
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select account type" />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.values(ACCOUNT_TYPES).map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>



<div className="space-y-2">
                      <Label htmlFor="accountCode">Account Code *</Label>
                      <Input
                        id="accountCode"
                        name="accountCode"
                        placeholder="e.g., 1000, 1100"
                        value={formData.accountCode}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="accountName">Account Name *</Label>
                      <Input
                        id="accountName"
                        name="accountName"
                        placeholder="Enter account name"
                        value={formData.accountName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description">Description</Label>
                      <Input
                        id="description"
                        name="description"
                        placeholder="Enter description"
                        value={formData.description}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="flex items-center space-x-4 pt-2">
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="isActive"
                          name="isActive"
                          checked={formData.isActive}
                          onChange={handleInputChange}
                          className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        <Label htmlFor="isActive">Active</Label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-4 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setEditMode(false);
                      setFormData({
                        accountCode: "",
                        accountName: "",
                        accountType: "",
                        description: "",
                        isActive: true,
                        isSystemAccount: false,
                      });
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    {editMode ? "Update Account" : "Create Account"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Account Code</TableHead>
                  <TableHead>Account Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center p-8">
                      <div className="flex flex-col items-center justify-center space-y-2">
                        <Loader2 className="h-8 w-8 animate-spin" />
                        <span>Loading accounts...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : accounts.length > 0 ? (
                  getAccountsList(accounts).map((account) =>
                    renderAccountRow(account)
                  )
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="text-center p-8 text-gray-500"
                    >
                      No accounts found. Create your first account to get
                      started.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
};

export default ChartOfAccount;
