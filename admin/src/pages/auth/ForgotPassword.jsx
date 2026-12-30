
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  ShieldCheck,
  LockKeyhole,
  Eye,
  EyeOff,
  Shirt,
  RefreshCw,
} from "lucide-react";
import Swal from "sweetalert2";
import api from "../../api/axios";

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const handleSendOtp = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const response = await api.post("/auth/forgot-password", {
        email: email.trim().toLowerCase(),
      });

      await Swal.fire({
        icon: "success",
        title: "Request Submitted",
        text: response.data.message,
        confirmButtonColor: "#28633F",
      });

      setStep(2);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Unable to Send OTP",
        text:
          error.response?.data?.message ||
          "Please try again later.",
        confirmButtonColor: "#28633F",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    if (!/^\d{6}$/.test(otp)) {
      return Swal.fire({
        icon: "warning",
        title: "Invalid OTP",
        text: "Please enter a valid 6-digit OTP.",
        confirmButtonColor: "#28633F",
      });
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/verify-reset-otp", {
        email: email.trim().toLowerCase(),
        otp,
      });

      if (!response.data.resetToken) {
        throw new Error("Reset token was not received.");
      }

      setResetToken(response.data.resetToken);
      setStep(3);

      Swal.fire({
        icon: "success",
        title: "OTP Verified",
        text: "Now create your new password.",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Verification Failed",
        text:
          error.response?.data?.message ||
          error.message ||
          "Invalid OTP.",
        confirmButtonColor: "#28633F",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (newPassword.length < 6) {
      return Swal.fire({
        icon: "warning",
        title: "Weak Password",
        text: "Password must be at least 6 characters.",
        confirmButtonColor: "#28633F",
      });
    }

    if (newPassword !== confirmPassword) {
      return Swal.fire({
        icon: "warning",
        title: "Password Mismatch",
        text: "Both passwords must match.",
        confirmButtonColor: "#28633F",
      });
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/reset-password", {
        email: email.trim().toLowerCase(),
        resetToken,
        newPassword,
        confirmPassword,
      });

      await Swal.fire({
        icon: "success",
        title: "Password Reset Successful!",
        text: response.data.message,
        confirmButtonColor: "#28633F",
      });

      navigate("/login", { replace: true });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Password Reset Failed",
        text:
          error.response?.data?.message ||
          "Unable to reset password. Please try again.",
        confirmButtonColor: "#28633F",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    try {
      setResending(true);

      const response = await api.post("/auth/forgot-password", {
        email: email.trim().toLowerCase(),
      });

      Swal.fire({
        icon: "success",
        title: "OTP Request Submitted",
        text: response.data.message,
        confirmButtonColor: "#28633F",
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Unable to Resend OTP",
        text:
          error.response?.data?.message ||
          "Please try again later.",
        confirmButtonColor: "#28633F",
      });
    } finally {
      setResending(false);
    }
  };

  const inputClass =
    "w-full h-[54px] pl-12 pr-4 rounded-xl border border-[#DCE5D8] bg-[#FAFBF7] text-[#263D2D] outline-none focus:border-[#4E875B] focus:ring-4 focus:ring-[#4E875B]/10 transition-all";

  return (
    <div className="min-h-screen bg-[#F5F3E9] p-3 sm:p-6 flex items-center justify-center">
      <div className="w-full max-w-[1050px] min-h-[620px] bg-white rounded-[30px] shadow-[0_20px_70px_rgba(25,76,53,0.12)] overflow-hidden grid lg:grid-cols-2">

        {/* LEFT SECTION */}
        <div className="flex flex-col justify-center px-7 py-12 sm:px-14 lg:px-16 bg-[#FFFEFA]">

          <div className="flex items-center gap-3 mb-12">
            <div className="w-12 h-12 rounded-xl bg-[#194C35] flex items-center justify-center">
              <Shirt className="text-white" size={25} />
            </div>

            <div>
              <h1 className="font-serif text-2xl font-bold text-[#194C35]">
                Kurti Cover
              </h1>
              <p className="text-[10px] tracking-[3px] text-[#83927E]">
                ADMINISTRATION
              </p>
            </div>
          </div>

          <div className="mb-8">
            <div className="flex items-center gap-2 text-[#59815B] text-sm font-medium mb-4">
              <ShieldCheck size={17} />
              Account Recovery
            </div>

            <h2 className="font-serif text-4xl font-bold text-[#194C35]">
              {step === 1 && "Forgot Password?"}
              {step === 2 && "Verify OTP"}
              {step === 3 && "Create New Password"}
            </h2>

            <p className="text-[#898D81] mt-4 text-sm leading-6">
              {step === 1 &&
                "Enter your registered admin email address to receive a password reset OTP."}
              {step === 2 &&
                `Enter the 6-digit verification code sent to ${email}.`}
              {step === 3 &&
                "Create a strong new password for your administrator account."}
            </p>
          </div>

          {/* STEP 1 */}
          {step === 1 && (
            <form onSubmit={handleSendOtp} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-[#354A39] mb-2">
                  Registered Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#82937D]"
                  />

                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your admin email"
                    required
                    autoComplete="email"
                    className={inputClass}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-[56px] rounded-xl bg-[#28633F] hover:bg-[#194C35] text-white font-semibold flex items-center justify-center gap-3 transition-all disabled:opacity-60"
              >
                {loading ? "Sending OTP..." : "Send Reset OTP"}
                {!loading && <ArrowRight size={19} />}
              </button>
            </form>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-[#354A39] mb-2">
                  Enter 6-Digit OTP
                </label>

                <div className="relative">
                  <ShieldCheck
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#82937D]"
                  />

                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="Enter OTP"
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full h-[56px] rounded-xl bg-[#28633F] hover:bg-[#194C35] text-white font-semibold flex items-center justify-center gap-3 disabled:opacity-60"
              >
                {loading ? "Verifying..." : "Verify OTP"}
                {!loading && <ArrowRight size={19} />}
              </button>

              <button
                type="button"
                onClick={handleResendOtp}
                disabled={resending}
                className="w-full flex items-center justify-center gap-2 text-sm font-semibold text-[#28633F] hover:underline disabled:opacity-60"
              >
                <RefreshCw size={16} />
                {resending ? "Requesting..." : "Resend OTP"}
              </button>
            </form>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <form onSubmit={handleResetPassword} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-[#354A39] mb-2">
                  New Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#82937D]"
                  />

                  <input
                    type={showPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    className={`${inputClass} pr-12`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#82937D]"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#354A39] mb-2">
                  Confirm New Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#82937D]"
                  />

                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    className={`${inputClass} pr-12`}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#82937D]"
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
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
                disabled={loading}
                className="w-full h-[56px] rounded-xl bg-[#28633F] hover:bg-[#194C35] text-white font-semibold flex items-center justify-center gap-3 disabled:opacity-60"
              >
                {loading ? "Resetting Password..." : "Reset Password"}
                {!loading && <ArrowRight size={19} />}
              </button>
            </form>
          )}

          <button
            type="button"
            onClick={() => navigate("/login")}
            className="mt-8 flex items-center justify-center gap-2 text-sm font-semibold text-[#28633F] hover:text-[#194C35] hover:underline"
          >
            <ArrowLeft size={17} />
            Back to Login
          </button>

          <div className="mt-8 pt-6 border-t border-[#E8EBE3]">
            <div className="flex items-center justify-center gap-2 text-[#6F816B] text-xs">
              <ShieldCheck size={16} />
              Secure Administrator Access
            </div>

            <p className="text-center text-xs text-[#A0A398] mt-4">
              © 2026 Kurti Cover. All rights reserved.
            </p>
          </div>
        </div>

        {/* RIGHT BRAND SECTION */}
        <div className="relative hidden lg:flex flex-col items-center justify-center overflow-hidden bg-[#194C35] p-12">
          <div className="absolute -top-28 -right-28 w-96 h-96 rounded-full bg-[#76A875]/20 blur-3xl" />
          <div className="absolute -bottom-32 -left-20 w-96 h-96 rounded-full bg-[#B2C98C]/20 blur-3xl" />

          <div className="relative z-10 text-center">
            <div className="flex justify-center mb-7">
              <div className="w-24 h-24 rounded-3xl bg-[#F8F7ED] flex items-center justify-center shadow-xl">
                <ShieldCheck size={52} className="text-[#28633F]" />
              </div>
            </div>

            <h2 className="font-serif text-4xl text-white font-bold">
              Account Security
            </h2>

            <p className="text-[#D2E0C9] mt-5 text-sm leading-7 max-w-sm">
              Your account protection matters. Verify your email and securely
              create a new password to regain access to your workspace.
            </p>

            <div className="mt-12 space-y-5 text-left">
              {[
                "Secure email verification",
                "One-time password protection",
                "Safe password recovery",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 text-[#E1EBD9]">
                  <ShieldCheck size={19} className="text-[#B9D39E]" />
                  <span className="text-sm">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="absolute bottom-12 font-serif italic text-[#C6D9B5] text-lg">
            Your Security, Our Priority
          </p>
        </div>
      </div>
    </div>
  );
}
