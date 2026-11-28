import React, { useState } from 'react';
import {
  FlaskConical,
  X,
  ClockAlert
} from 'lucide-react';
import { useResearch } from '../../context/ResearchContext';
import { useAppState } from '../../context/AppStateContext';
import { EventLogModal } from './EventLogModal';
import { ObservationCounter } from './ObservationCounter';

export function TestModeHud() {
  const { testModeActive, setTestModeActive, eventLogs } = useResearch();
  const { activeOrderId, simulateHoldExpiry, orders } = useAppState();
  const [showEventModal, setShowEventModal] = useState(false);
  const [showObsModal, setShowObsModal] = useState(false);

  if (!testModeActive) return null;

  const currentOrder = orders.find(o => o.id === activeOrderId) || orders[0];

  return (
    <>
      {/* Floating research dock */}
      <aside aria-label="Research HUD" className="fixed bottom-4 right-4 z-50 bg-ink text-white rounded-card p-2.5 px-4 shadow-float flex items-center gap-3 text-xs animate-in slide-in-from-bottom duration-150">
        <div className="flex items-center gap-1.5">
          <FlaskConical className="w-4 h-4 text-powder" strokeWidth={1.75} />
          <span className="font-bold">Research Mode</span>
        </div>

        <div className="h-3 w-px bg-white/20" />

        <button
          onClick={() => setShowEventModal(true)}
          className="hover:text-powder transition-colors font-medium"
        >
          Logs ({eventLogs.length})
        </button>

        <button
          onClick={() => setShowObsModal(true)}
          className="hover:text-powder transition-colors font-medium"
        >
          Observation counter
        </button>

        {currentOrder && currentOrder.status !== 'COLLECTED' && currentOrder.status !== 'RELEASED' && (
          <button
            onClick={() => simulateHoldExpiry(currentOrder.id)}
            className="hover:text-[#F3C9B5] transition-colors font-bold text-[#F3C9B5]"
            title="Expire hold now (sets status to Released)"
          >
            Expire hold
          </button>
        )}

        <button
          onClick={() => setTestModeActive(false)}
          className="p-1 hover:text-rose transition-colors ml-1"
          title="Close HUD"
        >
          <X className="w-3.5 h-3.5" strokeWidth={1.75} />
        </button>
      </aside>

      <EventLogModal
        isOpen={showEventModal}
        onClose={() => setShowEventModal(false)}
      />

      {showObsModal && (
        <ObservationCounter onClose={() => setShowObsModal(false)} />
      )}
    </>
  );
}
