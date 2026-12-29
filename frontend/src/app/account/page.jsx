
"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Eye,
  EyeOff,
  ArrowRight,
  LockKeyhole,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";

import {
  registerCustomer,
  verifyCustomerEmail,
  resendCustomerOTP,
  loginCustomer,
  getCustomerProfile,
  forgotCustomerPassword,
  verifyCustomerResetOTP,
  resetCustomerPassword,
} from "@/services/authService";

function AccountForm() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const requestedRedirect = searchParams.get("redirect");

  const redirectTo =
    requestedRedirect?.startsWith("/") &&
    !requestedRedirect.startsWith("//")
      ? requestedRedirect
      : "/account/dashboard";

  const [activeTab, setActiveTab] = useState("login");
  const [flow, setFlow] = useState("account");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    remember: false,
  });

  const isLogin = activeTab === "login";

  const passwordValid = formData.password.length >= 8;
  const passwordsMatch =
    formData.password === formData.confirmPassword;

  // CHECK EXISTING CUSTOMER SESSION
  useEffect(() => {
    let isMounted = true;

    const checkSession = async () => {
      try {
        const response = await getCustomerProfile();

        if (isMounted && response.success) {
          router.replace(redirectTo);
          return;
        }
      } catch (error) {
        // No valid session. Allow login page to appear.
      } finally {
        if (isMounted) {
          setCheckingSession(false);
        }
      }
    };

    checkSession();

    return () => {
      isMounted = false;
    };
  }, [router, redirectTo]);

  useEffect(() => {
    if (searchParams.get("termsAccepted") === "true") {
      setTermsAccepted(
        sessionStorage.getItem("cloths-terms-accepted") === "true"
      );
    }
  }, [searchParams]);

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const switchTab = (tab) => {
    setActiveTab(tab);
    setFlow("account");
    setOtp("");
    setResetToken("");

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

  // CUSTOMER LOGIN / SIGNUP
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    if (flow === "account") {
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

      setLoading(true);

      try {
        if (isLogin) {
          const response = await loginCustomer(
            formData.email.trim(),
            formData.password,
            formData.remember
          );

          if (!response.success) {
            throw new Error(response.message || "Login failed.");
          }

          // Backend sets the HttpOnly session cookie.
          // No authentication token is stored in browser storage.

          toast.success("Welcome back! Login successful.");

          router.replace(redirectTo);
        } else {
          const response = await registerCustomer({
            name: formData.name.trim(),
            email: formData.email.trim(),
            password: formData.password,
            termsAccepted: true,
          });

          if (!response.success) {
            throw new Error(response.message || "Signup failed.");
          }

          setFormData((prev) => ({
            ...prev,
            email: response.email || prev.email.trim(),
            password: "",
            confirmPassword: "",
          }));

          setOtp("");
          setFlow("verify-email");

          toast.success("Verification OTP sent to your email.");
        }
      } catch (error) {
        toast.error(error.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }
  };

  // VERIFY SIGNUP OTP
  const handleVerifyEmail = async (e) => {
    e.preventDefault();

    if (!/^\d{6}$/.test(otp)) {
      toast.error("Please enter a valid 6-digit OTP.");
      return;
    }

    setLoading(true);

    try {
      const response = await verifyCustomerEmail(
        formData.email.trim(),
        otp
      );

      if (!response.success) {
        throw new Error(response.message || "OTP verification failed.");
      }

      setOtp("");
      setFlow("account");
      setActiveTab("login");

      setFormData((prev) => ({
        ...prev,
        password: "",
        confirmPassword: "",
        remember: false,
      }));

      toast.success("Email verified successfully. Please login.");
    } catch (error) {
      toast.error(error.message || "Unable to verify OTP.");
    } finally {
      setLoading(false);
    }
  };

  // RESEND SIGNUP OTP
  const handleResendOTP = async () => {
    if (loading) return;

    setLoading(true);

    try {
      const response = await resendCustomerOTP(
        formData.email.trim()
      );

      if (!response.success) {
        throw new Error(response.message || "Unable to resend OTP.");
      }

      setOtp("");
      toast.success("A new verification OTP has been sent.");
    } catch (error) {
      toast.error(error.message || "Unable to resend OTP.");
    } finally {
      setLoading(false);
    }
  };

  // FORGOT PASSWORD
  const handleForgotPassword = async (e) => {
    e.preventDefault();

    if (!formData.email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }

    setLoading(true);

    try {
      const response = await forgotCustomerPassword(
        formData.email.trim()
      );

      if (!response.success) {
        throw new Error(response.message || "Request failed.");
      }

      setOtp("");
      setFlow("verify-reset");

      toast.success(
        "If an account exists, a password reset OTP has been sent."
      );
    } catch (error) {
      toast.error(error.message || "Unable to process request.");
    } finally {
      setLoading(false);
    }
  };

  // VERIFY PASSWORD RESET OTP
  const handleVerifyResetOTP = async (e) => {
    e.preventDefault();

    if (!/^\d{6}$/.test(otp)) {
      toast.error("Please enter a valid 6-digit OTP.");
      return;
    }

    setLoading(true);

    try {
      const response = await verifyCustomerResetOTP(
        formData.email.trim(),
        otp
      );

      if (!response.success || !response.resetToken) {
        throw new Error(
          response.message || "OTP verification failed."
        );
      }

      setResetToken(response.resetToken);
      setOtp("");
      setFlow("reset-password");

      toast.success("OTP verified. Set your new password.");
    } catch (error) {
      toast.error(error.message || "Unable to verify OTP.");
    } finally {
      setLoading(false);
    }
  };

  // RESET PASSWORD
  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (!formData.password || formData.password.length < 8) {
      toast.error("Password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await resetCustomerPassword(
        resetToken,
        formData.password
      );

      if (!response.success) {
        throw new Error(response.message || "Password reset failed.");
      }

      setResetToken("");
      setOtp("");
      setFlow("account");
      setActiveTab("login");

      setFormData((prev) => ({
        ...prev,
        password: "",
        confirmPassword: "",
      }));

      toast.success("Password reset successfully. Please login.");
    } catch (error) {
      toast.error(error.message || "Unable to reset password.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full border border-[#655044] bg-[#29221E] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-[#B3A092] focus:border-[#D2B17A]";

  const isAccountScreen = flow === "account";
  const isVerifyEmail = flow === "verify-email";
  const isForgotPassword = flow === "forgot-password";
  const isVerifyReset = flow === "verify-reset";
  const isResetPassword = flow === "reset-password";

  const heading = isAccountScreen
    ? isLogin
      ? "Welcome Back"
      : "Create Account"
    : isVerifyEmail
      ? "Verify Your Email"
      : isForgotPassword
        ? "Forgot Password"
        : isVerifyReset
          ? "Verify Reset OTP"
          : "Create New Password";

  const description = isAccountScreen
    ? isLogin
      ? "Sign in to continue your style journey."
      : "Join us and discover your personal style."
    : isVerifyEmail
      ? "Enter the 6-digit OTP sent to your email address."
      : isForgotPassword
        ? "Enter your registered email to recover your account."
        : isVerifyReset
          ? "Enter the password reset OTP sent to your email."
          : "Choose a strong password for your account.";

  // WAIT WHILE CHECKING EXISTING SESSION
  if (checkingSession) {
    return (
      <main className="flex h-[calc(100dvh-5rem)] items-center justify-center bg-[#342D27] text-[#D5B47C]">
        Please wait...
      </main>
    );
  }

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

        {/* Authentication Form */}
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
                {heading}
              </h2>

              <p className="mt-2 text-sm text-[#C0AEA0]">
                {description}
              </p>
            </div>

            {/* Login / Signup Tabs */}
            {isAccountScreen && (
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
            )}

            {/* Signup / Login */}
            {isAccountScreen && (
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

                {/* Remember Me / Forgot Password */}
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
                      onClick={() => setFlow("forgot-password")}
                      className="text-xs text-[#D5B47C] transition hover:text-white"
                    >
                      Forgot Password?
                    </button>
                  </div>
                )}

                {/* Terms */}
                {!isLogin && (
                  <div className="space-y-3">
                    <label className="flex cursor-pointer items-start gap-3 text-xs leading-6 text-[#C0AEA0]">
                      <input
                        type="checkbox"
                        checked={termsAccepted}
                        onChange={(e) => {
                          const accepted = e.target.checked;

                          setTermsAccepted(accepted);

                          if (accepted) {
                            sessionStorage.setItem(
                              "cloths-terms-accepted",
                              "true"
                            );
                          } else {
                            sessionStorage.removeItem(
                              "cloths-terms-accepted"
                            );
                          }
                        }}
                        className="mt-1 h-4 w-4 shrink-0 accent-[#D5B47C]"
                      />

                      <span>
                        I have read and agree to the{" "}
                        <Link
                          href="/terms"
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
                    loading ||
                    (!isLogin &&
                      (!termsAccepted ||
                        !passwordValid ||
                        !passwordsMatch))
                  }
                  className="group flex w-full items-center justify-center gap-3 bg-[#D0AD75] px-6 py-3.5 text-xs font-bold uppercase tracking-[2px] text-[#241B15] transition duration-300 hover:bg-[#E2C28C] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {loading
                    ? "Please Wait..."
                    : isLogin
                      ? "Sign In"
                      : "Create Account"}

                  {!loading && (
                    <ArrowRight
                      size={17}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  )}
                </button>
              </form>
            )}

            {/* VERIFY SIGNUP OTP */}
            {isVerifyEmail && (
              <form
                onSubmit={handleVerifyEmail}
                className="space-y-4"
              >
                <p className="text-center text-sm text-[#C0AEA0]">
                  OTP sent to{" "}
                  <span className="font-semibold text-[#D5B47C]">
                    {formData.email}
                  </span>
                </p>

                <div>
                  <label className="mb-2 block text-xs font-medium text-[#E2D5C9]">
                    Verification OTP *
                  </label>

                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="Enter 6-digit OTP"
                    required
                    className={`${inputClass} text-center text-lg tracking-[8px]`}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || otp.length !== 6}
                  className="w-full bg-[#D0AD75] px-6 py-3.5 text-xs font-bold uppercase tracking-[2px] text-[#241B15] transition hover:bg-[#E2C28C] disabled:opacity-40"
                >
                  {loading ? "Verifying..." : "Verify Email"}
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={handleResendOTP}
                  className="w-full text-xs font-semibold text-[#D5B47C] hover:text-white disabled:opacity-40"
                >
                  Resend OTP
                </button>
              </form>
            )}

            {/* FORGOT PASSWORD */}
            {isForgotPassword && (
              <form
                onSubmit={handleForgotPassword}
                className="space-y-4"
              >
                <div>
                  <label className="mb-2 block text-xs font-medium text-[#E2D5C9]">
                    Registered Email Address *
                  </label>

                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        email: e.target.value,
                      }))
                    }
                    placeholder="Enter your registered email"
                    required
                    className={inputClass}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#D0AD75] px-6 py-3.5 text-xs font-bold uppercase tracking-[2px] text-[#241B15] transition hover:bg-[#E2C28C] disabled:opacity-40"
                >
                  {loading ? "Please Wait..." : "Send Reset OTP"}
                </button>

                <button
                  type="button"
                  onClick={() => setFlow("account")}
                  className="flex w-full items-center justify-center gap-2 text-xs text-[#D5B47C] hover:text-white"
                >
                  <ArrowLeft size={15} />
                  Back to Sign In
                </button>
              </form>
            )}

            {/* VERIFY RESET OTP */}
            {isVerifyReset && (
              <form
                onSubmit={handleVerifyResetOTP}
                className="space-y-4"
              >
                <p className="text-center text-sm text-[#C0AEA0]">
                  Enter the reset OTP sent to{" "}
                  <span className="font-semibold text-[#D5B47C]">
                    {formData.email}
                  </span>
                </p>

                <div>
                  <label className="mb-2 block text-xs font-medium text-[#E2D5C9]">
                    Password Reset OTP *
                  </label>

                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="Enter 6-digit OTP"
                    required
                    className={`${inputClass} text-center text-lg tracking-[8px]`}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || otp.length !== 6}
                  className="w-full bg-[#D0AD75] px-6 py-3.5 text-xs font-bold uppercase tracking-[2px] text-[#241B15] transition hover:bg-[#E2C28C] disabled:opacity-40"
                >
                  {loading ? "Verifying..." : "Verify OTP"}
                </button>

                <button
                  type="button"
                  onClick={() => setFlow("forgot-password")}
                  className="flex w-full items-center justify-center gap-2 text-xs text-[#D5B47C] hover:text-white"
                >
                  <ArrowLeft size={15} />
                  Back
                </button>
              </form>
            )}

            {/* RESET PASSWORD */}
            {isResetPassword && (
              <form
                onSubmit={handleResetPassword}
                className="space-y-4"
              >
                <div>
                  <label className="mb-2 block text-xs font-medium text-[#E2D5C9]">
                    New Password *
                  </label>

                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={formData.password}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          password: e.target.value,
                        }))
                      }
                      placeholder="Enter new password"
                      required
                      minLength={8}
                      autoComplete="new-password"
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
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-[#E2D5C9]">
                    Confirm New Password *
                  </label>

                  <div className="relative">
                    <input
                      type={
                        showConfirmPassword ? "text" : "password"
                      }
                      value={formData.confirmPassword}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          confirmPassword: e.target.value,
                        }))
                      }
                      placeholder="Confirm new password"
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
                </div>

                <button
                  type="submit"
                  disabled={
                    loading ||
                    formData.password.length < 8 ||
                    formData.password !== formData.confirmPassword
                  }
                  className="w-full bg-[#D0AD75] px-6 py-3.5 text-xs font-bold uppercase tracking-[2px] text-[#241B15] transition hover:bg-[#E2C28C] disabled:opacity-40"
                >
                  {loading ? "Updating..." : "Reset Password"}
                </button>
              </form>
            )}

            {/* Bottom */}
            {isAccountScreen && (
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
            )}

            {!isAccountScreen && !isVerifyEmail && (
              <div className="mt-5 border-t border-[#655044] pt-4 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setFlow("account");
                    setOtp("");
                    setResetToken("");
                    setShowPassword(false);
                    setShowConfirmPassword(false);
                    setFormData((prev) => ({
                      ...prev,
                      password: "",
                      confirmPassword: "",
                    }));
                  }}
                  className="text-xs font-semibold text-[#D5B47C] hover:text-white"
                >
                  Back to Sign In
                </button>
              </div>
            )}

            {isVerifyEmail && (
              <div className="mt-5 border-t border-[#655044] pt-4 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setFlow("account");
                    setActiveTab("login");
                    setOtp("");
                  }}
                  className="text-xs font-semibold text-[#D5B47C] hover:text-white"
                >
                  Back to Sign In
                </button>
              </div>
            )}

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
};