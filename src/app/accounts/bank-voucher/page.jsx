"use client";
import { format } from "date-fns";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  updateDoc
} from "firebase/firestore";
import { Loader2, Pencil } from "lucide-react";
import moment from "moment";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast, Toaster } from "sonner";
import MethodType from "../../../components/methodType/page";
import { status } from "../../../components/sampleData/data";
import Status from "../../../components/status/page";
import ProtectedRoute from "../../../components/templates/ProtectedRoute";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { RadioGroup, RadioGroupItem } from "../../../components/ui/radio-group";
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
import { fetchBankVouchers, fetchBanks, fetchTradePartners } from "../../../redux";

const BankVoucher = () => {
  const [loading, setLoading] = useState({
    fetch: false,
    submit: false,
    delete: null,
    update: false,
  });
  const [formData, setFormData] = useState({
    bank: "",
    date: format(new Date(), "yyyy-MM-dd"),
    status: "",
    debit: "",
    credit: "",
    tax: "",
    remarks: "",
    methodType: "",
    cheque: "",
    chequeNo: "",
    seller: "",
  });
  // Local state
  const [bankVoucherData, setBankVoucherData] = useState([]);
  const [selectedBankVoucher, setSelectedBankVoucher] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [manufacturers, setManufacturers] = useState([]);
  const [banksList, setBanksList] = useState([]);
  
  // Redux state
  const { data: bankVouchers = [], loading: bankVouchersLoading } = useSelector(
    (state) => state.bankVouchers?.data ? state.bankVouchers : { data: [], loading: false }
  );
  
  const { data: banks = [], loading: banksLoading } = useSelector(
    (state) => state.banks?.data ? state.banks : { data: [], loading: false }
  );
  
  const { data: tradePartners = [], loading: tradePartnersLoading } = useSelector(
    (state) => state.tradePartners?.data ? state.tradePartners : { data: [], loading: false }
  );
  const dispatch = useDispatch();

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    // Reset tax if debit/credit is cleared
    if ((name === "debit" || name === "credit") && value === "") {
      setFormData((prev) => ({ ...prev, [name]: value, tax: "" }));
      return;
    }

    // Validate tax amount
    if (name === "tax") {
      const numValue = parseFloat(value);
      const debitAmount = parseFloat(formData.debit) || 0;
      const creditAmount = parseFloat(formData.credit) || 0;
      const mainAmount = debitAmount || creditAmount;

      if (numValue < 0) {
        toast.error("Tax amount cannot be negative");
        return;
      }
      if (numValue > mainAmount) {
        toast.error("Tax amount cannot exceed the debit/credit amount");
        return;
      }
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const getTaxInputStyle = () => {
    const taxAmount = parseFloat(formData.tax) || 0;
    const debitAmount = parseFloat(formData.debit) || 0;
    const creditAmount = parseFloat(formData.credit) || 0;
    const mainAmount = debitAmount || creditAmount;

    if (mainAmount === 0) return "";
    const ratio = taxAmount / mainAmount;

    if (ratio > 0.8) return "border-yellow-500";
    if (ratio > 0.5) return "border-yellow-300";
    return "";
  };

  // Load initial data
  useEffect(() => {
    const loadInitialData = async () => {
      setLoading(prev => ({ ...prev, fetch: true }));
      try {
        // Fetch all required data
        await dispatch(fetchBankVouchers());
        const banksResult = await dispatch(fetchBanks());
        const tradePartnersResult = await dispatch(fetchTradePartners());
        
        // Process banks data
        if (banksResult.payload) {
          const banksData = banksResult.payload.map(bank => ({
            id: bank.id,
            ...bank
          }));
          setBanksList(banksData);
        }
        
        // Process trade partners data
        if (tradePartnersResult.payload) {
          const customersData = tradePartnersResult.payload
            .filter(partner => partner.type === 'customer')
            .map(partner => ({
              id: partner.id,
              ...partner
            }));
          
          const suppliersData = tradePartnersResult.payload
            .filter(partner => partner.type === 'supplier')
            .map(partner => ({
              id: partner.id,
              ...partner
            }));
            
          const manufacturersData = tradePartnersResult.payload
            .filter(partner => partner.type === 'manufacturer')
            .map(partner => ({
              id: partner.id,
              ...partner
            }));
            
          setCustomers(customersData);
          setSuppliers(suppliersData);
          setManufacturers(manufacturersData);
        }
        
      } catch (error) {
        console.error("Error loading initial data:", error);
        toast.error(`Error loading initial data: ${error.message}`);
      } finally {
        setLoading(prev => ({ ...prev, fetch: false }));
      }
    };
    
    loadInitialData();
  }, [dispatch]);

  // Update bank vouchers when Redux state changes
  useEffect(() => {
    if (bankVouchers && bankVouchers.length > 0) {
      const formattedVouchers = bankVouchers.map(item => ({
        id: item.id,
        ...item,
        date: item.date || format(new Date(), 'yyyy-MM-dd'),
        status: item.status || 'pending',
        methodType: item.methodType || '',
        bank: item.bank || '',
        seller: item.seller || '',
        debit: item.debit || '0',
        credit: item.credit || '0',
        tax: item.tax || '0',
        remarks: item.remarks || '',
        cheque: item.cheque || 'no',
        chequeNo: item.chequeNo || ''
      }));
      
      setBankVoucherData(formattedVouchers);
    } else {
      setBankVoucherData([]);
    }
  }, [bankVouchers]);

  // Process banks data when banks change
  useEffect(() => {
    if (banks && banks.length > 0) {
      const banksData = banks.map(bank => ({
        id: bank.id,
        ...bank
      }));
      setBanksList(banksData);
    } else {
      setBanksList([]);
    }
  }, [banks]);

  const fetchBankVoucher = async () => {
    if (!bankVouchers || bankVouchers.length === 0) return;
    
    const formattedVouchers = bankVouchers.map(item => ({
      id: item.id,
      ...item,
      // Ensure all required fields have default values
      date: item.date || format(new Date(), 'yyyy-MM-dd'),
      status: item.status || 'pending',
      methodType: item.methodType || '',
      bank: item.bank || '',
      seller: item.seller || '',
      debit: item.debit || '0',
      credit: item.credit || '0',
      tax: item.tax || '0',
      remarks: item.remarks || '',
      cheque: item.cheque || 'no',
      chequeNo: item.chequeNo || ''
    }));
    
    setBankVoucherData(formattedVouchers);
  };

  // Process trade partners data when tradePartners change
  useEffect(() => {
    if (tradePartners && tradePartners.length > 0) {
      const customersData = tradePartners
        .filter(partner => partner.type === 'customer')
        .map(partner => ({
          id: partner.id,
          ...partner
        }));
      
      const suppliersData = tradePartners
        .filter(partner => partner.type === 'supplier')
        .map(partner => ({
          id: partner.id,
          ...partner
        }));
        
      const manufacturersData = tradePartners
        .filter(partner => partner.type === 'manufacturer')
        .map(partner => ({
          id: partner.id,
          ...partner
        }));
        
      setCustomers(customersData);
      setSuppliers(suppliersData);
      setManufacturers(manufacturersData);
    } else {
      setCustomers([]);
      setSuppliers([]);
      setManufacturers([]);
    }
  }, [tradePartners]);

  const handleSumbit = async (e) => {
    e.preventDefault();

    // Validate required fields
    if (
      !formData.bank ||
      !formData.methodType ||
      !formData.seller ||
      !formData.status
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    // Validate tax amount
    const taxAmount = parseFloat(formData.tax) || 0;
    const debitAmount = parseFloat(formData.debit) || 0;
    const creditAmount = parseFloat(formData.credit) || 0;
    const mainAmount = debitAmount || creditAmount;

    if (taxAmount < 0) {
      toast.error("Tax amount cannot be negative");
      return;
    }
    if (taxAmount > mainAmount) {
      toast.error("Tax amount cannot exceed the debit/credit amount");
      return;
    }

    setLoading((prev) => ({ ...prev, submit: true }));
    try {
      await addDoc(collection(db, "bankVoucher"), formData);
      toast.success("Bank Voucher added successfully");
      await dispatch(fetchBankVouchers());
      setFormData({
        bank: "",
        date: format(new Date(), "yyyy-MM-dd"),
        status: "",
        debit: "",
        credit: "",
        tax: "",
        remarks: "",
        methodType: "",
        cheque: "",
        chequeNo: "",
        seller: "",
      });
    } catch (error) {
      toast.error("Error adding bank voucher");
      console.log("Error adding bank voucher:", error.message);
    } finally {
      setLoading((prev) => ({ ...prev, submit: false }));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this bank voucher?"))
      return;

    setLoading((prev) => ({ ...prev, delete: id }));
    try {
      await deleteDoc(doc(db, "bankVoucher", id));
      toast.success("Bank Voucher deleted successfully");
      await dispatch(fetchBankVouchers());
    } catch (error) {
      toast.error("Error deleting bank voucher");
    } finally {
      setLoading((prev) => ({ ...prev, delete: null }));
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();

    // Validate required fields
    if (
      !formData.bank ||
      !formData.methodType ||
      !formData.seller ||
      !formData.status
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    // Validate tax amount
    const taxAmount = parseFloat(formData.tax) || 0;
    const debitAmount = parseFloat(formData.debit) || 0;
    const creditAmount = parseFloat(formData.credit) || 0;
    const mainAmount = debitAmount || creditAmount;

    if (taxAmount < 0) {
      toast.error("Tax amount cannot be negative");
      return;
    }
    if (taxAmount > mainAmount) {
      toast.error("Tax amount cannot exceed the debit/credit amount");
      return;
    }

    setLoading((prev) => ({ ...prev, update: true }));
    try {
      if (!selectedBankVoucher) return;
      await updateDoc(doc(db, "bankVoucher", selectedBankVoucher.id), formData);
      toast.success("Bank Voucher updated successfully");
      setFormData({
        bank: "",
        date: format(new Date(), "yyyy-MM-dd"),
        status: "",
        debit: "",
        credit: "",
        tax: "",
        remarks: "",
        methodType: "",
        cheque: "",
        chequeNo: "",
        seller: "",
      });
      await dispatch(fetchBankVouchers());
      setSelectedBankVoucher(null);
      setIsEditing(false);
    } catch (error) {
      toast.error("Error updating bank voucher");
    } finally {
      setLoading((prev) => ({ ...prev, update: false }));
    }
  };

  const getTradePartnerName = (id) => {
    const tradePartner = tradePartners.find((partner) => partner.id === id);
    return tradePartner ? tradePartner.name : "";
  };

  const handleMethodTypeChange = (value) => {
    // Reset form data for the method type
    setFormData((prevState) => ({
      ...prevState,
      methodType: value,
      seller: "",
      debit: value === "bank-receiving" ? "0" : "",
      credit: value === "bank-payment" ? "0" : "",
      tax: "",
    }));

    // Filter trade partners based on method type
    if (tradePartners && tradePartners.length > 0) {
      if (value === "bank-receiving") {
        // Show only customers for bank receiving
        const customersData = tradePartners
          .filter(partner => partner.type === 'customer')
          .map(partner => ({
            id: partner.id,
            ...partner
          }));
        setCustomers(customersData);
        setSuppliers([]);
        setManufacturers([]);
      } else if (value === "bank-payment") {
        // Show suppliers and manufacturers for bank payment
        const suppliersData = tradePartners
          .filter(partner => partner.type === 'supplier')
          .map(partner => ({
            id: partner.id,
            ...partner
          }));
          
        const manufacturersData = tradePartners
          .filter(partner => partner.type === 'manufacturer')
          .map(partner => ({
            id: partner.id,
            ...partner
          }));
          
        setSuppliers(suppliersData);
        setManufacturers(manufacturersData);
        setCustomers([]);
      }
    }
  };

  const handleChequeChange = (value) => {
    setFormData((prevState) => ({
      ...prevState,
      cheque: value,
    }));
  };

  const handleSellerChange = (value) => {
    setFormData((prevState) => ({
      ...prevState,
      seller: value,
    }));
  };

  const startEditing = (bankVoucher) => {
    setSelectedBankVoucher(bankVoucher);
    // Determine which field (debit/credit) has a value
    const hasDebit = parseFloat(bankVoucher.debit) > 0;
    const hasCredit = parseFloat(bankVoucher.credit) > 0;

    setFormData({
      bank: bankVoucher.bank,
      date: bankVoucher.date,
      status: bankVoucher.status,
      debit:
        bankVoucher.methodType === "bank-receiving"
          ? "0"
          : bankVoucher.debit || "",
      credit:
        bankVoucher.methodType === "bank-payment"
          ? "0"
          : bankVoucher.credit || "",
      tax: bankVoucher.tax || "",
      remarks: bankVoucher.remarks,
      methodType: bankVoucher.methodType,
      cheque: bankVoucher.cheque,
      chequeNo: bankVoucher.chequeNo,
      seller: bankVoucher.seller,
    });
    setIsEditing(true);
  };

  const formatCurrency = (value) => {
    if (!value || isNaN(value)) return "0.00";
    return parseFloat(value).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  if (loading.fetch || bankVouchersLoading || banksLoading || tradePartnersLoading) {
    return (
      <ProtectedRoute>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Loading bank vouchers...</span>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <Toaster position="top-right" />
      <div className="container mx-auto p-6">
        <h1 className="text-3xl font-bold mb-4">Bank Voucher</h1>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <form onSubmit={isEditing ? handleEdit : handleSumbit}>
            <div className="mb-4">
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Method Type
                <span className="text-red-500 ml-1">*</span>
              </label>
              <RadioGroup
                value={formData.methodType}
                onValueChange={handleMethodTypeChange}
                className="flex gap-3 items-center"
                required
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="bank-receiving" id="bank-receiving" />
                  <Label htmlFor="bank-receiving">Bank Receiving</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="bank-payment" id="bank-payment" />
                  <Label htmlFor="bank-payment">Bank Payment</Label>
                </div>
              </RadioGroup>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* seller Selection based on Method Type */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">
                  {formData.methodType === "bank-receiving"
                    ? "Customer"
                    : "Manufacturer / Supplier"}
                  <span className="text-red-500 ml-1">*</span>
                </label>
                <Select
                  value={formData.seller}
                  onValueChange={handleSellerChange}
                  disabled={!formData.methodType}
                >
                  <SelectTrigger>
                    <SelectValue
                      placeholder={
                        formData.methodType === "bank-receiving"
                          ? "Select customer"
                          : "Select Manufacturer / Supplier"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {formData.methodType === "bank-receiving" ? (
                      // Show customers for bank receiving in ascending order
                      [...customers]
                        .sort((a, b) => a.name.localeCompare(b.name))
                        .map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.name}
                          </SelectItem>
                        ))
                    ) : (
                      // Show suppliers and manufacturers for bank payment in ascending order
                      <>
                        {[...suppliers]
                          .sort((a, b) => a.name.localeCompare(b.name))
                          .map((item) => (
                            <SelectItem key={item.id} value={item.id}>
                              {item.name}
                            </SelectItem>
                          ))}
                        {[...manufacturers]
                          .sort((a, b) => a.name.localeCompare(b.name))
                          .map((item) => (
                            <SelectItem key={item.id} value={item.id}>
                              {item.name}
                            </SelectItem>
                          ))}
                      </>
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">
                  Bank
                  <span className="text-red-500 ml-1">*</span>
                </label>
                <Select
                  value={formData.bank}
                  onValueChange={(value) =>
                    setFormData({ ...formData, bank: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select bank" />
                  </SelectTrigger>
                  <SelectContent>
                    {banksList.length > 0 ? (
                      banksList.map((bank) => (
                        <SelectItem key={bank.id} value={bank.bankName}>
                          {bank.bankName}
                        </SelectItem>
                      ))
                    ) : (
                      <div className="p-2 text-sm text-gray-500">
                        No banks found
                      </div>
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div className="mb-4">
                <label
                  className={`block text-sm font-medium ${
                    formData.methodType === "bank-receiving"
                      ? "text-gray-400"
                      : "text-gray-700"
                  }`}
                >
                  Debit
                  {formData.methodType === "bank-payment" && (
                    <span className="ml-1 text-xs text-blue-500 italic">
                      (Use for bank payment)
                      <span className="text-red-500 ml-1">*</span>
                    </span>
                  )}
                </label>
                <Input
                  type="number"
                  placeholder={
                    formData.methodType === "bank-receiving"
                      ? "Disabled for bank receiving"
                      : "Enter amount"
                  }
                  value={formData.debit}
                  onChange={handleInputChange}
                  name="debit"
                  disabled={formData.methodType === "bank-receiving"}
                  className={
                    formData.methodType === "bank-receiving"
                      ? "bg-gray-100"
                      : ""
                  }
                />
              </div>
              <div className="mb-4">
                <label
                  className={`block text-sm font-medium ${
                    formData.methodType === "bank-payment"
                      ? "text-gray-400"
                      : "text-gray-700"
                  }`}
                >
                  Credit
                  {formData.methodType === "bank-receiving" && (
                    <span className="ml-1 text-xs text-blue-500 italic">
                      (Use for bank receiving)
                      <span className="text-red-500 ml-1">*</span>
                    </span>
                  )}
                </label>
                <Input
                  type="number"
                  placeholder={
                    formData.methodType === "bank-payment"
                      ? "Disabled for bank payment"
                      : "Enter amount"
                  }
                  value={formData.credit}
                  onChange={handleInputChange}
                  name="credit"
                  disabled={formData.methodType === "bank-payment"}
                  className={
                    formData.methodType === "bank-payment" ? "bg-gray-100" : ""
                  }
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">
                  Tax
                  <span className="ml-1 text-xs text-gray-500 italic">
                    (Must be less than the debit/credit amount)
                  </span>
                </label>
                <Input
                  type="number"
                  placeholder="Enter tax amount"
                  value={formData.tax}
                  onChange={handleInputChange}
                  name="tax"
                  className={`${getTaxInputStyle()}`}
                />
                {getTaxInputStyle() && (
                  <p className="mt-1 text-xs text-yellow-600">
                    Tax amount is getting close to the{" "}
                    {formData.debit ? "debit" : "credit"} amount
                  </p>
                )}
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">
                  Status
                  <span className="text-red-500 ml-1">*</span>
                </label>
                <Select
                  value={formData.status}
                  onValueChange={(value) =>
                    setFormData({ ...formData, status: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {status.map((item, index) => (
                      <SelectItem key={index} value={item}>
                        <Status status={item} />
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">
                  Date
                </label>
                <Input
                  type="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  name="date"
                />
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Cheque Clearance
              </label>
              <span className="block text-sm mb-2 text-gray-500">
                Is cheque involve in this Payment / Recieving Bank Voucher?
              </span>
              <RadioGroup
                value={formData.cheque}
                onValueChange={handleChequeChange}
                className="flex gap-3 items-center"
                required
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="yes" id="yes" />
                  <Label htmlFor="yes">Yes</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="no" id="no" />
                  <Label htmlFor="no">No</Label>
                </div>
              </RadioGroup>
            </div>
            {formData.cheque === "yes" && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">
                  Cheque No.
                </label>
                <Input
                  type="text"
                  placeholder="E.g; 199987889"
                  value={formData.chequeNo}
                  onChange={handleInputChange}
                  name="chequeNo"
                />
              </div>
            )}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700">
                Remarks
              </label>
              <Input
                type="text"
                placeholder="Enter remarks"
                value={formData.remarks}
                onChange={handleInputChange}
                name="remarks"
              />
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex justify-center gap-2">
                <Button
                  type="submit"
                  disabled={loading.submit || loading.update}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
                >
                  {(loading.submit || loading.update) && (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  )}
                  {isEditing ? "Edit Bank Voucher" : "Add Bank Voucher"}
                </Button>
                {isEditing && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsEditing(false);
                      setSelectedBankVoucher(null);
                      setFormData({
                        bank: "",
                        date: format(new Date(), "yyyy-MM-dd"),
                        status: "",
                        debit: "",
                        credit: "",
                        tax: "",
                        remarks: "",
                        methodType: "",
                        cheque: "",
                        chequeNo: "",
                        seller: "",
                      });
                    }}
                  >
                    Cancel
                  </Button>
                )}
              </div>
              <p className="text-xs text-gray-500 text-center">
                Fields marked with <span className="text-red-500">*</span> are
                required
              </p>
            </div>
          </form>
        </div>

        <div className="mt-8 bg-white rounded-lg shadow-md p-6">
          <div className="overflow-x-auto ">
            <Table className="table-auto w-full">
              <TableHeader>
                <TableRow>
                  <TableHead className="text-center">S.No.</TableHead>
                  <TableHead className="text-center min-w-[100px]">
                    Date
                  </TableHead>
                  <TableHead className="text-left min-w-[150px]">
                    Manufacturer / Supplier
                  </TableHead>
                  <TableHead className="text-left min-w-[120px]">
                    Bank
                  </TableHead>
                  <TableHead className="text-center">Debit</TableHead>
                  <TableHead className="text-center">Credit</TableHead>
                  <TableHead className="text-center">Tax</TableHead>
                  <TableHead className="text-center min-w-[150px]">
                    Cheque No.
                  </TableHead>
                  <TableHead className="text-center min-w-[50px]">
                    Status
                  </TableHead>
                  <TableHead className="text-center min-w-[150px]">
                    Method Type
                  </TableHead>
                  <TableHead className="text-center min-w-[200px]">
                    Remarks
                  </TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bankVoucherData.map((item, index) => (
                  <TableRow key={item.id}>
                    <TableCell className="text-center text-xs">
                      {index + 1}
                    </TableCell>
                    <TableCell className="text-left text-xs">
                      {moment(item.date).format("DD-MM-YYYY") || "-"}
                    </TableCell>
                    <TableCell className={"text-left text-xs"}>
                      {getTradePartnerName(item.seller)}
                    </TableCell>
                    <TableCell className="text-left text-xs">
                      {item.bank || "-"}
                    </TableCell>
                    <TableCell className="text-center text-xs">
                      {formatCurrency(item.debit)}
                    </TableCell>
                    <TableCell className="text-center text-xs">
                      {formatCurrency(item.credit)}
                    </TableCell>
                    <TableCell className="text-center text-xs">
                      {formatCurrency(item.tax)}
                    </TableCell>
                    <TableCell className="text-center text-xs">
                      {item?.chequeNo || "-"}
                    </TableCell>
                    <TableCell className="text-center text-xs">
                      <Status status={item.status} />
                    </TableCell>
                    <TableCell className="text-center text-xs">
                      <MethodType methodType={item.methodType} />
                    </TableCell>
                    <TableCell className="text-center text-xs">
                      {item.remarks || "N/A"}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2 justify-end">
                        <Button
                          variant="ghost"
                          size="icon"
                          disabled={
                            loading.update || loading.delete === item.id
                          }
                          onClick={(e) => {
                            e.stopPropagation();
                            startEditing(item);
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        {/* <Button
                          variant="ghost"
                          size="icon"
                          disabled={
                            loading.update || loading.delete === item.id
                          }
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(item.id);
                          }}
                        >
                          {loading.delete === item.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </Button> */}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default BankVoucher;
