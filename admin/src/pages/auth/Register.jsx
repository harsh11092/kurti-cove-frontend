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
} from "lucide-react";
import Swal from "sweetalert2";
import api from "../../api/axios";
import OtpVerificationCard from "./OtpVerificationCard";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [otpSent, setOtpSent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleRegister = async (event) => {
    event.preventDefault();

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
          text:
            response.data.message ||
            "A verification code has been sent to your email.",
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

  const handleContinue = async () => {
    await Swal.fire({
      icon: "success",
      title: "Email Verified!",
      text: "Your registration is now waiting for Super Admin approval.",
      confirmButtonColor: "#28633F",
    });

    navigate("/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F3E9] p-3 sm:p-6 lg:p-10">
      <div className="grid min-h-[680px] w-full max-w-[1250px] overflow-hidden rounded-[30px] bg-white shadow-[0_20px_70px_rgba(25,76,53,0.12)] lg:grid-cols-2">

        {/* LEFT SECTION */}

        <div className="relative flex flex-col justify-center bg-[#FFFEFA] px-7 py-12 sm:px-14 lg:px-16">
          <div className="absolute left-0 top-0 h-40 w-40 rounded-full bg-[#EAF1E3] opacity-60 blur-3xl" />

          {/* LOGO */}

          <div className="relative mb-8 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#194C35]">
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
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-[#59815B]">
              <Leaf size={17} />
              {otpSent ? "Secure email verification" : "Join our workspace"}
            </div>

            <h2 className="font-serif text-4xl font-bold leading-tight text-[#194C35] sm:text-5xl">
              {otpSent ? (
                <>
                  Verify Your
                  <br />
                  <span className="text-[#71956C]">Email!</span>
                </>
              ) : (
                <>
                  Create Your
                  <br />
                  <span className="text-[#71956C]">Account!</span>
                </>
              )}
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#898D81]">
              {otpSent
                ? "Verify your email address to continue your registration."
                : "Register your account and become part of the Kurti Cover team."}
            </p>
          </div>

          {/* REGISTRATION FORM OR OTP CARD */}

          {!otpSent ? (
            <form onSubmit={handleRegister} className="relative space-y-4">

              {/* NAME */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#354A39]">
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
                    className="h-[50px] w-full rounded-xl border border-[#DCE5D8] bg-[#FAFBF7] pl-12 pr-4 text-[#263D2D] outline-none transition-all focus:border-[#4E875B] focus:ring-4 focus:ring-[#4E875B]/10"
                  />
                </div>
              </div>

              {/* EMAIL */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#354A39]">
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
                    className="h-[50px] w-full rounded-xl border border-[#DCE5D8] bg-[#FAFBF7] pl-12 pr-4 text-[#263D2D] outline-none transition-all focus:border-[#4E875B] focus:ring-4 focus:ring-[#4E875B]/10"
                  />
                </div>
              </div>

              {/* PHONE */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#354A39]">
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
                    className="h-[50px] w-full rounded-xl border border-[#DCE5D8] bg-[#FAFBF7] pl-12 pr-4 text-[#263D2D] outline-none transition-all focus:border-[#4E875B] focus:ring-4 focus:ring-[#4E875B]/10"
                  />
                </div>
              </div>

              {/* PASSWORD */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#354A39]">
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
                    className="h-[50px] w-full rounded-xl border border-[#DCE5D8] bg-[#FAFBF7] pl-12 pr-12 text-[#263D2D] outline-none transition-all focus:border-[#4E875B] focus:ring-4 focus:ring-[#4E875B]/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#82937D]"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* CONFIRM PASSWORD */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#354A39]">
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
                    className="h-[50px] w-full rounded-xl border border-[#DCE5D8] bg-[#FAFBF7] pl-12 pr-12 text-[#263D2D] outline-none transition-all focus:border-[#4E875B] focus:ring-4 focus:ring-[#4E875B]/10"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword((previous) => !previous)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#82937D]"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {/* CREATE ACCOUNT */}

              <button
                type="submit"
                disabled={loading}
                className="flex h-[54px] w-full items-center justify-center gap-3 rounded-xl bg-[#28633F] font-semibold text-white shadow-lg shadow-[#194C35]/15 transition-all hover:-translate-y-0.5 hover:bg-[#194C35] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Creating Account..." : "Create Account"}

                {!loading && <ArrowRight size={19} />}
              </button>
            </form>
          ) : (
            <div className="relative flex justify-center">
              <OtpVerificationCard
                email={form.email.trim().toLowerCase()}
                onContinue={handleContinue}
              />
            </div>
          )}

          {/* LOGIN LINK */}

          <div className="relative mt-7 border-t border-[#E8EBE3] pt-5 text-center">
            <p className="text-sm text-[#71816D]">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-bold text-[#28633F] hover:underline"
              >
                Sign In
              </Link>
            </p>

            <div className="mt-5 flex items-center justify-center gap-2 text-xs text-[#6F816B]">
              <ShieldCheck size={16} />
              Secure Registration Process
            </div>
          </div>
        </div>

        {/* RIGHT BRAND SHOWCASE */}

        <div className="relative hidden flex-col items-center justify-center overflow-hidden bg-[#194C35] p-12 lg:flex">
          <div className="absolute -right-28 -top-28 h-96 w-96 rounded-full bg-[#76A875]/20 blur-3xl" />
          <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-[#B2C98C]/20 blur-3xl" />

          <div className="absolute right-16 top-16 text-[#C2D5A9]/40">
            <Leaf size={100} strokeWidth={0.8} />
          </div>

          <div className="absolute bottom-20 left-12 text-[#C2D5A9]/30">
            <Leaf size={80} strokeWidth={0.8} />
          </div>

          <div className="relative z-10 mb-10 text-center">
            <div className="mb-4 flex items-center justify-center gap-2 text-xs tracking-[4px] text-[#C6D9B5]">
              <Sparkles size={15} />
              ELEGANCE IN EVERY DETAIL
            </div>

            <h2 className="font-serif text-4xl font-bold leading-tight text-white xl:text-5xl">
              Be Part Of
              <br />
              Our Journey.
            </h2>

            <p className="mt-4 text-sm text-[#D2E0C9]">
              Together, let's grow with elegance.
            </p>
          </div>

          <div className="relative z-10 w-full max-w-[430px]">
            <div className="rotate-[-2deg] rounded-[26px] bg-[#F8F7ED] p-7 shadow-2xl">
              <div className="mb-7 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E2EBD9]">
                  <Shirt size={23} className="text-[#47784C]" />
                </div>

                <div>
                  <p className="text-[10px] tracking-[3px] text-[#789075]">
                    KURTI COVER
                  </p>

                  <h3 className="font-serif text-xl font-bold text-[#194C35]">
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
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E2EBD9] text-sm font-bold text-[#28633F]">
                      {index + 1}
                    </div>

                    <p className="text-sm font-semibold text-[#405B43]">
                      {item}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex items-center gap-3 rounded-xl bg-[#EAF1E3] p-4">
                <ShieldCheck size={24} className="shrink-0 text-[#28633F]" />

                <p className="text-xs leading-5 text-[#526B50]">
                  Your account is protected by email verification and
                  administrator approval.
                </p>
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-14 text-center">
            <p className="font-serif text-lg italic text-[#C6D9B5]">
              Grow Your Business With Style
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}