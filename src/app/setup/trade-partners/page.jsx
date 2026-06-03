"use client";
import ProtectedRoute from "../../../components/templates/ProtectedRoute";
import React, { useState, useEffect } from "react";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { Button } from "../../../components/ui/button";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import { Card, CardContent } from "../../../components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { db } from "../../../config/firebase";
import {
  collection,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { LoadingSpinner } from "../../../components/loader/loadingSpinner";
import { Toaster, toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../components/ui/select";
import { useDispatch, useSelector } from 'react-redux';
import { fetchTradePartners } from '../../../redux'
import { Badge } from "../../../components/ui/badge";

const Customer = () => {
  const dispatch = useDispatch();
  const { data: tradePartners, loading, error } = useSelector((state) => state.tradePartners);
  const [actionLoading, setActionLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    type: "",
    contact: "",
    email: "",
    address: "",
    taxNumber: "",
    fax: "",
  });

  useEffect(() => {
    dispatch(fetchTradePartners());
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setActionLoading(true);
      if (editingId) {
        const docRef = doc(db, "tradePartners", editingId);
        await updateDoc(docRef, formData);

        toast.success("Trade partner updated successfully!");
        setEditingId(null);
      } else {
        const tradePartnerDoc = await addDoc(collection(db, "tradePartners"), formData);

        toast.success("Trade partner added successfully!");
      }
      // Clear form
      setFormData({
        name: "",
        type: "",
        contact: "",
        email: "",
        address: "",
        taxNumber: "",
        fax: "",
      });
      dispatch(fetchTradePartners());
    } catch (error) {
      console.error("Error saving trade partner:", error);
      toast.error(
        editingId ? "Error updating trade partner" : "Error adding trade partner"
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleEdit = (tradePartner) => {
    setEditingId(tradePartner.id);
    setFormData({
      name: tradePartner.name || "",
      type: tradePartner.type || "",
      contact: tradePartner.contact || "",
      email: tradePartner.email || "",
      address: tradePartner.address || "",
      taxNumber: tradePartner.taxNumber || "",
      fax: tradePartner.fax || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({
      name: "",
      type: "",
      contact: "",
      email: "",
      address: "",
      taxNumber: "",
      fax: "",
    });
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this trade partner?")) {
      try {
        setActionLoading(true);
        await deleteDoc(doc(db, "tradePartners", id));
        toast.success("Trade partner deleted successfully!");
        dispatch(fetchTradePartners());
      } catch (error) {
        console.error("Error deleting trade partner:", error);
        toast.error("Error deleting trade partner");
      } finally {
        setActionLoading(false);
      }
    }
  };

  const getBadgeClasses = (type) => {
    switch(type) {
      case 'customer':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'supplier':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-purple-100 text-purple-800 border-purple-200';
    }
  };

  return (
    <ProtectedRoute>
      <div className="p-6">
        <Toaster position="top-right" />
        <h1 className="text-2xl font-semibold mb-4">Trade Partner Setup</h1>
        {loading ? (
          <div className="flex items-center justify-center">
            <LoadingSpinner className={"animate-spin"} />
          </div>
        ) : (
          <>
            <form onSubmit={handleSubmit}>
              <Card>
                <CardContent className="p-6">
                  <div className="grid gap-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Name</Label>
                        <Input
                          id="name"
                          name="name"
                          placeholder="Enter trade partner name"
                          value={formData.name}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="type">Type</Label>
                        <Select
                          value={formData.type}
                          onValueChange={(value) =>
                            setFormData({ ...formData, type: value })
                          }
                          required
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select partner type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="customer">Customer</SelectItem>
                            <SelectItem value="manufacturer">Manufacturer</SelectItem>
                            <SelectItem value="supplier">Supplier</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="contact">Contact</Label>
                        <Input
                          type="number"
                          id="contact"
                          name="contact"
                          placeholder="Enter contact number"
                          value={formData.contact}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          type="email"
                          id="email"
                          name="email"
                          placeholder="Enter email address"
                          value={formData.email}
                          onChange={handleInputChange}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="address">Address</Label>
                        <Input
                          id="address"
                          name="address"
                          placeholder="Enter address"
                          value={formData.address}
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="taxNumber">Tax Number</Label>
                        <Input
                          type="number"
                          id="taxNumber"
                          name="taxNumber"
                          placeholder="Enter tax number"
                          value={formData.taxNumber}
                          onChange={handleInputChange}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="fax">Fax</Label>
                        <Input
                          id="fax"
                          name="fax"
                          placeholder="Enter fax number"
                          value={formData.fax}
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2">
                      {editingId && (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleCancel}
                          className="w-[200px]"
                          disabled={actionLoading}
                        >
                          Cancel
                        </Button>
                      )}
                      <Button
                        type="submit"
                        className="w-[200px]"
                        disabled={actionLoading}
                      >
                        {actionLoading && (
                          <LoadingSpinner className="mr-2 h-4 w-4" />
                        )}
                        {editingId ? "Update Trade Partner" : "Save Trade Partner"}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </form>

            {/* Trade Partners Table */}
            <Card className="mt-8">
              <CardContent className="p-6">
                <h2 className="text-lg font-bold mb-4">Trade Partners List</h2>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Address</TableHead>
                      <TableHead>Tax Number</TableHead>
                      <TableHead>Fax</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tradePartners.length > 0 ? (
                      tradePartners.map((tradePartner) => (
                        <TableRow key={tradePartner.id}>
                          <TableCell>{tradePartner.name || "N/A"}</TableCell>
                          <TableCell>
                            <Badge 
                              variant="outline"
                              className={getBadgeClasses(tradePartner.type)}
                            >
                              {tradePartner.type ? tradePartner.type.charAt(0).toUpperCase() + tradePartner.type.slice(1) : "N/A"}
                            </Badge>
                          </TableCell>
                          <TableCell>{tradePartner.contact || "N/A"}</TableCell>
                          <TableCell>{tradePartner.email || "N/A"}</TableCell>
                          <TableCell>{tradePartner.address || "N/A"}</TableCell>
                          <TableCell>{tradePartner.taxNumber || "N/A"}</TableCell>
                          <TableCell>{tradePartner.fax || "N/A"}</TableCell>
                          <TableCell className="flex justify-end">
                            <div className="flex gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleEdit(tradePartner)}
                                disabled={actionLoading}
                              >
                                <FiEdit />
                              </Button>
                              {/* <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDelete(customer.id)}
                                disabled={actionLoading}
                              >
                                <FiTrash2 />
                              </Button> */}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center">
                          No trade partner found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </ProtectedRoute>
  );
};

export default Customer;
