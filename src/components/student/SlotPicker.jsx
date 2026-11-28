import React, { useEffect, useMemo } from 'react';
import { useAppState } from '../../context/AppStateContext';

export function SlotPicker() {
  const {
    breaks,
    selectedBreakId,
    selectedSlot,
    setSelectedSlot,
    getSlotCapacityInfo,
    getNearestFreeSlot
  } = useAppState();

  const currentBreak = breaks.find(b => b.id === selectedBreakId) || breaks[0];
  const slots = currentBreak ? currentBreak.slots : [];

  // Find the earliest free slot for recommendation
  const recommendedSlot = useMemo(() => {
    if (!slots || slots.length === 0) return null;
    return slots.find(s => !getSlotCapacityInfo(s, selectedBreakId).isFull) || slots[0];
  }, [slots, selectedBreakId, getSlotCapacityInfo]);

  // Auto-select earliest free slot on load/break change
  useEffect(() => {
    if (!slots || slots.length === 0) return;
    const currentCap = getSlotCapacityInfo(selectedSlot, selectedBreakId);
    if (!selectedSlot || currentCap.isFull || !slots.includes(selectedSlot)) {
      const free = getNearestFreeSlot(selectedBreakId, selectedSlot);
      if (free) {
        setSelectedSlot(free);
      } else if (recommendedSlot) {
        setSelectedSlot(recommendedSlot);
      }
    }
  }, [selectedBreakId, slots, selectedSlot, recommendedSlot, getSlotCapacityInfo, getNearestFreeSlot, setSelectedSlot]);

  return (
    <section className="space-y-3">
      {/* Section title with helper and selected window line (B1) */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
        <div>
          <h2 className="text-[18px] font-semibold text-[#1F2A33] tracking-tight">
            Pickup time
          </h2>
          <p className="text-[13px] text-[#55616D] font-medium mt-0.5">
            When will you reach the counter?
          </p>
        </div>
        {selectedSlot && (
          <div className="text-[13px] font-semibold text-[#24523F] bg-[#DCEBE0] px-3 py-1 rounded-full self-start sm:self-auto border border-[#BCD5C3]">
            Collect between {selectedSlot.replace(' - ', ' and ')}
          </div>
        )}
      </div>

      {/* Row of generous time tiles: 88px wide, 64px tall, 14px radius */}
      <div className="flex items-center gap-3 overflow-x-auto pb-2 pt-1 scrollbar-none">
        {slots.map((slot) => {
          const cap = getSlotCapacityInfo(slot, selectedBreakId);
          const isSelected = selectedSlot === slot;
          const isFull = cap.isFull;
          const isRecommended = slot === recommendedSlot && !isFull;
          const displayTime = slot.split(' - ')[0];

          return (
            <button
              key={slot}
              disabled={isFull}
              onClick={() => setSelectedSlot(slot)}
              title={isFull ? 'Slot is full. Please pick another time.' : `Pickup at ${displayTime}`}
              className={`relative w-[88px] h-[64px] rounded-[14px] shrink-0 flex flex-col items-center justify-center transition-all ${
                isFull
                  ? 'bg-white text-[#55616D]/40 cursor-not-allowed opacity-40 border border-[rgba(36,48,58,0.12)]'
                  : isSelected
                  ? 'btn-teal-primary shadow-[0_4px_16px_rgba(47,111,98,0.25)] ring-2 ring-[#2F6F62]/20'
                  : 'bg-white text-[#1F2A33] hover:bg-[#F8F4EC] border border-[rgba(36,48,58,0.12)] shadow-[0_2px_8px_rgba(36,48,58,0.04)]'
              }`}
              style={
                isSelected
                  ? { backgroundColor: '#2F6F62', color: '#FFFFFF', borderColor: '#2F6F62' }
                  : { backgroundColor: '#FFFFFF', color: '#1F2A33' }
              }
            >
              {/* Optional tiny Recommended label */}
              {isRecommended && !isSelected && (
                <span
                  className="absolute -top-2 px-1.5 py-0.2 rounded-full text-[9px] font-bold tracking-tight border uppercase"
                  style={{
                    backgroundColor: '#DCEBE0',
                    color: '#24523F',
                    borderColor: '#BCD5C3'
                  }}
                >
                  Rec
                </span>
              )}

              {/* Time in large 18px bold monospace */}
              <span className="font-pass-mono text-[18px] font-bold leading-none tracking-tight">
                {displayTime}
              </span>

              {/* Status text if full */}
              {isFull ? (
                <span className="text-[10px] font-bold text-[#7A2E2E] mt-1">Full</span>
              ) : (
                /* Slim 3px availability bar along the bottom */
                <div
                  className="absolute bottom-2 left-3 right-3 h-[3px] rounded-full transition-all"
                  style={{
                    backgroundColor: isSelected
                      ? '#FFFFFF'
                      : cap.status === 'filling'
                      ? '#FBE0CF'
                      : '#DCEBE0',
                    border: isSelected ? 'none' : '1px solid rgba(36,48,58,0.1)'
                  }}
                />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
