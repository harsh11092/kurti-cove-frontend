
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShoppingBag,
  ShoppingCart,
  Package,
  Users,
  BarChart3,
  PieChart,
  Zap,
  ArrowRight,
  CalendarDays,
  Leaf,
  TrendingUp,
  Tag,
} from "lucide-react";
import api from "../../api/axios";

const STATUS_COLORS = {
  pending: "#F0B34E",
  confirmed: "#7C9ACB",
  processing: "#A76BC4",
  shipped: "#4E9CC0",
  delivered: "#28683F",
  cancelled: "#D36B6B",
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getRelativeTime = (date) => {
  if (!date) return "Date unavailable";

  const diff = Math.max(0, Date.now() - new Date(date).getTime());
  const minutes = Math.floor(diff / 60000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hours ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} days ago`;

  return formatDate(date);
};

const getOrderProduct = (order) => {
  const item = order.items?.[0];
  if (!item) return "No product details";
  return item.name || item.product?.name || "Product";
};

const getSalesTotal = (orders) =>
  orders.reduce((total, order) => {
    return order.paymentStatus === "paid" &&
      order.orderStatus !== "cancelled"
      ? total + Number(order.totalAmount || 0)
      : total;
  }, 0);

const getSalesChartData = (orders, period) => {
  const now = new Date();
  let buckets = [];

  if (period === "This Year") {
    buckets = Array.from({ length: 12 }, (_, index) => {
      const date = new Date(now.getFullYear(), index, 1);

      return {
        label: date.toLocaleDateString("en-IN", { month: "short" }),
        start: new Date(now.getFullYear(), index, 1),
        end: new Date(now.getFullYear(), index + 1, 1),
        value: 0,
      };
    });
  } else {
    const target = new Date(
      now.getFullYear(),
      now.getMonth() + (period === "Last Month" ? -1 : 0),
      1
    );

    const year = target.getFullYear();
    const month = target.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const numberOfWeeks = Math.ceil(daysInMonth / 7);

    buckets = Array.from({ length: numberOfWeeks }, (_, index) => {
      const startDay = index * 7 + 1;
      const endDay = Math.min(startDay + 7, daysInMonth + 1);

      return {
        label: `Week ${index + 1}`,
        start: new Date(year, month, startDay),
        end: new Date(year, month, endDay),
        value: 0,
      };
    });
  }

  orders.forEach((order) => {
    if (
      order.paymentStatus !== "paid" ||
      order.orderStatus === "cancelled" ||
      !order.createdAt
    ) return;

    const orderDate = new Date(order.createdAt);

    const bucket = buckets.find(
      (item) => orderDate >= item.start && orderDate < item.end
    );

    if (bucket) {
      bucket.value += Number(order.totalAmount || 0);
    }
  });

  return buckets;
};

// Animated number component
function AnimatedNumber({ value, currency = false }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const target = Number(value) || 0;
    const duration = 1400;
    const startTime = performance.now();
    let animationFrame;

    const animate = (currentTime) => {
      const progress = Math.min(
        (currentTime - startTime) / duration,
        1
      );

      const eased = 1 - Math.pow(1 - progress, 4);
      setDisplayValue(Math.round(target * eased));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    setDisplayValue(0);
    animationFrame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationFrame);
  }, [value]);

  return (
    <span>
      {currency
        ? formatCurrency(displayValue)
        : displayValue.toLocaleString("en-IN")}
    </span>
  );
}

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState([]);
  const [salesPeriod, setSalesPeriod] = useState("This Month");

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setErrors([]);

      const results = await Promise.allSettled([
        api.get("/products"),
        api.get("/categories"),
        api.get("/orders"),
      ]);

      const newErrors = [];

      if (results[0].status === "fulfilled") {
        setProducts(results[0].value.data.products || []);
      } else {
        newErrors.push("Products");
      }

      if (results[1].status === "fulfilled") {
        setCategories(results[1].value.data.categories || []);
      } else {
        newErrors.push("Categories");
      }

      if (results[2].status === "fulfilled") {
        setOrders(results[2].value.data.orders || []);
      } else {
        newErrors.push("Orders");
      }

      setErrors(newErrors);
      setLoading(false);
    };

    fetchDashboardData();
  }, []);

  const totalStock = products.reduce(
    (total, product) => total + Number(product.stock || 0),
    0
  );

  const lowStock = products.filter(
    (product) => Number(product.stock || 0) <= 5
  ).length;

  const activeProducts = products.filter(
    (product) => product.status === "Active"
  ).length;

  const customers = new Set(
    orders
      .map((order) => order.customer?.email?.trim().toLowerCase())
      .filter(Boolean)
  );

  const totalSales = getSalesTotal(orders);

  const salesChart = useMemo(
    () => getSalesChartData(orders, salesPeriod),
    [orders, salesPeriod]
  );

  const chartMax = Math.max(
    ...salesChart.map((item) => item.value),
    0
  );

  const chartPoints = salesChart.map((item, index) => {
    const x =
      salesChart.length === 1
        ? 375
        : (index / (salesChart.length - 1)) * 750;

    const y =
      chartMax === 0
        ? 170
        : 170 - (item.value / chartMax) * 145;

    return [x, y];
  });

  const linePath = chartPoints
    .map(([x, y], index) =>
      `${index === 0 ? "M" : "L"} ${x} ${y}`
    )
    .join(" ");

  const areaPath = chartPoints.length
    ? `${linePath} L 750 190 L 0 190 Z`
    : "";

  const orderStatuses = Object.keys(STATUS_COLORS).map((status) => ({
    name: status,
    value: orders.filter(
      (order) => order.orderStatus === status
    ).length,
    color: STATUS_COLORS[status],
  }));

  const statusTotal = orderStatuses.reduce(
    (total, item) => total + item.value,
    0
  );

  let currentPercent = 0;

  const statusGradient = orderStatuses
    .filter((item) => item.value > 0)
    .map((item) => {
      const start = currentPercent;
      currentPercent += (item.value / (statusTotal || 1)) * 100;
      return `${item.color} ${start}% ${currentPercent}%`;
    })
    .join(", ");

  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
    )
    .slice(0, 5);

  const activities = [
    ...orders.map((order) => ({
      id: `order-${order._id}`,
      title: "Order received",
      detail: order.orderNumber || order._id,
      date: order.createdAt,
      icon: ShoppingBag,
      to: "/orders",
    })),
    ...products.map((product) => ({
      id: `product-${product._id}`,
      title: "Product added",
      detail: product.name,
      date: product.createdAt,
      icon: Package,
      to: "/products",
    })),
    ...categories.map((category) => ({
      id: `category-${category._id}`,
      title: "Category added",
      detail: category.name,
      date: category.createdAt,
      icon: Tag,
      to: "/categories",
    })),
  ]
    .filter((item) => item.date)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 4);

  const stats = [
    {
      title: "Total Sales",
      value: totalSales,
      currency: true,
      subtitle: "Paid orders",
      icon: ShoppingBag,
      to: "/orders",
    },
    {
      title: "Total Orders",
      value: orders.length,
      subtitle: "All orders",
      icon: ShoppingCart,
      to: "/orders",
    },
    {
      title: "Total Products",
      value: products.length,
      subtitle: `${activeProducts} active products`,
      icon: Package,
      to: "/products",
    },
    {
      title: "Customers",
      value: customers.size,
      subtitle: "Customers with orders",
      icon: Users,
      to: "/orders",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#DCE8C9] border-t-[#315D40]" />
          <p className="mt-4 text-sm text-[#596456]">
            Loading dashboard data...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 dashboard-page">
      <style>{`
        @keyframes dashboardFadeUp {
          from {
            opacity: 0;
            transform: translateY(22px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes salesLineReveal {
          from {
            stroke-dashoffset: 1;
          }
          to {
            stroke-dashoffset: 0;
          }
        }

        .dashboard-card {
          transition:
            transform 300ms ease,
            box-shadow 300ms ease,
            border-color 300ms ease,
            background-color 300ms ease;
        }

        .dashboard-card:hover {
          transform: translateY(-7px);
          border-color: #A8C78A;
          box-shadow: 0 14px 28px rgba(49, 93, 64, 0.13);
        }

        .dashboard-entry {
          animation: dashboardFadeUp 600ms ease both;
        }

        @media (prefers-reduced-motion: reduce) {
          .dashboard-card,
          .dashboard-entry {
            transition: none;
            animation: none;
          }
        }
      `}</style>

      {/* Welcome Section */}
      <section
        className="flex flex-wrap items-center justify-between gap-4 dashboard-entry"
      >
        <div>
          <h1 className="flex flex-wrap items-center gap-2 font-serif text-[30px] font-bold text-[#173F2D] md:text-[36px]">
            Welcome Back, Admin!
            <Leaf size={27} className="text-[#789B61]" />
          </h1>

          <p className="mt-1 text-[15px] text-[#596456]">
            Here's what's happening with your Kurti Cover store today.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-[#E5E3D5] bg-[#FFFEF8] px-4 py-3 text-sm font-medium text-[#263B2D] shadow-sm">
          <CalendarDays size={19} className="text-[#315D40]" />
          {new Date().toLocaleDateString("en-IN", {
            weekday: "short",
            day: "2-digit",
            month: "short",
            year: "numeric",
          })}
        </div>
      </section>

      {errors.length > 0 && (
        <div className="rounded-xl border border-[#E8C9A5] bg-[#FFF7E9] p-4 text-sm text-[#85551D]">
          Could not load: {errors.join(", ")}. Please check your API connection and authentication.
        </div>
      )}

      {/* Statistics Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item, index) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.title}
              to={item.to}
              style={{
                animationDelay: `${index * 120}ms`,
              }}
              className="dashboard-card dashboard-entry group relative flex min-h-[124px] items-center gap-4 overflow-hidden rounded-2xl border border-[#E6E3D5] bg-[#FFFEF8] p-5 shadow-sm active:scale-[0.98]"
            >
              <div className="flex h-[64px] w-[64px] shrink-0 items-center justify-center rounded-full bg-[#DCE8C9] transition-all duration-500 group-hover:rotate-12 group-hover:scale-110">
                <Icon size={30} className="text-[#315D40]" />
              </div>

              <div className="relative z-10 min-w-0 flex-1">
                <p className="text-[14px] text-[#5D655A]">
                  {item.title}
                </p>

                <h2 className="mt-1 break-words font-serif text-[25px] font-bold text-[#202C23]">
                  <AnimatedNumber
                    value={item.value}
                    currency={item.currency}
                  />
                </h2>

                <p className="mt-1 text-xs text-[#687166]">
                  {item.subtitle}
                </p>
              </div>

              <ArrowRight
                size={19}
                className="shrink-0 text-[#789B61] opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100"
              />
            </Link>
          );
        })}
      </section>

      {/* Inventory Summary */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            title: "Total Stock",
            value: totalStock,
            detail: "Units in inventory",
            icon: Package,
            to: "/products",
          },
          {
            title: "Low Stock Products",
            value: lowStock,
            detail: "Stock of 5 or less",
            icon: TrendingUp,
            to: "/products",
          },
          {
            title: "Total Categories",
            value: categories.length,
            detail: "Available categories",
            icon: Tag,
            to: "/categories",
          },
        ].map((item, index) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.title}
              to={item.to}
              style={{
                animationDelay: `${index * 120}ms`,
              }}
              className="dashboard-card dashboard-entry group flex items-center gap-4 rounded-2xl border border-[#E6E3D5] bg-[#FFFEF8] p-5 shadow-sm active:scale-[0.98]"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#DCE8C9] transition-transform duration-300 group-hover:scale-110">
                <Icon size={23} className="text-[#315D40]" />
              </div>

              <div className="flex-1">
                <p className="text-sm text-[#687166]">{item.title}</p>

                <h3 className="mt-1 font-serif text-2xl font-bold text-[#202C23]">
                  <AnimatedNumber value={item.value} />
                </h3>

                <p className="text-xs text-[#8A8F84]">{item.detail}</p>
              </div>

              <ArrowRight
                size={18}
                className="text-[#789B61] opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100"
              />
            </Link>
          );
        })}
      </section>

      {/* Sales + Order Status */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">

        {/* Sales Overview */}
        <div className="dashboard-card rounded-2xl border border-[#E6E3D5] bg-[#FFFEF8] p-5 shadow-sm xl:col-span-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-[18px] font-bold text-[#202C23]">
              <BarChart3 size={24} className="text-[#4F8B50]" />
              Sales Overview
            </h2>

            <select
              value={salesPeriod}
              onChange={(event) => setSalesPeriod(event.target.value)}
              className="rounded-full border border-[#E8E5D9] bg-[#FFFEF8] px-3 py-2 text-sm text-[#263B2D] outline-none"
            >
              <option>This Month</option>
              <option>Last Month</option>
              <option>This Year</option>
            </select>
          </div>

          {chartMax === 0 ? (
            <div className="flex h-[250px] flex-col items-center justify-center text-center">
              <BarChart3 size={38} className="text-[#A8B69B]" />
              <p className="mt-3 font-medium text-[#596456]">
                No paid sales data available
              </p>
              <p className="mt-1 text-xs text-[#8A8F84]">
                Sales will appear here when eligible orders are paid.
              </p>
            </div>
          ) : (
            <>
              <div className="relative">
                <div className="absolute inset-0 flex flex-col justify-between pb-8 pt-1">
                  {[1, 0.75, 0.5, 0.25, 0].map((value) => (
                    <div key={value} className="flex items-center gap-2">
                      <span className="w-14 text-[11px] text-[#6F756B]">
                        {formatCurrency(chartMax * value)}
                      </span>
                      <div className="flex-1 border-t border-[#EAE8DE]" />
                    </div>
                  ))}
                </div>

                <div className="relative ml-16 h-[215px]">
                  <svg
                    viewBox="0 0 750 190"
                    preserveAspectRatio="none"
                    className="h-full w-full overflow-visible"
                  >
                    <defs>
                      <linearGradient
                        id="salesFill"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#8EAE76" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="#C6D8B0" stopOpacity="0.12" />
                      </linearGradient>
                    </defs>

                    <path d={areaPath} fill="url(#salesFill)" />

                    <path
                      d={linePath}
                      fill="none"
                      stroke="#28653D"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      pathLength="1"
                      style={{
                        strokeDasharray: 1,
                        strokeDashoffset: 0,
                        animation: "salesLineReveal 1.5s ease-out both",
                      }}
                    />

                    {chartPoints.map(([x, y], index) => (
                      <circle
                        key={index}
                        cx={x}
                        cy={y}
                        r="6"
                        fill="#4F8B50"
                        stroke="#FFFEF8"
                        strokeWidth="3"
                        className="transition-all duration-300 hover:r-9"
                      />
                    ))}
                  </svg>
                </div>

                <div className="ml-16 mt-2 flex justify-between gap-2 text-[11px] text-[#70766C]">
                  {salesChart.map((item) => (
                    <span key={item.label}>{item.label}</span>
                  ))}
                </div>
              </div>

              <div className="mt-5 text-sm text-[#4F8B50]">
                Total paid sales:{" "}
                <strong>
                  {formatCurrency(
                    salesChart.reduce(
                      (sum, item) => sum + item.value,
                      0
                    )
                  )}
                </strong>
              </div>
            </>
          )}
        </div>

        {/* Order Status */}
        <div className="dashboard-card rounded-2xl border border-[#E6E3D5] bg-[#FFFEF8] p-5 shadow-sm xl:col-span-5">
          <h2 className="mb-7 flex items-center gap-2 text-[18px] font-bold text-[#202C23]">
            <PieChart size={24} className="text-[#4F8B50]" />
            Order Status
          </h2>

          <div className="flex flex-col items-center justify-center gap-7 sm:flex-row">
            <div
              className="relative flex h-[185px] w-[185px] shrink-0 items-center justify-center rounded-full transition-all duration-1000 hover:scale-105"
              style={{
                background:
                  statusTotal > 0
                    ? `conic-gradient(${statusGradient})`
                    : "#EAE8DE",
              }}
            >
              <div className="flex h-[116px] w-[116px] flex-col items-center justify-center rounded-full bg-[#FFFEF8]">
                <span className="font-serif text-[28px] font-bold text-[#202C23]">
                  <AnimatedNumber value={orders.length} />
                </span>
                <span className="text-sm text-[#6A7167]">Total</span>
              </div>
            </div>

            <div className="w-full max-w-[190px] space-y-4">
              {orderStatuses.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-3 rounded-lg p-1 transition-all duration-300 hover:translate-x-1 hover:bg-[#F5F6ED]"
                >
                  <span className="flex items-center gap-2 text-sm capitalize text-[#424A40]">
                    <span
                      className="h-3.5 w-3.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.name}
                  </span>

                  <strong className="text-sm text-[#202C23]">
                    {item.value}
                    <span className="ml-1 text-xs font-normal text-[#858B80]">
                      ({statusTotal
                        ? Math.round((item.value / statusTotal) * 100)
                        : 0}%)
                    </span>
                  </strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Recent Activity */}
      <section className="dashboard-card rounded-2xl border border-[#E6E3D5] bg-[#FFFEF8] p-5 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-[18px] font-bold text-[#202C23]">
            <Zap size={23} className="fill-[#7EAD67] text-[#4F8B50]" />
            Recent Activity
          </h2>
        </div>

        {activities.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#687166]">
            No recent activity available.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {activities.map((activity, index) => {
              const Icon = activity.icon;

              return (
                <Link
                  key={activity.id}
                  to={activity.to}
                  style={{
                    animationDelay: `${index * 100}ms`,
                  }}
                  className="dashboard-card dashboard-entry group flex items-center gap-3 rounded-xl border border-transparent bg-[#F8F8EF] p-4"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E6EEDB] transition-all duration-300 group-hover:rotate-12 group-hover:scale-110">
                    <Icon size={23} className="text-[#315D40]" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-medium text-[#263B2D]">
                      {activity.title}
                    </p>
                    <p className="truncate text-[12px] text-[#687166]">
                      {activity.detail}
                    </p>
                    <p className="text-[12px] text-[#8A8F84]">
                      {getRelativeTime(activity.date)}
                    </p>
                  </div>

                  <ArrowRight
                    size={16}
                    className="shrink-0 text-[#789B61] opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100"
                  />
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent Orders + Promotion */}
      <section className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">

        {/* Recent Orders */}
        <div className="dashboard-card overflow-hidden rounded-2xl border border-[#E6E3D5] bg-[#FFFEF8] p-5 shadow-sm xl:col-span-8">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-[20px] font-bold text-[#202C23]">
              <ShoppingCart size={25} className="text-[#315D40]" />
              Recent Orders
            </h2>

            <Link
              to="/orders"
              className="flex items-center gap-1 text-sm font-medium text-[#263B2D] transition-all hover:translate-x-1 hover:text-[#4F8B50]"
            >
              View All <ArrowRight size={16} />
            </Link>
          </div>

          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead>
                <tr className="bg-[#E8EBD9] text-[13px] font-semibold text-[#263B2D]">
                  <th className="rounded-l-xl px-3 py-3">Order ID</th>
                  <th className="px-3 py-3">Product</th>
                  <th className="px-3 py-3">Customer</th>
                  <th className="px-3 py-3">Amount</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="rounded-r-xl px-3 py-3">Date</th>
                </tr>
              </thead>

              <tbody>
                {recentOrders.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="py-10 text-center text-sm text-[#687166]"
                    >
                      No orders available yet.
                    </td>
                  </tr>
                ) : (
                  recentOrders.map((order) => (
                    <tr
                      key={order._id}
                      className="border-b border-[#EAE8DE] text-[13px] text-[#303A30] transition-colors duration-200 hover:bg-[#F5F6ED] last:border-0"
                    >
                      <td className="px-3 py-3 font-medium">
                        {order.orderNumber || order._id}
                      </td>

                      <td className="px-3 py-3">
                        {getOrderProduct(order)}
                      </td>

                      <td className="px-3 py-3">
                        {order.customer?.name || "—"}
                      </td>

                      <td className="px-3 py-3 font-semibold">
                        {formatCurrency(order.totalAmount)}
                      </td>

                      <td className="px-3 py-3">
                        <span className="rounded-full bg-[#E8EBD9] px-3 py-1 text-[12px] font-medium capitalize text-[#315D40]">
                          {order.orderStatus || "Unknown"}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-3 py-3">
                        {formatDate(order.createdAt)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Store Summary Banner */}
        <div className="dashboard-card group relative min-h-[215px] overflow-hidden rounded-2xl border border-[#DCE4C9] bg-[#E3EBCF] p-6 shadow-sm xl:col-span-4">
          <div className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-[#C3D6A8]/60 transition-transform duration-500 group-hover:scale-125" />

          <Leaf
            size={95}
            strokeWidth={1}
            className="absolute -right-4 bottom-[-15px] rotate-[-35deg] text-[#87A76A]/40 transition-transform duration-500 group-hover:rotate-[-50deg] group-hover:scale-110"
          />

          <div className="relative z-10 max-w-[230px]">
            <h2 className="font-serif text-[29px] font-bold italic text-[#1D4933]">
              Kurti Cover
            </h2>

            <p className="mt-3 text-[15px] leading-6 text-[#354D36]">
              Tradition in Style,
              <br />
              Elegance in Every Stitch
            </p>

            <div className="mt-4 space-y-2 text-sm text-[#315D40]">
              <p>
                Total stock: <strong>{totalStock}</strong>
              </p>
              <p>
                Active products: <strong>{activeProducts}</strong>
              </p>
              <p>
                Low stock: <strong>{lowStock}</strong>
              </p>
            </div>

            <Link
              to="/products"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#1D4933] px-4 py-2.5 text-[13px] font-medium text-white transition-all duration-300 hover:scale-105 hover:bg-[#326644]"
            >
              Manage Products
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="absolute bottom-0 right-0 flex h-full w-[36%] items-end justify-center opacity-20 transition-all duration-500 group-hover:scale-110">
            <Users size={130} className="text-[#315D40]" />
          </div>
        </div>
      </section>
    </div>
  );
}
