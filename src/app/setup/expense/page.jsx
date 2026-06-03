"use client";
import ProtectedRoute from "../../../components/templates/ProtectedRoute";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchExpenses } from "../../../redux/slices/expensesSlice";
import { fetchChartsOfAccounts } from "../../../redux/slices/chartsOfAccountsSlice";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../../../components/ui/card";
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
import { Textarea } from "../../../components/ui/textarea";
import { Calendar } from "../../../components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../components/ui/popover";
import {
  CalendarIcon,
  Plus,
  Trash2,
  Edit,
  Loader2,
  Search,
} from "lucide-react";
import moment from "moment";
import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "../../../config/firebase";
import { toast } from "sonner";

const ExpensePage = () => {
  const [submitting, setSubmitting] = useState(false);
  const dispatch = useDispatch();
  const { 
    data: expenses, 
    loading: expensesLoading, 
    error: expensesError 
  } = useSelector((state) => state.expenses);
  
  const { 
    data: accounts, 
    loading: accountsLoading, 
    error: accountsError 
  } = useSelector((state) => state.chartsOfAccounts);
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [date, setDate] = useState(new Date());

  const [categories, setCategories] = useState([]);

  const [paymentMethods] = useState([
    { id: 1, name: "Cash" },
    { id: 2, name: "Bank Transfer" },
    { id: 3, name: "Credit Card" },
    { id: 4, name: "Cheque" },
  ]);

  const [formData, setFormData] = useState({
    date: moment().format("YYYY-MM-DD"),
    category: "",
    amount: "",
    paymentMethod: "",
    name: "",
    description: "",
  });

  // Fetch chart of accounts for categories

  const fetchCategories = async () => {
    try {
      await dispatch(fetchChartsOfAccounts()).unwrap();
      // The accounts data will be available in the Redux state
    } catch (error) {
      console.error("Error fetching categories:", accountsError);
      toast.error(accountsError || "Failed to load expense categories");
    }
  };

  // Update local categories when Redux state changes
  useEffect(() => {
    if (accounts && accounts.length > 0) {
      const accountData = accounts.map(account => ({
        id: account.id,
        name: account.accountName,
      }));
      setCategories(accountData);
    }
  }, [accounts]);

  useEffect(() => {
    // Dispatch fetchExpenses and fetch categories when component mounts
    const loadData = async () => {
      try {
        await Promise.all([
          dispatch(fetchExpenses()),
          fetchCategories()
        ]);
      } catch (error) {
        console.error("Error loading data:", error);
        toast.error("Failed to load data");
      }
    };
    
    loadData();
  }, [dispatch]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDateSelect = (selectedDate) => {
    setDate(selectedDate);
    setFormData((prev) => ({
      ...prev,
      date: moment(selectedDate).format("YYYY-MM-DD"),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.category || !formData.amount || !formData.paymentMethod) {
      toast.error("Please fill in all required fields");
      return;
    }

    setSubmitting(true);
    try {
      const expenseData = {
        ...formData,
        amount: parseFloat(formData.amount),
        updatedAt: new Date().toISOString(),
      };

      if (editMode && currentId) {
        await updateDoc(doc(db, "expenses", currentId), expenseData);
        toast.success("Expense updated successfully");
      } else {
        expenseData.createdAt = new Date().toISOString();
        await addDoc(collection(db, "expenses"), expenseData);
        toast.success("Expense added successfully");
      }

      resetForm();
      dispatch(fetchExpenses());
    } catch (error) {
      console.error("Error saving expense:", error);
      toast.error("Failed to save expense");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (expense) => {
    setFormData({
      date: expense.date || moment().format("YYYY-MM-DD"),
      category: expense.category || "",
      amount: expense.amount?.toString() || "",
      paymentMethod: expense.paymentMethod || "",
      name: expense.name || "",
      description: expense.description || "",
    });
    setEditMode(true);
    setCurrentId(expense.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this expense?")) {
      try {
        await deleteDoc(doc(db, "expenses", id));
        toast.success("Expense deleted successfully");
        dispatch(fetchExpenses());
      } catch (error) {
        console.error("Error deleting expense:", error);
        toast.error("Failed to delete expense");
      }
    }
  };

  const resetForm = () => {
    setFormData({
      date: moment().format("YYYY-MM-DD"),
      category: "",
      amount: "",
      paymentMethod: "",
      name: "",
      description: "",
    });
    setEditMode(false);
    setCurrentId(null);
    setShowForm(false);
  };

  const filteredExpenses = expenses.filter(
    (expense) =>
      (expense.category?.toLowerCase() || "").includes(
        searchTerm.toLowerCase()
      ) ||
      (expense.description?.toLowerCase() || "").includes(
        searchTerm.toLowerCase()
      ) ||
      (expense.name?.toLowerCase() || "").includes(searchTerm.toLowerCase())
  );

  const totalExpenses = expenses.reduce(
    (sum, expense) => sum + (parseFloat(expense.amount) || 0),
    0
  );

  return (
    <ProtectedRoute>
      <div className="container mx-auto p-4 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Expense Management</h1>
            <p className="text-muted-foreground">
              Track and manage your business expenses
            </p>
          </div>
          <Button onClick={() => setShowForm(!showForm)}>
            <Plus className="mr-2 h-4 w-4" />
            {showForm ? "Hide Form" : "Add New Expense"}
          </Button>
        </div>

        {showForm && (
          <Card>
            <CardHeader>
              <CardTitle>
                {editMode ? "Edit Expense" : "Add New Expense"}
              </CardTitle>
              <CardDescription>
                {editMode
                  ? "Update the expense details"
                  : "Enter the expense details below"}
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="date">
                      Date <span className="text-red-500">*</span>
                    </Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full justify-start text-left font-normal"
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {formData.date ? (
                            moment(formData.date).format("MMM D, YYYY")
                          ) : (
                            <span>Pick a date</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={new Date(formData.date)}
                          onSelect={handleDateSelect}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="name">Expense Name</Label>
                    <Input
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Expense name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category">
                      Category <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={formData.category}
                      onValueChange={(value) =>
                        handleSelectChange("category", value)
                      }
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.length > 0 ? (
                          categories.map((cat) => (
                            <SelectItem key={cat.id} value={cat.name}>
                              {cat.name}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="" disabled>
                            No categories found. Please add accounts in Chart of Accounts.
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="amount">
                      Amount <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="number"
                      id="amount"
                      name="amount"
                      value={formData.amount}
                      onChange={handleInputChange}
                      placeholder="0.00"
                      step="0.01"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="paymentMethod">
                      Payment Method <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={formData.paymentMethod}
                      onValueChange={(value) =>
                        handleSelectChange("paymentMethod", value)
                      }
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select payment method" />
                      </SelectTrigger>
                      <SelectContent>
                        {paymentMethods.map((method) => (
                          <SelectItem key={method.id} value={method.name}>
                            {method.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2 md:col-span-3">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      placeholder="Enter expense description"
                      rows={3}
                    />
                  </div>
                </div>
              </CardContent>
              <div className="flex justify-end space-x-4 p-6 pt-0">
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetForm}
                  disabled={submitting}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {editMode ? "Update Expense" : "Add Expense"}
                </Button>
              </div>
            </form>
          </Card>
        )}

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Expense Records</CardTitle>
                <CardDescription>
                  View and manage all expense records
                </CardDescription>
              </div>
              <div className="relative w-64">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search expenses..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Payment Method</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expensesLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      <div className="flex items-center justify-center space-x-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Loading expenses...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filteredExpenses.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center py-8 text-muted-foreground"
                    >
                      No expenses found. Add your first expense to get started.
                    </TableCell>
                  </TableRow>
                ) : (
                  <>
                    {filteredExpenses.map((expense) => (
                      <TableRow key={expense.id}>
                        <TableCell className="font-medium">
                          {expense.date
                            ? moment(expense.date).format("MMM DD, YYYY")
                            : "N/A"}
                        </TableCell>
                        <TableCell>{expense.name || "N/A"}</TableCell>
                        <TableCell>
                          PKR {parseFloat(expense.amount || 0).toFixed(2) || "N/A"}
                        </TableCell>
                        <TableCell>{expense.paymentMethod || "N/A"}</TableCell>
                        <TableCell>{expense.category || "N/A"}</TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(expense)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(expense.id)}
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow className="bg-muted/50 font-medium">
                      <TableCell colSpan={2} className="text-right">
                        Total Expenses:
                      </TableCell>
                      <TableCell colSpan={4}>
                        PKR {totalExpenses.toFixed(2)}
                      </TableCell>
                    </TableRow>
                  </>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
};

export default ExpensePage;
