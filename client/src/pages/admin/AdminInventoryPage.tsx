
import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import { adminApi } from "../../api/admin.api";
import { productApi } from "../../api/product.api";
import type { Product } from "../../types";
import { extractErrorMessage, formatCurrency } from "../../utils/formatters";

export default function AdminInventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [stockDrafts, setStockDrafts] = useState<Record<number, string>>({});

  const loadInventory = () => {
    adminApi
      .getInventory()
      .then((res) => setProducts(res.data.data || []))
      .catch(() => setProducts([]));
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const handleUpdateStock = async (variantId: number) => {
    const newStock = Number(stockDrafts[variantId]);

    if (Number.isNaN(newStock) || newStock < 0) {
      toast.error("Enter a valid non-negative stock value");
      return;
    }

    try {
      await productApi.updateVariantStock(variantId, newStock);
      toast.success("Variant stock updated");
      loadInventory();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const variants = products.flatMap((p) =>
    (p.variants || []).map((v) => ({
      productId: p.id,
      productName: p.name,
      variant: v,
    }))
  );

  return (
    <div className="w-full min-w-0 space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Inventory Report
          </h1>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            Monitor product variants and update available stock.
          </p>
        </div>

        <button
          type="button"
          onClick={loadInventory}
          className="glass-btn-secondary inline-flex w-full items-center justify-center gap-2 text-xs sm:w-auto"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {/* Inventory Table */}
      <div className="liquid-glass min-w-0 overflow-hidden rounded-2xl p-3 sm:p-5 md:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-semibold text-white sm:text-lg">
            Stock Overview
          </h2>

          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
            {variants.length} Variants
          </span>
        </div>

        {variants.length > 0 ? (
          <div className="-mx-3 overflow-x-auto px-3 sm:mx-0 sm:px-0">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="border-b border-white/10 text-xs uppercase text-slate-400">
                <tr>
                  <th className="whitespace-nowrap pb-3 pr-4">Product</th>
                  <th className="whitespace-nowrap pb-3 pr-4">SKU</th>
                  <th className="whitespace-nowrap pb-3 pr-4">Price</th>
                  <th className="whitespace-nowrap pb-3 pr-4">
                    Current Stock
                  </th>
                  <th className="whitespace-nowrap pb-3 text-right">
                    Update Stock
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/10">
                {variants.map(({ productId, productName, variant }) => (
                  <tr key={variant.id} className="transition-colors hover:bg-white/5">
                    <td className="max-w-[220px] py-4 pr-4 font-medium text-white">
                      <span className="block truncate" title={productName}>
                        {productName}
                      </span>
                    </td>

                    <td className="whitespace-nowrap py-4 pr-4 font-mono text-xs text-slate-400">
                      {variant.sku}
                    </td>

                    <td className="whitespace-nowrap py-4 pr-4 font-medium text-cyan-300">
                      {formatCurrency(variant.price)}
                    </td>

                    <td className="whitespace-nowrap py-4 pr-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          variant.stock <= 5
                            ? "bg-rose-500/20 text-rose-300"
                            : "bg-emerald-500/20 text-emerald-300"
                        }`}
                      >
                        {variant.stock}
                      </span>
                    </td>

                    <td className="py-4 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <input
                          type="number"
                          min={0}
                          step={1}
                          placeholder={String(variant.stock)}
                          value={stockDrafts[variant.id] ?? ""}
                          onChange={(e) =>
                            setStockDrafts({
                              ...stockDrafts,
                              [variant.id]: e.target.value,
                            })
                          }
                          className="glass-input w-20 p-2 text-center text-sm"
                          aria-label={`New stock for ${productName}`}
                        />

                        <button
                          type="button"
                          onClick={() => handleUpdateStock(variant.id)}
                          className="glass-btn-secondary px-3 py-2 text-xs"
                        >
                          Save
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-white/10 py-10 text-center">
            <p className="text-sm text-slate-400">
              No inventory records found.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
