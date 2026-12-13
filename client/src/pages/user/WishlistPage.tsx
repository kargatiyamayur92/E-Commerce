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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold text-white">
          My Wishlist
        </h1>
        {items.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            className="glass-btn-danger text-xl px-5 py-3 hover:-translate-y-3 duration-[400ms]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Wishlist
          </button>
        )}
      </div>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="liquid-glass h-72 animate-pulse rounded-2xl"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-3xl p-12 text-center">
          <Heart className="mx-auto h-12 w-12 text-slate-500" />
          <h2 className="mt-4 font-display text-xl font-semibold text-white">
            Your wishlist is empty
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Save products you love to revisit them anytime.
          </p>
          <Link
            to="/products"
            className="glass-btn-secondary p-4 hover:-translate-y-3 duration-[300ms] mt-6"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => {
            const product = item.product;
            const variant = product.variants?.[0];
            const image = product.images?.[0]?.url;
            return (
              <div
                key={item.id}
                className="liquid-glass-interactive flex flex-col overflow-hidden rounded-2xl"
              >
                <Link
                  to={`/products/${product.id}`}
                  className="aspect-[4/3] overflow-hidden bg-slate-900"
                >
                  {image ? (
                    <img
                      src={image}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-slate-500">
                      {product.brand}
                    </div>
                  )}
                </Link>
                <div className="flex flex-1 flex-col p-4">
                  <span className="text-[11px] uppercase tracking-wider text-cyan-300">
                    {product.brand}
                  </span>
                  <Link
                    to={`/products/${product.id}`}
                    className="mt-0.5 font-display text-base font-semibold text-white line-clamp-1"
                  >
                    {product.name}
                  </Link>
                  <p className="mt-2 font-display text-lg font-bold text-white">
                    {variant ? formatCurrency(variant.price) : "N/A"}
                  </p>
                  <div className="mt-auto flex gap-2 pt-4">
                    <button
                      type="button"
                      onClick={() => handleMoveToCart(product.id, variant?.id)}
                      className="glass-btn-secondary hover:bg-[#014d17] flex-1 px-3 py-2 text-lg"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      Move to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(product.id)}
                      className="glass-btn-danger px-3 py-2"
                      aria-label="Remove from wishlist"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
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
