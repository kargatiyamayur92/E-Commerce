import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, Lock, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { loginUser } from '../../store/slices/authSlice';
import { fetchCart } from '../../store/slices/cartSlice';
import { fetchWishlist } from '../../store/slices/wishlistSlice';
import type { UserRole } from '../../types';
import { ADMIN_BASE_PATH } from '../../utils/adminPath';

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading } = useAppSelector((state) => state.auth);

  const [mobileOremail, setMobileOremail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('USER');

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const user = await dispatch(
        loginUser({ mobileOremail, password, role })
      ).unwrap();
      toast.success(`Welcome back, ${user.name}!`);
      dispatch(fetchCart());
      dispatch(fetchWishlist());
      if (user.role === 'ADMIN' && role === 'ADMIN') {
        navigate(ADMIN_BASE_PATH, { replace: true });
      } else {
        navigate(from || '/', { replace: true });
      }
    } catch (err) {
      toast.error(String(err));
    }
  };

  return (
    <div className="mx-auto flex min-h-[72vh] max-w-md items-center justify-center">
      <div className="liquid-glass w-full rounded-3xl p-7 sm:p-8">
        <div className="mb-6 text-center">
          <h1 className="font-display text-2xl font-bold text-white">
            Sign In
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Access your orders, wishlist, and saved addresses
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-white/5 p-1">
            {(['USER', 'ADMIN'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`rounded-lg py-2 text-xs font-semibold transition ${
                  role === r
                    ? 'glass-btn-secondary bg-[#454542] text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {r === 'USER' ? 'Customer' : 'Admin'}
              </button>
            ))}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Email or Mobile Number
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                required
                value={mobileOremail}
                onChange={(e) => setMobileOremail(e.target.value)}
                placeholder="you@example.com or 9876543210"
                className="glass-input pl-10 bg-transparent"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-medium text-slate-300">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-xs text-cyan-300 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="glass-input pl-10 bg-transparent "
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="glass-btn-secondary bg-[green] w-full py-3"
          >
            <LogIn className="h-4 w-4" />
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-400">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-semibold text-cyan-300 hover:underline">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
