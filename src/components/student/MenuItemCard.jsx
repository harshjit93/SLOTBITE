import React from 'react';
import {
  Plus,
  Minus,
  Clock,
  Coffee,
  Sandwich,
  CupSoda,
  Utensils,
  Triangle,
  CircleDot,
  Croissant,
  Soup,
  IceCream,
  Salad,
  Scroll,
  Citrus,
  Layers,
  Heart
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { playTap } from '../../utils/sound';

export function MenuItemCard({ item }) {
  const { cart, addToCart, favorites, toggleFavorite } = useAppState();

  const cartItem = cart.find(ci => ci.item.id === item.id);
  const quantity = cartItem ? cartItem.quantity : 0;
  const isInCart = quantity > 0;
  const isFavorite = favorites.includes(item.id);
  const isSoldOut = !item.available || item.stockLeft <= 0;
  const isLowStock = !isSoldOut && item.stockLeft <= 5;

  const handleAdd = (e) => {
    e.stopPropagation();
    if (isSoldOut) return;
    playTap();
    addToCart(item, 1);
  };

  const handleRemove = (e) => {
    e.stopPropagation();
    playTap();
    addToCart(item, -1);
  };

  const handleToggleFavorite = (e) => {
    e.stopPropagation();
    playTap();
    toggleFavorite(item.id);
  };

  // Give each item type its own distinct Lucide icon (B2)
  const getItemVisual = () => {
    const name = item.name.toLowerCase();
    if (name.includes('samosa')) {
      return { bg: '#FBE0CF', border: '#F5C7A8', icon: Triangle };
    }
    if (name.includes('vada pav')) {
      return { bg: '#FBE0CF', border: '#F5C7A8', icon: CircleDot };
    }
    if (name.includes('chai') || (item.category === 'Beverages' && name.includes('tea'))) {
      return { bg: '#DCE9F5', border: '#BFD6EC', icon: Coffee };
    }
    if (name.includes('bun maska')) {
      return { bg: '#F8EDC8', border: '#EEDCA3', icon: Croissant };
    }
    if (name.includes('club sandwich')) {
      return { bg: '#E8E2F3', border: '#D4C9E8', icon: Layers };
    }
    if (name.includes('sandwich')) {
      return { bg: '#E8E2F3', border: '#D4C9E8', icon: Sandwich };
    }
    if (name.includes('maggi') || name.includes('noodles')) {
      return { bg: '#DCEBE0', border: '#BCD5C3', icon: Soup };
    }
    if (name.includes('poha')) {
      return { bg: '#DCEBE0', border: '#BCD5C3', icon: Salad };
    }
    if (name.includes('coffee')) {
      return { bg: '#DCE9F5', border: '#BFD6EC', icon: IceCream };
    }
    if (name.includes('soda') || name.includes('nimbu') || name.includes('drink')) {
      return { bg: '#DCE9F5', border: '#BFD6EC', icon: Citrus };
    }
    if (name.includes('frankie') || name.includes('roll') || item.category === 'Rolls') {
      return { bg: '#F8EDC8', border: '#EEDCA3', icon: Scroll };
    }
    return { bg: '#FBE0CF', border: '#F5C7A8', icon: Utensils };
  };

  const visual = getItemVisual();
  const Icon = visual.icon;

  return (
    <div
      className={`rounded-[20px] bg-white border p-3.5 flex flex-col justify-between transition-all duration-200 relative shadow-[0_6px_24px_rgba(36,48,58,0.07)] hover:shadow-[0_10px_30px_rgba(36,48,58,0.11)] hover:-translate-y-0.5 ${
        isInCart
          ? 'ring-2 ring-[#2F6F62] border-[#2F6F62]'
          : 'border-[rgba(36,48,58,0.1)]'
      } ${isSoldOut ? 'opacity-65 bg-[#F8F4EC]/40' : ''}`}
      style={{ backgroundColor: isSoldOut ? '#FBF9F5' : '#FFFFFF' }}
    >
      <div>
        {/* Top Illustration Tile: 120px tall, rounded 16px */}
        <div
          className="h-[120px] rounded-[16px] border flex items-center justify-center relative overflow-hidden"
          style={{
            backgroundColor: visual.bg,
            borderColor: visual.border
          }}
        >
          {/* Overlapping soft decorative circles */}
          <div className="absolute w-20 h-20 rounded-full bg-white/45 -top-3 -left-3 pointer-events-none" />
          <div className="absolute w-16 h-16 rounded-full bg-white/35 -bottom-2 -right-2 pointer-events-none" />

          {/* Large (44px) distinct Lucide icon (B2) */}
          <Icon className="w-11 h-11 text-[#2F6F62] relative z-10" strokeWidth={1.8} />

          {/* Low stock or Sold out badge (B3) */}
          {isSoldOut ? (
            <span
              className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border z-20 shadow-2xs"
              style={{
                backgroundColor: '#F4D3D3',
                color: '#7A2E2E',
                borderColor: '#E7AFAF'
              }}
            >
              Sold out
            </span>
          ) : isLowStock ? (
            <span
              className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border z-20 shadow-2xs"
              style={{
                backgroundColor: '#FBE0CF',
                color: '#8A4B1F',
                borderColor: '#F5C7A8'
              }}
            >
              Only {item.stockLeft} left
            </span>
          ) : null}

          {/* Save / Like button */}
          <button
            type="button"
            onClick={handleToggleFavorite}
            aria-label={isFavorite ? `Remove ${item.name} from favorites` : `Save ${item.name} to favorites`}
            aria-pressed={isFavorite}
            title={isFavorite ? 'Remove from Saved' : 'Save to favorites'}
            className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full border flex items-center justify-center shadow-xs transition-all hover:scale-105 active:scale-90 z-20"
            style={{
              backgroundColor: '#FFFFFF',
              borderColor: isFavorite ? '#E7AFAF' : 'rgba(36, 48, 58, 0.12)',
              color: isFavorite ? '#C93B3B' : '#55616D'
            }}
          >
            <Heart
              className="w-4 h-4 transition-colors"
              strokeWidth={2}
              fill={isFavorite ? '#C93B3B' : 'none'}
              style={{ color: isFavorite ? '#C93B3B' : '#55616D' }}
            />
          </button>
        </div>

        {/* Content Area */}
        <div className="mt-3 space-y-1">
          {/* Item name: 16px, 600 weight, ink */}
          <h3 className="text-[16px] font-semibold text-[#1F2A33] leading-snug line-clamp-1">
            {item.name}
          </h3>

          {/* Meta row: clock icon + prep time ("Ready in X min" - B3) */}
          <div className="flex items-center gap-1.5 text-[14px] text-[#55616D]">
            <Clock className="w-3.5 h-3.5 text-[#55616D]" strokeWidth={2} />
            <span>Ready in {item.prepTime} min</span>
            {item.isFastMoving && (
              <span
                className="w-1.5 h-1.5 rounded-full inline-block ml-1"
                style={{ backgroundColor: '#2F6F62' }}
                title="Fast moving item"
              />
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row: Price & Action button */}
      <div className="mt-4 pt-2 flex items-center justify-between border-t border-[rgba(36,48,58,0.06)]">
        {/* Price: 18px, 700 weight, ink */}
        <span className="text-[18px] font-bold text-[#1F2A33] tracking-tight">
          ₹{item.price}
        </span>

        {/* Action Button: Sold-out items cannot be added (B3) */}
        {isSoldOut ? (
          <span
            className="px-3 py-1.5 rounded-full text-[12px] font-bold border cursor-not-allowed select-none"
            style={{
              backgroundColor: '#F4D3D3',
              color: '#7A2E2E',
              borderColor: '#E7AFAF'
            }}
          >
            Sold out
          </span>
        ) : isInCart ? (
          /* Pill Stepper: - qty + inside deep teal pill */
          <div
            className="h-10 px-1 rounded-full flex items-center gap-1.5 shadow-xs"
            style={{ backgroundColor: '#2F6F62' }}
          >
            <button
              onClick={handleRemove}
              className="w-8 h-8 rounded-full bg-white text-[#1F2A33] hover:bg-[#F8F4EC] flex items-center justify-center transition-transform active:scale-90"
              aria-label="Decrease quantity"
            >
              <Minus className="w-3.5 h-3.5 text-[#1F2A33]" strokeWidth={2.5} />
            </button>
            <span className="text-white text-[14px] font-bold px-1 min-w-[16px] text-center">
              {quantity}
            </span>
            <button
              onClick={handleAdd}
              className="w-8 h-8 rounded-full bg-white text-[#1F2A33] hover:bg-[#F8F4EC] flex items-center justify-center transition-transform active:scale-90"
              aria-label="Increase quantity"
            >
              <Plus className="w-3.5 h-3.5 text-[#1F2A33]" strokeWidth={2.5} />
            </button>
          </div>
        ) : (
          /* Round 40px button with deep teal background and white + icon */
          <button
            onClick={handleAdd}
            className="btn-teal-primary w-10 h-10 rounded-full flex items-center justify-center text-white shadow-xs transition-transform active:scale-90"
            style={{ backgroundColor: '#2F6F62', color: '#FFFFFF' }}
            aria-label={`Add ${item.name} to cart`}
          >
            <Plus className="w-4 h-4 text-white" strokeWidth={2.5} />
          </button>
        )}
      </div>
    </div>
  );
}
