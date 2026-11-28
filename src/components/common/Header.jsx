import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Bell,
  User,
  ChevronDown,
  GraduationCap,
  Store,
  LogOut
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { useResearch } from '../../context/ResearchContext';
import { NotificationDrawer } from './NotificationDrawer';
import { RoleModal } from './RoleModal';

export function Header({ onSelectOrder }) {
  const {
    authSession,
    logout,
    role,
    setRole,
    user,
    settings,
    breaks,
    selectedBreakId,
    notifications
  } = useAppState();

  const { logEvent } = useResearch();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);

  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const activeBreak = breaks.find(b => b.id === selectedBreakId) || breaks[0];
  const unreadCount = notifications.filter(n => !n.read).length;

  const countdownText = useMemo(() => {
    if (!activeBreak) return '';
    try {
      const now = new Date();
      const [bh, bm] = activeBreak.start.split(':').map(Number);
      const breakMins = bh * 60 + bm;
      const nowMins = now.getHours() * 60 + now.getMinutes();
      const diff = breakMins - nowMins;

      if (diff > 0 && diff <= 180) {
        return `in ${diff} min`;
      } else if (diff <= 0 && diff >= -20) {
        return 'now';
      }
      return `${activeBreak.start}–${activeBreak.end}`;
    } catch {
      return `${activeBreak.start}–${activeBreak.end}`;
    }
  }, [activeBreak]);

  const vendorStaffName = settings?.vendorStaffName || 'Mahesh Bhai';
  const counterLabel = settings?.counterLabel || 'Counter #2';
  const canteenName = settings?.canteenName || 'Campus Central Canteen';
  const vendorLocation = settings?.counterLocation || 'Block B, Ground Floor Counter #2';
  const vendorPhone = settings?.vendorPhone || '9820011223';

  const userInitials = (role === 'student' ? (user.name || 'Student') : (vendorStaffName || canteenName))
    .split(' ')
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const toggleRole = () => {
    const nextRole = role === 'student' ? 'vendor' : 'student';
    setRole(nextRole);
    logEvent('ROLE_SWITCHED', { role: nextRole, description: `Switched view to ${nextRole}` });
    setIsMenuOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#F8F4EC] border-b border-[rgba(36,48,58,0.08)]">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          
          {/* Left: SlotBite wordmark (20px, 700, deep teal) with filled teal circle mark */}
          <div className="flex items-center gap-2 shrink-0">
            <span
              className="w-3 h-3 rounded-full shrink-0"
              style={{ backgroundColor: '#2F6F62' }}
            />
            <span
              className="text-[20px] font-bold tracking-tight"
              style={{ color: '#2F6F62' }}
            >
              SlotBite
            </span>
          </div>

          {/* Centre: slim pill showing active break countdown ("Lunch 12:45 · in 18 min", sage background, teal dot, 14px 600) */}
          {activeBreak && (
            <div
              className="hidden md:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-[14px] font-semibold"
              style={{
                backgroundColor: '#DCEBE0',
                borderColor: '#BCD5C3',
                color: '#1F2A33'
              }}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: '#2F6F62' }}
              />
              <span>{activeBreak.name} {activeBreak.start}</span>
              <span className="text-[#55616D]">·</span>
              <span className="font-bold">{countdownText}</span>
            </div>
          )}

          {/* Right: notification bell with soft peach unread badge, and avatar button */}
          <div className="flex items-center gap-2.5">
            {/* Notification Bell (Only shown in student view) */}
            {role === 'student' && (
              <button
                onClick={() => setIsNotifOpen(true)}
                className="relative w-10 h-10 rounded-[14px] bg-white border border-[rgba(36,48,58,0.12)] flex items-center justify-center text-[#1F2A33] hover:border-[#2F6F62] shadow-[0_4px_16px_rgba(36,48,58,0.06)] transition-all"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4 text-[#1F2A33]" strokeWidth={2} />
                {unreadCount > 0 && (
                  <span
                    className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full ring-2 ring-white"
                    style={{ backgroundColor: '#FBE0CF', border: '1px solid #8A4B1F' }}
                  />
                )}
              </button>
            )}

            {/* Avatar Button */}
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-[14px] bg-white border border-[rgba(36,48,58,0.12)] hover:border-[#2F6F62] shadow-[0_4px_16px_rgba(36,48,58,0.06)] transition-all"
                aria-label="Profile and settings"
              >
                <div
                  className="w-7 h-7 rounded-full text-white text-[12px] font-bold flex items-center justify-center shrink-0"
                  style={{ backgroundColor: '#2F6F62' }}
                >
                  {userInitials}
                </div>
                <div className="hidden sm:flex flex-col text-left">
                  <span className="text-[13px] font-bold text-[#1F2A33] leading-tight">
                    {role === 'student' ? user.name : vendorStaffName}
                  </span>
                  <span className="text-[11px] text-[#55616D] leading-tight">
                    {role === 'student' ? 'Student view' : `${counterLabel} · Vendor`}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#55616D]" strokeWidth={2} />
              </button>

              {/* Avatar Dropdown: Solid white, 16px radius, strong shadow, high z-index */}
              {isMenuOpen && (
                <div
                  className="absolute right-0 mt-2 w-72 rounded-[16px] border border-[rgba(36,48,58,0.1)] py-2 z-50"
                  style={{
                    backgroundColor: '#FFFFFF',
                    boxShadow: '0 12px 32px rgba(36, 48, 58, 0.12)'
                  }}
                >
                  <div className="px-4 py-2.5 border-b border-[rgba(36,48,58,0.08)] space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[14px] font-bold text-[#1F2A33] leading-tight truncate">
                        {role === 'student' ? user.name : canteenName}
                      </p>
                      {authSession?.isDemo && (
                        <span
                          className="px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0"
                          style={{
                            backgroundColor: '#F8EDC8',
                            borderColor: '#EEDCA3',
                            color: '#614B15'
                          }}
                        >
                          Demo
                        </span>
                      )}
                    </div>
                    {authSession?.email && (
                      <p className="text-[11.5px] text-[#7E8B97] font-pass-mono truncate">
                        {authSession.email}
                      </p>
                    )}
                    <p className="text-[12px] text-[#55616D] font-medium">
                      {role === 'student'
                        ? `Phone: ${user.phone}`
                        : `${vendorStaffName} · ${counterLabel}`}
                    </p>
                    {role === 'student' && user.rollNo && (
                      <p className="text-[12px] text-[#55616D]">
                        Roll No: {user.rollNo}
                      </p>
                    )}
                    {role === 'vendor' && (
                      <>
                        <p className="text-[12px] text-[#55616D] truncate" title={vendorLocation}>
                          {vendorLocation}
                        </p>
                        <p className="text-[12px] text-[#55616D]">
                          Phone: {vendorPhone}
                        </p>
                      </>
                    )}
                  </div>

                  {/* Switch Role */}
                  <div className="p-1.5 space-y-0.5">
                    <button
                      onClick={toggleRole}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] font-semibold text-[#1F2A33] rounded-[10px] hover:bg-[#F8F4EC] transition-colors text-left"
                    >
                      {role === 'student' ? (
                        <>
                          <Store className="w-4 h-4 text-[#2F6F62]" strokeWidth={2} />
                          <span>Switch to Vendor Board</span>
                        </>
                      ) : (
                        <>
                          <GraduationCap className="w-4 h-4 text-[#2F6F62]" strokeWidth={2} />
                          <span>Switch to Student View</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => {
                        setIsRoleModalOpen(true);
                        setIsMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] font-semibold text-[#1F2A33] rounded-[10px] hover:bg-[#F8F4EC] transition-colors text-left"
                    >
                      <User className="w-4 h-4 text-[#55616D]" strokeWidth={2} />
                      <span>Switch profile / details</span>
                    </button>

                    <div className="my-1 border-t border-[rgba(36,48,58,0.08)]" />

                    <button
                      onClick={() => {
                        setIsMenuOpen(false);
                        logEvent('USER_LOGOUT', { role, description: 'Signed out to authentication portal' });
                        logout();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] font-semibold text-[#7A2E2E] rounded-[10px] hover:bg-[#F4D3D3]/60 transition-colors text-left"
                    >
                      <LogOut className="w-4 h-4 text-[#7A2E2E]" strokeWidth={2} />
                      <span>Sign out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Notifications Drawer */}
      <NotificationDrawer
        isOpen={isNotifOpen}
        onClose={() => setIsNotifOpen(false)}
        onSelectOrder={onSelectOrder}
      />

      {/* Role / Profile Edit Modal */}
      <RoleModal
        isOpen={isRoleModalOpen}
        onClose={() => setIsRoleModalOpen(false)}
      />
    </>
  );
}
