
import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingCart,
  TicketPercent,
  Users,
  Boxes,
  ArrowLeft,
  Lock,
  Menu,
  X,
} from "lucide-react";
import { ADMIN_BASE_PATH, adminRoute } from "../utils/adminPath";
import LiquidGlassCanvas from "../components/three/LiquidGlassCanvas";

const ADMIN_LINKS = [
  { label: "Dashboard", to: ADMIN_BASE_PATH, icon: LayoutDashboard, end: true },
  { label: "Products", to: adminRoute("products"), icon: Package },
  { label: "Categories", to: adminRoute("categories"), icon: FolderTree },
  { label: "Orders", to: adminRoute("orders"), icon: ShoppingCart },
  { label: "Coupons", to: adminRoute("coupons"), icon: TicketPercent },
  { label: "Users", to: adminRoute("users"), icon: Users },
  { label: "Inventory", to: adminRoute("inventory"), icon: Boxes },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="relative flex min-h-screen w-full overflow-x-clip">
      <LiquidGlassCanvas />

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={closeSidebar}
          className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Admin Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-[min(17rem,85vw)] shrink-0 flex-col overflow-y-auto border-r border-white/15 p-4 transition-transform duration-300 sm:p-5 lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#004637] text-white">
              <Lock className="h-4 w-4" />
            </span>

            <h2 className="font-display text-sm font-bold text-white">
              Admin
            </h2>
          </div>

          <button
            type="button"
            onClick={closeSidebar}
            aria-label="Close menu"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="mt-5 flex-1 space-y-1.5">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition ${
                    isActive
                      ? "border border-cyan-400/40 bg-cyan-500/20 text-cyan-100"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        {/* Back to Store */}
        <div className="border-t border-white/10 pt-4">
          <Link
            to="/"
            onClick={closeSidebar}
            className="glass-btn-secondary w-full justify-center text-sm transition duration-300 hover:-translate-y-1"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Storefront
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        {/* Admin Header */}
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-slate-950/20 px-3 backdrop-blur-xl sm:h-16 sm:px-5 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="shrink-0 rounded-xl border border-white/15 bg-white/5 p-2 text-slate-200 transition hover:bg-white/10 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <span className="hidden text-xs text-slate-400 sm:block">
              Admin Panel
            </span>
          </div>

          <Link
            to="/profile"
            className="truncate rounded-lg px-2 py-2 text-sm font-medium text-white transition hover:text-cyan-300 hover:underline sm:text-base lg:text-lg"
          >
            Admin Profile
          </Link>
        </header>

        {/* Page Content */}
        <main className="min-w-0 flex-1 p-3 sm:p-5 md:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
