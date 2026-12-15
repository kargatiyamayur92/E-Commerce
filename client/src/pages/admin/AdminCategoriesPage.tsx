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
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
        Manage Categories
      </h1>

      <div className="grid gap-6 lg:grid-cols-3">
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
            {editingId !== null ? "Edit Category" : "New Category"}
          </h2>

          <input
            required
            placeholder="Category Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="glass-input"
          />

          <textarea
            required
            rows={3}
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="glass-input"
          />

          <button
            type="submit"
            disabled={saving}
            className="glass-btn-secondary hover:bg-[green] w-full"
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
              className="glass-btn-danger w-full flex items-center justify-center gap-2"
            >
              <X className="h-4 w-4" />
              Cancel Edit
            </button>
          )}
        </form>

        <div className="liquid-glass rounded-2xl p-6 lg:col-span-2">
          <h2 className="mb-4 font-display text-lg font-semibold text-white">
            All Categories ({categories.length})
          </h2>

          <div className="space-y-3">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-4"
              >
                <div>
                  <p className="font-semibold text-white">
                    {cat.name || `Category #${cat.id}`}
                  </p>
                  <p className="text-xs text-slate-400">{cat.description}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(cat)}
                    className="glass-btn-secondary px-2.5 py-1.5 text-xs"
                    title="Edit Category"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(cat.id)}
                    className="glass-btn-danger px-2.5 py-1.5 text-xs"
                    title="Delete Category"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}

            {categories.length === 0 && (
              <p className="text-xs text-slate-400">No categories found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
