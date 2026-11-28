import React, { useState, useEffect } from 'react';
import { Store, MapPin, Phone, Clock, UserCheck, Check } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';

const VENDOR_FIELD_CONFIG = [
  { key: 'canteenName', label: 'Canteen name', placeholder: 'Campus Central Canteen' },
  { key: 'vendorStaffName', label: 'Manager / staff name', placeholder: 'Mahesh Bhai' },
  { key: 'counterLabel', label: 'Counter label', placeholder: 'Counter #2' },
  { key: 'vendorPhone', label: 'Contact phone', placeholder: '9820011223' },
  { key: 'operatingHours', label: 'Operating hours', placeholder: '08:30 – 17:30' },
  { key: 'counterLocation', label: 'Pickup location', placeholder: 'Block B, Ground Floor Counter #2', fullWidth: true }
];

/** Build normalized vendor profile form object from app settings. */
export function buildVendorForm(settings) {
  return {
    canteenName: settings?.canteenName || 'Campus Central Canteen',
    vendorStaffName: settings?.vendorStaffName || 'Mahesh Bhai',
    counterLabel: settings?.counterLabel || 'Counter #2',
    vendorPhone: settings?.vendorPhone || '9820011223',
    operatingHours: settings?.operatingHours || '08:30 – 17:30',
    counterLocation: settings?.counterLocation || 'Block B, Ground Floor Counter #2'
  };
}

/** Shared editable field grid for vendor profile details. */
export function VendorProfileFields({ form, onChange, compact = false }) {
  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 ${compact ? 'gap-2.5 text-xs' : 'gap-4 text-[14px]'}`}>
      {VENDOR_FIELD_CONFIG.map((field) => (
        <div key={field.key} className={field.fullWidth ? 'sm:col-span-2' : ''}>
          <label
            className={`block font-semibold text-[#55616D] ${compact ? 'text-[12px] mb-1' : 'text-[13px] mb-1.5'}`}
          >
            {field.label}
          </label>
          <input
            type="text"
            value={form[field.key]}
            placeholder={field.placeholder}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => onChange({ ...form, [field.key]: e.target.value })}
            className={`w-full bg-white text-[#1F2A33] border border-[rgba(36,48,58,0.16)] focus:outline-none focus:border-[#2F6F62] font-semibold ${
              compact ? 'px-3 py-2 rounded-[10px] text-[13px]' : 'px-3.5 py-2.5 rounded-[12px] text-[14px]'
            }`}
          />
        </div>
      ))}
    </div>
  );
}

/** Vendor profile tab view inside the vendor board. */
export function VendorProfile() {
  const { settings, updateSettings } = useAppState();
  const [form, setForm] = useState(() => buildVendorForm(settings));
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    setForm(buildVendorForm(settings));
  }, [settings]);

  const handleSubmit = (e) => {
    e.preventDefault();
    updateSettings(form);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  const initials = (form.vendorStaffName || form.canteenName || 'Counter')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Profile Summary Card */}
      <div
        className="rounded-[20px] p-5 sm:p-6 border border-[#BCD5C3] shadow-[0_6px_24px_rgba(36,48,58,0.06)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        style={{ backgroundColor: '#DCEBE0' }}
      >
        <div className="flex items-center gap-4 min-w-0">
          <div
            className="w-14 h-14 rounded-full text-white text-[18px] font-bold flex items-center justify-center shrink-0 shadow-xs"
            style={{ backgroundColor: '#2F6F62' }}
          >
            {initials}
          </div>
          <div className="min-w-0">
            <h2 className="text-[22px] font-bold text-[#1F2A33] leading-tight truncate">
              {form.canteenName}
            </h2>
            <p className="text-[14px] font-semibold text-[#24523F] mt-0.5 flex items-center gap-1.5 flex-wrap">
              <UserCheck className="w-4 h-4 text-[#2F6F62] shrink-0" />
              <span>{form.vendorStaffName}</span>
              <span>·</span>
              <span>{form.counterLabel}</span>
            </p>
          </div>
        </div>

        <span
          className="px-3.5 py-1.5 rounded-full text-[13px] font-bold border self-start sm:self-center shrink-0"
          style={{
            backgroundColor: '#FFFFFF',
            borderColor: '#BCD5C3',
            color: '#24523F'
          }}
        >
          Active counter
        </span>
      </div>

      {/* Quick Info Chips */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-[16px] p-4 border border-[rgba(36,48,58,0.08)] shadow-2xs flex items-start gap-3">
          <div className="w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0" style={{ backgroundColor: '#DCE9F5' }}>
            <MapPin className="w-4 h-4 text-[#1D4361]" strokeWidth={2} />
          </div>
          <div className="min-w-0">
            <span className="text-[12px] font-semibold text-[#55616D] block">Pickup desk</span>
            <span className="text-[14px] font-bold text-[#1F2A33] block truncate">{form.counterLocation}</span>
          </div>
        </div>

        <div className="bg-white rounded-[16px] p-4 border border-[rgba(36,48,58,0.08)] shadow-2xs flex items-start gap-3">
          <div className="w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0" style={{ backgroundColor: '#FBE0CF' }}>
            <Clock className="w-4 h-4 text-[#8A4B1F]" strokeWidth={2} />
          </div>
          <div className="min-w-0">
            <span className="text-[12px] font-semibold text-[#55616D] block">Hours</span>
            <span className="text-[14px] font-bold text-[#1F2A33] block truncate">{form.operatingHours}</span>
          </div>
        </div>

        <div className="bg-white rounded-[16px] p-4 border border-[rgba(36,48,58,0.08)] shadow-2xs flex items-start gap-3">
          <div className="w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0" style={{ backgroundColor: '#E8E2F3' }}>
            <Phone className="w-4 h-4 text-[#473266]" strokeWidth={2} />
          </div>
          <div className="min-w-0">
            <span className="text-[12px] font-semibold text-[#55616D] block">Counter contact</span>
            <span className="text-[14px] font-bold text-[#1F2A33] block truncate">{form.vendorPhone}</span>
          </div>
        </div>
      </div>

      {/* Edit Vendor Details Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-[20px] p-5 sm:p-6 border border-[rgba(36,48,58,0.1)] shadow-[0_6px_24px_rgba(36,48,58,0.06)] space-y-5"
        style={{ backgroundColor: '#FFFFFF' }}
      >
        <div className="flex items-center justify-between border-b border-[rgba(36,48,58,0.08)] pb-3">
          <div>
            <h3 className="text-[18px] font-bold text-[#1F2A33] flex items-center gap-2">
              <Store className="w-5 h-5 text-[#2F6F62]" strokeWidth={2} />
              <span>Counter & vendor details</span>
            </h3>
            <p className="text-[14px] text-[#55616D] mt-0.5">
              Changes appear immediately on student boarding passes and header info
            </p>
          </div>
        </div>

        <VendorProfileFields form={form} onChange={setForm} />

        <div className="flex items-center justify-end gap-3 pt-2">
          {savedToast && (
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[13px] font-bold border"
              style={{
                backgroundColor: '#DCEBE0',
                borderColor: '#BCD5C3',
                color: '#24523F'
              }}
            >
              <Check className="w-4 h-4" strokeWidth={2.5} />
              Vendor profile saved
            </span>
          )}
          <button
            type="submit"
            className="btn-teal-primary px-5 py-2.5 rounded-[14px] text-[14px] font-bold text-white shadow-xs transition-all"
            style={{ backgroundColor: '#2F6F62', color: '#FFFFFF' }}
          >
            Save vendor profile
          </button>
        </div>
      </form>
    </div>
  );
}

