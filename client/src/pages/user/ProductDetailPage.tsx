
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Heart,
  ShoppingBag,
  Star,
  Trash2,
  Send,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchProductById } from "../../store/slices/productSlice";
import { addToCart } from "../../store/slices/cartSlice";
import {
  addWishlistItem,
  removeWishlistItem,
} from "../../store/slices/wishlistSlice";
import { reviewApi } from "../../api/review.api";
import { extractErrorMessage, formatCurrency } from "../../utils/formatters";

export default function ProductDetailPage() {
  const { id } = useParams();
  const dispatch = useAppDispatch();

  const { selectedProduct: product, loading } = useAppSelector(
    (state) => state.products,
  );

  const { isAuthenticated, user } = useAppSelector((state) => state.auth);
  const wishlistItems = useAppSelector((state) => state.wishlist.items);

  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (id) {
      dispatch(fetchProductById(Number(id)));
      setSelectedVariantIdx(0);
    }
  }, [dispatch, id]);

  if (loading) {
    return (
      <div className="liquid-glass h-72 w-full animate-pulse rounded-2xl p-4 sm:h-96 sm:rounded-3xl sm:p-8" />
    );
  }

  if (!product) {
    return (
      <div className="liquid-glass rounded-2xl p-6 text-center sm:rounded-3xl sm:p-10">
        <p className="text-slate-300">Product not found.</p>
        <Link to="/products" className="glass-btn-primary mt-4">
          Back to Shop
        </Link>
      </div>
    );
  }

  const activeVariant =
    product.variants?.[selectedVariantIdx] || product.variants?.[0];

  const isWishlisted = wishlistItems.some(
    (item) => item.productId === product.id,
  );

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to add items to cart");
      return;
    }

    if (!activeVariant) return;

    try {
      await dispatch(
        addToCart({ variantId: activeVariant.id, quantity }),
      ).unwrap();

      toast.success("Added to cart");
    } catch (err) {
      toast.error(String(err));
    }
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      toast.error("Please sign in first");
      return;
    }

    try {
      if (isWishlisted) {
        await dispatch(removeWishlistItem(product.id)).unwrap();
        toast.success("Removed from wishlist");
      } else {
        await dispatch(addWishlistItem(product.id)).unwrap();
        toast.success("Added to wishlist");
      }
    } catch (err) {
      toast.error(String(err));
    }
  };

  const handleCreateReview = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.error("Please sign in to submit a review");
      return;
    }

    setSubmittingReview(true);

    try {
      await reviewApi.create({ productId: product.id, rating, comment });
      toast.success("Review published");
      setComment("");
      dispatch(fetchProductById(product.id));
    } catch (err) {
      toast.error(extractErrorMessage(err, "Could not add review"));
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId: number) => {
    try {
      await reviewApi.remove(reviewId);
      toast.success("Review deleted");
      dispatch(fetchProductById(product.id));
    } catch (err) {
      toast.error(extractErrorMessage(err, "Could not delete review"));
    }
  };

  return (
    <div className="w-full min-w-0 space-y-6 sm:space-y-10">
      {/* Back Navigation */}
      <Link
        to="/products"
        className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2.5 text-sm font-medium text-white transition hover:bg-white/10 sm:px-4 sm:py-3 sm:text-base"
      >
        <ArrowLeft className="h-4 w-4 shrink-0" />
        Back to Products
      </Link>

      {/* Product Section */}
      <div className="grid min-w-0 grid-cols-1 gap-5 sm:gap-8 lg:grid-cols-2">
        {/* Image Showcase */}
        <div className="liquid-glass min-w-0 overflow-hidden rounded-2xl p-1 sm:rounded-3xl">
          <div className="flex aspect-square max-h-[600px] items-center justify-center overflow-hidden rounded-xl bg-slate-900 sm:rounded-2xl">
            {product.images?.[0]?.url ? (
              <img
                src={product.images[0].url}
                alt={product.name}
                className="h-full w-full object-contain"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-500">
                No product image
              </div>
            )}
          </div>
        </div>

        {/* Product Details */}
        <div className="liquid-glass flex min-w-0 flex-col rounded-2xl p-4 sm:rounded-3xl sm:p-6 lg:p-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#aaff00] sm:text-sm">
            {product.brand}
          </span>

          <h1 className="mt-2 break-words font-display text-2xl font-bold text-white sm:text-3xl lg:text-4xl">
            {product.name}
          </h1>

          <p className="mt-3 break-words text-sm leading-relaxed text-slate-300 sm:text-base">
            {product.description}
          </p>

          {/* Price and Stock */}
          {activeVariant && (
            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 sm:mt-6">
              <span className="font-display text-2xl font-bold text-white sm:text-3xl">
                {formatCurrency(activeVariant.price)}
              </span>

              {activeVariant.comparePrice &&
                activeVariant.comparePrice > activeVariant.price && (
                  <span className="text-sm text-slate-400 line-through sm:text-base">
                    {formatCurrency(activeVariant.comparePrice)}
                  </span>
                )}

              <span className="ml-auto text-xs font-medium text-emerald-300">
                {activeVariant.stock > 0
                  ? `${activeVariant.stock} in stock`
                  : "Out of stock"}
              </span>
            </div>
          )}

          {/* Variant Selection */}
          {product.variants && product.variants.length > 1 && (
            <div className="mt-5 sm:mt-6">
              <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-slate-300">
                Select Variant
              </label>

              <div className="flex flex-wrap gap-2">
                {product.variants.map((v, idx) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantIdx(idx)}
                    className={`max-w-full rounded-xl px-3 py-2 text-left text-xs font-medium transition sm:px-3.5 ${
                      idx === selectedVariantIdx
                        ? "border border-cyan-400/60 bg-cyan-500/20 text-white"
                        : "border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    {v.name} — {formatCurrency(v.price)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="mt-5 flex items-center gap-3 sm:mt-6">
            <label className="text-sm font-medium text-slate-300 sm:text-base">
              Quantity
            </label>

            <input
              type="number"
              min={1}
              max={activeVariant?.stock || 10}
              value={quantity}
              onChange={(e) =>
                setQuantity(Math.max(1, Number(e.target.value)))
              }
              className="glass-input w-20 text-center"
            />
          </div>

          {/* Actions */}
          <div className="mt-6 flex flex-col gap-3 min-[480px]:flex-row sm:mt-8">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!activeVariant || activeVariant.stock <= 0}
              className="flex min-w-0 flex-1 items-center justify-center gap-2 rounded-lg bg-[#04aa3ee0] px-4 py-3 text-sm font-semibold text-white transition duration-300 hover:bg-[#00672df9] disabled:cursor-not-allowed disabled:opacity-50 sm:gap-3 sm:py-3.5 sm:text-base"
            >
              <ShoppingBag className="h-5 w-5 shrink-0 sm:h-6 sm:w-6" />
              Add to Cart
            </button>

            <button
              type="button"
              onClick={handleToggleWishlist}
              className="glass-btn-secondary flex items-center justify-center gap-2 px-4 py-3 text-sm transition duration-300 hover:bg-pink-500 sm:py-3.5 sm:text-base"
            >
              <Heart
                className={`h-5 w-5 shrink-0 ${
                  isWishlisted ? "fill-rose-400 text-rose-400" : ""
                }`}
              />
              {isWishlisted ? "Saved" : "Wishlist"}
            </button>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="grid min-w-0 grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-3">
        {/* Customer Reviews */}
        <div className="liquid-glass min-w-0 rounded-2xl p-4 sm:rounded-3xl sm:p-6 lg:col-span-2">
          <h2 className="font-display text-lg font-bold text-white sm:text-xl">
            Customer Reviews ({product.reviews?.length || 0})
          </h2>

          <div className="mt-4 space-y-3 sm:space-y-4">
            {product.reviews && product.reviews.length > 0 ? (
              product.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-xl border border-white/10 bg-white/5 p-3 sm:rounded-2xl sm:p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-1 text-amber-300">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            i < rev.rating ? "fill-current" : "opacity-25"
                          }`}
                        />
                      ))}
                    </div>

                    {(user?.id === rev.userId || user?.role === "ADMIN") && (
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(rev.id)}
                        className="shrink-0 text-rose-300 hover:text-rose-200"
                        title="Delete review"
                        aria-label="Delete review"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <p className="mt-2 break-words text-sm leading-relaxed text-slate-200">
                    {rev.comment}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400">
                No reviews yet. Be the first to review this product.
              </p>
            )}
          </div>
        </div>

        {/* Write Review */}
        <form
          onSubmit={handleCreateReview}
          className="liquid-glass h-fit min-w-0 space-y-4 rounded-2xl p-4 sm:rounded-3xl sm:p-6"
        >
          <h3 className="font-display text-lg font-semibold text-white">
            Write a Review
          </h3>

          <div>
            <label className="mb-1 block text-xs text-slate-300">
              Rating
            </label>

            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="glass-input w-full bg-slate-900 p-3 sm:p-4"
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r} className="text-black">
                  {r} Star{r > 1 ? "s" : ""}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-300">
              Comment
            </label>

            <textarea
              required
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience..."
              className="glass-input w-full resize-y"
            />
          </div>

          <button
            type="submit"
            disabled={submittingReview}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#04a04f] px-4 py-3 text-sm font-semibold text-white transition duration-300 hover:-translate-y-1 disabled:cursor-not-allowed disabled:opacity-50 sm:text-base"
          >
            <Send className="h-4 w-4 shrink-0" />
            {submittingReview ? "Submitting..." : "Post Review"}
          </button>
        </form>
      </section>
    </div>
  );
}
