import React, { useState } from 'react';
import { Leaf, Mail, Lock, Building2, Eye, EyeOff, Zap, ArrowRight, ShieldCheck } from 'lucide-react';
import { api } from '../api/client';

export default function AuthPage({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      let result;
      if (mode === 'login') {
        result = await api.login(email, password);
      } else {
        result = await api.register({ email, password, business_name: businessName });
      }
      onLogin(result.user);
    } catch (err) {
      setError(err.response?.data?.error || 'Connection failed. Make sure the backend is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await api.login('demo@greencraft.in', 'demo');
      onLogin(result.user);
    } catch (err) {
      setError('Demo login failed. Make sure the backend is running: python backend/app.py');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-stretch">
      {/* Left Panel - Hero */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 relative overflow-hidden">
        {/* Ambient glow */}
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-emerald-600/8 rounded-full blur-3xl" />

        {/* Logo */}
        <div className="flex items-center space-x-3 relative z-10">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-emerald-400 flex items-center justify-center shadow-xl shadow-brand-500/30">
            <Leaf className="w-7 h-7 text-slate-950 stroke-[2.5]" />
          </div>
          <div>
            <h1 className="font-extrabold text-2xl text-white tracking-tight">CarbonTrack</h1>
            <span className="text-xs bg-brand-500/20 text-brand-400 font-bold px-2 py-0.5 rounded border border-brand-500/30">MSME Edition</span>
          </div>
        </div>

        {/* Hero text */}
        <div className="relative z-10">
          <h2 className="text-4xl font-extrabold text-white leading-tight mb-4">
            Track your carbon.<br />
            <span className="text-brand-400">Grow greener.</span><br />
            Stay compliant.
          </h2>
          <p className="text-slate-400 text-base leading-relaxed mb-8">
            Built for Indian MSMEs — monitor electricity, fuel, logistics & waste emissions. Get actionable cost-saving insights and generate ESG compliance reports in seconds.
          </p>

          <div className="space-y-3">
            {[
              { icon: Zap, text: 'Smart OCR bill scanning for instant data capture' },
              { icon: ShieldCheck, text: 'ISO 14064 aligned emission factors (India CEA grid)' },
              { icon: Building2, text: 'Sector benchmarking vs 7 MSME industry clusters' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg bg-brand-500/15 text-brand-400 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <p className="text-slate-300 text-sm">{text}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-slate-600 text-xs relative z-10">India CEA Grid Factor v20 • GHG Protocol • IPCC AR6 Emission Factors</p>
      </div>

      {/* Right Panel - Auth Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center justify-center space-x-3 mb-8 lg:hidden">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-emerald-400 flex items-center justify-center">
              <Leaf className="w-6 h-6 text-slate-950 stroke-[2.5]" />
            </div>
            <span className="font-extrabold text-xl text-white">CarbonTrack MSME</span>
          </div>

          {/* Tab Toggle */}
          <div className="flex bg-slate-900 rounded-xl p-1 border border-slate-800 mb-7">
            {['login', 'register'].map(m => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(''); }}
                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
                  mode === m 
                    ? 'bg-brand-500 text-slate-950 shadow-sm' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {m === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Business / Enterprise Name</label>
                <div className="relative">
                  <Building2 className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={businessName}
                    onChange={e => setBusinessName(e.target.value)}
                    placeholder="e.g. Sharma Auto Components"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500/30 transition-all"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="owner@mybusiness.com"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500/30 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-10 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500/30 transition-all"
                />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-3 text-slate-500 hover:text-slate-300">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-rose-950/50 border border-rose-800/50 rounded-xl text-rose-300 text-xs">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center space-x-2 py-3 bg-brand-500 hover:bg-brand-400 text-slate-950 font-bold text-sm rounded-xl shadow-lg shadow-brand-500/20 transition-all transform active:scale-[0.98] disabled:opacity-50"
            >
              <span>{loading ? (mode === 'login' ? 'Signing In...' : 'Creating Account...') : (mode === 'login' ? 'Sign In' : 'Create Free Account')}</span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-slate-800" />
            <span className="text-xs text-slate-600 font-medium">or explore first</span>
            <div className="flex-1 h-px bg-slate-800" />
          </div>

          {/* Demo Login */}
          <button
            onClick={handleDemoLogin}
            disabled={loading}
            className="w-full flex items-center justify-center space-x-2.5 py-3 bg-slate-900 hover:bg-slate-800 text-slate-200 font-bold text-sm rounded-xl border border-slate-700 hover:border-brand-500/50 transition-all disabled:opacity-50"
          >
            <div className="w-6 h-6 rounded-lg bg-brand-500/20 flex items-center justify-center">
              <Leaf className="w-3.5 h-3.5 text-brand-400" />
            </div>
            <span>{loading ? 'Loading Demo...' : '🚀 Explore Demo – GreenCraft Textiles'}</span>
          </button>
          <p className="text-center text-[11px] text-slate-600 mt-2">Pre-loaded with 3 months of real-world MSME emission data</p>
        </div>
      </div>
    </div>
  );
}
