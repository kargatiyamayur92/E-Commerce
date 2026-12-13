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
    return <div className="liquid-glass h-96 animate-pulse rounded-3xl p-8" />;
  }

  if (!product) {
    return (
      <div className="liquid-glass rounded-3xl p-10 text-center">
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
    <div className="space-y-10">
      <Link
        to="/products"
        className="hover:-translate-y-1.5 p-4 duration-[300ms] rounded-md border border-white/15 bg-white/5   hover:bg-white/10 inline-flex items-center gap-2 text-xl font-medium text-white hover:underline"
      >
        <ArrowLeft className="h-4 w-4 " />
        Back to Products
      </Link>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Image Showcase */}
        <div className="liquid-glass overflow-hidden rounded-3xl  p-1 hover:-translate-y-3 duration-[400ms]">
          <div className="overflow-hidden rounded-2xl bg-slate-900">
            {product.images?.[0]?.url ? (
              <img
                src={product.images[0].url}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-500">
                No product image
              </div>
            )}
          </div>
        </div>

        {/* Product Details */}
        <div className="liquid-glass flex flex-col rounded-3xl p-6 sm:p-8 h-max ">
          <span className="text-md font-semibold uppercase tracking-widest text-[#aaff00]">
            {product.brand}
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-white">
            {product.name}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            {product.description}
          </p>

          {activeVariant && (
            <div className="mt-6 flex items-baseline gap-3">
              <span className="font-display text-3xl font-bold text-white">
                {formatCurrency(activeVariant.price)}
              </span>
              {activeVariant.comparePrice &&
                activeVariant.comparePrice > activeVariant.price && (
                  <span className="text-base text-slate-400 line-through">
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

          {product.variants && product.variants.length > 1 && (
            <div className="mt-6">
              <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-slate-300">
                Select Variant
              </label>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v, idx) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantIdx(idx)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-medium transition ${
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

          <div className="mt-6 flex items-center gap-3">
            <label className="text-xl text-slate-300">Qty</label>
            <input
              type="number"
              min={1}
              max={activeVariant?.stock || 10}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
              className="glass-input w-20 text-center"
            />
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!activeVariant || activeVariant.stock <= 0}
              className="w-full bg-[#04aa3ee0] hover:bg-[#00672df9] flex justify-center gap-5 duration-[400ms] hover:-translate-y-1.5 items-center rounded-md flex-1 py-3"
            >
              <ShoppingBag className="h-8 w-8" />
              Add to Cart
            </button>
            <button
              type="button"
              onClick={handleToggleWishlist}
              className="glass-btn-secondary py-3 duration-[300ms] hover:-translate-y-1.5 hover:bg-pink-500 "
            >
              <Heart
                className={`h-6 w-6 ${isWishlisted ? "fill-rose-400 text-rose-400" : ""}`}
              />
              {isWishlisted ? "Saved" : "Wishlist"}
            </button>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="liquid-glass rounded-3xl p-6 lg:col-span-2">
          <h2 className="font-display text-xl font-bold text-white">
            Customer Reviews ({product.reviews?.length || 0})
          </h2>

          <div className="mt-4 space-y-4">
            {product.reviews && product.reviews.length > 0 ? (
              product.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl border border-white/10 bg-white/5 p-4"
                >
                  <div className="flex items-center justify-between">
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
                        className="text-rose-300 hover:text-rose-200"
                        title="Delete review"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-slate-200">{rev.comment}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400">
                No reviews yet. Be the first to review this product.
              </p>
            )}
          </div>
        </div>

        <form
          onSubmit={handleCreateReview}
          className="liquid-glass h-fit rounded-3xl p-6 space-y-4"
        >
          <h3 className="font-display text-lg font-semibold text-white">
            Write a Review
          </h3>
          <div>
            <label className="mb-1 block text-xs text-slate-300">Rating</label>
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="glass-input bg-slate-900 p-4"
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option
                  key={r}
                  value={r}
                  className="bg-transparent  text-black text-xl "
                >
                  {r} Star{r > 1 ? "s" : ""}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-300">Comment</label>
            <textarea
              required
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience..."
              className="glass-input"
            />
          </div>
          <button
            type="submit"
            disabled={submittingReview}
            className="flex justify-center items-center gap-3 bg-[#04a04f] p-4 rounded-md w-full duration-[300ms] hover:-translate-y-2"
          >
            <Send className="h-4 w-4" />
            {submittingReview ? "Submitting..." : "Post Review"}
          </button>
        </form>
      </section>
    </div>
  );
}
