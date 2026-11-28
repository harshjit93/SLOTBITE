import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { MenuItemCard } from './MenuItemCard';
import { ReorderCard } from './ReorderCard';

export function MenuCatalog() {
  const { menu } = useAppState();

  const [activeTab, setActiveTab] = useState('All');
  const [under2MinOnly, setUnder2MinOnly] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const searchInputRef = useRef(null);

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  const categories = [
    { label: 'All', value: 'All', idleBg: '#FFFFFF', idleBorder: 'rgba(36,48,58,0.12)', idleText: '#1F2A33' },
    { label: 'Snacks', value: 'Quick Bites', idleBg: '#FBE0CF', idleBorder: '#F5C7A8', idleText: '#8A4B1F' },
    { label: 'Drinks', value: 'Beverages', idleBg: '#DCE9F5', idleBorder: '#BFD6EC', idleText: '#1D4361' },
    { label: 'Sandwiches', value: 'Sandwiches', idleBg: '#E8E2F3', idleBorder: '#D4C9E8', idleText: '#473266' },
    { label: 'Rolls', value: 'Rolls', idleBg: '#F8EDC8', idleBorder: '#EEDCA3', idleText: '#614B15' }
  ];

  const filteredItems = useMemo(() => {
    return menu
      .filter((item) => {
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = item.name.toLowerCase().includes(q);
          const matchDesc = (item.description || '').toLowerCase().includes(q);
          if (!matchName && !matchDesc) return false;
        }

        if (activeTab !== 'All') {
          if (item.category !== activeTab) return false;
        }

        if (under2MinOnly && item.prepTime > 2) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (a.isFastMoving && !b.isFastMoving) return -1;
        if (!a.isFastMoving && b.isFastMoving) return 1;
        if (a.available && !b.available) return -1;
        if (!a.available && b.available) return 1;
        return 0;
      });
  }, [menu, searchQuery, activeTab, under2MinOnly]);

  return (
    <section className="space-y-6">
      {/* Reorder Card (Peach tint, only shown if user has a past order) */}
      <ReorderCard />

      {/* Category Tabs & Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[rgba(36,48,58,0.08)] pb-3">
        {/* Left: Category pill chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {categories.map((cat) => {
            const isActive = activeTab === cat.value;
            return (
              <button
                key={cat.label}
                onClick={() => setActiveTab(cat.value)}
                className={`h-9 px-4 rounded-full text-[13px] font-bold transition-all whitespace-nowrap flex items-center justify-center ${
                  isActive
                    ? 'btn-teal-primary shadow-xs ring-2 ring-[#2F6F62]/20'
                    : 'border shadow-2xs'
                }`}
                style={
                  isActive
                    ? { backgroundColor: '#2F6F62', color: '#FFFFFF', borderColor: '#2F6F62' }
                    : { backgroundColor: cat.idleBg, borderColor: cat.idleBorder, color: cat.idleText }
                }
              >
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right: "Under 2 min" Quick Toggle Switch + Expanding Search */}
        <div className="flex items-center gap-4 self-end sm:self-auto shrink-0">
          {/* iOS-style toggle switch (B4) */}
          <label className="flex items-center gap-2 cursor-pointer select-none text-[13px] font-semibold text-[#1F2A33]">
            <span>Ready in under 2 min</span>
            <div
              onClick={() => setUnder2MinOnly(!under2MinOnly)}
              className="w-10 h-5 rounded-full p-0.5 transition-colors relative"
              style={{
                backgroundColor: under2MinOnly ? '#2F6F62' : 'rgba(36,48,58,0.18)'
              }}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white shadow-xs transition-transform transform ${
                  under2MinOnly ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </div>
          </label>

          {/* Expanding search */}
          <div className="relative flex items-center">
            {searchOpen ? (
              <div
                className="flex items-center bg-white border border-[#2F6F62] rounded-[12px] px-3 py-1.5 text-[13px] shadow-sm animate-in fade-in"
              >
                <Search className="w-3.5 h-3.5 text-[#2F6F62] mr-1.5" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search canteen food..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-36 sm:w-48 bg-transparent text-[#1F2A33] placeholder-[#55616D] focus:outline-none"
                />
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSearchOpen(false);
                  }}
                  className="text-[#55616D] hover:text-[#1F2A33] ml-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setSearchOpen(true)}
                className="w-9 h-9 rounded-full bg-white border border-[rgba(36,48,58,0.12)] flex items-center justify-center text-[#1F2A33] hover:border-[#2F6F62] shadow-2xs transition-colors"
                aria-label="Search menu items"
              >
                <Search className="w-4 h-4 text-[#1F2A33]" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Menu Cards Grid: 2 cols on mobile, 3 on tablet, 4 on desktop */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
        {filteredItems.map((item) => (
          <MenuItemCard key={item.id} item={item} />
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center py-16 bg-white rounded-[20px] border border-[rgba(36,48,58,0.08)]">
          <p className="text-[16px] font-bold text-[#1F2A33]">No items match your filter</p>
          <p className="text-[14px] text-[#55616D] mt-1">Try switching categories or clearing search</p>
          <button
            onClick={() => {
              setActiveTab('All');
              setUnder2MinOnly(false);
              setSearchQuery('');
            }}
            className="mt-4 px-4 py-2 rounded-[12px] btn-teal-primary text-[13px] font-bold text-white shadow-xs"
            style={{ backgroundColor: '#2F6F62', color: '#FFFFFF' }}
          >
            Show all items
          </button>
        </div>
      )}
    </section>
  );
}
