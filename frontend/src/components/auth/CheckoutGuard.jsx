
"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

import { getCustomerProfile } from "@/services/authService";

export default function CheckoutGuard({ children }) {
  const router = useRouter();
  const pathname = usePathname();

  const [isChecking, setIsChecking] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const verifyCustomerSession = async () => {
      try {
        const response = await getCustomerProfile();

        if (!response?.success || !response?.customer) {
          throw new Error("Customer session is invalid.");
        }

        if (isMounted) {
          setIsAuthenticated(true);
          setIsChecking(false);
        }
      } catch (error) {
        if (!isMounted) return;

        setIsAuthenticated(false);
        setIsChecking(false);

        const redirectUrl = encodeURIComponent(
          pathname || "/checkout"
        );

        router.replace(`/account?redirect=${redirectUrl}`);
      }
    };

    verifyCustomerSession();

    return () => {
      isMounted = false;
    };
  }, [pathname, router]);

  if (isChecking || !isAuthenticated) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-[#FAF7F2]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-[#E9E3DA] border-t-[#A88965]" />

          <p className="text-sm tracking-wide text-[#746A5E]">
            Checking your account...
          </p>
        </div>
      </main>
    );
  }

  return children;
};