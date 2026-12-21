
import React, { useEffect, useState } from "react";
import {
  BarChart3,
  ShoppingCart,
  IndianRupee,
  Users,
  Package,
  TrendingUp,
  CalendarDays,
  RefreshCw,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import api from "../../api/axios";

const Reports = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState("30");

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/reports/summary?period=${period}`
      );

      if (response.data.success) {
        setReport(response.data.report);
      } else {
        setError("Unable to load reports.");
      }
    } catch (err) {
      console.error("Reports Error:", err);
      setError(
        err.response?.data?.message ||
        "Failed to fetch reports. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [period]);

  const formatCurrency = (amount = 0) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  const summary = report?.summary || {};
  const salesChart = report?.salesChart || [];
  const orderChart = report?.orderChart || [];

  const stats = [
    {
      title: "Total Revenue",
      value: formatCurrency(summary.totalRevenue),
      icon: IndianRupee,
      color: "text-green-600",
      bg: "bg-green-100",
    },
    {
      title: "Total Orders",
      value: summary.totalOrders ?? 0,
      icon: ShoppingCart,
      color: "text-blue-600",
      bg: "bg-blue-100",
    },
    {
      title: "Total Products",
      value: summary.totalProducts ?? 0,
      icon: Package,
      color: "text-purple-600",
      bg: "bg-purple-100",
    },
    {
      title: "Total Customers",
      value: summary.totalCustomers ?? 0,
      icon: Users,
      color: "text-orange-600",
      bg: "bg-orange-100",
    },
  ];

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Reports & Analytics
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Monitor your store performance and business growth.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="7">Last 7 Days</option>
            <option value="30">Last 30 Days</option>
            <option value="90">Last 90 Days</option>
            <option value="365">Last 1 Year</option>
          </select>

          <button
            onClick={fetchReports}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="rounded-xl bg-white p-10 text-center shadow-sm">
          <RefreshCw className="mx-auto mb-3 animate-spin text-blue-600" />
          <p className="text-gray-500">Loading reports...</p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
          <p className="font-semibold">Reports could not be loaded</p>
          <p className="mt-1 text-sm">{error}</p>
          <button
            onClick={fetchReports}
            className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      )}

      {!loading && report && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">
                        {item.title}
                      </p>
                      <h2 className="mt-2 text-2xl font-bold text-gray-800">
                        {item.value}
                      </h2>
                    </div>

                    <div className={`rounded-xl p-3 ${item.bg}`}>
                      <Icon className={item.color} size={24} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="mb-5 flex items-center gap-2">
                <TrendingUp className="text-green-600" size={20} />
                <h2 className="font-semibold text-gray-800">
                  Sales Overview
                </h2>
              </div>

              {salesChart.length ? (
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={salesChart}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip
                      formatter={(value) => formatCurrency(value)}
                    />
                    <Area
                      type="monotone"
                      dataKey="sales"
                      stroke="#16a34a"
                      fill="#bbf7d0"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <p className="py-20 text-center text-sm text-gray-400">
                  No sales data available.
                </p>
              )}
            </div>

            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="mb-5 flex items-center gap-2">
                <BarChart3 className="text-blue-600" size={20} />
                <h2 className="font-semibold text-gray-800">
                  Orders Overview
                </h2>
              </div>

              {orderChart.length ? (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={orderChart}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar
                      dataKey="orders"
                      fill="#2563eb"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="py-20 text-center text-sm text-gray-400">
                  No order data available.
                </p>
              )}
            </div>
          </div>

          {/* Order Status */}
          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-2">
              <CalendarDays className="text-purple-600" size={20} />
              <h2 className="font-semibold text-gray-800">
                Order Status Summary
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {[
                {
                  label: "Pending",
                  value: summary.pendingOrders,
                  color: "text-yellow-600",
                  bg: "bg-yellow-50",
                },
                {
                  label: "Processing",
                  value: summary.processingOrders,
                  color: "text-blue-600",
                  bg: "bg-blue-50",
                },
                {
                  label: "Completed",
                  value: summary.completedOrders,
                  color: "text-green-600",
                  bg: "bg-green-50",
                },
                {
                  label: "Cancelled",
                  value: summary.cancelledOrders,
                  color: "text-red-600",
                  bg: "bg-red-50",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`rounded-lg p-4 ${item.bg}`}
                >
                  <p className="text-sm text-gray-600">{item.label}</p>
                  <p className={`mt-2 text-2xl font-bold ${item.color}`}>
                    {item.value ?? 0}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {!loading && !error && !report && (
        <div className="rounded-xl bg-white p-8 text-center text-gray-500 shadow-sm">
          No report data available.
        </div>
      )}
    </div>
  );
};

export default Reports;
