import React from 'react';
import { Lock, Network, MapPin, BarChart3, Building2, Leaf, TreePine, Zap, ArrowRight, Sparkles } from 'lucide-react';

const MOCK_CLUSTERS = [
  { name: 'Tirupur Textile Hub', location: 'Tamil Nadu', msmes: 1847, total_emission: '28,400 tCO2e/yr', top_source: 'Electricity (Dyeing)', efficiency_score: 72, trend: -4.2 },
  { name: 'Peenya Industrial Area', location: 'Karnataka', msmes: 2340, total_emission: '41,200 tCO2e/yr', top_source: 'Fuel (Metal Foundry)', efficiency_score: 58, trend: +1.8 },
  { name: 'Surat Textile Cluster', location: 'Gujarat', msmes: 3120, total_emission: '52,100 tCO2e/yr', top_source: 'Electricity (Looms)', efficiency_score: 65, trend: -2.1 },
  { name: 'Ludhiana Auto Parts Hub', location: 'Punjab', msmes: 980, total_emission: '19,600 tCO2e/yr', top_source: 'Fuel (Forging)', efficiency_score: 49, trend: +3.5 },
];

export default function ClusterDashboard() {
  return (
    <div className="p-4 md:p-6 space-y-5 max-w-7xl mx-auto">
      {/* Locked Banner */}
      <div className="relative bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/40 border border-amber-500/30 rounded-2xl p-6 overflow-hidden">
        <div className="absolute inset-0 opacity-5" style={{ background: 'radial-gradient(circle at top right, #f59e0b, transparent 70%)' }} />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center">
              <Lock className="w-7 h-7 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-lg font-extrabold text-white">Industrial Zone Cluster Dashboard</h2>
                <span className="text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Sparkles className="w-2.5 h-2.5" /> COMING SOON
                </span>
              </div>
              <p className="text-sm text-slate-400">
                A policymaker & DIC-level view of aggregated emissions across industrial zones and MSME clusters.
                Enables cluster-level Green Energy Procurement, joint DIC subsidy applications, and Zone Carbon Budget monitoring.
              </p>
            </div>
          </div>
          <button className="shrink-0 flex items-center gap-2 px-4 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold text-sm rounded-xl border border-amber-500/30 transition-colors">
            <span>Request Early Access</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Feature Preview Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { icon: Network, label: 'Cluster Aggregation', desc: 'Zone-level sum of all MSMEs\' carbon footprints with breakdown by sector and size category', color: '#3b82f6' },
          { icon: Zap, label: 'Collective Renewable Procurement', desc: 'Group purchase of solar power / wind PPA at cluster level — 40% cheaper per unit for MSMEs', color: '#22c55e' },
          { icon: BarChart3, label: 'DIC Policy Analytics', desc: 'District Industries Centre officers can view hotspot analysis and prioritize green subsidy allocation', color: '#8b5cf6' },
        ].map(({ icon: Icon, label, desc, color }) => (
          <div key={label} className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 relative overflow-hidden opacity-80">
            <div className="absolute inset-0 opacity-3" style={{ background: `radial-gradient(circle at top right, ${color}, transparent 70%)` }} />
            <div className="relative z-10">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: `${color}18`, border: `1px solid ${color}30` }}>
                <Icon className="w-5 h-5" style={{ color }} />
              </div>
              <h3 className="text-sm font-bold text-white mb-1">{label}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
            </div>
            {/* Lock overlay */}
            <div className="absolute inset-0 flex items-end justify-end p-3">
              <Lock className="w-5 h-5 text-slate-700 opacity-60" />
            </div>
          </div>
        ))}
      </div>

      {/* Preview cluster data table — blurred/greyed out */}
      <div className="relative">
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-800 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-brand-400" />
            <h3 className="text-sm font-bold text-white">Industrial Zone Emission Leaderboard (Preview)</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/50">
                  {['Industrial Cluster', 'Location', 'MSMEs', 'Zone Total (tCO2e/yr)', 'Top Emission Source', 'Efficiency Score', 'YoY Trend'].map(h => (
                    <th key={h} className="text-left px-4 py-2.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MOCK_CLUSTERS.map(cluster => (
                  <tr key={cluster.name} className="border-b border-slate-800/50">
                    <td className="px-4 py-3 font-bold text-slate-200">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-3.5 h-3.5 text-brand-400" />
                        {cluster.name}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-400">{cluster.location}</td>
                    <td className="px-4 py-3 font-semibold text-slate-300">{cluster.msmes.toLocaleString()}</td>
                    <td className="px-4 py-3 font-bold text-amber-300">{cluster.total_emission}</td>
                    <td className="px-4 py-3 text-slate-400">{cluster.top_source}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden w-16">
                          <div className="h-full rounded-full bg-brand-500" style={{ width: `${cluster.efficiency_score}%` }} />
                        </div>
                        <span className="font-bold text-white">{cluster.efficiency_score}/100</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`font-bold text-xs ${cluster.trend < 0 ? 'text-brand-400' : 'text-rose-400'}`}>
                        {cluster.trend > 0 ? '+' : ''}{cluster.trend}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Blur lock overlay */}
        <div className="absolute inset-0 flex items-center justify-center rounded-2xl" style={{ backdropFilter: 'blur(3px)', background: 'rgba(15, 23, 42, 0.4)' }}>
          <div className="text-center px-6">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8 text-amber-400" />
            </div>
            <p className="text-white font-extrabold text-lg mb-1">Feature in Development</p>
            <p className="text-slate-400 text-sm max-w-sm">
              Cluster-level dashboards for DIC officers and industrial zone managers are in our Q2 2027 roadmap.
            </p>
            <button className="mt-4 px-5 py-2.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold text-sm rounded-xl border border-amber-500/30 transition-colors">
              Join Waitlist → DIC Partnership Program
            </button>
          </div>
        </div>
      </div>

      {/* Roadmap */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
        <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
          <TreePine className="w-4 h-4 text-brand-400" /> Product Roadmap — Cluster Features
        </h3>
        <div className="space-y-3">
          {[
            { q: 'Q4 2026', feature: 'Cluster Formation & MSME Invitation System', status: 'Planned' },
            { q: 'Q1 2027', feature: 'Zone-level Carbon Aggregation & Leaderboard', status: 'Planned' },
            { q: 'Q2 2027', feature: 'Collective Renewable PPA Procurement Module (Solar/Wind)', status: 'Planned' },
            { q: 'Q3 2027', feature: 'DIC Officer Policy Analytics Dashboard & Subsidy Allocation Engine', status: 'Planned' },
          ].map(({ q, feature, status }) => (
            <div key={q} className="flex items-center gap-4 p-3 bg-slate-950 rounded-xl border border-slate-800">
              <span className="text-[11px] font-bold text-amber-400 bg-amber-500/10 px-2 py-1 rounded-lg border border-amber-500/20 whitespace-nowrap">{q}</span>
              <span className="text-xs text-slate-300 flex-1">{feature}</span>
              <span className="text-[11px] text-slate-500 font-medium">{status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
