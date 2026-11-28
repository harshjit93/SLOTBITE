import React, { useState } from 'react';
import {
  X,
  Plus,
  Minus,
  ArrowRight,
  AlertCircle
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { useResearch } from '../../context/ResearchContext';
import { MockUPIPayment } from './MockUPIPayment';

export function CartDrawer({ isOpen, onClose, onOrderPlaced }) {
  const {
    cart,
    addToCart,
    getCartTotal,
    getCartItemCount,
    breaks,
    selectedBreakId,
    selectedSlot,
    setSelectedSlot,
    getSlotCapacityInfo,
    getNearestFreeSlot,
    placeOrder
  } = useAppState();

  const { logEvent } = useResearch();

  const [notes, setNotes] = useState('');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  if (!isOpen) return null;

  const currentBreak = breaks.find(b => b.id === selectedBreakId) || breaks[0];
  const cap = getSlotCapacityInfo(selectedSlot, selectedBreakId);
  const totalAmount = getCartTotal();
  const itemCount = getCartItemCount();
  const displaySlotTime = (selectedSlot || '').split(' - ')[0];

  const handleStartPayment = () => {
    if (cart.length === 0) return;
    if (cap.isFull) {
      const nextFree = getNearestFreeSlot(selectedBreakId, selectedSlot);
      setErrorMessage({
        type: 'SLOT_FULL',
        text: `Slot ${displaySlotTime} is full.`,
        suggested: nextFree
      });
      return;
    }
    setShowPaymentModal(true);
  };

  const handlePaymentSuccess = (paymentRef, appUsed) => {
    setShowPaymentModal(false);
    const result = placeOrder({
      paymentMethod: `UPI (${appUsed})`,
      paymentRef,
      notes
    });

    if (result.success) {
      logEvent('ORDER_PLACED', {
        role: 'student',
        orderId: result.order.id,
        tokenNumber: result.order.tokenNumber,
        description: `Order placed for ${result.order.slotTime}`,
        metadata: {
          itemsCount: result.order.items.length,
          total: result.order.totalAmount,
          slot: result.order.slotTime
        }
      });
      onClose();
      if (onOrderPlaced) {
        onOrderPlaced(result.order);
      }
    } else {
      setErrorMessage({
        type: result.error,
        text: result.error === 'ITEM_OUT_OF_STOCK'
          ? `"${result.itemName}" just sold out.`
          : 'Could not complete order. Please retry.'
      });
    }
  };

  return (
    <>
      <div 
        className="fixed inset-0 z-50 bg-[#1F2A33]/50 backdrop-blur-xs flex sm:justify-end items-end sm:items-stretch animate-in fade-in duration-150"
        onClick={onClose}
      >
        {/* Solid White surface drawer */}
        <div 
          className="w-full sm:max-w-md h-auto max-h-[90vh] sm:h-full rounded-t-[24px] sm:rounded-none border-t sm:border-l border-[rgba(36,48,58,0.1)] flex flex-col overflow-hidden animate-in slide-in-from-bottom sm:slide-in-from-right duration-200"
          style={{
            backgroundColor: '#FFFFFF',
            boxShadow: '0 12px 36px rgba(36, 48, 58, 0.15)'
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-4 px-5 border-b border-[rgba(36,48,58,0.08)] flex items-center justify-between">
            <div>
              <h3 className="text-[17px] font-bold text-[#1F2A33]">Your order bag</h3>
              <p className="text-[13px] text-[#55616D]">
                Pickup at {displaySlotTime} · {currentBreak.name}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-[#55616D] hover:text-[#1F2A33] rounded-[10px] hover:bg-[#F8F4EC] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {cart.length === 0 ? (
              <div className="text-center py-16 text-[#55616D]">
                <p className="text-[16px] font-bold text-[#1F2A33]">Your bag is empty</p>
                <p className="text-[13px] text-[#55616D] mt-1">Add items from the menu to pick up in your next break</p>
              </div>
            ) : (
              <>
                {/* Error Banner if slot full */}
                {errorMessage && (
                  <div
                    className="p-3 border rounded-[14px] text-[13px] flex items-start gap-2.5"
                    style={{
                      backgroundColor: '#F4D3D3',
                      borderColor: '#E7AFAF',
                      color: '#7A2E2E'
                    }}
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#7A2E2E]" />
                    <div className="flex-1">
                      <p className="font-bold">{errorMessage.text}</p>
                      {errorMessage.suggested && (
                        <button
                          onClick={() => {
                            setSelectedSlot(errorMessage.suggested);
                            setErrorMessage(null);
                          }}
                          className="mt-1 text-[12px] underline font-bold text-[#7A2E2E]"
                        >
                          Switch to {errorMessage.suggested.split(' - ')[0]}
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Items */}
                <div className="space-y-3">
                  {cart.map((ci) => (
                    <div
                      key={ci.item.id}
                      className="flex items-center justify-between gap-3 pb-3 border-b border-[rgba(36,48,58,0.06)] last:border-b-0"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-[15px] font-bold text-[#1F2A33] truncate">
                          {ci.item.name}
                        </p>
                        <p className="text-[13px] text-[#55616D]">
                          ₹{ci.item.price} each
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div
                          className="flex items-center rounded-full p-0.5 border border-[rgba(36,48,58,0.12)]"
                          style={{ backgroundColor: '#F8F4EC' }}
                        >
                          <button
                            onClick={() => addToCart(ci.item, -1)}
                            className="w-7 h-7 rounded-full bg-white text-[#1F2A33] hover:bg-[#F8F4EC] flex items-center justify-center transition-colors shadow-2xs font-bold"
                          >
                            <Minus className="w-3.5 h-3.5 text-[#1F2A33]" strokeWidth={2} />
                          </button>
                          <span className="w-7 text-center font-bold text-[13px] text-[#1F2A33]">
                            {ci.quantity}
                          </span>
                          <button
                            onClick={() => addToCart(ci.item, 1)}
                            className="w-7 h-7 rounded-full text-white flex items-center justify-center transition-colors shadow-2xs font-bold"
                            style={{ backgroundColor: '#2F6F62' }}
                          >
                            <Plus className="w-3.5 h-3.5 text-white" strokeWidth={2} />
                          </button>
                        </div>

                        <span className="w-12 text-right font-bold text-[15px] text-[#1F2A33]">
                          ₹{ci.item.price * ci.quantity}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Special Note */}
                <div className="pt-2">
                  <label className="text-[12px] font-semibold text-[#55616D] block mb-1">
                    Special kitchen notes (optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Extra chutney, less sweet chai"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3.5 py-2 text-[14px] rounded-[12px] border border-[rgba(36,48,58,0.14)] bg-[#F8F4EC] text-[#1F2A33] focus:outline-none focus:border-[#2F6F62]"
                  />
                </div>
              </>
            )}
          </div>

          {/* Sticky Checkout Footer Bar */}
          {cart.length > 0 && (
            <div
              className="p-5 border-t border-[rgba(36,48,58,0.08)] space-y-3"
              style={{ backgroundColor: '#FFFFFF' }}
            >
              <div className="flex items-baseline justify-between">
                <span className="text-[14px] font-semibold text-[#55616D]">Total Amount</span>
                <span className="text-[22px] font-bold text-[#1F2A33]">
                  ₹{totalAmount}
                </span>
              </div>

              {/* Primary Action Button: Solid deep teal */}
              <button
                onClick={handleStartPayment}
                disabled={cap.isFull}
                className={`btn-teal-primary w-full h-12 px-4 font-bold text-[15px] rounded-[14px] transition-all flex items-center justify-center gap-2 text-white shadow-xs ${
                  cap.isFull ? 'opacity-50 cursor-not-allowed' : 'hover:scale-101 active:scale-99'
                }`}
                style={{ backgroundColor: '#2F6F62', color: '#FFFFFF' }}
              >
                <span>Pay ₹{totalAmount} with UPI</span>
                <ArrowRight className="w-4 h-4 text-white" strokeWidth={2.5} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Simulated UPI Gateway Modal */}
      {showPaymentModal && (
        <MockUPIPayment
          amount={totalAmount}
          orderSummary={{
            slotTime: displaySlotTime,
            itemsCount: itemCount
          }}
          onCancel={() => setShowPaymentModal(false)}
          onBackToMenu={() => {
            setShowPaymentModal(false);
            onClose();
          }}
          onSuccess={handlePaymentSuccess}
          onFailure={() => {
            logEvent('PAYMENT_FAILED_SIMULATED', {
              role: 'student',
              description: 'Payment failure test toggle used'
            });
          }}
        />
      )}
    </>
  );
}
