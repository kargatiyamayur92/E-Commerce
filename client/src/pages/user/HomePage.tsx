import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  SlidersHorizontal,
  ShieldCheck,
  Truck,
  FileText,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  fetchCategories,
  fetchProducts,
  setSelectedCategoryId,
} from "../../store/slices/productSlice";
import { openSidebarForm } from "../../store/slices/uiSlice";
import ProductCard from "../../components/common/ProductCard";

export default function HomePage() {
  const dispatch = useAppDispatch();
  const { items, categories, loading, selectedCategoryId } = useAppSelector(
    (state) => state.products,
  );

  useEffect(() => {
    if (!items.length) dispatch(fetchProducts());
    if (!categories.length) dispatch(fetchCategories());
  }, [dispatch, items.length, categories.length]);

  const featuredProducts = useMemo(() => {
    const filtered = selectedCategoryId
      ? items.filter(
          (p) =>
            p.categoryId === selectedCategoryId ||
            p.category?.id === selectedCategoryId,
        )
      : items;
    return filtered.slice(0, 8);
  }, [items, selectedCategoryId]);

  return (
    <div className="space-y-12">
      {/* Clean, Minimal Liquid Glass Hero (no unnecessary visual clutter) */}
      <section className="liquid-glass rounded-3xl p-8 sm:p-12">
        <div className="max-w-2xl">
          <h1 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
            E commerce
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
            Everything here earns its place—handpicked finds you won't see
            everywhere.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/products" className="glass-btn-primary">
              Explore Catalog
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => dispatch(openSidebarForm("filter"))}
              className="glass-btn-secondary"
            >
              <SlidersHorizontal className="h-4 w-4 text-cyan-300" />
              Open Filter Sidebar
            </button>
          </div>
        </div>
      </section>

      {/* Value Pillars */}
      <section className="grid gap-4 sm:grid-cols-3">
        {[
          {
            icon: Truck,
            title: "Fast Shipment Tracking",
            desc: "Automated tracking numbers & estimated delivery on every order.",
          },
          {
            icon: ShieldCheck,
            title: "Simulated Payment Flow",
            desc: "Test UPI, Card, Net Banking & COD safely without a live gateway.",
          },
          {
            icon: FileText,
            title: "Instant PDF Invoices",
            desc: "Download or preview GST-ready PDF receipts right from My Orders.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="liquid-glass rounded-2xl p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-3 font-display text-base font-semibold text-white">
                {item.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                {item.desc}
              </p>
            </div>
          );
        })}
      </section>

      {/* Category Filter Pills */}
      {categories.length > 0 && (
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-white">
              Browse Categories
            </h2>
            <Link
              to="/products"
              className="text-xs font-medium text-cyan-300 hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => dispatch(setSelectedCategoryId(null))}
              className={`rounded-xl px-4 py-2 text-xs font-medium transition ${
                selectedCategoryId === null
                  ? "border border-cyan-400/50 bg-cyan-500/20 text-cyan-100"
                  : "border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => dispatch(setSelectedCategoryId(cat.id))}
                className={`rounded-xl px-4 py-2 text-xs font-medium transition ${
                  selectedCategoryId === cat.id
                    ? "border border-cyan-400/50 bg-cyan-500/20 text-cyan-100"
                    : "border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
                }`}
              >
                {cat.name || cat.description}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section>
        <div className="mb-5 flex items-center justify-between">
          <div></div>
          <Link to="/products" className="glass-btn-secondary text-xs">
            View Store
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="liquid-glass h-80 animate-pulse rounded-2xl"
              />
            ))}
          </div>
        ) : featuredProducts.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="liquid-glass rounded-2xl p-10 text-center">
            <p className="text-sm text-slate-300">No products found yet</p>
          </div>
        )}
      </section>
    </div>
  );
}
