
import {
  ShoppingBag,
  ShoppingCart,
  Package,
  Users,
  TrendingUp,
  BarChart3,
  PieChart,
  Zap,
  UserPlus,
  Tag,
  ArrowRight,
  CalendarDays,
  Leaf,
} from "lucide-react";

const stats = [
  { title: "Total Sales", value: "₹45,890", growth: "12.5%", icon: ShoppingBag },
  { title: "Total Orders", value: "128", growth: "8.2%", icon: ShoppingCart },
  { title: "Total Products", value: "256", growth: "5.1%", icon: Package },
  { title: "Total Customers", value: "840", growth: "10.3%", icon: Users },
];

const activities = [
  { title: "New order received", detail: "#ORD-1024", time: "2 min ago", icon: ShoppingBag },
  { title: "Product added", detail: "Floral Kurti", time: "5 min ago", icon: Package },
  { title: "Customer registered", detail: "Priya Sharma", time: "8 min ago", icon: UserPlus },
  { title: "Coupon applied", detail: "WELCOME10", time: "12 min ago", icon: Tag },
];

const orders = [
  { id: "#ORD-1024", product: "Floral Cotton Kurti", customer: "Neha Sharma", amount: "₹1,299", status: "Delivered", date: "24 Apr, 10:45" },
  { id: "#ORD-1023", product: "Anarkali Kurti", customer: "Pooja Verma", amount: "₹1,499", status: "Pending", date: "24 Apr, 09:20" },
  { id: "#ORD-1022", product: "Printed Rayon Kurti", customer: "Sneha Patel", amount: "₹1,399", status: "Delivered", date: "24 Apr, 08:15" },
];

