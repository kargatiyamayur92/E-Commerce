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
    <div className="space-y-12 ">
      {/* Clean, Minimal Liquid Glass Hero (no unnecessary visual clutter) */}
      <section className="p-8 sm:p-12">
        <div className="max-w-2xl">
          <h1 className="mt-4 font-display text-2xl  font-light leading-tight tracking-tight text-[#e2e1e1] sm:text-7xl">
            E commerce
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-white sm:text-base">
            Everything here earns its place—handpicked finds you won't see
            everywhere.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/products" className="explorecatalogbtn">
              Explore Catalog
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => dispatch(openSidebarForm("filter"))}
              className="explorecatalogbtn"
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
            <div
              key={item.title}
              className="card border-2 border-[#00000042] rounded-2xl p-5 duration-[300ms] hover:-translate-y-10 cursor-none"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-3 font-display text-lg text-base font-semibold text-white">
                {item.title}
              </h3>
              <p className="mt-1 text-[0.9rem] leading-relaxed text-white">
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
            <h2 className="font-display text-3xl font-bold text-white">
              Browse Categories
            </h2>
            <Link
              to="/products"
              className="text-xl px-4 py-2  hover:-translate-y-1.5 rounded-md hover:underline border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
            >
              View all
            </Link>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => dispatch(setSelectedCategoryId(null))}
              className={` hover:-translate-y-1.5  rounded-xl px-4 p-2 text-xl font-medium transition ${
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
                className={` hover:-translate-y-1.5  rounded-xl px-4 py-2 text-xl font-medium transition ${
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
          <Link
            to="/products"
            className="glass-btn-secondary text-xl p-4  hover:-translate-y-1.5"
          >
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
            <p className="text-lg text-slate-300">No products found yet</p>
          </div>
        )}
      </section>
    </div>
  );
}
