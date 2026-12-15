"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { showToast } from "@/lib/toast";
import { startDemoSession } from "@/lib/demoAuthStore";

export default function LoginForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const next = new URLSearchParams(window.location.search).get("next");
    let destination = "/";
    if (next) {
      try {
        const nextUrl = new URL(next, window.location.origin);
        if (nextUrl.origin === window.location.origin) {
          destination = `${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`;
        }
      } catch {
        destination = "/";
      }
    }

    startDemoSession(email);
    showToast("success", "Demo login started. No account was authenticated.");
    router.replace(destination);
  };

  return (
    <main className="flex-1 bg-white">
      <div className="mx-auto flex min-h-[calc(100vh-68px)] max-w-3xl flex-col items-center px-5 pb-16 pt-16 sm:pt-24">
        <Link href="/" aria-label="KurtiCove home" className="mb-6">
          <Image
            src="/images/kurticove.png"
            alt="KurtiCove"
            width={160}
            height={50}
            priority
            className="h-auto w-28"
          />
        </Link>

        <header className="mb-8 text-center">
          <h1 className="font-serif text-2xl font-bold text-[#171717] sm:text-3xl">
            Welcome Back
          </h1>
          <p className="mt-2 text-xs text-[#888]">Sign in to your account</p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="w-full max-w-[420px] border border-[#e6e6e6] bg-white px-6 py-8 sm:px-10"
        >
          <div>
            <label
              htmlFor="login-email"
              className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#777]"
            >
              Email
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="your@email.com"
              required
              className="h-11 w-full border border-[#dedede] bg-white px-3 text-sm text-[#222] outline-none transition placeholder:text-[#999] focus:border-[#781d4f]"
            />
          </div>

          <div className="mt-5">
            <label
              htmlFor="login-password"
              className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#777]"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                required
                className="h-11 w-full border border-[#dedede] bg-white px-3 pr-11 text-sm text-[#222] outline-none transition placeholder:text-[#999] focus:border-[#781d4f]"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-[#777] hover:text-[#781d4f]"
              >
                {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="mt-6 h-12 w-full bg-[#141414] text-[10px] font-bold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#333]"
          >
            Sign In
          </button>

          <div className="my-6 flex items-center gap-3 text-xs text-[#999]">
            <span className="h-px flex-1 bg-[#e6e6e6]" />
            <span>or</span>
            <span className="h-px flex-1 bg-[#e6e6e6]" />
          </div>

          <p className="text-center text-xs text-[#888]">
            New here?{" "}
            <Link
              href="/register"
              className="font-semibold text-[#171717] underline underline-offset-2 hover:text-[#781d4f]"
            >
              Create account
            </Link>
          </p>
        </form>

        <p className="mt-4 text-[10px] text-[#888]">
          Trusted by 10,000+ women across India
        </p>
        <p className="mt-2 text-[10px] text-[#aaa]">
          Demo preview · Account credentials are not verified
        </p>
      </div>
    </main>
  );
}
