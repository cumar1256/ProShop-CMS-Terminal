/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Package, 
  AlertTriangle, 
  DollarSign, 
  Percent, 
  TrendingUp, 
  ShoppingCart, 
  Users, 
  ArrowRight,
  RefreshCw,
  PlusCircle
} from 'lucide-react';
import { Product, Customer, Sale, InventoryLog } from '../types.ts';

interface DashboardViewProps {
  products: Product[];
  customers: Customer[];
  sales: Sale[];
  logs: InventoryLog[];
  onNavigate: (tab: string) => void;
  onReplenish: (productId: string, quantity: number) => void;
  onAddProductClick: () => void;
}

export default function DashboardView({ 
  products, 
  customers, 
  sales, 
  logs, 
  onNavigate,
  onReplenish,
  onAddProductClick
}: DashboardViewProps) {
  
  // Calculate stats dynamically
  const totalSKUs = products.length;
  const lowStockProducts = products.filter(p => p.stock <= 14);
  const lowStockCount = lowStockProducts.length;
  
  const totalValue = products.reduce((acc, p) => acc + (p.price * p.stock), 0);
  const activePromoCount = 3; // SAVE10, GOLD25, FREESHIP constant representation
  
  // Sales stats
  const totalRevenue = sales.reduce((acc, s) => acc + s.total, 0);

  // Category counts
  const categoryCounts = products.reduce((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + p.stock;
    return acc;
  }, {} as Record<string, number>);

  // Find recent logs
  const sortedLogs = [...logs].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 4);

  // Simple category data helper for responsive SVGs
  const categoriesList = Object.entries(categoryCounts).map(([name, value]) => ({ name, value }));
  const maxCategoryStock = Math.max(...categoriesList.map(c => c.value), 1);

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Top Banner with quick action */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <nav className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1">
            <span>Analytics</span>
            <span>/</span>
            <span className="text-slate-800 font-bold">Dashboard Overview</span>
          </nav>
          <h2 className="text-2xl md:text-3xl font-bold text-[#000613] tracking-tight">ProShop Console</h2>
          <p className="text-sm text-slate-500">Live retail command center, analytics distributions, and instant POS hooks.</p>
        </div>
        
        {/* Rapid Actions */}
        <div className="flex items-center gap-3">
          <button 
            onClick={onAddProductClick}
            className="bg-[#000613] text-white hover:bg-slate-950 font-bold px-4 py-2.5 rounded-lg text-xs flex items-center gap-1.5 transition-all shadow-md active:scale-95"
          >
            <PlusCircle size={15} />
            New SKU
          </button>
          
          <button 
            onClick={() => onNavigate('pos')}
            className="bg-[#735c00] text-white hover:brightness-110 font-bold px-4 py-2.5 rounded-lg text-xs flex items-center gap-1.5 transition-all shadow-md active:scale-95"
          >
            <ShoppingCart size={15} />
            Open POS
          </button>
        </div>
      </div>

      {/* Bento Grid Stats Card (matches high fidelity metrics in screen mockup) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* SKU Card */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 border-l-4 border-[#735c00] shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total SKUs</span>
              <Package size={18} className="text-slate-400" />
            </div>
            <p className="text-3xl font-extrabold text-[#000613] mt-2">{totalSKUs.toLocaleString()}</p>
          </div>
          <div className="flex items-center gap-1 text-green-600 text-xs font-bold mt-4">
            <TrendingUp size={14} />
            <span>+12% vs last month</span>
          </div>
        </div>

        {/* Low Stock Card */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 border-l-4 border-red-600 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Low Stock Alerts</span>
              <AlertTriangle size={18} className="text-red-600" />
            </div>
            <p className="text-3xl font-extrabold text-[#000613] mt-2">{lowStockCount}</p>
          </div>
          <div className="flex items-center gap-1 text-red-600 text-xs font-bold mt-4">
            <span>Requires immediate replenishment</span>
          </div>
        </div>

        {/* Total Value Card */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 border-l-4 border-[#001f3f] shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Catalog Value</span>
              <DollarSign size={18} className="text-slate-400" />
            </div>
            <p className="text-3xl font-extrabold text-[#000613] mt-2">${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          </div>
          <div className="text-xs text-slate-400 mt-4">
            Estimated wholesale cost basis
          </div>
        </div>

        {/* Active Promos Card */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 border-l-4 border-[#fed65b] shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Promos</span>
              <Percent size={18} className="text-[#735c00]" />
            </div>
            <p className="text-3xl font-extrabold text-[#000613] mt-2">{activePromoCount}</p>
          </div>
          <div className="flex items-center gap-1 text-[#745c00] text-xs font-bold mt-4">
            <span>Ending in 2 days</span>
          </div>
        </div>

      </div>

      {/* Main Stats Graph and replenishment section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left 2 Columns: Category distribution and sales analytics */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-sm text-[#000613]">Visual stock balance</h3>
              <p className="text-xs text-slate-400">Inventory item distribution and volume grouped by categories.</p>
            </div>
            <button 
              onClick={() => onNavigate('reports')} 
              className="text-xs text-[#735c00] font-bold hover:underline flex items-center gap-1"
            >
              Full Analytics <ArrowRight size={14} />
            </button>
          </div>

          {/* Elegant Custom SVG Category Bar Chart */}
          <div className="space-y-4">
            {categoriesList.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">Your store has no products seeded. Head to configurations to load seed data.</p>
            ) : (
              categoriesList.map((cat, index) => {
                const percent = (cat.value / maxCategoryStock) * 100;
                return (
                  <div key={cat.name} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-[#000613]">{cat.name}</span>
                      <span className="font-mono text-slate-500 font-semibold">{cat.value} units</span>
                    </div>
                    <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                      <div 
                        style={{ width: `${percent}%` }}
                        className={`h-full rounded-full transition-all duration-1000 ${
                          index % 3 === 0 ? 'bg-[#000613]' : index % 3 === 1 ? 'bg-[#735c00]' : 'bg-[#fed65b]'
                        }`}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-3 gap-2 pt-4 border-t border-slate-100 text-center">
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Total Sales count</p>
              <p className="text-base font-extrabold text-[#000613] mt-1">{sales.length}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Gross cash flow</p>
              <p className="text-base font-extrabold text-[#735c00] mt-1">${totalRevenue.toFixed(2)}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Total Customers</p>
              <p className="text-base font-extrabold text-indigo-950 mt-1">{customers.length}</p>
            </div>
          </div>
        </div>

        {/* Right 1 Column: Rapid Replenish List / Alarm board */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="pb-2 border-b border-slate-100">
              <h3 className="font-bold text-sm text-[#000613] flex items-center gap-1.5">
                <AlertTriangle size={15} className="text-red-500" />
                Critical Low Stock Board
              </h3>
              <p className="text-[11px] text-slate-400">Replenish list showing items at or below 14 units limit.</p>
            </div>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {lowStockCount === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">
                  <ShieldCheckIcon className="h-10 w-10 text-green-500 mx-auto mb-2" />
                  <p className="font-bold text-[#000613]">All clear!</p>
                  <p className="text-[11px] mt-0.5">Your catalog is fully stocked above trigger lines.</p>
                </div>
              ) : (
                lowStockProducts.map(p => (
                  <div key={p.id} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg border border-slate-100 hover:border-red-200 transition-colors">
                    <div className="min-w-0 pr-2">
                      <p className="text-xs font-bold text-[#000613] truncate">{p.name}</p>
                      <p className="text-[10px] text-slate-500 font-mono truncate">Stock: <span className="font-bold text-red-500">{p.stock} Units</span></p>
                    </div>
                    <button 
                      onClick={() => onReplenish(p.id, 100)}
                      className="px-2 py-1 bg-red-100 text-red-800 text-[10px] font-bold rounded hover:bg-red-200 transition-colors shrink-0 flex items-center gap-1"
                      title="Instantly order 100 counts"
                    >
                      <RefreshCw size={10} />
                      +100
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <button 
            onClick={() => onNavigate('inventory')}
            className="w-full mt-4 py-2 border border-slate-200 text-slate-600 hover:text-slate-900 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors uppercase tracking-wider"
          >
            All Inventory Adjustments
            <ArrowRight size={13} />
          </button>
        </div>

      </div>

      {/* Grid: Recent Logs & Active Register Sales Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Recent Inventory Registry logs */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100 mb-4">
            <div>
              <h3 className="font-bold text-sm text-[#000613]">Warehouse audit trail</h3>
              <p className="text-xs text-slate-400">Recent manual and automatic inventory log entries.</p>
            </div>
            <button 
              onClick={() => onNavigate('inventory')}
              className="text-xs text-[#735c00] font-bold hover:underline"
            >
              Audits →
            </button>
          </div>

          <div className="space-y-4">
            {sortedLogs.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No transactions registered yet.</p>
            ) : (
              sortedLogs.map(log => (
                <div key={log.id} className="flex justify-between items-start text-xs border-b border-slate-50 pb-2.5 last:border-0 last:pb-0">
                  <div>
                    <p className="font-bold text-slate-900">{log.productName}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • By {log.userName}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded ${
                      log.changeType === 'RESTOCK' ? 'bg-green-100 text-green-800' :
                      log.changeType === 'SALE' ? 'bg-amber-100 text-amber-800' :
                      'bg-slate-100 text-slate-800'
                    }`}>
                      {log.quantity > 0 ? `+${log.quantity}` : log.quantity} units
                    </span>
                    <p className="text-[9px] text-slate-400 font-bold tracking-wide mt-1">{log.changeType}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent POS Sales Invoices */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100 mb-4">
            <div>
              <h3 className="font-bold text-sm text-[#000613]">Recent POS register sales</h3>
              <p className="text-xs text-slate-400">Real-time terminal receipt logs and totals.</p>
            </div>
            <button 
              onClick={() => onNavigate('reports')}
              className="text-xs text-[#735c00] font-bold hover:underline"
            >
              Invoices →
            </button>
          </div>

          <div className="space-y-4 font-body-md text-xs">
            {sales.length === 0 ? (
              <div className="text-center py-8 text-neutral-400">
                <p>Register empty. Run simulated transactions on the POS screen.</p>
              </div>
            ) : (
              [...sales].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 4).map(sale => (
                <div key={sale.id} className="flex justify-between items-center border-b border-slate-50 pb-2.5 last:border-0 last:pb-0">
                  <div>
                    <h5 className="font-bold text-[#000613]">{sale.customerName || 'Walk-in Customer'}</h5>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                      Inv #{sale.id.slice(0, 8).toUpperCase()} • {sale.items.length} items • {new Date(sale.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-[#735c00]">${sale.total.toFixed(2)}</p>
                    {sale.discount > 0 && (
                      <p className="text-[9px] text-red-500 font-bold">-${sale.discount.toFixed(2)} coupon</p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}

// Inline placeholder icon
function ShieldCheckIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg 
      {...props} 
      xmlns="http://www.w3.org/2000/svg" 
      fill="none" 
      viewBox="0 0 24 24" 
      stroke="currentColor" 
      strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  );
}
