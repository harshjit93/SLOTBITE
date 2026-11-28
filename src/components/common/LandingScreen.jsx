import React from 'react';
import {
  GraduationCap,
  Store,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';

export function LandingScreen({ onSelectRole }) {
  return (
    <div className="min-h-[80vh] flex flex-col justify-center max-w-[920px] mx-auto px-4 py-8">
      {/* Brand Hero */}
      <div className="text-center max-w-lg mx-auto mb-8">
        <div className="flex items-center justify-center gap-2 mb-2">
          <span
            className="w-3.5 h-3.5 rounded-full shrink-0"
            style={{ backgroundColor: '#2F6F62' }}
          />
          <h1
            className="text-[32px] sm:text-[38px] font-bold tracking-tight"
            style={{ color: '#2F6F62' }}
          >
            SlotBite
          </h1>
        </div>
        <p className="text-[15px] text-[#55616D] leading-relaxed font-medium">
          Pre-order food for upcoming class breaks and collect with a digital boarding pass token.
        </p>
      </div>

      {/* Two Clear Role Entries */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Student Entry */}
        <div
          onClick={() => onSelectRole('student')}
          className="rounded-[20px] p-6 sm:p-7 border border-[rgba(36,48,58,0.1)] shadow-[0_6px_24px_rgba(36,48,58,0.06)] hover:shadow-[0_12px_36px_rgba(36,48,58,0.1)] transition-all cursor-pointer flex flex-col justify-between"
          style={{ backgroundColor: '#FFFFFF' }}
        >
          <div>
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center mb-4 shadow-2xs"
              style={{ backgroundColor: '#DCEBE0', color: '#2F6F62' }}
            >
              <GraduationCap className="w-6 h-6 text-[#2F6F62]" strokeWidth={2} />
            </div>

            <h2 className="text-[22px] font-bold text-[#1F2A33]">
              I'm a student
            </h2>
            <p className="text-[13px] text-[#55616D] mt-1 leading-relaxed font-medium">
              Order during class, reserve a 5-minute pickup window, and skip the counter crowd.
            </p>

            <div className="mt-6 space-y-2.5 text-[13px] text-[#1F2A33] font-semibold">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#2F6F62] shrink-0" strokeWidth={2} />
                <span>Class break timetable & slot picker</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#2F6F62] shrink-0" strokeWidth={2} />
                <span>Boarding pass pickup token</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#2F6F62] shrink-0" strokeWidth={2} />
                <span>Running late +5 min hold button</span>
              </div>
            </div>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelectRole('student');
            }}
            className="btn-teal-primary mt-8 w-full h-12 text-white font-bold text-[14px] rounded-[14px] transition-all flex items-center justify-center gap-2 shadow-xs"
            style={{ backgroundColor: '#2F6F62', color: '#FFFFFF' }}
          >
            <span>Continue as student</span>
            <ArrowRight className="w-4 h-4 text-white" strokeWidth={2.5} />
          </button>
        </div>

        {/* Vendor Entry */}
        <div
          onClick={() => onSelectRole('vendor')}
          className="rounded-[20px] p-6 sm:p-7 border border-[rgba(36,48,58,0.1)] shadow-[0_6px_24px_rgba(36,48,58,0.06)] hover:shadow-[0_12px_36px_rgba(36,48,58,0.1)] transition-all cursor-pointer flex flex-col justify-between"
          style={{ backgroundColor: '#FFFFFF' }}
        >
          <div>
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center mb-4 shadow-2xs"
              style={{ backgroundColor: '#FBE0CF', color: '#8A4B1F' }}
            >
              <Store className="w-6 h-6 text-[#2F6F62]" strokeWidth={2} />
            </div>

            <h2 className="text-[22px] font-bold text-[#1F2A33]">
              I'm a vendor
            </h2>
            <p className="text-[13px] text-[#55616D] mt-1 leading-relaxed font-medium">
              Cook in batches with aggregated prep lists and verify token handovers quickly.
            </p>

            <div className="mt-6 space-y-2.5 text-[13px] text-[#1F2A33] font-semibold">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#2F6F62] shrink-0" strokeWidth={2} />
                <span>Aggregated batch cooklist per slot</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#2F6F62] shrink-0" strokeWidth={2} />
                <span>Token verification & duplicate prevention</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#2F6F62] shrink-0" strokeWidth={2} />
                <span>Rush mode & slot capacity limits</span>
              </div>
            </div>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelectRole('vendor');
            }}
            className="btn-teal-primary mt-8 w-full h-12 text-white font-bold text-[14px] rounded-[14px] transition-all flex items-center justify-center gap-2 shadow-xs"
            style={{ backgroundColor: '#2F6F62', color: '#FFFFFF' }}
          >
            <span>Open vendor board</span>
            <ArrowRight className="w-4 h-4 text-white" strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </div>
  );
}
