import React from 'react';
import { Clock, ArrowRight, RotateCcw } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';

export function OrderHistory({ onSelectOrder, onBackToMenu }) {
  const { orders, user, addToCart, menu } = useAppState();

  const userOrders = orders.filter(
    o => o.studentPhone === user.phone || !o.studentPhone
  );

  const handleReorder = (order) => {
    order.items.forEach(item => {
      const menuItem = menu.find(m => m.id === item.id);
      if (menuItem && menuItem.available) {
        addToCart(menuItem, item.quantity);
      }
    });
    if (onBackToMenu) onBackToMenu();
  };

  if (userOrders.length === 0) {
    return (
      <div
        className="rounded-[20px] p-12 border border-[rgba(36,48,58,0.1)] text-center max-w-md mx-auto my-8 shadow-[0_6px_24px_rgba(36,48,58,0.07)]"
        style={{ backgroundColor: '#FFFFFF' }}
      >
        <p className="text-[18px] font-bold text-[#1F2A33]">No orders yet</p>
        <p className="text-[14px] text-[#55616D] mt-1">
          When you place a pre-order, your tokens and receipts will appear here.
        </p>
        <button
          onClick={onBackToMenu}
          className="mt-6 px-5 py-2.5 btn-teal-primary text-white font-bold text-[14px] rounded-[14px] shadow-xs"
          style={{ backgroundColor: '#2F6F62', color: '#FFFFFF' }}
        >
          View menu
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-[rgba(36,48,58,0.08)]">
        <h2 className="text-[22px] font-bold text-[#1F2A33]">Order history</h2>
        <span className="text-[13px] font-semibold text-[#55616D]">
          {userOrders.length} {userOrders.length === 1 ? 'order' : 'orders'}
        </span>
      </div>

      {/* List of orders */}
      <div className="space-y-3">
        {userOrders.map((ord) => {
          const summary = ord.items.map(i => `${i.quantity}× ${i.name}`).join(', ');

          const getStatusChip = (status) => {
            switch (status) {
              case 'READY':
                return { label: 'Ready', bg: '#DCEBE0', text: '#24523F' };
              case 'PREPARING':
                return { label: 'Preparing', bg: '#FBE0CF', text: '#8A4B1F' };
              case 'COLLECTED':
                return { label: 'Collected', bg: '#DCE9F5', text: '#1D4361' };
              case 'RELEASED':
                return { label: 'Released', bg: '#F4D3D3', text: '#7A2E2E' };
              default:
                return { label: 'Received', bg: '#E8E2F3', text: '#473266' };
            }
          };

          const chip = getStatusChip(ord.status);

          return (
            <div
              key={ord.id}
              onClick={() => onSelectOrder(ord.id)}
              className="rounded-[20px] p-4 sm:p-5 border border-[rgba(36,48,58,0.1)] shadow-[0_6px_24px_rgba(36,48,58,0.06)] hover:shadow-[0_10px_30px_rgba(36,48,58,0.1)] transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              style={{ backgroundColor: '#FFFFFF' }}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <span className="font-pass-mono font-mono font-bold text-[#2F6F62] text-[18px]">
                    {ord.tokenNumber}
                  </span>
                  <span className="text-[13px] text-[#55616D] font-medium">
                    {ord.slotTime.split(' - ')[0]} · {ord.breakName}
                  </span>
                  <span
                    className="text-[11px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider"
                    style={{
                      backgroundColor: chip.bg,
                      color: chip.text
                    }}
                  >
                    {chip.label}
                  </span>
                </div>
                <p className="text-[13px] text-[#55616D] mt-1.5 truncate font-medium">
                  {summary}
                </p>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[rgba(36,48,58,0.06)]">
                <span className="font-bold text-[#1F2A33] text-[16px]">
                  ₹{ord.totalAmount}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleReorder(ord);
                    }}
                    className="p-2 rounded-[10px] bg-[#F8F4EC] hover:bg-[#FBE0CF] text-[#1F2A33] transition-colors"
                    title="Reorder items"
                  >
                    <RotateCcw className="w-4 h-4 text-[#2F6F62]" />
                  </button>

                  <span className="text-[13px] font-bold text-[#2F6F62] hover:underline flex items-center gap-1">
                    View pass <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
