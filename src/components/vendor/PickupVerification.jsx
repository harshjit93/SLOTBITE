import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertOctagon,
  Sparkles,
  ArrowRight,
  PackageCheck
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { useResearch } from '../../context/ResearchContext';
import { ORDER_STATUS } from '../../types';

export function PickupVerification() {
  const { orders, verifyAndCollectToken } = useAppState();
  const { logEvent } = useResearch();

  const [tokenInput, setTokenInput] = useState('');
  const [verificationResult, setVerificationResult] = useState(null);

  const readyOrders = orders.filter(o => o.status === ORDER_STATUS.READY);

  const handleVerify = (tokenToTest) => {
    const query = (tokenToTest || tokenInput || '').trim();
    if (!query) return;

    const result = verifyAndCollectToken(query);
    setVerificationResult(result);

    logEvent('TOKEN_VERIFICATION_ATTEMPT', {
      role: 'vendor',
      tokenNumber: query,
      description: `Verified token "${query}"`,
      metadata: { success: result.success, error: result.error || null }
    });

    if (result.success) {
      setTokenInput('');
    }
  };

  const handleTokenPillClick = (tokenNumber) => {
    // Tapping a ready token chip fills the box AND verifies in one tap (B7)
    setTokenInput(tokenNumber);
    handleVerify(tokenNumber);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Search & Verification Input */}
      <div
        className="rounded-[20px] p-6 sm:p-8 border border-[rgba(36,48,58,0.1)] shadow-[0_6px_24px_rgba(36,48,58,0.06)] text-center space-y-5"
        style={{ backgroundColor: '#FFFFFF' }}
      >
        <div>
          <h2 className="text-[24px] font-bold text-[#1F2A33]">
            Counter pickup verification
          </h2>
          <p className="text-[15px] text-[#4A5560] mt-1">
            Enter the student's token number or tap a ready token to verify handover
          </p>
        </div>

        {/* Input Bar */}
        <div className="flex items-stretch gap-2.5 max-w-md mx-auto">
          <input
            type="text"
            placeholder="Enter token number (e.g. C-21)"
            value={tokenInput}
            onChange={(e) => {
              setTokenInput(e.target.value.toUpperCase());
              if (verificationResult) setVerificationResult(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleVerify();
            }}
            className="flex-1 px-4 py-3 min-h-[48px] text-[16px] font-pass-mono font-mono font-bold uppercase rounded-[14px] border border-[rgba(36,48,58,0.16)] bg-[#F8F4EC] text-[#1F2A33] focus:outline-none focus:border-[#2F6F62]"
          />
          <button
            onClick={() => handleVerify()}
            disabled={!tokenInput.trim()}
            className={`btn-teal-primary px-6 py-3 min-h-[48px] text-white font-bold text-[15px] rounded-[14px] transition-all shadow-xs flex items-center gap-2 shrink-0 ${
              !tokenInput.trim() ? 'opacity-50 cursor-not-allowed' : 'hover:scale-102 active:scale-98'
            }`}
            style={{ backgroundColor: '#2F6F62', color: '#FFFFFF' }}
          >
            <span>Verify</span>
            <ArrowRight className="w-4 h-4 text-white" strokeWidth={2.5} />
          </button>
        </div>

        {/* Ready tokens quick tap pills (Tap to verify in one tap - B7) */}
        {readyOrders.length > 0 && (
          <div className="pt-4 border-t border-[rgba(36,48,58,0.08)]">
            <span className="text-[13px] font-bold text-[#4A5560] block mb-2.5">
              Ready at counter (tap token to verify handover in 1 tap):
            </span>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {readyOrders.map((ro) => {
                const isSelected = tokenInput === ro.tokenNumber;
                return (
                  <button
                    key={ro.id}
                    type="button"
                    onClick={() => handleTokenPillClick(ro.tokenNumber)}
                    className="min-h-[40px] px-4 py-2 rounded-full border text-[14px] font-pass-mono font-mono font-bold transition-all flex items-center gap-1.5 shadow-2xs hover:scale-105 active:scale-95"
                    style={
                      isSelected
                        ? {
                            backgroundColor: '#2F6F62',
                            borderColor: '#2F6F62',
                            color: '#FFFFFF'
                          }
                        : {
                            backgroundColor: '#DCEBE0',
                            borderColor: '#BCD5C3',
                            color: '#24523F'
                          }
                    }
                    title={`Click to verify ${ro.tokenNumber} in 1 tap`}
                  >
                    <Sparkles className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-[#2F6F62]'}`} />
                    <span>{ro.tokenNumber}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Verification Result Banner (B7 clear "Handed over" confirmation) */}
      {verificationResult && (
        <div
          className={`rounded-[20px] p-6 border shadow-[0_6px_24px_rgba(36,48,58,0.06)] animate-in fade-in duration-150 ${
            verificationResult.success
              ? 'border-[#BCD5C3]'
              : 'border-[#E7AFAF]'
          }`}
          style={{
            backgroundColor: verificationResult.success ? '#DCEBE0' : '#F4D3D3',
            color: verificationResult.success ? '#24523F' : '#7A2E2E'
          }}
        >
          <div className="flex items-start gap-4">
            {verificationResult.success ? (
              <CheckCircle2 className="w-8 h-8 text-[#2F6F62] shrink-0 mt-0.5" strokeWidth={2} />
            ) : (
              <AlertOctagon className="w-8 h-8 text-[#7A2E2E] shrink-0 mt-0.5" strokeWidth={2} />
            )}

            <div className="flex-1 space-y-2">
              <div className="flex items-baseline justify-between">
                <h3 className="text-[20px] font-bold">
                  {verificationResult.success
                    ? 'Handed over: Token verified ✓'
                    : 'Verification Failed'}
                </h3>
                {verificationResult.order && (
                  <span className="font-pass-mono font-mono font-bold text-[22px]">
                    {verificationResult.order.tokenNumber}
                  </span>
                )}
              </div>

              {verificationResult.success ? (
                <div>
                  <p className="text-[15px] font-medium text-[#24523F]">
                    Order successfully handed over to <strong>{verificationResult.order.studentName}</strong>.
                  </p>
                  <div className="mt-3 p-3.5 bg-white/80 rounded-[12px] text-[14px] space-y-1.5 border border-[#BCD5C3]">
                    {verificationResult.order.items.map((i, idx) => (
                      <div key={idx} className="flex justify-between font-semibold text-[#1F2A33]">
                        <span>{i.quantity}× {i.name}</span>
                        <span>₹{i.price * i.quantity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-[15px] font-medium">
                  {verificationResult.message || 'Token not found or already collected.'}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
