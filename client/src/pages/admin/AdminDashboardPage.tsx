import { useCallback, useEffect, useState } from "react";
import {
  Users,
  ShoppingCart,
  Package,
  IndianRupee,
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
  }, []);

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
    <div className="w-full min-w-0 space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            Store metrics for the selected reporting period
          </p>
        </div>
      </div>

      {/* Date Filters */}
      <section
        className="liquid-glass flex min-w-0 flex-col gap-3 rounded-2xl p-3 sm:flex-row sm:flex-wrap sm:items-end sm:p-4"
        aria-label="Dashboard date filters"
      >
        <label className="w-full min-w-0 text-sm text-white sm:min-w-36 sm:flex-1">
          Reporting period
          <select
            value={period}
            onChange={(e) => handlePeriodChange(e.target.value as Period)}
            className="glass-input mt-1 w-full"
          >
            <option value="7d" className="bg-white text-black">
              Last 7 days
            </option>
            <option value="30d" className="bg-white text-black">
              Last 30 days
            </option>
            <option value="90d" className="bg-white text-black">
              Last 90 days
            </option>
            <option value="custom" className="bg-white text-black">
              Custom range
            </option>
          </select>
        </label>

        {period === "custom" && (
          <>
            <label className="w-full min-w-0 text-xs text-slate-400 sm:min-w-36 sm:flex-1">
              Start date
              <input
                type="date"
                value={startDate}
                max={endDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="glass-input mt-1 w-full"
              />
            </label>

            <label className="w-full min-w-0 text-xs text-slate-400 sm:min-w-36 sm:flex-1">
              End date
              <input
                type="date"
                value={endDate}
                min={startDate}
                max={dateInputValue(new Date())}
                onChange={(e) => setEndDate(e.target.value)}
                className="glass-input mt-1 w-full"
              />
            </label>

            <button
              type="button"
              onClick={() => void loadDashboard("custom")}
              disabled={loading || !startDate || !endDate}
              className="glass-btn-primary inline-flex min-h-11 w-full items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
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
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs text-slate-200 transition hover:bg-white/10 disabled:opacity-50 sm:w-auto"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </section>

      {/* Loading State */}
      {loading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="liquid-glass h-28 animate-pulse rounded-2xl"
            />
          ))}
        </div>
      ) : error ? (
        <div className="liquid-glass rounded-2xl p-5 text-center sm:p-6">
          <p className="break-words text-sm text-rose-300">{error}</p>
          <button
            type="button"
            onClick={() => void loadDashboard(period)}
            className="glass-btn-primary mt-4 min-h-10"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          {/* Statistics Cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
            {cards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.label}
                  className="liquid-glass min-w-0 rounded-2xl p-4 sm:p-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-slate-400 sm:text-sm">
                      {card.label}
                    </span>

                    <span className="shrink-0 rounded-xl bg-cyan-500/15 p-2 text-cyan-300">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>

                  <p className="mt-3 break-words font-display text-xl font-bold text-white sm:text-2xl">
                    {card.value}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">{card.sub}</p>
                </div>
              );
            })}
          </div>

          {/* Recent Orders */}
          <section className="liquid-glass min-w-0 rounded-2xl p-3 sm:p-5 md:p-6">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="font-display text-lg font-semibold text-white">
                Recent Orders
              </h2>
              <p className="text-xs text-slate-400">Latest 8 orders</p>
            </div>

            <div className="mt-4 w-full min-w-0 overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="border-b border-white/10 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="whitespace-nowrap pb-3 pr-4">Order #</th>
                    <th className="whitespace-nowrap pb-3 pr-4">Customer</th>
                    <th className="whitespace-nowrap pb-3 pr-4">City</th>
                    <th className="whitespace-nowrap pb-3 pr-4">Status</th>
                    <th className="whitespace-nowrap pb-3 text-right">
                      Amount
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/10">
                  {(stats?.orders ?? []).slice(0, 8).map((order) => (
                    <tr key={order.id}>
                      <td className="whitespace-nowrap py-3 pr-4 font-mono text-xs text-cyan-300">
                        {order.orderNumber}
                      </td>

                      <td className="max-w-48 truncate py-3 pr-4 text-white">
                        {order.shippingName}
                      </td>

                      <td className="whitespace-nowrap py-3 pr-4 text-slate-400">
                        {order.shippingCity}
                      </td>

                      <td className="whitespace-nowrap py-3 pr-4">
                        <span
                          className={`inline-block rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusBadgeClass(order.status)}`}
                        >
                          {order.status}
                        </span>
                      </td>

                      <td className="whitespace-nowrap py-3 text-right font-semibold text-white">
                        {formatCurrency(order.totalAmount)}
                      </td>
                    </tr>
                  ))}

                  {(!stats?.orders || stats.orders.length === 0) && (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-8 text-center text-xs text-slate-400"
                      >
                        No recent orders in this period.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <p className="mt-3 text-[11px] text-slate-500 sm:hidden">
              Swipe horizontally to view all order details.
            </p>
          </section>
        </>
      )}
    </div>
  );
}
