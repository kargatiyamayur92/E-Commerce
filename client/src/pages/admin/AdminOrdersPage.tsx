
import { useEffect, useState } from "react";
import { FileDown } from "lucide-react";
import toast from "react-hot-toast";
import { orderApi } from "../../api/order.api";
import type { Order } from "../../types";
import {
  extractErrorMessage,
  formatCurrency,
  getStatusBadgeClass,
} from "../../utils/formatters";
import { downloadOrderInvoicePdf } from "../../utils/pdfGenerator";

const STATUS_OPTIONS = [
  "PENDING",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);

  const loadOrders = () => {
    orderApi
      .getAllOrders()
      .then((res) => setOrders(res.data.data || []))
      .catch(() => setOrders([]));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId: number, status: string) => {
    try {
      await orderApi.updateOrderStatus(orderId, status);
      toast.success(`Order status updated to ${status}`);
      loadOrders();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="w-full min-w-0 space-y-5 sm:space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          Manage Orders
        </h1>
        <p className="mt-1 text-xs text-slate-400 sm:text-sm">
          Total orders: {orders.length}
        </p>
      </div>

      {/* Orders Table */}
      <section className="liquid-glass min-w-0 overflow-hidden rounded-2xl p-3 sm:p-5 md:p-6">
        <div className="w-full min-w-0 overflow-x-auto">
          <table className="w-full min-w-[750px] text-left text-sm">
            <thead className="border-b border-white/10 text-xs uppercase text-slate-400">
              <tr>
                <th className="whitespace-nowrap pb-3 pr-4">Order #</th>
                <th className="whitespace-nowrap pb-3 pr-4">Customer</th>
                <th className="whitespace-nowrap pb-3 pr-4">Total</th>
                <th className="whitespace-nowrap pb-3 pr-4">Status</th>
                <th className="whitespace-nowrap pb-3 pr-4">Update Status</th>
                <th className="whitespace-nowrap pb-3 text-right">PDF</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/10">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="whitespace-nowrap py-3 pr-4 font-mono text-xs text-cyan-300">
                    {o.orderNumber}
                  </td>

                  <td className="max-w-48 py-3 pr-4">
                    <p className="truncate font-medium text-white">
                      {o.shippingName}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-slate-400">
                      {o.shippingCity}
                    </p>
                  </td>

                  <td className="whitespace-nowrap py-3 pr-4 font-semibold text-white">
                    {formatCurrency(o.totalAmount)}
                  </td>

                  <td className="whitespace-nowrap py-3 pr-4">
                    <span
                      className={`inline-block rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusBadgeClass(o.status)}`}
                    >
                      {o.status}
                    </span>
                  </td>

                  <td className="py-3 pr-4">
                    <select
                      value={o.status}
                      onChange={(e) =>
                        handleStatusChange(o.id, e.target.value)
                      }
                      className="glass-input min-h-10 min-w-36 bg-slate-900 py-1.5 text-xs"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option
                          key={st}
                          value={st}
                          className="bg-white text-black"
                        >
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => downloadOrderInvoicePdf(o)}
                      aria-label={`Download invoice for ${o.orderNumber}`}
                      title="Download Invoice"
                      className="glass-btn-secondary inline-flex min-h-10 min-w-10 items-center justify-center px-2.5 py-1.5 text-xs"
                    >
                      <FileDown className="h-4 w-4 text-cyan-300" />
                    </button>
                  </td>
                </tr>
              ))}

              {orders.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 text-center text-xs text-slate-400"
                  >
                    No orders found.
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
    </div>
  );
}
