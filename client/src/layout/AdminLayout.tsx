import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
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
} from 'lucide-react';
import { ADMIN_BASE_PATH, adminRoute } from '../utils/adminPath';
import LiquidGlassCanvas from '../components/three/LiquidGlassCanvas';

const ADMIN_LINKS = [
  { label: 'Dashboard', to: ADMIN_BASE_PATH, icon: LayoutDashboard, end: true },
  { label: 'Products', to: adminRoute('products'), icon: Package },
  { label: 'Categories', to: adminRoute('categories'), icon: FolderTree },
  { label: 'Orders', to: adminRoute('orders'), icon: ShoppingCart },
  { label: 'Coupons', to: adminRoute('coupons'), icon: TicketPercent },
  { label: 'Users', to: adminRoute('users'), icon: Users },
  { label: 'Inventory', to: adminRoute('inventory'), icon: Boxes },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="relative flex min-h-screen">
      <LiquidGlassCanvas />

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Admin Sidebar */}
      <aside
        className={`liquid-glass-strong fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/15 p-5 transition-transform duration-300 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-500 text-white">
              <Lock className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-sm font-bold text-white">
                Admin 
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="mt-5 flex-1 space-y-1.5">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'border border-cyan-400/40 bg-cyan-500/20 text-cyan-100'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-white/10 pt-4">
          <Link to="/" className="glass-btn-secondary w-full text-xs">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Storefront
          </Link>
         
        </div>
      </aside>

      {/* Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-slate-950/60 px-4 backdrop-blur-xl lg:px-8">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-xl border border-white/15 bg-white/5 p-2 text-slate-200 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          
          <Link to="/profile" className="text-2xl font-medium text-cyan-300 hover:underline ">
            Admin Profile
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
