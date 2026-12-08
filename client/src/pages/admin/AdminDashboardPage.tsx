import { useCallback, useEffect, useState } from "react";
import {
  Users,
  ShoppingCart,
  Package,
  IndianRupee,
  Lock,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";
import { adminApi } from "../../api/admin.api";
import type { DashboardQuery } from "../../api/admin.api";
import type { DashboardStats } from "../../types";
import {
  extractErrorMessage,
  formatCurrency,
  getStatusBadgeClass,
} from "../../utils/formatters";
import { ADMIN_BASE_PATH } from "../../utils/adminPath";

type Period = DashboardQuery["period"];

function dateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function makeDateRange(period: Exclude<Period, "custom">): DashboardQuery {
  const endDate = new Date();
  const startDate = new Date(endDate);
  const days = period === "7d" ? 7 : period === "30d" ? 30 : 90;
  startDate.setDate(startDate.getDate() - days);

  return {
    period,
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
  };
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<Period>("7d");
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() - 7);
    return dateInputValue(date);
  });
  const [endDate, setEndDate] = useState(() => dateInputValue(new Date()));
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(
    async (selectedPeriod: Period = period) => {
      setLoading(true);
      setError(null);

      try {
        let query: DashboardQuery;
        if (selectedPeriod === "custom") {
          // Parse date-only values as local dates to avoid UTC date shifting.
          const [sy, sm, sd] = startDate.split("-").map(Number);
          const [ey, em, ed] = endDate.split("-").map(Number);
          const start = new Date(sy, sm - 1, sd, 0, 0, 0, 0);
          const end = new Date(ey, em - 1, ed, 23, 59, 59, 999);

          if (
            !startDate ||
            !endDate ||
            Number.isNaN(start.getTime()) ||
            Number.isNaN(end.getTime()) ||
            start > end
          ) {
            throw new Error(
              "Choose a valid date range. Start date must not be after end date.",
            );
          }
          query = {
            period: "custom",
            startDate: start.toISOString(),
            endDate: end.toISOString(),
          };
        } else {
          query = makeDateRange(selectedPeriod);
        }

        const response = await adminApi.getDashboard(query);
        setStats(response.data.data);
      } catch (err) {
        const message = extractErrorMessage(
          err,
          "Could not load dashboard metrics",
        );
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    },
    [period, startDate, endDate],
  );

  useEffect(() => {
    void loadDashboard("7d");
  }, []); // Load the default seven-day period once on mount.

  const handlePeriodChange = (value: Period) => {
    setPeriod(value);
    if (value !== "custom") void loadDashboard(value);
  };

  const totalRevenue = Number(stats?.revenue?.[0]?.totalRevenue ?? 0);
  const cards = [
    {
      label: "Total Revenue",
      value: formatCurrency(totalRevenue),
      sub: "Verified payments",
      icon: IndianRupee,
    },
    {
      label: "Total Orders",
      value: String(stats?.totalOrders ?? 0),
      sub: `${stats?.newOrders ?? 0} in period`,
      icon: ShoppingCart,
    },
    {
      label: "Total Users",
      value: String(stats?.totalUsers ?? 0),
      sub: `${stats?.newUsers ?? 0} new`,
      icon: Users,
    },
    {
      label: "Total Products",
      value: String(stats?.totalProducts ?? 0),
      sub: "Catalog items",
      icon: Package,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Admin Dashboard
          </h1>
          <p className="text-xs text-slate-400">
            Store metrics for the selected reporting period
          </p>
        </div>
      </div>

      <section
        className="liquid-glass flex flex-wrap items-end gap-3 rounded-2xl p-4"
        aria-label="Dashboard date filters"
      >
        <label className="min-w-36 flex-1 text-xs text-slate-400">
          Reporting period
          <select
            value={period}
            onChange={(e) => handlePeriodChange(e.target.value as Period)}
            className="glass-input mt-1"
          >
            <option value="7d" className="bg-white  text-black">
              Last 7 days
            </option>
            <option value="30d" className="bg-white  text-black">
              Last 30 days
            </option>
            <option value="90d" className="bg-white  text-black">
              Last 90 days
            </option>
            <option value="custom" className="bg-white  text-black">
              Custom range
            </option>
          </select>
        </label>
        {period === "custom" && (
          <>
            <label className="min-w-36 flex-1 text-xs text-slate-400">
              Start date
              <input
                type="date"
                value={startDate}
                max={endDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="glass-input mt-1"
              />
            </label>
            <label className="min-w-36 flex-1 text-xs text-slate-400">
              End date
              <input
                type="date"
                value={endDate}
                min={startDate}
                max={dateInputValue(new Date())}
                onChange={(e) => setEndDate(e.target.value)}
                className="glass-input mt-1"
              />
            </label>
            <button
              type="button"
              onClick={() => void loadDashboard("custom")}
              disabled={loading || !startDate || !endDate}
              className="glass-btn-primary inline-flex items-center gap-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Apply dates
            </button>
          </>
        )}
        <button
          type="button"
          onClick={() => void loadDashboard(period)}
          disabled={loading}
          aria-label="Refresh dashboard"
          className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs text-slate-200 transition hover:bg-white/10 disabled:opacity-50"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
          />{" "}
          Refresh
        </button>
      </section>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="liquid-glass h-28 animate-pulse rounded-2xl"
            />
          ))}
        </div>
      ) : error ? (
        <div className="liquid-glass rounded-2xl p-6 text-center">
          <p className="text-sm text-rose-300">{error}</p>
          <button
            type="button"
            onClick={() => void loadDashboard(period)}
            className="glass-btn-primary mt-4"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.label} className="liquid-glass rounded-2xl p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-400">
                      {card.label}
                    </span>
                    <span className="rounded-xl bg-cyan-500/15 p-2 text-cyan-300">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 font-display text-2xl font-bold text-white">
                    {card.value}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">{card.sub}</p>
                </div>
              );
            })}
          </div>

          <div className="liquid-glass rounded-2xl p-6">
            <h2 className="font-display text-lg font-semibold text-white">
              Recent Orders
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="pb-3">Order #</th>
                    <th className="pb-3">Customer</th>
                    <th className="pb-3">City</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {(stats?.orders ?? []).slice(0, 8).map((order) => (
                    <tr key={order.id}>
                      <td className="py-3 font-mono text-xs text-cyan-300">
                        {order.orderNumber}
                      </td>
                      <td className="py-3 text-white">{order.shippingName}</td>
                      <td className="py-3 text-slate-400">
                        {order.shippingCity}
                      </td>
                      <td className="py-3">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${getStatusBadgeClass(order.status)}`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3 text-right font-semibold text-white">
                        {formatCurrency(order.totalAmount)}
                      </td>
                    </tr>
                  ))}
                  {(!stats?.orders || stats.orders.length === 0) && (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-6 text-center text-xs text-slate-400"
                      >
                        No recent orders in this period.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
