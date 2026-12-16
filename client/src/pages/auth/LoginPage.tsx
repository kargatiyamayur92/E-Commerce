
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LogIn, Lock, Mail } from "lucide-react";
import toast from "react-hot-toast";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { loginUser } from "../../store/slices/authSlice";
import { fetchCart } from "../../store/slices/cartSlice";
import { fetchWishlist } from "../../store/slices/wishlistSlice";
import type { UserRole } from "../../types";
import { ADMIN_BASE_PATH } from "../../utils/adminPath";

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading } = useAppSelector((state) => state.auth);

  const [mobileOremail, setMobileOremail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("USER");

  const from = (location.state as { from?: { pathname: string } })?.from
    ?.pathname;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const user = await dispatch(
        loginUser({ mobileOremail, password, role }),
      ).unwrap();

      toast.success(`Welcome back, ${user.name}!`);

      dispatch(fetchCart());
      dispatch(fetchWishlist());

      if (user.role === "ADMIN" && role === "ADMIN") {
        navigate(ADMIN_BASE_PATH, { replace: true });
      } else {
        navigate(from || "/", { replace: true });
      }
    } catch (err) {
      toast.error(String(err));
    }
  };

  return (
    <div className="mx-auto flex min-h-[72vh] w-full min-w-0 items-center justify-center px-3 py-8 sm:px-5 sm:py-10">
      <div className="liquid-glass w-full max-w-md min-w-0 rounded-2xl p-4 sm:rounded-3xl sm:p-7 md:p-8">
        <div className="mb-6 text-center">
          <h1 className="font-display text-2xl font-bold text-white">
            Sign In
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Customer / Admin selector */}
          <div className="relative grid grid-cols-2 gap-1 overflow-hidden rounded-xl border border-white/10 bg-white/5 p-1">
            {/* Sliding liquid background */}
            <div
              className={`absolute bottom-1 top-1 w-[calc(50%-4px)] rounded-lg bg-[#2563eb] shadow-lg transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                role === "ADMIN"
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
                onClick={() => setRole(r)}
                aria-pressed={role === r}
                className={`relative z-10 min-h-11 rounded-lg px-3 py-2.5 text-xs font-semibold transition-colors duration-300 sm:text-sm ${
                  role === r
                    ? "text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {r === "USER" ? "Customer" : "Admin"}
              </button>
            ))}
          </div>

          <div className="min-w-0">
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Email or Mobile Number
            </label>

            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                required
                value={mobileOremail}
                onChange={(e) => setMobileOremail(e.target.value)}
                placeholder="Email or Mobile"
                className="glass-input w-full bg-transparent pl-10"
              />
            </div>
          </div>

          <div className="min-w-0">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-medium text-slate-300">
                Password
              </label>

              <Link
                to="/forgot-password"
                className="text-xs text-white transition-colors hover:text-blue-300 hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="glass-input w-full bg-transparent pl-10"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="glass-btn-secondary flex min-h-12 w-full items-center justify-center gap-2 bg-[#2563eb] py-3 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="mt-6 flex flex-col items-center gap-3 text-center text-sm text-slate-400 sm:text-base">
          Don&apos;t have an account?

          <Link
            to="/register"
            className="font-semibold text-white transition-colors hover:text-blue-300 hover:underline"
          >
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
