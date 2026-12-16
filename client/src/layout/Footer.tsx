
import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import { useAppDispatch } from "../store/hooks";
import { openSidebarForm } from "../store/slices/uiSlice";

export default function Footer() {
  const dispatch = useAppDispatch();
  const appName = import.meta.env.VITE_APP_NAME || "AuraGlass Commerce";

  return (
    <footer className="mt-10 sm:mt-16 border-t border-white/10 bg-[#0101018f] backdrop-blur-2xl">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-4 md:gap-8">

          {/* Brand */}
          <div className="sm:col-span-2 min-w-0">
            <Link to="/" className="inline-flex max-w-full items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-500 text-white sm:h-12 sm:w-12 md:h-14 md:w-14">
                <img src="/favicon.png" alt="E-commerce" className="h-full w-full object-contain" />
              </span>

              <span className="WebsiteName break-words text-2xl font-bold text-white sm:text-3xl lg:text-5xl">
                {appName}
              </span>
            </Link>

            <div className="mt-6 sm:mt-8 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => dispatch(openSidebarForm("quick-address"))}
                className="glass-btn-secondary w-full justify-center px-4 py-3 text-sm transition duration-300 hover:-translate-y-1 sm:w-auto sm:text-base"
              >
                <MapPin className="h-5 w-5 shrink-0 text-[#03be19] sm:h-6 sm:w-6" />
                Quick Add Address
              </button>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="font-display text-base font-semibold uppercase tracking-wider text-slate-200 sm:text-lg">
              Shop
            </h4>

            <ul className="mt-3 space-y-2 text-sm text-slate-400 sm:text-base">
              <li>
                <Link to="/" className="transition hover:text-cyan-300">Home</Link>
              </li>
              <li>
                <Link to="/products" className="transition hover:text-cyan-300">All Products</Link>
              </li>
              <li>
                <Link to="/cart" className="transition hover:text-cyan-300">Shopping Cart</Link>
              </li>
              <li>
                <Link to="/wishlist" className="transition hover:text-cyan-300">Wishlist</Link>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="font-display text-base font-semibold uppercase tracking-wider text-slate-200 sm:text-lg">
              Account
            </h4>

            <ul className="mt-3 space-y-2 text-sm text-slate-400 sm:text-base">
              <li>
                <Link to="/profile" className="transition hover:text-cyan-300">My Profile</Link>
              </li>
              <li>
                <Link to="/my-orders" className="transition hover:text-cyan-300">
                  My Orders & PDFs
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition hover:text-cyan-300">Sign In</Link>
              </li>
              <li>
                <Link to="/forgot-password" className="transition hover:text-cyan-300">
                  Reset Password
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-5 text-center text-xs text-slate-400 sm:mt-10 sm:flex-row sm:text-left sm:text-sm">
          <p>
            © {new Date().getFullYear()} {appName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
