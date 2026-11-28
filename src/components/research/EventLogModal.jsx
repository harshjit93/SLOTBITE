import React, { useState } from 'react';
import {
  FileText,
  Download,
  X
} from 'lucide-react';
import { useResearch } from '../../context/ResearchContext';

export function EventLogModal({ isOpen, onClose }) {
  const { eventLogs, exportLogsCsv, clearLogs } = useResearch();
  const [filterType, setFilterType] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const filteredLogs = eventLogs.filter((log) => {
    if (filterType !== 'ALL' && log.eventType !== filterType) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchType = log.eventType.toLowerCase().includes(q);
      const matchDesc = log.description.toLowerCase().includes(q);
      const matchToken = (log.tokenNumber || '').toLowerCase().includes(q);
      if (!matchType && !matchDesc && !matchToken) return false;
    }
    return true;
  });

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-3xl bg-surface rounded-card shadow-float border border-border-subtle overflow-hidden max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 px-5 border-b border-border-subtle flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FileText className="w-4 h-4 text-ink" strokeWidth={1.75} />
            <h2 className="text-base font-bold text-ink">
              Event audit logs (Research mode)
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={exportLogsCsv}
              className="px-3 py-1.5 bg-teal hover:bg-teal-hover active:bg-teal-active text-white text-xs font-bold rounded-btn transition-smooth flex items-center gap-1.5 shadow-card"
            >
              <Download className="w-3.5 h-3.5" strokeWidth={1.75} />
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

        {/* Filter Bar */}
        <div className="p-3 px-5 bg-cream border-b border-border-subtle flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {['ALL', 'ORDER_PLACED', 'ORDER_STATUS_CHANGED', 'TOKEN_VERIFICATION_ATTEMPT'].map((ft) => (
              <button
                key={ft}
                onClick={() => setFilterType(ft)}
                className={`px-2.5 py-1 rounded-chip font-semibold transition-smooth ${
                  filterType === ft
                    ? 'btn-teal-primary text-white shadow-xs'
                    : 'bg-white text-ink-muted hover:text-ink'
                }`}
                style={
                  filterType === ft
                    ? { backgroundColor: '#2F6F62', color: '#FFFFFF' }
                    : { backgroundColor: '#FFFFFF' }
                }
              >
                {ft === 'ALL' ? 'All' : ft.replace(/_/g, ' ')}
              </button>
            ))}
          </div>

          <input
            type="text"
            placeholder="Search logs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-2.5 py-1 rounded-chip border border-border-subtle bg-surface text-ink text-xs focus:outline-none"
          />
        </div>

        {/* Logs Table */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {filteredLogs.length === 0 ? (
            <p className="text-center py-12 text-ink-muted text-xs">
              No matching logs. Actions performed in Student or Vendor view will record here.
            </p>
          ) : (
            filteredLogs.map((log) => (
              <div
                key={log.id}
                className="bg-cream rounded-chip p-3 text-xs flex items-baseline justify-between gap-3 border border-border-subtle"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-ink">{log.eventType}</span>
                    <span className="text-[11px] text-ink-muted">({log.role})</span>
                    {log.tokenNumber && (
                      <span className="font-mono font-bold text-ink">{log.tokenNumber}</span>
                    )}
                  </div>
                  <p className="text-ink-muted mt-0.5">{log.description}</p>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[11px] text-ink-muted block font-mono">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                  {log.timeOnTaskSeconds && (
                    <span className="text-[10px] text-teal font-semibold">
                      {log.timeOnTaskSeconds}s
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
