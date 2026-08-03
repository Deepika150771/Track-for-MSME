import React from 'react';
import { 
  Building2, 
  MapPin, 
  PlusCircle, 
  LogOut, 
  User, 
  Menu, 
  Sparkles,
  ShieldCheck
} from 'lucide-react';

export default function Navbar({ user, activeTab, setActiveTab, onLogout, onOpenOnboarding, onOpenQuickAdd }) {
  const getTabTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Carbon Footprint Overview';
      case 'datacapture': return 'Data Capture, OCR & GPS Route Logger';
      case 'benchmarking': return 'Sector & Peer Benchmarking';
      case 'reports': return 'ESG Sustainability Compliance Reports';
      case 'cluster': return 'Industrial Zone Cluster Dashboard';
      default: return 'CarbonTrack MSME';
    }
  };

  return (
    <header className="h-16 bg-slate-950/80 border-b border-slate-800 backdrop-blur-md px-4 md:px-6 flex items-center justify-between sticky top-0 z-30">
      {/* Title & Context */}
      <div className="flex items-center space-x-3">
        <h2 className="text-base md:text-lg font-bold text-white tracking-tight flex items-center gap-2">
          {getTabTitle()}
        </h2>
        <span className="hidden lg:inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-800/40">
          <ShieldCheck className="w-3 h-3" /> ISO 14064 Standard
        </span>
      </div>

      {/* Action Controls & User Dropdown */}
      <div className="flex items-center space-x-3">
        {/* Quick Data Entry Button */}
        <button
          onClick={onOpenQuickAdd}
          className="flex items-center space-x-1.5 px-3 py-1.5 bg-brand-500 hover:bg-brand-400 text-slate-950 font-bold text-xs rounded-xl shadow-md shadow-brand-500/20 transition-all transform active:scale-95"
        >
          <PlusCircle className="w-4 h-4 stroke-[2.5]" />
          <span className="hidden sm:inline">Add Emission Log</span>
        </button>

        {/* Business Info & Profile */}
        {user && (
          <div className="flex items-center space-x-3 pl-2 border-l border-slate-800">
            <button 
              onClick={onOpenOnboarding}
              className="flex items-center space-x-2 p-1.5 rounded-xl hover:bg-slate-900 transition-colors text-left"
              title="Edit MSME Profile"
            >
              <div className="w-8 h-8 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center font-bold text-xs border border-slate-700">
                {user.business_name ? user.business_name.substring(0, 2).toUpperCase() : 'MS'}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-slate-200 leading-tight">{user.business_name}</p>
                <p className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                  <MapPin className="w-2.5 h-2.5 text-brand-400" /> {user.location || 'India'}
                </p>
              </div>
            </button>

            <button
              onClick={onLogout}
              className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-900 rounded-lg transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
