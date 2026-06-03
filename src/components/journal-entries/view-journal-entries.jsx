"use client";

import { Search } from "lucide-react";
import moment from "moment";
import { useEffect, useState } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { DateRangePicker } from "../../components/ui/date-range-picker";
import { Input } from "../../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import { fetchJournalEntries } from "./actions";

export function ViewJournalEntries({ refreshTrigger }) {
  const [entries, setEntries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    from: undefined,
    to: undefined,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [accountFilter, setAccountFilter] = useState("all");

  useEffect(() => {
    const loadEntries = async () => {
      setIsLoading(true);
      try {
        const data = await fetchJournalEntries({
          dateFrom: dateRange.from,
          dateTo: dateRange.to,
          search: searchQuery,
          accountId: accountFilter !== "all" ? accountFilter : undefined,
        });
        setEntries(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to fetch journal entries:", error);
        setEntries([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadEntries();
  }, [dateRange, searchQuery, accountFilter, refreshTrigger]);

  const handleSearch = (e) => {
    setSearchQuery(e?.target?.value || "");
  };

  const handleDateRangeChange = (range) => {
    setDateRange(range || { from: undefined, to: undefined });
  };

  const handleAccountFilterChange = (value) => {
    setAccountFilter(value);
  };

  const handleExport = () => {
    // Implementation for exporting data
    console.log("Exporting data...");
  };

  // Mock account data - in a real app, this would come from your API
  const accounts = [
    { id: "1001", name: "Cash", type: "Asset" },
    { id: "1002", name: "Accounts Receivable", type: "Asset" },
    { id: "1003", name: "Inventory", type: "Asset" },
    { id: "1004", name: "Office Supplies", type: "Asset" },
    { id: "2001", name: "Accounts Payable", type: "Liability" },
    { id: "2002", name: "Loans Payable", type: "Liability" },
    { id: "3001", name: "Common Stock", type: "Equity" },
    { id: "3002", name: "Retained Earnings", type: "Equity" },
    { id: "4001", name: "Sales Revenue", type: "Revenue" },
    { id: "4002", name: "Service Revenue", type: "Revenue" },
    { id: "5001", name: "Cost of Goods Sold", type: "Expense" },
    { id: "5002", name: "Salaries Expense", type: "Expense" },
    { id: "5003", name: "Rent Expense", type: "Expense" },
    { id: "5004", name: "Utilities Expense", type: "Expense" },
  ];

  return (
    <Card>
      <CardHeader className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <CardTitle>Journal Entries</CardTitle>
        <div className="flex flex-col md:flex-row gap-2 w-full md:w-auto">
          <div className="relative w-full md:w-auto">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search entries..."
              className="pl-8 w-full md:w-[250px]"
              value={searchQuery}
              onChange={handleSearch}
            />
          </div>
          <Select
            value={accountFilter}
            onValueChange={handleAccountFilterChange}
          >
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Filter by account" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Accounts</SelectItem>
              {accounts.map((account) => (
                <SelectItem key={account.id} value={account.id}>
                  {account.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <DateRangePicker onChange={handleDateRangeChange} />
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md">
          <div className="space-y-8">
            {isLoading ? (
              <div className="text-center py-4">Loading...</div>
            ) : entries.length === 0 ? (
              <div className="text-center py-4">No entries found.</div>
            ) : (
              entries.map((entry) => (
                <div
                  key={entry.id}
                  className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden"
                >
                  {/* Journal Entry Header */}
                  <div className="px-6 py-4 border-b bg-gray-50/80 rounded-t-lg flex justify-between items-center">
                    <div className="text-gray-600">{entry.description}</div>
                    <div className="flex items-center space-x-4 text-gray-600 text-xs">
                      <div>
                        {moment(entry.date).format("MMM D, YYYY")} 
                      </div>
                      <div>|</div>
                      <div>{entry.reference || "No Reference"}</div>
                    </div>
                  </div>

                  {/* Journal Entry Details */}
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-50/50">
                        <TableHead className="w-1/3 py-3">Account</TableHead>
                        <TableHead className="py-3">Description</TableHead>
                        <TableHead className="text-right w-32 py-3">
                          Debit
                        </TableHead>
                        <TableHead className="text-right w-32 py-3">
                          Credit
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {entry.lineItems.map((item, itemIndex) => (
                        <TableRow
                          key={`${entry.id}-${itemIndex}`}
                          className="hover:bg-gray-50/50"
                        >
                          <TableCell className="font-medium text-gray-900">
                            {accounts.find((a) => a.id === item.accountId)
                              ?.name || "-"}
                          </TableCell>
                          <TableCell>{item.description || "-"}</TableCell>
                          <TableCell className="text-right font-medium">
                            {item.debit > 0
                              ? item.debit.toLocaleString("en-US", {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })
                              : "0"}
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            {item.credit > 0
                              ? item.credit.toLocaleString("en-US", {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })
                              : "0"}
                          </TableCell>
                        </TableRow>
                      ))}
                      {/* Totals row */}
                      <TableRow className="border-t-2 border-gray-200 bg-gray-50/80 font-semibold">
                        <TableCell
                          colSpan={2}
                          className="text-right font-medium"
                        >
                          Totals
                        </TableCell>
                        <TableCell className="text-right font-bold">
                          {entry.lineItems
                            .reduce((sum, item) => sum + (item.debit || 0), 0)
                            .toLocaleString("en-US", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                        </TableCell>
                        <TableCell className="text-right font-bold">
                          {entry.lineItems
                            .reduce((sum, item) => sum + (item.credit || 0), 0)
                            .toLocaleString("en-US", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              ))
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
