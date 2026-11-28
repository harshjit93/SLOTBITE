import React, { useState } from 'react';
import {
  Clock,
  Search,
  CheckCircle2,
  Package,
  AlertOctagon
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { useResearch } from '../../context/ResearchContext';
import { ORDER_STATUS } from '../../types';

export function OrderQueue() {
  const { orders, updateOrderStatus } = useAppState();
  const { logEvent } = useResearch();

  const [filterStatus, setFilterStatus] = useState('ACTIVE');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredOrders = orders.filter((ord) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchToken = ord.tokenNumber.toLowerCase().includes(q);
      const matchName = ord.studentName.toLowerCase().includes(q);
      if (!matchToken && !matchName) return false;
    }

    if (filterStatus === 'ACTIVE') {
      return ord.status === ORDER_STATUS.RECEIVED || ord.status === ORDER_STATUS.PREPARING;
    }
    if (filterStatus === 'READY') {
      return ord.status === ORDER_STATUS.READY;
    }
    if (filterStatus === 'COLLECTED') {
      return ord.status === ORDER_STATUS.COLLECTED;
    }
    if (filterStatus === 'RELEASED') {
      return ord.status === ORDER_STATUS.RELEASED;
    }
    return true;
  });

  const handleStatusChange = (orderId, currentStatus) => {
    let nextStatus = ORDER_STATUS.PREPARING;
    if (currentStatus === ORDER_STATUS.RECEIVED) nextStatus = ORDER_STATUS.PREPARING;
    else if (currentStatus === ORDER_STATUS.PREPARING) nextStatus = ORDER_STATUS.READY;
    else return; // Handover must only happen via Pickup Verification!

    const updated = updateOrderStatus(orderId, nextStatus);
    logEvent('ORDER_STATUS_CHANGED', {
      role: 'vendor',
      orderId,
      tokenNumber: updated?.tokenNumber,
      description: `Status changed to ${nextStatus}`
    });
  };

  const getStatusChip = (status) => {
    switch (status) {
      case ORDER_STATUS.READY:
        return { label: 'Ready', bg: '#DCEBE0', text: '#24523F' };
      case ORDER_STATUS.PREPARING:
        return { label: 'Preparing', bg: '#FBE0CF', text: '#8A4B1F' };
      case ORDER_STATUS.COLLECTED:
        return { label: 'Collected', bg: '#DCE9F5', text: '#1D4361' };
      case ORDER_STATUS.RELEASED:
        return { label: 'Released', bg: '#F4D3D3', text: '#7A2E2E' };
      default:
        return { label: 'Received', bg: '#E8E2F3', text: '#473266' };
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface p-3.5 rounded-card border border-border-subtle shadow-card">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'ACTIVE', label: 'In kitchen' },
            { id: 'READY', label: 'Ready at counter' },
            { id: 'COLLECTED', label: 'Collected' },
            { id: 'RELEASED', label: 'Released' },
            { id: 'ALL', label: 'All orders' }
          ].map((tab) => {
            const isSelected = filterStatus === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setFilterStatus(tab.id)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-[10px] text-[14px] font-bold transition-all ${
                  isSelected
                    ? 'btn-teal-primary shadow-xs'
                    : 'bg-[#F8F4EC] text-[#4A5560] hover:text-[#1F2A33]'
                }`}
                style={
                  isSelected
                    ? { backgroundColor: '#2F6F62', color: '#FFFFFF' }
                    : { color: '#4A5560' }
                }
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <input
          type="text"
          placeholder="Search token or student..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="px-3.5 py-2.5 min-h-[44px] text-[14px] rounded-[10px] border border-[rgba(36,48,58,0.12)] bg-[#F8F4EC] placeholder-[#4A5560] text-[#1F2A33] focus:outline-none focus:border-[#2F6F62] w-full sm:w-60"
        />
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-[20px] p-12 border border-[rgba(36,48,58,0.1)] text-center max-w-sm mx-auto shadow-sm">
          <p className="text-[16px] font-bold text-[#1F2A33]">No matching orders</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredOrders.map((ord) => {
            const isReceived = ord.status === ORDER_STATUS.RECEIVED;
            const isPreparing = ord.status === ORDER_STATUS.PREPARING;
            const isReady = ord.status === ORDER_STATUS.READY;
            const isCollected = ord.status === ORDER_STATUS.COLLECTED;
            const isReleased = ord.status === ORDER_STATUS.RELEASED;
            const chip = getStatusChip(ord.status);

            return (
              <div
                key={ord.id}
                className="bg-white rounded-[20px] p-5 border transition-all flex flex-col justify-between shadow-[0_4px_16px_rgba(36,48,58,0.05)] text-[15px]"
                style={{
                  borderColor: isReady ? '#2F6F62' : isReleased ? '#E7AFAF' : 'rgba(36,48,58,0.1)'
                }}
              >
                <div>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-pass-mono font-mono font-bold text-[20px] text-[#2F6F62]">
                        {ord.tokenNumber}
                      </span>
                      <span className="text-[13px] text-[#4A5560] font-medium">
                        {(ord.slotTime || '').split(' - ')[0]}
                      </span>
                      {ord.lateExtended && (
                        <span
                          className="text-[11px] px-2 py-0.5 rounded-full font-bold border"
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

                  <p className="text-[16px] font-bold text-[#1F2A33]">
                    {ord.studentName}
                  </p>

                  <div className="space-y-1.5 my-3 pt-2 border-t border-[rgba(36,48,58,0.06)] text-[14px] text-[#1F2A33]">
                    {ord.items.map((item, i) => (
                      <div key={i} className="flex justify-between font-medium">
                        <span>{item.quantity}× {item.name}</span>
                        <span className="text-[#4A5560]">₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>

                  {ord.notes && (
                    <p className="p-2.5 rounded-[10px] bg-[#F8F4EC] text-[13px] text-[#1F2A33] mb-2 font-medium">
                      Note: {ord.notes}
                    </p>
                  )}
                </div>

                {/* Primary Action Per Order (min-h-[48px] button - B6) */}
                {isReady ? (
                  <div className="pt-3 border-t border-[rgba(36,48,58,0.06)]">
                    <div
                      className="w-full min-h-[48px] py-2 px-3 rounded-[12px] flex items-center justify-center text-center text-[14px] font-bold border"
                      style={{
                        backgroundColor: '#DCEBE0',
                        borderColor: '#BCD5C3',
                        color: '#24523F'
                      }}
                      title="Handover must be confirmed on Pickup Verification screen"
                    >
                      Awaiting verification at counter
                    </div>
                  </div>
                ) : isReleased ? (
                  <div className="pt-3 border-t border-[rgba(36,48,58,0.06)]">
                    <div
                      className="w-full min-h-[48px] py-2 px-3 rounded-[12px] flex items-center justify-center text-center text-[13px] font-bold border"
                      style={{
                        backgroundColor: '#F4D3D3',
                        borderColor: '#E7AFAF',
                        color: '#7A2E2E'
                      }}
                    >
                      Order released — uncollected
                    </div>
                  </div>
                ) : !isCollected && (
                  <div className="pt-3 border-t border-[rgba(36,48,58,0.06)] flex justify-end">
                    <button
                      onClick={() => handleStatusChange(ord.id, ord.status)}
                      className="w-full h-12 min-h-[48px] rounded-[12px] text-[15px] font-bold transition-all shadow-xs text-white flex items-center justify-center hover:scale-101 active:scale-99"
                      style={
                        isReceived
                          ? { backgroundColor: '#1F2A33' }
                          : { backgroundColor: '#2F6F62' }
                      }
                    >
                      {isReceived ? 'Start prep' : 'Mark ready ✓'}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
