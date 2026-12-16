import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  FileDown,
  Eye,
  XCircle,
  CreditCard,
  FileText,
  Upload,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { cancelUserOrder, fetchMyOrders } from "../../store/slices/orderSlice";
import type { Order } from "../../types";
import {
  formatCurrency,
  formatDate,
  getStatusBadgeClass,
} from "../../utils/formatters";
import {
  downloadOrderInvoicePdf,
  getOrderInvoicePdfBlobUrl,
} from "../../utils/pdfGenerator";
import FakePaymentModal from "../../components/common/FakePaymentModal";

export default function MyOrdersPage() {
  const dispatch = useAppDispatch();
  const { myOrders, loading } = useAppSelector((state) => state.orders);

  const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);
  const [pdfPreviewTitle, setPdfPreviewTitle] = useState<string>("");
  const [customPdfName, setCustomPdfName] = useState<string>("");
  const [paymentOrder, setPaymentOrder] = useState<Order | null>(null);

  useEffect(() => {
    dispatch(fetchMyOrders());
  }, [dispatch]);

  const handleCancelOrder = async (orderId: number) => {
    try {
      await dispatch(cancelUserOrder(orderId)).unwrap();
      toast.success("Order cancelled");
    } catch (err) {
      toast.error(String(err));
    }
  };

  const handlePreviewInvoice = (order: Order) => {
    if (pdfPreviewUrl) URL.revokeObjectURL(pdfPreviewUrl);

    const url = getOrderInvoicePdfBlobUrl(order);

    setPdfPreviewUrl(url);
    setPdfPreviewTitle(`Invoice-${order.orderNumber}.pdf`);

    toast.success("PDF Invoice generated in PDF File Section");
  };

  const handleCustomPdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (file.type !== "application/pdf") {
      toast.error("Please upload a valid .pdf file");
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
    <div className="w-full min-w-0 space-y-6 sm:space-y-8">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          My Orders
        </h1>

        <Link
          to="/products"
          className="glass-btn-secondary flex w-full items-center justify-center px-4 py-3 text-sm sm:w-auto"
        >
          Continue Shopping
        </Link>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="liquid-glass h-40 animate-pulse rounded-2xl"
            />
          ))}
        </div>
      ) : myOrders.length === 0 ? (
        /* Empty State */
        <div className="liquid-glass rounded-2xl p-6 text-center sm:rounded-3xl sm:p-12">
          <Package className="mx-auto h-10 w-10 text-slate-500 sm:h-12 sm:w-12" />

          <h2 className="mt-4 font-display text-lg font-semibold text-white sm:text-xl">
            No orders yet
          </h2>

          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-400 sm:text-sm">
            Once you place an order, you can track it and download PDF invoices
            here.
          </p>

          <Link
            to="/products"
            className="glass-btn-primary mt-6 flex w-full items-center justify-center px-4 py-3 sm:mx-auto sm:w-fit"
          >
            Browse Catalog
          </Link>
        </div>
      ) : (
        <div className="min-w-0 space-y-4">
          {myOrders.map((order) => {
            const isPaid = order.payments?.some((p) => p.status === "SUCCESS");

            const isCancelled =
              (order.status || "").toUpperCase() === "CANCELLED";

            return (
              <div
                key={order.id}
                className="liquid-glass min-w-0 space-y-4 rounded-2xl p-3 sm:p-5 sm:space-y-5 lg:p-6"
              >
                {/* Order Header */}
                <div className="flex min-w-0 flex-col gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <Link
                      to={`/orders/${order.id}`}
                      className="break-all font-mono text-sm font-bold text-cyan-300 hover:underline"
                    >
                      {order.orderNumber}
                    </Link>

                    <p className="mt-1 break-words text-xs leading-relaxed text-slate-400">
                      Ship to {order.shippingName}, {order.shippingCity}
                      {order.shipment?.estimatedDelivery &&
                        ` • Est. Delivery: ${formatDate(order.shipment.estimatedDelivery)}`}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold ${getStatusBadgeClass(
                        order.status,
                      )}`}
                    >
                      {order.status || "PLACED"}
                    </span>

                    <span className="font-display text-lg font-bold text-white sm:text-xl">
                      {formatCurrency(order.totalAmount)}
                    </span>
                  </div>
                </div>

                {/* Order Items */}
                <div className="grid min-w-0 grid-cols-1 gap-2 text-xs text-slate-300 sm:grid-cols-2">
                  {(order.items || []).map((item) => (
                    <div
                      key={item.id}
                      className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-3"
                    >
                      <span className="min-w-0 flex-1 break-words font-medium text-white">
                        {item.productName}{" "}
                        <span className="whitespace-nowrap text-slate-400">
                          × {item.quantity}
                        </span>
                      </span>

                      <span className="shrink-0 font-mono text-cyan-300">
                        {formatCurrency(item.totalPrice)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Order Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      downloadOrderInvoicePdf(order);
                      toast.success(
                        `Downloaded Invoice-${order.orderNumber}.pdf`,
                      );
                    }}
                    className="glass-btn-secondary flex flex-1 items-center justify-center gap-2 px-3 py-2.5 text-xs sm:flex-none sm:text-sm"
                  >
                    <FileDown className="h-4 w-4 shrink-0" />
                    Download PDF
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePreviewInvoice(order)}
                    className="glass-btn-secondary flex flex-1 items-center justify-center gap-2 px-3 py-2.5 text-xs sm:flex-none sm:text-sm"
                  >
                    <Eye className="h-4 w-4 shrink-0 text-cyan-300" />
                    Preview PDF
                  </button>

                  <Link
                    to={`/orders/${order.id}`}
                    className="glass-btn-secondary flex flex-1 items-center justify-center px-3 py-2.5 text-xs sm:flex-none sm:text-sm"
                  >
                    View Details
                  </Link>

                  {!isPaid && !isCancelled && (
                    <button
                      type="button"
                      onClick={() => setPaymentOrder(order)}
                      className="glass-btn-secondary flex flex-1 items-center justify-center gap-2 border-emerald-400/30 bg-emerald-500/15 px-3 py-2.5 text-xs text-emerald-200 sm:flex-none"
                    >
                      <CreditCard className="h-4 w-4 shrink-0" />
                      Pay Now (Test)
                    </button>
                  )}

                  {!isCancelled && (
                    <button
                      type="button"
                      onClick={() => handleCancelOrder(order.id)}
                      className="glass-btn-danger flex w-full items-center justify-center gap-2 px-3 py-2.5 text-xs sm:ml-auto sm:w-auto"
                    >
                      <XCircle className="h-4 w-4 shrink-0" />
                      Cancel Order
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* PDF File Section */}
      <section className="liquid-glass min-w-0 space-y-4 rounded-2xl p-4 sm:rounded-3xl sm:p-6">
        <div className="flex min-w-0 flex-col gap-4 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
              <FileText className="h-5 w-5" />
            </span>

            <div className="min-w-0">
              <h2 className="font-display text-base font-bold text-white sm:text-lg">
                Order PDF File Section
              </h2>

              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Preview auto-generated order invoices or attach your custom PDF
                document here.
              </p>
            </div>
          </div>

          <label className="glass-btn-secondary flex w-full min-w-0 cursor-pointer items-center justify-center gap-2 px-3 py-3 text-xs sm:w-auto sm:max-w-full">
            <Upload className="h-4 w-4 shrink-0 text-cyan-300" />

            <span className="min-w-0 truncate">
              {customPdfName
                ? `Loaded: ${customPdfName}`
                : "Attach / Preview Custom PDF"}
            </span>

            <input
              type="file"
              accept="application/pdf"
              onChange={handleCustomPdfUpload}
              className="hidden"
            />
          </label>
        </div>

        {/* PDF Preview */}
        {pdfPreviewUrl ? (
          <div className="min-w-0 space-y-3">
            <div className="flex min-w-0 items-center justify-between gap-3 text-xs text-slate-300">
              <span className="min-w-0 truncate font-mono text-cyan-300">
                {pdfPreviewTitle}
              </span>

              <a
                href={pdfPreviewUrl}
                download={pdfPreviewTitle}
                className="shrink-0 text-cyan-300 hover:underline"
              >
                Save PDF
              </a>
            </div>

            <iframe
              src={pdfPreviewUrl}
              title={pdfPreviewTitle}
              className="h-[350px] w-full rounded-xl border border-white/15 bg-slate-900 sm:h-[480px] sm:rounded-2xl"
            />
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-white/20 bg-white/[0.03] p-5 text-center text-xs leading-relaxed text-slate-400 sm:rounded-2xl sm:p-8">
            Click <strong className="text-slate-200">Preview PDF</strong> on any
            order above to generate and inspect its invoice live, or upload a
            custom PDF document.
          </div>
        )}
      </section>

      {/* Payment Modal */}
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
