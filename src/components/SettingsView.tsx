/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Settings, Save, RotateCcw, AlertTriangle, Store, User, UploadCloud, Database, Clipboard, CheckCircle, Flame, ExternalLink } from 'lucide-react';
import { SUPABASE_SQL_SCHEMA } from '../lib/supabase.ts';

interface SettingsViewProps {
  storeName: string;
  setStoreName: (name: string) => void;
  taxRate: number;
  setTaxRate: (rate: number) => void;
  onResetDatabase: () => void;
  currentUser: { name: string; role: string; avatarUrl: string } | null;
  onUpdateCurrentUser: (user: { name: string; role: string; avatarUrl: string }) => void;
  supabaseStatus?: {
    checked: boolean;
    connected: boolean;
    message: string;
    missingTables: string[];
  };
  supabaseLoading?: boolean;
}

export default function SettingsView({ 
  storeName, 
  setStoreName, 
  taxRate, 
  setTaxRate, 
  onResetDatabase,
  currentUser,
  onUpdateCurrentUser,
  supabaseStatus,
  supabaseLoading
}: SettingsViewProps) {
  // Store Config States
  const [localStoreName, setLocalStoreName] = useState(storeName);
  const [localTaxRate, setLocalTaxRate] = useState((taxRate * 100).toString());

  // Personal Profile States
  const [profileName, setProfileName] = useState(currentUser?.name || '');
  const [profileRole, setProfileRole] = useState(currentUser?.role || '');
  const [profileImage, setProfileImage] = useState(currentUser?.avatarUrl || '');
  const [isDraggingProfile, setIsDraggingProfile] = useState(false);

  // Supabase Copy Schema State
  const [copied, setCopied] = useState(false);
  const handleCopySchema = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveStore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!localStoreName.trim()) {
      alert("Please key in a valid store name descriptor.");
      return;
    }

    const prsTax = parseFloat(localTaxRate);
    if (isNaN(prsTax) || prsTax < 0 || prsTax > 99) {
      alert("Please enter a valid tax percentage rate between 0% and 99%.");
      return;
    }

    setStoreName(localStoreName.trim());
    setTaxRate(prsTax / 100);
    alert("Store global configurations saved successfully!");
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim()) {
      alert("Profile Display Name cannot be empty.");
      return;
    }
    if (!profileRole.trim()) {
      alert("Profile Official Role cannot be empty.");
      return;
    }

    onUpdateCurrentUser({
      name: profileName.trim(),
      role: profileRole.trim(),
      avatarUrl: profileImage || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&auto=format&fit=crop&q=80'
    });
    alert("Your Administrator Profile details and avatar photo have been successfully updated!");
  };

  const handleProcessProfileFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert("Only graphics format image files are supported for your administrator avatar.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setProfileImage(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-8 animate-fade-in text-xs text-[#111c2c]">
      
      {/* Title */}
      <div>
        <nav className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1">
          <span>Maintenance</span>
          <span>/</span>
          <span className="text-slate-800 font-bold">System Management</span>
        </nav>
        <h2 className="text-2xl font-black text-[#000613] tracking-tight">System Settings</h2>
        <p className="text-sm text-slate-500">Configure global metadata values, upload profile pictures for the active manager account, and reset database logs.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column Config: Store & Admin Profile forms */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Active Profile Configuration Section */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-6 shadow-sm">
            <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <User className="text-[#735c00]" size={16} />
                <h3 className="font-bold text-sm text-[#000613]">Active Administrator Profile</h3>
              </div>
              <span className="text-[9px] bg-[#ffe088]/30 text-[#745c00] font-black uppercase py-0.5 px-2 rounded-full">Primary Identity</span>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-5 font-body-md">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Display Name</label>
                  <input 
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none font-bold text-[#000613] focus:ring-1 focus:ring-[#735c00]"
                    type="text"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Official Corporate Role</label>
                  <input 
                    value={profileRole}
                    onChange={(e) => setProfileRole(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none font-bold text-[#000613] focus:ring-1 focus:ring-[#735c00]"
                    type="text"
                    required
                  />
                </div>
              </div>

              {/* Profile Image Drag & Drop File Upload */}
              <div className="space-y-2">
                <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  Admin Profile Picture
                </label>
                
                <div 
                  onDragOver={(e) => { e.preventDefault(); setIsDraggingProfile(true); }}
                  onDragLeave={() => setIsDraggingProfile(false)}
                  onDrop={(e) => { e.preventDefault(); setIsDraggingProfile(false); if (e.dataTransfer.files?.[0]) { handleProcessProfileFile(e.dataTransfer.files[0]); } }}
                  onClick={() => document.getElementById('admin-avatar-upload')?.click()}
                  className={`border-2 border-dashed rounded-xl p-5 text-center flex flex-col items-center justify-center cursor-pointer transition-all ${
                    isDraggingProfile 
                      ? 'border-[#735c00] bg-amber-50/20' 
                      : 'border-slate-200 bg-slate-50 hover:bg-slate-100/50 hover:border-slate-300'
                  }`}
                >
                  <input 
                    type="file" 
                    id="admin-avatar-upload" 
                    accept="image/*" 
                    className="hidden" 
                    onChange={(e) => { if (e.target.files?.[0]) { handleProcessProfileFile(e.target.files[0]); } }} 
                  />
                  
                  {profileImage ? (
                    <div className="flex items-center gap-4 w-full justify-center">
                      <img 
                        src={profileImage} 
                        alt="Profile Preview" 
                        className="w-16 h-16 rounded-full object-cover border-2 border-slate-200 bg-white shadow-sm"
                        referrerPolicy="no-referrer"
                      />
                      <div className="text-left">
                        <p className="text-xs font-bold text-slate-700">Administrator Photo Loaded Successfully</p>
                        <p className="text-[10px] text-slate-400 max-w-[200px] truncate">
                          {profileImage.startsWith('data:') ? 'Custom uploaded image source' : profileImage}
                        </p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setProfileImage('');
                          }}
                          className="text-[10px] text-red-600 hover:underline font-bold mt-1 block"
                        >
                          Reset Photo to Default
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <UploadCloud size={24} className="text-[#s735c00] mb-2 text-[#735c00]" />
                      <p className="text-xs font-bold text-slate-700">Drag & drop your profile photo here, or <span className="text-[#735c00] hover:underline">browse files</span></p>
                      <p className="text-[10px] text-slate-400 mt-1">Accepts raw graphic files (Automatic binary stream translation)</p>
                    </>
                  )}
                </div>

                <div>
                  <div className="relative flex py-2 items-center">
                    <div className="flex-grow border-t border-slate-100"></div>
                    <span className="flex-shrink mx-2 text-[9px] text-slate-300 font-bold uppercase tracking-wider">Or Paste Custom Photo Web URL</span>
                    <div className="flex-grow border-t border-slate-100"></div>
                  </div>
                  
                  <input
                    type="url"
                    value={profileImage.startsWith('data:') ? '' : profileImage}
                    onChange={(e) => setProfileImage(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none font-medium focus:ring-1 focus:ring-[#735c00]"
                    placeholder="e.g. https://images.unsplash.com/..."
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#000613] text-white font-bold rounded-lg text-xs flex items-center gap-1.5 hover:bg-slate-950 transition-all cursor-pointer shadow-sm"
                >
                  <Save size={14} />
                  Update Profile Identity
                </button>
              </div>

            </form>
          </div>

          {/* Store Metadata Configuration Card */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-6 shadow-sm">
            <div className="pb-3 border-b border-slate-100 flex items-center gap-2">
              <Store className="text-[#735c00]" size={16} />
              <h3 className="font-bold text-sm text-[#000613]">Core Store Metadata</h3>
            </div>

            <form onSubmit={handleSaveStore} className="space-y-4 font-body-md pr-1">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Store Corporate Title</label>
                  <input 
                    value={localStoreName}
                    onChange={(e) => setLocalStoreName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none font-bold text-[#000613] focus:ring-1 focus:ring-[#735c00]"
                    type="text"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Sales Tax computation rate (%)</label>
                  <input 
                    value={localTaxRate}
                    onChange={(e) => setLocalTaxRate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none font-bold text-[#000613]"
                    type="number"
                    step="0.1"
                    min="0"
                    max="99"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Operational Currency Mode</label>
                <input 
                  value="USD ($) - United States Dollar"
                  disabled
                  className="w-full bg-slate-100 border border-slate-200 rounded-lg p-2.5 font-semibold text-slate-400 cursor-not-allowed"
                  type="text"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#000613] text-white font-bold rounded-lg text-xs flex items-center gap-1.5 hover:bg-slate-950 transition-all cursor-pointer"
                >
                  <Save size={14} />
                  Save Store configurations
                </button>
              </div>

            </form>
          </div>

          {/* Supabase Connection Details & DB Instruction Manual */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-6 shadow-sm">
            <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="text-[#735c00]" size={16} />
                <h3 className="font-bold text-sm text-[#000613]">Supabase Database Integration</h3>
              </div>
              
              {supabaseStatus?.connected ? (
                <span className="text-[9px] bg-emerald-100 text-emerald-800 font-extrabold uppercase py-0.5 px-2.5 rounded-full flex items-center gap-1">
                  <Database size={8} /> Active
                </span>
              ) : (
                <span className="text-[9px] bg-rose-100 text-rose-800 font-extrabold uppercase py-0.5 px-2.5 rounded-full flex items-center gap-1">
                  <Database size={8} /> Local Backup
                </span>
              )}
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">PROJECT ID</p>
                  <p className="font-mono text-xs font-semibold text-slate-700 truncate">wtgngddcmbxsnplmhnag</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">PROJECT ENDPOINT URL</p>
                  <p className="font-mono text-xs font-semibold text-slate-700 truncate">https://wtgngddcmbxsnplmhnag.supabase.co</p>
                </div>
              </div>

              {/* Status and warnings */}
              {supabaseStatus && (
                <div className={`p-4 rounded-lg flex gap-3 text-xs leading-relaxed border ${
                  supabaseStatus.connected && supabaseStatus.missingTables.length === 0
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-100'
                    : supabaseStatus.connected && supabaseStatus.missingTables.length > 0
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-rose-50 text-rose-800 border-rose-100'
                }`}>
                  <Database size={16} className="shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold mb-1">Connection State:</h4>
                    <p className="font-medium text-[11px]">{supabaseStatus.message}</p>
                    
                    {supabaseStatus.connected && supabaseStatus.missingTables.length > 0 && (
                      <div className="mt-3 space-y-1.5 p-2 bg-white/70 rounded-md border border-amber-300/40">
                        <p className="font-bold text-[10px] text-amber-900 uppercase">Missing tables in your schema:</p>
                        <div className="flex flex-wrap gap-1">
                          {supabaseStatus.missingTables.map(t => (
                            <span key={t} className="px-1.5 py-0.5 text-[9px] font-mono font-bold bg-amber-100 text-amber-800 border border-amber-200 rounded">
                              {t}
                            </span>
                          ))}
                        </div>
                        <p className="text-[10px] font-semibold text-amber-700/80 mt-1">
                          Simply copy and run the SQL generation script below in your Supabase SQL Editor to instantly provision these tables!
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Copyable SQL Schema Panel */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    Supabase SQL Editor Deployment Script
                  </label>
                  <button
                    onClick={handleCopySchema}
                    className={`px-3 py-1 text-[10px] font-bold rounded-md flex items-center gap-1 transition-all ${
                      copied 
                        ? 'bg-emerald-600 text-white shadow-sm' 
                        : 'bg-[#faf0d0] hover:bg-[#ebdca8] text-[#735c00]'
                    }`}
                  >
                    {copied ? (
                      <>
                        <CheckCircle size={10} />
                        Copied Schema
                      </>
                    ) : (
                      <>
                        <Clipboard size={10} />
                        Copy SQL Script
                      </>
                    )}
                  </button>
                </div>

                <div className="relative">
                  <pre className="p-3 bg-slate-900 text-slate-200 font-mono text-[10px] rounded-lg overflow-x-auto max-h-48 border border-slate-950 shadow-inner">
                    {SUPABASE_SQL_SCHEMA}
                  </pre>
                  
                  {/* Subtle floating quick-guide */}
                  <div className="mt-2 text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                    <span>💡</span>
                    <span>To execute this schema: Go to your <strong>Supabase Dashboard</strong> &rarr; Click <strong>SQL Editor</strong> &rarr; Paste and click <strong>Run</strong>.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column Database Purge & Maintenance commands */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-6 flex flex-col justify-between h-fit">
          <div className="space-y-4">
            <div className="pb-3 border-b border-slate-100 flex items-center gap-1.5 text-red-600 font-bold">
              <AlertTriangle size={15} />
              <h3 className="text-sm">Zone of Warning Commands</h3>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed font-body-md">
              Purge temporary lists in local browser storage, and reload original high-fidelity sample catalogs. This operations cannot be undone.
            </p>

            <div className="p-3 bg-red-50 text-red-800 rounded-lg border border-red-100 text-[11px] leading-relaxed">
              <strong>Database Caution:</strong> Clearing will empty mock sales history counts, reset customers and reset quantities to state default limits.
            </div>
          </div>

          <button
            onClick={() => {
              if (confirm("Reset current sessions and database defaults?")) {
                onResetDatabase();
              }
            }}
            className="w-full bg-red-600 hover:bg-red-700 text-white p-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm uppercase tracking-wider"
          >
            <RotateCcw size={14} />
            Purge Cache & Reset DB
          </button>
        </div>

      </div>

    </div>
  );
}
