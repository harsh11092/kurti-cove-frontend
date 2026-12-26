"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Eye, EyeOff, ArrowRight, LockKeyhole } from "lucide-react";
import { toast } from "sonner";

function AccountForm() {
  const searchParams = useSearchParams();

  const requestedRedirect = searchParams.get("redirect");

  const redirectTo =
    requestedRedirect?.startsWith("/") &&
    !requestedRedirect.startsWith("//")
      ? requestedRedirect
      : "/checkout";

  const [activeTab, setActiveTab] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [termsAccepted, setTermsAccepted] = useState(
    () =>
      typeof window !== "undefined" &&
      sessionStorage.getItem("cloths-terms-accepted") === "true"
  );

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    remember: false,
  });

  const isLogin = activeTab === "login";

  // Ternary operator password validation
  const passwordValid =
    formData.password.length >= 8
      ? true
      : false;

  const passwordsMatch =
    formData.password === formData.confirmPassword
      ? true
      : false;

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const switchTab = (tab) => {
    if (tab === activeTab) return;

    setActiveTab(tab);
    setTermsAccepted(
      tab === "signup" &&
      sessionStorage.getItem("cloths-terms-accepted") === "true"
    );

    setFormData({
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      remember: false,
    });

    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!isLogin && !formData.name.trim()) {
      toast.error("Please enter your full name.");
      return;
    }

    if (!formData.email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }

    if (!formData.password) {
      toast.error("Please enter your password.");
      return;
    }

    if (!isLogin && !passwordValid) {
      toast.error("Password must be at least 8 characters.");
      return;
    }

    if (!isLogin && !passwordsMatch) {
      toast.error("Passwords do not match.");
      return;
    }

    if (!isLogin && !termsAccepted) {
      toast.error("Please accept Terms & Conditions.");
      return;
    }

    toast.info(
      "Login and signup will be available after backend integration."
    );
  };

  const inputClass =
    "w-full border border-[#655044] bg-[#29221E] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-[#B3A092] focus:border-[#D2B17A]";

  return (
    <main className="h-[calc(100dvh-5rem)] overflow-hidden bg-[#342D27] px-0 py-0 text-white sm:px-2 sm:py-2 lg:px-3 lg:py-3">

      <div className="mx-auto grid h-full w-full max-w-[1450px] overflow-hidden border border-[#665343] bg-[#3C322B] shadow-2xl lg:grid-cols-2">

        {/* Fashion Image */}
        <div
          className={`relative hidden h-full overflow-hidden lg:block ${
            isLogin ? "lg:order-1" : "lg:order-2"
          }`}
        >
          <img
            src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=85"
            alt="CLOTHS luxury fashion editorial"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#17110E]/90 via-[#241A14]/20 to-[#241A14]/20" />

          <div className="absolute left-8 top-8 xl:left-12 xl:top-10">
            <Link
              href="/"
              className="font-serif text-3xl tracking-[0.18em] text-white"
            >
              CLOTHS
            </Link>
          </div>

          <div className="absolute bottom-12 left-8 right-8 xl:left-12 xl:right-12">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[4px] text-[#E0BD82]">
              The Art Of Dressing
            </p>

            <h1 className="max-w-md font-serif text-5xl leading-tight text-white">
              Elegance is an attitude.
            </h1>

            <p className="mt-5 max-w-sm text-sm leading-7 text-white/75">
              Discover timeless fashion, curated collections and a
              shopping experience made just for you.
            </p>

            <div className="mt-8 h-px w-16 bg-[#D0AD75]" />
          </div>
        </div>

        {/* Login / Signup Form */}
        <div
          className={`flex h-full items-center justify-center overflow-y-auto px-5 py-4 sm:px-8 lg:px-6 lg:py-4 xl:px-8 ${
            isLogin ? "lg:order-2" : "lg:order-1"
          }`}
        >
          <div className="w-full max-w-md">

            {/* Mobile Logo */}
            <Link
              href="/"
              className="mb-6 block text-center font-serif text-3xl tracking-[0.18em] text-white lg:hidden"
            >
              CLOTHS
            </Link>

            {/* Heading */}
            <div className="mb-6 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#806344] bg-[#49392D]">
                <LockKeyhole size={20} className="text-[#D5B47C]" />
              </div>

              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[3px] text-[#D5B47C]">
                Welcome To CLOTHS
              </p>

              <h2 className="font-serif text-3xl sm:text-4xl">
                {isLogin ? "Welcome Back" : "Create Account"}
              </h2>

              <p className="mt-2 text-sm text-[#C0AEA0]">
                {isLogin
                  ? "Sign in to continue your style journey."
                  : "Join us and discover your personal style."}
              </p>
            </div>

            {/* Tabs */}
            <div className="mb-5 grid grid-cols-2 border-b border-[#655044]">
              <button
                type="button"
                onClick={() => switchTab("login")}
                className={`pb-3 text-xs font-semibold uppercase tracking-[2px] transition ${
                  isLogin
                    ? "border-b-2 border-[#D5B47C] text-[#D5B47C]"
                    : "text-[#B09D8E] hover:text-white"
                }`}
              >
                Sign In
              </button>

              <button
                type="button"
                onClick={() => switchTab("signup")}
                className={`pb-3 text-xs font-semibold uppercase tracking-[2px] transition ${
                  !isLogin
                    ? "border-b-2 border-[#D5B47C] text-[#D5B47C]"
                    : "text-[#B09D8E] hover:text-white"
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">

              {!isLogin && (
                <div>
                  <label className="mb-2 block text-xs font-medium text-[#E2D5C9]">
                    Full Name *
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                    autoComplete="name"
                    className={inputClass}
                  />
                </div>
              )}

              <div>
                <label className="mb-2 block text-xs font-medium text-[#E2D5C9]">
                  Email Address *
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                  autoComplete="email"
                  className={inputClass}
                />
              </div>

              {/* Password */}
              <div>
                <label className="mb-2 block text-xs font-medium text-[#E2D5C9]">
                  Password *
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    required
                    minLength={isLogin ? undefined : 8}
                    autoComplete={
                      isLogin ? "current-password" : "new-password"
                    }
                    className={`${inputClass} pr-12`}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((prev) => !prev)
                    }
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#C0AEA0] hover:text-[#D5B47C]"
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>

                {/* Password Validation */}
                {!isLogin && formData.password.length > 0 && (
                  <p
                    className={`mt-1.5 text-xs ${
                      passwordValid
                        ? "text-green-400"
                        : "text-[#D5B47C]"
                    }`}
                  >
                    {passwordValid
                      ? "✓ Password looks good"
                      : "Password must contain at least 8 characters"}
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              {!isLogin && (
                <div>
                  <label className="mb-2 block text-xs font-medium text-[#E2D5C9]">
                    Confirm Password *
                  </label>

                  <div className="relative">
                    <input
                      type={
                        showConfirmPassword ? "text" : "password"
                      }
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Confirm your password"
                      required
                      minLength={8}
                      autoComplete="new-password"
                      className={`${inputClass} pr-12`}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword((prev) => !prev)
                      }
                      aria-label={
                        showConfirmPassword
                          ? "Hide password"
                          : "Show password"
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#C0AEA0] hover:text-[#D5B47C]"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>
                  </div>

                  {/* Confirm Password Validation */}
                  {formData.confirmPassword.length > 0 && (
                    <p
                      className={`mt-1.5 text-xs ${
                        passwordsMatch
                          ? "text-green-400"
                          : "text-red-400"
                      }`}
                    >
                      {passwordsMatch
                        ? "✓ Passwords match"
                        : "Passwords do not match"}
                    </p>
                  )}
                </div>
              )}

              {/* Remember Me */}
              {isLogin && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-[#C0AEA0]">
                    <input
                      type="checkbox"
                      name="remember"
                      checked={formData.remember}
                      onChange={handleChange}
                      className="accent-[#D5B47C]"
                    />
                    Remember me
                  </label>

                  <button
                    type="button"
                    onClick={() =>
                      toast.info(
                        "Password recovery will be available after backend integration."
                      )
                    }
                    className="text-xs text-[#D5B47C] transition hover:text-white"
                  >
                    Forgot Password?
                  </button>
                </div>
              )}

              {/* Terms & Conditions */}
              {!isLogin && (
                <div className="space-y-3">
                  <label className="flex cursor-pointer items-start gap-3 text-xs leading-6 text-[#C0AEA0]">
                    <input
                      type="checkbox"
                      checked={termsAccepted}
                      onChange={(e) =>
                        setTermsAccepted(e.target.checked)
                      }
                      className="mt-1 h-4 w-4 shrink-0 accent-[#D5B47C]"
                    />

                    <span>
                      I have read and agree to the{" "}
                      <Link
                        href="/terms"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[#D5B47C] underline underline-offset-4 hover:text-white"
                      >
                        Terms & Conditions
                      </Link>
                      .
                    </span>
                  </label>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={
                  !isLogin &&
                  (!termsAccepted || !passwordValid || !passwordsMatch)
                }
                className="group flex w-full items-center justify-center gap-3 bg-[#D0AD75] px-6 py-3.5 text-xs font-bold uppercase tracking-[2px] text-[#241B15] transition duration-300 hover:bg-[#E2C28C] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isLogin ? "Sign In" : "Create Account"}

                <ArrowRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                />
              </button>
            </form>

            {/* Bottom */}
            <div className="mt-5 border-t border-[#655044] pt-4 text-center">
              <p className="text-xs text-[#C0AEA0]">
                {isLogin
                  ? "Don't have an account?"
                  : "Already have an account?"}{" "}
                <button
                  type="button"
                  onClick={() =>
                    switchTab(isLogin ? "signup" : "login")
                  }
                  className="font-semibold text-[#D5B47C] hover:text-white"
                >
                  {isLogin ? "Sign Up" : "Sign In"}
                </button>
              </p>
            </div>

          </div>
        </div>
      </div>
    </main>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#342D27] text-[#D5B47C]">
          Please wait...
        </main>
      }
    >
      <AccountForm />
    </Suspense>
  );
}