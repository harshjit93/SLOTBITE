import React, { useState, useMemo } from 'react';
import { Clock, Plus, X, Edit3, AlertOctagon } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';

export function BreakSelector() {
  const {
    breaks,
    selectedBreakId,
    setSelectedBreakId,
    user,
    addBreak,
    deleteBreak
  } = useAppState();

  const [isEditOpen, setIsEditOpen] = useState(false);
  const activeBreak = breaks.find(b => b.id === selectedBreakId) || breaks[0];

  const countdownText = useMemo(() => {
    if (!activeBreak) return '';
    try {
      const now = new Date();
      const [bh, bm] = activeBreak.start.split(':').map(Number);
      const breakMins = bh * 60 + bm;
      const nowMins = now.getHours() * 60 + now.getMinutes();
      const diff = breakMins - nowMins;

      if (diff > 0 && diff <= 180) {
        return `in ${diff} min`;
      } else if (diff <= 0 && diff >= -20) {
        return 'now';
      }
      return `${activeBreak.start}–${activeBreak.end}`;
    } catch {
      return `${activeBreak.start}–${activeBreak.end}`;
    }
  }, [activeBreak]);

  const firstName = (user?.name || 'Aarav').split(' ')[0];

  const [customName, setCustomName] = useState('');
  const [customStart, setCustomStart] = useState('11:00');
  const [customEnd, setCustomEnd] = useState('11:15');
  const [breakError, setBreakError] = useState(null);

  const handleCreateBreak = (e) => {
    e.preventDefault();
    if (!customName.trim()) return;
    setBreakError(null);
    const result = addBreak({
      name: customName.trim(),
      start: customStart,
      end: customEnd
    });
    if (result && !result.success) {
      setBreakError(result.error);
      return;
    }
    setCustomName('');
    setBreakError(null);
    setIsEditOpen(false);
  };

  return (
    <section>
      {/* Hero Strip: Single rounded 20px panel with sage tint (#DCEBE0) background */}
      <div
        className="rounded-[20px] p-5 sm:p-6 border border-[#BCD5C3] shadow-[0_6px_24px_rgba(36,48,58,0.06)] flex flex-col lg:flex-row lg:items-center justify-between gap-5"
        style={{ backgroundColor: '#DCEBE0' }}
      >
        {/* Left Side: Greeting & Countdown Pill */}
        <div className="space-y-2">
          <h1 className="text-[22px] sm:text-[28px] font-bold text-[#1F2A33] tracking-tight leading-tight">
            Hi {firstName}, your next break is {activeBreak ? activeBreak.start : 'soon'}
          </h1>
          <div className="flex items-center gap-2">
            <div
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[13px] font-semibold border shadow-xs"
              style={{
                backgroundColor: '#FFFFFF',
                borderColor: '#BCD5C3',
                color: '#24523F'
              }}
            >
              <Clock className="w-3.5 h-3.5 text-[#2F6F62]" strokeWidth={2} />
              <span>{activeBreak ? activeBreak.name : 'Next Break'}</span>
              <span className="text-[#55616D]">·</span>
              <span className="font-bold">{countdownText}</span>
            </div>
          </div>
        </div>

        {/* Right Side: Horizontal Row of Break Chips + Edit button */}
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none shrink-0">
          {breaks.map((b) => {
            const isSelected = b.id === selectedBreakId;
            return (
              <button
                key={b.id}
                onClick={() => setSelectedBreakId(b.id)}
                className={`h-[44px] px-4 rounded-[14px] text-[14px] whitespace-nowrap transition-all shrink-0 flex items-center gap-2 font-semibold ${
                  isSelected
                    ? 'btn-teal-primary shadow-sm ring-2 ring-[#2F6F62]/20'
                    : 'bg-white text-[#1F2A33] border border-[rgba(36,48,58,0.12)] hover:bg-[#F8F4EC]'
                }`}
                style={
                  isSelected
                    ? { backgroundColor: '#2F6F62', color: '#FFFFFF', borderColor: '#2F6F62' }
                    : { backgroundColor: '#FFFFFF', color: '#1F2A33' }
                }
              >
                <span>{b.name}</span>
                <span className={isSelected ? 'text-white/80 font-bold' : 'text-[#55616D] font-medium'}>
                  {b.start}
                </span>
              </button>
            );
          })}

          {/* Far right: "Edit" text button that opens edit drawer */}
          <button
            onClick={() => setIsEditOpen(true)}
            className="text-[13px] font-bold text-[#2F6F62] hover:underline px-2.5 py-1.5 rounded-[10px] hover:bg-[#2F6F62]/10 transition-colors shrink-0 flex items-center gap-1"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit</span>
          </button>
        </div>
      </div>

      {/* Edit Drawer Modal */}
      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in">
          <div
            className="w-full max-w-md rounded-[20px] p-6 border border-[rgba(36,48,58,0.1)] relative"
            style={{
              backgroundColor: '#FFFFFF',
              boxShadow: '0 12px 36px rgba(36, 48, 58, 0.15)'
            }}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[rgba(36,48,58,0.08)]">
              <h2 className="text-[18px] font-bold text-[#1F2A33]">
                Manage Class Breaks
              </h2>
              <button
                onClick={() => setIsEditOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#55616D] hover:bg-[#F8F4EC] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* List of current breaks */}
            <div className="py-4 space-y-2 max-h-60 overflow-y-auto">
              {breaks.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between p-3 rounded-[14px] bg-[#F8F4EC] border border-[rgba(36,48,58,0.08)]"
                >
                  <div>
                    <p className="text-[14px] font-bold text-[#1F2A33]">{b.name}</p>
                    <p className="text-[12px] text-[#55616D]">{b.start} – {b.end}</p>
                  </div>
                  {breaks.length > 1 && (
                    <button
                      onClick={() => deleteBreak(b.id)}
                      className="text-[12px] font-semibold text-[#7A2E2E] hover:underline px-2 py-1"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Add new break form */}
            <form onSubmit={handleCreateBreak} className="pt-3 border-t border-[rgba(36,48,58,0.08)] space-y-3">
              <p className="text-[13px] font-bold text-[#1F2A33]">Add a new break</p>
              {breakError && (
                <div
                  className="p-3 rounded-[12px] border text-[13px] font-medium flex items-start gap-2"
                  style={{
                    backgroundColor: '#F4D3D3',
                    borderColor: '#E7AFAF',
                    color: '#7A2E2E'
                  }}
                >
                  <AlertOctagon className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{breakError}</span>
                </div>
              )}
              <input
                type="text"
                placeholder="Break name (e.g. Lab Recess)"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="w-full h-10 px-3.5 rounded-[12px] border border-[rgba(36,48,58,0.16)] text-[14px] focus:outline-none focus:border-[#2F6F62] bg-white text-[#1F2A33]"
                required
              />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-semibold text-[#55616D]">Start time</label>
                  <input
                    type="time"
                    value={customStart}
                    onChange={(e) => setCustomStart(e.target.value)}
                    className="w-full h-10 px-3 rounded-[12px] border border-[rgba(36,48,58,0.16)] text-[14px] focus:outline-none focus:border-[#2F6F62] bg-white text-[#1F2A33]"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#55616D]">End time</label>
                  <input
                    type="time"
                    value={customEnd}
                    onChange={(e) => setCustomEnd(e.target.value)}
                    className="w-full h-10 px-3 rounded-[12px] border border-[rgba(36,48,58,0.16)] text-[14px] focus:outline-none focus:border-[#2F6F62] bg-white text-[#1F2A33]"
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="px-4 py-2 rounded-[12px] text-[13px] font-semibold text-[#55616D] hover:bg-[#F8F4EC]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-teal-primary px-4 py-2 rounded-[12px] text-[13px] font-bold text-white shadow-xs"
                  style={{ backgroundColor: '#2F6F62', color: '#FFFFFF' }}
                >
                  Add Break
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
