import { Heart, ShoppingBag, Star } from "lucide-react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import type { Product } from "../../types";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { addToCart } from "../../store/slices/cartSlice";
import {
  addWishlistItem,
  removeWishlistItem,
} from "../../store/slices/wishlistSlice";
import { formatCurrency } from "../../utils/formatters";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const dispatch = useAppDispatch();
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const wishlistItems = useAppSelector((state) => state.wishlist.items);

  const primaryVariant = product.variants?.[0];
  const primaryImage = product.images?.[0]?.url;
  const isWishlisted = wishlistItems.some(
    (item) => item.productId === product.id,
  );

  const avgRating =
    product.reviews && product.reviews.length > 0
      ? (
          product.reviews.reduce((sum, r) => sum + r.rating, 0) /
          product.reviews.length
        ).toFixed(1)
      : null;

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to add items to your cart");
      return;
    }
    if (!primaryVariant) {
      toast.error("Product variant unavailable");
      return;
    }
    try {
      await dispatch(
        addToCart({ variantId: primaryVariant.id, quantity: 1 }),
      ).unwrap();
      toast.success(`${product.name} added to cart`);
    } catch (err) {
      toast.error(String(err));
    }
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to manage your wishlist");
      return;
    }
    try {
      if (isWishlisted) {
        await dispatch(removeWishlistItem(product.id)).unwrap();
        toast.success("Removed from wishlist");
      } else {
        await dispatch(addWishlistItem(product.id)).unwrap();
        toast.success("Saved to wishlist");
      }
    } catch (err) {
      toast.error(String(err));
    }
  };

  return (
    <div className="liquid-glass-interactive group flex flex-col overflow-hidden hover:-translate-y-3 rounded-2xl">
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-900/70">
        <Link to={`/products/${product.id}`} className="block h-full w-full ">
          {primaryImage ? (
            <img
              src={primaryImage}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 text-xs font-medium uppercase tracking-widest text-slate-500">
              {product.brand || "Product"}
            </div>
          )}
        </Link>

        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label="Toggle wishlist"
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition ${
            isWishlisted
              ? "border-[pink] bg-rose-400 text-rose-600"
              : "border-white/20 bg-slate-950/50 text-slate-200 hover:bg-rose-400 hover:text-rose-600"
          }`}
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
        </button>

        {primaryVariant &&
          primaryVariant.stock <= 5 &&
          primaryVariant.stock > 0 && (
            <span className="absolute left-3 top-3 rounded-full border border-amber-400/30 bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-medium text-amber-200 backdrop-blur-md">
              Only {primaryVariant.stock} left
            </span>
          )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between gap-2 text-xs text-slate-400">
          <span className="truncate font-medium uppercase tracking-wider text-cyan-300/90">
            {product.brand}
          </span>
          {avgRating && (
            <span className="inline-flex items-center gap-1 text-amber-300">
              <Star className="h-3.5 w-3.5 fill-current" />
              {avgRating}
            </span>
          )}
        </div>

        <Link
          to={`/products/${product.id}`}
          className="font-display text-base font-semibold text-white transition hover:text-cyan-300 line-clamp-1"
        >
          {product.name}
        </Link>

        <p className="mt-1 text-xs text-slate-400 line-clamp-2">
          {product.description}
        </p>

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div>
            <div className="font-display text-lg font-bold text-white">
              {primaryVariant ? formatCurrency(primaryVariant.price) : "N/A"}
            </div>
            {primaryVariant?.comparePrice &&
              primaryVariant.comparePrice > primaryVariant.price && (
                <div className="text-xs text-slate-400 line-through">
                  {formatCurrency(primaryVariant.comparePrice)}
                </div>
              )}
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!primaryVariant || primaryVariant.stock <= 0}
            className=" px-6 py-4 text-md flex items-center justify-center gap-2 bg-[#609314] rounded-md duration-[300ms] hover:-translate-y-3"
          >
            <ShoppingBag className="h-4.5 w-4.5" />
            {primaryVariant && primaryVariant.stock > 0
              ? "Add"
              : "Out of Stock"}
          </button>
        </div>
      </div>
    </div>
  );
}
