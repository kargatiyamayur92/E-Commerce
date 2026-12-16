import { useEffect, useState } from "react";
import { ShieldCheck, Power } from "lucide-react";
import toast from "react-hot-toast";
import { adminApi } from "../../api/admin.api";
import type { User } from "../../types";
import { extractErrorMessage } from "../../utils/formatters";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [updatingUser, setUpdatingUser] = useState<number | null>(null);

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
    if (!window.confirm("Promote this user to ADMIN?")) return;

    try {
      await adminApi.updateUserRole(id);
      toast.success("User promoted to ADMIN");
      loadUsers();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleToggleActive = async (id: number, isActive: boolean) => {
    const action = isActive ? "deactivate" : "activate";

    if (!window.confirm(`Are you sure you want to ${action} this user?`)) {
      return;
    }

    setUpdatingUser(id);

    try {
      await adminApi.toggleUserActive(id, { isActive: !isActive });

      toast.success(
        isActive
          ? "User deactivated successfully"
          : "User activated successfully",
      );

      loadUsers();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setUpdatingUser(null);
    }
  };

  return (
    <div className="w-full min-w-0 space-y-5 sm:space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          Users Directory
        </h1>
        <p className="mt-1 text-xs text-slate-400 sm:text-sm">
          Total registered users: {users.length}
        </p>
      </div>

      {/* Users Table */}
      <section className="liquid-glass min-w-0 overflow-hidden rounded-2xl p-3 sm:p-5 md:p-6">
        <div className="w-full min-w-0 overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="border-b border-white/10 text-xs uppercase text-slate-400">
              <tr>
                <th className="whitespace-nowrap pb-3 pr-4">Name</th>
                <th className="whitespace-nowrap pb-3 pr-4">Email</th>
                <th className="whitespace-nowrap pb-3 pr-4">Mobile</th>
                <th className="whitespace-nowrap pb-3 pr-4">Role</th>
                <th className="whitespace-nowrap pb-3 pr-4">Account Status</th>
                <th className="whitespace-nowrap pb-3 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/10">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="max-w-40 truncate py-3 pr-4 font-medium text-white">
                    {u.name}
                  </td>

                  <td className="max-w-56 truncate py-3 pr-4 text-slate-300">
                    {u.email}
                  </td>

                  <td className="whitespace-nowrap py-3 pr-4 text-slate-400">
                    {u.mobile}
                  </td>

                  <td className="whitespace-nowrap py-3 pr-4">
                    <span
                      className={`inline-block rounded-full border px-2.5 py-1 text-xs font-semibold ${
                        u.role === "ADMIN"
                          ? "border-cyan-400/40 bg-cyan-500/20 text-cyan-200"
                          : "border-white/15 bg-white/5 text-slate-300"
                      }`}
                    >
                      {u.role || "USER"}
                    </span>
                  </td>

                  <td className="whitespace-nowrap py-3 pr-4">
                    <span
                      className={`inline-block rounded-full border px-2.5 py-1 text-xs font-semibold ${
                        u.isActive
                          ? "border-green-400/40 bg-green-500/20 text-green-300"
                          : "border-rose-400/40 bg-rose-500/20 text-rose-300"
                      }`}
                    >
                      {u.isActive ? "ACTIVE" : "DEACTIVATED"}
                    </span>
                  </td>

                  <td className="py-3 text-right">
                    <div className="flex min-w-max justify-end gap-2">
                      {u.role !== "ADMIN" && u.isActive && (
                        <button
                          type="button"
                          onClick={() => handlePromote(u.id)}
                          className="glass-btn-secondary inline-flex min-h-10 items-center justify-center gap-1.5 px-3 py-1.5 text-xs"
                        >
                          <ShieldCheck className="h-4 w-4 shrink-0 text-cyan-300" />
                          Make Admin
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={updatingUser === u.id}
                        onClick={() => handleToggleActive(u.id, u.isActive)}
                        className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-50 ${
                          u.isActive
                            ? "glass-btn-danger"
                            : "glass-btn-secondary"
                        }`}
                      >
                        <Power className="h-4 w-4 shrink-0" />

                        {updatingUser === u.id
                          ? "Updating..."
                          : u.isActive
                            ? "Deactivate"
                            : "Activate"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {users.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 text-center text-xs text-slate-400"
                  >
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className="mt-3 text-[11px] text-slate-500 sm:hidden">
          Swipe horizontally to view all user details.
        </p>
      </section>
    </div>
  );
}
