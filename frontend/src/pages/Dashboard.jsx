import React, { useState, useEffect } from 'react';
import {
  AreaChart, Area, PieChart, Pie, Cell, ResponsiveContainer,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts';
import {
  Zap, Flame, Truck, Trash2, TrendingUp, TrendingDown,
  AlertTriangle, Lightbulb, IndianRupee, Leaf, RefreshCw,
  ArrowUpRight, ArrowDownRight, Cloud
} from 'lucide-react';
import { api } from '../api/client';

const CATEGORY_COLORS = {
  electricity: '#f59e0b',
  fuel: '#ef4444',
  logistics: '#3b82f6',
  waste: '#8b5cf6'
};

const CATEGORY_ICONS = {
  electricity: Zap,
  fuel: Flame,
  logistics: Truck,
  waste: Trash2
};

const CATEGORY_LABELS = {
  electricity: 'Electricity',
  fuel: 'Fuel & Energy',
  logistics: 'Logistics',
  waste: 'Waste'
};

function StatCard({ label, value, unit, sub, trend, trendPositive, icon: Icon, color, gradient }) {
  return (
    <div className={`rounded-2xl p-5 border border-slate-800 relative overflow-hidden ${gradient || 'bg-slate-900/80'}`}>
      <div className="absolute inset-0 opacity-5" style={{ background: `radial-gradient(circle at top right, ${color || '#22c55e'}, transparent 70%)` }} />
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-3">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center`} style={{ background: `${color}22`, border: `1px solid ${color}40` }}>
            <Icon className="w-5 h-5" style={{ color }} />
          </div>
          {trend !== undefined && (
            <span className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg ${
              trendPositive ? 'bg-brand-500/15 text-brand-400' : 'bg-rose-500/15 text-rose-400'
            }`}>
              {trendPositive ? <TrendingDown className="w-3 h-3" /> : <TrendingUp className="w-3 h-3" />}
              {Math.abs(trend)}%
            </span>
          )}
        </div>
        <div className="text-2xl font-extrabold text-white tracking-tight">
          {value} <span className="text-sm font-semibold text-slate-400">{unit}</span>
        </div>
        <div className="text-xs font-semibold text-slate-400 mt-0.5">{label}</div>
        {sub && <div className="text-[11px] text-slate-500 mt-1">{sub}</div>}
      </div>
    </div>
  );
}

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 border border-slate-700 rounded-xl p-3 shadow-xl">
        <p className="text-xs font-bold text-slate-300 mb-2">{label}</p>
        {payload.map(p => (
          <div key={p.dataKey} className="flex items-center gap-2 text-xs">
            <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
            <span className="text-slate-400 capitalize">{p.dataKey}:</span>
            <span className="font-bold text-white">{p.value?.toFixed(2)} t</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
}

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [s, t] = await Promise.all([api.getDashboardSummary(), api.getDashboardTrends()]);
      setSummary(s);
      setTrends(t);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-96">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
        <p className="text-slate-400 text-sm font-medium">Loading dashboard analytics...</p>
      </div>
    </div>
  );

  if (!summary) return (
    <div className="text-center py-20 text-slate-400">
      <Cloud className="w-12 h-12 mx-auto mb-3 opacity-30" />
      <p>Could not load dashboard. Is the Flask backend running?</p>
      <button onClick={fetchData} className="mt-4 px-4 py-2 bg-slate-800 rounded-xl text-sm font-semibold hover:bg-slate-700 transition-colors">Retry</button>
    </div>
  );

  const { totals, category_totals_kg, insights, business_info, intensity } = summary;

  // Pie chart data
  const pieData = Object.entries(category_totals_kg || {})
    .filter(([, v]) => v > 0)
    .map(([key, val]) => ({
      name: CATEGORY_LABELS[key] || key,
      value: parseFloat((val / 1000).toFixed(3)),
      color: CATEGORY_COLORS[key]
    }));

  const monthlyChangePositive = totals.monthly_change_pct <= 0;

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Carbon Footprint (YTD)"
          value={totals.total_emission_ton?.toFixed(2)}
          unit="tCO2e"
          sub={`${totals.total_emission_kg?.toLocaleString()} kg total`}
          icon={Cloud}
          color="#22c55e"
        />
        <StatCard
          label="This Month"
          value={totals.curr_month_ton?.toFixed(2)}
          unit="tCO2e"
          sub={`vs ${(totals.prev_month_kg / 1000).toFixed(2)}t last month`}
          trend={totals.monthly_change_pct}
          trendPositive={monthlyChangePositive}
          icon={monthlyChangePositive ? TrendingDown : TrendingUp}
          color={monthlyChangePositive ? '#22c55e' : '#ef4444'}
        />
        <StatCard
          label="Estimated Energy Spend (YTD)"
          value={`₹${(totals.total_cost_inr / 1000).toFixed(0)}k`}
          unit="INR"
          sub="Electricity + Fuel costs"
          icon={IndianRupee}
          color="#f59e0b"
        />
        <StatCard
          label="Carbon Intensity"
          value={intensity?.per_lakh_revenue_kg?.toFixed(0)}
          unit="kg/₹L"
          sub={`${intensity?.per_employee_kg?.toFixed(0)} kg per employee`}
          icon={Leaf}
          color="#8b5cf6"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Trend Area Chart */}
        <div className="lg:col-span-2 bg-slate-900/80 rounded-2xl border border-slate-800 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white">Monthly Emission Trends</h3>
              <p className="text-xs text-slate-400 mt-0.5">Stacked tCO2e by category</p>
            </div>
            <button onClick={fetchData} className="p-2 text-slate-500 hover:text-slate-300 rounded-lg hover:bg-slate-800 transition-colors">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
          {trends.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={trends} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  {Object.entries(CATEGORY_COLORS).map(([key, color]) => (
                    <linearGradient key={key} id={`grad-${key}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={color} stopOpacity={0.02} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
                {['electricity', 'fuel', 'logistics', 'waste'].map(key => (
                  <Area
                    key={key}
                    type="monotone"
                    dataKey={key}
                    stackId="1"
                    stroke={CATEGORY_COLORS[key]}
                    fill={`url(#grad-${key})`}
                    strokeWidth={2}
                  />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-52 flex items-center justify-center text-slate-600 text-sm">
              No trend data available. Add emission entries to see trends.
            </div>
          )}
        </div>

        {/* Category Breakdown Pie */}
        <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-5">
          <h3 className="text-sm font-bold text-white mb-1">Emission Breakdown</h3>
          <p className="text-xs text-slate-400 mb-3">By category (tCO2e)</p>
          {pieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} stroke="transparent" />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val) => [`${val} tCO2e`, '']}
                    contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 12 }}
                    labelStyle={{ color: '#94a3b8' }}
                    itemStyle={{ color: '#e2e8f0' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {pieData.map(item => {
                  const total = pieData.reduce((s, d) => s + d.value, 0);
                  const pct = ((item.value / (total || 1)) * 100).toFixed(1);
                  return (
                    <div key={item.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ background: item.color }} />
                        <span className="text-xs text-slate-400">{item.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{item.value}t</span>
                        <span className="text-[11px] text-slate-500">{pct}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="h-52 flex items-center justify-center text-slate-600 text-sm">No data yet</div>
          )}
        </div>
      </div>

      {/* Insights Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* High Impact Alert */}
        {insights?.high_impact && (
          <div className="bg-amber-950/30 border border-amber-800/40 rounded-2xl p-5">
            <div className="flex items-start gap-3 mb-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 flex items-center justify-center shrink-0 mt-0.5">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-amber-300">⚡ High-Impact Area Detected</h3>
                <p className="text-xs text-amber-200/70 mt-0.5">{insights.high_impact.message}</p>
              </div>
            </div>
            <div className="bg-amber-950/50 rounded-xl p-3 border border-amber-800/30">
              <div className="flex items-center justify-between">
                <span className="text-xs text-amber-300/80 font-medium">
                  {CATEGORY_LABELS[insights.high_impact.category] || insights.high_impact.category}
                </span>
                <span className="text-sm font-extrabold text-amber-300">{insights.high_impact.percentage}%</span>
              </div>
              <div className="mt-2 h-2 bg-amber-950 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-400 rounded-full transition-all"
                  style={{ width: `${insights.high_impact.percentage}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Cost Saving Insights */}
        {insights?.recommendations?.length > 0 && (
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-xl bg-brand-500/20 flex items-center justify-center">
                <Lightbulb className="w-4 h-4 text-brand-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Cost-Saving Opportunities</h3>
                <p className="text-xs text-slate-400">Based on your current consumption patterns</p>
              </div>
            </div>
            <div className="space-y-2.5">
              {insights.recommendations.slice(0, 3).map(rec => (
                <div key={rec.id} className="flex items-start gap-3 p-3 bg-slate-800/60 rounded-xl hover:bg-slate-800 transition-colors">
                  <div className={`px-2 py-0.5 rounded-lg text-[10px] font-bold shrink-0 mt-0.5 ${
                    rec.impact === 'High Savings' || rec.impact === 'High Impact' ? 'bg-brand-500/20 text-brand-400 border border-brand-500/30' :
                    rec.impact === 'Revenue Generating' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                    'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                  }`}>
                    {rec.impact}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-slate-200 leading-tight">{rec.title}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-[11px] font-bold text-brand-400">
                        Save ₹{rec.potential_cost_saving_monthly?.toLocaleString()}/mo
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {rec.potential_co2_reduction_monthly_ton?.toFixed(2)}t CO2e/mo
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
