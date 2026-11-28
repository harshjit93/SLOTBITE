import React, { useState } from 'react';
import {
  Sliders,
  PauseCircle,
  PlayCircle,
  Zap,
  CheckCircle2
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { useResearch } from '../../context/ResearchContext';

export function CapacityControl() {
  const { settings, updateSettings } = useAppState();
  const { logEvent } = useResearch();

  const [pauseReasonInput, setPauseReasonInput] = useState(
    settings.pauseReason || 'Heavy counter rush — clearing existing queue for 10 minutes.'
  );

  const slotCapacityOptions = [4, 6, 8, 10, 12, 16];

  const handleCapacityChange = (cap) => {
    updateSettings({ maxOrdersPerSlot: cap });
    logEvent('CAPACITY_LIMIT_CHANGED', {
      role: 'vendor',
      description: `Set max orders per slot to ${cap}`
    });
  };

  const handleTogglePause = () => {
    const nextPaused = !settings.isPaused;
    updateSettings({
      isPaused: nextPaused,
      pauseReason: nextPaused ? pauseReasonInput : ''
    });
    logEvent('PREORDERS_PAUSE_TOGGLED', {
      role: 'vendor',
      description: `Pre-orders ${nextPaused ? 'paused' : 'resumed'}`
    });
  };

  const handleToggleRush = () => {
    const nextRush = !settings.rushMode;
    const newLimit = nextRush ? 6 : 8;
    updateSettings({
      rushMode: nextRush,
      maxOrdersPerSlot: newLimit
    });
    logEvent('RUSH_MODE_TOGGLED', {
      role: 'vendor',
      description: `Rush mode ${nextRush ? 'ON' : 'OFF'} (${newLimit} orders/slot)`
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5 text-[15px]">
      <div>
        <h2 className="text-[24px] font-bold text-[#1F2A33]">
          Kitchen capacity & controls
        </h2>
        <p className="text-[15px] text-[#4A5560] mt-1">
          Control order intake limits and handle peak counter rush
        </p>
      </div>

      {/* Emergency Pause & Rush Controls */}
      <div className={`p-5 rounded-[20px] border transition-all shadow-[0_6px_24px_rgba(36,48,58,0.06)] ${
        settings.isPaused ? 'bg-[#F4D3D3]/40 border-[#E7AFAF]' : 'bg-white border-[rgba(36,48,58,0.1)]'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-[17px] font-bold text-[#1F2A33]">
              {settings.isPaused ? 'Pre-orders paused' : 'Accepting pre-orders'}
            </h3>
            <p className="text-[14px] text-[#4A5560] mt-0.5">
              {settings.isPaused
                ? 'Students are informed that orders are on hold.'
                : 'Orders are flowing into 5-minute slots.'}
            </p>
            {/* Rush mode explainer line (B9) */}
            <p className="text-[13px] text-[#2F6F62] font-semibold mt-1">
              Rush mode lowers the limit by 2 per slot
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Rush mode button with label matching highlighted limit (B9) */}
            <button
              onClick={handleToggleRush}
              className={`h-12 min-h-[48px] px-4 rounded-[14px] text-[14px] font-bold transition-all shadow-xs flex items-center gap-1.5 ${
                settings.rushMode
                  ? 'border border-[#F5C7A8]'
                  : 'border border-[rgba(36,48,58,0.12)] hover:bg-[#F8F4EC]'
              }`}
              style={{
                backgroundColor: settings.rushMode ? '#FBE0CF' : '#FFFFFF',
                color: settings.rushMode ? '#8A4B1F' : '#1F2A33'
              }}
            >
              <Zap className="w-4 h-4" />
              <span>Rush mode ({settings.rushMode ? 'On · 6/slot' : 'Off · 8/slot'})</span>
            </button>

            <button
              onClick={handleTogglePause}
              className={`h-12 min-h-[48px] px-5 rounded-[14px] text-[14px] font-bold transition-all shadow-xs flex items-center justify-center ${
                settings.isPaused
                  ? 'btn-teal-primary text-white hover:scale-102'
                  : 'bg-[#F4D3D3] text-[#7A2E2E] border border-[#E7AFAF] hover:bg-[#F4D3D3]/80'
              }`}
              style={settings.isPaused ? { backgroundColor: '#2F6F62', color: '#FFFFFF' } : {}}
            >
              {settings.isPaused ? 'Resume orders' : 'Emergency pause'}
            </button>
          </div>
        </div>
      </div>

      {/* Orders Per 5-Minute Slot Limit */}
      <div className="bg-white rounded-[20px] p-5 border border-[rgba(36,48,58,0.1)] shadow-[0_6px_24px_rgba(36,48,58,0.06)] space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-[16px] font-bold text-[#1F2A33]">
              Orders per 5-minute slot limit
            </h3>
            <p className="text-[14px] text-[#4A5560] mt-0.5">
              Slots reaching this capacity are automatically marked full
            </p>
          </div>
          <span
            className="text-[15px] font-bold px-3 py-1.5 rounded-full border"
            style={{
              backgroundColor: '#F8F4EC',
              borderColor: 'rgba(36,48,58,0.12)',
              color: '#1F2A33'
            }}
          >
            {settings.maxOrdersPerSlot} / slot
          </span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
          {slotCapacityOptions.map((cap) => {
            const isSelected = settings.maxOrdersPerSlot === cap;
            return (
              <button
                key={cap}
                onClick={() => handleCapacityChange(cap)}
                className={`h-12 min-h-[48px] rounded-[14px] text-[15px] font-bold border transition-all ${
                  isSelected
                    ? 'btn-teal-primary shadow-xs ring-2 ring-[#2F6F62]/20'
                    : 'bg-white border-[rgba(36,48,58,0.12)] text-[#1F2A33] hover:bg-[#F8F4EC]'
                }`}
                style={
                  isSelected
                    ? { backgroundColor: '#2F6F62', color: '#FFFFFF', borderColor: '#2F6F62' }
                    : { backgroundColor: '#FFFFFF', color: '#1F2A33' }
                }
              >
                {cap}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
