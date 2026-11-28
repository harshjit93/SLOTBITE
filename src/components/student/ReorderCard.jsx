import React, { useState } from 'react';
import { RotateCcw, Check } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';

export function ReorderCard() {
  const { orders, user, reorderLastOrder } = useAppState();
  const [feedback, setFeedback] = useState(null);

  const lastOrder = orders.find(o => o.studentPhone === user.phone) || null;
  if (!lastOrder) return null;

  const summary = lastOrder.items.map(i => `${i.quantity}× ${i.name.split(' (')[0]}`).join(', ');

  const handleReorder = () => {
    const res = reorderLastOrder();
    if (res && res.success) {
      setFeedback('Added to cart');
      setTimeout(() => setFeedback(null), 2500);
    } else {
      setFeedback(res?.reason || 'Unavailable');
      setTimeout(() => setFeedback(null), 2500);
    }
  };

  return (
    /* Collapsed, discreet and less dominant reorder strip (B1) */
    <div
      className="rounded-[12px] px-3.5 py-2 border flex items-center justify-between gap-3 text-[13px] shadow-2xs"
      style={{
        backgroundColor: '#FDF6EE',
        borderColor: '#F5DECE'
      }}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <RotateCcw className="w-3.5 h-3.5 text-[#8A4B1F] shrink-0" strokeWidth={2.2} />
        <p className="truncate text-[#1F2A33]">
          <span className="font-bold text-[#8A4B1F]">Your usual:</span>{' '}
          <span className="font-medium text-[#4A5560]">{summary}</span>
        </p>
      </div>

      <button
        onClick={handleReorder}
        className="btn-teal-primary h-[32px] px-3 rounded-[10px] font-bold text-[12px] text-white whitespace-nowrap shrink-0 shadow-2xs hover:scale-102 active:scale-98 transition-all"
        style={{ backgroundColor: '#2F6F62', color: '#FFFFFF' }}
      >
        {feedback ? (
          <span className="flex items-center gap-1">
            <Check className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
            <span>{feedback}</span>
          </span>
        ) : (
          `Reorder · ₹${lastOrder.totalAmount}`
        )}
      </button>
    </div>
  );
}
