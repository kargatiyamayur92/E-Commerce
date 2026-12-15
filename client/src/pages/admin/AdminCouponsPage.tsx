
import { useEffect, useState } from 'react';
import { Plus, Trash2, Pencil, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { couponApi } from '../../api/coupon.api';
import type { Coupon, DiscountType } from '../../types';
import {
  extractErrorMessage,
  formatDate,
  toBackendCouponDate,
} from '../../utils/formatters';

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);

  const initialForm = {
    code: '',
    description: '',
    discountType: 'PERCENTAGE' as DiscountType,
    discountValue: '',
    minOrderAmount: '',
    maxDiscount: '',
    useLimit: '',
    expiresAt: '',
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
        toast.success('Coupon updated');
        setEditingId(null);
      } else {
        await couponApi.create(payload);
        toast.success('Coupon created');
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
      code: c.code || '',
      description: c.description || '',
      discountType: c.discountType,
      discountValue: String(c.discountValue ?? ''),
      minOrderAmount: String(c.minOrderAmount ?? ''),
      maxDiscount: String(c.maxDiscount ?? ''),
      useLimit: String(c.usageLimit ?? ''),
      expiresAt: c.expiresAt
        ? new Date(c.expiresAt).toISOString().split('T')[0]
        : '',
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
  };

  const handleDelete = async (id: number) => {
    try {
      await couponApi.remove(id);
      toast.success('Coupon deleted');

      if (editingId === id) {
        handleCancelEdit();
      }

      loadCoupons();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
        Manage Coupons
      </h1>

      <div className="grid gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleCreate}
          className="liquid-glass h-fit rounded-2xl p-6 space-y-3.5"
        >
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-white">
            {editingId !== null ? (
              <Pencil className="h-4 w-4 text-cyan-300" />
            ) : (
              <Plus className="h-4 w-4 text-cyan-300" />
            )}
            {editingId !== null ? 'Edit Coupon' : 'Create Coupon'}
          </h2>

          <input
            required
            placeholder="Code (e.g. GLASS20)"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            className="glass-input font-mono uppercase"
          />

          <input
            required
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="glass-input"
          />

          <div className="grid grid-cols-2 gap-3">
            <select
              value={form.discountType}
              onChange={(e) =>
                setForm({ ...form, discountType: e.target.value as DiscountType })
              }
              className="glass-input bg-slate-900"
            >
              <option value="PERCENTAGE" className="bg-white text-black">PERCENTAGE</option>
              <option value="FIXED" className="bg-white text-black">FIXED</option>
            </select>

            <input
              required
              type="number"
              placeholder="Discount Value"
              value={form.discountValue}
              onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
              className="glass-input"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <input
              required
              type="number"
              placeholder="Min Order (₹)"
              value={form.minOrderAmount}
              onChange={(e) =>
                setForm({ ...form, minOrderAmount: e.target.value })
              }
              className="glass-input"
            />

            <input
              required
              type="number"
              placeholder="Max Discount (₹)"
              value={form.maxDiscount}
              onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })}
              className="glass-input"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <input
              required
              type="number"
              placeholder="Usage Limit"
              value={form.useLimit}
              onChange={(e) => setForm({ ...form, useLimit: e.target.value })}
              className="glass-input"
            />

            <input
              required
              type="date"
              value={form.expiresAt}
              onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
              className="glass-input"
            />
          </div>

          <button
            type="submit"
            className="glass-btn-secondary hover:bg-[green] w-full"
          >
            {editingId !== null ? 'Update Coupon' : 'Save Coupon'}
          </button>

          {editingId !== null && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="glass-btn-danger w-full flex items-center justify-center gap-2"
            >
              <X className="h-4 w-4" />
              Cancel Edit
            </button>
          )}
        </form>

        <div className="liquid-glass rounded-2xl p-6 lg:col-span-2">
          <h2 className="mb-4 font-display text-lg font-semibold text-white">
            Active Coupons ({coupons.length})
          </h2>

          <div className="space-y-3">
            {coupons.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 p-4"
              >
                <div>
                  <span className="font-mono text-sm font-bold text-cyan-300">
                    {c.code}
                  </span>

                  <p className="text-xs text-slate-300">{c.description}</p>

                  <p className="mt-1 text-[11px] text-slate-400">
                    {c.discountType === 'PERCENTAGE'
                      ? `${c.discountValue}% off`
                      : `₹${c.discountValue} off`}{' '}
                    • Expires {formatDate(c.expiresAt)} • Used {c.usedCount ?? 0}/
                    {c.usageLimit ?? '∞'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(c)}
                    className="glass-btn-secondary px-2.5 py-1.5 text-xs"
                    title="Edit Coupon"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(c.id)}
                    className="glass-btn-danger px-2.5 py-1.5 text-xs"
                    title="Delete Coupon"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}

            {coupons.length === 0 && (
              <p className="text-xs text-slate-400">
                No coupons created yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
