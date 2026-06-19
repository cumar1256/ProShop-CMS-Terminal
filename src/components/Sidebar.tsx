/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Users, 
  Truck, 
  Database, 
  BarChart, 
  Settings,
  Menu,
  X
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  lowStockCount: number;
  currentUser?: { name: string; role: string; avatarUrl: string } | null;
}

export default function Sidebar({ activeTab, setActiveTab, lowStockCount, currentUser }: SidebarProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  const navItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', name: 'Products', icon: Package, badge: lowStockCount > 0 ? lowStockCount : undefined, badgeColor: 'bg-red-500' },
    { id: 'pos', name: 'Sales/POS', icon: ShoppingCart },
    { id: 'customers', name: 'Customers', icon: Users },
    { id: 'suppliers', name: 'Suppliers', icon: Truck },
    { id: 'inventory', name: 'Inventory', icon: Database },
    { id: 'reports', name: 'Reports', icon: BarChart },
    { id: 'settings', name: 'Settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Toggle Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-[#000613] text-white rounded-lg shadow-lg hover:bg-slate-900 transition-colors focus:outline-none"
        aria-label="Toggle navigation menu"
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Backdrop for mobile */}
      {isOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-40 transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside className={`
        fixed left-0 top-0 h-screen w-[260px] bg-[#000613] text-white shadow-xl flex flex-col py-6 z-40
        transition-transform duration-300 ease-in-out
        lg:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:block'}
      `}>
        {/* Brand Header */}
        <div className="px-6 mb-8 mt-4 lg:mt-0">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold bg-[#ffe088] text-[#000613] w-10 h-10 rounded flex items-center justify-center">P</span>
            <div>
              <h1 className="text-xl font-bold text-[#ffe088] tracking-tight leading-none">ProShop CMS</h1>
              <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">Management Suite</p>
            </div>
          </div>
        </div>

        {/* Navigation Elements */}
        <nav className="flex-1 overflow-y-auto px-2 space-y-1 scrollbar-thin scrollbar-thumb-slate-800">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsOpen(false);
                }}
                className={`
                  w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm transition-all duration-200 group
                  ${isActive 
                    ? 'text-[#ffe088] border-l-4 border-[#ffe088] bg-white/5 font-semibold' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }
                `}
              >
                <div className="flex items-center gap-3">
                  <Icon size={18} className={`${isActive ? 'text-[#ffe088]' : 'text-slate-400 group-hover:text-white'}`} />
                  <span>{item.name}</span>
                </div>
                {item.badge !== undefined && (
                  <span className={`px-2 py-0.5 text-xs rounded-full font-bold text-white ${item.badgeColor}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer Profile */}
        <div className="px-6 mt-auto pt-6 border-t border-white/10">
          <div className="flex items-center gap-3">
            {currentUser?.avatarUrl ? (
              <img 
                src={currentUser.avatarUrl} 
                alt={currentUser.name} 
                className="w-10 h-10 rounded-full object-cover border border-white/20 shadow-md"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-[#ffe088] flex items-center justify-center text-[#000613] font-bold text-sm shadow">
                OS
              </div>
            )}
            <div>
              <p className="text-sm font-semibold text-white">{currentUser?.name || "Omar Said"}</p>
              <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">{currentUser?.role || "Administrator"}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
