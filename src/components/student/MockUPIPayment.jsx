import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  CheckCircle2,
  AlertOctagon,
  ArrowRight,
  RefreshCw,
  RotateCcw
} from 'lucide-react';
import { playChime } from '../../utils/sound';

export function MockUPIPayment({ amount, orderSummary, onCancel, onSuccess, onFailure, onBackToMenu }) {
  const [selectedApp, setSelectedApp] = useState('GPay');
  const [forceFailure, setForceFailure] = useState(false);
  const [paymentState, setPaymentState] = useState('idle'); // 'idle' | 'processing' | 'failed' | 'success'

  const upiApps = [
    { id: 'GPay', name: 'Google Pay' },
    { id: 'PhonePe', name: 'PhonePe' },
    { id: 'Paytm', name: 'Paytm UPI' },
    { id: 'Cred', name: 'CRED UPI' }
  ];

  const handlePay = () => {
    setPaymentState('processing');

    setTimeout(() => {
      if (forceFailure) {
        playChime('error');
        setPaymentState('failed');
        if (onFailure) {
          onFailure('SIMULATED_PAYMENT_FAILURE');
        }
      } else {
        playChime('success');
        setPaymentState('success');
        const ref = `UPI-${Math.floor(100000 + Math.random() * 900000)}`;
        setTimeout(() => {
          onSuccess(ref, selectedApp);
        }, 900);
      }
    }, 850);
  };

  const handleTryAgain = () => {
    setPaymentState('idle');
  };

  const handleBackToMenu = () => {
    if (onBackToMenu) {
      onBackToMenu();
    } else if (onCancel) {
      onCancel();
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F2A33]/50 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onCancel}
    >
      <div 
        className="w-full max-w-sm rounded-[20px] border border-[rgba(36,48,58,0.1)] overflow-hidden"
        style={{
          backgroundColor: '#FFFFFF',
          boxShadow: '0 12px 36px rgba(36, 48, 58, 0.15)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 px-5 border-b border-[rgba(36,48,58,0.08)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#2F6F62]" strokeWidth={2} />
            <h3 className="text-[14px] font-bold text-[#1F2A33]">Simulated UPI payment</h3>
          </div>
          <button
            onClick={onCancel}
            disabled={paymentState === 'processing'}
            className="p-1 text-[#55616D] hover:text-[#1F2A33] rounded-[8px] hover:bg-[#F8F4EC] transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          {paymentState === 'failed' ? (
            /* Clear Failure State (C1.1) */
            <div className="space-y-4 animate-in fade-in zoom-in-95 duration-150">
              <div
                className="p-5 rounded-[16px] border text-center space-y-3"
                style={{
                  backgroundColor: '#F4D3D3',
                  borderColor: '#E7AFAF',
                  color: '#7A2E2E'
                }}
              >
                <div
                  className="w-12 h-12 rounded-full mx-auto flex items-center justify-center shadow-xs"
                  style={{ backgroundColor: '#FFFFFF', color: '#7A2E2E' }}
                >
                  <AlertOctagon className="w-6 h-6 text-[#7A2E2E]" strokeWidth={2.5} />
                </div>
                <div>
                  <h4 className="text-[18px] font-bold text-[#7A2E2E]">Payment failed</h4>
                  <p className="text-[13px] text-[#1F2A33] font-medium mt-1 leading-snug">
                    Your order has not been placed. You have not been charged.
                  </p>
                </div>
              </div>

              {/* Toggle switch stays visible so user can turn off failure test and succeed */}
              <div
                className="p-3 border rounded-[14px] flex items-center justify-between text-[12px]"
                style={{
                  backgroundColor: '#F8F4EC',
                  borderColor: 'rgba(36,48,58,0.1)'
                }}
              >
                <div>
                  <span className="font-bold text-[#1F2A33] block">Simulate payment failure</span>
                  <span className="text-[#55616D] text-[11px]">Turn OFF to test successful payment</span>
                </div>
                <button
                  type="button"
                  onClick={() => setForceFailure(!forceFailure)}
                  className="w-10 h-5 rounded-full transition-colors relative p-0.5"
                  style={{
                    backgroundColor: forceFailure ? '#7A2E2E' : 'rgba(36,48,58,0.2)'
                  }}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white shadow-xs transition-transform transform ${
                      forceFailure ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Action buttons */}
              <div className="space-y-2 pt-1">
                <button
                  onClick={handleTryAgain}
                  className="btn-teal-primary w-full h-12 px-4 text-white font-bold text-[14px] rounded-[14px] transition-all shadow-xs flex items-center justify-center gap-2"
                  style={{ backgroundColor: '#2F6F62', color: '#FFFFFF' }}
                >
                  <RotateCcw className="w-4 h-4 text-white" strokeWidth={2} />
                  <span>Try again</span>
                </button>

                <button
                  onClick={handleBackToMenu}
                  className="w-full py-2.5 text-center text-[13px] font-bold text-[#55616D] hover:text-[#1F2A33] hover:underline transition-colors block"
                >
                  Back to menu
                </button>
              </div>
            </div>
          ) : paymentState === 'success' ? (
            /* Short Confirmation State (C1.2) */
            <div className="p-6 rounded-[16px] text-center space-y-3 animate-in fade-in duration-200"
              style={{
                backgroundColor: '#DCEBE0',
                borderColor: '#BCD5C3',
                borderWidth: '1px'
              }}
            >
              <div
                className="w-12 h-12 rounded-full mx-auto flex items-center justify-center shadow-xs"
                style={{ backgroundColor: '#2F6F62', color: '#FFFFFF' }}
              >
                <CheckCircle2 className="w-7 h-7 text-white" strokeWidth={2.5} />
              </div>
              <div>
                <h4 className="text-[17px] font-bold text-[#24523F]">Payment received. Order placed.</h4>
                <p className="text-[13px] text-[#24523F]/90 font-medium mt-1">
                  Opening your token pass...
                </p>
              </div>
            </div>
          ) : (
            /* Normal Checkout State */
            <>
              {/* Amount Display */}
              <div
                className="p-4 rounded-[14px] text-center border border-[rgba(36,48,58,0.08)]"
                style={{ backgroundColor: '#F8F4EC' }}
              >
                <span className="text-[12px] text-[#55616D] font-semibold">Paying Campus Canteen</span>
                <div className="text-[32px] font-bold text-[#1F2A33] mt-0.5">
                  ₹{amount}
                </div>
                <p className="text-[12px] text-[#55616D] mt-1 font-medium">
                  Pickup window: <span className="font-mono font-bold text-[#1F2A33]">{orderSummary?.slotTime}</span>
                </p>
              </div>

              {/* Test Controls Toggle: Simulate Success or Fail */}
              <div
                className="p-3 border rounded-[14px] flex items-center justify-between text-[12px]"
                style={{
                  backgroundColor: '#E8E2F3',
                  borderColor: '#D4C9E8'
                }}
              >
                <div>
                  <span className="font-bold text-[#473266] block">Simulate payment failure</span>
                  <span className="text-[#473266]/80 text-[11px]">Test edge case handling</span>
                </div>
                <button
                  type="button"
                  onClick={() => setForceFailure(!forceFailure)}
                  className="w-10 h-5 rounded-full transition-colors relative p-0.5"
                  style={{
                    backgroundColor: forceFailure ? '#7A2E2E' : 'rgba(36,48,58,0.2)'
                  }}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white shadow-xs transition-transform transform ${
                      forceFailure ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Apps Selection */}
              <div className="grid grid-cols-2 gap-2">
                {upiApps.map((app) => (
                  <button
                    key={app.id}
                    onClick={() => setSelectedApp(app.id)}
                    className="p-3 rounded-[12px] text-[13px] font-semibold border text-left transition-all flex items-center justify-between"
                    style={{
                      backgroundColor: selectedApp === app.id ? '#DCEBE0' : '#FFFFFF',
                      borderColor: selectedApp === app.id ? '#2F6F62' : 'rgba(36,48,58,0.12)',
                      color: selectedApp === app.id ? '#24523F' : '#1F2A33'
                    }}
                  >
                    <span>{app.name}</span>
                    {selectedApp === app.id && (
                      <CheckCircle2 className="w-4 h-4 text-[#2F6F62]" />
                    )}
                  </button>
                ))}
              </div>

              {/* Solid Deep Teal Button */}
              <button
                onClick={handlePay}
                disabled={paymentState === 'processing'}
                className="btn-teal-primary w-full h-12 px-4 text-white font-bold text-[14px] rounded-[14px] transition-all shadow-xs flex items-center justify-center gap-2"
                style={{ backgroundColor: '#2F6F62', color: '#FFFFFF' }}
              >
                {paymentState === 'processing' ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    <span>Authorizing payment...</span>
                  </>
                ) : (
                  <>
                    <span>Complete payment · ₹{amount}</span>
                    <ArrowRight className="w-4 h-4 text-white" strokeWidth={2.5} />
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
