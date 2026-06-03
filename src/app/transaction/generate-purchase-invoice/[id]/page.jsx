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
import { useDispatch, useSelector } from "react-redux";
import { fetchPurchaseInvoices } from "../../../../redux";

export default function EditInvoicePage() {
  const router = useRouter();
  const { id } = useParams();
  const [invoiceData, setInvoiceData] = useState(null);
  const [showDialog, setShowDialog] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);
  const [originalInvoice, setOriginalInvoice] = useState(null);
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  // Get data from Redux store
  const { data: purchaseInvoices, loading: purchaseInvoiceLoading, error: purchaseInvoiceError } = useSelector(
    (state) => state.purchaseInvoices
  );

  useEffect(() => {
    if (id) {
      dispatch(fetchPurchaseInvoices());
    }
  }, [id, dispatch]);

  // Handle data when it's loaded
  useEffect(() => {
    if (purchaseInvoices && purchaseInvoices.length > 0 && id) {
      const invoice = purchaseInvoices.find((inv) => inv.id === id);
      if (invoice) {
        setInvoiceData(invoice);
        setOriginalInvoice(invoice);
      } else {
        console.error("Invoice not found");
        toast.error("Invoice not found");
      }
    }
  }, [purchaseInvoices, id]);

  

  useEffect(() => {
    console.log("Original invoice");
    console.log("invoice Data: ", invoiceData);
  }, [originalInvoice, invoiceData]);

  // update function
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
        taxAmount: parseFloat(invoiceData.taxAmount || 0),
        advanceAmount: parseFloat(invoiceData.advanceAmount || 0),
        netPayable: parseFloat(invoiceData.netPayable || 0),
        updatedAt: moment().toDate(),
      });

      // Handle products and inventory updates
      const updatePromises = invoiceData.products.map(async (product) => {
        if (!product.productId) return;

        const quantity = parseFloat(product.quantity || 0);
        const amount = parseFloat(product.amount || 0);
        const rate = parseFloat(product.rate || 0);

        // Find existing purchase record
        const purchaseQuery = query(
          collection(db, "purchases"),
          where("challanNo", "==", invoiceData.invoiceNo),
          where("productId", "==", product.productId)
        );
        const purchaseSnapshot = await getDocs(purchaseQuery);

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
        
        let updatedPurchases = {
          quantity: quantityDifference,
          amount: amountDifference,
        };

        if (!listsSnapshot.empty) {
          const existingData = listsSnapshot.docs[0].data();
          const docRef = listsSnapshot.docs[0].ref;
          
          const existingPurchasesQuantity = parseFloat(existingData.purchases?.quantity || 0);
          const existingPurchasesAmount = parseFloat(existingData.purchases?.amount || 0);
          const existingRemainingQty = parseFloat(existingData.remainingQty || 0);
          
          updatedPurchases = {
            quantity: existingPurchasesQuantity + quantityDifference,
            amount: existingPurchasesAmount + amountDifference,
          };

          const newRemainingQty = existingRemainingQty + quantityDifference;

          await updateDoc(docRef, {
            purchases: updatedPurchases,
            remainingQty: newRemainingQty,
          });
        } else {
          // Create new inventory entry with initial values
          await addDoc(collection(db, "lists"), {
            productId: product.productId,
            productDescription: product.productDescription,
            remainingQty: quantity, // Positive because it's a purchase
            purchases: {
              quantity: quantity,
              amount: amount
            },
            sales: {
              quantity: 0,
              amount: 0
            }
          });
        }

        // Update or create purchase record
        const productData = {
          productDescription: product.productDescription,
          productId: product.productId,
          supplier: invoiceData.customer,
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

        if (!purchaseSnapshot.empty) {
          // Update existing purchase record
          return updateDoc(purchaseSnapshot.docs[0].ref, productData);
        } else {
          // Create new purchase record if it doesn't exist
          return addDoc(collection(db, "purchases"), productData);
        }
      });

      await Promise.all(updatePromises.filter(Boolean));

      toast.success("Invoice updated successfully");
      router.push("/reports/purchase-invoice");
    } catch (error) {
      console.error("Error updating invoice:", error);
      toast.error(error.message || "Error updating invoice");
    } finally {
      setLoading(false);
    }
  };

  const calculateTotal = (products) => {
    return products
      .reduce((sum, product) => sum + (parseFloat(product.amount) || 0), 0)
      .toFixed(2);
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
