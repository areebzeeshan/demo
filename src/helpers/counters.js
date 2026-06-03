import { db } from "../config/firebase";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";

const generateChallanNo = async (increment = false) => {
  try {
    const counterRef = doc(db, "counters", "challanNo");
    const counterDoc = await getDoc(counterRef);
    let currentNumber;

    if (!counterDoc.exists()) {
      await setDoc(counterRef, { currentNumber: 1 });
      currentNumber = 1;
    } else {
      currentNumber = counterDoc.data().currentNumber;
      if (increment) {
        await updateDoc(counterRef, {
          currentNumber: currentNumber + 1,
        });
      }
    }

    const formattedNumber = String(currentNumber).padStart(5, "0");
    return `${formattedNumber}`;
  } catch (error) {
    console.error("Error generating challan number:", error);
    toast.error("Error generating challan number");
    return "DC-ERROR";
  }
};

const generateInvoiceNo = async (increment = false) => {
  try {
    const counterRef = doc(db, "counters", "invNo");
    const counterDoc = await getDoc(counterRef);
    let currentNumber;

    if (!counterDoc.exists()) {
      await setDoc(counterRef, { currentNumber: 1 });
      currentNumber = 1;
    } else {
      currentNumber = counterDoc.data().currentNumber;
      if (increment) {
        await updateDoc(counterRef, {
          currentNumber: currentNumber + 1,
        });
      }
    }

    const formattedNumber = String(currentNumber).padStart(5, "0");
    return `INV-${formattedNumber}`;
  } catch (error) {
    console.error("Error generating INV number:", error);
    toast.error("Error generating INV number", {
      position: "top-right",
    });
    return "INV-ERROR";
  }
};

export { generateChallanNo, generateInvoiceNo };
