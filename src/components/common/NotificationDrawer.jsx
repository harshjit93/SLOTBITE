import React from 'react';
import { X, Bell, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';

export function NotificationDrawer({ isOpen, onClose, onSelectOrder }) {
  const { notifications } = useAppState();

  if (!isOpen) return null;

  // Sort newest first (C3.1.d)
  const sortedNotifications = [...notifications].sort((a, b) => {
    const timeA = a.timestamp || (a.createdAt ? new Date(a.createdAt).getTime() : 0);
    const timeB = b.timestamp || (b.createdAt ? new Date(b.createdAt).getTime() : 0);
    return timeB - timeA;
  });

  // Real relative time formatter (C3.1.d)
  const formatTime = (notif) => {
    const ts = notif.timestamp || (notif.createdAt ? new Date(notif.createdAt).getTime() : null);
    if (!ts) return notif.time || 'Just now';

    const diffMs = Date.now() - ts;
    const diffMin = Math.floor(diffMs / (60 * 1000));
    const diffHours = Math.floor(diffMin / 60);

    if (diffMin < 1) return 'Just now';
    if (diffMin === 1) return '1 min ago';
    if (diffMin < 60) return `${diffMin} min ago`;

    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div 
      className="fixed inset-0 z-50 overflow-hidden bg-ink/50 backdrop-blur-xs flex justify-end animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-sm bg-white h-full shadow-float border-l border-border-subtle flex flex-col animate-in slide-in-from-right duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="p-4 px-5 border-b border-border-subtle flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#2F6F62]" strokeWidth={1.75} />
            <h3 className="font-bold text-[#1F2A33] text-sm">Notifications</h3>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onClose) onClose();
            }}
            className="p-1.5 text-[#55616D] hover:text-[#1F2A33] rounded-[10px] hover:bg-[#F8F4EC] transition-colors"
            aria-label="Close notifications"
          >
            <X className="w-5 h-5 text-[#1F2A33]" strokeWidth={2} />
          </button>
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {sortedNotifications.length === 0 ? (
            <div className="text-center py-16 text-[#55616D]">
              <p className="text-sm font-semibold text-[#1F2A33]">No new notifications</p>
            </div>
          ) : (
            sortedNotifications.map((notif) => {
              const isReady = notif.type === 'ready';
              const isWarning = notif.type === 'warning';

              return (
                <div
                  key={notif.id}
                  className={`p-3.5 rounded-card border transition-smooth ${
                    isReady
                      ? 'bg-sage border-sage-border text-[#1F2A33]'
                      : isWarning
                      ? 'bg-rose border-rose-border text-[#7A2E2E]'
                      : 'bg-cream border-border-subtle text-[#1F2A33]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-bold truncate">{notif.title}</h4>
                    <span className="text-[11px] text-[#55616D] font-medium shrink-0">
                      {formatTime(notif)}
                    </span>
                  </div>
                  <p className="text-xs text-[#55616D] mt-1 leading-relaxed font-medium">
                    {notif.message}
                  </p>

                  {notif.orderId && onSelectOrder && (
                    <button
                      onClick={() => {
                        onSelectOrder(notif.orderId);
                        onClose();
                      }}
                      className="mt-2 text-xs font-bold text-[#2F6F62] hover:underline flex items-center gap-1"
                    >
                      <span>View token pass</span>
                      <ArrowRight className="w-3 h-3" strokeWidth={1.75} />
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
