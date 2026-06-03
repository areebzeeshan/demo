"use client";

import {
  ArcElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from "chart.js";
import moment from "moment";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Doughnut, Line } from "react-chartjs-2";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import ProtectedRoute from "../components/templates/ProtectedRoute";
import { fetchPurchaseInvoices, fetchSaleInvoices } from "../redux";
import { fetchExpenses } from "../redux/slices/expensesSlice";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
);

export default function Home() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { data: saleInvoices = [], loading: saleInvoicesLoading } = useSelector(
    (state) => state.saleInvoices,
  );
  const { data: purchaseInvoices = [], loading: purchaseInvoicesLoading } =
    useSelector((state) => state.purchaseInvoices || {});
  const { data: expenses = [], loading: expensesLoading } = useSelector(
    (state) => state.expenses,
  );

  const [analyticsData, setAnalyticsData] = useState({
    totalSales: 0,
    totalPurchases: 0,
    totalProfit: 0,
    totalExpenses: 0,
    salesTrend: [],
    purchasesTrend: [],
    months: [],
  });

  // Fetch data using Redux when component mounts
  useEffect(() => {
    dispatch(fetchSaleInvoices());
    dispatch(fetchPurchaseInvoices());
    dispatch(fetchExpenses());
  }, [dispatch]);

  // Process data when it's loaded
  useEffect(() => {
    if (saleInvoicesLoading || purchaseInvoicesLoading || expensesLoading)
      return;

    const processAnalyticsData = () => {
      try {
        const salesByMonth = new Map();
        let totalSales = 0;

        saleInvoices.forEach((sale) => {
          const amount = parseFloat(sale.totalAmount) || 0;
          totalSales += amount;

          // Only use date for trend data, not total
          if (sale.date) {
            const date = moment(sale.date, "DD-MM-YYYY");
            const monthYear = date.format("MMM YYYY");
            salesByMonth.set(
              monthYear,
              (salesByMonth.get(monthYear) || 0) + amount,
            );
          }
        });

        const purchasesByMonth = new Map();
        let totalPurchases = 0;

        purchaseInvoices.forEach((purchase) => {
          const amount = parseFloat(purchase.totalAmount) || 0;
          totalPurchases += amount;

          if (purchase.date) {
            const date = moment(purchase.date, "DD-MM-YYYY");
            const monthYear = date.format("MMM YYYY");
            purchasesByMonth.set(
              monthYear,
              (purchasesByMonth.get(monthYear) || 0) + amount,
            );
          }
        });

        // Calculate total expenses
        const totalExpenses = expenses.reduce((sum, expense) => {
          return sum + (parseFloat(expense.amount) || 0);
        }, 0);

        // Get all unique months with data
        const allMonths = new Set([
          ...Array.from(salesByMonth.keys()),
          ...Array.from(purchasesByMonth.keys()),
        ]);

        // Find the earliest month with data
        let startDate = moment().startOf("month");
        if (allMonths.size > 0) {
          const sortedMonths = Array.from(allMonths).sort(
            (a, b) =>
              moment(a, "MMM YYYY").valueOf() - moment(b, "MMM YYYY").valueOf(),
          );
          // Set start date to one month before the first month with data
          startDate = moment(sortedMonths[0], "MMM YYYY")
            .subtract(1, "month")
            .startOf("month");
        }

        // Get one month before plus next 6 months (total 7 months)
        const months = [];
        const salesTrend = [];
        const purchasesTrend = [];

        for (let i = 0; i < 7; i++) {
          const currentDate = moment(startDate).add(i, "months");
          const monthKey = currentDate.format("MMM YYYY");
          months.push(monthKey);
          salesTrend.push(salesByMonth.get(monthKey) || 0);
          purchasesTrend.push(purchasesByMonth.get(monthKey) || 0);
        }

        const totalProfit = totalSales - totalPurchases - totalExpenses;

        setAnalyticsData({
          totalSales,
          totalPurchases,
          totalProfit,
          totalExpenses,
          salesTrend,
          purchasesTrend,
          months,
        });
      } catch (error) {
        console.error("Error fetching analytics data:", error);
        toast.error("Error fetching analytics data");
      }
    };

    processAnalyticsData();
  }, [
    saleInvoices,
    purchaseInvoices,
    expenses,
    saleInvoicesLoading,
    purchaseInvoicesLoading,
    expensesLoading,
  ]);

  const lineChartData = {
    labels: analyticsData.months || [],
    datasets: [
      {
        label: "Sales",
        data: analyticsData.salesTrend,
        borderColor: "rgb(59, 130, 246)",
        tension: 0.4,
      },
      {
        label: "Purchases",
        data: analyticsData.purchasesTrend,
        borderColor: "rgb(34, 197, 94)",
        tension: 0.4,
      },
    ],
  };

  const doughnutData = {
    labels: ["Sales", "Purchases", "Expenses", "Profit"],
    datasets: [
      {
        data: [
          analyticsData.totalSales,
          analyticsData.totalPurchases,
          analyticsData.totalExpenses,
          analyticsData.totalProfit,
        ],
        backgroundColor: [
          "rgb(59, 130, 246)",
          "rgb(34, 197, 94)",
          "rgb(255, 99, 132)",
          "rgb(249, 115, 22)",
        ],
      },
    ],
  };

  return (
    <ProtectedRoute>
      <div className="container mx-auto px-4 py-6">
        {/* Analytics Overview */}
        <div className="mb-8 grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-sm font-medium text-gray-500">Total Sales</h3>
            <p className="text-2xl font-semibold text-blue-600">
              PKR {analyticsData.totalSales.toLocaleString()}
            </p>
            <span className="text-sm text-green-600">
              +2.5% from last month
            </span>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-sm font-medium text-gray-500">
              Total Purchases
            </h3>
            <p className="text-2xl font-semibold text-green-600">
              PKR {analyticsData.totalPurchases.toLocaleString()}
            </p>
            <span className="text-sm text-blue-600">-1.2% from last month</span>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-sm font-medium text-gray-500">
              Total Expenses
            </h3>
            <p className="text-2xl font-semibold text-red-600">
              PKR {analyticsData.totalExpenses.toLocaleString()}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-sm font-medium text-gray-500">Net Profit</h3>
            <p className="text-2xl font-semibold text-orange-600">
              PKR {analyticsData.totalProfit.toLocaleString()}
            </p>
            <span className="text-sm text-green-600">
              +5.3% from last month
            </span>
          </div>
        </div>

        {/* Charts Section */}
        <div className="mb-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Sales vs Purchases Trend
            </h3>
            <div className="h-[300px]">
              <Line
                data={lineChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: true,
                  plugins: {
                    legend: {
                      position: "top",
                    },
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                    },
                  },
                }}
              />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Revenue Distribution
            </h3>
            <div className="h-[300px]">
              <Doughnut
                data={doughnutData}
                options={{
                  responsive: true,
                  maintainAspectRatio: true,
                  plugins: {
                    legend: {
                      position: "top",
                    },
                  },
                }}
              />
            </div>
          </div>
        </div>

        {/* Existing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="relative overflow-hidden rounded-xl bg-white shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-500 to-blue-700" />
            <div className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Sale Invoices
                </p>
                <p className="mt-2 text-4xl font-bold text-gray-900">
                  {saleInvoices.length}
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                📄
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-xl bg-white shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-green-500 to-green-700" />
            <div className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Purchase Invoices
                </p>
                <p className="mt-2 text-4xl font-bold text-gray-900">
                  {purchaseInvoices.length}
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100 text-green-600">
                🧾
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
