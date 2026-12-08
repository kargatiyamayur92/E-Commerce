import { Navigate, Outlet } from 'react-router-dom';
import { useAppSelector } from '../../store/hooks';

export default function AdminRoute() {
  const { user, isAuthenticated, initialized } = useAppSelector(
    (state) => state.auth
  );

  if (!initialized) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="liquid-glass rounded-2xl px-6 py-4 text-sm text-slate-300">
          Verifying encrypted admin access...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== 'ADMIN') {
    return <Navigate to="/404" replace />;
  }

  return <Outlet />;
}
