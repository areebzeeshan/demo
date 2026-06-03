"use client";
import {
  ArrowUpDown,
  ChevronDown,
  CreditCard,
  History,
  Loader2,
  Search,
  Users,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchBankVouchers,
  fetchPurchaseInvoices,
  fetchSaleInvoices,
  fetchTradePartners,
} from "../../../redux";

import { useEffect, useState } from "react";
import AccountLedgerDialog from "../../../components/accountLedgerDialog/page";
import { LoadingSpinner } from "../../../components/loader/loadingSpinner";
import ProtectedRoute from "../../../components/templates/ProtectedRoute";
import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "../../../components/ui/dropdown-menu";
import { Input } from "../../../components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import moment from "moment";

const AccountLedger = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [selectedType, setSelectedType] = useState(["all"]);
  const [showTransactions, setShowTransactions] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const { data: tradePartners = [], loading: tradePartnersLoading } =
    useSelector((state) => state.tradePartners || { data: [], loading: false });
  const { data: bankVouchers = [], loading: bankVouchersLoading } = useSelector(
    (state) => state.bankVouchers || { data: [], loading: false }
  );
  const { data: saleInvoices = [], loading: saleInvoicesLoading } = useSelector(
    (state) => state.saleInvoices || { data: [], loading: false }
  );
  const { data: purchaseInvoices = [], loading: purchaseInvoicesLoading } =
    useSelector(
      (state) => state.purchaseInvoices || { data: [], loading: false }
    );
  const [dateRange, setDateRange] = useState({
    startDate: "",
    endDate: "",
  });
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "descending",
  });
  const [historyLoading, setHistoryLoading] = useState(null);

  useEffect(() => {
    // Process trade partners if we have them in Redux
    if (tradePartners.length > 0) {
      processTradePartners(tradePartners);
    } else {
      fetchInitialData();
    }

    // This effect should run when tradePartners changes
  }, [tradePartners]);

  useEffect(() => {
    dispatch(fetchTradePartners());
    dispatch(fetchBankVouchers());
    dispatch(fetchSaleInvoices());
    dispatch(fetchPurchaseInvoices());
  }, []);

  useEffect(() => {
    filterAndSortAccounts();
  }, [searchQuery, selectedType, users, dateRange, sortConfig]);

  const filterAndSortAccounts = () => {
    let filtered = [...users];

    // Apply search filter
    filtered = filtered.filter((account) => {
      const matchesSearch = account.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesType =
        selectedType.includes("all") ||
        selectedType.includes(account.type);

      // Date range filter using moment.js
      let matchesDate = true;
      if (dateRange.startDate && dateRange.endDate && account.lastTransaction) {
        const transactionDate = moment(account.lastTransaction, "DD-MM-YYYY");
        const start = moment(dateRange.startDate);
        const end = moment(dateRange.endDate);
        matchesDate = transactionDate.isBetween(start, end, null, "[]"); // '[]' includes the start and end dates
      }

      return matchesSearch && matchesType && matchesDate;
    });

    // Apply sorting with moment.js
    if (sortConfig.key === "lastTransaction") {
      filtered.sort((a, b) => {
        const dateA = a.lastTransaction
          ? moment(a.lastTransaction, "DD-MM-YYYY")
          : moment(0);
        const dateB = b.lastTransaction
          ? moment(b.lastTransaction, "DD-MM-YYYY")
          : moment(0);

        return sortConfig.direction === "descending"
          ? dateB.diff(dateA)
          : dateA.diff(dateB);
      });
    }

    setFilteredUsers(filtered);
  };

  const handleDateRangeChange = (field, value) => {
    setDateRange((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const clearFilters = () => {
    setDateRange({
      startDate: "",
      endDate: "",
    });
  };

  const handleSort = () => {
    let direction = "descending";
    if (
      sortConfig.key === "lastTransaction" &&
      sortConfig.direction === "descending"
    ) {
      direction = "ascending";
    }
    setSortConfig({ key: "lastTransaction", direction });
  };

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const result = await dispatch(fetchTradePartners());
      if (fetchTradePartners.fulfilled.match(result)) {
        processTradePartners(result.payload);
      }
    } catch (error) {
      console.error("Error in fetchInitialData:", error);
    } finally {
      setLoading(false);
    }
  };

  // Process trade partners from Redux
  const processTradePartners = (partners) => {
    if (!partners || partners.length === 0) {
      setUsers([]);
      return [];
    }

    const tradePartnersData = partners.map((partner) => ({
      id: partner.id,
      name: partner.name,
      type: partner.type,
      phone: partner.phone || "",
      address: partner.address || "",
      lastTransaction: partner.lastTransaction || null,
    }));

    setUsers(tradePartnersData);
    return tradePartnersData;
  };

  const fetchTransactionHistory = async (account) => {
    setHistoryLoading(account.id);
    try {
      let allTransactions = [];

      // Filter and map bank vouchers for the account
      const bankVoucherData = bankVouchers
        .filter((voucher) => {
          // Check multiple possible fields that might reference the account
          const isSellerMatch =
            voucher.seller === account.id ||
            (voucher.seller && voucher.seller.id === account.id);
          const isPayeeMatch =
            voucher.payee === account.id ||
            (voucher.payee && voucher.payee.id === account.id);
          const isPayerMatch =
            voucher.payer === account.id ||
            (voucher.payer && voucher.payer.id === account.id);
          return isSellerMatch || isPayeeMatch || isPayerMatch;
        })
        .map((voucher) => ({
          id: voucher.id,
          ...voucher,
          date: voucher.date || moment().format("YYYY-MM-DD"),
          amount: parseFloat(voucher.debit || voucher.credit || 0),
          description: `Bank Voucher - ${voucher.bank || ""}${
            voucher.chequeNo ? ` - Cheque #${voucher.chequeNo}` : ""
          }${voucher.remarks ? ` - ${voucher.remarks}` : ""}`.trim(),
          type: voucher.debit ? "debit" : "credit",
        }));

      // Filter and map sale and purchase invoices for the account
      const saleInvoicesData = saleInvoices
        .filter((invoice) => {
          // Check both customerId and customer object reference
          const isCustomerMatch =
            invoice.customerId === account.id ||
            (invoice.customer &&
              (invoice.customer.id === account.id ||
                invoice.customer === account.id));
          return isCustomerMatch;
        })
        .map((invoice) => ({
          id: invoice.id,
          ...invoice,
          date:
            invoice.date ||
            invoice.invoiceDate ||
            invoice.orderDate ||
            invoice.id,
          amount: parseFloat(invoice.netPayable || invoice.totalAmount || 0),
          description: `Sale Invoice #${invoice.invoiceNo || invoice.id}`,
          type: "debit",
        }));

      const purchaseInvoicesData = purchaseInvoices
        .filter((invoice) => {
          // Check both supplierId and supplier object reference
          const isSupplierMatch =
            invoice.supplierId === account.id ||
            (invoice.supplier &&
              (invoice.supplier.id === account.id ||
                invoice.supplier === account.id)) ||
            // Also check customerId for purchase returns or other cases
            invoice.customerId === account.id;
          return isSupplierMatch;
        })
        .map((invoice) => ({
          id: invoice.id,
          ...invoice,
          date:
            invoice.date ||
            invoice.invoiceDate ||
            invoice.orderDate ||
            invoice.id,
          amount: parseFloat(invoice.netPayable || invoice.totalAmount || 0),
          description: `Purchase Invoice #${invoice.invoiceNo || invoice.id}`,
          type: "credit",
        }));

      // Combine all transaction types
      allTransactions = [
        ...bankVoucherData,
        ...saleInvoicesData,
        ...purchaseInvoicesData,
      ];

      // Sort by date in descending order (newest first) using moment.js
      allTransactions.sort((a, b) => {
        const dateA = moment(a.date, "YYYY-MM-DD");
        const dateB = moment(b.date, "YYYY-MM-DD");
        return dateB.valueOf() - dateA.valueOf();
      });

      // Update the last transaction date for the account if we have transactions
      if (allTransactions.length > 0) {
        const latestTransaction = allTransactions[0]; // First item is newest after sort
        const latestDate = moment(latestTransaction.date).isValid()
          ? moment(latestTransaction.date).format("DD-MM-YYYY")
          : moment().format("DD-MM-YYYY");

        // Update the users state with the new lastTransaction date
        setUsers((prevUsers) =>
          prevUsers.map((user) =>
            user.id === account.id
              ? { ...user, lastTransaction: latestDate }
              : user
          )
        );
      }

      setTransactions(allTransactions);
    } catch (error) {
      console.error("Error fetching transaction history:", error);
      setTransactions([]);
    } finally {
      setHistoryLoading(null);
    }
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="flex items-center justify-center min-h-[200px]">
          <LoadingSpinner />
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="flex flex-col gap-6 p-6">
        <div className="flex flex-col gap-4">
          <h1 className="text-3xl font-bold">Account Ledger</h1>
          <Card>
            <CardHeader>
              <CardTitle>Accounts Overview</CardTitle>
              <CardDescription>
                Manage and view all manufacturer and customer accounts
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-4 mb-4">
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search accounts..."
                        className="pl-8"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline">
                        Filter by Type <ChevronDown className="ml-2 h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuCheckboxItem
                        checked={selectedType.includes("all")}
                        onCheckedChange={() => setSelectedType(["all"])}
                      >
                        All
                      </DropdownMenuCheckboxItem>
                      <DropdownMenuCheckboxItem
                        checked={selectedType.includes("manufacturer")}
                        onCheckedChange={() =>
                          setSelectedType(["manufacturer"])
                        }
                      >
                        Manufacturers
                      </DropdownMenuCheckboxItem>
                      <DropdownMenuCheckboxItem
                        checked={selectedType.includes("customer")}
                        onCheckedChange={() => setSelectedType(["customer"])}
                      >
                        Customers
                      </DropdownMenuCheckboxItem>
                      <DropdownMenuCheckboxItem
                        checked={selectedType.includes("supplier")}
                        onCheckedChange={() => setSelectedType(["supplier"])}
                      >
                        Suppliers
                      </DropdownMenuCheckboxItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Date Filter Section */}
                <div className="flex items-center gap-4 p-4 bg-white rounded-lg border">
                  <div className="flex items-center gap-2">
                    <label className="font-medium">Start Date:</label>
                    <Input
                      type="date"
                      value={dateRange.startDate}
                      onChange={(e) =>
                        handleDateRangeChange("startDate", e.target.value)
                      }
                      className="w-40"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="font-medium">End Date:</label>
                    <Input
                      type="date"
                      value={dateRange.endDate}
                      onChange={(e) =>
                        handleDateRangeChange("endDate", e.target.value)
                      }
                      className="w-40"
                    />
                  </div>
                  <Button
                    variant="outline"
                    onClick={clearFilters}
                    className="ml-2"
                  >
                    Clear Filters
                  </Button>
                </div>
              </div>

              <div className="rounded-md border">
                <Table className="table-auto">
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-center">Name</TableHead>
                      <TableHead className="text-center">Type</TableHead>
                      {/* <TableHead className="text-center">
                        <div className="flex items-center gap-2 justify-center">
                          Balance
                          <ArrowUpDown className="h-4 w-4" />
                        </div>
                      </TableHead> */}
                      <TableHead className="text-center">
                        <Button
                          variant="ghost"
                          onClick={handleSort}
                          className="font-bold hover:bg-gray-100"
                        >
                          Last Transaction
                          <ArrowUpDown
                            className={`ml-2 h-4 w-4 ${
                              sortConfig.key === "lastTransaction"
                                ? sortConfig.direction === "ascending"
                                  ? "transform rotate-180"
                                  : ""
                                : ""
                            }`}
                          />
                        </Button>
                      </TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((account, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">
                          {account.name}
                        </TableCell>
                        <TableCell className="text-center capitalize">
                          <Badge variant="outline" className="mx-1">
                            {account.type === "manufacturer" && (
                              <CreditCard className="mr-2 h-4 w-4" />
                            )}
                            {account.type === "customer" && (
                              <Users className="mr-2 h-4 w-4" />
                            )}
                            {account.type === "supplier" && (
                              <Users className="mr-2 h-4 w-4" />
                            )}
                            {account.type}
                          </Badge>
                        </TableCell>
                        <TableCell style={{ textAlign: "center" }}>
                          {account.lastTransaction || "-"}
                        </TableCell>
                        <TableCell style={{ textAlign: "right" }}>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={async () => {
                              setSelectedAccount(account);
                              await fetchTransactionHistory(account);
                              setShowTransactions(true);
                            }}
                            disabled={historyLoading}
                          >
                            {historyLoading === account.id ? (
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                              <History className="mr-2 h-4 w-4" />
                            )}
                            View History
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <AccountLedgerDialog
        showTransactions={showTransactions}
        selectedAccount={selectedAccount}
        transactions={transactions}
        setShowTransactions={setShowTransactions}
      />
    </ProtectedRoute>
  );
};

export default AccountLedger;
