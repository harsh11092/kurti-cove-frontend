
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  ArrowRight,
  Leaf,
  ShoppingBag,
  Sparkles,
  ShieldCheck,
  Shirt,
  CheckCircle2,
} from "lucide-react";
import Swal from "sweetalert2";
import api from "../../api/axios";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        email: email.trim().toLowerCase(),
        password,
      });

      if (response.data.success && response.data.token) {
        localStorage.removeItem("adminToken");
        sessionStorage.removeItem("adminToken");

        if (rememberMe) {
          localStorage.setItem("adminToken", response.data.token);
        } else {
          sessionStorage.setItem("adminToken", response.data.token);
        }

        localStorage.setItem(
          "adminData",
          JSON.stringify(response.data.admin)
        );

        await Swal.fire({
          icon: "success",
          title: "Welcome Back!",
          text: "Your dashboard is ready.",
          timer: 1400,
          showConfirmButton: false,
        });

        navigate("/dashboard", { replace: true });
      } else {
        throw new Error(response.data.message || "Login failed.");
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Login Failed",
        text:
          error.response?.data?.message ||
          error.message ||
          "Please check your credentials.",
        confirmButtonColor: "#28633F",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F3E9] p-3 sm:p-6 lg:p-10 flex items-center justify-center">

      <div className="w-full max-w-[1250px] min-h-[680px] bg-white rounded-[30px] shadow-[0_20px_70px_rgba(25,76,53,0.12)] overflow-hidden grid lg:grid-cols-2">

        {/* LEFT LOGIN SECTION */}

        <div className="relative flex flex-col justify-center px-7 py-12 sm:px-14 lg:px-20 bg-[#FFFEFA]">

          <div className="absolute top-0 left-0 w-40 h-40 bg-[#EAF1E3] rounded-full blur-3xl opacity-60" />

          {/* LOGO */}

          <div className="relative flex items-center gap-3 mb-10">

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

          <div className="relative mb-8">

            <div className="flex items-center gap-2 text-[#59815B] text-sm font-medium mb-4">
              <Leaf size={17} />
              Welcome to your workspace
            </div>

            <h2 className="font-serif text-4xl sm:text-5xl font-bold text-[#194C35] leading-tight">
              Welcome
              <br />
              <span className="text-[#71956C]">
                Back!
              </span>
            </h2>

            <p className="text-[#898D81] mt-4 text-sm leading-6">
              Sign in to manage your fashion business
              and keep everything growing beautifully.
            </p>

          </div>

          {/* LOGIN FORM */}

          <form onSubmit={handleLogin} className="relative space-y-5">

            {/* EMAIL */}

            <div>
              <label className="block text-sm font-semibold text-[#354A39] mb-2">
                Email Address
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
                  placeholder="Enter your email"
                  required
                  autoComplete="username"
                  className="w-full h-[54px] pl-12 pr-4 rounded-xl border border-[#DCE5D8] bg-[#FAFBF7] text-[#263D2D] outline-none focus:border-[#4E875B] focus:ring-4 focus:ring-[#4E875B]/10 transition-all"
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
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#82937D]"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  className="w-full h-[54px] pl-12 pr-12 rounded-xl border border-[#DCE5D8] bg-[#FAFBF7] text-[#263D2D] outline-none focus:border-[#4E875B] focus:ring-4 focus:ring-[#4E875B]/10 transition-all"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#82937D] hover:text-[#194C35]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>

              </div>
            </div>

            {/* REMEMBER ME AND FORGOT PASSWORD */}

            <div className="flex flex-wrap items-center justify-between gap-3">

              <label className="flex items-center gap-2 cursor-pointer select-none">

                <input
                  type="checkbox"
                  required
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 accent-[#28633F] cursor-pointer"
                />

                <span className="text-sm text-[#52634F]">
                  Remember Me
                </span>

              </label>

              <button
                type="button"
                onClick={() => navigate("/forgot-password")}
                className="text-sm font-semibold text-[#28633F] hover:text-[#194C35] hover:underline"
              >
                Forgot Password?
              </button>

            </div>

            {/* LOGIN BUTTON */}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-[56px] rounded-xl bg-[#28633F] hover:bg-[#194C35] text-white font-semibold flex items-center justify-center gap-3 shadow-lg shadow-[#194C35]/15 transition-all hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Signing In..." : "Sign In"}

              {!loading && <ArrowRight size={19} />}
            </button>

          </form>

          {/* CREATE NEW ACCOUNT */}

          <div className="relative mt-6 text-center">

            <p className="text-sm text-[#71816D]">
              Don't have an account?{" "}

              <Link
                to="/register"
                className="font-bold text-[#28633F] hover:text-[#194C35] hover:underline"
              >
                Create a New Account
              </Link>
            </p>

          </div>

          {/* FOOTER */}

          <div className="relative mt-7 pt-6 border-t border-[#E8EBE3]">

            <div className="flex items-center justify-center gap-2 text-[#6F816B] text-xs">
              <ShieldCheck size={16} />
              Secure Administrator Access
            </div>

            <p className="text-center text-xs text-[#A0A398] mt-4">
              © 2026 Kurti Cover. All rights reserved.
            </p>

          </div>

        </div>

        {/* RIGHT BRAND SHOWCASE */}

        <div className="relative hidden lg:flex flex-col items-center justify-center overflow-hidden bg-[#194C35] p-12">

          {/* BACKGROUND DECORATIONS */}

          <div className="absolute -top-28 -right-28 w-96 h-96 rounded-full bg-[#76A875]/20 blur-3xl" />

          <div className="absolute -bottom-32 -left-20 w-96 h-96 rounded-full bg-[#B2C98C]/20 blur-3xl" />

          <div className="absolute top-16 right-16 text-[#C2D5A9]/40">
            <Leaf size={100} strokeWidth={0.8} />
          </div>

          <div className="absolute bottom-20 left-12 text-[#C2D5A9]/30">
            <Leaf size={80} strokeWidth={0.8} />
          </div>

          {/* TOP TEXT */}

          <div className="relative z-10 text-center mb-10">

            <div className="flex items-center justify-center gap-2 text-[#C6D9B5] text-xs tracking-[4px] mb-4">
              <Sparkles size={15} />
              ELEGANCE IN EVERY DETAIL
            </div>

            <h2 className="font-serif text-4xl xl:text-5xl text-white font-bold leading-tight">
              Your Style.
              <br />
              Your Business.
            </h2>

            <p className="text-[#D2E0C9] mt-4 text-sm">
              Everything you need, beautifully managed.
            </p>

          </div>

          {/* SHOWCASE CARD */}

          <div className="relative z-10 w-full max-w-[430px]">

            <div className="absolute -top-7 -left-7 w-24 h-24 bg-[#E8EEDC]/20 rounded-full blur-2xl" />

            <div className="bg-[#F8F7ED] rounded-[26px] p-5 shadow-2xl rotate-[-2deg]">

              <div className="flex justify-between items-center mb-5">

                <div>
                  <p className="text-[10px] tracking-[3px] text-[#789075]">
                    KURTI COVER
                  </p>

                  <h3 className="font-serif text-xl text-[#194C35] font-bold mt-1">
                    Boutique Collection
                  </h3>
                </div>

                <div className="w-10 h-10 rounded-full bg-[#E2EBD9] flex items-center justify-center">
                  <Leaf size={20} className="text-[#47784C]" />
                </div>

              </div>

              {/* DECORATIVE FASHION PANELS */}

              <div className="grid grid-cols-2 gap-3">

                <div className="h-48 rounded-2xl overflow-hidden relative bg-gradient-to-br from-[#D5BFA5] via-[#A87965] to-[#704D40] flex items-center justify-center">
                  <div className="absolute inset-3 border border-white/30 rounded-xl" />
                  <Shirt size={85} strokeWidth={0.8} className="text-[#F8EBD9] drop-shadow-lg" />
                  <span className="absolute bottom-4 text-xs tracking-widest text-white font-medium">
                    HERITAGE
                  </span>
                </div>

                <div className="h-48 rounded-2xl overflow-hidden relative bg-gradient-to-br from-[#B7C8A1] via-[#728E69] to-[#355C43] flex items-center justify-center">
                  <div className="absolute inset-3 border border-white/30 rounded-xl" />
                  <Shirt size={85} strokeWidth={0.8} className="text-[#F8EBD9] drop-shadow-lg" />
                  <span className="absolute bottom-4 text-xs tracking-widest text-white font-medium">
                    ELEGANCE
                  </span>
                </div>

              </div>

              <div className="mt-5 flex items-center justify-between">

                <div>
                  <p className="font-serif text-lg text-[#194C35] font-bold">
                    Crafted With Style
                  </p>

                  <p className="text-xs text-[#81907A] mt-1">
                    Manage your store with elegance.
                  </p>
                </div>

                <div className="w-11 h-11 rounded-full bg-[#28633F] flex items-center justify-center">
                  <ShoppingBag size={20} className="text-white" />
                </div>

              </div>

            </div>

            {/* FLOATING STATUS CARD */}

            <div className="absolute -right-7 -bottom-8 bg-white rounded-2xl px-5 py-4 shadow-xl flex items-center gap-3 rotate-[3deg]">

              <div className="w-10 h-10 rounded-full bg-[#E7F0E1] flex items-center justify-center">
                <CheckCircle2 size={21} className="text-[#28633F]" />
              </div>

              <div>
                <p className="text-xs text-[#899187]">
                  Your workspace
                </p>

                <p className="text-sm font-bold text-[#194C35]">
                  Secure & Ready
                </p>
              </div>

            </div>

          </div>

          {/* BOTTOM BRAND LINE */}

          <div className="relative z-10 mt-16 text-center">
            <p className="font-serif italic text-[#C6D9B5] text-lg">
              Grow Your Business With Style
            </p>
          </div>

        </div>

      </div>

    </div>
  );
};