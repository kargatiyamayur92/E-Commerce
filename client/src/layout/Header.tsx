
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

  const { user, isAuthenticated } = useAppSelector((state) => state.auth);

  const cartCount = useAppSelector((state) =>
    state.cart.items.reduce((sum, item) => sum + item.quantity, 0)
  );

  const wishlistCount = useAppSelector(
    (state) => state.wishlist.items.length
  );

  const mobileMenuOpen = useAppSelector(
    (state) => state.ui.mobileMenuOpen
  );

  const appName = import.meta.env.VITE_APP_NAME || "AuraGlass Commerce";

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();

      dispatch(resetCartState());
      dispatch(resetWishlistState());
      dispatch(clearOrdersState());

      dispatch(closeMobileMenu());

      toast.success("Signed out successfully");
      navigate("/login");
    } catch {
      toast.error("Could not sign out");
    }
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition duration-200 lg:px-3.5 lg:py-3 lg:text-base hover:text-white hover:-translate-y-1 ${
      isActive ? "text-[#bf3e0e]" : "text-white"
    }`;

  const mobileNavLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex w-full items-center rounded-xl px-3.5 py-3 text-sm font-medium transition ${
      isActive
        ? "bg-white/10 text-cyan-300"
        : "text-slate-200 hover:bg-white/10 hover:text-white"
    }`;

  const closeMenu = () => dispatch(closeMobileMenu());

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#1a1a1a]/95 text-white backdrop-blur-2xl">

      {/* Main Header */}
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 lg:gap-4 lg:px-8">

        {/* Brand */}
        <Link
          to="/"
          onClick={closeMenu}
          className="flex min-w-0 max-w-[55%] shrink items-center gap-2 sm:max-w-none sm:gap-2.5"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-500 text-white shadow-lg shadow-cyan-500/25 sm:h-10 sm:w-10">
            <img
              src="/favicon.png"
              alt="E-commerce"
              className="h-full w-full object-contain"
            />
          </span>

          <span className="min-w-0 overflow-hidden font-display text-sm font-bold tracking-tight text-white sm:text-base lg:text-lg">
            <span
              className="fx-pewpew max-w-full overflow-hidden"
              role="img"
              aria-label={appName}
            >
              {appName.split("").map((char, index) => (
                <b
                  className="WebsiteName"
                  key={index}
                  aria-hidden="true"
                  style={{ "--i": index } as React.CSSProperties}
                >
                  {char === " " ? "\u00A0" : char}
                </b>
              ))}
            </span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 lg:flex">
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

        {/* Header Actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5 lg:gap-3">

          {/* Filter */}
          <button
            type="button"
            onClick={() => dispatch(openSidebarForm("filter"))}
            title="Open Sidebar Filter Form"
            aria-label="Open filters"
            className="hidden rounded-xl border border-white/30 p-2 text-white transition hover:bg-cyan-600/30 hover:shadow-lg sm:inline-flex"
          >
            <SlidersHorizontal className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>

          {/* Wishlist */}
          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="relative rounded-xl border border-white/30 p-2 text-white transition hover:bg-[#ff5888] sm:p-2.5"
          >
            <Heart className="h-4 w-4 sm:h-5 sm:w-5" />

            {wishlistCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {wishlistCount}
              </span>
            )}
          </Link>

          {/* Cart */}
          <Link
            to="/cart"
            aria-label="Cart"
            className="relative rounded-xl border border-white/30 p-2 text-white transition hover:bg-[#afca00] sm:p-2.5"
          >
            <ShoppingBag className="h-4 w-4 sm:h-5 sm:w-5" />

            {cartCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-cyan-500 px-1 text-[10px] font-bold text-slate-950">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Authenticated User */}
          {isAuthenticated ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                to="/profile"
                className="flex max-w-[130px] items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-2 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/15 sm:px-3"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-cyan-500/20 text-cyan-300">
                  {user?.image ? (
                    <img
                      src={user.image}
                      alt={user?.name || "User"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserIcon className="h-4 w-4" />
                  )}
                </span>

                <span className="max-w-[75px] truncate">
                  {user?.name}
                </span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
                className="rounded-xl border border-white/15 bg-white/5 p-2 text-slate-300 transition hover:border-rose-400/40 hover:bg-rose-500/20 hover:text-rose-200"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="login hidden sm:inline-flex"
            >
              Sign In
            </Link>
          )}

          {/* Mobile / Tablet Menu Toggle */}
          <button
            type="button"
            onClick={() => dispatch(toggleMobileMenu())}
            className="rounded-xl border border-white/15 bg-white/5 p-2 text-slate-200 transition hover:bg-white/10 lg:hidden"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Dropdown */}
      {mobileMenuOpen && (
        <div className="liquid-glass-strong border-t border-white/10 px-3 py-4 sm:px-6 lg:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1.5">

            <NavLink
              to="/"
              end
              onClick={closeMenu}
              className={mobileNavLinkClass}
            >
              Home
            </NavLink>

            <NavLink
              to="/products"
              onClick={closeMenu}
              className={mobileNavLinkClass}
            >
              Shop
            </NavLink>

            <button
              type="button"
              onClick={() => {
                closeMenu();
                dispatch(openSidebarForm("filter"));
              }}
              className="flex w-full items-center gap-2 rounded-xl px-3.5 py-3 text-left text-sm font-medium text-slate-200 transition hover:bg-white/10"
            >
              <SlidersHorizontal className="h-4 w-4 text-cyan-300" />
              Smart Filter Sidebar
            </button>

            {isAuthenticated ? (
              <>
                <NavLink
                  to="/my-orders"
                  onClick={closeMenu}
                  className={mobileNavLinkClass}
                >
                  My Orders
                </NavLink>

                <NavLink
                  to="/wishlist"
                  onClick={closeMenu}
                  className={mobileNavLinkClass}
                >
                  Wishlist
                </NavLink>

                <NavLink
                  to="/profile"
                  onClick={closeMenu}
                  className={mobileNavLinkClass}
                >
                  Profile
                </NavLink>

                {user?.role === "ADMIN" && (
                  <NavLink
                    to={ADMIN_BASE_PATH}
                    onClick={closeMenu}
                    className={mobileNavLinkClass}
                  >
                    <Shield className="mr-2 h-4 w-4 text-cyan-300" />
                    Admin Panel
                  </NavLink>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="glass-btn-danger mt-2 w-full justify-center"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={closeMenu}
                className="glass-btn-primary mt-2 w-full justify-center"
              >
                Sign In / Register
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
