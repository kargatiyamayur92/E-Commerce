import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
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
  const [form, setForm] = useState({
    code: '',
    description: '',
    discountType: 'PERCENTAGE' as DiscountType,
    discountValue: '',
    minOrderAmount: '',
    maxDiscount: '',
    useLimit: '',
    expiresAt: '',
  });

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
    try {
      await couponApi.create({
        code: form.code.toUpperCase(),
        description: form.description,
        discountType: form.discountType,
        discountValue: Number(form.discountValue),
        minOrderAmount: Number(form.minOrderAmount),
        maxDiscount: Number(form.maxDiscount),
        useLimit: Number(form.useLimit),
        expiresAt: toBackendCouponDate(form.expiresAt), // DD-MM-YYYY
      });
      toast.success('Coupon created');
      setForm({
        code: '',
        description: '',
        discountType: 'PERCENTAGE',
        discountValue: '10',
        minOrderAmount: '500',
        maxDiscount: '1000',
        useLimit: '100',
        expiresAt: '',
      });
      loadCoupons();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await couponApi.remove(id);
      toast.success('Coupon deleted');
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
            <Plus className="h-4 w-4 text-cyan-300" />
            Create Coupon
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
              <option value="PERCENTAGE" className="bg-white  text-black">PERCENTAGE</option>
              <option value="FIXED" className="bg-white  text-black">FIXED</option>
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
          <button type="submit" className="glass-btn-secondary hover:bg-[green]  w-full">
            Save Coupon
          </button>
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
                <button
                  type="button"
                  onClick={() => handleDelete(c.id)}
                  className="glass-btn-danger px-2.5 py-1.5 text-xs"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            {coupons.length === 0 && (
              <p className="text-xs text-slate-400">No coupons created yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
