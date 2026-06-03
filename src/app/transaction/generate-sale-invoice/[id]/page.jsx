"use client";

import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  updateDoc,
  where
} from "firebase/firestore";
import moment from "moment";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ConfirmationDialog from "../../../../components/dialogs/confirmationDialog";
import { db } from "../../../../config/firebase";
import GenerateInvoicePage from "../page";

export default function EditInvoicePage() {
  const router = useRouter();
  const { id } = useParams();
  const [invoiceData, setInvoiceData] = useState(null);
  const [showDialog, setShowDialog] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);
  const [originalInvoice, setOriginalInvoice] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        const docRef = doc(db, "invoices", id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setInvoiceData(data);
          setOriginalInvoice(data);
        }
      } catch (error) {
        console.error("Error fetching invoice:", error);
        toast.error("Error fetching invoice data");
      }
    };

    if (id) {
      fetchInvoice();
    }
  }, [id]);

  useEffect(() => {
    console.log("Original invoice: ", originalInvoice);
    console.log("invoice Data: ", invoiceData);
  }, [originalInvoice, invoiceData]);

  const calculateTotal = (products) => {
    return products.reduce((sum, product) => sum + parseFloat(product.amount || 0), 0).toFixed(2);
  };

  const handleUpdate = async () => {
    try {
      setLoading(true);
      // First update the main invoice
      const docRef = doc(db, "invoices", id);
      await updateDoc(docRef, {
        ...invoiceData,
        products: invoiceData.products.map((product) => ({
          ...product,
          amount: parseFloat(product.amount || 0),
          quantity: parseFloat(product.quantity || 0),
          rate: parseFloat(product.rate || 0),
        })),
        totalAmount: parseFloat(calculateTotal(invoiceData.products)),
        updatedAt: moment().toDate(),
      });

      // Handle products and inventory updates
      const updatePromises = invoiceData.products.map(async (product) => {
        if (!product.productId) return;

        const quantity = parseFloat(product.quantity || 0);
        const amount = parseFloat(product.amount || 0);
        const rate = parseFloat(product.rate || 0);

        // Find existing sale record
        const salesQuery = query(
          collection(db, "sales"),
          where("challanNo", "==", invoiceData.invoiceNo),
          where("productId", "==", product.productId)
        );
        const salesSnapshot = await getDocs(salesQuery);

        // Get the original product data to calculate the difference
        const originalProduct = originalInvoice.products.find(p => p.productId === product.productId);
        const originalQuantity = parseFloat(originalProduct?.quantity || 0);
        const originalAmount = parseFloat(originalProduct?.amount || 0);
        const quantityDifference = quantity - originalQuantity;
        const amountDifference = amount - originalAmount;

        // Update inventory in lists collection
        const listsQuery = query(
          collection(db, "lists"),
          where("productId", "==", product.productId)
        );
        const listsSnapshot = await getDocs(listsQuery);
        
        let updatedSales = {
          quantity: quantityDifference,
          amount: amountDifference,
        };

        if (!listsSnapshot.empty) {
          const existingData = listsSnapshot.docs[0].data();
          const docRef = listsSnapshot.docs[0].ref;
          
          const existingSalesQuantity = parseFloat(existingData.sales?.quantity || 0);
          const existingSalesAmount = parseFloat(existingData.sales?.amount || 0);
          const existingRemainingQty = parseFloat(existingData.remainingQty || 0);
          
          updatedSales = {
            quantity: existingSalesQuantity + quantityDifference,
            amount: existingSalesAmount + amountDifference,
          };

          const newRemainingQty = existingRemainingQty - quantityDifference;

          await updateDoc(docRef, {
            sales: updatedSales,
            remainingQty: newRemainingQty,
          });
        } else {
          // Create new inventory entry with initial values
          await addDoc(collection(db, "lists"), {
            productId: product.productId,
            productDescription: product.productDescription,
            remainingQty: -quantity, // Negative because it's a sale
            sales: {
              quantity: quantity,
              amount: amount
            },
            purchases: {
              quantity: 0,
              amount: 0
            }
          });
        }

        // Update or create sale record
        const productData = {
          productDescription: product.productDescription,
          productId: product.productId,
          customer: invoiceData.customer,
          challanNo: invoiceData.invoiceNo,
          date: invoiceData.date,
          orderDate: invoiceData.orderDate || moment().format("DD-MM-YYYY"),
          orderNo: invoiceData.orderNo,
          quantity: quantity,
          rate: rate,
          packSize: product.packSize,
          amount: amount,
          mfgDate: product.mfgDate,
          expDate: product.expDate,
          batchNo: product.batchNo,
        };

        if (!salesSnapshot.empty) {
          // Update existing sale record
          return updateDoc(salesSnapshot.docs[0].ref, productData);
        } else {
          // Create new sale record if it doesn't exist
          return addDoc(collection(db, "sales"), productData);
        }
      });

      await Promise.all(updatePromises.filter(Boolean));

      toast.success("Invoice updated successfully");
      router.push("/reports/sale-invoice");
    } catch (error) {
      console.error("Error updating invoice:", error);
      toast.error(error.message || "Error updating invoice");
    } finally {
      setLoading(false);
    }
  };

  const onSaveClick = () => {
    setShowDialog(true);
  };

  if (!invoiceData) return null;

  return (
    <>
      <GenerateInvoicePage
        initialData={invoiceData}
        setEditInvoiceData={setInvoiceData}
        isEdit={true}
        onSaveClick={onSaveClick}
        setIsFormValid={setIsFormValid}
        updateLoading={loading}
      />

      <ConfirmationDialog
        showDialog={showDialog}
        setShowDialog={setShowDialog}
        handleUpdate={handleUpdate}
        title={"Update Invoice"}
        description={"Are you sure you want to update the invoice?"}
      />
    </>
  );
}
