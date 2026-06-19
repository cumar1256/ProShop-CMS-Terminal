/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShieldCheck, User, Lock, AlertCircle, ArrowRight } from 'lucide-react';

interface LoginViewProps {
  onLogin: (user: { name: string; role: string; avatarUrl: string }) => void;
}

export default function LoginView({ onLogin }: LoginViewProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [errorError, setErrorError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorError('');

    const trimmedUser = username.trim();

    if (!trimmedUser) {
      setErrorError('Username cannot be blank.');
      return;
    }

    if (!password) {
      setErrorError('Please enter your password credentials.');
      return;
    }

    // Exact credential comparison as requested: "username: omar said password: omar said"
    if (trimmedUser !== 'omar said' || password !== 'omar said') {
      setErrorError('Unauthorized Access! Invalid terminal security credentials.');
      return;
    }

    // Authenticate successfully
    onLogin({
      name: 'Omar Said',
      role: 'System Administrator',
      avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&auto=format&fit=crop&q=80'
    });
  };

  return (
    <div className="min-h-screen bg-[#f3f4fd] flex items-center justify-center p-4 text-xs text-slate-800 font-sans relative">
      
      {/* Background decoration to elevate layout premium feel */}
      <div className="absolute top-0 left-0 w-full h-[320px] bg-gradient-to-b from-[#000613] to-[#0d1424] z-0" />
      
      <div className="relative bg-white w-full max-w-sm rounded-2xl shadow-xl overflow-hidden border border-slate-200/80 z-10 animate-fade-in">
        
        {/* Banner Section */}
        <div className="bg-[#000613] text-white p-8 relative flex flex-col items-center text-center">
          <div className="w-12 h-12 bg-[#ffe494] text-[#4d3c00] rounded-xl flex items-center justify-center shadow-lg border border-[#fed65b] mb-4">
            <ShieldCheck size={28} />
          </div>
          <h1 className="text-xl font-black tracking-tight text-white mb-1">
            ProShop CMS Terminal
          </h1>
          <p className="text-[11px] text-slate-400 font-semibold max-w-xs">
            Authorize access to regulate logistics, process products catalogue, and monitor real-time transaction reports.
          </p>
        </div>

        {/* Content Box */}
        <div className="p-6 sm:p-8 space-y-6">
          
          {/* Login Error Notification */}
          {errorError && (
            <div className="p-3 bg-red-50 text-red-800 rounded-lg border border-red-150 flex items-start gap-2 animate-pulse">
              <AlertCircle size={15} className="shrink-0 text-red-600 mt-0.5" />
              <div>
                <p className="font-bold text-[11px]">Authorization Blocked</p>
                <p className="text-[10px] text-red-600 mt-0.5">{errorError}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Input Username */}
            <div className="space-y-1">
              <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                Username
              </label>
              <div className="relative">
                <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2.5 pl-9 pr-3 text-xs focus:ring-2 focus:ring-[#735c00] outline-none font-bold text-slate-800"
                  placeholder="Enter username"
                  autoComplete="username"
                />
              </div>
            </div>

            {/* Input Password */}
            <div className="space-y-1">
              <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                Password
              </label>
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2.5 pl-9 pr-3 text-xs focus:ring-2 focus:ring-[#735c00] outline-none font-bold text-slate-800"
                  placeholder="Enter password"
                  autoComplete="current-password"
                />
              </div>
            </div>

            {/* Remember & persistent check */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="accent-[#735c00] rounded"
                />
                <span className="text-[11px] text-slate-400 font-bold">Remember this device</span>
              </label>
            </div>

            <button
              type="submit"
              className="w-full bg-[#000613] hover:bg-slate-900 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-all mt-6 shadow-md hover:translate-y-[-1px] active:translate-y-0 text-xs"
            >
              Sign In
              <ArrowRight size={14} className="text-[#ffe494]" />
            </button>

          </form>

        </div>

      </div>
    </div>
  );
}
