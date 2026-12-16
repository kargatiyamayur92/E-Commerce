import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  clearUserCart,
  fetchCart,
  removeFromCart,
  updateCartItemQuantity,
} from "../../store/slices/cartSlice";
import { formatCurrency } from "../../utils/formatters";

export default function CartPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { items, loading } = useAppSelector((state) => state.cart);

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.variant?.price ?? 0) * item.quantity,
    0,
  );
  const tax = subtotal * 0.18;
  const shipping =
    subtotal === 0 ? 0 : subtotal <= 1000 ? 0 : subtotal <= 50000 ? 500 : 1000;
  const total = subtotal + tax + shipping;

  const handleQtyChange = async (cartItemId: number, newQty: number) => {
    if (newQty < 1) return;
    try {
      await dispatch(
        updateCartItemQuantity({ cartIteamId: cartItemId, quantity: newQty }),
      ).unwrap();
    } catch (err) {
      toast.error(String(err));
    }
  };

  const handleRemove = async (variantId: number) => {
    try {
      await dispatch(removeFromCart(variantId)).unwrap();
      toast.success("Item removed from cart");
    } catch (err) {
      toast.error(String(err));
    }
  };

  const handleClear = async () => {
    try {
      await dispatch(clearUserCart()).unwrap();
      toast.success("Cart cleared");
    } catch (err) {
      toast.error(String(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          Shopping Cart
        </h1>

        {items.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            className="glass-btn-danger w-full px-4 text-sm sm:w-auto"
          >
            <Trash2 className="h-4 w-4" />
            Clear Cart
          </button>
        )}
      </div>

      {loading ? (
        <div className="liquid-glass h-64 animate-pulse rounded-3xl" />
      ) : items.length === 0 ? (
        <div className="rounded-3xl p-6 text-center sm:p-12">
          <ShoppingBag className="mx-auto h-12 w-12 text-slate-500" />
          <h2 className="mt-4 font-display text-xl font-semibold text-white">
            Your cart is empty
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Browse our catalog and add items to your bag.
          </p>
          <Link to="/products" className="glass-btn-secondary mt-6">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="grid min-w-0 gap-6 lg:grid-cols-3">
          <div className="min-w-0 space-y-4 lg:col-span-2">
            {items.map((item) => {
              const product = item.variant?.product;
              const imgUrl = product?.images?.[0]?.url;

              return (
                <div
                  key={item.id}
                  className="liquid-glass flex min-w-0 flex-col gap-4 rounded-2xl p-3 sm:flex-row sm:items-center sm:p-4"
                >
                  <div className="flex min-w-0 items-start gap-3 sm:contents">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-900 sm:h-24 sm:w-24">
                      {imgUrl ? (
                        <img
                          src={imgUrl}
                          alt={product?.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-slate-500">
                          No Image
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1 sm:order-none">
                      <Link
                        to={`/products/${product?.id}`}
                        className="break-words font-display text-sm font-semibold text-white hover:text-cyan-300 sm:text-base"
                      >
                        {product?.name || item.variant?.name}
                      </Link>
                      <p className="mt-1 break-words text-xs text-slate-400">
                        {product?.brand} • SKU: {item.variant?.sku}
                      </p>
                      <p className="mt-1 font-display text-base font-bold text-[#01e1e1]">
                        {formatCurrency(item.variant?.price)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <div className="flex items-center rounded-xl border border-white/15 bg-white/5">
                      <button
                        type="button"
                        onClick={() =>
                          handleQtyChange(item.id, item.quantity - 1)
                        }
                        className="p-2 text-slate-300 hover:text-white"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleQtyChange(item.id, item.quantity + 1)
                        }
                        className="p-2 text-slate-300 hover:text-white"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemove(item.variantId)}
                      className="rounded-xl border border-rose-400/25 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="liquid-glass h-fit space-y-4 rounded-3xl p-4 sm:p-6 lg:sticky lg:top-24">
            <h2 className="font-display text-lg font-bold text-white">
              Order Summary
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-3 text-slate-300">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between gap-3 text-slate-300">
                <span>Estimated GST (18%)</span>
                <span>{formatCurrency(tax)}</span>
              </div>
              <div className="flex justify-between gap-3 text-slate-300">
                <span>Shipping</span>
                <span>
                  {shipping === 0 ? "Free" : formatCurrency(shipping)}
                </span>
              </div>
              <div className="flex justify-between gap-3 border-t border-white/10 pt-3 font-display text-base font-bold text-white">
                <span>Total</span>
                <span className="text-right text-cyan-300">
                  {formatCurrency(total)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate("/checkout")}
              className="glass-btn-secondary w-full py-3 hover:bg-[green] duration-[500ms]"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
