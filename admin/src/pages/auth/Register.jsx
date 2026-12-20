
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Shirt,
  User,
  Mail,
  Phone,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  Leaf,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  KeyRound,
} from "lucide-react";
import Swal from "sweetalert2";
import api from "../../api/axios";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (form.password.length < 6) {
      return Swal.fire({
        icon: "warning",
        title: "Weak Password",
        text: "Password must contain at least 6 characters.",
        confirmButtonColor: "#28633F",
      });
    }

    if (form.password !== form.confirmPassword) {
      return Swal.fire({
        icon: "warning",
        title: "Password Mismatch",
        text: "Password and confirm password do not match.",
        confirmButtonColor: "#28633F",
      });
    }

    try {
      setLoading(true);

      const response = await api.post("/registration", {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        password: form.password,
      });

      if (response.data.success) {
        setOtpSent(true);

        await Swal.fire({
          icon: "success",
          title: "OTP Sent!",
          text: response.data.message,
          confirmButtonColor: "#28633F",
        });
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Registration Failed",
        text:
          error.response?.data?.message ||
          "Unable to submit registration request.",
        confirmButtonColor: "#28633F",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();

    if (!/^\d{6}$/.test(otp)) {
      return Swal.fire({
        icon: "warning",
        title: "Invalid OTP",
        text: "Please enter the 6-digit OTP sent to your email.",
        confirmButtonColor: "#28633F",
      });
    }

    try {
      setVerifying(true);

      const response = await api.post("/registration/verify-otp", {
        email: form.email.trim().toLowerCase(),
        otp,
      });

      if (response.data.success) {
        await Swal.fire({
          icon: "success",
          title: "Email Verified!",
          text: "Your registration is now waiting for Super Admin approval.",
          confirmButtonColor: "#28633F",
        });

        navigate("/login", { replace: true });
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Verification Failed",
        text:
          error.response?.data?.message ||
          "Unable to verify OTP.",
        confirmButtonColor: "#28633F",
      });
    } finally {
      setVerifying(false);
    }
  };

  const handleResendOTP = async () => {
    try {
      setResending(true);

      const response = await api.post("/registration/resend-otp", {
        email: form.email.trim().toLowerCase(),
      });

      if (response.data.success) {
        setOtp("");

        Swal.fire({
          icon: "success",
          title: "New OTP Sent!",
          text: response.data.message,
          confirmButtonColor: "#28633F",
        });
      }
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

  return (
    <div className="min-h-screen bg-[#F5F3E9] p-3 sm:p-6 lg:p-10 flex items-center justify-center">

      <div className="w-full max-w-[1250px] min-h-[680px] bg-white rounded-[30px] shadow-[0_20px_70px_rgba(25,76,53,0.12)] overflow-hidden grid lg:grid-cols-2">

        {/* LEFT REGISTRATION SECTION */}

        <div className="relative flex flex-col justify-center px-7 py-12 sm:px-14 lg:px-16 bg-[#FFFEFA]">

          <div className="absolute top-0 left-0 w-40 h-40 bg-[#EAF1E3] rounded-full blur-3xl opacity-60" />

          {/* LOGO */}

          <div className="relative flex items-center gap-3 mb-8">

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

          {/* HEADING */}

          <div className="relative mb-7">

            <div className="flex items-center gap-2 text-[#59815B] text-sm font-medium mb-3">
              <Leaf size={17} />
              Join our workspace
            </div>

            <h2 className="font-serif text-4xl sm:text-5xl font-bold text-[#194C35] leading-tight">
              Create Your
              <br />
              <span className="text-[#71956C]">
                Account!
              </span>
            </h2>

            <p className="text-[#898D81] mt-3 text-sm leading-6">
              Register your account and become part of the Kurti Cover team.
            </p>

          </div>

          {/* REGISTRATION FORM */}

          {!otpSent ? (

            <form onSubmit={handleRegister} className="relative space-y-4">

              {/* NAME */}

              <div>
                <label className="block text-sm font-semibold text-[#354A39] mb-2">
                  Full Name
                </label>

                <div className="relative">
                  <User
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#82937D]"
                  />

                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                    autoComplete="name"
                    className="w-full h-[50px] pl-12 pr-4 rounded-xl border border-[#DCE5D8] bg-[#FAFBF7] text-[#263D2D] outline-none focus:border-[#4E875B] focus:ring-4 focus:ring-[#4E875B]/10 transition-all"
                  />
                </div>
              </div>

              {/* EMAIL */}

              <div>
                <label className="block text-sm font-semibold text-[#354A39] mb-2">
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#82937D]"
                  />

                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    required
                    autoComplete="email"
                    className="w-full h-[50px] pl-12 pr-4 rounded-xl border border-[#DCE5D8] bg-[#FAFBF7] text-[#263D2D] outline-none focus:border-[#4E875B] focus:ring-4 focus:ring-[#4E875B]/10 transition-all"
                  />
                </div>
              </div>

              {/* PHONE */}

              <div>
                <label className="block text-sm font-semibold text-[#354A39] mb-2">
                  Phone Number
                </label>

                <div className="relative">
                  <Phone
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#82937D]"
                  />

                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Enter your phone number"
                    autoComplete="tel"
                    className="w-full h-[50px] pl-12 pr-4 rounded-xl border border-[#DCE5D8] bg-[#FAFBF7] text-[#263D2D] outline-none focus:border-[#4E875B] focus:ring-4 focus:ring-[#4E875B]/10 transition-all"
                  />
                </div>
              </div>

              {/* PASSWORD */}

              <div>
                <label className="block text-sm font-semibold text-[#354A39] mb-2">
                  Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#82937D]"
                  />

                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Create password"
                    required
                    autoComplete="new-password"
                    className="w-full h-[50px] pl-12 pr-12 rounded-xl border border-[#DCE5D8] bg-[#FAFBF7] text-[#263D2D] outline-none focus:border-[#4E875B] focus:ring-4 focus:ring-[#4E875B]/10 transition-all"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#82937D]"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* CONFIRM PASSWORD */}

              <div>
                <label className="block text-sm font-semibold text-[#354A39] mb-2">
                  Confirm Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#82937D]"
                  />

                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm your password"
                    required
                    autoComplete="new-password"
                    className="w-full h-[50px] pl-12 pr-12 rounded-xl border border-[#DCE5D8] bg-[#FAFBF7] text-[#263D2D] outline-none focus:border-[#4E875B] focus:ring-4 focus:ring-[#4E875B]/10 transition-all"
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#82937D]"
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* CREATE ACCOUNT BUTTON */}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-[54px] rounded-xl bg-[#28633F] hover:bg-[#194C35] text-white font-semibold flex items-center justify-center gap-3 shadow-lg shadow-[#194C35]/15 transition-all hover:-translate-y-0.5 disabled:opacity-60"
              >
                {loading ? "Creating Account..." : "Create Account"}

                {!loading && <ArrowRight size={19} />}
              </button>

            </form>

          ) : (

            /* OTP VERIFICATION FORM */

            <form onSubmit={handleVerifyOTP} className="relative space-y-5">

              <div className="rounded-2xl bg-[#F0F5EB] border border-[#DCE8D6] p-5 text-center">

                <div className="w-14 h-14 rounded-full bg-[#DCEBD5] flex items-center justify-center mx-auto mb-3">
                  <Mail size={25} className="text-[#28633F]" />
                </div>

                <h3 className="font-serif text-xl font-bold text-[#194C35]">
                  Verify Your Email
                </h3>

                <p className="text-sm text-[#71816D] mt-2">
                  We sent a 6-digit OTP to
                </p>

                <p className="text-sm font-bold text-[#28633F] mt-1 break-all">
                  {form.email}
                </p>

              </div>

              <div>
                <label className="block text-sm font-semibold text-[#354A39] mb-2">
                  Enter 6-Digit OTP
                </label>

                <div className="relative">
                  <KeyRound
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#82937D]"
                  />

                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="Enter OTP"
                    required
                    className="w-full h-[58px] pl-12 pr-4 rounded-xl border border-[#DCE5D8] bg-[#FAFBF7] text-[#263D2D] text-xl tracking-[10px] font-bold outline-none focus:border-[#4E875B] focus:ring-4 focus:ring-[#4E875B]/10 transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={verifying}
                className="w-full h-[54px] rounded-xl bg-[#28633F] hover:bg-[#194C35] text-white font-semibold flex items-center justify-center gap-3 shadow-lg transition-all disabled:opacity-60"
              >
                {verifying ? "Verifying..." : "Verify Email"}

                {!verifying && <CheckCircle2 size={19} />}
              </button>

              <button
                type="button"
                onClick={handleResendOTP}
                disabled={resending}
                className="w-full text-sm font-semibold text-[#28633F] hover:underline disabled:opacity-60"
              >
                {resending ? "Sending OTP..." : "Didn't receive OTP? Resend OTP"}
              </button>

            </form>

          )}

          {/* LOGIN LINK */}

          <div className="relative mt-7 pt-5 border-t border-[#E8EBE3] text-center">

            <p className="text-sm text-[#71816D]">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-bold text-[#28633F] hover:underline"
              >
                Sign In
              </Link>
            </p>

            <div className="flex items-center justify-center gap-2 text-[#6F816B] text-xs mt-5">
              <ShieldCheck size={16} />
              Secure Registration Process
            </div>

          </div>

        </div>

        {/* RIGHT BRAND SHOWCASE */}

        <div className="relative hidden lg:flex flex-col items-center justify-center overflow-hidden bg-[#194C35] p-12">

          <div className="absolute -top-28 -right-28 w-96 h-96 rounded-full bg-[#76A875]/20 blur-3xl" />

          <div className="absolute -bottom-32 -left-20 w-96 h-96 rounded-full bg-[#B2C98C]/20 blur-3xl" />

          <div className="absolute top-16 right-16 text-[#C2D5A9]/40">
            <Leaf size={100} strokeWidth={0.8} />
          </div>

          <div className="absolute bottom-20 left-12 text-[#C2D5A9]/30">
            <Leaf size={80} strokeWidth={0.8} />
          </div>

          <div className="relative z-10 text-center mb-10">

            <div className="flex items-center justify-center gap-2 text-[#C6D9B5] text-xs tracking-[4px] mb-4">
              <Sparkles size={15} />
              ELEGANCE IN EVERY DETAIL
            </div>

            <h2 className="font-serif text-4xl xl:text-5xl text-white font-bold leading-tight">
              Be Part Of
              <br />
              Our Journey.
            </h2>

            <p className="text-[#D2E0C9] mt-4 text-sm">
              Together, let's grow with elegance.
            </p>

          </div>

          <div className="relative z-10 w-full max-w-[430px]">

            <div className="bg-[#F8F7ED] rounded-[26px] p-7 shadow-2xl rotate-[-2deg]">

              <div className="flex items-center gap-3 mb-7">
                <div className="w-12 h-12 rounded-full bg-[#E2EBD9] flex items-center justify-center">
                  <Shirt size={23} className="text-[#47784C]" />
                </div>

                <div>
                  <p className="text-[10px] tracking-[3px] text-[#789075]">
                    KURTI COVER
                  </p>

                  <h3 className="font-serif text-xl text-[#194C35] font-bold">
                    Team Registration
                  </h3>
                </div>
              </div>

              <div className="space-y-5">

                {[
                  "Create your account",
                  "Verify your email address",
                  "Wait for Super Admin approval",
                  "Access your dashboard",
                ].map((item, index) => (
                  <div key={item} className="flex items-center gap-4">

                    <div className="w-9 h-9 shrink-0 rounded-full bg-[#E2EBD9] flex items-center justify-center text-[#28633F] font-bold text-sm">
                      {index + 1}
                    </div>

                    <p className="text-sm font-semibold text-[#405B43]">
                      {item}
                    </p>

                  </div>
                ))}

              </div>

              <div className="mt-8 p-4 rounded-xl bg-[#EAF1E3] flex items-center gap-3">
                <ShieldCheck size={24} className="text-[#28633F]" />

                <p className="text-xs text-[#526B50] leading-5">
                  Your account is protected by email verification and administrator approval.
                </p>
              </div>

            </div>

          </div>

          <div className="relative z-10 mt-14 text-center">
            <p className="font-serif italic text-[#C6D9B5] text-lg">
              Grow Your Business With Style
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
