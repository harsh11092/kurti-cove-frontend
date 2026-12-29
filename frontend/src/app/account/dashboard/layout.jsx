"use client";

import {
  Suspense,
  cloneElement,
  isValidElement,
  useEffect,
  useState,
} from "react";

import Link from "next/link";

import {
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";

import {
  LayoutDashboard,
  Package,
  Heart,
  MapPin,
  UserRound,
  LockKeyhole,
  LogOut,
  ShoppingBag,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import {
  getCustomerProfile,
  logoutCustomer,
} from "@/services/authService";

import { useWishlist } from "@/context/WishlistContext";

const navigation = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "orders", label: "My Orders", icon: Package },
  { id: "wishlist", label: "My Wishlist", icon: Heart },
  { id: "addresses", label: "My Addresses", icon: MapPin },
  { id: "profile", label: "My Profile", icon: UserRound },
  { id: "password", label: "Change Password", icon: LockKeyhole },
];

function DashboardLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAF7F2]">
      <div className="text-center">
        <LoaderCircle
          size={36}
          className="mx-auto animate-spin text-[#A88658]"
        />
        <p className="mt-4 text-sm tracking-wide text-[#746A5E]">
          Preparing your dashboard...
        </p>
      </div>
    </div>
  );
}

function DashboardLayoutContent({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const { wishlistCount } = useWishlist();

  const [customer, setCustomer] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [error, setError] = useState("");

  const currentQuery = searchParams.toString();

  const activeSection =
    pathname === "/account/dashboard/orders"
      ? "orders"
      : searchParams.get("section") || "overview";

  // Verify customer session using HttpOnly cookie.
  useEffect(() => {
    let isMounted = true;

    const verifyCustomer = async () => {
      try {
        const response = await getCustomerProfile();

        if (!response?.success || !response?.customer) {
          throw new Error("Unable to verify your account.");
        }

        if (!isMounted) return;

        setCustomer(response.customer);
        setError("");
      } catch (err) {
        if (!isMounted) return;

        if (err.status === 401 || err.status === 403) {
          const redirectDestination = currentQuery
            ? `${pathname}?${currentQuery}`
            : pathname;

          router.replace(
            `/account?redirect=${encodeURIComponent(
              redirectDestination
            )}`
          );

          return;
        }

        setError(
          err.message || "Unable to load your dashboard."
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    verifyCustomer();

    return () => {
      isMounted = false;
    };
  }, [pathname, router, currentQuery]);

  // Open mobile sidebar when Header My Account link is clicked.
  useEffect(() => {
    if (!customer || searchParams.get("openMenu") !== "1") {
      return;
    }

    setIsMobileMenuOpen(true);

    const params = new URLSearchParams(currentQuery);
    params.delete("openMenu");

    const remainingQuery = params.toString();

    const cleanUrl = remainingQuery
      ? `${pathname}?${remainingQuery}`
      : pathname;

    router.replace(cleanUrl, { scroll: false });
  }, [customer, pathname, router, currentQuery, searchParams]);

  // Dashboard navigation.
  const handleNavigation = (section) => {
    setIsMobileMenuOpen(false);

    if (section === "orders") {
      router.push("/account/dashboard/orders");
      return;
    }

    if (section === "overview") {
      router.push("/account/dashboard");
      return;
    }

    router.push(`/account/dashboard?section=${section}`);
  };

  // Customer logout.
  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    setError("");

    try {
      await logoutCustomer();
      router.replace("/account");
    } catch (err) {
      setError(
        err.message || "Unable to logout. Please try again."
      );

      setIsLoggingOut(false);
    }
  };

  if (isLoading) {
    return <DashboardLoading />;
  }

  if (error && !customer) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF7F2] px-5">
        <div className="max-w-md text-center">
          <AlertCircle
            size={42}
            className="mx-auto text-[#A88658]"
          />

          <h2 className="mt-5 font-serif text-2xl text-[#1A1716]">
            Unable to load dashboard
          </h2>

          <p className="mt-3 text-sm text-[#746A5E]">
            {error}
          </p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 bg-[#1A1716] px-7 py-3 text-xs font-semibold uppercase tracking-widest text-white transition hover:bg-[#8B735B]"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Pass customer and active section to dashboard page.
  const dashboardContent = isValidElement(children)
    ? cloneElement(children, {
        customer,
        activeSection,
      })
    : children;

  return (
    <div className="min-h-screen w-full bg-[#FAF7F2]">
      <div className="flex w-full items-stretch">

        {/* Dashboard Sidebar */}
        <aside
          className={`fixed left-0 top-20 z-[60] flex h-[calc(100vh-5rem)] w-[280px] flex-col border-r border-[#E5DCCF] bg-white transition-transform duration-300 ${
            isMobileMenuOpen
              ? "translate-x-0"
              : "-translate-x-full"
          } lg:sticky lg:top-20 lg:z-[30] lg:translate-x-0 lg:self-start`}
        >
          {/* Customer Information */}
          <div className="flex shrink-0 items-center gap-3 border-b border-[#E5DCCF] px-6 py-6">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F0EBE3] text-[#8B735B]">
              {customer?.profileImage ? (
                <img
                  src={customer.profileImage}
                  alt={customer.name || "Customer"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <UserRound size={23} />
              )}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#1A1716]">
                {customer?.name}
              </p>

              <p className="mt-1 truncate text-xs text-[#8B735B]">
                {customer?.email}
              </p>
            </div>
          </div>

          {/* Account Navigation */}
          <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-6">
            <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[2px] text-[#A69A8B]">
              Account Menu
            </p>

            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigation(item.id)}
                  className={`flex w-full items-center gap-3 px-3 py-3 text-left text-sm transition duration-200 ${
                    isActive
                      ? "bg-[#F5EFE6] font-semibold text-[#8B735B]"
                      : "text-[#746A5E] hover:bg-[#FAF7F2] hover:text-[#1A1716]"
                  }`}
                >
                  <Icon size={19} strokeWidth={1.6} />

                  {item.label}

                  {item.id === "wishlist" && wishlistCount > 0 && (
                    <span className="ml-auto text-xs">
                      {wishlistCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Sidebar Footer */}
          <div className="shrink-0 border-t border-[#E5DCCF] p-5">
            <Link
              href="/"
              onClick={() => setIsMobileMenuOpen(false)}
              className="mb-3 flex items-center gap-3 px-3 py-3 text-sm text-[#746A5E] transition hover:text-[#1A1716]"
            >
              <ShoppingBag size={19} />
              Continue Shopping
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="flex w-full items-center gap-3 px-3 py-3 text-sm text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoggingOut ? (
                <LoaderCircle
                  size={19}
                  className="animate-spin"
                />
              ) : (
                <LogOut size={19} />
              )}

              {isLoggingOut ? "Signing Out..." : "Sign Out"}
            </button>

            {error && (
              <p className="mt-2 px-3 text-xs text-red-600">
                {error}
              </p>
            )}
          </div>
        </aside>

        {/* Mobile Overlay */}
        {isMobileMenuOpen && (
          <button
            type="button"
            aria-label="Close account sidebar"
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-x-0 bottom-0 top-20 z-[50] bg-black/40 lg:hidden"
          />
        )}

        {/* Dashboard Content */}
        <main
          className={`min-h-screen min-w-0 flex-1 px-5 py-8 md:px-8 md:py-10 lg:px-10 lg:py-12 ${
            isMobileMenuOpen
              ? "hidden lg:block"
              : "block"
          }`}
        >
          {dashboardContent}
        </main>
      </div>
    </div>
  );
}

// Suspense boundary for useSearchParams().
export default function DashboardLayout({ children }) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardLayoutContent>
        {children}
      </DashboardLayoutContent>
    </Suspense>
  );
}
