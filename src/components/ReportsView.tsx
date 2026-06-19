/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { BarChart, TrendingUp, DollarSign, Tag, Clock, Award, Landmark, RefreshCw } from 'lucide-react';
import { Product, Sale } from '../types.ts';

interface ReportsViewProps {
  products: Product[];
  sales: Sale[];
}

export default function ReportsView({ products, sales }: ReportsViewProps) {
  const [activeSegment, setActiveSegment] = useState<'REVENUE' | 'STOCK'>('REVENUE');

  // Calculations
  const grossProceeds = useMemo(() => sales.reduce((acc, s) => acc + s.total, 0), [sales]);
  const grossDiscountApplied = useMemo(() => sales.reduce((acc, s) => acc + s.discount, 0), [sales]);
  const activeCapitalBasis = useMemo(() => products.reduce((acc, p) => acc + (p.price * p.stock), 0), [products]);

  // Category revenue split helper
  const categoryProceeds = useMemo(() => {
    const counts: Record<string, number> = {};
    sales.forEach(sale => {
      sale.items.forEach(item => {
        // Find main catalog category if logged
        const prd = products.find(p => p.id === item.productId || p.sku === item.sku);
        const cat = prd ? prd.category : 'General Retail';
        counts[cat] = (counts[cat] || 0) + (item.price * item.quantity);
      });
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [sales, products]);

  // Find maximum category revenue for scaling SVGs
  const maxCategoryRevenue = useMemo(() => {
    if (categoryProceeds.length === 0) return 1;
    return Math.max(...categoryProceeds.map(c => c.value), 1);
  }, [categoryProceeds]);

  // Product sales volume counters tracker
  const productVolumeRank = useMemo(() => {
    const list: Record<string, { name: string; sku: string; price: number; units: number }> = {};
    sales.forEach(sale => {
      sale.items.forEach(item => {
        if (!list[item.productId]) {
          list[item.productId] = { name: item.name, sku: item.sku, price: item.price, units: 0 };
        }
        list[item.productId].units += item.quantity;
      });
    });
    return Object.values(list).sort((a,b) => b.units - a.units).slice(0, 4);
  }, [sales]);

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <nav className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1">
            <span>Corporate Audit</span>
            <span>/</span>
            <span className="text-slate-800 font-bold">Performance Analytics</span>
          </nav>
          <h2 className="text-2xl font-black text-[#000613] tracking-tight font-sans">Business Intelligence</h2>
          <p className="text-xs text-slate-500 mt-1">Review transaction velocities, outstanding inventory values, and product performance indexes.</p>
        </div>

        <button 
          onClick={() => window.location.reload()}
          className="p-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg text-xs font-bold flex items-center gap-1"
          title="Recalculate report analytics metrics"
        >
          <RefreshCw size={13} />
          Refresh
        </button>
      </div>

      {/* Grid Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Gross Capital Cash */}
        <div className="bg-[#000613] text-white p-5 rounded-xl flex items-center justify-between shadow-md">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Gross Sales proceeds</span>
            <h3 className="text-2xl font-black mt-1 text-[#ffe088]">${grossProceeds.toFixed(2)}</h3>
            <p className="text-[10px] text-slate-400 mt-1">Real-time checkout cashflow</p>
          </div>
          <div className="p-3 bg-white/10 rounded-lg text-[#ffe088]">
            <Landmark size={22} />
          </div>
        </div>

        {/* Catalog asset worth */}
        <div className="bg-white text-slate-800 p-5 rounded-xl border border-slate-200 flex items-center justify-between shadow-sm">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Catalog Asset Worth</span>
            <h3 className="text-2xl font-extrabold text-[#000613] mt-1">${activeCapitalBasis.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
            <p className="text-[10px] text-slate-400 mt-1">In-stock wholesale net evaluation</p>
          </div>
          <div className="p-3 bg-slate-100 rounded-lg text-[#735c00]">
            <DollarSign size={22} />
          </div>
        </div>

        {/* Coupons applied worth */}
        <div className="bg-white text-slate-800 p-5 rounded-xl border border-slate-200 flex items-center justify-between shadow-sm">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Discounts Handed out</span>
            <h3 className="text-2xl font-extrabold text-[#000613] mt-1">${grossDiscountApplied.toFixed(2)}</h3>
            <p className="text-[10px] text-slate-400 mt-1">Promotional coupon code cuts</p>
          </div>
          <div className="p-3 bg-red-50 text-red-600 rounded-lg">
            <Tag size={22} />
          </div>
        </div>

        {/* Total Receipts */}
        <div className="bg-white text-slate-800 p-5 rounded-xl border border-slate-200 flex items-center justify-between shadow-sm">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Checkout Invoices</span>
            <h3 className="text-2xl font-extrabold text-[#000613] mt-1">{sales.length} Checks</h3>
            <p className="text-[10px] text-slate-400 mt-1">Simulated customers resolved</p>
          </div>
          <div className="p-3 bg-slate-100 rounded-lg text-slate-600">
            <Clock size={22} />
          </div>
        </div>

      </div>

      {/* Analytics Chart Block */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Revenue Volume Grouped by Categories Visualizer */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="pb-3 border-b border-slate-100">
            <h3 className="font-bold text-sm text-[#000613] flex items-center gap-1.5">
              <BarChart size={16} className="text-[#000613]" />
              Active Category Income Distributions ($)
            </h3>
            <p className="text-[11px] text-slate-400">Income metrics generated during custom terminal checkout receipts.</p>
          </div>

          <div className="space-y-4 pt-2">
            {categoryProceeds.length === 0 ? (
              <div className="text-center py-16 text-slate-400">
                <p className="text-xs font-semibold">Ready for active sales data.</p>
                <p className="text-[11px]">Compile a customer checkout cart on the POS screen to populate charts.</p>
              </div>
            ) : (
              categoryProceeds.map((node, i) => {
                const ratio = (node.value / maxCategoryRevenue) * 100;
                return (
                  <div key={node.name} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-slate-700">{node.name}</span>
                      <span className="font-mono text-[#735c00] font-extrabold">${node.value.toFixed(2)}</span>
                    </div>

                    <div className="w-full bg-slate-50 h-6 border border-slate-200 rounded overflow-hidden flex items-center px-1">
                      <div 
                        style={{ width: `${ratio}%` }} 
                        className={`h-4 rounded-sm transition-all duration-700 flex items-center justify-end pr-2 text-[9px] font-black text-white ${
                          i % 3 === 0 ? 'bg-[#000613]' : i % 3 === 1 ? 'bg-[#735c00]' : 'bg-[#fed65b]'
                        }`}
                      >
                        {ratio > 15 && `${ratio.toFixed(0)}%`}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Top items volume drivers ranking board */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="pb-3 border-b border-slate-100">
            <h3 className="font-bold text-sm text-[#000613] flex items-center gap-1.5">
              <Award size={16} className="text-[#ffe088]" />
              Store high-velocity retail drivers
            </h3>
            <p className="text-[11px] text-slate-400">Highest volume product items sorted by cumulative quantities sold.</p>
          </div>

          <div className="space-y-3 pt-2">
            {productVolumeRank.length === 0 ? (
              <p className="text-xs text-slate-400 py-12 text-center font-medium">Checkout logs empty. Register transactions to rank performance.</p>
            ) : (
              productVolumeRank.map((item, idx) => (
                <div key={item.sku} className="p-3 bg-slate-50 border border-slate-150 rounded-lg hover:border-slate-300 transition-colors flex justify-between items-center text-xs">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 flex items-center justify-center bg-[#000613] text-white font-black text-[11px] rounded-full">
                      {idx + 1}
                    </span>
                    <div>
                      <h4 className="font-bold text-slate-800">{item.name}</h4>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">{item.sku} • Price: ${item.price.toFixed(2)}</p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="px-3 py-1 bg-amber-100 text-amber-900 rounded font-black font-mono text-[10px]">
                      {item.units} Sold
                    </span>
                    <p className="text-[9px] text-[#735c00] font-bold mt-1">Total: ${(item.units * item.price).toFixed(2)}</p>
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
