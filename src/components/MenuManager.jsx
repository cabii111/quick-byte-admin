import { useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  X,
  UtensilsCrossed,
  Clock,
} from 'lucide-react';
import { formatRupees } from '../lib/supabase';

const CATEGORIES = ['Breakfast', 'Lunch', 'Snacks'];

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  category: 'Breakfast',
  image_url: '',
  is_veg: true,
  is_available: true,
  prep_time_minutes: '10',
};

export default function MenuManager({
  menuItems,
  onToggleAvailability,
  onSaveDish,
  onDeleteDish,
  loading,
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const openAddModal = () => {
    setEditingItem(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      name: item.name || '',
      description: item.description || '',
      price: String(item.price ?? ''),
      category: item.category || 'Breakfast',
      image_url: item.image_url || '',
      is_veg: item.is_veg ?? true,
      is_available: item.is_available ?? true,
      prep_time_minutes: String(item.prep_time_minutes ?? 10),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveDish(
        {
          name: form.name.trim(),
          description: form.description.trim(),
          price: Number(form.price),
          category: form.category,
          image_url: form.image_url.trim() || null,
          is_veg: Boolean(form.is_veg),
          is_available: Boolean(form.is_available),
          prep_time_minutes: Number(form.prep_time_minutes) || 10,
        },
        editingItem?.id || null
      );
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (item) => {
    setTogglingId(item.id);
    try {
      await onToggleAvailability(item.id, !item.is_available);
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.name}" from the menu?`)) return;
    await onDeleteDish(item.id);
  };

  if (loading) {
    return (
      <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-2xl p-12 text-center text-[#9E9E9E]">
        Loading menu items...
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-xl font-bold text-white">Menu &amp; Stock Control</h2>
          <p className="text-sm text-[#9E9E9E]">
            Toggle availability to immediately update the Student app in real time.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="h-11 px-5 rounded-full bg-[#FF7A00] hover:bg-[#ff8c1a] text-[#111111] font-bold text-sm flex items-center gap-2 transition-colors shadow-[0_0_20px_rgba(255,122,0,0.25)]"
        >
          <Plus className="w-4 h-4" />
          Add New Dish
        </button>
      </div>

      <div className="space-y-8">
        {CATEGORIES.map((category) => {
          const items = menuItems.filter(
            (m) => (m.category || '').toLowerCase() === category.toLowerCase()
          );

          return (
            <section key={category}>
              <div className="flex items-center gap-2 mb-3">
                <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-[#FF7A00]">
                  {category}
                </h3>
                <span className="text-xs px-2 py-0.5 rounded-full bg-[#1A1A1A] border border-[#2A2A2A] text-[#9E9E9E]">
                  {items.length}
                </span>
              </div>

              {items.length === 0 ? (
                <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-2xl p-6 text-sm text-[#6E6E73]">
                  No dishes in {category}.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {items.map((item) => {
                    const available = Boolean(item.is_available);
                    const isToggling = togglingId === item.id;

                    return (
                      <div
                        key={item.id}
                        className={`bg-[#1A1A1A] border rounded-2xl p-4 flex flex-col justify-between transition-all ${
                          available
                            ? 'border-[#2A2A2A]'
                            : 'border-rose-500/35 opacity-75'
                        }`}
                      >
                        <div className="flex gap-3.5">
                          <div className="w-20 h-20 rounded-xl bg-[#222222] border border-[#2A2A2A] overflow-hidden shrink-0 flex items-center justify-center">
                            {item.image_url ? (
                              <img
                                src={item.image_url}
                                alt={item.name}
                                className={`w-full h-full object-cover ${
                                  available ? '' : 'grayscale'
                                }`}
                              />
                            ) : (
                              <UtensilsCrossed className="w-7 h-7 text-[#FF7A00]/60" />
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="text-base font-bold text-white truncate">
                                {item.name}
                              </h4>
                              <span
                                className={`shrink-0 w-3.5 h-3.5 rounded-sm border flex items-center justify-center mt-1 ${
                                  item.is_veg
                                    ? 'border-emerald-500'
                                    : 'border-rose-500'
                                }`}
                                title={item.is_veg ? 'Veg' : 'Non-Veg'}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    item.is_veg ? 'bg-emerald-500' : 'bg-rose-500'
                                  }`}
                                />
                              </span>
                            </div>

                            <p className="text-xs text-[#9E9E9E] line-clamp-2 mt-1">
                              {item.description || 'Freshly prepared canteen dish.'}
                            </p>

                            <div className="flex items-center justify-between mt-2.5">
                              <span className="text-lg font-extrabold text-white">
                                {formatRupees(item.price)}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[11px] text-[#6E6E73]">
                                <Clock className="w-3 h-3" />
                                {item.prep_time_minutes || 10}m
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Stock Toggle & Edit/Delete */}
                        <div className="mt-4 pt-3 border-t border-[#262626] flex items-center justify-between gap-2">
                          <button
                            type="button"
                            disabled={isToggling}
                            onClick={() => handleToggle(item)}
                            className="flex items-center gap-2.5 group disabled:opacity-50"
                          >
                            <span
                              className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                                available ? 'bg-emerald-500' : 'bg-[#2A2A2A]'
                              }`}
                            >
                              <span
                                className={`w-5 h-5 rounded-full bg-white shadow transform transition-transform ${
                                  available ? 'translate-x-5' : 'translate-x-0'
                                }`}
                              />
                            </span>
                            <span
                              className={`text-xs font-bold ${
                                available ? 'text-emerald-400' : 'text-rose-400'
                              }`}
                            >
                              {available ? 'Available' : 'Sold Out'}
                            </span>
                          </button>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(item)}
                              className="p-2 rounded-lg bg-[#222222] hover:bg-[#2C2C2C] text-[#9E9E9E] hover:text-white border border-[#2A2A2A] transition-colors"
                              title="Edit Dish"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(item)}
                              className="p-2 rounded-lg bg-[#222222] hover:bg-rose-500/20 text-[#9E9E9E] hover:text-rose-400 border border-[#2A2A2A] hover:border-rose-500/40 transition-colors"
                              title="Delete Dish"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Add / Edit Dish Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#1A1A1A] border border-[#2A2A2A] rounded-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-white">
                {editingItem ? 'Edit Dish' : 'Add New Dish'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#9E9E9E] hover:text-white hover:bg-[#252525]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#9E9E9E] mb-1.5">
                  Dish Name
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Masala Dosa"
                  className="w-full h-11 bg-[#141414] border border-[#2A2A2A] focus:border-[#FF7A00] rounded-xl px-3.5 text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#9E9E9E] mb-1.5">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Short description of the dish"
                  className="w-full bg-[#141414] border border-[#2A2A2A] focus:border-[#FF7A00] rounded-xl p-3.5 text-sm text-white outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#9E9E9E] mb-1.5">
                    Price (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: e.target.value })
                    }
                    placeholder="45.00"
                    className="w-full h-11 bg-[#141414] border border-[#2A2A2A] focus:border-[#FF7A00] rounded-xl px-3.5 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#9E9E9E] mb-1.5">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    className="w-full h-11 bg-[#141414] border border-[#2A2A2A] focus:border-[#FF7A00] rounded-xl px-3.5 text-sm text-white outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#9E9E9E] mb-1.5">
                    Prep Time (min)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={form.prep_time_minutes}
                    onChange={(e) =>
                      setForm({ ...form, prep_time_minutes: e.target.value })
                    }
                    className="w-full h-11 bg-[#141414] border border-[#2A2A2A] focus:border-[#FF7A00] rounded-xl px-3.5 text-sm text-white outline-none"
                  />
                </div>
                <div className="flex items-end pb-1">
                  <label className="flex items-center gap-2.5 cursor-pointer select-none text-sm text-white">
                    <input
                      type="checkbox"
                      checked={form.is_veg}
                      onChange={(e) =>
                        setForm({ ...form, is_veg: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#FF7A00]"
                    />
                    Vegetarian Dish
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#9E9E9E] mb-1.5">
                  Image URL (optional)
                </label>
                <input
                  type="url"
                  value={form.image_url}
                  onChange={(e) =>
                    setForm({ ...form, image_url: e.target.value })
                  }
                  placeholder="https://..."
                  className="w-full h-11 bg-[#141414] border border-[#2A2A2A] focus:border-[#FF7A00] rounded-xl px-3.5 text-sm text-white outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-11 px-5 rounded-full bg-[#222222] text-[#9E9E9E] hover:text-white text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-11 px-6 rounded-full bg-[#FF7A00] hover:bg-[#ff8c1a] text-[#111111] font-bold text-sm disabled:opacity-50"
                >
                  {saving
                    ? 'Saving...'
                    : editingItem
                    ? 'Save Changes'
                    : 'Add Dish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
