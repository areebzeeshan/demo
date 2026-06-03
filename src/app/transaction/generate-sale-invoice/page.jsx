"use client";

import InvoiceLayout from "../../../components/invoiceLayout/page";
import { LoadingSpinner } from "../../../components/loader/loadingSpinner";
import { NTNnumber } from "../../../components/sampleData/data";
import { Button } from "../../../components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { db } from "../../../config/firebase";
import {
  collection,
  getDocs,
  addDoc,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  query,
  where,
  orderBy,
  deleteDoc,
} from "firebase/firestore";
import { useEffect, useState, useMemo } from "react";
import { FaPlus, FaTrash } from "react-icons/fa";
import moment from "moment";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts } from "../../../redux/slices/productsSlice";
import { fetchTradePartners } from "../../../redux/slices/tradePartnersSlice";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { useRouter } from "next/navigation";
import { toast, Toaster } from "sonner";
import {
  generateChallanNo,
  generateInvoiceNo,
} from "../../../helpers/counters";
import ConfirmationDialog from "../../../components/dialogs/confirmationDialog";
import { fetchSales } from "../../../redux";

export default function GenerateInvoicePage({
  initialData,
  isEdit,
  onSaveClick,
  setIsFormValid,
  setEditInvoiceData,
  updateLoading,
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [deletingItems, setDeletingItems] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // Redux state
  const dispatch = useDispatch();
  const {
    data: allProducts,
    loading: productsLoading,
    error: productsError,
  } = useSelector((state) => state.products);
  const {
    data: allTradePartners,
    loading: tradePartnersLoading,
    error: tradePartnersError,
  } = useSelector((state) => state.tradePartners);
  const salesData = useSelector((state) => state.sales.data);

  // Filtered and sorted data
  const products = useMemo(() => {
    return [...(allProducts || [])].sort((a, b) =>
      a.description.localeCompare(b.description)
    );
  }, [allProducts]);

  const customers = useMemo(() => {
    return (allTradePartners || []).filter(
      (partner) => partner.type === "customer"
    );
  }, [allTradePartners]);

  const [selectedProducts, setSelectedProducts] = useState(
    initialData?.products || [
      {
        id: 1,
        productId: "",
        productDescription: "",
        packSize: "",
        quantity: "",
        batchNo: "",
        mfgDate: "",
        expDate: "",
        rate: "",
        amount: "",
      },
    ]
  );
  const [invoiceType, setInvoiceType] = useState("sale");
  const [invoiceData, setInvoiceData] = useState(
    initialData || {
      invoiceNo: "",
      date: moment().format("DD-MM-YYYY"),
      customer: "",
      customerId: "",
      orderNo: "",
      orderDate: moment().format("DD-MM-YYYY"),
    }
  );
  const [showDialog, setShowDialog] = useState(false);

  useEffect(() => {
    const initialize = async () => {
      try {
        // Fetch products and trade partners if not already loaded
        await Promise.all([
          dispatch(fetchProducts()),
          dispatch(fetchTradePartners()),
          dispatch(fetchSales()),
        ]);
      } catch (error) {
        console.error("Error initializing:", error);
        toast.error("Error initializing page", {
          description: error.message,
        });
      } finally {
        setLoading(false);
      }
    };

    initialize();
  }, [dispatch]);

  // Handle loading and error states
  useEffect(() => {
    if (productsError || tradePartnersError) {
      toast.error("Error loading data", {
        description: productsError || tradePartnersError,
      });
    }
  }, [productsError, tradePartnersError]);

  // Update loading state based on Redux states
  useEffect(() => {
    setLoading(productsLoading || tradePartnersLoading);
  }, [productsLoading, tradePartnersLoading]);

  useEffect(() => {
    const updateInvoiceNumber = async () => {
      try {
        const invoiceNo = isEdit
          ? invoiceData.invoiceNo
          : await generateInvoiceNo();
        setInvoiceData((prev) => ({
          ...prev,
          invoiceNo,
        }));
      } catch (error) {
        console.error("Error generating invoice number:", error);
        toast.error("Error generating invoice number", {
          position: "top-right",
        });
      }
    };

    updateInvoiceNumber();
  }, []);

  useEffect(() => {
    // Check form validity
    const isValid = validateForm();
    if (setIsFormValid) {
      setIsFormValid(isValid);
    }
  }, [invoiceData, selectedProducts]);

  useEffect(() => {
    if (isEdit && setEditInvoiceData) {
      // Update the editInvoiceData with new calculations
      setEditInvoiceData((prev) => ({
        ...prev,
        products: selectedProducts,
        totalAmount: selectedProducts
          .reduce((sum, product) => sum + (parseFloat(product.amount) || 0), 0)
          .toFixed(2),
      }));
    }
  }, [selectedProducts, isEdit, setEditInvoiceData]);

  const validateForm = () => {
    // Check if invoice data fields are filled
    const invoiceFields = Object.values(invoiceData).every(
      (field) => field !== ""
    );

    // Check if all products have required fields filled
    const productsFields = selectedProducts.every((product) => {
      return (
        product.productId && product.quantity && product.rate && product.amount
      );
    });

    return invoiceFields && productsFields;
  };

  const handleInvoiceDataChange = (e) => {
    const { name, value } = e.target;
    // Convert date inputs to DD-MM-YYYY format
    if (name === "date" || name === "orderDate") {
      const formattedDate = value ? moment(value).format("DD-MM-YYYY") : "";
      setInvoiceData((prev) => ({
        ...prev,
        [name]: formattedDate,
      }));
      if (isEdit) {
        setEditInvoiceData((prev) => ({
          ...prev,
          [name]: formattedDate,
        }));
      }
    } else {
      setInvoiceData((prev) => ({
        ...prev,
        [name]: value,
      }));
      if (isEdit) {
        setEditInvoiceData((prev) => ({
          ...prev,
          [name]: value,
        }));
      }
    }
  };

  const handleProductChange = (index, field, value) => {
    setSelectedProducts((prevProducts) => {
      const updatedProducts = [...prevProducts];

      if (field === "productDescription") {
        const selectedProduct = products.find((p) => p.description === value);
        if (selectedProduct) {
          updatedProducts[index] = {
            ...updatedProducts[index],
            productDescription: value,
            productId: selectedProduct.id,
            packSize: selectedProduct.packSize || "",
            rate: selectedProduct.salePrice || "",
          };
        } else {
          updatedProducts[index] = {
            ...updatedProducts[index],
            productDescription: value,
          };
        }
      } else if (field === "mfgDate" || field === "expDate") {
        const formattedDate = value ? moment(value).format("DD-MM-YYYY") : "";
        updatedProducts[index] = {
          ...updatedProducts[index],
          [field]: formattedDate,
        };
      } else {
        updatedProducts[index] = {
          ...updatedProducts[index],
          [field]: value,
        };
      }

      if (field === "quantity" || field === "rate") {
        const quantity =
          field === "quantity" ? value : updatedProducts[index].quantity;
        const rate = field === "rate" ? value : updatedProducts[index].rate;
        if (quantity && rate) {
          updatedProducts[index].amount = (
            parseFloat(quantity) * parseFloat(rate)
          ).toFixed(2);
        }
      }

      // Update both selected products and initial data
      if (isEdit) {
        setEditInvoiceData((prev) => ({
          ...prev,
          products: updatedProducts,
          totalAmount: updatedProducts
            .reduce(
              (sum, product) => sum + (parseFloat(product.amount) || 0),
              0
            )
            .toFixed(2),
        }));
      }

      return updatedProducts;
    });
  };

  const addProductRow = () => {
    const newProduct = {
      id: selectedProducts.length + 1,
      productId: "",
      productDescription: "",
      packSize: "",
      quantity: "",
      batchNo: "",
      mfgDate: "",
      expDate: "",
      rate: "",
      amount: "",
    };

    const updatedProducts = [...selectedProducts, newProduct];
    setSelectedProducts(updatedProducts);

    // Update initial data in edit mode
    if (isEdit) {
      setEditInvoiceData((prev) => ({
        ...prev,
        products: updatedProducts,
        totalAmount: updatedProducts
          .reduce((sum, product) => sum + (parseFloat(product.amount) || 0), 0)
          .toFixed(2),
      }));
    }
  };

  const removeProductRow = async (index) => {
    if (selectedProducts.length === 1) return;

    setDeletingItems((prev) => ({ ...prev, [index]: true }));
    try {
      if (isEdit) {
        // Find the sales record for this product
        const saleRecord = salesData.find(
          (sale) =>
            sale.challanNo === invoiceData.invoiceNo &&
            sale.productId === selectedProducts[index].productId
        );

        if (saleRecord) {

          // Delete the sales record from Firestore
          await deleteDoc(doc(db, "sales", saleRecord.id));
          toast.success("Product removed successfully");
        }
      }

      const updatedProducts = selectedProducts.filter((_, i) => i !== index);
      setSelectedProducts(updatedProducts);

      // Update initial data in edit mode
      if (isEdit) {
        setEditInvoiceData((prev) => ({
          ...prev,
          products: updatedProducts,
          totalAmount: updatedProducts
            .reduce(
              (sum, product) => sum + (parseFloat(product.amount) || 0),
              0
            )
            .toFixed(2),
        }));
      }
    } catch (error) {
      console.error("Error removing product:", error);
      toast.error("Error removing product");
    } finally {
      setDeletingItems((prev) => ({ ...prev, [index]: false }));
    }
  };

  const calculateTotal = () => {
    return selectedProducts
      .reduce((sum, product) => sum + (parseFloat(product.amount) || 0), 0)
      .toFixed(2);
  };

  const resetForm = async () => {
    try {
      const newInvoiceNo = await generateInvoiceNo();
      setInvoiceData({
        invoiceNo: newInvoiceNo,
        date: moment().format("DD-MM-YYYY"),
        customer: "",
        orderNo: "",
        orderDate: moment().format("DD-MM-YYYY"),
      });

      setSelectedProducts([
        {
          id: 1,
          productId: "",
          productDescription: "",
          packSize: "",
          quantity: "",
          batchNo: "",
          mfgDate: "",
          expDate: "",
          rate: "",
          amount: "",
        },
      ]);
    } catch (error) {
      console.error("Error generating new invoice number:", error);
      toast.error("Error generating new invoice number");
    }
  };

  const handleSave = async () => {
    if (!validateForm()) {
      toast.error("Please fill all required fields");
      return;
    }

    if (isEdit && onSaveClick) {
      // Update the editInvoiceData with new calculations
      setEditInvoiceData((prev) => ({
        ...prev,
        totalAmount: parseFloat(calculateTotal()),
      }));
      onSaveClick();
      return;
    }

    try {
      setSaving(true);

      const invoiceToSave = {
        ...invoiceData,
        type: invoiceType,
        products: selectedProducts.map((product) => ({
          ...product,
          amount: parseFloat(product.amount || 0),
          quantity: parseFloat(product.quantity || 0),
          rate: parseFloat(product.rate || 0),
        })),
        totalAmount: parseFloat(calculateTotal()),
        createdAt: moment().toDate(),
      };

      // First get all existing sales records for this invoice if we're editing
      let existingSalesMap = {};
      if (isEdit) {
        // Use Redux sales data instead of direct Firestore query
        const salesForThisInvoice = salesData.filter(
          (sale) => sale.challanNo === invoiceData.invoiceNo
        );
        salesForThisInvoice.forEach((sale) => {
          existingSalesMap[sale.productId] = {
            id: sale.id,
            ...sale,
          };
        });
      }

      // First save/update the main invoice
      if (isEdit) {
        const docRef = doc(db, "invoices", initialData.id);
        await updateDoc(docRef, {
          ...invoiceToSave,
          updatedAt: moment().toDate(),
        });
      } else {
        const invoiceCollectionRef = collection(db, "invoices");
        await addDoc(invoiceCollectionRef, invoiceToSave);
      }

      // Then handle individual products and inventory
      const productsCollectionRef = collection(db, "sales");

      const savePromises = selectedProducts.map(async (product) => {
        if (!product.productId) return;

        // Then save/update the sale record
        const productData = {
          productDescription: product.productDescription,
          productId: product.productId,
          customer: invoiceData.customer,
          customerId: invoiceData.customerId, // Add customer ID to the sale record
          challanNo: invoiceData.invoiceNo,
          date: invoiceData.date,
          orderDate: invoiceData.orderDate || moment().format("DD-MM-YYYY"),
          orderNo: invoiceData.orderNo,
          quantity: parseFloat(product.quantity || 0),
          rate: parseFloat(product.rate || 0),
          packSize: product.packSize,
          amount: parseFloat(product.amount || 0),
          mfgDate: product.mfgDate,
          expDate: product.expDate,
          batchNo: product.batchNo,
        };

        if (isEdit && existingSalesMap[product.productId]) {
          // Update existing record
          return updateDoc(
            doc(productsCollectionRef, existingSalesMap[product.productId].id),
            productData
          );
        } else {
          // Add new record
          return addDoc(productsCollectionRef, productData);
        }
      });

      await Promise.all([...savePromises]);
      if (!isEdit) {
        await generateInvoiceNo(true);
        await resetForm(); // Wait for resetForm to complete
      }

      toast.success(
        isEdit ? "Invoice updated successfully" : "Invoice saved successfully"
      );

      // Reset form after successful save
      if (!isEdit) {
        // No need to reset form again
      }
    } catch (error) {
      console.error("Error saving invoice:", error);
      toast.error("Error saving invoice");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveClick = () => {
    if (!validateForm()) {
      toast.error("Please fill all required fields");
      return;
    }
    setShowDialog(true);
  };

  const renderInvoiceForm = () => {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-6">
          <Card>
            <CardContent className="space-y-4 pt-6">
              <div className="space-y-2">
                <Label htmlFor="invoiceType">Invoice Type</Label>
                <Input
                  id="invoiceType"
                  name="invoiceType"
                  value={invoiceType}
                  disabled={true}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="invoiceNo">Invoice No</Label>
                <Input
                  id="invoiceNo"
                  name="invoiceNo"
                  value={invoiceData.invoiceNo}
                  onChange={handleInvoiceDataChange}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  name="date"
                  type="date"
                  value={
                    invoiceData.date
                      ? moment(invoiceData.date, "DD-MM-YYYY").format(
                          "YYYY-MM-DD"
                        )
                      : ""
                  }
                  onChange={handleInvoiceDataChange}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-4 pt-6">
              <div className="space-y-2">
                <Label htmlFor="customer">Customer</Label>
                <Select
                  value={invoiceData.customer}
                  onValueChange={(value) => {
                    const selectedCustomer = customers.find(
                      (c) => c.name === value
                    );
                    setInvoiceData((prev) => ({
                      ...prev,
                      customer: value,
                      customerId: selectedCustomer?.id || "",
                    }));
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select customer" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((item, index) => (
                      <SelectItem key={item.id} value={item.name}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="orderNo">Order No</Label>
                <Input
                  id="orderNo"
                  name="orderNo"
                  value={invoiceData.orderNo}
                  onChange={handleInvoiceDataChange}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="orderDate">Order Date</Label>
                <Input
                  id="orderDate"
                  name="orderDate"
                  type="date"
                  value={
                    invoiceData.orderDate
                      ? moment(invoiceData.orderDate, "DD-MM-YYYY").format(
                          "YYYY-MM-DD"
                        )
                      : ""
                  }
                  onChange={handleInvoiceDataChange}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-lg font-medium">Products</CardTitle>
            <Button onClick={addProductRow} className="flex items-center gap-2">
              <FaPlus size={12} /> Add Product
            </Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableCell>S.No.</TableCell>
                    <TableCell>Product Description</TableCell>
                    <TableCell>P.Size</TableCell>
                    <TableCell>Qty</TableCell>
                    <TableCell>Batch No</TableCell>
                    <TableCell>Mfg. Date</TableCell>
                    <TableCell>Exp. Date</TableCell>
                    <TableCell>Rate</TableCell>
                    <TableCell>Amount</TableCell>
                    <TableCell>Action</TableCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selectedProducts.map((product, index) => (
                    <TableRow key={index}>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>
                        <Select
                          value={product.productDescription}
                          onValueChange={(value) =>
                            handleProductChange(
                              index,
                              "productDescription",
                              value
                            )
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select product" />
                          </SelectTrigger>
                          <SelectContent>
                            {products.map((p, i) => (
                              <SelectItem key={i} value={p.description}>
                                {p.description}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <Input
                          type="text"
                          value={product.packSize}
                          readOnly
                          onChange={(e) =>
                            handleProductChange(
                              index,
                              "packSize",
                              e.target.value
                            )
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          value={product.quantity}
                          onChange={(e) =>
                            handleProductChange(
                              index,
                              "quantity",
                              e.target.value
                            )
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="text"
                          value={product.batchNo}
                          onChange={(e) =>
                            handleProductChange(
                              index,
                              "batchNo",
                              e.target.value
                            )
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="date"
                          value={
                            product.mfgDate
                              ? moment(product.mfgDate, "DD-MM-YYYY").format(
                                  "YYYY-MM-DD"
                                )
                              : ""
                          }
                          onChange={(e) =>
                            handleProductChange(
                              index,
                              "mfgDate",
                              e.target.value
                            )
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="date"
                          value={
                            product.expDate
                              ? moment(product.expDate, "DD-MM-YYYY").format(
                                  "YYYY-MM-DD"
                                )
                              : ""
                          }
                          onChange={(e) =>
                            handleProductChange(
                              index,
                              "expDate",
                              e.target.value
                            )
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          value={product.rate}
                          onChange={(e) =>
                            handleProductChange(index, "rate", e.target.value)
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Input type="number" value={product.amount} readOnly />
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeProductRow(index)}
                          disabled={
                            selectedProducts.length === 1 ||
                            deletingItems[index]
                          }
                          className="text-red-600 hover:text-red-800 hover:bg-red-100"
                        >
                          {deletingItems[index] ? (
                            <LoadingSpinner />
                          ) : (
                            <FaTrash />
                          )}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="mt-4 flex justify-end">
              <div className="text-xl">
                Total Amount:{" "}
                <span className="font-bold">PKR {calculateTotal()}</span>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-4">
              <Button
                onClick={() => {
                  const previewData = {
                    ...invoiceData,
                    type: invoiceType,
                    products: selectedProducts,
                    totalAmount: calculateTotal(),
                  };
                  const encodedData = encodeURIComponent(
                    JSON.stringify(previewData)
                  );
                  router.push(
                    `/transaction/preview-invoice?data=${encodedData}`
                  );
                }}
                variant="outline"
              >
                Preview
              </Button>
              <Button
                onClick={isEdit ? onSaveClick : handleSaveClick}
                disabled={saving || updateLoading}
              >
                {saving || updateLoading ? (
                  <>
                    <LoadingSpinner className="mr-2 h-4 w-4" />
                    {isEdit ? "Updating..." : "Saving..."}
                  </>
                ) : isEdit ? (
                  "Update Invoice"
                ) : (
                  "Save Invoice"
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center min-h-[200px]">
          <LoadingSpinner />
        </div>
      );
    }

    return (
      <div className="p-4">
        <h1 className="text-2xl font-semibold mb-2">NTN # {NTNnumber}</h1>
        <h1 className="text-4xl font-bold mb-8">Invoice</h1>
        {renderInvoiceForm()}
      </div>
    );
  };

  return (
    <>
      <Toaster />
      <div>
        <InvoiceLayout>{renderContent()}</InvoiceLayout>
      </div>
      <ConfirmationDialog
        showDialog={showDialog}
        setShowDialog={setShowDialog}
        handleUpdate={handleSave}
        title="Save Invoice"
        description="Are you sure you want to save this invoice?"
      />
    </>
  );
}
