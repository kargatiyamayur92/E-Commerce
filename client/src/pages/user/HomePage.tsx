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
    <div className="space-y-10 sm:space-y-12">
      <section className="px-2 py-6 sm:p-12">
        <div className="max-w-2xl">
          <h1 className="mt-4 font-display text-4xl font-light leading-tight tracking-tight text-[#e2e1e1] sm:text-6xl lg:text-7xl">
            E commerce
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-white sm:text-base">
            Everything here earns its place—handpicked finds you won't see
            everywhere.
          </p>

          <div className="mt-7 flex flex-col gap-3 xs:flex-row sm:flex-row">
            <Link
              to="/products"
              className="explorecatalogbtn w-full justify-center px-4 py-3 text-sm sm:w-auto sm:px-8 sm:py-4 sm:text-base"
            >
              Explore Catalog
              <ArrowRight className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={() => dispatch(openSidebarForm("filter"))}
              className="explorecatalogbtn w-full justify-center px-4 py-3 text-sm sm:w-auto sm:px-8 sm:py-4 sm:text-base"
            >
              <SlidersHorizontal className="h-4 w-4 text-cyan-300" />
              Open Filter Sidebar
            </button>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
              className="card cursor-pointer rounded-2xl border-2 border-[#00000042] p-5 transition duration-300 hover:-translate-y-1 sm:hover:-translate-y-2"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-3 font-display text-base font-semibold text-white sm:text-lg">
                {item.title}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-white">
                {item.desc}
              </p>
            </div>
          );
        })}
      </section>

      {categories.length > 0 && (
        <section>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Browse Categories
            </h2>
            <Link
              to="/products"
              className="w-fit rounded-md border border-white/15 bg-white/5 px-4 py-2 text-sm text-slate-300 hover:bg-white/10 hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => dispatch(setSelectedCategoryId(null))}
              className={`rounded-xl px-4 py-2 text-sm font-medium transition duration-[300ms] hover:-translate-y-2 ${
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
                className={`rounded-xl px-4 py-2 text-sm font-medium transition duration-[300ms] hover:-translate-y-2 ${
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

      <section>
        <div className="mb-5 flex justify-end">
          <Link
            to="/products"
            className="glass-btn-secondary px-4 py-3 text-sm hover:-translate-y-1"
          >
            View Store
            <ArrowRight className="h-4 w-4" />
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
          <div className="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
