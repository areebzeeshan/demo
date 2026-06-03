"use client";
import ProtectedRoute from "../../../components/templates/ProtectedRoute";
import React, { useState, useEffect } from "react";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { Button } from "../../../components/ui/button";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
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
  getDocs,
  query,
  orderBy,
  doc,
  updateDoc,
  deleteDoc,
  where,
} from "firebase/firestore";
import { LoadingSpinner } from "../../../components/loader/loadingSpinner";
import { Toaster, toast } from "sonner";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts, fetchTradePartners } from "../../../redux";

const Product = () => {
  const { data: products, loading, error: productsError } = useSelector((state) => state.products);
  const [editingId, setEditingId] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const dispatch = useDispatch();
  const { data: tradePartners, loading: partnersLoading } = useSelector((state) => state.tradePartners);
  const [formData, setFormData] = useState({
    description: "",
    packSize: "",
    manufacturer: "",
    brand: "",
    salesTax: "",
    salesTaxAmount: "",
    salePrice: "",
    purchasePrice: "",
    saleDiscount: "",
    purchaseDiscount: "",
    saleDiscountAmount: "",
    purchaseDiscountAmount: "",
  });

  useEffect(() => {
    dispatch(fetchTradePartners());
    dispatch(fetchProducts());
  }, [dispatch]);

  // Show error toast if there's an error fetching products
  useEffect(() => {
    if (productsError) {
      toast.error(productsError);
    }
  }, [productsError]);

  // Get manufacturers from Redux trade partners
  const manufacturersData = React.useMemo(() => {
    return tradePartners
      .filter(partner => partner.type === 'manufacturer')
      .map(({ id, name }) => ({ id, name }));
  }, [tradePartners]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const newData = { ...prev, [name]: value };

      if (name === "quantity" || name === "rate") {
        const quantity = name === "quantity" ? value : prev.quantity;
        const rate = name === "rate" ? value : prev.rate;
        if (quantity && rate) {
          newData.amount = (parseFloat(quantity) * parseFloat(rate)).toString();
        }
      }

      return newData;
    });
  };

  const handleSelectChange = (name, value) => {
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
        // Update existing product
        const docRef = doc(db, "products", editingId);
        await updateDoc(docRef, formData);
        toast.success("Product updated successfully!");
        setEditingId(null);
      } else {
        // Add new product
        await addDoc(collection(db, "products"), formData);
        toast.success("Product added successfully!");
      }
      // Clear form
      setFormData({
        description: "",
        packSize: "",
        manufacturer: "",
        brand: "",
        salesTax: "",
        salesTaxAmount: "",
        salePrice: "",
        purchasePrice: "",
        saleDiscount: "",
        purchaseDiscount: "",
        saleDiscountAmount: "",
        purchaseDiscountAmount: "",
      });
      dispatch(fetchProducts());
    } catch (error) {
      console.error("Error saving product:", error);
      toast.error(
        editingId ? "Error updating product" : "Error adding product"
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setFormData({
      description: product.description || "",
      packSize: product.packSize || "",
      manufacturer: product.manufacturer || "",
      brand: product.brand || "",
      salesTax: product.salesTax || "",
      salesTaxAmount: product.salesTaxAmount || "",
      salePrice: product.salePrice || "",
      purchasePrice: product.purchasePrice || "",
      saleDiscount: product.saleDiscount || "",
      purchaseDiscount: product.purchaseDiscount || "",
      saleDiscountAmount: product.saleDiscountAmount || "",
      purchaseDiscountAmount: product.purchaseDiscountAmount || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({
      description: "",
      packSize: "",
      manufacturer: "",
      brand: "",
      salesTax: "",
      salesTaxAmount: "",
      salePrice: "",
      purchasePrice: "",
      saleDiscount: "",
      purchaseDiscount: "",
      saleDiscountAmount: "",
      purchaseDiscountAmount: "",
    });
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        setActionLoading(true);
        await deleteDoc(doc(db, "products", id));
        toast.success("Product deleted successfully!");
        dispatch(fetchProducts());
      } catch (error) {
        console.error("Error deleting product:", error);
        toast.error("Error deleting product");
      } finally {
        setActionLoading(false);
      }
    }
  };

  return (
    <ProtectedRoute>
      <div className="p-6">
        <Toaster position="top-right" />
        <h1 className="text-2xl font-semibold mb-4">Product Setup</h1>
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
                    {/* Basic Information */}
                    <div>
                      <h2 className="text-lg font-bold mb-4">
                        Basic Information
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="description">Description</Label>
                          <Input
                            id="description"
                            name="description"
                            placeholder="Enter name / description of product"
                            value={formData.description}
                            onChange={handleInputChange}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="unit">Pack Size</Label>
                          <Input
                            id="packSize"
                            name="packSize"
                            type="text"
                            placeholder="Enter pack size"
                            value={formData.packSize}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Additional Information */}
                    <div>
                      <h2 className="text-lg font-bold mb-4">
                        Additional Information
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="manufacturer">Manufacturer</Label>
                          <Select
                            onValueChange={(value) =>
                              handleSelectChange("manufacturer", value)
                            }
                          >
                            <SelectTrigger>
                              <SelectValue
                                placeholder="Select manufacturer"
                                value={formData.manufacturer}
                              />
                            </SelectTrigger>
                            <SelectContent>
                              {manufacturersData.map((option) => (
                                <SelectItem key={option.id} value={option.name}>
                                  {option.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="brand">Brand</Label>
                          <Input
                            id="brand"
                            name="brand"
                            value={formData.brand}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Pricing Information */}
                    <div>
                      <h2 className="text-lg font-bold mb-4">
                        Pricing Information
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="salePrice">Sale Price</Label>
                          <Input
                            type="number"
                            id="salePrice"
                            name="salePrice"
                            value={formData.salePrice}
                            placeholder="E.g. 100"
                            onChange={handleInputChange}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="purchasePrice">Purchase Price</Label>
                          <Input
                            type="number"
                            id="purchasePrice"
                            name="purchasePrice"
                            value={formData.purchasePrice}
                            placeholder="E.g. 70"
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Discount Information */}
                    <div>
                      <h2 className="text-lg font-bold mb-4">
                        Discount Information
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="saleDiscount">
                            Sale Discount (%)
                          </Label>
                          <Input
                            type="number"
                            id="saleDiscount"
                            name="saleDiscount"
                            value={formData.saleDiscount}
                            onChange={handleInputChange}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="purchaseDiscount">
                            Purchase Discount (%)
                          </Label>
                          <Input
                            type="number"
                            id="purchaseDiscount"
                            name="purchaseDiscount"
                            value={formData.purchaseDiscount}
                            onChange={handleInputChange}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="saleDiscountAmount">
                            Sale Discount Amount
                          </Label>
                          <Input
                            type="number"
                            id="saleDiscountAmount"
                            name="saleDiscountAmount"
                            value={formData.saleDiscountAmount}
                            onChange={handleInputChange}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="purchaseDiscountAmount">
                            Purchase Discount Amount
                          </Label>
                          <Input
                            type="number"
                            id="purchaseDiscountAmount"
                            name="purchaseDiscountAmount"
                            value={formData.purchaseDiscountAmount}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <div className="flex justify-end gap-2 mt-6">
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
                        {actionLoading ? (
                          <LoadingSpinner className="mr-2 h-4 w-4" />
                        ) : null}
                        {editingId ? "Update Product" : "Save Product"}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </form>

            {/* Products Table */}
            <Card className="mt-8">
              <CardContent className="p-6">
                <h2 className="text-lg font-bold mb-4">Products List</h2>
                {loading ? (
                  <div className="flex justify-center items-center py-4">
                    <LoadingSpinner />
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Description</TableHead>
                        <TableHead>Pack Size</TableHead>
                        <TableHead>Sale Price</TableHead>
                        <TableHead>Purchase Price</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {products ? (
                        products.map((product) => (
                          <TableRow key={product.id}>
                            <TableCell>{product.description || "N/A"}</TableCell>
                            <TableCell>{product.packSize || "N/A"}</TableCell>
                            <TableCell>{product.salePrice || "N/A"}</TableCell>
                            <TableCell>{product.purchasePrice || "N/A"}</TableCell>
                            <TableCell className="flex justify-end">
                              <div className="flex gap-2">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleEdit(product)}
                                  disabled={actionLoading}
                                >
                                  <FiEdit />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleDelete(product.id)}
                                  disabled={actionLoading}
                                >
                                  <FiTrash2 />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center">
                            No product found
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </ProtectedRoute>
  );
};

export default Product;
