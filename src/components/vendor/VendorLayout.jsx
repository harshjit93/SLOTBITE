import React, { useState } from 'react';
import {
  ChefHat,
  ListOrdered,
  ScanLine,
  Sliders,
  UtensilsCrossed,
  Users,
  LineChart,
  Store
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { LivePrepBoard } from './LivePrepBoard';
import { OrderQueue } from './OrderQueue';
import { PickupVerification } from './PickupVerification';
import { CapacityControl } from './CapacityControl';
import { MenuManager } from './MenuManager';
import { WalkInCounter } from './WalkInCounter';
import { AnalyticsDashboard } from './AnalyticsDashboard';
import { VendorProfile } from './VendorProfile';

export function VendorLayout() {
  const { orders } = useAppState();
  const [activeTab, setActiveTab] = useState('prep');

  const activeOrdersCount = orders.filter(
    o => o.status === 'RECEIVED' || o.status === 'PREPARING'
  ).length;

  const readyOrdersCount = orders.filter(o => o.status === 'READY').length;

  const navItems = [
    { id: 'prep', label: 'Live batch board', icon: ChefHat, badge: activeOrdersCount > 0 ? activeOrdersCount : null },
    { id: 'verify', label: 'Pickup verification', icon: ScanLine, badge: readyOrdersCount > 0 ? readyOrdersCount : null },
    { id: 'queue', label: 'Order queue', icon: ListOrdered },
    { id: 'capacity', label: 'Capacity & rush', icon: Sliders },
    { id: 'menu', label: 'Menu & stock', icon: UtensilsCrossed },
    { id: 'walkin', label: 'Walk-in counter', icon: Users },
    { id: 'analytics', label: 'Analytics', icon: LineChart },
    { id: 'profile', label: 'Vendor profile', icon: Store }
  ];

  return (
    <div className="min-h-screen pb-20 md:pb-12">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 pt-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          
          {/* Laptop Slim Sidebar */}
          <aside className="hidden md:block md:col-span-3 space-y-2">
            <div
              className="rounded-[20px] p-3.5 border border-[rgba(36,48,58,0.1)] shadow-[0_6px_24px_rgba(36,48,58,0.06)] space-y-1"
              style={{ backgroundColor: '#FFFFFF' }}
            >
              <div className="px-3 py-1.5 mb-1">
                <span className="text-[11px] font-bold text-[#55616D] uppercase tracking-wider block">
                  Kitchen operations
                </span>
              </div>

              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-[12px] text-[14px] font-semibold transition-all text-left ${
                      isActive
                        ? 'btn-teal-primary shadow-xs ring-2 ring-[#2F6F62]/20'
                        : 'text-[#1F2A33] hover:bg-[#F8F4EC]'
                    }`}
                    style={
                      isActive
                        ? { backgroundColor: '#2F6F62', color: '#FFFFFF' }
                        : { color: '#1F2A33' }
                    }
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <Icon className="w-4 h-4 shrink-0" strokeWidth={2} />
                      <span className="truncate">{item.label}</span>
                    </div>

                    {item.badge && (
                      <span
                        className="text-[11px] px-2 py-0.5 rounded-full font-bold"
                        style={{
                          backgroundColor: isActive ? '#FBE0CF' : '#DCEBE0',
                          color: isActive ? '#8A4B1F' : '#24523F'
                        }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Main Vendor Content */}
          <main className="md:col-span-9 space-y-6">
            {/* Mobile Horizontal Tab Strip */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 md:hidden scrollbar-none">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`px-3.5 py-2 rounded-[12px] text-[13px] font-bold whitespace-nowrap flex items-center gap-1.5 shrink-0 transition-all ${
                      isActive
                        ? 'btn-teal-primary shadow-xs'
                        : 'bg-white text-[#1F2A33] hover:bg-[#F8F4EC] border border-[rgba(36,48,58,0.12)]'
                    }`}
                    style={
                      isActive
                        ? { backgroundColor: '#2F6F62', color: '#FFFFFF' }
                        : { backgroundColor: '#FFFFFF', color: '#1F2A33' }
                    }
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                    {item.badge && (
                      <span
                        className="text-[10px] px-1.5 py-0.2 rounded-full font-bold"
                        style={{
                          backgroundColor: isActive ? '#FBE0CF' : '#DCEBE0',
                          color: isActive ? '#8A4B1F' : '#24523F'
                        }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* View Panels */}
            {activeTab === 'prep' && <LivePrepBoard />}
            {activeTab === 'verify' && <PickupVerification />}
            {activeTab === 'queue' && <OrderQueue />}
            {activeTab === 'capacity' && <CapacityControl />}
            {activeTab === 'menu' && <MenuManager />}
            {activeTab === 'walkin' && <WalkInCounter />}
            {activeTab === 'analytics' && <AnalyticsDashboard />}
            {activeTab === 'profile' && <VendorProfile />}
          </main>
        </div>
      </div>
    </div>
  );
}
