
"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

export default function CheckoutGuard({ children }) {
  const router = useRouter();
  const pathname = usePathname();

  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const redirectUrl = encodeURIComponent(
      pathname || "/checkout"
    );

    router.replace(`/account?redirect=${redirectUrl}`);

    setIsChecking(false);
  }, [pathname, router]);

  if (isChecking) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-[#FAF7F2]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-[#E9E3DA] border-t-[#A88965]" />

          <p className="text-sm tracking-wide text-[#746A5E]">
            Redirecting to account...
          </p>
        </div>
      </main>
    );
  }

  return null;
}
