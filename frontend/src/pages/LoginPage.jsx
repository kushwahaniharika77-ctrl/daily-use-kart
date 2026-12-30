
import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { FaApple } from "react-icons/fa";
import {
  FiArrowRight,
  FiCheckCircle,
  FiEye,
  FiEyeOff,
} from "react-icons/fi";

import api from "../api/api";

const LoginPage = ({ onLoginSuccess, onGoToSignup }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email: email.trim().toLowerCase(),
        password,
      });

      const result = response.data;
     console.log("LOGIN RESPONSE:", response.data);
      if (result?.success === false) {
        throw new Error(
          result.message ||
            result.error ||
            "Login failed. Please try again."
        );
      }

      const payload = result?.data ?? result;

      const token =
        payload?.token ??
        result?.token;

      const userData =
        payload?.user ??
        payload?.userDetails ??
        (payload?.id != null ? payload : result?.user);

      if (!token) {
        throw new Error(
          "Login response does not contain an authentication token."
        );
      }

      if (!userData || userData.id == null) {
        throw new Error(
          "Login response does not contain valid user details."
        );
      }

      const user = {
        id: userData.id,
        name: userData.name || "",
        email: userData.email || email.trim().toLowerCase(),
        phone: userData.phone || "",
        role: String(userData.role || "customer").toLowerCase(),
      };

      // Save authentication details.
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("userId", String(user.id));

      // Notify Home component.
      if (typeof onLoginSuccess === "function") {
        onLoginSuccess(user);
      }
    } catch (err) {
      console.error(
        "Login error:",
        err.response?.data || err.message
      );

      const status = err.response?.status;

      if (status === 401 || status === 400) {
        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            "Invalid email or password."
        );
      } else if (status >= 500) {
        setError(
          err.response?.data?.message ||
            "Server error. Please try again later."
        );
      } else {
        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            err.message ||
            "Unable to log in. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative font-sans bg-slate-900 overflow-hidden px-4 py-4 sm:py-6">

      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center scale-105"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&w=1920&q=80')",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-[#02281A]/95 via-[#054E33]/85 to-slate-900/90 backdrop-blur-[2px]" />
      </div>

      {/* Main container */}
      <div className="relative z-10 w-full max-w-md md:max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between shadow-2xl md:rounded-[32px] overflow-hidden bg-white/5 md:border md:border-white/10 backdrop-blur-md my-auto">

        {/* Branding */}
        <div className="hidden md:flex flex-col justify-between w-1/2 p-8 lg:p-10 text-white min-h-[500px] bg-gradient-to-b from-transparent to-black/40">

          <div className="space-y-3">
            <div className="w-13 h-13 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20 text-3xl shadow-inner">
              🛒
            </div>

            <h1 className="text-3xl font-black tracking-wider text-emerald-400">
              DAILYUSEKART
            </h1>

            <p className="text-xs text-emerald-100/90 leading-relaxed font-medium">
              Shop Electronics, Fashion, Cosmetics, and Daily
              Essentials — all delivered straight to your doorstep
              in minutes.
            </p>
          </div>

          <div className="space-y-2.5">
            {[
              "Electronics & Fashion Brands",
              "100% Authentic Beauty & Cosmetics",
              "Fresh Groceries & Daily Needs",
            ].map((item) => (
              <div
                key={item}
                className="flex items-center gap-3 bg-white/10 p-2.5 rounded-2xl border border-white/10"
              >
                <FiCheckCircle className="text-emerald-400 text-xl shrink-0" />
                <p className="text-xs text-slate-200 font-semibold">
                  {item}
                </p>
              </div>
            ))}
          </div>

          <p className="text-[11px] text-slate-400 font-medium">
            © 2026 DailyUseKart. All rights reserved.
          </p>
        </div>

        {/* Login form */}
        <div className="w-full md:w-1/2 bg-white rounded-t-[36px] md:rounded-none p-6 sm:p-8 space-y-4 flex flex-col justify-center shadow-2xl md:shadow-none min-h-[480px]">

          {/* Mobile branding */}
          <div className="md:hidden text-center space-y-1 mb-1">
            <div className="w-10 h-10 bg-[#054E33]/10 rounded-2xl mx-auto flex items-center justify-center text-xl">
              🛒
            </div>

            <h1 className="text-lg font-black text-[#054E33] tracking-wider">
              DAILYUSEKART
            </h1>
          </div>

          <div className="space-y-0.5 text-center md:text-left">
            <h2 className="text-2xl font-black text-slate-900">
              Welcome Back
            </h2>

            <p className="text-xs text-slate-500 font-medium">
              Please log in to continue shopping
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-3">

            {/* Email */}
            <div className="space-y-1">
              <label
                htmlFor="login-email"
                className="text-xs font-bold text-slate-700"
              >
                Email Address
              </label>

              <input
                id="login-email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-sm font-semibold text-slate-800 focus:outline-none focus:border-[#054E33] focus:bg-white focus:ring-2 focus:ring-[#054E33]/10 transition-all"
                required
              />
            </div>

            {/* Password */}
            <div className="space-y-1">
              <label
                htmlFor="login-password"
                className="text-xs font-bold text-slate-700"
              >
                Password
              </label>

              <div className="relative flex items-center">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-4 pr-12 py-2.5 text-sm font-semibold text-slate-800 focus:outline-none focus:border-[#054E33] focus:bg-white focus:ring-2 focus:ring-[#054E33]/10 transition-all"
                  required
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  className="absolute right-4 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <FiEyeOff className="text-lg" />
                  ) : (
                    <FiEye className="text-lg" />
                  )}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <p
                className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-xl p-2.5"
                role="alert"
              >
                {error}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#054E33] hover:bg-emerald-800 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-3 rounded-2xl shadow-lg shadow-emerald-900/20 flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.99] mt-1"
            >
              <span>
                {loading ? "Logging in..." : "Login"}
              </span>

              {!loading && (
                <FiArrowRight className="text-lg" />
              )}
            </button>
          </form>

          {/* Social login */}
          <div className="space-y-3 pt-1">
            <div className="relative flex items-center justify-center">
              <div className="border-t border-slate-200 w-full" />

              <span className="bg-white px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider absolute">
                SOCIAL LOGIN
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() =>
                  setError("Google login is not configured yet.")
                }
                className="flex items-center justify-center gap-2 border border-slate-200 rounded-2xl py-2 px-4 bg-white hover:bg-slate-50 transition cursor-pointer text-xs font-bold text-slate-700"
              >
                <FcGoogle className="text-lg" />
                <span>Google</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setError("Apple login is not configured yet.")
                }
                className="flex items-center justify-center gap-2 border border-slate-200 rounded-2xl py-2 px-4 bg-white hover:bg-slate-50 transition cursor-pointer text-xs font-bold text-slate-700"
              >
                <FaApple className="text-lg text-slate-900" />
                <span>Apple</span>
              </button>
            </div>
          </div>

          {/* Signup */}
          <div className="text-center pt-1">
            <p className="text-xs text-slate-600 font-medium">
              Don’t have an account?{" "}
              <button
                type="button"
                onClick={onGoToSignup}
                className="font-bold text-[#054E33] hover:underline cursor-pointer"
              >
                Sign up
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;