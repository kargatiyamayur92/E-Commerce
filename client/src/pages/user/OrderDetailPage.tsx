import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, FileDown, Truck, CreditCard, MapPin } from "lucide-react";
import toast from "react-hot-toast";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchOrderById } from "../../store/slices/orderSlice";
import {
  formatCurrency,
  formatDate,
  getStatusBadgeClass,
} from "../../utils/formatters";
import { downloadOrderInvoicePdf } from "../../utils/pdfGenerator";

export default function OrderDetailPage() {
  const { id } = useParams();
  const dispatch = useAppDispatch();

  const { selectedOrder: order, loading } = useAppSelector(
    (state) => state.orders,
  );

  useEffect(() => {
    if (id) dispatch(fetchOrderById(Number(id)));
  }, [dispatch, id]);

  if (loading) {
    return (
      <div className="liquid-glass h-80 w-full animate-pulse rounded-3xl" />
    );
  }

  if (!order) {
    return (
      <div className="liquid-glass rounded-2xl p-6 text-center sm:rounded-3xl sm:p-10">
        <p className="text-slate-300">Order not found.</p>
        <Link to="/my-orders" className="glass-btn-primary mt-4">
          Back to My Orders
        </Link>
      </div>
    );
  }

  const payment = order.payments?.[0];

  return (
    <div className="w-full min-w-0 space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <Link
            to="/my-orders"
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm font-medium text-white transition hover:bg-white/10 sm:text-base"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            Back to My Orders
          </Link>

          <h1 className="mt-3 break-words font-display text-xl font-bold text-white sm:text-2xl lg:text-3xl">
            Order {order.orderNumber}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            downloadOrderInvoicePdf(order);
            toast.success("PDF Invoice downloaded");
          }}
          className="glass-btn-secondary flex w-full items-center justify-center gap-2 px-4 py-3 text-sm sm:w-auto sm:text-base"
        >
          <FileDown className="h-4 w-4 shrink-0" />
          Download PDF Invoice
        </button>
      </div>

      {/* Order Information */}
      <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Shipping Address */}
        <div className="liquid-glass min-w-0 rounded-2xl p-4 sm:p-5">
          <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
            <MapPin className="h-4 w-4 shrink-0" />
            Shipping Address
          </h3>

          <p className="mt-3 break-words font-medium text-white">
            {order.shippingName}
          </p>

          <p className="mt-1 break-words text-xs text-slate-400">
            {order.shippingAddress}
          </p>

          <p className="break-words text-xs text-slate-400">
            {order.shippingCity}, {order.shippingState} -{" "}
            {order.shippingPostalCode}
          </p>

          <p className="break-words text-xs text-slate-400">
            {order.shippingCountry} • {order.shippingMobile}
          </p>
        </div>

        {/* Shipment */}
        <div className="liquid-glass min-w-0 rounded-2xl p-4 sm:p-5">
          <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
            <Truck className="h-4 w-4 shrink-0" />
            Shipment
          </h3>

          <p className="mt-3 break-words text-sm font-medium text-white">
            {order.shipment?.courierName || "Standard Courier"}
          </p>

          <p className="mt-1 break-all font-mono text-xs text-slate-300">
            Tracking: {order.shipment?.trackingNumber || "Pending"}
          </p>

          <p className="mt-2 text-xs text-slate-400">
            Est. Delivery: {formatDate(order.shipment?.estimatedDelivery)}
          </p>
        </div>

        {/* Payment */}
        <div className="liquid-glass min-w-0 rounded-2xl p-4 sm:p-5 sm:col-span-2 lg:col-span-1">
          <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
            <CreditCard className="h-4 w-4 shrink-0" />
            Payment
          </h3>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusBadgeClass(
                payment?.status || "PENDING",
              )}`}
            >
              {payment?.status || "PENDING"}
            </span>

            <span className="text-xs text-slate-300">
              {payment?.method || "Unpaid"}
            </span>
          </div>

          <p className="mt-2 break-all font-mono text-xs text-slate-400">
            {payment?.transactionId || "No transaction recorded yet"}
          </p>
        </div>
      </div>

      {/* Ordered Items */}
      <div className="liquid-glass min-w-0 rounded-2xl p-4 sm:rounded-3xl sm:p-6">
        <h2 className="font-display text-lg font-bold text-white sm:text-xl">
          Items Ordered
        </h2>

        <div className="mt-4 -mx-2 overflow-x-auto px-2">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="border-b border-white/10 text-xs uppercase text-slate-400">
              <tr>
                <th className="pb-3 pr-4">Product</th>
                <th className="pb-3 pr-4">SKU</th>
                <th className="pb-3 text-center">Qty</th>
                <th className="pb-3 text-right">Unit Price</th>
                <th className="pb-3 text-right">Total</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/10">
              {(order.items || []).map((item) => (
                <tr key={item.id}>
                  <td className="max-w-[220px] break-words py-3 pr-4 font-medium text-white">
                    {item.productName}
                  </td>

                  <td className="break-all py-3 pr-4 font-mono text-xs text-slate-400">
                    {item.sku}
                  </td>

                  <td className="py-3 text-center">{item.quantity}</td>

                  <td className="whitespace-nowrap py-3 text-right">
                    {formatCurrency(item.unitPrice)}
                  </td>

                  <td className="whitespace-nowrap py-3 text-right font-semibold text-cyan-300">
                    {formatCurrency(item.totalPrice)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Order Total */}
        <div className="mt-6 w-full space-y-2 border-t border-white/10 pt-4 text-sm sm:ml-auto sm:max-w-xs">
          <div className="flex justify-between gap-3 text-slate-300">
            <span>Subtotal</span>
            <span className="shrink-0">{formatCurrency(order.subtotal)}</span>
          </div>

          <div className="flex justify-between gap-3 text-slate-300">
            <span>Tax (18% GST)</span>
            <span className="shrink-0">{formatCurrency(order.tax)}</span>
          </div>

          <div className="flex justify-between gap-3 text-slate-300">
            <span>Shipping</span>
            <span className="shrink-0">
              {formatCurrency(order.shippingCharge)}
            </span>
          </div>

          <div className="flex justify-between gap-3 text-emerald-300">
            <span>Discount</span>
            <span className="shrink-0">- {formatCurrency(order.discount)}</span>
          </div>

          <div className="flex flex-wrap justify-between gap-2 border-t border-white/10 pt-3 font-display text-base font-bold text-white">
            <span>Grand Total</span>
            <span className="text-cyan-300">
              {formatCurrency(order.totalAmount)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
