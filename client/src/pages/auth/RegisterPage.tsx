import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus, Mail, ShieldCheck, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { registerUser } from "../../store/slices/authSlice";
import type { UserRole } from "../../types";
import axiosInstance from "../../api/axiosInstance"; // Adjust path if needed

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

  const handleEmailChange = (email: string) => {
    setForm((prev) => ({ ...prev, email }));
    setOtpSent(false);
    setOtp("");
  };

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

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
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center justify-center">
      <div className="liquid-glass w-full rounded-3xl p-7 sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10">
            <UserPlus className="h-6 w-6 text-cyan-300" />
          </div>

          <h1 className="font-display text-2xl font-bold text-white">
            Create Account
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Join AuraGlass Commerce in seconds
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Account Role */}
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-white/5 p-1">
            {(["USER", "ADMIN"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setForm({ ...form, role: r })}
                className={`rounded-lg py-2 text-xs font-semibold transition ${
                  form.role === r
                    ? "bg-gradient-to-r from-cyan-500 to-indigo-500 text-white shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {r === "USER" ? "Customer" : "Admin Account"}
              </button>
            ))}
          </div>

          {/* Full Name */}
          <div>
            <label className="mb-1 block text-xs text-slate-300">
              Full Name
            </label>

            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Full Name"
              className="glass-input"
            />
          </div>

          {/* Email + Send OTP */}
          <div>
            <label className="mb-1 block text-xs text-slate-300">
              Email Address
            </label>

            <div className="flex gap-2">
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => handleEmailChange(e.target.value)}
                placeholder="you@gmail.com"
                className="glass-input min-w-0 flex-1"
              />

              <button
                type="button"
                onClick={handleSendOtp}
                disabled={sendingOtp || !form.email.trim()}
                className="flex shrink-0 items-center gap-1 rounded-xl bg-cyan-500/20 px-3 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/30 disabled:opacity-50"
              >
                {sendingOtp ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <Mail className="h-4 w-4" />
                )}

                {sendingOtp ? "Sending" : otpSent ? "Resend" : "Send OTP"}
              </button>
            </div>
          </div>

          {/* OTP Verification */}
          {otpSent && (
            <div className="animate-in fade-in slide-in-from-top-2 rounded-xl border border-cyan-400/20 bg-cyan-400/5 p-4">
              <div className="mb-4 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-cyan-300" />

                <div>
                  <p className="text-sm font-semibold text-white">
                    Email Verification
                  </p>

                  <p className="text-xs text-slate-400">
                    Enter the 6-digit OTP sent to {form.email}
                  </p>
                </div>
              </div>

              {/* Six OTP Boxes */}
              <div className="flex justify-center gap-2 sm:gap-3">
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
                    className="h-12 w-10 rounded-xl border border-white/10 bg-white/5 text-center text-xl font-bold text-white outline-none transition-all focus:border-cyan-400 focus:bg-cyan-400/10 focus:ring-2 focus:ring-cyan-400/20 sm:h-14 sm:w-12"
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
            <label className="mb-1 block text-xs text-slate-300">
              Mobile Number
            </label>

            <input
              required
              type="tel"
              value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value })}
              placeholder="1234567890"
              className="glass-input"
            />
          </div>

          {/* Password */}
          <div>
            <label className="mb-1 block text-xs text-slate-300">
              Password
            </label>

            <input
              required
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Create a strong password"
              className="glass-input"
            />
          </div>

          {/* Admin Secret */}
          {form.role === "ADMIN" && (
            <div>
              <label className="mb-1 block text-xs text-cyan-300">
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
                className="glass-input"
              />
            </div>
          )}

          {/* Register */}
          <button
            type="submit"
            disabled={loading || !otpSent}
            className="glass-btn-primary flex w-full items-center justify-center gap-2 py-3 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <UserPlus className="h-4 w-4" />

            {loading ? "Creating account..." : "Verify & Create Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-400">
          Already registered?{" "}
          <Link
            to="/login"
            className="font-semibold text-cyan-300 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
