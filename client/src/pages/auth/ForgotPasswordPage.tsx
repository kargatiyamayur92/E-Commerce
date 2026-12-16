
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { KeyRound, MailCheck, RefreshCw, ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";

import { authApi } from "../../api/auth.api";
import { extractErrorMessage } from "../../utils/formatters";

export default function ForgotPasswordPage() {
  const navigate = useNavigate();

  const [step, setStep] = useState<"email" | "verify">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(0);

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Countdown timer
  useEffect(() => {
    if (step !== "verify" || secondsRemaining <= 0) return;

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [step, secondsRemaining]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds,
    ).padStart(2, "0")}`;
  };

  // Send / Resend OTP
  const handleSendOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();

    if (!email.trim()) {
      toast.error("Please enter your email");
      return;
    }

    setLoading(true);

    try {
      await authApi.sendOtp(email.trim());

      setOtp("");
      setSecondsRemaining(60);
      setStep("verify");

      toast.success("OTP sent to your email");
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to send OTP"));
    } finally {
      setLoading(false);
    }
  };

  // OTP input handlers
  const handleOtpChange = (value: string, index: number) => {
    if (secondsRemaining <= 0) return;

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

    if (secondsRemaining <= 0) return;

    const pastedOtp = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    setOtp(pastedOtp);

    otpRefs.current[Math.min(pastedOtp.length, 5)]?.focus();
  };

  // Reset Password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (secondsRemaining <= 0) {
      toast.error("OTP expired. Please request a new OTP.");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      toast.error("Enter a valid 6-digit OTP");
      return;
    }

    setLoading(true);

    try {
      await authApi.changePassword({
        email: email.trim(),
        otp,
        password,
      });

      toast.success("Password updated successfully! Please sign in.");
      navigate("/login");
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to update password"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[70vh] w-full min-w-0 items-center justify-center px-3 py-8 sm:px-5 sm:py-10">
      <div className="liquid-glass w-full max-w-md min-w-0 rounded-2xl p-4 sm:rounded-3xl sm:p-7 md:p-8">
        {/* Header */}
        <div className="mb-6 text-center sm:mb-7">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 sm:h-14 sm:w-14">
            {step === "email" ? (
              <KeyRound className="h-6 w-6 text-cyan-300" />
            ) : (
              <ShieldCheck className="h-6 w-6 text-cyan-300" />
            )}
          </div>

          <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
            Reset Password
          </h1>

          <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-slate-400 sm:text-sm">
            {step === "email"
              ? "We will send a 6-digit OTP to your registered email"
              : "Enter the OTP received in your email and choose a new password"}
          </p>
        </div>

        {/* Email Step */}
        {step === "email" ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div className="min-w-0">
              <label className="mb-1.5 block text-xs text-slate-300">
                Registered Email
              </label>

              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="glass-input w-full min-w-0"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="glass-btn-primary flex min-h-12 w-full items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <MailCheck className="h-4 w-4" />
              {loading ? "Sending OTP..." : "Send OTP"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="space-y-5">
            {/* OTP Section */}
            <div className="min-w-0 rounded-xl border border-cyan-400/20 bg-cyan-400/5 p-3 sm:p-4">
              <div className="mb-4 flex min-w-0 items-start gap-2">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" />

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white">
                    Email Verification
                  </p>

                  <p className="mt-1 break-all text-xs text-slate-400">
                    OTP sent to {email}
                  </p>
                </div>
              </div>

              {/* Six OTP Boxes */}
              <div className="flex w-full justify-center gap-1.5 xs:gap-2 sm:gap-3">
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
                    disabled={secondsRemaining <= 0}
                    value={otp[index] || ""}
                    onChange={(e) => handleOtpChange(e.target.value, index)}
                    onKeyDown={(e) => handleOtpKeyDown(e, index)}
                    onPaste={index === 0 ? handleOtpPaste : undefined}
                    aria-label={`OTP digit ${index + 1}`}
                    className="h-11 w-9 min-w-0 rounded-lg border border-white/10 bg-white/5 text-center text-lg font-bold text-white outline-none transition-all focus:border-cyan-400 focus:bg-cyan-400/10 focus:ring-2 focus:ring-cyan-400/20 disabled:cursor-not-allowed disabled:opacity-30 sm:h-14 sm:w-12 sm:rounded-xl sm:text-xl"
                  />
                ))}
              </div>

              {/* Timer */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <RefreshCw
                  className={`h-3.5 w-3.5 shrink-0 ${
                    secondsRemaining > 0
                      ? "animate-spin text-cyan-300"
                      : "text-red-400"
                  }`}
                />

                <p
                  className={`text-center text-xs font-semibold tabular-nums ${
                    secondsRemaining > 0 ? "text-cyan-300" : "text-red-400"
                  }`}
                >
                  {secondsRemaining > 0
                    ? `OTP expires in ${formatTime(secondsRemaining)}`
                    : "OTP expired. Request a new one."}
                </p>
              </div>

              {/* Resend OTP */}
              <button
                type="button"
                onClick={() => handleSendOtp()}
                disabled={loading || secondsRemaining > 0}
                className="mt-3 flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-white/5 px-2 py-2 text-xs font-semibold text-cyan-300 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:text-slate-500 disabled:opacity-60"
              >
                <RefreshCw className="h-3.5 w-3.5 shrink-0" />

                {loading
                  ? "Sending OTP..."
                  : secondsRemaining > 0
                    ? `Resend OTP in ${formatTime(secondsRemaining)}`
                    : "Resend OTP"}
              </button>
            </div>

            {/* New Password */}
            <div className="min-w-0">
              <label className="mb-1.5 block text-xs text-slate-300">
                New Password
              </label>

              <input
                required
                type="password"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter new password"
                className="glass-input w-full min-w-0"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={
                loading || secondsRemaining <= 0 || !/^\d{6}$/.test(otp)
              }
              className="glass-btn-primary flex min-h-12 w-full items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <KeyRound className="h-4 w-4" />

              {loading ? "Updating..." : "Update Password"}
            </button>
          </form>
        )}

        {/* Footer */}
        <p className="mt-6 text-center text-xs leading-relaxed text-slate-400">
          Remembered your password?{" "}
          <Link
            to="/login"
            className="inline-block font-semibold text-cyan-300 hover:underline"
          >
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
