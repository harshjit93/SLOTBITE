import React from 'react';
import { Plus, Minus, Users } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';

export function WalkInCounter() {
  const { settings, adjustWalkInCount, orders } = useAppState();

  const walkIns = settings.walkInCount || 0;
  const preOrdersCount = orders.length;
  const total = walkIns + preOrdersCount;

  return (
    <div className="max-w-md mx-auto space-y-6">
      <div className="bg-surface rounded-card p-6 border border-border-subtle shadow-card text-center space-y-4">
        <div>
          <h2 className="text-xl font-bold text-ink">
            Walk-in counter
          </h2>
          <p className="text-sm text-ink-muted mt-0.5">
            Log walk-up students so the kitchen tracks total counter demand
          </p>
        </div>

        {/* Large Count */}
        <div className="p-6 rounded-card bg-cream max-w-xs mx-auto">
          <span className="text-xs font-semibold text-ink-muted uppercase tracking-wider block">
            Walk-ins logged today
          </span>
          <div className="text-5xl font-black text-ink mt-1">
            {walkIns}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => adjustWalkInCount(-1)}
            disabled={walkIns <= 0}
            className="w-12 h-12 rounded-btn bg-cream hover:bg-border-subtle text-ink flex items-center justify-center text-lg disabled:opacity-40 transition-colors"
          >
            <Minus className="w-5 h-5" strokeWidth={1.75} />
          </button>

          <button
            onClick={() => adjustWalkInCount(1)}
            className="px-6 h-12 rounded-btn bg-teal hover:bg-teal-hover active:bg-teal-active text-white font-bold text-sm transition-smooth flex items-center gap-2 shadow-card"
          >
            <Plus className="w-4 h-4" strokeWidth={1.75} />
            <span>+1 Walk-in</span>
          </button>

          <button
            onClick={() => adjustWalkInCount(5)}
            className="px-4 h-12 rounded-btn bg-cream hover:bg-peach text-peach-text font-bold text-xs transition-colors"
          >
            +5 Batch
          </button>
        </div>
      </div>

      {/* Traffic Summary */}
      <div className="bg-surface rounded-card p-4 border border-border-subtle shadow-card flex justify-around text-center text-xs">
        <div>
          <span className="text-ink-muted block">Pre-orders</span>
          <span className="text-lg font-bold text-ink mt-0.5 block">{preOrdersCount}</span>
        </div>
        <div className="w-px bg-border-subtle" />
        <div>
          <span className="text-ink-muted block">Walk-ins</span>
          <span className="text-lg font-bold text-ink mt-0.5 block">{walkIns}</span>
        </div>
        <div className="w-px bg-border-subtle" />
        <div>
          <span className="text-ink-muted block">Total served</span>
          <span className="text-lg font-bold text-teal mt-0.5 block">{total}</span>
        </div>
      </div>
    </div>
  );
}
