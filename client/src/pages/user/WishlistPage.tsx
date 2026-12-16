import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  clearUserWishlist,
  fetchWishlist,
  removeWishlistItem,
} from "../../store/slices/wishlistSlice";
import { addToCart } from "../../store/slices/cartSlice";
import { formatCurrency } from "../../utils/formatters";

export default function WishlistPage() {
  const dispatch = useAppDispatch();
  const { items, loading } = useAppSelector((state) => state.wishlist);

  useEffect(() => {
    dispatch(fetchWishlist());
  }, [dispatch]);

  const handleMoveToCart = async (productId: number, variantId?: number) => {
    if (!variantId) {
      toast.error("Product variant unavailable");
      return;
    }

    try {
      await dispatch(addToCart({ variantId, quantity: 1 })).unwrap();
      await dispatch(removeWishlistItem(productId)).unwrap();
      toast.success("Moved to cart");
    } catch (err) {
      toast.error(String(err));
    }
  };

  const handleRemove = async (productId: number) => {
    try {
      await dispatch(removeWishlistItem(productId)).unwrap();
      toast.success("Removed from wishlist");
    } catch (err) {
      toast.error(String(err));
    }
  };

  const handleClear = async () => {
    try {
      await dispatch(clearUserWishlist()).unwrap();
      toast.success("Wishlist cleared");
    } catch (err) {
      toast.error(String(err));
    }
  };

  return (
    <div className="w-full min-w-0 space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            My Wishlist
          </h1>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            Your saved products
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            className="glass-btn-danger flex w-full items-center justify-center gap-2 px-4 py-3 text-sm transition duration-300 hover:-translate-y-1 sm:w-auto sm:text-base"
          >
            <Trash2 className="h-4 w-4 shrink-0" />
            Clear Wishlist
          </button>
        )}
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="liquid-glass h-72 animate-pulse rounded-2xl"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        /* Empty State */
        <div className="liquid-glass rounded-2xl p-6 text-center sm:rounded-3xl sm:p-12">
          <Heart className="mx-auto h-10 w-10 text-slate-500 sm:h-12 sm:w-12" />

          <h2 className="mt-4 font-display text-lg font-semibold text-white sm:text-xl">
            Your wishlist is empty
          </h2>

          <p className="mx-auto mt-2 max-w-sm text-xs text-slate-400 sm:text-sm">
            Save products you love to revisit them anytime.
          </p>

          <Link
            to="/products"
            className="glass-btn-secondary mt-6 flex w-full items-center justify-center px-4 py-3 text-sm transition duration-300 hover:-translate-y-1 sm:mx-auto sm:w-fit sm:text-base"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        /* Wishlist Products */
        <div className="grid min-w-0 grid-cols-1 gap-4 min-[420px]:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {items.map((item) => {
            const product = item.product;
            const variant = product.variants?.[0];
            const image = product.images?.[0]?.url;

            return (
              <div
                key={item.id}
                className="liquid-glass-interactive flex min-w-0 flex-col overflow-hidden rounded-2xl"
              >
                {/* Product Image */}
                <Link
                  to={`/products/${product.id}`}
                  className="block aspect-[4/3] overflow-hidden bg-slate-900"
                >
                  {image ? (
                    <img
                      src={image}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-300 hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center px-3 text-center text-xs text-slate-500">
                      {product.brand}
                    </div>
                  )}
                </Link>

                {/* Product Details */}
                <div className="flex flex-1 flex-col p-3 sm:p-4">
                  <span className="truncate text-[10px] uppercase tracking-wider text-cyan-300 sm:text-[11px]">
                    {product.brand}
                  </span>

                  <Link
                    to={`/products/${product.id}`}
                    className="mt-1 line-clamp-2 min-h-10 break-words font-display text-sm font-semibold text-white sm:text-base"
                  >
                    {product.name}
                  </Link>

                  <p className="mt-2 font-display text-base font-bold text-white sm:text-lg">
                    {variant ? formatCurrency(variant.price) : "N/A"}
                  </p>

                  {/* Actions */}
                  <div className="mt-auto flex flex-col gap-2 pt-4 min-[520px]:flex-row">
                    <button
                      type="button"
                      onClick={() => handleMoveToCart(product.id, variant?.id)}
                      className="glass-btn-secondary flex min-w-0 flex-1 items-center justify-center gap-2 px-2 py-2 text-xs transition hover:bg-[#014d17] sm:text-sm"
                    >
                      <ShoppingBag className="h-4 w-4 shrink-0" />
                      <span className="truncate">Move to Cart</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemove(product.id)}
                      className="glass-btn-danger flex items-center justify-center px-3 py-2"
                      aria-label="Remove from wishlist"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
