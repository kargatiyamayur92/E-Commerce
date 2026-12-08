import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/admin.api';
import type { User } from '../../types';
import { extractErrorMessage } from '../../utils/formatters';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);

  const loadUsers = () => {
    adminApi
      .getAllUsers()
      .then((res) => setUsers(res.data.data || []))
      .catch(() => setUsers([]));
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handlePromote = async (id: number) => {
    if (!window.confirm('Promote this user to ADMIN?')) return;
    try {
      await adminApi.updateUserRole(id);
      toast.success('User promoted to ADMIN');
      loadUsers();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
        Users Directory ({users.length})
      </h1>

      <div className="liquid-glass rounded-2xl p-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/10 text-xs uppercase text-slate-400">
            <tr>
              <th className="pb-3">Name</th>
              <th className="pb-3">Email</th>
              <th className="pb-3">Mobile</th>
              <th className="pb-3">Role</th>
              <th className="pb-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="py-3 font-medium text-white">{u.name}</td>
                <td className="py-3 text-slate-300">{u.email}</td>
                <td className="py-3 text-slate-400">{u.mobile}</td>
                <td className="py-3">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      u.role === 'ADMIN'
                        ? 'border-cyan-400/40 bg-cyan-500/20 text-cyan-200'
                        : 'border-white/15 bg-white/5 text-slate-300'
                    }`}
                  >
                    {u.role || 'USER'}
                  </span>
                </td>
                <td className="py-3 text-right">
                  {u.role !== 'ADMIN' && (
                    <button
                      type="button"
                      onClick={() => handlePromote(u.id)}
                      className="glass-btn-secondary px-3 py-1.5 text-xs"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 text-cyan-300" />
                      Make Admin
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-xs text-slate-400">
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
