import React from 'react';
import { 
  LayoutDashboard, 
  FileSpreadsheet, 
  BarChart3, 
  FileText, 
  Network, 
  Leaf, 
  RotateCcw,
  Building2,
  ChevronRight
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, user, onResetDemo, onOpenOnboarding }) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'datacapture', label: 'Data Capture & OCR', icon: FileSpreadsheet, badge: 'Smart' },
    { id: 'benchmarking', label: 'Sector Benchmark', icon: BarChart3 },
    { id: 'reports', label: 'ESG Reports & PDF', icon: FileText },
    { id: 'cluster', label: 'Cluster Hub', icon: Network, badge: 'Future Scope', isFuture: true },
  ];

  return (
    <aside className="w-64 bg-slate-950 border-r border-slate-800 flex flex-col justify-between hidden md:flex min-h-screen">
      <div>
        {/* Brand Header */}
        <div className="p-5 border-b border-slate-800 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-emerald-400 flex items-center justify-center shadow-lg shadow-brand-500/20">
            <Leaf className="w-6 h-6 text-slate-950 stroke-[2.5]" />
          </div>
          <div>
            <h1 className="font-extrabold text-lg text-white tracking-tight leading-none flex items-center gap-1.5">
              CarbonTrack <span className="text-xs bg-brand-500/20 text-brand-400 font-semibold px-1.5 py-0.5 rounded border border-brand-500/30">MSME</span>
            </h1>
            <p className="text-[11px] text-slate-400 font-medium mt-0.5">Footprint & ESG Compliance</p>
          </div>
        </div>

        {/* Business Badge */}
        {user && (
          <div className="mx-4 mt-4 p-3 bg-slate-900/80 rounded-xl border border-slate-800 flex items-center justify-between cursor-pointer hover:border-brand-500/40 transition-colors" onClick={onOpenOnboarding}>
            <div className="flex items-center space-x-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-lg bg-emerald-950 text-brand-400 border border-emerald-800/50 flex items-center justify-center shrink-0">
                <Building2 className="w-4 h-4" />
              </div>
              <div className="truncate">
                <p className="text-xs font-bold text-slate-200 truncate">{user.business_name || 'My MSME'}</p>
                <p className="text-[10px] text-slate-400 font-medium truncate">{user.industry_sector || 'Textile'} • {user.business_size || 'Small'}</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
          </div>
        )}

        {/* Navigation Links */}
        <nav className="p-3 space-y-1 mt-3">
          <div className="px-3 py-1.5 text-[10px] uppercase tracking-wider text-slate-400 font-bold">
            Main Navigation
          </div>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 ${
                  isActive
                    ? 'bg-brand-500 text-slate-950 shadow-md shadow-brand-500/25'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-slate-950' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                    isActive 
                      ? 'bg-slate-950 text-brand-300' 
                      : item.isFuture
                      ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Footer & Reset Demo Data */}
      <div className="p-4 border-t border-slate-800 space-y-3">
        <div className="p-3 bg-gradient-to-b from-slate-900 to-slate-950 rounded-xl border border-slate-800/80">
          <p className="text-xs font-semibold text-slate-300">India MSME ESG Standard</p>
          <p className="text-[11px] text-slate-400 mt-0.5">CEA Grid Emission Factor ~0.82 kg CO2e/kWh</p>
        </div>

        <button
          onClick={onResetDemo}
          className="w-full flex items-center justify-center space-x-2 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 text-xs font-medium rounded-lg border border-slate-800 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Sample Demo Data</span>
        </button>
      </div>
    </aside>
  );
}
