import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import {
  Award, TrendingDown, Users, IndianRupee, Target,
  ChevronUp, ChevronDown, Minus, Leaf, BarChart3, AlertCircle
} from 'lucide-react';
import { api } from '../api/client';

function PercentileGauge({ percentile }) {
  const angle = (percentile / 100) * 180 - 90;
  const isGreen = percentile >= 70;
  const isYellow = percentile >= 40 && percentile < 70;

  return (
    <div className="relative w-48 h-24 mx-auto">
      {/* Background arc - simplified as a visual representation */}
      <div className="w-full h-full relative overflow-hidden">
        <div className="absolute bottom-0 left-0 right-0 h-full flex items-end justify-center pb-2">
          <div className="relative w-44 h-22">
            {/* Gauge track */}
            <div className="w-44 h-22 rounded-t-full border-8 border-slate-800 border-b-0 overflow-hidden relative">
              <div
                className="absolute inset-0 rounded-t-full"
                style={{
                  background: `conic-gradient(from 180deg, #ef4444 0%, #f59e0b 30%, #22c55e 65%, #22c55e 100%)`,
                  clipPath: 'inset(0 0 50% 0)'
                }}
              />
            </div>
            {/* Needle */}
            <div
              className="absolute bottom-0 left-1/2 w-1 h-16 bg-white rounded-full origin-bottom shadow-lg"
              style={{ transform: `translateX(-50%) rotate(${angle}deg)` }}
            />
            <div className="absolute bottom-0 left-1/2 w-4 h-4 rounded-full bg-slate-700 border-2 border-white -translate-x-1/2 translate-y-1/2 shadow" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Benchmarking() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await api.getBenchmarkComparison();
        setData(result);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-96">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
        <p className="text-slate-400 text-sm font-medium">Loading benchmark data...</p>
      </div>
    </div>
  );

  if (!data) return (
    <div className="text-center py-20 text-slate-400">
      <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-30" />
      <p>Could not load benchmarks. Is the Flask backend running?</p>
    </div>
  );

  const { user_profile, sector_benchmark, percentile, rank_label, comparison_chart } = data;
  const isGreen = percentile >= 70;
  const isYellow = percentile >= 40 && percentile < 70;

  const rankColor = isGreen ? 'text-brand-400' : isYellow ? 'text-amber-400' : 'text-rose-400';
  const rankBg = isGreen ? 'bg-brand-500/15 border-brand-500/30' : isYellow ? 'bg-amber-500/15 border-amber-500/30' : 'bg-rose-500/15 border-rose-500/30';
  const RankIcon = isGreen ? TrendingDown : isYellow ? Minus : ChevronUp;

  const tooltipStyle = {
    contentStyle: { background: '#0f172a', border: '1px solid #334155', borderRadius: 12 },
    labelStyle: { color: '#94a3b8', fontSize: 11 },
    itemStyle: { color: '#e2e8f0', fontSize: 12, fontWeight: 700 }
  };

  return (
    <div className="p-4 md:p-6 space-y-5 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-brand-400" />
              Sector Sustainability Benchmarking
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Comparing <strong className="text-slate-200">{user_profile.business_name}</strong> vs {user_profile.sector} ({user_profile.size}) sector peers
            </p>
          </div>

          {/* Percentile Badge */}
          <div className={`flex items-center gap-3 px-5 py-3 rounded-2xl border ${rankBg}`}>
            <Award className={`w-8 h-8 ${rankColor}`} />
            <div>
              <p className="text-xs text-slate-400 font-medium">ESG Percentile Rank</p>
              <p className={`text-2xl font-extrabold ${rankColor}`}>Top {100 - percentile}%</p>
              <p className={`text-xs font-semibold ${rankColor} opacity-80`}>{rank_label}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Percentile Gauge */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 flex flex-col items-center">
          <h3 className="text-sm font-bold text-white self-start mb-4">Sustainability Percentile Meter</h3>

          <div className="w-full max-w-xs">
            {/* Visual gauge representation */}
            <div className="relative h-32 w-full">
              <div className="absolute inset-0 flex items-end justify-center pb-4">
                <div className="relative w-56 h-28 overflow-hidden">
                  {/* Colored arc bands */}
                  <div className="absolute bottom-0 w-56 h-28 rounded-t-full overflow-hidden">
                    <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, #ef4444 0%, #f59e0b 40%, #22c55e 75%, #15803d 100%)' }} />
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-32 h-16 bg-slate-900 rounded-t-full" />
                  </div>
                  {/* Needle */}
                  <div className="absolute bottom-0 left-1/2 w-1 bg-white rounded-full shadow-lg origin-bottom"
                    style={{
                      height: '5rem',
                      transform: `translateX(-50%) rotate(${(percentile / 100) * 180 - 90}deg)`
                    }}
                  />
                  <div className="absolute bottom-0 left-1/2 w-5 h-5 bg-slate-700 border-2 border-white rounded-full shadow-lg -translate-x-1/2 translate-y-2" />
                </div>
              </div>
            </div>
            <div className="flex justify-between text-xs text-slate-500 px-4 mt-1">
              <span>Worst</span>
              <span className={`text-base font-extrabold ${rankColor}`}>{percentile}th Percentile</span>
              <span>Best</span>
            </div>
          </div>

          <div className="mt-4 w-full space-y-2">
            <div className="flex items-center justify-between p-2.5 bg-slate-950 rounded-xl border border-slate-800">
              <span className="text-xs text-slate-400 flex items-center gap-1.5"><Users className="w-3 h-3" /> Your Emission / Employee</span>
              <span className="text-sm font-extrabold text-white">{user_profile.user_emp_intensity_kg?.toFixed(0)} kg CO2e</span>
            </div>
            <div className="flex items-center justify-between p-2.5 bg-slate-950 rounded-xl border border-slate-800">
              <span className="text-xs text-slate-400 flex items-center gap-1.5"><Target className="w-3 h-3" /> Sector Average / Employee</span>
              <span className="text-sm font-extrabold text-slate-300">{sector_benchmark.avg_emission_kg_per_employee?.toFixed(0)} kg CO2e</span>
            </div>
            <div className="flex items-center justify-between p-2.5 bg-slate-950 rounded-xl border border-slate-800">
              <span className="text-xs text-slate-400 flex items-center gap-1.5"><Leaf className="w-3 h-3 text-brand-400" /> Top 20% Leaders</span>
              <span className="text-sm font-extrabold text-brand-400">{sector_benchmark.top_20_percentile_per_employee?.toFixed(0)} kg CO2e</span>
            </div>
          </div>
        </div>

        {/* Comparison Bar Chart */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
          <h3 className="text-sm font-bold text-white mb-1">Peer Comparison (kg CO2e per Employee)</h3>
          <p className="text-xs text-slate-400 mb-4">Lower = Greener & more efficient</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={comparison_chart} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} unit=" kg" />
              <Tooltip
                {...tooltipStyle}
                formatter={val => [`${val?.toFixed(0)} kg CO2e`, 'Emission/Employee']}
              />
              <Bar dataKey="kg_per_employee" radius={[6, 6, 0, 0]}>
                {comparison_chart.map((entry, idx) => (
                  <Cell key={idx} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Interpretation Guide */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
        <h3 className="text-sm font-bold text-white mb-4">Your Benchmark Interpretation</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              label: 'Revenue Carbon Intensity',
              value: `${user_profile.user_rev_intensity_kg?.toFixed(0)} kg/₹L`,
              sub: 'CO2e per ₹ Lakh turnover',
              icon: IndianRupee,
              color: '#f59e0b'
            },
            {
              label: 'Employees Covered',
              value: user_profile.employees,
              sub: `${user_profile.sector} ${user_profile.size} Enterprise`,
              icon: Users,
              color: '#3b82f6'
            },
            {
              label: 'Annual Revenue Basis',
              value: `₹${user_profile.revenue_lakhs}L`,
              sub: 'Intensity calculation denominator',
              icon: IndianRupee,
              color: '#8b5cf6'
            }
          ].map(({ label, value, sub, icon: Icon, color }) => (
            <div key={label} className="p-4 bg-slate-950 rounded-xl border border-slate-800">
              <div className="flex items-center gap-2 mb-2">
                <Icon className="w-4 h-4" style={{ color }} />
                <span className="text-xs font-semibold text-slate-400">{label}</span>
              </div>
              <p className="text-xl font-extrabold text-white">{value}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">{sub}</p>
            </div>
          ))}
        </div>

        {/* Recommendation Text */}
        <div className={`mt-4 p-4 rounded-xl border ${rankBg}`}>
          <div className={`flex items-start gap-3 ${rankColor}`}>
            <RankIcon className="w-5 h-5 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-bold">{rank_label}</p>
              <p className="text-xs mt-1 opacity-80">
                {isGreen
                  ? `Outstanding! Your ${user_profile.sector} business emits ${((sector_benchmark.avg_emission_kg_per_employee - user_profile.user_emp_intensity_kg) / sector_benchmark.avg_emission_kg_per_employee * 100).toFixed(0)}% less than the ${user_profile.sector} sector average. Consider applying for MSME Green Credit Certificate under BIS IS 4961 or the National Green Manufacturing Framework.`
                  : isYellow
                  ? `You're performing above the sector average. Focus on the top 1-2 emission categories to jump to the "Green Leader" tier within 6-12 months. Consider BEE ECBC compliance for your factory building.`
                  : `Your emission intensity is higher than the ${user_profile.sector} sector average. Use the Data Capture module to identify your highest footprint category and apply the recommended cost-saving measures from your Dashboard.`}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
