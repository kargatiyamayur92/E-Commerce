import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  FileDown,
  Eye,
  XCircle,
  CreditCard,
  FileText,
  Upload,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { cancelUserOrder, fetchMyOrders } from '../../store/slices/orderSlice';
import type { Order } from '../../types';
import {
  formatCurrency,
  formatDate,
  getStatusBadgeClass,
} from '../../utils/formatters';
import {
  downloadOrderInvoicePdf,
  getOrderInvoicePdfBlobUrl,
} from '../../utils/pdfGenerator';
import FakePaymentModal from '../../components/common/FakePaymentModal';

export default function MyOrdersPage() {
  const dispatch = useAppDispatch();
  const { myOrders, loading } = useAppSelector((state) => state.orders);

  const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);
  const [pdfPreviewTitle, setPdfPreviewTitle] = useState<string>('');
  const [customPdfName, setCustomPdfName] = useState<string>('');
  const [paymentOrder, setPaymentOrder] = useState<Order | null>(null);

  useEffect(() => {
    dispatch(fetchMyOrders());
  }, [dispatch]);

  const handleCancelOrder = async (orderId: number) => {
    try {
      await dispatch(cancelUserOrder(orderId)).unwrap();
      toast.success('Order cancelled');
    } catch (err) {
      toast.error(String(err));
    }
  };

  const handlePreviewInvoice = (order: Order) => {
    if (pdfPreviewUrl) URL.revokeObjectURL(pdfPreviewUrl);
    const url = getOrderInvoicePdfBlobUrl(order);
    setPdfPreviewUrl(url);
    setPdfPreviewTitle(`Invoice-${order.orderNumber}.pdf`);
    toast.success('PDF Invoice generated in PDF File Section');
  };

  const handleCustomPdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      toast.error('Please upload a valid .pdf file');
      return;
    }
    if (pdfPreviewUrl) URL.revokeObjectURL(pdfPreviewUrl);
    const url = URL.createObjectURL(file);
    setPdfPreviewUrl(url);
    setCustomPdfName(file.name);
    setPdfPreviewTitle(file.name);
    toast.success(`Loaded PDF: ${file.name}`);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">
            My Orders
          </h1>
          <p className="text-xs text-slate-400">
            Track shipments, generate invoices, and manage order PDFs
          </p>
        </div>
        <Link to="/products" className="glass-btn-secondary text-xs">
          Continue Shopping
        </Link>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="liquid-glass h-40 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : myOrders.length === 0 ? (
        <div className="liquid-glass rounded-3xl p-12 text-center">
          <Package className="mx-auto h-12 w-12 text-slate-500" />
          <h2 className="mt-4 font-display text-xl font-semibold text-white">
            No orders yet
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Once you place an order, you can track it and download PDF invoices here.
          </p>
          <Link to="/products" className="glass-btn-primary mt-6">
            Browse Catalog
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {myOrders.map((order) => {
            const isPaid = order.payments?.some((p) => p.status === 'SUCCESS');
            const isCancelled = (order.status || '').toUpperCase() === 'CANCELLED';

            return (
              <div
                key={order.id}
                className="liquid-glass rounded-2xl p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div>
                    <Link
                      to={`/orders/${order.id}`}
                      className="font-mono text-sm font-bold text-cyan-300 hover:underline"
                    >
                      {order.orderNumber}
                    </Link>
                    <p className="text-xs text-slate-400">
                      Ship to {order.shippingName}, {order.shippingCity}
                      {order.shipment?.estimatedDelivery &&
                        ` • Est. Delivery: ${formatDate(order.shipment.estimatedDelivery)}`}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold ${getStatusBadgeClass(
                        order.status
                      )}`}
                    >
                      {order.status || 'PLACED'}
                    </span>
                    <span className="font-display text-lg font-bold text-white">
                      {formatCurrency(order.totalAmount)}
                    </span>
                  </div>
                </div>

                <div className="grid gap-2 text-xs text-slate-300 sm:grid-cols-2">
                  {(order.items || []).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2"
                    >
                      <span className="truncate font-medium text-white">
                        {item.productName}{' '}
                        <span className="text-slate-400">× {item.quantity}</span>
                      </span>
                      <span className="font-mono text-cyan-300">
                        {formatCurrency(item.totalPrice)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      downloadOrderInvoicePdf(order);
                      toast.success(`Downloaded Invoice-${order.orderNumber}.pdf`);
                    }}
                    className="glass-btn-primary px-3.5 py-2 text-xs"
                  >
                    <FileDown className="h-3.5 w-3.5" />
                    Download PDF Invoice
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePreviewInvoice(order)}
                    className="glass-btn-secondary px-3.5 py-2 text-xs"
                  >
                    <Eye className="h-3.5 w-3.5 text-cyan-300" />
                    Preview PDF
                  </button>

                  <Link
                    to={`/orders/${order.id}`}
                    className="glass-btn-secondary px-3.5 py-2 text-xs"
                  >
                    View Details
                  </Link>

                  {!isPaid && !isCancelled && (
                    <button
                      type="button"
                      onClick={() => setPaymentOrder(order)}
                      className="glass-btn-secondary border-emerald-400/30 bg-emerald-500/15 px-3.5 py-2 text-xs text-emerald-200"
                    >
                      <CreditCard className="h-3.5 w-3.5" />
                      Pay Now (Test)
                    </button>
                  )}

                  {!isCancelled && (
                    <button
                      type="button"
                      onClick={() => handleCancelOrder(order.id)}
                      className="glass-btn-danger ml-auto px-3.5 py-2 text-xs"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Cancel Order
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Dedicated PDF File Section in Order Section */}
      <section className="liquid-glass rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
              <FileText className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Order PDF File Section
              </h2>
              <p className="text-xs text-slate-400">
                Preview auto-generated order invoices or attach your custom PDF document here
              </p>
            </div>
          </div>

          <label className="glass-btn-secondary cursor-pointer text-xs">
            <Upload className="h-3.5 w-3.5 text-cyan-300" />
            {customPdfName ? `Loaded: ${customPdfName}` : 'Attach / Preview Custom PDF'}
            <input
              type="file"
              accept="application/pdf"
              onChange={handleCustomPdfUpload}
              className="hidden"
            />
          </label>
        </div>

        {pdfPreviewUrl ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span className="font-mono text-cyan-300">{pdfPreviewTitle}</span>
              <a
                href={pdfPreviewUrl}
                download={pdfPreviewTitle}
                className="text-cyan-300 hover:underline"
              >
                Save PDF
              </a>
            </div>
            <iframe
              src={pdfPreviewUrl}
              title={pdfPreviewTitle}
              className="h-[480px] w-full rounded-2xl border border-white/15 bg-slate-900"
            />
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-white/20 bg-white/[0.03] p-8 text-center text-xs text-slate-400">
            Click <strong className="text-slate-200">Preview PDF</strong> on any order above to generate &amp; inspect its invoice live, or upload a custom PDF document.
          </div>
        )}
      </section>

      {paymentOrder && (
        <FakePaymentModal
          open={Boolean(paymentOrder)}
          orderId={paymentOrder.id}
          orderNumber={paymentOrder.orderNumber}
          amount={paymentOrder.totalAmount}
          onClose={() => setPaymentOrder(null)}
          onSuccess={() => {
            setPaymentOrder(null);
            dispatch(fetchMyOrders());
          }}
        />
      )}
    </div>
  );
}
