import React, { useState, useEffect } from 'react';
import {
  Clock,
  Sparkles,
  MapPin,
  Check,
  ChevronLeft,
  CheckCircle2,
  AlertOctagon,
  ChefHat,
  PackageCheck
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { useResearch } from '../../context/ResearchContext';
import { ORDER_STATUS } from '../../types';
import { QRCodeSVG } from '../../utils/qrGenerator';

export function TokenPass({ orderId, onNavigateMenu, onNavigateBack, backLabel }) {
  const { orders, extendOrderLate, settings } = useAppState();
  const { logEvent } = useResearch();

  const order = orders.find(o => o.id === orderId) || orders[0];

  // Helper to calculate remaining time
  const getCountdownText = (ord) => {
    if (!ord) return '';
    if (ord.status === ORDER_STATUS.RELEASED) return 'Order released';
    if (ord.status === ORDER_STATUS.COLLECTED) return 'Collected';

    const targetTs = ord.collectByTimestamp || (new Date(ord.createdAt).getTime() + (ord.lateExtended ? 11 : 6) * 60 * 1000);
    const diffMs = targetTs - Date.now();

    if (diffMs <= 0) return 'Time expired';
    const mins = Math.ceil(diffMs / (60 * 1000));
    return `${mins} min left`;
  };

  // Live countdown state (C2.1)
  const [timeLeftStr, setTimeLeftStr] = useState(() => getCountdownText(order));

  useEffect(() => {
    if (!order) return;

    const updateCountdown = () => {
      setTimeLeftStr(getCountdownText(order));
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [order?.collectByTimestamp, order?.status, order?.createdAt, order?.lateExtended]);

  if (!order) {
    return (
      <div className="bg-white rounded-[20px] p-12 border border-[rgba(36,48,58,0.1)] text-center max-w-md mx-auto my-8 shadow-[0_6px_24px_rgba(36,48,58,0.07)]">
        <p className="text-[18px] font-bold text-[#1F2A33]">No active token found</p>
        <p className="text-[14px] text-[#55616D] mt-2">Place an order to receive a live pickup boarding pass.</p>
        <button
          onClick={onNavigateMenu}
          className="mt-6 px-5 py-2.5 btn-teal-primary text-white text-[14px] font-bold rounded-[14px] shadow-xs"
          style={{ backgroundColor: '#2F6F62', color: '#FFFFFF' }}
        >
          Return to menu
        </button>
      </div>
    );
  }

  const counterLabel = settings?.counterLabel || 'Counter #2';
  const isReady = order.status === ORDER_STATUS.READY;
  const isReleased = order.status === ORDER_STATUS.RELEASED;

  const steps = [
    { key: ORDER_STATUS.RECEIVED, label: 'Received', desc: 'Order sent to counter' },
    { key: ORDER_STATUS.PREPARING, label: 'Preparing', desc: 'Kitchen is packing your food' },
    { key: ORDER_STATUS.READY, label: 'Ready for Pickup', desc: `Ready at ${counterLabel}` },
    { key: ORDER_STATUS.COLLECTED, label: 'Collected', desc: 'Enjoy your break meal!' }
  ];

  const getStepIndex = (status) => {
    switch (status) {
      case ORDER_STATUS.RECEIVED: return 0;
      case ORDER_STATUS.PREPARING: return 1;
      case ORDER_STATUS.READY: return 2;
      case ORDER_STATUS.COLLECTED: return 3;
      case ORDER_STATUS.RELEASED: return 4;
      default: return 0;
    }
  };

  const currentStepIdx = getStepIndex(order.status);

  const handleRunningLate = () => {
    const res = extendOrderLate(order.id);
    if (res) {
      logEvent('RUNNING_LATE_EXTENDED', {
        role: 'student',
        orderId: order.id,
        tokenNumber: order.tokenNumber,
        description: `Extended hold by +5 min for ${order.tokenNumber}`
      });
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case ORDER_STATUS.READY:
        return { bg: '#DCEBE0', text: '#24523F', label: 'Ready for pickup' };
      case ORDER_STATUS.PREPARING:
        return { bg: '#FBE0CF', text: '#8A4B1F', label: 'Preparing' };
      case ORDER_STATUS.COLLECTED:
        return { bg: '#DCE9F5', text: '#1D4361', label: 'Collected' };
      case ORDER_STATUS.RELEASED:
        return { bg: '#F4D3D3', text: '#7A2E2E', label: 'Released' };
      default:
        return { bg: '#E8E2F3', text: '#473266', label: 'Received' };
    }
  };

  const statusBadge = getStatusBadge(order.status);

  // Calculate collect by end time (C2.1)
  const getCollectByTime = () => {
    if (order.collectByTime) return order.collectByTime;
    const parts = (order.slotTime || '').split(' - ');
    const baseEnd = parts[1] || '11:05';
    if (!order.lateExtended) return baseEnd;
    const [h, m] = baseEnd.split(':').map(Number);
    const total = h * 60 + m + 5;
    return `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  };

  const collectByHHMM = getCollectByTime();

  const handleBack = () => {
    if (onNavigateBack) {
      onNavigateBack();
    } else if (onNavigateMenu) {
      onNavigateMenu();
    }
  };

  return (
    <div className="space-y-6 w-full">
      {/* Return link */}
      <button
        onClick={handleBack}
        className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#1F2A33] hover:text-[#2F6F62] transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
        <span>{backLabel || 'Back to menu'}</span>
      </button>

      {/* 2-Column Grid on Desktop (7 cols pass + 5 cols tracker), Full-width on mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full">
        
        {/* Left Column (7 cols): Main Boarding Pass */}
        <div
          className={`lg:col-span-7 w-full bg-white rounded-[24px] border shadow-[0_12px_36px_rgba(36,48,58,0.08)] overflow-hidden transition-all duration-300 ${
            isReady ? 'ring-2 ring-[#256658] border-[#256658]' : 'border-[rgba(36,48,58,0.12)]'
          }`}
        >
          
          {/* Top Half: Green Header when Ready (#256658), Deep Teal when waiting (C3.1.a) */}
          <div
            className="p-6 sm:p-7 text-white transition-colors duration-300"
            style={{
              backgroundColor: isReady ? '#256658' : isReleased ? '#55616D' : '#2F6F62'
            }}
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <span className="text-[12px] font-bold uppercase tracking-wider text-white/80 block">
                  Canteen Boarding Pass
                </span>
                {isReady ? (
                  <div className="text-[26px] sm:text-[32px] font-bold text-white tracking-tight mt-1 leading-tight animate-in fade-in">
                    Ready, collect now
                  </div>
                ) : (
                  <h2 className="text-[22px] sm:text-[24px] font-bold text-white mt-0.5">
                    SlotBite Pickup Pass
                  </h2>
                )}
              </div>
              <span
                className="px-3.5 py-1.5 rounded-full text-[12px] font-bold uppercase tracking-wider shrink-0 shadow-xs"
                style={{
                  backgroundColor: statusBadge.bg,
                  color: statusBadge.text
                }}
              >
                {statusBadge.label}
              </span>
            </div>

            {/* Clear directions to counter (B5) */}
            <div className="mt-3.5 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/15 text-white/95 text-[14px] font-medium max-w-full">
              <MapPin className="w-4 h-4 text-white shrink-0" />
              <span className="truncate sm:overflow-visible">
                Go to <span className="font-bold text-white">{counterLabel}</span> between <span className="font-bold text-white">{(order.slotTime || '').replace(' - ', ' and ')}</span>
              </span>
            </div>
          </div>

          {/* Middle: Huge Token Number, Countdown & QR Code */}
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="space-y-4">
                <div>
                  <span className="text-[12px] font-bold uppercase tracking-wider text-[#55616D] block">
                    Your Token Number
                  </span>
                  {/* HUGE token number in JetBrains Mono 64px bold */}
                  <div
                    className="font-mono text-[56px] sm:text-[64px] font-bold tracking-tight leading-none mt-1"
                    style={{ color: isReady ? '#256658' : '#2F6F62' }}
                  >
                    {order.tokenNumber}
                  </div>
                </div>

                {/* Pickup Deadline & Live Countdown (C2.1) */}
                <div className="rounded-[14px] p-3.5 border border-[rgba(36,48,58,0.08)] bg-[#F8F4EC]/70">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#55616D] block">
                    Pickup Deadline & Countdown
                  </span>
                  <div className="font-mono text-[16px] sm:text-[18px] font-bold text-[#1F2A33] mt-1 flex items-center gap-2 flex-wrap">
                    <Clock className="w-4 h-4 text-[#2F6F62] shrink-0" />
                    {isReleased ? (
                      <span className="text-[#7A2E2E]">Order released — time expired</span>
                    ) : order.status === ORDER_STATUS.COLLECTED ? (
                      <span className="text-[#1D4361]">Order collected</span>
                    ) : (
                      <span>
                        Collect by <span className="text-[#2F6F62]">{collectByHHMM}</span>, {timeLeftStr}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* QR Code and Counter Location Tile (B7) */}
              <div className="flex flex-col items-center justify-center p-4 rounded-[16px] border border-[rgba(36,48,58,0.12)] bg-[#F8F4EC] shrink-0 text-center self-start sm:self-center shadow-2xs">
                <QRCodeSVG value={`SLOTBITE-${order.tokenNumber}`} size={110} />
                <span className="text-[11px] text-[#55616D] font-medium text-center mt-2 max-w-[130px] leading-tight">
                  Quote this number at the counter
                </span>
                <div className="mt-2 pt-2 border-t border-[rgba(36,48,58,0.1)] w-full">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#55616D] block">
                    Counter
                  </span>
                  <span className="text-[16px] font-bold text-[#1F2A33]">
                    {counterLabel}
                  </span>
                </div>
              </div>
            </div>

            {/* Perforated notch cutouts divider */}
            <div className="relative border-t-2 border-dashed border-[rgba(36,48,58,0.16)] my-6 -mx-6 sm:-mx-8">
              <span
                className="absolute -left-3 -top-3 w-6 h-6 rounded-full border-r border-[rgba(36,48,58,0.1)]"
                style={{ backgroundColor: '#F8F4EC' }}
              />
              <span
                className="absolute -right-3 -top-3 w-6 h-6 rounded-full border-l border-[rgba(36,48,58,0.1)]"
                style={{ backgroundColor: '#F8F4EC' }}
              />
            </div>

            {/* Bottom Half: Items ordered, Total paid & Running late button */}
            <div className="space-y-4">
              <div className="space-y-2">
                <span className="text-[12px] font-bold uppercase tracking-wider text-[#55616D] block">
                  Items ordered
                </span>
                <div className="space-y-1 text-[14px]">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-baseline py-0.5">
                      <span className="text-[#1F2A33] font-medium">
                        {item.quantity}× {item.name}
                      </span>
                      <span className="text-[#1F2A33] font-bold">
                        ₹{item.price * item.quantity}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[rgba(36,48,58,0.08)] flex justify-between items-baseline">
                <span className="text-[14px] font-bold text-[#1F2A33]">
                  Total Paid ({order.paymentMethod || 'UPI'})
                </span>
                <span className="text-[20px] font-bold text-[#1F2A33]">
                  ₹{order.totalAmount}
                </span>
              </div>

              {/* Released Warning Banner (C2.4) */}
              {isReleased && (
                <div
                  className="rounded-[16px] p-4 border flex items-start gap-3 mt-4 animate-in fade-in"
                  style={{
                    backgroundColor: '#F4D3D3',
                    borderColor: '#E7AFAF',
                    color: '#7A2E2E'
                  }}
                >
                  <AlertOctagon className="w-5 h-5 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[14px] font-bold">Order Released</p>
                    <p className="text-[13px] font-medium mt-0.5 leading-snug">
                      Your order was released because it was not collected in time.
                    </p>
                  </div>
                </div>
              )}

              {/* Running late (+5 min) Button (C2.2, C2.3) */}
              {order.status !== ORDER_STATUS.COLLECTED && !isReleased && (
                <div
                  className="rounded-[16px] p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-4"
                  style={{
                    backgroundColor: '#FBE0CF',
                    borderColor: '#F5C7A8'
                  }}
                >
                  <div>
                    <p className="text-[14px] font-bold text-[#8A4B1F]">
                      Class running late?
                    </p>
                    <p className="text-[12px] text-[#8A4B1F]/90 mt-0.5">
                      One extension of 5 minutes. After that the order is released.
                    </p>
                  </div>

                  <button
                    onClick={handleRunningLate}
                    disabled={order.lateExtended}
                    className={`h-11 px-4 rounded-[12px] font-bold text-[13px] whitespace-nowrap shrink-0 transition-all shadow-xs ${
                      order.lateExtended ? 'cursor-not-allowed opacity-80' : 'hover:scale-102 active:scale-98'
                    }`}
                    style={{
                      backgroundColor: order.lateExtended ? '#FFFFFF' : '#2F6F62',
                      color: order.lateExtended ? '#55616D' : '#FFFFFF'
                    }}
                  >
                    {order.lateExtended ? 'Hold extended' : 'Running late (+5 min)'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Live Status Tracker & Receipt */}
        <div className="lg:col-span-5 w-full space-y-5">
          
          {/* Celebration Banner when Ready (C3.1.a) */}
          {isReady && (
            <div
              className="rounded-[20px] p-5 border shadow-sm animate-in fade-in"
              style={{
                backgroundColor: '#DCEBE0',
                borderColor: '#BCD5C3',
                color: '#24523F'
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                  style={{ backgroundColor: '#256658', color: '#FFFFFF' }}
                >
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-[16px] font-bold">
                    Ready, collect now!
                  </h3>
                  <p className="text-[13px] opacity-90">
                    Quote your token <span className="font-mono font-bold">{order.tokenNumber}</span> at {counterLabel} to collect.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 4-Step Vertical Progress Tracker */}
          <div className="bg-white rounded-[20px] p-6 border border-[rgba(36,48,58,0.1)] shadow-[0_6px_24px_rgba(36,48,58,0.06)] space-y-4">
            <h3 className="text-[16px] font-bold text-[#1F2A33]">
              Live Order Tracker
            </h3>

            <div className="space-y-6 pt-2">
              {steps.map((st, idx) => {
                const isPassed = idx < currentStepIdx;
                const isCurrent = idx === currentStepIdx;

                return (
                  <div key={st.key} className="flex items-start gap-4 relative">
                    {/* Step connecting vertical line */}
                    {idx < steps.length - 1 && (
                      <div
                        className="absolute left-[17px] top-[34px] bottom-[-22px] w-[2px]"
                        style={{
                          backgroundColor: isPassed ? '#2F6F62' : 'rgba(36,48,58,0.12)'
                        }}
                      />
                    )}

                    {/* Step Icon Circle */}
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 z-10 transition-all"
                      style={{
                        backgroundColor: isPassed
                          ? '#2F6F62'
                          : isCurrent
                          ? '#FBE0CF'
                          : '#F8F4EC',
                        color: isPassed
                          ? '#FFFFFF'
                          : isCurrent
                          ? '#8A4B1F'
                          : '#7E8B97',
                        border: isCurrent ? '2px solid #2F6F62' : '1px solid rgba(36,48,58,0.1)'
                      }}
                    >
                      {isPassed ? (
                        <Check className="w-4 h-4 text-white" strokeWidth={3} />
                      ) : (
                        <span className="font-bold text-[13px]">{idx + 1}</span>
                      )}
                    </div>

                    <div>
                      <p
                        className={`text-[15px] leading-tight ${
                          isCurrent || isPassed ? 'font-bold text-[#1F2A33]' : 'font-medium text-[#7E8B97]'
                        }`}
                      >
                        {st.label}
                      </p>
                      <p className="text-[13px] text-[#55616D] mt-0.5">
                        {st.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Receipt Info Card */}
          <div className="bg-white rounded-[20px] p-5 border border-[rgba(36,48,58,0.1)] shadow-[0_6px_24px_rgba(36,48,58,0.06)] space-y-2 text-[13px]">
            <div className="flex justify-between text-[#55616D]">
              <span>Order Reference</span>
              <span className="font-mono text-[#1F2A33]">{order.id}</span>
            </div>
            <div className="flex justify-between text-[#55616D]">
              <span>Placed At</span>
              <span className="text-[#1F2A33]">{new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <div className="flex justify-between text-[#55616D]">
              <span>Student</span>
              <span className="text-[#1F2A33] font-medium">{order.studentName} ({order.studentPhone})</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
