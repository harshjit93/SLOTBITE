import React, { useState, useEffect } from 'react';
import { X, GraduationCap, Store } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { VendorProfileFields, buildVendorForm } from '../vendor/VendorProfile';

export function RoleModal({ isOpen, onClose }) {
  const { role, setRole, user, setUser, settings, updateSettings } = useAppState();

  const [studentForm, setStudentForm] = useState({
    name: user.name || 'Aarav Mehta',
    phone: user.phone || '9820145890',
    rollNo: user.rollNo || '23BCE1048'
  });

  const [vendorForm, setVendorForm] = useState(() => buildVendorForm(settings));

  useEffect(() => {
    if (isOpen) {
      setStudentForm({
        name: user.name || 'Aarav Mehta',
        phone: user.phone || '9820145890',
        rollNo: user.rollNo || '23BCE1048'
      });
      setVendorForm(buildVendorForm(settings));
    }
  }, [isOpen, user, settings]);

  if (!isOpen) return null;

  const handleSelectStudent = () => {
    setUser(studentForm);
    setRole('student');
    onClose();
  };

  const handleSelectVendor = () => {
    updateSettings(vendorForm);
    setRole('vendor');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F2A33]/50 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-[20px] border border-[rgba(36,48,58,0.12)] overflow-hidden"
        style={{
          backgroundColor: '#FFFFFF',
          boxShadow: '0 12px 36px rgba(36, 48, 58, 0.15)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 px-5 border-b border-[rgba(36,48,58,0.08)] flex items-center justify-between shrink-0">
          <h2 className="text-[16px] font-bold text-[#1F2A33]">Student & vendor profiles</h2>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onClose) onClose();
            }}
            className="p-1.5 text-[#55616D] hover:text-[#1F2A33] rounded-[10px] hover:bg-[#F8F4EC] transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5 text-[#1F2A33]" strokeWidth={2} />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Student Profile Card */}
          <div
            onClick={handleSelectStudent}
            className={`p-4 rounded-[18px] border transition-all cursor-pointer ${
              role === 'student' ? 'ring-2 ring-[#2F6F62]' : ''
            }`}
            style={{
              backgroundColor: role === 'student' ? '#DCEBE0' : '#F8F4EC',
              borderColor: role === 'student' ? '#2F6F62' : 'rgba(36,48,58,0.12)'
            }}
          >
            <div className="flex items-center gap-3">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center shadow-2xs shrink-0"
                style={{ backgroundColor: '#FFFFFF', color: '#2F6F62' }}
              >
                <GraduationCap className="w-5 h-5" strokeWidth={2} />
              </div>
              <div className="flex-1">
                <h3 className="text-[15px] font-bold text-[#1F2A33]">Student profile</h3>
                <p className="text-[12px] text-[#55616D]">Order for break, pick slot, view token pass</p>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-[rgba(36,48,58,0.08)] grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div>
                <label className="text-[#55616D] block mb-1 text-[12px] font-semibold">Name</label>
                <input
                  type="text"
                  value={studentForm.name}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-[10px] border border-[rgba(36,48,58,0.16)] bg-white text-[#1F2A33] text-[13px] font-semibold focus:outline-none focus:border-[#2F6F62]"
                />
              </div>
              <div>
                <label className="text-[#55616D] block mb-1 text-[12px] font-semibold">Phone</label>
                <input
                  type="text"
                  value={studentForm.phone}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => setStudentForm({ ...studentForm, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-[10px] border border-[rgba(36,48,58,0.16)] bg-white text-[#1F2A33] text-[13px] font-semibold focus:outline-none focus:border-[#2F6F62]"
                />
              </div>
              <div>
                <label className="text-[#55616D] block mb-1 text-[12px] font-semibold">Roll no.</label>
                <input
                  type="text"
                  value={studentForm.rollNo}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => setStudentForm({ ...studentForm, rollNo: e.target.value })}
                  className="w-full px-3 py-2 rounded-[10px] border border-[rgba(36,48,58,0.16)] bg-white text-[#1F2A33] text-[13px] font-semibold focus:outline-none focus:border-[#2F6F62]"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleSelectStudent();
              }}
              className="btn-teal-primary mt-3 w-full py-2.5 text-white text-[13px] font-bold rounded-[12px] transition-all shadow-xs"
              style={{ backgroundColor: '#2F6F62', color: '#FFFFFF' }}
            >
              Save & continue as Student
            </button>
          </div>

          {/* Vendor Profile Card */}
          <div
            onClick={handleSelectVendor}
            className={`p-4 rounded-[18px] border transition-all cursor-pointer ${
              role === 'vendor' ? 'ring-2 ring-[#2F6F62]' : ''
            }`}
            style={{
              backgroundColor: role === 'vendor' ? '#FBE0CF' : '#F8F4EC',
              borderColor: role === 'vendor' ? '#2F6F62' : 'rgba(36,48,58,0.12)'
            }}
          >
            <div className="flex items-center gap-3">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center shadow-2xs shrink-0"
                style={{ backgroundColor: '#FFFFFF', color: '#8A4B1F' }}
              >
                <Store className="w-5 h-5" strokeWidth={2} />
              </div>
              <div className="flex-1">
                <h3 className="text-[15px] font-bold text-[#1F2A33]">Vendor profile</h3>
                <p className="text-[12px] text-[#55616D]">Canteen desk, live batch prep, verification & rush controls</p>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-[rgba(36,48,58,0.08)]">
              <VendorProfileFields form={vendorForm} onChange={setVendorForm} compact />
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleSelectVendor();
              }}
              className="btn-teal-primary mt-3 w-full py-2.5 text-white text-[13px] font-bold rounded-[12px] transition-all shadow-xs"
              style={{ backgroundColor: '#2F6F62', color: '#FFFFFF' }}
            >
              Save & open Vendor Board
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
