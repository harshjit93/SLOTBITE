import React, { useMemo } from 'react';
import {
  ChefHat,
  CheckCheck,
  CheckCircle2,
  Flame
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { useResearch } from '../../context/ResearchContext';
import { ORDER_STATUS } from '../../types';

export function LivePrepBoard() {
  const { orders, markSlotReady, updateOrderStatus } = useAppState();
  const { logEvent } = useResearch();

  const slotGroups = useMemo(() => {
    const activeOrders = orders.filter(
      o => o.status !== ORDER_STATUS.COLLECTED &&
           o.status !== ORDER_STATUS.CANCELLED &&
           o.status !== ORDER_STATUS.RELEASED
    );

    const map = {};
    for (const ord of activeOrders) {
      if (!map[ord.slotTime]) {
        map[ord.slotTime] = {
          slotTime: ord.slotTime,
          breakName: ord.breakName,
          orders: [],
          itemAggregation: {},
          totalItemsCount: 0
        };
      }
      map[ord.slotTime].orders.push(ord);

      for (const item of ord.items) {
        if (!map[ord.slotTime].itemAggregation[item.name]) {
          map[ord.slotTime].itemAggregation[item.name] = {
            name: item.name,
            quantity: 0
          };
        }
        map[ord.slotTime].itemAggregation[item.name].quantity += item.quantity;
        map[ord.slotTime].totalItemsCount += item.quantity;
      }
    }

    return Object.values(map).sort((a, b) => a.slotTime.localeCompare(b.slotTime));
  }, [orders]);

  const handleBulkReady = (slotTime, breakId) => {
    markSlotReady(slotTime, breakId);
    logEvent('BULK_SLOT_READY', {
      role: 'vendor',
      description: `Marked entire slot ${slotTime} ready`
    });
  };

  return (
    <div className="space-y-6">
      {/* Overview stats bar */}
      <div
        className="rounded-[20px] p-5 sm:p-6 border border-[rgba(36,48,58,0.1)] shadow-[0_6px_24px_rgba(36,48,58,0.06)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        style={{ backgroundColor: '#FFFFFF' }}
      >
        <div>
          <h2 className="text-[22px] font-bold text-[#1F2A33]">
            Live batch board
          </h2>
          <p className="text-[14px] text-[#55616D] mt-0.5">
            Cook quantities aggregated per 5-minute slot for fast batch prep
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div
            className="px-3.5 py-1.5 rounded-[12px] text-[13px] font-bold text-[#1F2A33] border border-[rgba(36,48,58,0.1)]"
            style={{ backgroundColor: '#F8F4EC' }}
          >
            {slotGroups.length} upcoming {slotGroups.length === 1 ? 'slot' : 'slots'}
          </div>
          <div
            className="px-3.5 py-1.5 rounded-[12px] text-[13px] font-bold border"
            style={{
              backgroundColor: '#DCEBE0',
              borderColor: '#BCD5C3',
              color: '#24523F'
            }}
          >
            {slotGroups.reduce((acc, curr) => acc + curr.totalItemsCount, 0)} items to prep
          </div>
        </div>
      </div>

      {/* Empty State */}
      {slotGroups.length === 0 ? (
        <div
          className="rounded-[20px] p-12 border border-[rgba(36,48,58,0.1)] text-center max-w-md mx-auto shadow-[0_6px_24px_rgba(36,48,58,0.06)]"
          style={{ backgroundColor: '#FFFFFF' }}
        >
          <CheckCircle2 className="w-10 h-10 text-[#2F6F62] mx-auto mb-2" strokeWidth={2} />
          <h3 className="text-[18px] font-bold text-[#1F2A33]">Kitchen queue clear</h3>
          <p className="text-[13px] text-[#55616D] mt-1">
            New pre-orders from students will appear here automatically.
          </p>
        </div>
      ) : (
        /* Slot Columns with Aggregated Batch Cooklist as HERO */
        <div className="space-y-6">
          {slotGroups.map((group) => {
            const items = Object.values(group.itemAggregation);
            const allReady = group.orders.every(o => o.status === ORDER_STATUS.READY);

            return (
              <div
                key={group.slotTime}
                className="rounded-[20px] border transition-all shadow-[0_6px_24px_rgba(36,48,58,0.06)] overflow-hidden"
                style={{
                  backgroundColor: '#FFFFFF',
                  borderColor: allReady ? '#2F6F62' : 'rgba(36,48,58,0.1)'
                }}
              >
                {/* Slot Header Bar */}
                <div
                  className="p-4 px-5 border-b border-[rgba(36,48,58,0.08)] flex flex-wrap items-center justify-between gap-3"
                  style={{ backgroundColor: '#F8F4EC' }}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-pass-mono font-mono text-[22px] font-bold text-[#2F6F62]">
                      {group.slotTime}
                    </span>
                    <span className="text-[15px] text-[#4A5560] font-medium">
                      {group.breakName} · {group.orders.length} {group.orders.length === 1 ? 'order' : 'orders'} ({group.totalItemsCount} items)
                    </span>
                  </div>

                  {/* Bulk Mark Slot Ready in deep teal (min-h-[48px] - B6) */}
                  <button
                    onClick={() => handleBulkReady(group.slotTime, group.orders[0]?.breakId)}
                    disabled={allReady}
                    className={`h-12 min-h-[48px] px-5 rounded-[14px] text-[15px] font-bold transition-all flex items-center gap-2 shadow-xs ${
                      allReady
                        ? 'cursor-default'
                        : 'btn-teal-primary hover:scale-102 active:scale-98 text-white'
                    }`}
                    style={
                      allReady
                        ? { backgroundColor: '#DCEBE0', color: '#24523F', borderColor: '#BCD5C3' }
                        : { backgroundColor: '#2F6F62', color: '#FFFFFF' }
                    }
                  >
                    <CheckCheck className="w-4 h-4" strokeWidth={2} />
                    <span>{allReady ? 'Slot ready ✓' : 'Mark whole slot ready'}</span>
                  </button>
                </div>

                {/* Main Body: Aggregated Batch Cooklist (HERO ELEMENT) */}
                <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left: Aggregated Items to Cook (Hero Element) */}
                  <div className="lg:col-span-7 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-bold text-[#8A4B1F] uppercase tracking-wider flex items-center gap-1.5">
                        <Flame className="w-4 h-4 text-[#8A4B1F]" />
                        <span>Batch cook quantities for this slot</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {items.map((item) => (
                        <div
                          key={item.name}
                          className="rounded-[16px] p-4 flex items-center justify-between border shadow-2xs"
                          style={{
                            backgroundColor: '#FBE0CF',
                            borderColor: '#F5C7A8'
                          }}
                        >
                          <span className="text-[15px] font-bold text-[#1F2A33] truncate pr-2">
                            {item.name}
                          </span>
                          <span
                            className="w-9 h-9 rounded-full font-bold text-[18px] flex items-center justify-center shrink-0 shadow-xs border"
                            style={{
                              backgroundColor: '#FFFFFF',
                              color: '#8A4B1F',
                              borderColor: '#F5C7A8'
                            }}
                          >
                            {item.quantity}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right: Individual Tokens in this slot */}
                  <div
                    className="lg:col-span-5 rounded-[16px] p-4 border border-[rgba(36,48,58,0.08)] space-y-3"
                    style={{ backgroundColor: '#F8F4EC' }}
                  >
                    <span className="text-[12px] font-bold text-[#1F2A33] uppercase tracking-wider block">
                      Tokens in slot ({group.orders.length})
                    </span>

                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                      {group.orders.map((ord) => {
                        const isReady = ord.status === ORDER_STATUS.READY;
                        const isPrep = ord.status === ORDER_STATUS.PREPARING;

                        return (
                          <div
                            key={ord.id}
                            className="p-3 bg-white rounded-[12px] border border-[rgba(36,48,58,0.08)] flex items-center justify-between text-[13px] shadow-2xs"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-pass-mono font-mono font-bold text-[14px] text-[#2F6F62]">
                                  {ord.tokenNumber}
                                </span>
                                <span className="text-[#1F2A33] font-bold">
                                  {ord.studentName.split(' ')[0]}
                                </span>
                                {ord.lateExtended && (
                                  <span
                                    className="text-[10px] font-bold px-1.5 py-0.2 rounded-full border"
                                    style={{
                                      backgroundColor: '#FBE0CF',
                                      color: '#8A4B1F',
                                      borderColor: '#F5C7A8'
                                    }}
                                  >
                                    +5m hold
                                  </span>
                                )}
                              </div>
                              <p className="text-[12px] text-[#55616D] mt-0.5 truncate max-w-[160px] font-medium">
                                {ord.items.map(i => `${i.quantity}× ${i.name.split(' ')[0]}`).join(', ')}
                              </p>
                            </div>

                            {isReady ? (
                              <span
                                className="min-h-[44px] px-3.5 py-2 rounded-[10px] text-[13px] font-bold border flex items-center justify-center"
                                style={{
                                  backgroundColor: '#DCEBE0',
                                  color: '#24523F',
                                  borderColor: '#BCD5C3'
                                }}
                              >
                                Ready ✓
                              </span>
                            ) : (
                              <button
                                onClick={() => {
                                  const next = isPrep
                                    ? ORDER_STATUS.READY
                                    : ORDER_STATUS.PREPARING;
                                  updateOrderStatus(ord.id, next);
                                }}
                                className="min-h-[44px] sm:min-h-[48px] px-4 py-2.5 rounded-[12px] text-[14px] font-bold transition-all shadow-xs flex items-center justify-center hover:scale-102 active:scale-98"
                                style={
                                  isPrep
                                    ? { backgroundColor: '#FBE0CF', color: '#8A4B1F', border: '1px solid #F5C7A8' }
                                    : { backgroundColor: '#1F2A33', color: '#FFFFFF', border: '1px solid #1F2A33' }
                                }
                              >
                                {isPrep ? 'Cooking...' : 'Start'}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
