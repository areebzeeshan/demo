"use client";

import ConfirmationDialog from "../../../components/dialogs/confirmationDialog";
import InvoiceLayout from "../../../components/invoiceLayout/page";
import { LoadingSpinner } from "../../../components/loader/loadingSpinner";
import { NTNnumber, taxRateOptions } from "../../../components/sampleData/data";
import { Button } from "../../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card";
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
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { db } from "../../../config/firebase";
import { generateChallanNo } from "../../../helpers/counters";
import {
  addDoc,
  collection,
  getDocs,
  orderBy,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import moment from "moment";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FaPlus, FaTrash } from "react-icons/fa";
import { toast, Toaster } from "sonner";

export default function GenerateInvoicePage({
  initialData,
  isEdit,
  onSaveClick,
  setIsFormValid,
  setEditInvoiceData,
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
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
  const [invoiceType, setInvoiceType] = useState("purchase");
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
  const [selectedTaxRate, setSelectedTaxRate] = useState(
    isEdit && initialData?.taxRate ? initialData.taxRate : "none"
  );
  const [selectedAdvanceRate, setSelectedAdvanceRate] = useState(
    isEdit && initialData?.advanceRate ? initialData.advanceRate : "none"
  );

  useEffect(() => {
    if (isEdit && initialData) {
      setSelectedTaxRate(initialData.taxRate || "none");
      setSelectedAdvanceRate(initialData.advanceRate || "none");
    }
  }, [isEdit, initialData]);

  const url = window.location.href;
  const urlPopItem = url.split("/").pop();

  useEffect(() => {
    const initialize = async () => {
      try {
        setLoading(true);
        // Fetch products
        const querySnapshot = await getDocs(
          query(collection(db, "products"), orderBy("description"))
        );
        const productsData = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setProducts(
          productsData.sort((a, b) =>
            a.description.localeCompare(b.description)
          )
        );

        // Fetch suppliers
        const suppliersSnapshot = await getDocs(
          query(
            collection(db, "tradePartners"),
            where("type", "==", "supplier"),
            orderBy("name")
          )
        );
        const suppliersData = suppliersSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setSuppliers(
          suppliersData.sort((a, b) => a.name.localeCompare(b.name))
        );
      } catch (error) {
        console.error("Error initializing:", error);
        toast.error("Error initializing page", {
          position: "top-right",
        });
      } finally {
        setLoading(false);
      }
    };

    initialize();
  }, []);

  useEffect(() => {
    const updateInvoiceNumber = async () => {
      try {
        const invoiceNo = isEdit
          ? invoiceData.invoiceNo
          : await generateChallanNo();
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
    // Debounced validation to prevent frequent re-renders
    const timeoutId = setTimeout(() => {
      const isValid = validateForm();
      if (setIsFormValid) {
        setIsFormValid(isValid);
      }
    }, 500); // Delay validation by 500ms

    return () => clearTimeout(timeoutId);
  }, [invoiceData, selectedProducts]);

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

  const updateEditInvoiceAmounts = (updatedProducts) => {
    if (isEdit && setEditInvoiceData) {
      const newTotal = updatedProducts
        .reduce((sum, product) => sum + (parseFloat(product.amount) || 0), 0)
        .toFixed(2);

      const newTaxAmount =
        selectedTaxRate === "none"
          ? 0
          : (parseFloat(newTotal) * parseFloat(selectedTaxRate)) / 100;

      const newAdvanceAmount =
        selectedAdvanceRate === "none"
          ? 0
          : (parseFloat(newTotal) * parseFloat(selectedAdvanceRate)) / 100;

      const newNetPayable = (
        parseFloat(newTotal) +
        parseFloat(newTaxAmount) +
        parseFloat(newAdvanceAmount)
      ).toFixed(2);

      setEditInvoiceData((prev) => ({
        ...prev,
        products: updatedProducts,
        totalAmount: parseFloat(newTotal),
        taxAmount: parseFloat(newTaxAmount),
        advanceAmount: parseFloat(newAdvanceAmount),
        netPayable: parseFloat(newNetPayable),
      }));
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
            rate: selectedProduct.purchasePrice || "",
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

      updateEditInvoiceAmounts(updatedProducts);
      return updatedProducts;
    });
  };

  const handleKeyPress = (e, index) => {
    // Check if it's the last input field in the row and Enter key is pressed
    if (e.key === "Enter") {
      e.preventDefault();
      const currentProduct = selectedProducts[index];

      // Check if the current row has required fields filled
      if (
        currentProduct.productId &&
        currentProduct.quantity &&
        currentProduct.rate
      ) {
        // If it's the last row, add a new row
        if (index === selectedProducts.length - 1) {
          addProductRow();
        }
      }
    }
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
    updateEditInvoiceAmounts(updatedProducts);
  };

  const removeProductRow = (index) => {
    if (selectedProducts.length > 1) {
      const updatedProducts = selectedProducts.filter((_, i) => i !== index);
      setSelectedProducts(updatedProducts);
      updateEditInvoiceAmounts(updatedProducts);
    }
  };

  const calculateTotal = () => {
    return selectedProducts
      .reduce((sum, product) => sum + (parseFloat(product.amount) || 0), 0)
      .toFixed(2);
  };

  const calculateTaxAmount = () => {
    const total = calculateTotal();
    if (selectedTaxRate === "none") return 0;
    return (total * parseFloat(selectedTaxRate)) / 100;
  };

  const calculateAdvanceAmount = () => {
    const total = calculateTotal();
    if (selectedAdvanceRate === "none") return 0;
    return (total * parseFloat(selectedAdvanceRate)) / 100;
  };

  const calculateNetPayable = () => {
    const total = calculateTotal();
    const taxAmount = calculateTaxAmount();
    const advanceAmount = calculateAdvanceAmount();
    return (total * 1 + taxAmount * 1 + advanceAmount * 1).toFixed(2);
  };

  const updateInvoiceNumber = async () => {
    try {
      const invoiceNo = isEdit
        ? invoiceData.invoiceNo
        : await generateChallanNo();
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

  const resetForm = () => {
    // First update the invoice number
    updateInvoiceNumber();

    // Then reset other form fields
    setInvoiceData((prev) => ({
      ...prev,
      date: moment().format("DD-MM-YYYY"),
      customer: "",
      orderNo: "",
      orderDate: moment().format("DD-MM-YYYY"),
    }));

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
  };

  const handleSave = async () => {
    if (!validateForm()) {
      toast.error("Please fill all required fields");
      return;
    }

    if (isEdit && onSaveClick) {
      // Update the editInvoiceData with new tax and advance calculations
      setEditInvoiceData((prev) => ({
        ...prev,
        taxRate: selectedTaxRate,
        advanceRate: selectedAdvanceRate,
        taxAmount: calculateTaxAmount(),
        advanceAmount: calculateAdvanceAmount(),
        netPayable: calculateNetPayable(),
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
        taxRate: selectedTaxRate,
        advanceRate: selectedAdvanceRate,
        taxAmount: parseFloat(calculateTaxAmount()),
        advanceAmount: parseFloat(calculateAdvanceAmount()),
        netPayable: parseFloat(calculateNetPayable()),
        createdAt: moment().toDate(),
      };

      // First save the main invoice
      const invoiceCollectionRef = collection(db, "invoices");
      await addDoc(invoiceCollectionRef, invoiceToSave);

      // Then handle individual products and inventory
      const productsCollectionRef = collection(db, "purchases");

      const savePromises = selectedProducts.map(async (product) => {

        const productData = {
          productDescription: product.productDescription,
          productId: product.productId,
          supplier: invoiceData.customer,
          customerId: invoiceData.customerId, // Add supplier ID to the purchase record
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

        return addDoc(productsCollectionRef, productData);
      });

      await Promise.all(savePromises);
      if (!isEdit) {
        await generateChallanNo(true);
      }

      toast.success(
        isEdit ? "Invoice updated successfully" : "Invoice saved successfully"
      );

      // Reset form after successful save
      resetForm();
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
                  disabled={true}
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
                <Label htmlFor="supplier">Supplier</Label>
                <Select
                  value={invoiceData.customer}
                  onValueChange={(value) => {
                    const selectedSupplier = suppliers.find(
                      (s) => s.name === value
                    );
                    setInvoiceData((prev) => ({
                      ...prev,
                      customer: value,
                      customerId: selectedSupplier?.id || "",
                    }));
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select supplier" />
                  </SelectTrigger>
                  <SelectContent>
                    {suppliers.map((item) => (
                      <SelectItem key={item.id} value={item.name}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="orderNo">Supplier Invoice No</Label>
                <Input
                  id="orderNo"
                  name="orderNo"
                  value={invoiceData.orderNo}
                  onChange={handleInvoiceDataChange}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="orderDate">Invoice Date</Label>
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
                    <TableRow key={product.id}>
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
                            {products.map((p) => (
                              <SelectItem key={p.id} value={p.description}>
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
                          className="focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                          className="focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                        <Input
                          type="number"
                          value={product.amount}
                          readOnly
                          onKeyPress={(e) => handleKeyPress(e, index)}
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeProductRow(index)}
                          disabled={selectedProducts.length === 1}
                          className="text-red-600 hover:text-red-800 hover:bg-red-100"
                        >
                          <FaTrash />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="mt-4 flex justify-end">
              <div className="w-[25%]">
                <div className="flex justify-between items-center">
                  <span className="text-right">Total Amount: </span>
                  <span className="font-bold">PKR {calculateTotal()}</span>
                </div>
                <div className="flex justify-between items-center gap-2 my-2">
                  <div className="flex justify-between items-center gap-2">
                    <span>Total S.Tax:</span>
                    <select
                      value={selectedTaxRate}
                      onChange={(e) => {
                        setSelectedTaxRate(e.target.value);
                        if (isEdit) {
                          const newTaxAmount =
                            e.target.value === "none"
                              ? 0
                              : (calculateTotal() *
                                  parseFloat(e.target.value)) /
                                100;
                          setEditInvoiceData((prev) => ({
                            ...prev,
                            taxRate: e.target.value,
                            taxAmount: newTaxAmount,
                            netPayable: (
                              parseFloat(calculateTotal()) +
                              newTaxAmount +
                              parseFloat(prev.advanceAmount || 0)
                            ).toFixed(2),
                          }));
                        }
                      }}
                      className="border rounded px-2 py-1"
                    >
                      {taxRateOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <span className="font-bold">
                    PKR{" "}
                    {isEdit
                      ? (
                          initialData?.taxAmount || calculateTaxAmount()
                        ).toFixed(2)
                      : calculateTaxAmount().toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center gap-2 my-2">
                  <div className="flex items-center gap-2">
                    <span>Advance:</span>
                    <select
                      value={selectedAdvanceRate}
                      onChange={(e) => {
                        setSelectedAdvanceRate(e.target.value);
                        if (isEdit) {
                          const newAdvanceAmount =
                            e.target.value === "none"
                              ? 0
                              : (calculateTotal() *
                                  parseFloat(e.target.value)) /
                                100;
                          setEditInvoiceData((prev) => ({
                            ...prev,
                            advanceRate: e.target.value,
                            advanceAmount: newAdvanceAmount,
                            netPayable: (
                              parseFloat(calculateTotal()) +
                              parseFloat(prev.taxAmount || 0) +
                              newAdvanceAmount
                            ).toFixed(2),
                          }));
                        }
                      }}
                      className="border rounded px-2 py-1"
                    >
                      {taxRateOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <span className="font-bold">
                    PKR{" "}
                    {isEdit
                      ? (
                          initialData?.advanceAmount || calculateAdvanceAmount()
                        ).toFixed(2)
                      : calculateAdvanceAmount().toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Net Payable: </span>
                  <span className="font-bold">
                    PKR{" "}
                    {isEdit
                      ? initialData?.netPayable || calculateNetPayable()
                      : calculateNetPayable()}
                  </span>
                </div>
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
                disabled={saving}
              >
                {saving ? (
                  <>
                    <LoadingSpinner className="mr-2 h-4 w-4" />
                    Saving...
                  </>
                ) : (
                  <>{isEdit ? "Update Invoice" : "Save Invoice"}</>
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
        <h1 className="text-4xl font-bold mb-8">Purchase Invoice</h1>
        {renderInvoiceForm()}
      </div>
    );
  };

  return (
    <>
      <Toaster />
      <div>
        {urlPopItem === "generate-purchase-invoice" ? (
          <>{renderContent()}</>
        ) : (
          <InvoiceLayout>
            <>{renderContent()}</>
          </InvoiceLayout>
        )}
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
