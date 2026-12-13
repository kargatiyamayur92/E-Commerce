import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ShoppingBag,
  Heart,
  User as UserIcon,
  Menu,
  X,
  LogOut,
  Shield,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { logoutUser } from "../store/slices/authSlice";
import { resetCartState } from "../store/slices/cartSlice";
import { resetWishlistState } from "../store/slices/wishlistSlice";
import { clearOrdersState } from "../store/slices/orderSlice";
import {
  closeMobileMenu,
  openSidebarForm,
  toggleMobileMenu,
} from "../store/slices/uiSlice";
import { ADMIN_BASE_PATH } from "../utils/adminPath";

export default function Header() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { user, isAuthenticated, userAvatar } = useAppSelector(
    (state) => state.auth,
  );
  const cartCount = useAppSelector((state) =>
    state.cart.items.reduce((sum, item) => sum + item.quantity, 0),
  );
  const wishlistCount = useAppSelector((state) => state.wishlist.items.length);
  const mobileMenuOpen = useAppSelector((state) => state.ui.mobileMenuOpen);

  const appName = import.meta.env.VITE_APP_NAME;

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
      dispatch(resetCartState());
      dispatch(resetWishlistState());
      dispatch(clearOrdersState());
      toast.success("Signed out successfully");
      navigate("/login");
    } catch {
      toast.error("Could not sign out");
    }
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3.5 py-3 text-[1.2rem]  w-max transition rounded-md hover:shadow-[2px_3px_20px_rgb(250,250,250)] hover:text-white hover:-translate-y-1.5 ${
      isActive ? "text-[#bf3e0e] " : "text-white"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b backdrop-blur-2xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8   ">
        {/* Brand */}
        <Link
          to="/"
          onClick={() => dispatch(closeMobileMenu())}
          className="flex -ml-[2rem] items-center gap-2.5"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-500 text-white shadow-lg shadow-cyan-500/25">
            <img src="/favicon.png" alt="" />
          </span>
          <span className="font-display  text-lg font-bold tracking-tight text-[#ffffff]">
            <div
              className="fx-pewpew"
              role="img"
              aria-label={import.meta.env.VITE_APP_NAME}
            >
              {import.meta.env.VITE_APP_NAME.split("").map((char, index) => (
                <b
                  className="WebsiteName"
                  key={index}
                  aria-hidden="true"
                  style={{ "--i": index } as React.CSSProperties}
                >
                  {char === " " ? "\u00A0" : char}
                </b>
              ))}
            </div>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center md:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/products" className={navLinkClass}>
            Shop
          </NavLink>
          {isAuthenticated && (
            <>
              <NavLink to="/my-orders" className={navLinkClass}>
                My Orders
              </NavLink>
              <NavLink to="/wishlist" className={navLinkClass}>
                Wishlist
              </NavLink>
              <NavLink to="/profile" className={navLinkClass}>
                Profile
              </NavLink>
            </>
          )}
          {user?.role === "ADMIN" && (
            <NavLink to={ADMIN_BASE_PATH} className={navLinkClass}>
              <span className="inline-flex items-center gap-1.5 text-cyan-300">
                <Shield className="h-3.5 w-3.5" />
                Admin
              </span>
            </NavLink>
          )}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={() => dispatch(openSidebarForm("filter"))}
            title="Open Sidebar Filter Form"
            className="hidden rounded-xl  border-white border-2  p-2 text-white transition hover:shadow-[2px_3px_20px_rgb(250,250,250)] hover:bg-[#0667e6a5]  sm:inline-flex hover:-translate-y-1.5 "
          >
            <SlidersHorizontal className="h-5 w-5" />
          </button>

          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="hover:-translate-y-1.5  relative rounded-xl border-white border-2  p-2 text-white transition hover:shadow-[2px_3px_20px_rgb(250,250,250)] hover:bg-[#ff5888]  "
          >
            <Heart className="h-5 w-5" />
            {wishlistCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            aria-label="Cart"
            className="hover:-translate-y-1.5  relative rounded-xl border-white border-2  p-2 text-white transition hover:shadow-[2px_3px_20px_rgb(250,250,250)] hover:bg-[#afca00] "
          >
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-cyan-500 px-1 text-[10px] font-bold text-slate-950">
                {cartCount}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="hidden items-center gap-2 sm:flex ">
              <Link
                to="/profile"
                className=" hover:-translate-y-1.5  flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-medium text-slate-200 transition hover:bg-white/15 hover:shadow-[2px_3px_20px_rgb(250,250,250)]"
              >
                <span className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-lg bg-cyan-500/20 text-cyan-300">
                  {userAvatar ? (
                    <img
                      src={userAvatar}
                      alt={user?.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserIcon className="h-4.5 w-4.5" />
                  )}
                </span>
                <span className="max-w-[90px] truncate ">{user?.name}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                className=" hover:-translate-y-1.5  hover:bg-[#d30101] rounded-xl border border-white/15 bg-white/5 p-2 text-slate-300 transition hover:border-rose-400/40 hover:bg-rose-500/15 hover:text-rose-200 hover:shadow-[2px_3px_20px_rgb(250,250,250)]"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link to="/login" className="login">
              Sign In
            </Link>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => dispatch(toggleMobileMenu())}
            className="rounded-xl border border-white/15 bg-white/5 p-2 text-slate-200 md:hidden"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="liquid-glass-strong border-t border-white/10 px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1.5 bg-red-900`">
            <NavLink
              to="/"
              end
              onClick={() => dispatch(closeMobileMenu())}
              className={navLinkClass}
            >
              Home
            </NavLink>
            <NavLink
              to="/products"
              onClick={() => dispatch(closeMobileMenu())}
              className={navLinkClass}
            >
              Shop
            </NavLink>
            <button
              type="button"
              onClick={() => {
                dispatch(closeMobileMenu());
                dispatch(openSidebarForm("filter"));
              }}
              className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-left text-sm font-medium text-slate-300 hover:bg-white/10"
            >
              <SlidersHorizontal className="h-4 w-4 text-cyan-300" />
              Smart Filter Sidebar
            </button>
            {isAuthenticated ? (
              <>
                <NavLink
                  to="/my-orders"
                  onClick={() => dispatch(closeMobileMenu())}
                  className={navLinkClass}
                >
                  My Orders
                </NavLink>
                <NavLink
                  to="/wishlist"
                  onClick={() => dispatch(closeMobileMenu())}
                  className={navLinkClass}
                >
                  Wishlist
                </NavLink>
                <NavLink
                  to="/profile"
                  onClick={() => dispatch(closeMobileMenu())}
                  className={navLinkClass}
                >
                  Profile
                </NavLink>
                {user?.role === "ADMIN" && (
                  <NavLink
                    to={ADMIN_BASE_PATH}
                    onClick={() => dispatch(closeMobileMenu())}
                    className={navLinkClass}
                  >
                    Encrypted Admin Panel
                  </NavLink>
                )}
                <button
                  type="button"
                  onClick={() => {
                    dispatch(closeMobileMenu());
                    handleLogout();
                  }}
                  className="mt-2 glass-btn-danger w-full"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => dispatch(closeMobileMenu())}
                className="mt-2 glass-btn-primary w-full"
              >
                Sign In / Register
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
