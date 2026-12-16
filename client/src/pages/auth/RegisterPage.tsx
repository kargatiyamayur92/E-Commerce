import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus, Mail, ShieldCheck, RefreshCw, Check, X } from "lucide-react";
import toast from "react-hot-toast";

import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { registerUser } from "../../store/slices/authSlice";
import type { UserRole } from "../../types";
import axiosInstance from "../../api/axiosInstance";

export default function RegisterPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { loading } = useAppSelector((state) => state.auth);

  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    password: "",
    role: "USER" as UserRole,
    adminPass: "",
  });

  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Password strength calculation
  const passwordChecks = [
    {
      label: "At least 8 characters",
      passed: form.password.length >= 8,
    },
    {
      label: "One uppercase letter",
      passed: /[A-Z]/.test(form.password),
    },
    {
      label: "One lowercase letter",
      passed: /[a-z]/.test(form.password),
    },
    {
      label: "One number",
      passed: /[0-9]/.test(form.password),
    },
    {
      label: "One special character",
      passed: /[^A-Za-z0-9]/.test(form.password),
    },
  ];

  const strength = passwordChecks.filter((check) => check.passed).length;

  const strengthInfo = [
    { label: "Very Weak", color: "bg-red-500", text: "text-red-400" },
    { label: "Weak", color: "bg-orange-500", text: "text-orange-400" },
    { label: "Fair", color: "bg-yellow-500", text: "text-yellow-400" },
    { label: "Good", color: "bg-lime-500", text: "text-lime-400" },
    { label: "Strong", color: "bg-green-500", text: "text-green-400" },
  ];

  const currentStrength =
    strength === 0
      ? {
          label: "Enter password",
          color: "bg-white/10",
          text: "text-slate-500",
        }
      : strengthInfo[strength - 1];

  const handleEmailChange = (email: string) => {
    setForm((prev) => ({ ...prev, email }));
    setOtpSent(false);
    setOtp("");
  };

  const handleOtpChange = (value: string, index: number) => {
    const digit = value.replace(/\D/g, "").slice(-1);

    const updatedOtp = otp.split("");
    updatedOtp[index] = digit;

    const newOtp = Array.from(
      { length: 6 },
      (_, i) => updatedOtp[i] || "",
    ).join("");

    setOtp(newOtp);

    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number,
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowLeft" && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowRight" && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();

    const pastedOtp = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    setOtp(pastedOtp);

    otpRefs.current[Math.min(pastedOtp.length, 5)]?.focus();
  };

  // Send OTP to email
  const handleSendOtp = async () => {
    if (!form.email.trim()) {
      toast.error("Please enter your email");
      return;
    }

    setSendingOtp(true);

    try {
      await axiosInstance.post("/auth/send_otp_Register", {
        email: form.email.trim(),
      });

      setOtpSent(true);
      setOtp("");
      toast.success("OTP sent to your email");
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to send OTP");
    } finally {
      setSendingOtp(false);
    }
  };

  // Verify OTP through backend middleware during registration
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!otpSent) {
      toast.error("Please verify your email first");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      toast.error("Enter a valid 6-digit OTP");
      return;
    }

    try {
      await dispatch(
        registerUser({
          name: form.name,
          email: form.email.trim(),
          mobile: form.mobile,
          password: form.password,
          role: form.role,
          otp,
          ...(form.role === "ADMIN" ? { adminPass: form.adminPass } : {}),
        }),
      ).unwrap();

      toast.success("Account created successfully!");
      navigate("/login");
    } catch (err) {
      toast.error(String(err));
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] w-full min-w-0 items-center justify-center px-3 py-8 sm:px-5 sm:py-10">
      <div className="liquid-glass w-full max-w-md min-w-0 rounded-2xl p-4 sm:rounded-3xl sm:p-7 md:p-8">
        {/* Header */}
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10">
            <UserPlus className="h-6 w-6 text-cyan-300" />
          </div>

          <h1 className="font-display text-2xl font-bold text-white">
            Create Account
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Account Role */}
          <div className="relative grid grid-cols-2 gap-1 overflow-hidden rounded-xl border border-white/10 bg-white/5 p-1">
            {/* Sliding liquid background */}
            <div
              className={`absolute bottom-1 top-1 w-[calc(50%-4px)] rounded-lg bg-[#2563eb] shadow-lg transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                form.role === "ADMIN"
                  ? "translate-x-[calc(100%+4px)]"
                  : "translate-x-0"
              }`}
            >
              <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-white/10 via-transparent to-white/10" />
              <div className="absolute inset-0 rounded-lg shadow-[inset_0_1px_1px_rgba(255,255,255,0.25)]" />
            </div>

            {(["USER", "ADMIN"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, role: r }))}
                aria-pressed={form.role === r}
                className={`relative z-10 min-h-11 rounded-lg px-3 py-2.5 text-xs font-semibold transition-colors duration-300 sm:text-sm ${
                  form.role === r
                    ? "text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {r === "USER" ? "Customer" : "Admin"}
              </button>
            ))}
          </div>

          {/* Full Name */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Full Name
            </label>

            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Full Name"
              className="glass-input w-full"
            />
          </div>

          {/* Email + Send OTP */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Email Address
            </label>

            <div className="flex min-w-0 flex-col gap-2 sm:flex-row">
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => handleEmailChange(e.target.value)}
                placeholder="Email"
                className="glass-input w-full min-w-0 flex-1"
              />

              <button
                type="button"
                onClick={handleSendOtp}
                disabled={sendingOtp || !form.email.trim()}
                className="flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-cyan-500/20 px-4 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/30 disabled:opacity-50 sm:w-auto"
              >
                {sendingOtp ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <Mail className="h-4 w-4" />
                )}

                {sendingOtp ? "Sending" : otpSent ? "Resend OTP" : "Send OTP"}
              </button>
            </div>
          </div>

          {/* OTP Verification */}
          {otpSent && (
            <div className="animate-in fade-in slide-in-from-top-2 rounded-xl border border-cyan-400/20 bg-cyan-400/5 p-3 sm:p-4">
              <div className="mb-4 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 shrink-0 text-cyan-300" />

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white">
                    Email Verification
                  </p>

                  <p className="break-all text-xs text-slate-400">
                    Enter the 6-digit OTP sent to {form.email}
                  </p>
                </div>
              </div>

              {/* Six OTP Boxes */}
              <div className="flex justify-center gap-1.5 sm:gap-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <input
                    key={index}
                    ref={(el) => {
                      otpRefs.current[index] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={index === 0 ? "one-time-code" : "off"}
                    maxLength={1}
                    required
                    value={otp[index] || ""}
                    onChange={(e) => handleOtpChange(e.target.value, index)}
                    onKeyDown={(e) => handleOtpKeyDown(e, index)}
                    onPaste={index === 0 ? handleOtpPaste : undefined}
                    className="h-11 w-9 rounded-xl border border-white/10 bg-white/5 text-center text-lg font-bold text-white outline-none transition-all focus:border-cyan-400 focus:bg-cyan-400/10 focus:ring-2 focus:ring-cyan-400/20 sm:h-14 sm:w-12 sm:text-xl"
                  />
                ))}
              </div>

              <p className="mt-3 text-center text-xs text-slate-500">
                Didn't receive the code? Use Resend OTP.
              </p>
            </div>
          )}

          {/* Mobile */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Mobile Number
            </label>

            <input
              required
              type="tel"
              value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value })}
              placeholder="Mobile Number"
              className="glass-input w-full"
            />
          </div>

          {/* Password + Strength Meter */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Password
            </label>

            <input
              required
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Create a strong password"
              className="glass-input w-full"
            />

            {/* Password Strength */}
            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-slate-400">
                  Password strength
                </span>

                <span
                  className={`text-xs font-semibold transition-colors ${currentStrength.text}`}
                >
                  {currentStrength.label}
                </span>
              </div>

              {/* Strength bars */}
              <div className="flex gap-1.5">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10"
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        index < strength ? currentStrength.color : "w-0"
                      }`}
                      style={{
                        width: index < strength ? "100%" : "0%",
                      }}
                    />
                  </div>
                ))}
              </div>

              {/* Password requirements */}
              {form.password.length > 0 && (
                <div className="grid grid-cols-1 gap-1 pt-1 sm:grid-cols-2">
                  {passwordChecks.map((check) => (
                    <div
                      key={check.label}
                      className={`flex items-center gap-1.5 text-[11px] transition-colors ${
                        check.passed ? "text-green-400" : "text-slate-500"
                      }`}
                    >
                      {check.passed ? (
                        <Check className="h-3 w-3 shrink-0" />
                      ) : (
                        <X className="h-3 w-3 shrink-0" />
                      )}

                      {check.label}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Admin Secret */}
          {form.role === "ADMIN" && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Admin Registration Secret
              </label>

              <input
                required
                type="password"
                value={form.adminPass}
                onChange={(e) =>
                  setForm({ ...form, adminPass: e.target.value })
                }
                placeholder="Enter admin registration secret"
                className="glass-input w-full"
              />
            </div>
          )}

          {/* Register */}
          <button
            type="submit"
            disabled={loading || !otpSent}
            className="glass-btn-secondary flex min-h-12 w-full items-center justify-center gap-2 bg-[#2563EB] py-3 text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <UserPlus className="h-4 w-4" />

            {loading ? "Creating account..." : "Verify & Create Account"}
          </button>
        </form>

        {/* Login Link */}
        <p className="mt-6 flex flex-col items-center gap-3 text-center text-sm text-slate-400">
          Already registered?
          <Link
            to="/login"
            className="font-medium text-white transition-colors hover:text-cyan-300 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
