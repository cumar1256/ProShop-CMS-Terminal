/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Users, Plus, Mail, Phone, Edit, Trash2, Award, PiggyBank, Briefcase } from 'lucide-react';
import { Customer } from '../types.ts';

interface CustomersViewProps {
  customers: Customer[];
  onAddCustomer: (customer: Omit<Customer, 'id'>) => void;
  onEditCustomer: (customer: Customer) => void;
  onDeleteCustomer: (customerId: string) => void;
}

export default function CustomersView({ 
  customers, 
  onAddCustomer, 
  onEditCustomer, 
  onDeleteCustomer 
}: CustomersViewProps) {
  
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [loyaltyPoints, setLoyaltyPoints] = useState('0');

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.includes(searchTerm)
  );

  const handleOpenAddModal = () => {
    setEditingCustomer(null);
    setName('');
    setEmail('');
    setPhone('');
    setLoyaltyPoints('10'); // Default welcome points
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (c: Customer) => {
    setEditingCustomer(c);
    setName(c.name);
    setEmail(c.email);
    setPhone(c.phone);
    setLoyaltyPoints(c.loyaltyPoints.toString());
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      alert("Name is required!");
      return;
    }

    const pointsNum = parseInt(loyaltyPoints, 10);

    if (editingCustomer) {
      onEditCustomer({
        id: editingCustomer.id,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        ordersCount: editingCustomer.ordersCount,
        totalSpent: editingCustomer.totalSpent,
        loyaltyPoints: isNaN(pointsNum) ? 0 : pointsNum
      });
    } else {
      onAddCustomer({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        ordersCount: 0,
        totalSpent: 0,
        loyaltyPoints: isNaN(pointsNum) ? 10 : pointsNum
      });
    }

    setIsModalOpen(false);
  };

  // Quick stats derived
  const totalspentAmount = customers.reduce((acc, c) => acc + c.totalSpent, 0);
  const totalPoints = customers.reduce((acc, c) => acc + c.loyaltyPoints, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <nav className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1">
            <span>Core CRM</span>
            <span>/</span>
            <span className="text-slate-800 font-bold">User Directory</span>
          </nav>
          <h2 className="text-2xl font-black text-[#000613] tracking-tight">Customer Directory</h2>
          <p className="text-xs text-slate-500 mt-0.5">Maintain client profiles, trace physical invoice spent totals, and control loyalty reward balances.</p>
        </div>

        <button 
          onClick={handleOpenAddModal}
          className="px-4 py-2.5 bg-[#000613] text-white hover:bg-slate-950 font-bold rounded-lg text-xs flex items-center gap-1.5 transition-colors tracking-wide shrink-0"
        >
          <Plus size={15} />
          Register Customer
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-slate-100 rounded-lg text-[#000613]">
            <Users size={20} />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Registered Loyalty Base</p>
            <p className="text-xl font-extrabold text-[#000613] mt-0.5">{customers.length} Profiles</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-amber-55/20 text-[#735c00] bg-[#ffe088]/20 rounded-lg">
            <Award size={20} />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Loyalty Points Circulating</p>
            <p className="text-xl font-extrabold text-amber-900 mt-0.5">{totalPoints.toLocaleString()} LP</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-800 rounded-lg">
            <PiggyBank size={20} />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Customer Transactions</p>
            <p className="text-xl font-extrabold text-emerald-900 mt-0.5">${totalspentAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })}</p>
          </div>
        </div>

      </div>

      {/* CRM Card lists */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        
        {/* Dynamic lookup input */}
        <div className="p-4 bg-slate-50 border-b border-slate-200">
          <div className="relative max-w-sm">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
            <input 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg py-1.5 pl-9 pr-4 text-xs focus:ring-1 focus:ring-[#735c00] outline-none text-[#111c2c] placeholder-slate-400 font-medium" 
              placeholder="Search customers by lookup terms..." 
              type="text"
            />
          </div>
        </div>

        {/* Client Table elements */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-[10px] tracking-widest text-slate-500 uppercase border-b border-slate-200">
                <th className="px-6 py-4 font-extrabold">Name</th>
                <th className="px-6 py-4 font-extrabold">Contact Card</th>
                <th className="px-6 py-4 font-extrabold text-center">Orders Checkout</th>
                <th className="px-6 py-4 font-extrabold text-right">Sum Spent</th>
                <th className="px-6 py-4 font-extrabold text-center text-amber-800">Reward Balance</th>
                <th className="px-6 py-4 font-extrabold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-400 font-semibold text-xs">
                    No customers found matching search filters.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map(c => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    
                    {/* Name */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-[#001f3f] text-white font-bold rounded-full flex items-center justify-center">
                          {c.name.split(' ').map(n=>n[0]).join('')}
                        </div>
                        <span className="font-bold text-slate-800">{c.name}</span>
                      </div>
                    </td>

                    {/* Email / Phone combo */}
                    <td className="px-6 py-4">
                      <div className="space-y-0.5">
                        <p className="flex items-center gap-1 text-slate-600">
                          <Mail size={12} className="text-slate-400" />
                          {c.email || 'N/A'}
                        </p>
                        <p className="flex items-center gap-1 text-[10px] text-slate-500">
                          <Phone size={10} className="text-slate-400" />
                          {c.phone || 'N/A'}
                        </p>
                      </div>
                    </td>

                    {/* Order count */}
                    <td className="px-6 py-4 text-center whitespace-nowrap font-bold text-slate-700">
                      {c.ordersCount} invoices
                    </td>

                    {/* Spent */}
                    <td className="px-6 py-4 text-right whitespace-nowrap font-extrabold text-[#735c00]">
                      ${c.totalSpent.toFixed(2)}
                    </td>

                    {/* Loyalty reward rating */}
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <span className="px-2.5 py-1 text-[10px] bg-amber-100 text-amber-800 font-black rounded-full font-sans tracking-tight">
                        ★ {c.loyaltyPoints} points
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button 
                          onClick={() => handleOpenEditModal(c)}
                          className="p-1 px-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded flex items-center gap-1 text-[10px] font-bold"
                        >
                          <Edit size={11} />
                          Edit
                        </button>
                        <button 
                          onClick={() => {
                            if (confirm(`Remove custom profile "${c.name}" from account matrix?`)) {
                              onDeleteCustomer(c.id);
                            }
                          }}
                          className="p-1 text-slate-400 hover:text-red-500"
                          title="Purge Profile"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* Add / Edit modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-[#000613]/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-300 w-full max-w-sm overflow-hidden animate-zoom-in">
            
            <div className="px-4 py-3 bg-[#000613] text-white flex justify-between items-center">
              <h3 className="font-bold text-xs tracking-wider uppercase">
                {editingCustomer ? "Edit Customer Record" : "Register Loyalty Account"}
              </h3>
              <button onClick={() => setIsModalOpen(false)}>✕</button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-3 text-xs">
              
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Full Customer Name
                </label>
                <input 
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded py-1.5 px-2.5 outline-none focus:ring-1 focus:ring-[#735c00]"
                  placeholder="e.g. Sarah Connor"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Primary Email Account
                </label>
                <input 
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded py-1.5 px-2.5 outline-none focus:ring-1 focus:ring-[#735c00]"
                  placeholder="name@company.com"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Phone Coordinates
                </label>
                <input 
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded py-1.5 px-2.5 outline-none focus:ring-1 focus:ring-[#735c00]"
                  placeholder="555-0199"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Loyalty Point Wallet Ledger
                </label>
                <input 
                  type="number"
                  min="0"
                  required
                  value={loyaltyPoints}
                  onChange={(e) => setLoyaltyPoints(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded py-1.5 px-2.5 outline-none focus:ring-1 focus:ring-[#735c00]"
                />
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
                  Save Account
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
