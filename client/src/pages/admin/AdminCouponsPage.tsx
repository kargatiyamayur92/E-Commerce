
import { useEffect, useState } from "react";
import { Plus, Trash2, Pencil, X } from "lucide-react";
import toast from "react-hot-toast";
import { couponApi } from "../../api/coupon.api";
import type { Coupon, DiscountType } from "../../types";
import {
  extractErrorMessage,
  formatDate,
  toBackendCouponDate,
} from "../../utils/formatters";

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);

  const initialForm = {
    code: "",
    description: "",
    discountType: "PERCENTAGE" as DiscountType,
    discountValue: "",
    minOrderAmount: "",
    maxDiscount: "",
    useLimit: "",
    expiresAt: "",
  };

  const [form, setForm] = useState(initialForm);

  const loadCoupons = () => {
    couponApi
      .getAll()
      .then((res) => setCoupons(res.data.data || []))
      .catch(() => setCoupons([]));
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      code: form.code.toUpperCase(),
      description: form.description,
      discountType: form.discountType,
      discountValue: Number(form.discountValue),
      minOrderAmount: Number(form.minOrderAmount),
      maxDiscount: Number(form.maxDiscount),
      useLimit: Number(form.useLimit),
      expiresAt: toBackendCouponDate(form.expiresAt),
    };

    try {
      if (editingId !== null) {
        await couponApi.update(editingId, payload);
        toast.success("Coupon updated");
        setEditingId(null);
      } else {
        await couponApi.create(payload);
        toast.success("Coupon created");
      }

      setForm(initialForm);
      loadCoupons();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleEdit = (c: Coupon) => {
    setEditingId(c.id);

    setForm({
      code: c.code || "",
      description: c.description || "",
      discountType: c.discountType,
      discountValue: String(c.discountValue ?? ""),
      minOrderAmount: String(c.minOrderAmount ?? ""),
      maxDiscount: String(c.maxDiscount ?? ""),
      useLimit: String(c.usageLimit ?? ""),
      expiresAt: c.expiresAt
        ? new Date(c.expiresAt).toISOString().split("T")[0]
        : "",
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
  };

  const handleDelete = async (id: number) => {
    try {
      await couponApi.remove(id);
      toast.success("Coupon deleted");

      if (editingId === id) {
        handleCancelEdit();
      }

      loadCoupons();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="w-full min-w-0 space-y-5 sm:space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          Manage Coupons
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Create and manage promotional discount coupons.
        </p>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-3 lg:gap-6">
        {/* Coupon Form */}
        <form
          onSubmit={handleCreate}
          className="liquid-glass h-fit min-w-0 space-y-4 rounded-2xl p-4 sm:p-6"
        >
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-white">
            {editingId !== null ? (
              <Pencil className="h-4 w-4 shrink-0 text-cyan-300" />
            ) : (
              <Plus className="h-4 w-4 shrink-0 text-cyan-300" />
            )}
            {editingId !== null ? "Edit Coupon" : "Create Coupon"}
          </h2>

          <input
            required
            placeholder="Code (e.g. GLASS20)"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            className="glass-input w-full min-w-0 font-mono uppercase"
          />

          <input
            required
            placeholder="Description"
            value={form.description}
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
            className="glass-input w-full min-w-0"
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <select
              value={form.discountType}
              onChange={(e) =>
                setForm({
                  ...form,
                  discountType: e.target.value as DiscountType,
                })
              }
              className="glass-input w-full min-w-0 bg-slate-900"
            >
              <option value="PERCENTAGE" className="bg-white text-black">
                PERCENTAGE
              </option>
              <option value="FIXED" className="bg-white text-black">
                FIXED
              </option>
            </select>

            <input
              required
              type="number"
              min="0"
              step="any"
              placeholder="Discount Value"
              value={form.discountValue}
              onChange={(e) =>
                setForm({ ...form, discountValue: e.target.value })
              }
              className="glass-input w-full min-w-0"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              required
              type="number"
              min="0"
              step="any"
              placeholder="Min Order (₹)"
              value={form.minOrderAmount}
              onChange={(e) =>
                setForm({ ...form, minOrderAmount: e.target.value })
              }
              className="glass-input w-full min-w-0"
            />

            <input
              required
              type="number"
              min="0"
              step="any"
              placeholder="Max Discount (₹)"
              value={form.maxDiscount}
              onChange={(e) =>
                setForm({ ...form, maxDiscount: e.target.value })
              }
              className="glass-input w-full min-w-0"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              required
              type="number"
              min="0"
              placeholder="Usage Limit"
              value={form.useLimit}
              onChange={(e) =>
                setForm({ ...form, useLimit: e.target.value })
              }
              className="glass-input w-full min-w-0"
            />

            <input
              required
              type="date"
              value={form.expiresAt}
              onChange={(e) =>
                setForm({ ...form, expiresAt: e.target.value })
              }
              className="glass-input w-full min-w-0"
            />
          </div>

          <button
            type="submit"
            className="glass-btn-secondary w-full hover:bg-[green]"
          >
            {editingId !== null ? "Update Coupon" : "Save Coupon"}
          </button>

          {editingId !== null && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="glass-btn-danger flex w-full items-center justify-center gap-2"
            >
              <X className="h-4 w-4" />
              Cancel Edit
            </button>
          )}
        </form>

        {/* Coupon List */}
        <div className="liquid-glass min-w-0 rounded-2xl p-4 sm:p-6 lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-white">
              Active Coupons
            </h2>

            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
              {coupons.length} Total
            </span>
          </div>

          <div className="space-y-3">
            {coupons.map((c) => (
              <div
                key={c.id}
                className="flex min-w-0 flex-col gap-4 rounded-xl border border-white/10 bg-white/5 p-3 transition-colors hover:bg-white/10 sm:flex-row sm:items-center sm:justify-between sm:p-4"
              >
                <div className="min-w-0 flex-1">
                  <span className="break-all font-mono text-base font-bold text-cyan-300">
                    {c.code}
                  </span>

                  <p className="mt-1 break-words text-sm text-slate-300">
                    {c.description}
                  </p>

                  <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs leading-relaxed text-slate-400">
                    <span>
                      {c.discountType === "PERCENTAGE"
                        ? `${c.discountValue}% off`
                        : `₹${c.discountValue} off`}
                    </span>

                    <span>
                      Expires {formatDate(c.expiresAt)}
                    </span>

                    <span>
                      Used {c.usedCount ?? 0}/{c.usageLimit ?? "∞"}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(c)}
                    className="glass-btn-secondary flex h-9 w-9 items-center justify-center"
                    title="Edit Coupon"
                    aria-label="Edit Coupon"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(c.id)}
                    className="glass-btn-danger flex h-9 w-9 items-center justify-center"
                    title="Delete Coupon"
                    aria-label="Delete Coupon"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}

            {coupons.length === 0 && (
              <div className="rounded-xl border border-dashed border-white/10 py-10 text-center">
                <p className="text-sm text-slate-400">
                  No coupons created yet.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