export default function Dashboard() {
  return (
    <div className="w-full space-y-6">

      {/* Welcome Section */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex flex-wrap items-center gap-2 font-serif text-[30px] font-bold text-[#173F2D] md:text-[36px]">
            Welcome Back, Admin!
            <Leaf size={27} className="text-[#789B61]" />
          </h1>
          <p className="mt-1 text-[15px] text-[#596456]">
            Here's what's happening with your Kurti Cover store today.
          </p>
        </div>

        <button className="flex items-center gap-2 rounded-full border border-[#E5E3D5] bg-[#FFFEF8] px-4 py-3 text-sm font-medium text-[#263B2D] shadow-sm hover:bg-[#E9EBDD]">
          <CalendarDays size={19} className="text-[#315D40]" />
          Thu, 24 Apr 2025
          <span>⌄</span>
        </button>
      </section>

      {/* Statistics Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="group relative flex min-h-[124px] cursor-pointer items-center gap-4 overflow-hidden rounded-2xl border border-[#E6E3D5] bg-[#FFFEF8] p-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-2 hover:border-[#A8C78A] hover:shadow-lg"
            >
              <div className="flex h-[64px] w-[64px] shrink-0 items-center justify-center rounded-full bg-[#DCE8C9] transition-transform duration-300 group-hover:scale-110">
                <Icon size={30} className="text-[#315D40]" />
              </div>

              <div className="relative z-10">
                <p className="text-[14px] text-[#5D655A]">{item.title}</p>
                <h2 className="mt-1 font-serif text-[28px] font-bold text-[#202C23]">
                  {item.value}
                </h2>
                <p className="mt-1 flex items-center gap-1 text-sm font-medium text-[#38804A]">
                  <TrendingUp size={16} />
                  {item.growth}
                </p>
              </div>

              <svg
                viewBox="0 0 120 55"
                className="absolute -bottom-1 right-0 h-[65px] w-[120px] opacity-25"
                fill="none"
              >
                <path
                  d="M0 49 L20 39 L35 42 L52 25 L68 30 L86 14 L101 20 L120 3 V55 H0Z"
                  fill="#A8C78A"
                />
                <path
                  d="M0 49 L20 39 L35 42 L52 25 L68 30 L86 14 L101 20 L120 3"
                  stroke="#4F8B50"
                  strokeWidth="2.5"
                />
              </svg>
            </div>
          );
        })}
      </section>

      {/* First Row: Sales + Order Status */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">

        {/* Sales Overview */}
        <div className="rounded-2xl border border-[#E6E3D5] bg-[#FFFEF8] p-5 shadow-sm transition-all duration-300 hover:shadow-md xl:col-span-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-[18px] font-bold text-[#202C23]">
              <BarChart3 size={24} className="text-[#4F8B50]" />
              Sales Overview
            </h2>

            <select className="rounded-full border border-[#E8E5D9] bg-[#FFFEF8] px-3 py-2 text-sm text-[#263B2D] outline-none">
              <option>This Month</option>
              <option>Last Month</option>
              <option>This Year</option>
            </select>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex flex-col justify-between pb-8 pt-1">
              {[40, 30, 20, 10, 0].map((value) => (
                <div key={value} className="flex items-center gap-2">
                  <span className="w-7 text-[12px] text-[#6F756B]">{value}k</span>
                  <div className="flex-1 border-t border-[#EAE8DE]" />
                </div>
              ))}
            </div>

            <div className="relative ml-9 h-[215px]">
              <svg
                viewBox="0 0 750 190"
                preserveAspectRatio="none"
                className="h-full w-full overflow-visible"
              >
                <defs>
                  <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8EAE76" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#C6D8B0" stopOpacity="0.12" />
                  </linearGradient>
                </defs>

                <path
                  d="M0 145 Q90 95 150 110 T300 120 T450 50 T600 95 T750 30 L750 190 L0 190 Z"
                  fill="url(#salesFill)"
                />

                <path
                  d="M0 145 Q90 95 150 110 T300 120 T450 50 T600 95 T750 30"
                  fill="none"
                  stroke="#28653D"
                  strokeWidth="4"
                  strokeLinecap="round"
                />

                {[
                  [0, 145],
                  [150, 110],
                  [300, 120],
                  [450, 50],
                  [600, 95],
                  [750, 30],
                ].map(([x, y], index) => (
                  <circle
                    key={index}
                    cx={x}
                    cy={y}
                    r="7"
                    fill="#4F8B50"
                    stroke="#FFFEF8"
                    strokeWidth="3"
                  />
                ))}
              </svg>
            </div>

            <div className="ml-9 mt-2 flex justify-between text-[12px] text-[#70766C]">
              <span>Week 1</span>
              <span>Week 2</span>
              <span>Week 3</span>
              <span>Week 4</span>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 text-sm text-[#4F8B50]">
            <TrendingUp size={17} />
            <span className="font-medium">Sales are growing this month</span>
          </div>
        </div>

        {/* Order Status */}
        <div className="rounded-2xl border border-[#E6E3D5] bg-[#FFFEF8] p-5 shadow-sm transition-all duration-300 hover:shadow-md xl:col-span-5">
          <h2 className="mb-7 flex items-center gap-2 text-[18px] font-bold text-[#202C23]">
            <PieChart size={24} className="text-[#4F8B50]" />
            Order Status
          </h2>

          <div className="flex flex-col items-center justify-center gap-7 sm:flex-row">
            <div
              className="relative flex h-[185px] w-[185px] shrink-0 items-center justify-center rounded-full"
              style={{
                background:
                  "conic-gradient(#28683F 0% 62%, #F0B34E 62% 86%, #A76BC4 86% 100%)",
              }}
            >
              <div className="flex h-[116px] w-[116px] flex-col items-center justify-center rounded-full bg-[#FFFEF8]">
                <span className="font-serif text-[28px] font-bold text-[#202C23]">128</span>
                <span className="text-sm text-[#6A7167]">Total</span>
              </div>
            </div>

            <div className="w-full max-w-[190px] space-y-5">
              {[
                { name: "Delivered", value: "62%", color: "#28683F" },
                { name: "Pending", value: "24%", color: "#F0B34E" },
                { name: "Cancelled", value: "14%", color: "#A76BC4" },
              ].map((item) => (
                <div key={item.name} className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-sm text-[#424A40]">
                    <span
                      className="h-3.5 w-3.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.name}
                  </span>
                  <strong className="text-sm text-[#202C23]">{item.value}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Second Row: Recent Activity */}
      <section className="rounded-2xl border border-[#E6E3D5] bg-[#FFFEF8] p-5 shadow-sm transition-all duration-300 hover:shadow-md">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-[18px] font-bold text-[#202C23]">
            <Zap size={23} className="fill-[#7EAD67] text-[#4F8B50]" />
            Recent Activity
          </h2>

          <button className="flex items-center gap-1 text-sm font-medium text-[#263B2D] hover:text-[#4F8B50]">
            View All <ArrowRight size={16} />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {activities.map((activity) => {
            const Icon = activity.icon;

            return (
              <div key={activity.title} className="flex items-center gap-3 rounded-xl bg-[#F8F8EF] p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E6EEDB]">
                  <Icon size={23} className="text-[#315D40]" />
                </div>

                <div>
                  <p className="text-[14px] font-medium text-[#263B2D]">{activity.title}</p>
                  <p className="text-[12px] text-[#687166]">{activity.detail}</p>
                  <p className="text-[12px] text-[#8A8F84]">{activity.time}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Third Row: Orders + Promotion */}
      <section className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">

        {/* Recent Orders */}
        <div className="overflow-hidden rounded-2xl border border-[#E6E3D5] bg-[#FFFEF8] p-5 shadow-sm transition-all duration-300 hover:shadow-md xl:col-span-8">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-[20px] font-bold text-[#202C23]">
              <ShoppingCart size={25} className="text-[#315D40]" />
              Recent Orders
            </h2>

            <button className="flex items-center gap-1 text-sm font-medium text-[#263B2D] hover:text-[#4F8B50]">
              View All <ArrowRight size={16} />
            </button>
          </div>

          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead>
                <tr className="bg-[#E8EBD9] text-[13px] font-semibold text-[#263B2D]">
                  <th className="rounded-l-xl px-3 py-3">#Order ID</th>
                  <th className="px-3 py-3">Product</th>
                  <th className="px-3 py-3">Customer</th>
                  <th className="px-3 py-3">Amount</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="rounded-r-xl px-3 py-3">Date</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <tr
                    key={order.id}
                    className="border-b border-[#EAE8DE] text-[13px] text-[#303A30] last:border-0"
                  >
                    <td className="px-3 py-3 font-medium">{order.id}</td>
                    <td className="px-3 py-3">{order.product}</td>
                    <td className="px-3 py-3">{order.customer}</td>
                    <td className="px-3 py-3 font-semibold">{order.amount}</td>
                    <td className="px-3 py-3">
                      <span
                        className={`rounded-full px-3 py-1 text-[12px] font-medium ${
                          order.status === "Delivered"
                            ? "bg-[#DDEBD3] text-[#28683F]"
                            : "bg-[#FCE6C5] text-[#A66516]"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">{order.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Promotional Banner */}
        <div className="group relative min-h-[215px] cursor-pointer overflow-hidden rounded-2xl border border-[#DCE4C9] bg-[#E3EBCF] p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg xl:col-span-4">
          <div className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-[#C3D6A8]/60" />

          <Leaf
            size={95}
            strokeWidth={1}
            className="absolute -right-4 bottom-[-15px] rotate-[-35deg] text-[#87A76A]/40"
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

            <button className="mt-4 flex items-center gap-2 rounded-full bg-[#1D4933] px-4 py-2.5 text-[13px] font-medium text-white transition hover:bg-[#326644]">
              Manage Products
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="absolute bottom-0 right-0 flex h-full w-[36%] items-end justify-center opacity-20">
            <Users size={130} className="text-[#315D40]" />
          </div>
        </div>
      </section>

    </div>
  );
}
