/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Truck, Plus, Mail, Phone, Edit, User, Globe, AlertCircle } from 'lucide-react';
import { Supplier } from '../types.ts';

interface SuppliersViewProps {
  suppliers: Supplier[];
  onAddSupplier: (supplier: Omit<Supplier, 'id'>) => void;
  onToggleSupplierStatus: (supplierId: string) => void;
  onEditSupplier?: (supplier: Supplier) => void;
}

export default function SuppliersView({ suppliers, onAddSupplier, onToggleSupplierStatus }: SuppliersViewProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Form Fields
  const [name, setName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState('Electronics');

  const filteredSuppliers = suppliers.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAddSupplier({
      name: name.trim(),
      contactPerson: contactPerson.trim(),
      email: email.trim(),
      phone: phone.trim(),
      category,
      status: 'Active'
    });

    setIsModalOpen(false);
    setName('');
    setContactPerson('');
    setEmail('');
    setPhone('');
    setCategory('Electronics');
  };

  return (
    <div className="space-y-6 animate-fade-in animate-duration-300">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <nav className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1">
            <span>Logistics</span>
            <span>/</span>
            <span className="text-slate-800 font-bold">Supply Chains</span>
          </nav>
          <h2 className="text-2xl font-black text-[#000613] tracking-tight">Suppliers Registry</h2>
          <p className="text-xs text-slate-500 mt-0.5">Track external manufacturer organizations, dispatch contacts, and active contract metrics.</p>
        </div>

        <button 
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 bg-[#000613] text-white hover:bg-slate-950 font-bold rounded-lg text-xs flex items-center gap-1.5 transition-colors tracking-wide shrink-0"
        >
          <Plus size={15} />
          Add Supplier Group
        </button>
      </div>

      {/* Grid view of suppliers */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        
        <div className="mb-4">
          <input 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-xs bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs outline-none focus:ring-1 focus:ring-[#735c00] text-[#000613] font-medium" 
            placeholder="Search manufacturers..."
            type="text"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSuppliers.map(sup => (
            <div key={sup.id} className="border border-slate-200 rounded-xl p-5 hover:border-[#735c00]/30 transition-shadow space-y-4 shadow-xs relative">
              
              <div className="flex items-start justify-between">
                <div>
                  <span className="px-2 py-0.5 text-[9px] bg-slate-100 text-slate-600 font-black tracking-wider uppercase rounded-full">
                    {sup.category}
                  </span>
                  <h4 className="font-bold text-sm text-[#000613] mt-2 line-clamp-1">{sup.name}</h4>
                </div>
                
                {/* Active Toggle Status toggle pill */}
                <button 
                  onClick={() => onToggleSupplierStatus(sup.id)}
                  className={`px-3 py-1 text-[10px] font-black rounded-lg transition-colors shrink-0 ${
                    sup.status === 'Active' 
                      ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200' 
                      : 'bg-red-50 text-red-500 hover:bg-red-100 border border-red-100'
                  }`}
                  title="Click to toggle activation state"
                >
                  {sup.status}
                </button>
              </div>

              {/* Grid content contact metrics */}
              <div className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-100 font-body-md">
                <p className="flex items-center gap-2">
                  <User size={13} className="text-[#735c00]" />
                  <span className="font-bold text-slate-800">{sup.contactPerson}</span> (Direct Lead)
                </p>
                <p className="flex items-center gap-2">
                  <Mail size={13} className="text-slate-400" />
                  <span>{sup.email}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone size={13} className="text-slate-400" />
                  <span>{sup.phone}</span>
                </p>
              </div>

              <div className="flex justify-end pt-3 text-[11px] font-bold text-slate-400">
                <span>Account ID: {sup.id.toUpperCase()}</span>
              </div>

            </div>
          ))}
        </div>

      </div>

      {/* Add dialog modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-[#000613]/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-300 w-full max-w-sm overflow-hidden animate-zoom-in">
            
            <div className="px-4 py-3 bg-[#000613] font-bold text-xs text-white uppercase tracking-wider flex justify-between items-center">
              <span>Onboard Supplier Partner</span>
              <button onClick={() => setIsModalOpen(false)}>✕</button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-3 text-xs">
              
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Supplier Corporation Name
                </label>
                <input 
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded py-1.5 px-2.5 outline-none focus:ring-1 focus:ring-[#735c00]"
                  placeholder="e.g. Acme Electrics Co."
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Key Direct Contact Person
                </label>
                <input 
                  type="text"
                  required
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded py-1.5 px-2.5 outline-none"
                  placeholder="e.g. David Vance"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Corporate Email
                </label>
                <input 
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded py-1.5 px-2.5 outline-none"
                  placeholder="vance@luminatech.com"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Phone Number
                </label>
                <input 
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded py-1.5 px-2.5 outline-none"
                  placeholder="206-555-0112"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Supply Category Segment
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded py-1.5 px-2 text-xs focus:ring-1 focus:ring-[#735c00] outline-none font-bold"
                >
                  <option value="Electronics">Electronics</option>
                  <option value="Home & Living">Home & Living</option>
                  <option value="Accessories">Accessories</option>
                  <option value="Apparel">Apparel</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 text-slate-500 font-bold hover:bg-slate-50 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#735c00] text-white hover:brightness-110 font-bold rounded"
                >
                  Onboard Group
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
