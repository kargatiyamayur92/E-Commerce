import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, FileDown, Truck, CreditCard, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchOrderById } from '../../store/slices/orderSlice';
import {
  formatCurrency,
  formatDate,
  getStatusBadgeClass,
} from '../../utils/formatters';
import { downloadOrderInvoicePdf } from '../../utils/pdfGenerator';

export default function OrderDetailPage() {
  const { id } = useParams();
  const dispatch = useAppDispatch();
  const { selectedOrder: order, loading } = useAppSelector(
    (state) => state.orders
  );

  useEffect(() => {
    if (id) dispatch(fetchOrderById(Number(id)));
  }, [dispatch, id]);

  if (loading) {
    return <div className="liquid-glass h-80 animate-pulse rounded-3xl" />;
  }

  if (!order) {
    return (
      <div className="liquid-glass rounded-3xl p-10 text-center">
        <p className="text-slate-300">Order not found.</p>
        <Link to="/my-orders" className="glass-btn-primary mt-4">
          Back to My Orders
        </Link>
      </div>
    );
  }

  const payment = order.payments?.[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/my-orders"
            className="inline-flex items-center gap-1.5 text-xl glass-btn-secondary text-white hover:-translate-y-3"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to My Orders
          </Link>
          <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Order {order.orderNumber}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            downloadOrderInvoicePdf(order);
            toast.success('PDF Invoice downloaded');
          }}
          className="glass-btn-secondary p-4"
        >
          <FileDown className="h-4 w-4" />
          Download PDF Invoice
        </button>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <div className="liquid-glass rounded-2xl p-5">
          <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
            <MapPin className="h-4 w-4" />
            Shipping Address
          </h3>
          <p className="mt-2 font-medium text-white">{order.shippingName}</p>
          <p className="text-xs text-slate-400">{order.shippingAddress}</p>
          <p className="text-xs text-slate-400">
            {order.shippingCity}, {order.shippingState} - {order.shippingPostalCode}
          </p>
          <p className="text-xs text-slate-400">
            {order.shippingCountry} • {order.shippingMobile}
          </p>
        </div>

        <div className="liquid-glass rounded-2xl p-5">
          <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
            <Truck className="h-4 w-4" />
            Shipment
          </h3>
          <p className="mt-2 text-sm font-medium text-white">
            {order.shipment?.courierName || 'Standard Courier'}
          </p>
          <p className="mt-1 font-mono text-xs text-slate-300">
            Tracking: {order.shipment?.trackingNumber || 'Pending'}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Est. Delivery: {formatDate(order.shipment?.estimatedDelivery)}
          </p>
        </div>

        <div className="liquid-glass rounded-2xl p-5">
          <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
            <CreditCard className="h-4 w-4" />
            Payment
          </h3>
          <div className="mt-2 flex items-center gap-2">
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClass(
                payment?.status || 'PENDING'
              )}`}
            >
              {payment?.status || 'PENDING'}
            </span>
            <span className="text-xs text-slate-300">
              {payment?.method || 'Unpaid'}
            </span>
          </div>
          <p className="mt-2 font-mono text-xs text-slate-400">
            {payment?.transactionId || 'No transaction recorded yet'}
          </p>
        </div>
      </div>

      <div className="liquid-glass rounded-3xl p-6">
        <h2 className="font-display text-lg font-bold text-white">
          Items Ordered
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 text-xs uppercase text-slate-400">
              <tr>
                <th className="pb-3">Product</th>
                <th className="pb-3">SKU</th>
                <th className="pb-3 text-center">Qty</th>
                <th className="pb-3 text-right">Unit Price</th>
                <th className="pb-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {(order.items || []).map((item) => (
                <tr key={item.id}>
                  <td className="py-3 font-medium text-white">{item.productName}</td>
                  <td className="py-3 font-mono text-xs text-slate-400">{item.sku}</td>
                  <td className="py-3 text-center">{item.quantity}</td>
                  <td className="py-3 text-right">{formatCurrency(item.unitPrice)}</td>
                  <td className="py-3 text-right font-semibold text-cyan-300">
                    {formatCurrency(item.totalPrice)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 ml-auto max-w-xs space-y-2 border-t border-white/10 pt-4 text-sm">
          <div className="flex justify-between text-slate-300">
            <span>Subtotal</span>
            <span>{formatCurrency(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-300">
            <span>Tax (18% GST)</span>
            <span>{formatCurrency(order.tax)}</span>
          </div>
          <div className="flex justify-between text-slate-300">
            <span>Shipping</span>
            <span>{formatCurrency(order.shippingCharge)}</span>
          </div>
          <div className="flex justify-between text-emerald-300">
            <span>Discount</span>
            <span>- {formatCurrency(order.discount)}</span>
          </div>
          <div className="flex justify-between border-t border-white/10 pt-2 font-display text-base font-bold text-white">
            <span>Grand Total</span>
            <span className="text-cyan-300">{formatCurrency(order.totalAmount)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
