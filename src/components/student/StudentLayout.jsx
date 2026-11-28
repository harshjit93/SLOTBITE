import React, { useState } from 'react';
import {
  UtensilsCrossed,
  Ticket,
  Clock,
  Heart,
  ArrowRight
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { BreakSelector } from './BreakSelector';
import { SlotPicker } from './SlotPicker';
import { MenuCatalog } from './MenuCatalog';
import { TokenPass } from './TokenPass';
import { OrderHistory } from './OrderHistory';
import { CartDrawer } from './CartDrawer';
import { MenuItemCard } from './MenuItemCard';
import { ORDER_STATUS } from '../../types';

export function StudentLayout({ activeOrderIdOverride, onClearOrderOverride }) {
  const {
    cart,
    getCartTotal,
    getCartItemCount,
    activeOrderId,
    selectedSlot,
    favorites,
    menu,
    orders,
    user
  } = useAppState();

  const [activeTab, setActiveTab] = useState('menu');
  const [selectedPassOrderId, setSelectedPassOrderId] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Student orders sorted latest first
  const studentOrders = orders.filter(
    o => o.studentPhone === user.phone || !o.studentPhone
  );
  const latestOrder = studentOrders[0] || null;
  const readyOrder = studentOrders.find(o => o.status === ORDER_STATUS.READY);
  const isTokenPulse = !!readyOrder;

  // If viewing a specific order from history, use that; otherwise use latest recent order
  const displayPassOrderId = selectedPassOrderId || activeOrderIdOverride || latestOrder?.id || activeOrderId;

  const cartCount = getCartItemCount();
  const cartTotal = getCartTotal();
  const displaySlotTime = (selectedSlot || '').split(' - ')[0] || '10:50';

  const favoriteItems = menu.filter(m => favorites.includes(m.id));

  const navItems = [
    { id: 'menu', label: 'Menu', icon: UtensilsCrossed },
    { id: 'token', label: 'Token', icon: Ticket, hasBadge: !!latestOrder },
    { id: 'orders', label: 'Orders', icon: Clock },
    { id: 'favorites', label: 'Saved', icon: Heart }
  ];

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    if (tabId === 'token') {
      // Natural token tab shows only the most recent last order
      setSelectedPassOrderId(null);
    }
    if (onClearOrderOverride) onClearOrderOverride();
  };

  return (
    // Generous bottom padding (pb-48) ensures NO menu card or content is ever hidden behind the floating cart bar!
    <div className="min-h-screen pb-48">
      {/* Sticky Ready Banner across EVERY student screen (C3.1.c) */}
      {readyOrder && (
        <div className="sticky top-16 z-30 bg-[#DCEBE0] border-b border-[#BCD5C3] shadow-xs px-4 sm:px-6 py-2.5 animate-in slide-in-from-top duration-200">
          <div className="max-w-[1180px] mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full bg-[#2F6F62] shrink-0 motion-safe:animate-pulse ring-2 ring-[#2F6F62]/20" />
              <span className="text-[14px] sm:text-[15px] font-bold text-[#24523F] truncate">
                Token {readyOrder.tokenNumber} is ready. Collect now.
              </span>
            </div>
            <button
              onClick={() => {
                setSelectedPassOrderId(readyOrder.id);
                setActiveTab('token');
              }}
              className="btn-teal-primary px-3.5 py-1.5 rounded-[10px] text-white text-[13px] font-bold shadow-xs whitespace-nowrap shrink-0 hover:scale-102 active:scale-98 transition-all"
              style={{ backgroundColor: '#2F6F62', color: '#FFFFFF' }}
            >
              View pass
            </button>
          </div>
        </div>
      )}

      {/* Laptop / Desktop Top Navigation Tabs: Active one is filled deep teal with white text */}
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 pt-5 mb-6">
        <div className="flex items-center justify-between border-b border-[rgba(36,48,58,0.08)] pb-3">
          <nav className="flex items-center gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const shouldPulse = item.id === 'token' && isTokenPulse;

              return (
                <button
                  key={item.id}
                  onClick={() => handleTabChange(item.id)}
                  className={`h-10 px-4 rounded-full text-[14px] font-semibold transition-all flex items-center gap-2 relative ${
                    isActive
                      ? 'btn-teal-primary shadow-xs ring-2 ring-[#2F6F62]/20'
                      : 'border border-[rgba(36,48,58,0.12)] hover:bg-[#F8F4EC] shadow-2xs'
                  }`}
                  style={
                    isActive
                      ? { backgroundColor: '#2F6F62', color: '#FFFFFF', borderColor: '#2F6F62' }
                      : { backgroundColor: '#FFFFFF', color: '#1F2A33' }
                  }
                >
                  <Icon className="w-4 h-4" strokeWidth={2} />
                  <span>{item.label}</span>
                  {item.hasBadge && (
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        shouldPulse ? 'motion-safe:animate-pulse ring-4 ring-[#2F6F62]/30' : ''
                      }`}
                      style={{
                        backgroundColor: shouldPulse
                          ? '#2F6F62'
                          : isActive ? '#FBE0CF' : '#2F6F62'
                      }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Desktop Cart Preview Header Button */}
          {cartCount > 0 && activeTab !== 'token' && (
            <button
              onClick={() => setIsCartOpen(true)}
              className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-[14px] btn-teal-primary text-white text-[14px] font-bold shadow-xs hover:scale-102 active:scale-98 transition-all"
              style={{ backgroundColor: '#2F6F62', color: '#FFFFFF' }}
            >
              <span>{cartCount} items · ₹{cartTotal}</span>
              <ArrowRight className="w-4 h-4 text-white" strokeWidth={2} />
            </button>
          )}
        </div>
      </div>

      {/* Main Content Area (Max width 1180px, section gaps 32px) */}
      <main className="max-w-[1180px] mx-auto px-4 sm:px-6">
        {activeTab === 'menu' && (
          <div className="space-y-8">
            <BreakSelector />
            <SlotPicker />
            <MenuCatalog />
          </div>
        )}

        {activeTab === 'token' && (
          <TokenPass
            orderId={displayPassOrderId}
            onNavigateMenu={() => {
              setSelectedPassOrderId(null);
              setActiveTab('menu');
            }}
            onNavigateBack={() => {
              if (selectedPassOrderId) {
                setSelectedPassOrderId(null);
                setActiveTab('orders');
              } else {
                setActiveTab('menu');
              }
            }}
            backLabel={selectedPassOrderId ? 'Back to order history' : 'Back to menu'}
          />
        )}

        {activeTab === 'orders' && (
          <OrderHistory
            onSelectOrder={(orderId) => {
              // Showcase the exact token pass for the selected order
              setSelectedPassOrderId(orderId);
              setActiveTab('token');
            }}
            onBackToMenu={() => setActiveTab('menu')}
          />
        )}

        {activeTab === 'favorites' && (
          <section className="space-y-6">
            <div>
              <h2 className="text-[24px] font-bold text-[#1F2A33]">Saved Favorites</h2>
              <p className="text-[14px] text-[#55616D] mt-1">Your bookmarked fast break canteen choices</p>
            </div>
            {favoriteItems.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
                {favoriteItems.map(item => (
                  <MenuItemCard key={item.id} item={item} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 bg-white rounded-[20px] border border-[rgba(36,48,58,0.08)]">
                <Heart className="w-8 h-8 text-[#55616D] mx-auto mb-2 opacity-50" />
                <p className="text-[16px] font-bold text-[#1F2A33]">No saved favorites yet</p>
                <p className="text-[14px] text-[#55616D] mt-1">Tap the heart on any menu item to quickly find it here</p>
                <button
                  onClick={() => setActiveTab('menu')}
                  className="mt-4 px-4 py-2 rounded-[12px] btn-teal-primary text-[13px] font-bold text-white shadow-xs"
                  style={{ backgroundColor: '#2F6F62', color: '#FFFFFF' }}
                >
                  Browse Menu
                </button>
              </div>
            )}
          </section>
        )}
      </main>

      {/* 7. FLOATING CART BAR (pinned to bottom, solid white, 20px radius, strong shadow) */}
      {cartCount > 0 && activeTab !== 'token' && (
        <aside
          aria-label="Current order summary"
          className="fixed bottom-20 sm:bottom-6 left-4 right-4 z-40 max-w-[720px] mx-auto animate-in slide-in-from-bottom duration-200"
        >
          <div
            className="rounded-[20px] p-3.5 sm:p-4 border border-[rgba(36,48,58,0.12)] flex items-center justify-between gap-4"
            style={{
              backgroundColor: '#FFFFFF',
              boxShadow: '0 12px 36px rgba(36, 48, 58, 0.15)'
            }}
          >
            {/* Left Info: "3 items · ₹85" and "Pickup at 15:20" */}
            <div className="min-w-0 pl-1">
              <p className="text-[16px] font-bold text-[#1F2A33] leading-snug">
                {cartCount} {cartCount === 1 ? 'item' : 'items'} · ₹{cartTotal}
              </p>
              <p className="text-[13px] text-[#55616D] leading-snug">
                Pickup at <span className="font-pass-mono font-bold text-[#1F2A33]">{displaySlotTime}</span>
              </p>
            </div>

            {/* Right: Solid deep teal button "View order & pay →" */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="btn-teal-primary h-12 px-6 rounded-[14px] font-bold text-[15px] text-white flex items-center gap-2 shadow-sm hover:scale-102 active:scale-98 transition-all shrink-0"
              style={{ backgroundColor: '#2F6F62', color: '#FFFFFF' }}
            >
              <span>View order & pay</span>
              <ArrowRight className="w-4 h-4 text-white" strokeWidth={2.5} />
            </button>
          </div>
        </aside>
      )}

      {/* Mobile Bottom Navigation Bar: 64px tall, solid white surface, top border */}
      <nav
        aria-label="Mobile navigation"
        className="sm:hidden fixed bottom-0 left-0 right-0 h-16 border-t border-[rgba(36,48,58,0.08)] z-40 flex items-center justify-around px-2 shadow-[0_-4px_20px_rgba(36,48,58,0.06)]"
        style={{ backgroundColor: '#FFFFFF' }}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleTabChange(item.id)}
              className="flex flex-col items-center justify-center flex-1 py-1 relative"
            >
              <div className="relative">
                <Icon
                  className="w-5 h-5 transition-colors"
                  style={{ color: isActive ? '#2F6F62' : '#55616D' }}
                  strokeWidth={isActive ? 2.5 : 1.75}
                />
                {item.hasBadge && (
                  <span
                    className={`absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full ${
                      item.id === 'token' && isTokenPulse ? 'motion-safe:animate-pulse ring-2 ring-white' : ''
                    }`}
                    style={{ backgroundColor: '#2F6F62' }}
                  />
                )}
              </div>
              <span
                className={`text-[11px] mt-0.5 leading-tight ${
                  isActive ? 'font-bold' : 'font-medium'
                }`}
                style={{ color: isActive ? '#2F6F62' : '#55616D' }}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onOrderPlaced={(newOrder) => {
          setSelectedPassOrderId(newOrder?.id || null);
          setActiveTab('token');
        }}
      />
    </div>
  );
}
