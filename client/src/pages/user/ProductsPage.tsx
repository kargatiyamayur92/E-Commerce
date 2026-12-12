import { useEffect, useMemo } from "react";
import { Search, RotateCcw, SlidersHorizontal } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  fetchCategories,
  fetchProducts,
  resetFilters,
  setSearchQuery,
  setSelectedCategoryId,
  setSortBy,
} from "../../store/slices/productSlice";
import { openSidebarForm } from "../../store/slices/uiSlice";
import ProductCard from "../../components/common/ProductCard";

export default function ProductsPage() {
  const dispatch = useAppDispatch();
  const {
    items,
    categories,
    loading,
    searchQuery,
    selectedCategoryId,
    sortBy,
  } = useAppSelector((state) => state.products);

  useEffect(() => {
    dispatch(fetchProducts());
    dispatch(fetchCategories());
  }, [dispatch]);

  const filteredProducts = useMemo(() => {
    let list = [...items];

    if (selectedCategoryId !== null) {
      list = list.filter(
        (p) =>
          p.categoryId === selectedCategoryId ||
          p.category?.id === selectedCategoryId,
      );
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q),
      );
    }

    if (sortBy === "price-asc") {
      list.sort(
        (a, b) => (a.variants?.[0]?.price ?? 0) - (b.variants?.[0]?.price ?? 0),
      );
    } else if (sortBy === "price-desc") {
      list.sort(
        (a, b) => (b.variants?.[0]?.price ?? 0) - (a.variants?.[0]?.price ?? 0),
      );
    } else if (sortBy === "name") {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }

    return list;
  }, [items, selectedCategoryId, searchQuery, sortBy]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold text-white">
            All Products
          </h1>
          <p className="text-md text-white">
            Showing {filteredProducts.length} products
          </p>
        </div>

        <button
          type="button"
          onClick={() => dispatch(openSidebarForm("filter"))}
          className="glass-btn-secondary lg:hidden"
        >
          <SlidersHorizontal className="h-4 w-4 text-cyan-300" />
          Filters
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-4 ">
        {/* Attractive Persistent Sidebar Form (Desktop) */}
        <aside className="liquid-glass hidden h-fit w-fit rounded-2xl p-5 -ml-20  lg:sticky lg:top-24 lg:block">
          <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
            <h2 className="font-display text-base font-semibold text-white">
              Filter Products
            </h2>
            <button
              type="button"
              onClick={() => dispatch(resetFilters())}
              className="inline-flex items-center text-md gap-1  text-cyan-300 hover:underline"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          </div>

          <div className="space-y-5">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Search
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  value={searchQuery}
                  onChange={(e) => dispatch(setSearchQuery(e.target.value))}
                  placeholder="Search catalog..."
                  className="glass-input pl-9"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-lg font-medium text-slate-300">
                Categories
              </label>
              <div className=" flex-col space-y-2 ">
                <button
                  type="button"
                  onClick={() => dispatch(setSelectedCategoryId(null))}
                  className={`w-full rounded-xl px-3 py-2 text-left text-md font-medium transition ${
                    selectedCategoryId === null
                      ? "border border-cyan-400/50 bg-cyan-500/20 text-cyan-100"
                      : "text-slate-300 hover:bg-white/10"
                  }`}
                >
                  All Categories
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => dispatch(setSelectedCategoryId(cat.id))}
                    className={`w-full rounded-xl px-3 py-2 text-left text-md font-medium transition  ${
                      selectedCategoryId === cat.id
                        ? "border border-cyan-400/50 bg-cyan-500/20 text-cyan-100"
                        : "text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    {cat.name || cat.description}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-lg font-medium text-slate-300">
                Sort Order
              </label>
              <select
                value={sortBy}
                onChange={(e) =>
                  dispatch(
                    setSortBy(
                      e.target.value as
                        | "featured"
                        | "price-asc"
                        | "price-desc"
                        | "name",
                    ),
                  )
                }
                className="glass-input bg-slate-900 p-4 text-md"
              >
                <option value="featured" className="bg-transparent text-white">
                  Featured
                </option>
                <option value="price-asc" className="bg-transparent text-white">
                  Price: Low to High
                </option>
                <option
                  value="price-desc"
                  className="bg-transparent text-white"
                >
                  Price: High to Low
                </option>
                <option value="name" className="bg-transparent text-white">
                  Name: A–Z
                </option>
              </select>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="liquid-glass h-80 animate-pulse rounded-2xl"
                />
              ))}
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="liquid-glass rounded-2xl p-12 text-center">
              <p className="text-sm text-slate-300">
                No products match your current filters.
              </p>
              <button
                type="button"
                onClick={() => dispatch(resetFilters())}
                className="glass-btn-secondary mt-4"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
