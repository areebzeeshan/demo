"use client";
import ProtectedRoute from "../../../components/templates/ProtectedRoute";
import React, { useEffect, useState } from "react";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { Card, CardContent } from "../../../components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { collection, addDoc, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { Loader2 } from "lucide-react";
import { toast, Toaster } from "sonner";
import { db } from "../../../config/firebase";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { fetchBanks } from "../../../redux";

const BankSetup = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const dispatch = useDispatch();
  const { data: banks = [], loading, error } = useSelector((state) => state.banks || {});
  const [editMode, setEditMode] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [formData, setFormData] = useState({
    bankName: "",
    bankBranch: "",
    accountNo: "",
    address: "",
    contactPerson: "",
    email: "",
    telephone: "",
    fax: "",
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  useEffect(() => {
    dispatch(fetchBanks());
  }, [dispatch]);

  // Show error toast if there's an error
  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editMode) {
        await updateDoc(doc(db, "bank", currentId), formData);
        toast.success("Bank updated successfully");
      } else {
        await addDoc(collection(db, "bank"), formData);
        toast.success("Bank added successfully");
      }
      setFormData({
        bankName: "",
        bankBranch: "",
        accountNo: "",
        address: "",
        contactPerson: "",
        email: "",
        telephone: "",
        fax: "",
      });
      setEditMode(false);
      setCurrentId(null);
      dispatch(fetchBanks());
    } catch (error) {
      toast.error("Error saving bank: " + error.message);
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (bank) => {
    setFormData(bank);
    setEditMode(true);
    setCurrentId(bank.id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this bank?")) return;
    setDeleteLoading(true);
    try {
      await deleteDoc(doc(db, "bank", id));
      toast.success("Bank deleted successfully");
      dispatch(fetchBanks());
    } catch (error) {
      toast.error("Error deleting bank: " + error.message);
      console.error(error);
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <ProtectedRoute>
      <Toaster position="top-right" />
      <div className="container mx-auto p-4">
        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="bankName">Bank Name</Label>
                  <Input
                    id="bankName"
                    name="bankName"
                    placeholder="E.g MCB"
                    value={formData.bankName}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bankBranch">Bank Branch</Label>
                  <Input
                    id="bankBranch"
                    name="bankBranch"
                    placeholder="E.g Safoora"
                    value={formData.bankBranch}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="accountNo">Account No</Label>
                  <Input
                    id="accountNo"
                    name="accountNo"
                    type="number"
                    placeholder="E.g 1234567890"
                    value={formData.accountNo}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    name="address"
                    placeholder="E.g Gulshan-e-Johar, Karachi"
                    value={formData.address}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactPerson">Contact Person</Label>
                  <Input
                    id="contactPerson"
                    name="contactPerson"
                    placeholder="E.g Muhammad Ali"
                    value={formData.contactPerson}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="E.g nameE@example.com"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="telephone">Telephone</Label>
                  <Input
                    id="telephone"
                    name="telephone"
                    type="number"
                    placeholder="E.g 1234567890"
                    value={formData.telephone}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fax">Fax</Label>
                  <Input
                    id="fax"
                    name="fax"
                    type="number"
                    placeholder="E.g 1234567890"
                    value={formData.fax}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              <div className="flex justify-center">
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {editMode ? "Update" : "Submit"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="mt-8 bg-white rounded-md shadow p-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Bank Name</TableHead>
                <TableHead>Branch</TableHead>
                <TableHead>Account No</TableHead>
                <TableHead>Contact Person</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Telephone</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {banks ? (
                banks.map((bank) => (
                  <TableRow key={bank.id}>
                    <TableCell>{bank.bankName}</TableCell>
                    <TableCell>{bank.bankBranch}</TableCell>
                    <TableCell>{bank.accountNo}</TableCell>
                    <TableCell>{bank.contactPerson}</TableCell>
                    <TableCell>{bank.email}</TableCell>
                    <TableCell>{bank.telephone}</TableCell>
                    <TableCell className="space-x-2 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(bank)}
                        disabled={loading}
                      >
                        <FiEdit />
                      </Button>
                      {/* <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(bank.id)}
                        disabled={loading}
                      >
                        <FiTrash2 />
                      </Button> */}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center">
                    No banks found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default BankSetup;
