"use client";
import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import ProtectedRoute from "../../../components/templates/ProtectedRoute";
import { fetchProducts } from "../../../redux/slices/productsSlice";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { Input } from "../../../components/ui/input";
import { Button } from "../../../components/ui/button";
import { Search, History, Loader2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import ItemTransactionDialog from "../../../components/item-transaction/page";
import { fetchPurchaseInvoices, fetchSaleInvoices } from "../../../redux";

const ItemTransaction = () => {
  const dispatch = useDispatch();
  const { data: products, loading: productsLoading } = useSelector((state) => state.products);
  const { data: purchaseInvoices } = useSelector((state) => state.purchaseInvoices);
  const { data: saleInvoices } = useSelector((state) => state.saleInvoices);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [showTransactionDialog, setShowTransactionDialog] = useState(false);
  
  const loading = productsLoading;

  const stockByProductId = useMemo(() => {
    const stockMap = {};

    (purchaseInvoices || []).forEach((invoice) => {
      const items = Array.isArray(invoice?.products) ? invoice.products : [];
      items.forEach((p) => {
        if (!p?.productId) return;
        stockMap[p.productId] = (stockMap[p.productId] || 0) + (parseFloat(p?.quantity) || 0);
      });
    });

    (saleInvoices || []).forEach((invoice) => {
      const items = Array.isArray(invoice?.products) ? invoice.products : [];
      items.forEach((p) => {
        if (!p?.productId) return;
        stockMap[p.productId] = (stockMap[p.productId] || 0) - (parseFloat(p?.quantity) || 0);
      });
    });

    return stockMap;
  }, [purchaseInvoices, saleInvoices]);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = () => {
    try {
      dispatch(fetchProducts());
      dispatch(fetchPurchaseInvoices());
      dispatch(fetchSaleInvoices());
    } catch (error) {
      console.error("Error dispatching data fetches:", error.message);
    }
  };

  const getProductQuantity = (productId) => {
    return stockByProductId?.[productId] || 0;
  };

  const fetchTransactions = async (productId) => {
    setLoadingHistory(true);
    try {
      // Ensure we have the latest purchases and sales data
      await Promise.all([
        dispatch(fetchPurchaseInvoices()),
        dispatch(fetchSaleInvoices())
      ]);

      // Helper function to process invoice items
      const processInvoiceItems = (invoice, type) => {
        if (!invoice.products || !Array.isArray(invoice.products)) return [];
        
        return invoice.products
          .filter(item => item.productId === productId)
          .map(item => ({
            id: `${type}-${invoice.id}-${item.productId}`,
            type,
            date: invoice.invoiceDate || invoice.date || new Date().toISOString(),
            invoiceNo: invoice.invoiceNo,
            productId: item.productId,
            productName: item.productName || item.description || 'Unknown Product',
            quantity: item.quantity || 0,
            rate: item.rate || item.price || 0,
            amount: (item.quantity || 0) * (item.rate || item.price || 0),
            batchNo: item.batchNo || '',
            partnerId: invoice.partnerId || '',
            partnerName: invoice.partnerName || (type === 'purchase' ? 'Unknown Supplier' : 'Unknown Customer'),
          }));
      };

      // Process purchase invoices
      const purchaseTransactions = (purchaseInvoices || [])
        .flatMap(invoice => processInvoiceItems(invoice, 'purchase'));

      // Process sale invoices
      const saleTransactions = (saleInvoices || [])
        .flatMap(invoice => processInvoiceItems(invoice, 'sale'));

      // Combine and sort all transactions by date (newest first)
      const allTransactions = [
        ...purchaseTransactions,
        ...saleTransactions,
      ].sort((a, b) => new Date(b.date) - new Date(a.date));
      
      setTransactions(allTransactions);
    } catch (error) {
      console.error("Error fetching transactions:", error.message);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleViewTransactions = async (product) => {
    setLoadingHistory(true);
    try {
      setSelectedProduct(product);
      await fetchTransactions(product.id);
      setShowTransactionDialog(true);
    } catch (error) {
      console.error("Error fetching transactions:", error);
    } finally {
      setLoadingHistory(false);
    }
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.code?.toLowerCase().includes(searchTerm.toLowerCase());

    if (filterType === "all") return matchesSearch;
    if (filterType === "in_stock")
      return matchesSearch && getProductQuantity(product.id) > 0;
    if (filterType === "out_of_stock")
      return matchesSearch && getProductQuantity(product.id) <= 0;
    return matchesSearch;
  });

  return (
    <ProtectedRoute>
      <div className="container mx-auto p-6">
        <h1 className="text-2xl font-bold mb-6">Item Transaction Details</h1>

        <div className="flex gap-4 mb-6">
          <div className="relative flex-1 bg-white rounded-lg">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search products..."
              className="pl-8"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="bg-white rounded-lg">
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Items</SelectItem>
                <SelectItem value="in_stock">In Stock</SelectItem>
                <SelectItem value="out_of_stock">Out of Stock</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-4">Loading products...</div>
        ) : (
          <div className="border rounded-lg bg-white p-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Current Stock</TableHead>
                  <TableHead>Purchase Price</TableHead>
                  <TableHead>Sale Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.length > 0
                  ? filteredProducts.map((product) => (
                      <TableRow key={product.id}>
                        <TableCell>{product?.description || "-"}</TableCell>
                        <TableCell>
                          {getProductQuantity(product.id)}
                        </TableCell>
                        <TableCell>{product.purchasePrice || 0}</TableCell>
                        <TableCell>{product.salePrice || 0}</TableCell>
                        <TableCell>
                          <span
                            className={`px-2 py-1 rounded-full text-xs ${
                              getProductQuantity(product.id) <= 0
                                ? "bg-red-100 text-red-800"
                                : "bg-green-100 text-green-800"
                            }`}
                          >
                            {getProductQuantity(product.id) <= 0
                              ? "Out of Stock"
                              : "In Stock"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={loadingHistory}
                            onClick={() => handleViewTransactions(product)}
                          >
                            {loadingHistory &&
                            product.id === selectedProduct?.id ? (
                              <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                            ) : (
                              <History className="h-4 w-4 mr-1" />
                            )}
                            History
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  : products.map((product) => (
                      <TableRow key={product.id}>
                        <TableCell>{product?.description || "-"}</TableCell>
                        <TableCell>
                          {getProductQuantity(product.id)}
                        </TableCell>
                        <TableCell>{product.purchasePrice || 0}</TableCell>
                        <TableCell>{product.salePrice || 0}</TableCell>
                        <TableCell>
                          <span
                            className={`px-2 py-1 rounded-full text-xs ${
                              getProductQuantity(product.id) <= 0
                                ? "bg-red-100 text-red-800"
                                : getProductQuantity(product.id) <=
                                  product.minQuantity
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-green-100 text-green-800"
                            }`}
                          >
                            {getProductQuantity(product.id) <= 0
                              ? "Out of Stock"
                              : getProductQuantity(product.id) <=
                                product.minQuantity
                              ? "Low Stock"
                              : "In Stock"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewTransactions(product)}
                          >
                            <History className="h-4 w-4 mr-1" />
                            History
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
              </TableBody>
            </Table>
          </div>
        )}

        <ItemTransactionDialog
          isOpen={showTransactionDialog}
          onClose={() => setShowTransactionDialog(false)}
          product={selectedProduct}
          transactions={transactions}
        />
      </div>
    </ProtectedRoute>
  );
};

export default ItemTransaction;
