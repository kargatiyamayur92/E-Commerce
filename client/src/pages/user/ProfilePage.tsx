
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  MapPin,
  Plus,
  Trash2,
  CheckCircle2,
  ShieldAlert,
  Save,
  KeyRound,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { logoutUser, updateUserProfile } from "../../store/slices/authSlice";
import { openSidebarForm } from "../../store/slices/uiSlice";
import { addressApi } from "../../api/address.api";
import { userApi } from "../../api/user.api";
import type { Address } from "../../types";
import { extractErrorMessage } from "../../utils/formatters";
import UserImageSection from "../../components/user/UserImageSection";

export default function ProfilePage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);

  const [name, setName] = useState(user?.name || "");
  const [saving, setSaving] = useState(false);
  const [addresses, setAddresses] = useState<Address[]>([]);

  const loadAddresses = () => {
    addressApi
      .getAll()
      .then((res) => setAddresses(res.data.data || []))
      .catch(() => setAddresses([]));
  };

  useEffect(() => {
    setName(user?.name || "");
    loadAddresses();
  }, [user]);

  const handleUpdateName = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await dispatch(updateUserProfile(name)).unwrap();
      toast.success("Profile updated");
    } catch (err) {
      toast.error(String(err));
    } finally {
      setSaving(false);
    }
  };

  const handleSetDefault = async (id: number) => {
    try {
      await addressApi.setDefault(id);
      toast.success("Default address updated");
      loadAddresses();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleDeleteAddress = async (id: number) => {
    try {
      await addressApi.remove(id);
      toast.success("Address deleted");
      loadAddresses();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleDeactivate = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate your account?",
    );
    if (!confirmed) return;
    try {
      await userApi.deactivateAccount();
      await dispatch(logoutUser());
      toast.success("Account deactivated");
      navigate("/login");
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to deactivate account"));
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
        My Profile
      </h1>

      <UserImageSection />

      <div className="grid min-w-0 gap-5 lg:grid-cols-2">
        <form
          onSubmit={handleUpdateName}
          className="liquid-glass min-w-0 space-y-4 rounded-2xl p-4 sm:p-6"
        >
          <h2 className="font-display text-lg font-semibold text-white">
            Account Information
          </h2>

          <div>
            <label className="mb-1 block text-xs text-slate-300">
              Full Name
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="glass-input"
            />
          </div>

          <div className="grid min-w-0 gap-3 sm:grid-cols-2">
            <div className="min-w-0">
              <label className="mb-1 block text-xs text-slate-400">Email</label>
              <input
                disabled
                value={user?.email || ""}
                className="glass-input opacity-70"
              />
            </div>
            <div className="min-w-0">
              <label className="mb-1 block text-xs text-slate-400">
                Mobile
              </label>
              <input
                disabled
                value={user?.mobile || ""}
                className="glass-input opacity-70"
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap">
            <button
              type="submit"
              disabled={saving}
              className="glass-btn-secondary w-full sm:w-auto"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Changes"}
            </button>

            <Link
              to="/forgot-password"
              className="glass-btn-secondary w-full sm:w-auto"
            >
              <KeyRound className="h-4 w-4 text-cyan-300" />
              Change Password (OTP)
            </Link>
          </div>
        </form>

        <div className="liquid-glass flex min-w-0 flex-col justify-between rounded-2xl p-4 sm:p-6">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-rose-300">
              <ShieldAlert className="h-5 w-5 shrink-0" />
              Account Security &amp; Status
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Role:{" "}
              <span className="font-mono font-semibold text-cyan-300">
                {user?.role || "USER"}
              </span>
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Deactivating your account will disable sign-in immediately while
              preserving past order records.
            </p>
          </div>

          <button
            type="button"
            onClick={handleDeactivate}
            className="glass-btn-danger mt-6 w-full sm:w-fit"
          >
            Deactivate Account
          </button>
        </div>
      </div>

      <section className="liquid-glass rounded-2xl p-4 sm:p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-white">
            <MapPin className="h-5 w-5 shrink-0 text-cyan-300" />
            Saved Addresses
          </h2>

          <button
            type="button"
            onClick={() => dispatch(openSidebarForm("quick-address"))}
            className="glass-btn-secondary w-full px-4 py-2 sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            Add Address
          </button>
        </div>

        {addresses.length === 0 ? (
          <p className="text-sm text-slate-400">
            No addresses saved yet. Use the &ldquo;Add Address&rdquo; sidebar
            form to create one.
          </p>
        ) : (
          <div className="grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className={`min-w-0 rounded-2xl border p-4 ${
                  addr.isDefault
                    ? "border-cyan-400/50 bg-cyan-500/10"
                    : "border-white/10 bg-white/5"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="break-words font-semibold text-white">
                    {addr.fullName}
                  </p>
                  {addr.isDefault && (
                    <span className="shrink-0 rounded-full bg-cyan-500/25 px-2 py-0.5 text-[10px] font-semibold text-cyan-200">
                      Default
                    </span>
                  )}
                </div>

                <p className="mt-1 break-words text-xs text-slate-300">
                  {addr.addressLine}
                </p>
                <p className="text-xs text-slate-400">
                  {addr.city}, {addr.state} - {addr.postalCode}
                </p>
                <p className="text-xs text-slate-400">
                  {addr.country} • {addr.mobile}
                </p>

                <div className="mt-4 flex gap-2">
                  {!addr.isDefault && (
                    <button
                      type="button"
                      onClick={() => handleSetDefault(addr.id)}
                      className="glass-btn-secondary min-w-0 flex-1 px-2.5 py-2 text-xs"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                      Set Default
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDeleteAddress(addr.id)}
                    className="glass-btn-danger px-3 py-2"
                    aria-label="Delete address"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
