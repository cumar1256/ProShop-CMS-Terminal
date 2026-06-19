/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Database, Plus, Minus, RotateCw, History, Package, ShieldCheck } from 'lucide-react';
import { Product, InventoryLog } from '../types.ts';

interface InventoryViewProps {
  products: Product[];
  logs: InventoryLog[];
  onAdjustStock: (productId: string, amount: number, changeType: 'RESTOCK' | 'SALE' | 'ADJUSTMENT' | 'MANUAL_DECREASE') => void;
}

export default function InventoryView({ products, logs, onAdjustStock }: InventoryViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  
  // Refined adjustments state
  const [selectedProductId, setSelectedProductId] = useState('');
  const [adjAmount, setAdjAmount] = useState('10');
  const [adjType, setAdjType] = useState<'RESTOCK' | 'ADJUSTMENT'>('RESTOCK');

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId) {
      alert("Please select a physical product from the options dropdown.");
      return;
    }

    const value = parseInt(adjAmount, 10);
    if (isNaN(value) || value <= 0) {
      alert("Key in a valid integer stock quantity offset greater than zero.");
      return;
    }

    const matchedProd = products.find(p => p.id === selectedProductId);
    if (!matchedProd) return;

    if (adjType === 'ADJUSTMENT' && matchedProd.stock - value < 0) {
      alert(`Negative stock error! Available stock for ${matchedProd.name} is only ${matchedProd.stock}. cannot adjust below zero.`);
      return;
    }

    // Call callback to let central state update lists
    onAdjustStock(
      selectedProductId, 
      adjType === 'RESTOCK' ? value : -value, 
      adjType === 'RESTOCK' ? 'RESTOCK' : 'ADJUSTMENT'
    );

    // Form clear success notice
    setAdjAmount('10');
    alert(`Successfully applied modification to ${matchedProd.name}!`);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Title */}
      <div>
        <nav className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1">
          <span>Enterprise Logistics</span>
          <span>/</span>
          <span className="text-slate-800 font-bold">Stock Controls</span>
        </nav>
        <h2 className="text-2xl font-black text-[#000613] tracking-tight">Inventory Stock Adjustments</h2>
        <p className="text-sm text-slate-500 mt-1">Regulate outstanding stock logs, order bulk replenishment counts, and inspect the physical warehouse logs feed.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Columns: Fast Replenish & Manual Audit Panel */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 lg:col-span-2 space-y-6">
          <div className="pb-3 border-b border-slate-100 flex justify-between items-center">
            <h3 className="font-bold text-sm text-[#000613] flex items-center gap-1.5">
              <Database size={16} className="text-[#735c00]" />
              Rapid Adjustment Controls
            </h3>
            <span className="text-[10px] bg-slate-100 text-slate-400 font-bold uppercase py-0.5 px-2 rounded-full">Authorized Warehouse Station</span>
          </div>

          <form onSubmit={handleAdjustSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end text-xs font-body-md">
            
            {/* Pick Product dropdown options */}
            <div className="space-y-1 md:col-span-1">
              <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Select Product Catalog Entry</label>
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 font-semibold text-slate-800 outline-none focus:ring-1 focus:ring-[#735c00]"
              >
                <option value="">-- Choose Segment --</option>
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.name} (SKU: {p.sku} || Stock: {p.stock})</option>
                ))}
              </select>
            </div>

            {/* Adjustment Type Selection */}
            <div className="space-y-1">
              <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Operation Mode</label>
              <div className="flex bg-slate-100 p-1.5 rounded-lg border border-slate-200">
                <button
                  type="button"
                  onClick={() => setAdjType('RESTOCK')}
                  className={`flex-1 py-1 text-center font-bold rounded ${adjType === 'RESTOCK' ? 'bg-[#735c00] text-white' : 'text-slate-500'}`}
                >
                  Restock (+)
                </button>
                <button
                  type="button"
                  onClick={() => setAdjType('ADJUSTMENT')}
                  className={`flex-1 py-1 text-center font-bold rounded ${adjType === 'ADJUSTMENT' ? 'bg-red-600 text-white' : 'text-slate-500'}`}
                >
                  Reduce (-)
                </button>
              </div>
            </div>

            {/* Quantity Count */}
            <div className="space-y-1">
              <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Unit Offset Volume</label>
              <div className="flex gap-2">
                <input 
                  type="number"
                  min="1"
                  required
                  value={adjAmount}
                  onChange={(e) => setAdjAmount(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-bold focus:ring-1 focus:ring-[#735c00]"
                />
                
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#000613] text-white font-bold rounded-lg whitespace-nowrap hover:bg-[#111c2c] transition-all"
                >
                  Apply Offset
                </button>
              </div>
            </div>

          </form>

          {/* Quick Restock Cards Table */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <h4 className="text-xs font-extrabold text-slate-800">Quick batch order shortcuts (+300 units)</h4>
            <p className="text-[11px] text-slate-400">Order 300 volume counts instantly from active supplier registries.</p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {products.slice(0, 3).map(p => (
                <div key={p.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex justify-between items-center text-xs">
                  <div>
                    <h5 className="font-bold text-slate-900 truncate max-w-[120px]">{p.name}</h5>
                    <span className="text-[10px] text-slate-400 font-mono">Stock: {p.stock} units</span>
                  </div>
                  <button
                    onClick={() => onAdjustStock(p.id, 300, 'RESTOCK')}
                    className="px-2 py-1 bg-[#ffe088]/30 hover:bg-[#ffe088]/80 text-[#745c00] font-black rounded text-[10px]"
                  >
                    +300 Units
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right 1 Column: Audit Logs Timeline history feed */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="pb-3 border-b border-slate-100 flex justify-between items-center">
            <h3 className="font-bold text-sm text-[#000613] flex items-center gap-1.5">
              <History size={16} className="text-[#000613]" />
              Audit Logs History ({logs.length})
            </h3>
          </div>

          <div className="space-y-4 max-h-[440px] overflow-y-auto pr-1">
            {logs.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-12">No inventory logged transactions recorded yet.</p>
            ) : (
              [...logs].sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).map((log, index) => (
                <div key={log.id} className="text-xs relative pl-4 border-l-2 border-dashed border-slate-200 pb-4 last:border-0 last:pb-0">
                  <span className={`absolute -left-1.5 top-0.5 w-3 h-3 rounded-full ${
                    log.changeType === 'RESTOCK' ? 'bg-emerald-500' : 
                    log.changeType === 'SALE' ? 'bg-amber-500' : 'bg-red-500'
                  }`} />
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 float-right">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <h5 className="font-bold text-[#000613]">{log.productName}</h5>
                    <p className="text-[#735c00] font-sans font-extrabold mt-0.5">
                      {log.quantity > 0 ? `+${log.quantity}` : log.quantity} units shifted
                    </p>
                    <p className="text-[10px] text-slate-400 font-semibold mt-1">
                      Type: <span className="font-bold text-slate-500 uppercase">{log.changeType}</span> • By {log.userName}
                    </p>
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
