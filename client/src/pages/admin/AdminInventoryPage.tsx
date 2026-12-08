import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/admin.api';
import { productApi } from '../../api/product.api';
import type { Product } from '../../types';
import { extractErrorMessage, formatCurrency } from '../../utils/formatters';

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
      toast.error('Enter a valid non-negative stock value');
      return;
    }
    try {
      await productApi.updateVariantStock(variantId, newStock);
      toast.success('Variant stock updated');
      loadInventory();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          Inventory Report
        </h1>
        <button
          type="button"
          onClick={loadInventory}
          className="glass-btn-secondary text-xs"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      <div className="liquid-glass rounded-2xl p-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/10 text-xs uppercase text-slate-400">
            <tr>
              <th className="pb-3">Product</th>
              <th className="pb-3">SKU</th>
              <th className="pb-3">Price</th>
              <th className="pb-3">Current Stock</th>
              <th className="pb-3 text-right">Update Stock</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {products.flatMap((p) =>
              (p.variants || []).map((v) => (
                <tr key={v.id}>
                  <td className="py-3 font-medium text-white">{p.name}</td>
                  <td className="py-3 font-mono text-xs text-slate-400">{v.sku}</td>
                  <td className="py-3 text-cyan-300">{formatCurrency(v.price)}</td>
                  <td className="py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        v.stock <= 5
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      {v.stock}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        placeholder={String(v.stock)}
                        value={stockDrafts[v.id] ?? ''}
                        onChange={(e) =>
                          setStockDrafts({ ...stockDrafts, [v.id]: e.target.value })
                        }
                        className="glass-input w-20 py-1 text-center text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleUpdateStock(v.id)}
                        className="glass-btn-primary px-3 py-1.5 text-xs"
                      >
                        Save
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
            {products.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-xs text-slate-400">
                  No inventory records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
