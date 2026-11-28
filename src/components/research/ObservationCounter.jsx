import React, { useState } from 'react';
import {
  Download,
  Plus,
  Trash2,
  X,
  BookOpen
} from 'lucide-react';
import { useResearch } from '../../context/ResearchContext';

export function ObservationCounter({ isOpen = true, onClose }) {
  const { observations, addObservation, deleteObservation, exportObservationsCsv } = useResearch();

  const [form, setForm] = useState({
    breakName: 'Morning Recess (Trial with SlotBite)',
    queueLength: 4,
    servedPerMin: 4.6,
    avgWaitMinutes: 1.2,
    notes: 'Token pickup desk separate from walk-ins. Zero shouting.'
  });

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    addObservation({
      breakName: form.breakName,
      queueLength: Number(form.queueLength),
      servedPerMin: Number(form.servedPerMin),
      avgWaitMinutes: Number(form.avgWaitMinutes),
      notes: form.notes
    });
    setForm({
      ...form,
      notes: ''
    });
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F2A33]/50 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-2xl rounded-[20px] border border-[rgba(36,48,58,0.1)] overflow-hidden max-h-[85vh] flex flex-col animate-in zoom-in-95 duration-150"
        style={{
          backgroundColor: '#FFFFFF',
          boxShadow: '0 12px 36px rgba(36, 48, 58, 0.15)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 px-5 border-b border-[rgba(36,48,58,0.08)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-4 h-4 text-[#2F6F62]" strokeWidth={2} />
            <h2 className="text-[16px] font-bold text-[#1F2A33]">
              Canteen field observation counter
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={exportObservationsCsv}
              className="btn-teal-primary px-3 py-1.5 text-white text-[12px] font-bold rounded-[10px] transition-all flex items-center gap-1.5 shadow-xs"
              style={{ backgroundColor: '#2F6F62', color: '#FFFFFF' }}
            >
              <Download className="w-3.5 h-3.5 text-white" strokeWidth={2} />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (onClose) onClose();
              }}
              className="p-1.5 text-[#55616D] hover:text-[#1F2A33] rounded-[10px] hover:bg-[#F8F4EC] transition-colors"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" strokeWidth={2} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* New Observation Form */}
          <form
            onSubmit={handleSubmit}
            className="rounded-[16px] p-4 space-y-3 text-[13px] border border-[rgba(36,48,58,0.08)]"
            style={{ backgroundColor: '#F8F4EC' }}
          >
            <span className="font-bold text-[#1F2A33] block">Log new observation sample</span>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <div className="sm:col-span-2">
                <label className="text-[#55616D] text-[11px] font-semibold block mb-1">Break name / condition</label>
                <input
                  type="text"
                  value={form.breakName}
                  onChange={(e) => setForm({ ...form, breakName: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-[10px] border border-[rgba(36,48,58,0.12)] bg-white text-[#1F2A33] text-[13px] focus:outline-none focus:border-[#2F6F62]"
                  required
                />
              </div>

              <div>
                <label className="text-[#55616D] text-[11px] font-semibold block mb-1">Queue count</label>
                <input
                  type="number"
                  value={form.queueLength}
                  onChange={(e) => setForm({ ...form, queueLength: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-[10px] border border-[rgba(36,48,58,0.12)] bg-white text-[#1F2A33] text-[13px] font-bold focus:outline-none focus:border-[#2F6F62]"
                  required
                />
              </div>

              <div>
                <label className="text-[#55616D] text-[11px] font-semibold block mb-1">Served/min</label>
                <input
                  type="number"
                  step="0.1"
                  value={form.servedPerMin}
                  onChange={(e) => setForm({ ...form, servedPerMin: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-[10px] border border-[rgba(36,48,58,0.12)] bg-white text-[#1F2A33] text-[13px] font-bold focus:outline-none focus:border-[#2F6F62]"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <div>
                <label className="text-[#55616D] text-[11px] font-semibold block mb-1">Avg wait (min)</label>
                <input
                  type="number"
                  step="0.1"
                  value={form.avgWaitMinutes}
                  onChange={(e) => setForm({ ...form, avgWaitMinutes: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-[10px] border border-[rgba(36,48,58,0.12)] bg-white text-[#1F2A33] text-[13px] font-bold focus:outline-none focus:border-[#2F6F62]"
                  required
                />
              </div>

              <div className="sm:col-span-3">
                <label className="text-[#55616D] text-[11px] font-semibold block mb-1">Contextual observation notes</label>
                <input
                  type="text"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="e.g. Counter was calm, students collected food in 30 seconds."
                  className="w-full px-3 py-1.5 rounded-[10px] border border-[rgba(36,48,58,0.12)] bg-white text-[#1F2A33] text-[13px] focus:outline-none focus:border-[#2F6F62]"
                />
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                className="btn-teal-primary px-4 py-2 text-white font-bold text-[13px] rounded-[12px] transition-all shadow-xs flex items-center gap-1.5"
                style={{ backgroundColor: '#2F6F62', color: '#FFFFFF' }}
              >
                <Plus className="w-3.5 h-3.5 text-white" strokeWidth={2} />
                <span>Save observation</span>
              </button>
            </div>
          </form>

          {/* Observations List */}
          <div className="space-y-2">
            <span className="text-[12px] font-bold text-[#1F2A33] uppercase tracking-wider block">
              Recorded samples ({observations.length})
            </span>

            {observations.map((obs) => (
              <div
                key={obs.id}
                className="p-3.5 rounded-[14px] border border-[rgba(36,48,58,0.08)] flex items-center justify-between text-[13px] gap-3 shadow-2xs"
                style={{ backgroundColor: '#FFFFFF' }}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#1F2A33]">{obs.breakName}</span>
                    <span className="text-[11px] text-[#55616D]">
                      {new Date(obs.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  {obs.notes && (
                    <p className="text-[#55616D] text-[12px] mt-0.5 truncate">{obs.notes}</p>
                  )}
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-[#1F2A33]">
                    Queue: <strong>{obs.queueLength}</strong>
                  </span>
                  <span className="font-semibold text-[#2F6F62]">
                    {obs.servedPerMin}/min
                  </span>
                  <span className="text-[#1F2A33]">
                    {obs.avgWaitMinutes}m wait
                  </span>
                  <button
                    onClick={() => deleteObservation(obs.id)}
                    className="p-1.5 text-[#55616D] hover:text-[#7A2E2E] rounded-[8px] hover:bg-[#F4D3D3]/40 transition-colors"
                    title="Delete sample"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
