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

const SignupPage = ({ onSignupSuccess, onGoToLogin }) => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Signup API
  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!/^[0-9]{10}$/.test(form.phone)) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/auth/register", {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      });

      const result = response.data;

      if (result.success === false) {
        const serverError = result.error || result.message || "";

        if (/email already exists|duplicate/i.test(serverError)) {
          setError("This email is already registered. Please login.");
        } else {
          setError(serverError || "Registration failed.");
        }
        return;
      }

      setMessage(result.message || "Account created successfully!");

      if (onSignupSuccess) {
        onSignupSuccess(result.data ?? result);
      }
    } catch (err) {
      const serverError =
        err.response?.data?.error || err.response?.data?.message || "";

      if (
        err.response?.status === 409 ||
        /email already exists|duplicate/i.test(serverError)
      ) {
        setError("This email is already registered. Please login.");
      } else {
        setError(serverError || "Signup failed. Please check the backend.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative font-sans bg-slate-900 overflow-hidden py-4">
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
      <div className="relative z-10 w-full max-w-md md:max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between shadow-2xl md:rounded-[32px] overflow-hidden bg-white/5 md:border md:border-white/10 backdrop-blur-md">
        
        {/* Left branding section */}
        <div className="hidden md:flex flex-col justify-between w-1/2 p-10 text-white min-h-[550px] bg-gradient-to-b from-transparent to-black/40">
          <div className="space-y-3">
            <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20 text-3xl shadow-inner">
              🛒
            </div>

            <h1 className="text-3xl font-black tracking-wider text-emerald-400">
              DAILYUSEKART
            </h1>

            <p className="text-xs text-emerald-100/90 leading-relaxed font-medium">
              Shop Electronics, Fashion, Cosmetics, and Daily Essentials — all
              delivered straight to your doorstep in minutes.
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3 bg-white/10 p-3 rounded-2xl border border-white/10">
              <FiCheckCircle className="text-emerald-400 text-xl shrink-0" />
              <p className="text-xs text-slate-200 font-semibold">
                Electronics &amp; Fashion Brands
              </p>
            </div>

            <div className="flex items-center gap-3 bg-white/10 p-3 rounded-2xl border border-white/10">
              <FiCheckCircle className="text-emerald-400 text-xl shrink-0" />
              <p className="text-xs text-slate-200 font-semibold">
                100% Authentic Beauty &amp; Cosmetics
              </p>
            </div>

            <div className="flex items-center gap-3 bg-white/10 p-3 rounded-2xl border border-white/10">
              <FiCheckCircle className="text-emerald-400 text-xl shrink-0" />
              <p className="text-xs text-slate-200 font-semibold">
                Fresh Groceries &amp; Daily Needs
              </p>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 font-medium">
            © 2026 DailyUseKart. All rights reserved.
          </p>
        </div>

        {/* Signup form section - Added max-h and overflow-y-auto to prevent unwanted outer page scrolling */}
        <div className="w-full md:w-1/2 bg-white rounded-t-[36px] md:rounded-none p-6 sm:p-8 space-y-3 max-h-[90vh] overflow-y-auto flex flex-col justify-center shadow-2xl md:shadow-none">
          
          {/* Mobile branding */}
          <div className="md:hidden text-center space-y-1 mb-1">
            <div className="w-12 h-12 bg-[#054E33]/10 rounded-2xl mx-auto flex items-center justify-center text-2xl">
              🛒
            </div>
            <h1 className="text-xl font-black text-[#054E33] tracking-wider">
              DAILYUSEKART
            </h1>
          </div>

          <div className="space-y-0.5 text-center md:text-left">
            <h2 className="text-2xl font-black text-slate-900">
              Create Account
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Sign up to start shopping
            </p>
          </div>

          {/* Error & Success Messages */}
          {error && (
            <p
              className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-xl p-2.5"
              role="alert"
            >
              {error}
            </p>
          )}

          {message && (
            <p
              className="text-xs text-green-600 bg-green-50 border border-green-100 rounded-xl p-2.5"
              role="status"
            >
              {message}
            </p>
          )}

          <form onSubmit={handleSignup} className="space-y-2.5">
            {/* Full Name */}
            <div className="space-y-1">
              <label
                htmlFor="signup-name"
                className="text-xs font-bold text-slate-700"
              >
                Full Name
              </label>
              <input
                id="signup-name"
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={form.name}
                onChange={handleChange}
                autoComplete="name"
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-sm font-semibold text-slate-800 focus:outline-none focus:border-[#054E33] focus:bg-white focus:ring-2 focus:ring-[#054E33]/10 transition-all"
                required
              />
            </div>

            {/* Email */}
            <div className="space-y-1">
              <label
                htmlFor="signup-email"
                className="text-xs font-bold text-slate-700"
              >
                Email Address
              </label>
              <input
                id="signup-email"
                type="email"
                name="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-sm font-semibold text-slate-800 focus:outline-none focus:border-[#054E33] focus:bg-white focus:ring-2 focus:ring-[#054E33]/10 transition-all"
                required
              />
            </div>

            {/* Phone */}
            <div className="space-y-1">
              <label
                htmlFor="signup-phone"
                className="text-xs font-bold text-slate-700"
              >
                Phone Number
              </label>
              <input
                id="signup-phone"
                type="tel"
                name="phone"
                placeholder="10-digit phone number"
                value={form.phone}
                onChange={handleChange}
                autoComplete="tel"
                inputMode="numeric"
                pattern="[0-9]{10}"
                maxLength={10}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-sm font-semibold text-slate-800 focus:outline-none focus:border-[#054E33] focus:bg-white focus:ring-2 focus:ring-[#054E33]/10 transition-all"
                required
              />
            </div>

            {/* Password */}
            <div className="space-y-1">
              <label
                htmlFor="signup-password"
                className="text-xs font-bold text-slate-700"
              >
                Password
              </label>
              <div className="relative flex items-center">
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  minLength={8}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-4 pr-12 py-2.5 text-sm font-semibold text-slate-800 focus:outline-none focus:border-[#054E33] focus:bg-white focus:ring-2 focus:ring-[#054E33]/10 transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-4 text-slate-400 hover:text-slate-700 focus:outline-none cursor-pointer"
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

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#054E33] hover:bg-emerald-800 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-3 rounded-2xl shadow-lg shadow-emerald-900/20 flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.99] mt-1"
            >
              <span>{loading ? "Creating Account..." : "Create Account"}</span>
              {!loading && <FiArrowRight className="text-lg" />}
            </button>
          </form>

          {/* Social login */}
          <div className="space-y-2 pt-1">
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
                  setError("Google signup abhi configure nahi hua hai.")
                }
                className="flex items-center justify-center gap-2 border border-slate-200 rounded-2xl py-2 px-4 bg-white hover:bg-slate-50 transition cursor-pointer text-xs font-bold text-slate-700"
              >
                <FcGoogle className="text-lg" />
                <span>Google</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setError("Apple signup abhi configure nahi hua hai.")
                }
                className="flex items-center justify-center gap-2 border border-slate-200 rounded-2xl py-2 px-4 bg-white hover:bg-slate-50 transition cursor-pointer text-xs font-bold text-slate-700"
              >
                <FaApple className="text-lg text-slate-900" />
                <span>Apple</span>
              </button>
            </div>
          </div>

          {/* Login navigation */}
          <div className="text-center pt-1">
            <p className="text-xs text-slate-600 font-medium">
              Already have an account?{" "}
              <button
                type="button"
                onClick={onGoToLogin}
                className="font-bold text-[#054E33] hover:underline cursor-pointer"
              >
                Log in
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;