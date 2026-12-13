import { useEffect, useState } from 'react';
import { Plus, Trash2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { productApi } from '../../api/product.api';
import { categoryApi } from '../../api/category.api';
import type { Category, Product } from '../../types';
import { extractErrorMessage, formatCurrency } from '../../utils/formatters';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: '',
    brand: '',
    description: '',
    categoryId: '',
    sku: '',
    price: '',
    comparePrice: '',
    stock: '',
    attributes: 'Standard',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);

  const loadData = () => {
    productApi
      .getAll()
      .then((res) => setProducts(res.data.data || []))
      .catch(() => setProducts([]));
    categoryApi
      .getAll()
      .then((res) => setCategories(res.data.data || []))
      .catch(() => setCategories([]));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile) {
      toast.error('Please select a product image');
      return;
    }

    const fd = new FormData();
    fd.append('productimage', imageFile); // Exact multer field name in product.routes.ts
    fd.append('name', form.name);
    fd.append('brand', form.brand);
    fd.append('description', form.description);
    fd.append('categoryId', form.categoryId);
    fd.append('sku', form.sku);
    fd.append('price', form.price);
    fd.append('comparePrice', form.comparePrice || form.price);
    fd.append('stock', form.stock);
    fd.append('attributes', form.attributes);

    setSubmitting(true);
    try {
      await productApi.create(fd);
      toast.success('Product created successfully');
      setForm({
        name: '',
        brand: '',
        description: '',
        categoryId: '',
        sku: '',
        price: '',
        comparePrice: '',
        stock: '',
        attributes: 'Standard',
      });
      setImageFile(null);
      loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not create product'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await productApi.remove(id);
      toast.success('Product deleted');
      loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
        Manage Products
      </h1>

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Create Product Form */}
        <form
          onSubmit={handleCreate}
          className="liquid-glass h-fit rounded-2xl p-6 space-y-4"
        >
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-white">
            <Plus className="h-4 w-4 text-cyan-300" />
            Add New Product
          </h2>

          <input
            required
            placeholder="Product Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="glass-input"
          />
          <input
            required
            placeholder="Brand"
            value={form.brand}
            onChange={(e) => setForm({ ...form, brand: e.target.value })}
            className="glass-input"
          />
          <select
            required
            value={form.categoryId}
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            className="glass-input bg-slate-900"
          >
            <option value="">Select Category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id} className="bg-white  text-black">
                {c.name || c.description}
              </option>
            ))}
          </select>
          <textarea
            required
            rows={2}
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="glass-input"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              required
              placeholder="SKU (e.g. SKU-01)"
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              className="glass-input"
            />
            <input
              required
              type="number"
              placeholder="Stock"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              className="glass-input"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              required
              type="number"
              placeholder="Price (₹)"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="glass-input"
            />
            <input
              required
              type="number"
              placeholder="Compare Price (₹)"
              value={form.comparePrice}
              onChange={(e) => setForm({ ...form, comparePrice: e.target.value })}
              className="glass-input"
            />
          </div>

          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-cyan-400/40 bg-cyan-500/10 p-3 text-xs text-cyan-200 hover:bg-cyan-500/15">
            <Upload className="h-4 w-4" />
            {imageFile ? imageFile.name : 'Upload Product Image (productimage)'}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="hidden"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="glass-btn-secondary hover:bg-[green] w-full"
          >
            {submitting ? 'Creating...' : 'Create Product'}
          </button>
        </form>

        {/* Product List */}
        <div className="liquid-glass rounded-2xl p-6 xl:col-span-2">
          <h2 className="mb-4 font-display text-lg font-semibold text-white">
            Catalog ({products.length})
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 text-xs uppercase text-slate-400">
                <tr>
                  <th className="pb-3">Product</th>
                  <th className="pb-3">Brand</th>
                  <th className="pb-3">Price</th>
                  <th className="pb-3">Stock</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 font-medium text-white">{p.name}</td>
                    <td className="py-3 text-slate-400">{p.brand}</td>
                    <td className="py-3 text-cyan-300">
                      {p.variants?.[0] ? formatCurrency(p.variants[0].price) : '—'}
                    </td>
                    <td className="py-3 text-slate-300">
                      {p.variants?.[0]?.stock ?? 0}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id)}
                        className="glass-btn-danger px-2.5 py-1.5 text-xs"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
                {products.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-xs text-slate-400">
                      No products available.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
