import { useEffect, useRef, useState } from "react";
import { Plus, Trash2, Upload, Pencil, X } from "lucide-react";
import toast from "react-hot-toast";
import { productApi } from "../../api/product.api";
import { categoryApi } from "../../api/category.api";
import type { Category, Product } from "../../types";
import { extractErrorMessage, formatCurrency } from "../../utils/formatters";

type ProductStatus = "DRAFT" | "ACTIVE" | "INACTIVE" | "OUT_OF_STOCK";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState<number | null>(null);

  const isEditing = editingId !== null;

  const [form, setForm] = useState({
    name: "",
    brand: "",
    description: "",
    categoryId: "",
    sku: "",
    price: "",
    comparePrice: "",
    stock: "",
    attributes: "Standard",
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

  const resetForm = () => {
    setForm({
      name: "",
      brand: "",
      description: "",
      categoryId: "",
      sku: "",
      price: "",
      comparePrice: "",
      stock: "",
      attributes: "Standard",
    });

    setImageFile(null);
    setEditingId(null);
  };

  const handleEdit = (p: Product) => {
    const variant = p.variants?.[0];

    setEditingId(p.id);

    setForm({
      name: p.name || "",
      brand: p.brand || "",
      description: p.description || "",
      categoryId: String(p.categoryId ?? ""),
      sku: variant?.sku || "",
      price: String(variant?.price ?? ""),
      comparePrice: String(variant?.comparePrice ?? ""),
      stock: String(variant?.stock ?? ""),
      attributes: "Standard",
    });

    setImageFile(null);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (editingId === null && !imageFile) {
      toast.error("Please select a product image");
      return;
    }

    const fd = new FormData();

    if (imageFile) {
      fd.append("productimage", imageFile);
    }

    fd.append("name", form.name);
    fd.append("brand", form.brand);
    fd.append("description", form.description);

    if (editingId === null) {
      fd.append("categoryId", form.categoryId);
      fd.append("sku", form.sku);
      fd.append("stock", form.stock);
      fd.append("attributes", form.attributes);
    }

    fd.append("price", form.price);
    fd.append("comparePrice", form.comparePrice || form.price);

    setSubmitting(true);

    try {
      if (editingId !== null) {
        await productApi.update(editingId, fd);
        toast.success("Product updated successfully");
      } else {
        await productApi.create(fd);
        toast.success("Product created successfully");
      }

      resetForm();
      loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Could not save product"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusUpdate = async (id: number, status: ProductStatus) => {
    setUpdatingStatus(id);
    console.log(status);
    try {
      await productApi.updateStatus(id, { status });

      toast.success("Product status updated");
      loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Could not update status"));
    } finally {
      setUpdatingStatus(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this product?")) return;

    try {
      await productApi.remove(id);
      toast.success("Product deleted");

      if (editingId === id) {
        resetForm();
      }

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
        {/* Create / Update Product Form */}
        <form
          onSubmit={handleCreate}
          className="liquid-glass h-fit rounded-2xl p-6 space-y-4"
        >
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-white">
            {editingId !== null ? (
              <Pencil className="h-4 w-4 text-cyan-300" />
            ) : (
              <Plus className="h-4 w-4 text-cyan-300" />
            )}
            {editingId !== null ? "Edit Product" : "Add New Product"}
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
            disabled={editingId !== null}
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            className="glass-input bg-slate-900"
          >
            <option value="">Select Category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id} className="bg-white text-black">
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
              disabled={editingId !== null}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              className="glass-input"
            />

            <input
              required
              type="number"
              placeholder="Stock"
              value={form.stock}
              disabled={editingId !== null}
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
              onChange={(e) =>
                setForm({ ...form, comparePrice: e.target.value })
              }
              className="glass-input"
            />
          </div>

          <label
            className={`flex items-center justify-center gap-2 rounded-xl border border-dashed p-3 text-xs ${
              isEditing
                ? "cursor-not-allowed border-gray-500/40 bg-gray-500/10 text-gray-400"
                : "cursor-pointer border-cyan-400/40 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/15"
            }`}
          >
            <Upload className="h-4 w-4" />
            {imageFile
              ? imageFile.name
              : isEditing
                ? "Image editing disabled"
                : "Upload Product Image (productimage)"}

            <input
              type="file"
              accept="image/*"
              disabled={isEditing}
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="hidden"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="glass-btn-secondary hover:bg-[green] w-full"
          >
            {submitting
              ? "Saving..."
              : editingId !== null
                ? "Update Product"
                : "Create Product"}
          </button>

          {editingId !== null && (
            <button
              type="button"
              onClick={resetForm}
              className="glass-btn-danger w-full flex items-center justify-center gap-2"
            >
              <X className="h-4 w-4" />
              Cancel Edit
            </button>
          )}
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
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/10">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 font-medium text-white">{p.name}</td>

                    <td className="py-3 text-slate-400">{p.brand}</td>

                    <td className="py-3 text-cyan-300">
                      {p.variants?.[0]
                        ? formatCurrency(p.variants[0].price)
                        : "—"}
                    </td>

                    <td className="py-3 text-slate-300">
                      {p.variants?.[0]?.stock ?? 0}
                    </td>

                    <td className="py-3">
                      <select
                        value={p.status}
                        disabled={updatingStatus === p.id}
                        onChange={(e) =>
                          handleStatusUpdate(
                            p.id,
                            e.target.value as ProductStatus,
                          )
                        }
                        className="glass-input bg-slate-900 min-w-32 text-xs"
                      >
                        <option value="DRAFT" className="bg-white text-black">
                          DRAFT
                        </option>
                        <option value="ACTIVE" className="bg-white text-black">
                          ACTIVE
                        </option>
                        <option
                          value="INACTIVE"
                          className="bg-white text-black"
                        >
                          INACTIVE
                        </option>
                        <option
                          value="OUT_OF_STOCK"
                          className="bg-white text-black"
                        >
                          OUT OF STOCK
                        </option>
                      </select>
                    </td>

                    <td className="py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(p)}
                          className="glass-btn-secondary px-2.5 py-1.5 text-xs"
                          title="Edit Product"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(p.id)}
                          className="glass-btn-danger px-2.5 py-1.5 text-xs"
                          title="Delete Product"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {products.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-8 text-center text-xs text-slate-400"
                    >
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
