import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Tag, CreditCard, Plus } from "lucide-react";
import toast from "react-hot-toast";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { clearUserCart, fetchCart } from "../../store/slices/cartSlice";
import { openSidebarForm } from "../../store/slices/uiSlice";
import { addressApi } from "../../api/address.api";
import { couponApi } from "../../api/coupon.api";
import { orderApi } from "../../api/order.api";
import type { Address, Coupon } from "../../types";
import { extractErrorMessage, formatCurrency } from "../../utils/formatters";
import FakePaymentModal from "../../components/common/FakePaymentModal";

export default function CheckoutPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { items } = useAppSelector((state) => state.cart);

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(
    null,
  );

  const [shipping, setShipping] = useState({
    shippingName: "",
    shippingMobile: "",
    shippingAddress: "",
    shippingCity: "",
    shippingState: "",
    shippingPostalCode: "",
    shippingCountry: "India",
  });

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [placingOrder, setPlacingOrder] = useState(false);

  const [paymentModal, setPaymentModal] = useState<{
    open: boolean;
    orderId: number;
    orderNumber: string;
    amount: number;
  }>({ open: false, orderId: 0, orderNumber: "", amount: 0 });

  useEffect(() => {
    dispatch(fetchCart());

    addressApi
      .getAll()
      .then((res) => {
        const list = res.data.data || [];
        setAddresses(list);

        const def = list.find((a) => a.isDefault) || list[0];

        if (def) {
          setSelectedAddressId(def.id);
          setShipping({
            shippingName: def.fullName,
            shippingMobile: def.mobile,
            shippingAddress: def.addressLine,
            shippingCity: def.city,
            shippingState: def.state,
            shippingPostalCode: def.postalCode,
            shippingCountry: def.country,
          });
        }
      })
      .catch(() => {
        // User may not have saved addresses yet
      });
  }, [dispatch]);

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.variant?.price ?? 0) * item.quantity,
    0,
  );

  const tax = subtotal * 0.18;
  const shippingCharge = subtotal <= 1000 ? 0 : subtotal <= 50000 ? 500 : 1000;

  let discount = 0;

  if (appliedCoupon) {
    if (appliedCoupon.discountType === "PERCENTAGE") {
      discount = (subtotal * appliedCoupon.discountValue) / 100;

      if (appliedCoupon.maxDiscount && discount > appliedCoupon.maxDiscount) {
        discount = appliedCoupon.maxDiscount;
      }
    } else {
      discount = appliedCoupon.discountValue;
    }
  }

  const grandTotal = Math.max(0, subtotal + tax + shippingCharge - discount);

  const handleSelectAddress = (addr: Address) => {
    setSelectedAddressId(addr.id);

    setShipping({
      shippingName: addr.fullName,
      shippingMobile: addr.mobile,
      shippingAddress: addr.addressLine,
      shippingCity: addr.city,
      shippingState: addr.state,
      shippingPostalCode: addr.postalCode,
      shippingCountry: addr.country,
    });
  };

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;

    try {
      const res = await couponApi.validate(couponInput.trim(), subtotal);
      setAppliedCoupon(res.data.data);
      toast.success(`Coupon ${res.data.data.code} applied!`);
    } catch (err) {
      toast.error(extractErrorMessage(err, "Invalid coupon code"));
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (items.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    setPlacingOrder(true);

    try {
      const res = await orderApi.checkout({
        ...shipping,
        couponcode: appliedCoupon?.code || undefined,
        cartIems: items.map((item) => ({
          ProductId: item.variant.product.id,
          quantity: item.quantity,
        })),
      });

      const createdOrder = res.data.data.Order;

      toast.success(
        `Order ${createdOrder.orderNumber} created! Proceed to payment.`,
      );

      setPaymentModal({
        open: true,
        orderId: createdOrder.id,
        orderNumber: createdOrder.orderNumber,
        amount: createdOrder.totalAmount,
      });
    } catch (err) {
      toast.error(extractErrorMessage(err, "Checkout failed"));
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="w-full min-w-0 space-y-5 sm:space-y-6">
      <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
        Checkout
      </h1>

      <div className="grid min-w-0 grid-cols-1 items-start gap-5 sm:gap-6 lg:grid-cols-3">
        <form
          onSubmit={handlePlaceOrder}
          className="min-w-0 space-y-5 sm:space-y-6 lg:col-span-2"
        >
          {/* Shipping Details */}
          <div className="liquid-glass min-w-0 rounded-2xl p-4 sm:rounded-3xl sm:p-6">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-white sm:text-xl">
                <MapPin className="h-5 w-5 shrink-0 text-cyan-300" />
                Shipping Details
              </h2>

              <button
                type="button"
                onClick={() => dispatch(openSidebarForm("quick-address"))}
                className="glass-btn-secondary flex w-full items-center justify-center gap-2 px-4 py-3 text-sm sm:w-auto"
              >
                <Plus className="h-4 w-4" />
                Quick Add
              </button>
            </div>

            {/* Saved Addresses */}
            {addresses.length > 0 && (
              <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {addresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => handleSelectAddress(addr)}
                    className={`min-w-0 rounded-xl border p-3.5 text-left text-xs transition ${
                      selectedAddressId === addr.id
                        ? "border-cyan-400/60 bg-cyan-500/15 text-white"
                        : "border-white/12 bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    <p className="break-words font-semibold text-white">
                      {addr.fullName}
                    </p>

                    <p className="mt-1 break-words text-slate-400">
                      {addr.addressLine}
                    </p>

                    <p className="break-words text-slate-400">
                      {addr.city}, {addr.state} - {addr.postalCode}
                    </p>
                  </button>
                ))}
              </div>
            )}

            {/* Shipping Form */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <label className="mb-1 block text-xs text-slate-300">
                  Full Name
                </label>
                <input
                  required
                  value={shipping.shippingName}
                  onChange={(e) =>
                    setShipping({
                      ...shipping,
                      shippingName: e.target.value,
                    })
                  }
                  className="glass-input w-full min-w-0"
                />
              </div>

              <div className="min-w-0">
                <label className="mb-1 block text-xs text-slate-300">
                  Mobile
                </label>
                <input
                  required
                  value={shipping.shippingMobile}
                  onChange={(e) =>
                    setShipping({
                      ...shipping,
                      shippingMobile: e.target.value,
                    })
                  }
                  className="glass-input w-full min-w-0"
                />
              </div>

              <div className="min-w-0 sm:col-span-2">
                <label className="mb-1 block text-xs text-slate-300">
                  Address
                </label>
                <input
                  required
                  value={shipping.shippingAddress}
                  onChange={(e) =>
                    setShipping({
                      ...shipping,
                      shippingAddress: e.target.value,
                    })
                  }
                  className="glass-input w-full min-w-0"
                />
              </div>

              <div className="min-w-0">
                <label className="mb-1 block text-xs text-slate-300">
                  City
                </label>
                <input
                  required
                  value={shipping.shippingCity}
                  onChange={(e) =>
                    setShipping({
                      ...shipping,
                      shippingCity: e.target.value,
                    })
                  }
                  className="glass-input w-full min-w-0"
                />
              </div>

              <div className="min-w-0">
                <label className="mb-1 block text-xs text-slate-300">
                  State
                </label>
                <input
                  required
                  value={shipping.shippingState}
                  onChange={(e) =>
                    setShipping({
                      ...shipping,
                      shippingState: e.target.value,
                    })
                  }
                  className="glass-input w-full min-w-0"
                />
              </div>

              <div className="min-w-0">
                <label className="mb-1 block text-xs text-slate-300">
                  Postal Code
                </label>
                <input
                  required
                  value={shipping.shippingPostalCode}
                  onChange={(e) =>
                    setShipping({
                      ...shipping,
                      shippingPostalCode: e.target.value,
                    })
                  }
                  className="glass-input w-full min-w-0"
                />
              </div>

              <div className="min-w-0">
                <label className="mb-1 block text-xs text-slate-300">
                  Country
                </label>
                <input
                  required
                  value={shipping.shippingCountry}
                  onChange={(e) =>
                    setShipping({
                      ...shipping,
                      shippingCountry: e.target.value,
                    })
                  }
                  className="glass-input w-full min-w-0"
                />
              </div>
            </div>
          </div>

          {/* Continue to Payment */}
          <button
            type="submit"
            disabled={placingOrder || items.length === 0}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#ffffff29] px-3 py-3.5 text-sm font-semibold text-white duration-300 hover:bg-[#0b8b0b] disabled:cursor-not-allowed disabled:opacity-50 sm:gap-4 sm:text-base"
          >
            <CreditCard className="h-5 w-5 shrink-0" />
            <span className="min-w-0">
              {placingOrder
                ? "Creating Order..."
                : `Continue to Payment (${formatCurrency(grandTotal)})`}
            </span>
          </button>
        </form>

        {/* Coupon and Order Summary */}
        <div className="min-w-0 space-y-5 lg:col-span-1">
          {/* Coupon */}
          <div className="liquid-glass space-y-4 rounded-2xl p-4 sm:rounded-3xl sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-white">
              <Tag className="h-4 w-4 shrink-0 text-cyan-300" />
              Apply Coupon
            </h2>

            <div className="flex min-w-0 gap-2">
              <input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="Enter code"
                className="glass-input min-w-0 flex-1 font-mono uppercase"
              />

              <button
                type="button"
                onClick={handleApplyCoupon}
                className="glass-btn-secondary shrink-0 px-3 sm:px-4"
              >
                Apply
              </button>
            </div>

            {appliedCoupon && (
              <p className="break-words text-xs text-emerald-300">
                Applied:{" "}
                <span className="font-mono font-bold">
                  {appliedCoupon.code}
                </span>
              </p>
            )}
          </div>

          {/* Order Summary */}
          <div className="liquid-glass space-y-3 rounded-2xl p-4 text-sm sm:rounded-3xl sm:p-6">
            <h2 className="font-display text-lg font-bold text-white">
              Order Summary ({items.length})
            </h2>

            <div className="flex justify-between gap-3 text-slate-300">
              <span>Subtotal</span>
              <span className="shrink-0">{formatCurrency(subtotal)}</span>
            </div>

            <div className="flex justify-between gap-3 text-slate-300">
              <span>Tax (18% GST)</span>
              <span className="shrink-0">{formatCurrency(tax)}</span>
            </div>

            <div className="flex justify-between gap-3 text-slate-300">
              <span>Shipping</span>
              <span className="shrink-0">
                {shippingCharge === 0 ? "Free" : formatCurrency(shippingCharge)}
              </span>
            </div>

            {discount > 0 && (
              <div className="flex justify-between gap-3 text-emerald-300">
                <span>Coupon Discount</span>
                <span className="shrink-0">- {formatCurrency(discount)}</span>
              </div>
            )}

            <div className="flex flex-wrap justify-between gap-2 border-t border-white/10 pt-3 font-display text-base font-bold text-white sm:text-lg">
              <span>Grand Total</span>
              <span className="text-cyan-300">
                {formatCurrency(grandTotal)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Simulated Payment Modal */}
      <FakePaymentModal
        open={paymentModal.open}
        orderId={paymentModal.orderId}
        orderNumber={paymentModal.orderNumber}
        amount={paymentModal.amount}
        onClose={() => setPaymentModal((prev) => ({ ...prev, open: false }))}
        onSuccess={() => {
          setPaymentModal((prev) => ({ ...prev, open: false }));
          dispatch(clearUserCart());
          navigate("/my-orders");
        }}
      />
    </div>
  );
}
