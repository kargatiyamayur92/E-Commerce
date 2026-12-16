
import { useEffect, useState } from "react";
import { Plus, Trash2, Pencil, X } from "lucide-react";
import toast from "react-hot-toast";
import { categoryApi } from "../../api/category.api";
import type { Category } from "../../types";
import { extractErrorMessage } from "../../utils/formatters";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const loadCategories = () => {
    categoryApi
      .getAll()
      .then((res) => setCategories(res.data.data || []))
      .catch(() => setCategories([]));
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      if (editingId !== null) {
        await categoryApi.update(editingId, { name, description });
        toast.success("Category updated");
        setEditingId(null);
      } else {
        await categoryApi.create({ name, description });
        toast.success("Category created");
      }

      setName("");
      setDescription("");
      loadCategories();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (cat: Category) => {
    setEditingId(cat.id);
    setName(cat.name || "");
    setDescription(cat.description || "");
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setName("");
    setDescription("");
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this category?")) return;

    try {
      await categoryApi.remove(id);
      toast.success("Category deleted");

      if (editingId === id) {
        handleCancelEdit();
      }

      loadCategories();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="w-full min-w-0 space-y-5 sm:space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          Manage Categories
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Create, update and manage product categories.
        </p>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-3 lg:gap-6">
        {/* Category Form */}
        <form
          onSubmit={handleCreate}
          className="liquid-glass h-fit min-w-0 space-y-4 rounded-2xl p-4 sm:p-6"
        >
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-white">
            {editingId !== null ? (
              <Pencil className="h-4 w-4 shrink-0 text-cyan-300" />
            ) : (
              <Plus className="h-4 w-4 shrink-0 text-cyan-300" />
            )}
            {editingId !== null ? "Edit Category" : "New Category"}
          </h2>

          <input
            required
            placeholder="Category Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="glass-input w-full min-w-0"
          />

          <textarea
            required
            rows={4}
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="glass-input w-full min-w-0 resize-y"
          />

          <button
            type="submit"
            disabled={saving}
            className="glass-btn-secondary w-full hover:bg-[green] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving
              ? "Saving..."
              : editingId !== null
                ? "Update Category"
                : "Create Category"}
          </button>

          {editingId !== null && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="glass-btn-danger flex w-full items-center justify-center gap-2"
            >
              <X className="h-4 w-4" />
              Cancel Edit
            </button>
          )}
        </form>

        {/* Category List */}
        <div className="liquid-glass min-w-0 rounded-2xl p-4 sm:p-6 lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-white">
              All Categories
            </h2>

            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
              {categories.length} Total
            </span>
          </div>

          <div className="space-y-3">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex min-w-0 flex-col gap-3 rounded-xl border border-white/10 bg-white/5 p-3 transition-colors hover:bg-white/10 sm:flex-row sm:items-center sm:justify-between sm:p-4"
              >
                <div className="min-w-0 flex-1">
                  <p className="break-words font-semibold text-white">
                    {cat.name || `Category #${cat.id}`}
                  </p>

                  <p className="mt-1 break-words text-xs leading-relaxed text-slate-400">
                    {cat.description || "No description available"}
                  </p>
                </div>

                <div className="flex shrink-0 items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(cat)}
                    className="glass-btn-secondary flex h-9 w-9 items-center justify-center"
                    title="Edit Category"
                    aria-label="Edit Category"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(cat.id)}
                    className="glass-btn-danger flex h-9 w-9 items-center justify-center"
                    title="Delete Category"
                    aria-label="Delete Category"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}

            {categories.length === 0 && (
              <div className="rounded-xl border border-dashed border-white/10 py-10 text-center">
                <p className="text-sm text-slate-400">
                  No categories found.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
