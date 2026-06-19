/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Search, Bell, HelpCircle, ChevronDown, LogOut, Package, AlertTriangle, ShieldCheck, Settings, Database, WifiOff, RefreshCw } from 'lucide-react';
import { Product } from '../types.ts';

interface HeaderProps {
  activeTab: string;
  products: Product[];
  lowStockProducts: Product[];
  onNavigate: (tabId: string) => void;
  onSearchSelectProduct: (product: Product) => void;
  currentUser?: { name: string; role: string; avatarUrl: string } | null;
  onLogout?: () => void;
  supabaseStatus?: {
    checked: boolean;
    connected: boolean;
    message: string;
    missingTables: string[];
  };
  supabaseLoading?: boolean;
}

export default function Header({ 
  activeTab, 
  products, 
  lowStockProducts, 
  onNavigate,
  onSearchSelectProduct,
  currentUser,
  onLogout,
  supabaseStatus,
  supabaseLoading
}: HeaderProps) {
  const [globalSearch, setGlobalSearch] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  
  const notificationRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter products for dynamic quick-search overlay
  const searchResults = globalSearch.trim() === '' 
    ? [] 
    : products.filter(p => 
        p.name.toLowerCase().includes(globalSearch.toLowerCase()) || 
        p.sku.toLowerCase().includes(globalSearch.toLowerCase()) ||
        p.category.toLowerCase().includes(globalSearch.toLowerCase())
      ).slice(0, 5);

  const getBreadcrumbs = () => {
    switch (activeTab) {
      case 'dashboard':
        return { parent: 'Analytics', active: 'Dashboard Overview' };
      case 'products':
        return { parent: 'Inventory', active: 'Product Catalog' };
      case 'pos':
        return { parent: 'Sales', active: 'Point-of-Sale Terminal' };
      case 'customers':
        return { parent: 'CRM', active: 'Customer Directory' };
      case 'suppliers':
        return { parent: 'Supply Chain', active: 'Supplier Registry' };
      case 'inventory':
        return { parent: 'Inventory', active: 'Stock Controls' };
      case 'reports':
        return { parent: 'Analytics', active: 'Performance Audit' };
      case 'settings':
        return { parent: 'System', active: 'Configuration Settings' };
      default:
        return { parent: 'Management', active: 'ProShop Console' };
    }
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <header className="sticky top-0 right-0 w-full h-16 bg-white border-b border-slate-200 flex justify-between items-center px-4 md:px-8 z-30">
      
      {/* Left side: Logo & Breadcrumbs */}
      <div className="flex items-center gap-6 flex-1 pl-10 lg:pl-0">
        <span className="hidden md:block font-bold text-lg text-[#000613]">
          RetailMaster <span className="text-[#735c00]">POS</span>
        </span>
        
        {/* Search bar and lookup */}
        <div className="relative w-full max-w-xs md:max-w-md">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              className="w-full bg-[#f0f3ff] border-none rounded-lg py-2 pl-9 pr-4 text-sm focus:ring-2 focus:ring-[#735c00] outline-none text-[#111c2c] placeholder-slate-400 transition-all" 
              placeholder="Quick product / catalog search..." 
              type="text"
            />
          </div>

          {/* Quick-Search Results Overlay */}
          {searchResults.length > 0 && (
            <div className="absolute left-0 right-0 mt-2 bg-white rounded-lg shadow-xl border border-slate-200 overflow-hidden z-50">
              <div className="p-2 bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Matching Catalog Items
              </div>
              <ul className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
                {searchResults.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      onSearchSelectProduct(p);
                      setGlobalSearch('');
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-slate-50 transition-colors flex items-center gap-3"
                  >
                    <img src={p.imageUrl} alt={p.name} className="w-8 h-8 rounded border object-cover" referrerpolicy="no-referrer" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">{p.name}</p>
                      <p className="text-[10px] text-slate-500 font-mono truncate">{p.sku} • {p.category}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-[#735c00]">${p.price.toFixed(2)}</p>
                      <p className={`text-[9px] font-bold ${p.stock <= 15 ? 'text-red-500' : 'text-green-600'}`}>
                        {p.stock} units
                      </p>
                    </div>
                  </button>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2 md:gap-4">
        
        {/* Dynamic Alerts Indicator / Dropdown */}
        <div className="relative" ref={notificationRef}>
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 text-slate-500 hover:bg-[#f0f3ff] rounded-full transition-colors relative"
            aria-label="View notifications"
          >
            <Bell size={18} />
            {lowStockProducts.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-600 rounded-full animate-pulse"></span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-slate-200 overflow-hidden z-50">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <span className="font-bold text-xs text-[#000613]">Critical Inventory Alerts</span>
                {lowStockProducts.length > 0 && (
                  <span className="px-2 py-0.5 text-[9px] bg-red-100 text-red-600 font-extrabold rounded-full">
                    {lowStockProducts.length} Attention
                  </span>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                {lowStockProducts.length === 0 ? (
                  <div className="p-6 text-center text-slate-400">
                    <ShieldCheck size={28} className="mx-auto text-green-500 mb-2" />
                    <p className="text-xs font-medium">All systems normal. Stocks healthy!</p>
                  </div>
                ) : (
                  lowStockProducts.map(p => (
                    <div key={p.id} className="p-3 hover:bg-slate-50 transition-colors flex gap-3">
                      <AlertTriangle size={16} className="text-red-500 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-semibold text-slate-800">Low Stock: {p.name}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5 font-mono">
                          SKU: {p.sku} || Only <span className="font-bold text-red-600">{p.stock} left</span>
                        </p>
                        <button
                          onClick={() => {
                            onNavigate('inventory');
                            setShowNotifications(false);
                          }}
                          className="text-[10px] text-[#735c00] font-bold hover:underline mt-1 block"
                        >
                          Replenish Inventory Now →
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Supabase Status Badge */}
        {supabaseStatus && (
          <div className="hidden sm:flex items-center">
            {supabaseStatus.connected && supabaseStatus.missingTables.length === 0 ? (
              <div 
                className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full cursor-help whitespace-nowrap"
                title={supabaseStatus.message}
              >
                <Database size={12} className={supabaseLoading ? "animate-spin animate-duration-1000" : ""} />
                <span>Supabase Live</span>
              </div>
            ) : supabaseStatus.connected && supabaseStatus.missingTables.length > 0 ? (
              <button 
                onClick={() => onNavigate('settings')}
                className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200 rounded-full hover:bg-amber-100 transition-colors whitespace-nowrap"
                title="Tables are missing! Click to view SQL script schemas."
              >
                <AlertTriangle size={12} className="animate-bounce" />
                <span>Fix Db Tables</span>
              </button>
            ) : supabaseStatus.checked && !supabaseStatus.connected ? (
              <div 
                className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200 rounded-full cursor-help whitespace-nowrap"
                title={supabaseStatus.message}
              >
                <WifiOff size={11} />
                <span>Local Cache Mode</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold bg-slate-50 text-slate-500 border border-slate-200 rounded-full animate-pulse whitespace-nowrap">
                <RefreshCw size={11} className="animate-spin" />
                <span>Linking base...</span>
              </div>
            )}
          </div>
        )}

        {/* Global Help Toggle */}
        <button 
          onClick={() => setShowHelp(!showHelp)}
          className="p-2 text-slate-500 hover:bg-[#f0f3ff] rounded-full transition-colors"
          title="Show system manual"
        >
          <HelpCircle size={18} />
        </button>

        {/* Vertical Separator */}
        <div className="h-6 w-[1.5px] bg-slate-200 mx-1"></div>

        {/* User Information Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <div 
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2 cursor-pointer hover:bg-[#f0f3ff] p-1.5 rounded-lg transition-colors select-none"
          >
            <img 
              className="w-8 h-8 rounded-full border border-slate-200 object-cover" 
              alt="Manager Avatar" 
              src={currentUser?.avatarUrl || "https://lh3.googleusercontent.com/aida-public/AB6AXuA1ZyIRlQ4RlEhaQydS0zRPpjzgtBmlzCAFDqAyHTwhxyfzfoN1ZYPiRAGlaerPSm_OkiXLvOxiq6WEdTshsesJpszcPRxOQ3Mbx736K78_d1Ht41F89IgDOP3k_jsjLcCQvwuO7OKPVpQdeVSP8wpm-r9X1OFG8F5PS4uAUORqVJcb5Uan4PbUYBn1o28i67j7Kihjvu5JH19Vd0yl1y5euYp1Mk2ZjSXQZIMVcXH_QTM0tJfrwHphuhTQoD6DUTUXNfkliiq8TDnM"}
              referrerPolicy="no-referrer"
            />
            <ChevronDown size={14} className="text-slate-500" />
          </div>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-slate-200 overflow-hidden z-50">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-100">
                <p className="text-xs font-bold text-[#000613]" id="username-display">{currentUser?.name || "Jane Doe"}</p>
                <p className="text-[9px] font-bold text-slate-400 uppercase mt-0.5">{currentUser?.role || "Systems Administrator"}</p>
              </div>
              <ul className="divide-y divide-slate-100">
                <li>
                  <button
                    onClick={() => {
                      onNavigate('settings');
                      setShowProfileMenu(false);
                    }}
                    className="w-full text-left px-4 py-2.5 text-xs text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-2"
                  >
                    <Settings size={14} />
                    Store config
                  </button>
                </li>
                {onLogout && (
                  <li>
                    <button
                      onClick={() => {
                        setShowProfileMenu(false);
                        onLogout();
                      }}
                      className="w-full text-left px-4 py-2.5 text-xs text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-2 font-medium"
                    >
                      <LogOut size={14} className="text-amber-600" />
                      Sign Out User
                    </button>
                  </li>
                )}
                <li>
                  <button
                    onClick={() => {
                      if (confirm("Reset current sessions and data default seeds?")) {
                        localStorage.clear();
                        window.location.reload();
                      }
                    }}
                    className="w-full text-left px-4 py-2.5 text-xs text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2 font-medium"
                  >
                    <LogOut size={14} />
                    Purge DB Cache
                  </button>
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Manual Drawer Modal if active */}
      {showHelp && (
        <div className="fixed inset-0 bg-[#000613]/55 backdrop-blur-sm z-50 flex justify-end">
          <div className="w-full max-w-md bg-white h-full shadow-2xl p-6 flex flex-col overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-base font-bold text-[#000613]">CMS & POS Help System</h3>
              <button 
                onClick={() => setShowHelp(false)}
                className="p-1 text-slate-400 hover:bg-slate-100 rounded-full"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-4 py-4 text-xs text-[#111c2c] leading-relaxed">
              <section>
                <h4 className="font-bold text-sm text-[#735c00] mb-1">🏪 Standard Flow</h4>
                <p>ProShop CMS couples your product directory with a simulated live point-of-sale checkout register. Sell items, register loyal users, restock shelves, and view automated accounting graphics in real time.</p>
              </section>

              <section>
                <h4 className="font-bold text-sm text-slate-900 mb-1">🛍️ Real POS Checkout Terminal</h4>
                <p>Navigate to the <span className="font-bold">Sales/POS</span> page to compile buyer carts. Search items by category, key in discount promo codes (e.g. <span className="font-mono bg-slate-100 px-1 rounded font-bold">SAVE10</span> or <span className="font-mono bg-slate-100 px-1 rounded font-bold">GOLD25</span>), lock in customer loyalty points, and deduct inventories instantly upon validation.</p>
              </section>

              <section>
                <h4 className="font-bold text-sm text-slate-900 mb-1">⚠️ Low Stock Automations</h4>
                <p>Items with quantities at or below <span className="font-bold">14 units</span> fire real-time warnings to the top bell. Go to the <span className="font-bold">Inventory</span> or <span className="font-bold">Products</span> screens to trigger rapid Restocks.</p>
              </section>

              <section>
                <h4 className="font-bold text-sm text-slate-900 mb-1">📊 Professional SVG Data Visualization</h4>
                <p>The <span className="font-bold">Reports</span> tab processes active stock pricing margins, quantity splits by main category divisions, and historical invoice trajectories without external laggy components.</p>
              </section>

              <p className="p-3 bg-[#e7eeff] text-[#001f3f] rounded-lg border border-slate-100 mt-6">
                <strong>Data Persistence:</strong> All information is safely marshaled through standard local key-value state, meaning you can reload the browser freely without losing logs.
              </p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
