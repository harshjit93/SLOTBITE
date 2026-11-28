import React, { useState } from 'react';
import { Edit2, Check } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';

export function MenuManager() {
  const { menu, toggleItemAvailability, updateMenuItem } = useAppState();

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({});

  const startEdit = (item) => {
    setEditingId(item.id);
    setForm({
      price: item.price,
      prepTime: item.prepTime,
      stockLeft: item.stockLeft
    });
  };

  const saveEdit = (itemId) => {
    updateMenuItem(itemId, {
      price: Number(form.price),
      prepTime: Number(form.prepTime),
      stockLeft: Number(form.stockLeft),
      available: Number(form.stockLeft) > 0
    });
    setEditingId(null);
  };

  const handleRefill = (item, qty) => {
    const newStock = Math.max(0, item.stockLeft + qty);
    updateMenuItem(item.id, {
      stockLeft: newStock,
      available: newStock > 0
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-ink">
            Menu & inventory
          </h2>
          <p className="text-sm text-ink-muted mt-0.5">
            Toggle availability and refill stock during service
          </p>
        </div>
        <span className="text-xs text-ink-muted">
          {menu.length} items
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {menu.map((item) => {
          const isSoldOut = !item.available || item.stockLeft <= 0;
          const isEditing = editingId === item.id;

          return (
            <div
              key={item.id}
              className={`bg-surface rounded-card p-4 border border-border-subtle shadow-card flex flex-col justify-between transition-smooth ${
                isSoldOut ? 'opacity-60 bg-cream/50' : ''
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h3 className="font-bold text-base text-ink">
                      {item.name}
                    </h3>
                    <span className="text-xs text-ink-muted">
                      {item.category}
                    </span>
                  </div>

                  {/* Availability Toggle Switch */}
                  <div
                    onClick={() => toggleItemAvailability(item.id)}
                    className={`w-9 h-5 rounded-full p-0.5 transition-colors cursor-pointer relative shrink-0 ${
                      item.available && item.stockLeft > 0 ? 'bg-teal' : 'bg-border-strong/40'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-surface shadow-xs transition-transform transform ${
                        item.available && item.stockLeft > 0 ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </div>
                </div>

                {isEditing ? (
                  <div className="space-y-2 py-2 border-y border-border-subtle text-xs">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-ink-muted block mb-0.5">Price (₹)</label>
                        <input
                          type="number"
                          value={form.price}
                          onChange={(e) => setForm({ ...form, price: e.target.value })}
                          className="w-full px-2 py-1 rounded-chip border border-border-subtle bg-cream"
                        />
                      </div>
                      <div>
                        <label className="text-ink-muted block mb-0.5">Prep (min)</label>
                        <input
                          type="number"
                          value={form.prepTime}
                          onChange={(e) => setForm({ ...form, prepTime: e.target.value })}
                          className="w-full px-2 py-1 rounded-chip border border-border-subtle bg-cream"
                        />
                      </div>
                    </div>

                    <button
                      onClick={() => saveEdit(item.id)}
                      className="btn-teal-primary w-full mt-2 py-2 text-white font-bold rounded-[12px] text-xs shadow-xs"
                      style={{ backgroundColor: '#2F6F62', color: '#FFFFFF' }}
                    >
                      Save changes
                    </button>
                  </div>
                ) : (
                  <div className="py-2 border-y border-border-subtle flex items-center justify-between text-sm">
                    <span className="font-bold text-ink">
                      ₹{item.price} <span className="text-xs text-ink-muted font-normal">({item.prepTime} min)</span>
                    </span>
                    <button
                      onClick={() => startEdit(item)}
                      className="p-1 text-ink-muted hover:text-ink rounded-btn hover:bg-cream"
                    >
                      <Edit2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                )}
              </div>

              {/* Stock info and refill buttons */}
              <div className="mt-3 flex items-center justify-between text-xs pt-1">
                <span className="text-ink-muted font-medium">
                  {item.stockLeft} in stock
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleRefill(item, 10)}
                    className="px-2 py-1 bg-cream hover:bg-border-subtle text-ink font-semibold rounded-chip"
                  >
                    +10
                  </button>
                  <button
                    onClick={() => handleRefill(item, 25)}
                    className="px-2 py-1 bg-cream hover:bg-border-subtle text-ink font-semibold rounded-chip"
                  >
                    +25
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
