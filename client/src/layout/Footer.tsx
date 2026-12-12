import { Link } from "react-router-dom";
import { Sparkles, MessageSquare, MapPin } from "lucide-react";
import { useAppDispatch } from "../store/hooks";
import { openSidebarForm } from "../store/slices/uiSlice";

export default function Footer() {
  const dispatch = useAppDispatch();
  const appName = import.meta.env.VITE_APP_NAME || "AuraGlass Commerce";

  return (
    <footer className="mt-16 border-t border-white/10 bg-[#0101018f] backdrop-blur-2xl">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex items-center gap-3.5">
              <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-500 text-white">
                <img src="favicon.png" alt="E-commerce" />
              </span>
              <span className="font-display text-6xl font-bold text-white">
                {appName}
              </span>
            </Link>

            <div className="mt-10  flex flex-wrap gap-2.5 duration-[300ms] ">
              <button
                type="button"
                onClick={() => dispatch(openSidebarForm("quick-address"))}
                className="glass-btn-secondary px-3.5 p-5 text-xl hover:-translate-y-2"
              >
                <MapPin className="h-10 w-10 text-[#03be19]" />
                Quick Add Address
              </button>
            </div>
          </div>

          <div>
            <h4 className="font-display text-xl font-semibold uppercase tracking-wider text-slate-200">
              Shop
            </h4>
            <ul className="mt-3 space-y-2 text-lg text-slate-400">
              <li>
                <Link to="/" className="transition hover:text-cyan-300">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/products" className="transition hover:text-cyan-300">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/cart" className="transition hover:text-cyan-300">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="transition hover:text-cyan-300">
                  Wishlist
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-xl font-semibold uppercase tracking-wider text-slate-200">
              Account
            </h4>
            <ul className="mt-3 space-y-2 text-lg text-slate-400">
              <li>
                <Link to="/profile" className="transition hover:text-cyan-300">
                  My Profile
                </Link>
              </li>
              <li>
                <Link
                  to="/my-orders"
                  className="transition hover:text-cyan-300"
                >
                  My Orders & PDFs
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition hover:text-cyan-300">
                  Sign In
                </Link>
              </li>
              <li>
                <Link
                  to="/forgot-password"
                  className="transition hover:text-cyan-300"
                >
                  Reset Password
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xl text-slate-400 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {appName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
