import React, { useState, useEffect, useRef } from 'react';
import {
  FileText, Download, Calendar, CheckCircle2, Leaf, BarChart3,
  TrendingDown, Users, IndianRupee, Award, FileDown, Loader2, Shield
} from 'lucide-react';
import { api } from '../api/client';

const REPORT_PURPOSES = [
  { id: 'green_loan', label: 'Green Loan / Bank Financing', desc: 'SBI / SIDBI MSME Eco-Loan compliance' },
  { id: 'export_esg', label: 'Export ESG Compliance', desc: 'EU CBAM, US EPA supply chain disclosure' },
  { id: 'internal_audit', label: 'Internal Sustainability Audit', desc: 'Annual GHG inventory review' },
  { id: 'dic_subsidy', label: 'DIC / MSME Subsidy Application', desc: 'Green manufacturing scheme application' },
];

export default function Reports() {
  const [summary, setSummary] = useState(null);
  const [trends, setTrends] = useState([]);
  const [benchmark, setBenchmark] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedPurpose, setSelectedPurpose] = useState('internal_audit');
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const reportRef = useRef();

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [s, t, b] = await Promise.all([
          api.getDashboardSummary(),
          api.getDashboardTrends(),
          api.getBenchmarkComparison()
        ]);
        setSummary(s);
        setTrends(t);
        setBenchmark(b);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchAll();
  }, []);

  const generatePDF = async () => {
    setGenerating(true);
    try {
      // Dynamically import jsPDF
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      let y = 0;

      // Helper functions
      const addPage = () => { doc.addPage(); y = 15; };
      const checkPage = (needed = 20) => { if (y + needed > pageH - 15) addPage(); };

      // ─── COVER PAGE ───────────────────────────────────────────────
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, pageW, pageH, 'F');

      // Green accent band
      doc.setFillColor(34, 197, 94);
      doc.rect(0, 0, 8, pageH, 'F');

      // Logo area
      doc.setFillColor(22, 163, 74);
      doc.roundedRect(20, 22, 18, 18, 3, 3, 'F');
      doc.setFontSize(14); doc.setTextColor(255, 255, 255);
      doc.text('🌱', 24, 34);

      // Title
      doc.setFontSize(26); doc.setFont('helvetica', 'bold');
      doc.setTextColor(255, 255, 255);
      doc.text('CarbonTrack MSME', 42, 33);
      doc.setFontSize(11); doc.setFont('helvetica', 'normal');
      doc.setTextColor(34, 197, 94);
      doc.text('Sustainability & Carbon Disclosure Report', 42, 40);

      // Divider
      doc.setDrawColor(34, 197, 94); doc.setLineWidth(0.3);
      doc.line(20, 48, pageW - 20, 48);

      // Business info block
      const biz = summary?.business_info || {};
      y = 60;
      const infoRows = [
        ['Enterprise:', biz.name || '—'],
        ['Industry Sector:', `${biz.sector || '—'} (${biz.size || '—'} Enterprise)`],
        ['Location:', biz.location || 'India'],
        ['Employees:', `${biz.employees || '—'} persons`],
        ['Annual Turnover:', `₹ ${biz.revenue_lakhs || '—'} Lakhs`],
        ['Report Purpose:', REPORT_PURPOSES.find(p => p.id === selectedPurpose)?.label || '—'],
        ['Report Generated:', new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })],
        ['Emission Standard:', 'ISO 14064-1:2018 | GHG Protocol Corporate Standard'],
      ];
      doc.setFontSize(10);
      infoRows.forEach(([label, value]) => {
        doc.setFont('helvetica', 'bold'); doc.setTextColor(148, 163, 184);
        doc.text(label, 20, y);
        doc.setFont('helvetica', 'normal'); doc.setTextColor(226, 232, 240);
        doc.text(String(value), 72, y);
        y += 9;
      });

      // Decorative bottom strip
      doc.setFillColor(22, 163, 74, 0.4);
      doc.rect(0, pageH - 18, pageW, 18, 'F');
      doc.setFontSize(8); doc.setTextColor(200, 240, 210);
      doc.text('India CEA Grid Emission Factor v20 (0.82 kg CO2e/kWh) | GHG Protocol Corporate | IPCC AR6 Factors', 20, pageH - 9);

      // ─── PAGE 2: EXECUTIVE SUMMARY ────────────────────────────────
      addPage();
      doc.setFillColor(15, 23, 42); doc.rect(0, 0, pageW, pageH, 'F');
      doc.setFillColor(34, 197, 94); doc.rect(0, 0, 8, pageH, 'F');

      doc.setFontSize(16); doc.setFont('helvetica', 'bold'); doc.setTextColor(255, 255, 255);
      doc.text('1. Executive Carbon Summary', 20, y);
      doc.setDrawColor(34, 197, 94); doc.setLineWidth(0.3); doc.line(20, y + 3, pageW - 20, y + 3);
      y += 14;

      const tot = summary?.totals || {};
      const metricsData = [
        { label: 'Total Emissions (YTD)', value: `${tot.total_emission_ton?.toFixed(2) || '—'} tCO2e`, sub: `${tot.total_emission_kg?.toLocaleString() || '—'} kg CO2e` },
        { label: 'This Month', value: `${tot.curr_month_ton?.toFixed(2) || '—'} tCO2e`, sub: `Monthly change: ${tot.monthly_change_pct > 0 ? '+' : ''}${tot.monthly_change_pct || 0}%` },
        { label: 'Energy & Fuel Spend', value: `₹${((tot.total_cost_inr || 0) / 1000).toFixed(1)}k`, sub: 'Estimated operational cost' },
        { label: 'ESG Rank', value: `Top ${100 - (benchmark?.percentile || 50)}%`, sub: benchmark?.rank_label || '—' },
      ];

      const cardW = (pageW - 45) / 2;
      metricsData.forEach((m, i) => {
        const cx = 20 + (i % 2) * (cardW + 5);
        const cy = y + Math.floor(i / 2) * 30;
        doc.setFillColor(30, 41, 59);
        doc.roundedRect(cx, cy, cardW, 24, 3, 3, 'F');
        doc.setFontSize(8); doc.setTextColor(148, 163, 184); doc.setFont('helvetica', 'normal');
        doc.text(m.label, cx + 4, cy + 7);
        doc.setFontSize(13); doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold');
        doc.text(m.value, cx + 4, cy + 16);
        doc.setFontSize(7); doc.setTextColor(100, 116, 139); doc.setFont('helvetica', 'normal');
        doc.text(m.sub, cx + 4, cy + 22);
      });
      y += 68;

      // ─── Emission Breakdown by Category ───────────────────────────
      checkPage(80);
      doc.setFontSize(13); doc.setFont('helvetica', 'bold'); doc.setTextColor(255, 255, 255);
      doc.text('2. Emission Breakdown by Category', 20, y);
      doc.setDrawColor(34, 197, 94); doc.setLineWidth(0.3); doc.line(20, y + 3, pageW - 20, y + 3);
      y += 12;

      const catTotals = summary?.category_totals_kg || {};
      const totalKg = Object.values(catTotals).reduce((a, b) => a + b, 0) || 1;

      const catColors = { electricity: [245, 158, 11], fuel: [239, 68, 68], logistics: [59, 130, 246], waste: [139, 92, 246] };
      const catLabels = { electricity: 'Electricity (Grid + Solar + Generator)', fuel: 'Fuel & Energy (Diesel, LPG, CNG)', logistics: 'Logistics & Transport (Road)', waste: 'Waste Generation & Disposal' };

      // Table header
      doc.setFillColor(30, 41, 59);
      doc.rect(20, y, pageW - 40, 8, 'F');
      doc.setFontSize(8); doc.setFont('helvetica', 'bold'); doc.setTextColor(148, 163, 184);
      doc.text('Category', 24, y + 5.5);
      doc.text('Total (kg CO2e)', 100, y + 5.5);
      doc.text('Total (tCO2e)', 140, y + 5.5);
      doc.text('Share', 175, y + 5.5);
      y += 10;

      Object.entries(catTotals).forEach(([cat, kg]) => {
        const [r, g, b] = catColors[cat] || [100, 116, 139];
        checkPage(14);
        doc.setFillColor(r, g, b);
        doc.rect(20, y, 3, 10, 'F');
        doc.setFontSize(8.5); doc.setFont('helvetica', 'normal'); doc.setTextColor(226, 232, 240);
        doc.text(catLabels[cat] || cat, 26, y + 6.5);
        doc.text(`${kg.toFixed(1)}`, 100, y + 6.5);
        doc.text(`${(kg / 1000).toFixed(3)}`, 140, y + 6.5);
        doc.setFont('helvetica', 'bold'); doc.setTextColor(34, 197, 94);
        doc.text(`${((kg / totalKg) * 100).toFixed(1)}%`, 175, y + 6.5);

        // Mini bar
        const barW = Math.max(((kg / totalKg) * 60), 2);
        doc.setFillColor(r, g, b, 0.3);
        doc.rect(100, y + 8, 60, 2, 'F');
        doc.setFillColor(r, g, b);
        doc.rect(100, y + 8, barW, 2, 'F');

        y += 14;
      });

      // ─── Monthly Trend Table ──────────────────────────────────────
      checkPage(60);
      y += 6;
      doc.setFontSize(13); doc.setFont('helvetica', 'bold'); doc.setTextColor(255, 255, 255);
      doc.text('3. Monthly Emission Trend', 20, y);
      doc.setDrawColor(34, 197, 94); doc.line(20, y + 3, pageW - 20, y + 3);
      y += 12;

      doc.setFillColor(30, 41, 59); doc.rect(20, y, pageW - 40, 8, 'F');
      doc.setFontSize(8); doc.setFont('helvetica', 'bold'); doc.setTextColor(148, 163, 184);
      ['Month', 'Electricity', 'Fuel', 'Logistics', 'Waste', 'Total (tCO2e)'].forEach((h, i) => {
        doc.text(h, 24 + i * 30, y + 5.5);
      });
      y += 10;

      trends.forEach(tr => {
        checkPage(10);
        doc.setFontSize(8); doc.setFont('helvetica', 'normal'); doc.setTextColor(226, 232, 240);
        doc.text(tr.month, 24, y);
        doc.text(`${tr.electricity?.toFixed(2)}`, 54, y);
        doc.text(`${tr.fuel?.toFixed(2)}`, 84, y);
        doc.text(`${tr.logistics?.toFixed(2)}`, 114, y);
        doc.text(`${tr.waste?.toFixed(2)}`, 144, y);
        doc.setFont('helvetica', 'bold'); doc.setTextColor(34, 197, 94);
        doc.text(`${tr.total_ton?.toFixed(3)}`, 174, y);
        y += 9;
      });

      // ─── PAGE 3: Benchmarks & Actions ────────────────────────────
      checkPage(100);
      y += 6;
      doc.setFontSize(13); doc.setFont('helvetica', 'bold'); doc.setTextColor(255, 255, 255);
      doc.text('4. Benchmark Comparison & ESG Position', 20, y);
      doc.setDrawColor(34, 197, 94); doc.line(20, y + 3, pageW - 20, y + 3);
      y += 12;

      const bm = benchmark?.sector_benchmark || {};
      const up = benchmark?.user_profile || {};
      const bmRows = [
        ['Sector / Category:', `${up.sector || '—'} | ${up.size || '—'} Enterprise`],
        ['Your Emission per Employee:', `${up.user_emp_intensity_kg?.toFixed(0) || '—'} kg CO2e`],
        ['Sector Average per Employee:', `${bm.avg_emission_kg_per_employee?.toFixed(0) || '—'} kg CO2e`],
        ['Top 20% Benchmark:', `${bm.top_20_percentile_per_employee?.toFixed(0) || '—'} kg CO2e`],
        ['Your ESG Percentile Rank:', `${benchmark?.percentile || '—'}th Percentile — ${benchmark?.rank_label || '—'}`],
      ];

      doc.setFontSize(9);
      bmRows.forEach(([label, value]) => {
        checkPage(10);
        doc.setFont('helvetica', 'bold'); doc.setTextColor(148, 163, 184);
        doc.text(label, 20, y);
        doc.setFont('helvetica', 'normal'); doc.setTextColor(226, 232, 240);
        doc.text(String(value), 90, y);
        y += 9;
      });

      // ─── Recommended Actions ──────────────────────────────────────
      checkPage(60);
      y += 8;
      doc.setFontSize(13); doc.setFont('helvetica', 'bold'); doc.setTextColor(255, 255, 255);
      doc.text('5. Recommended Carbon Reduction Actions', 20, y);
      doc.setDrawColor(34, 197, 94); doc.line(20, y + 3, pageW - 20, y + 3);
      y += 12;

      const actions = summary?.insights?.recommendations || [];
      actions.forEach((rec, i) => {
        checkPage(24);
        doc.setFillColor(30, 41, 59);
        doc.roundedRect(20, y, pageW - 40, 20, 3, 3, 'F');
        doc.setFillColor(34, 197, 94);
        doc.roundedRect(20, y, 3, 20, 1.5, 1.5, 'F');
        doc.setFontSize(9); doc.setFont('helvetica', 'bold'); doc.setTextColor(226, 232, 240);
        doc.text(`${i + 1}. ${rec.title}`, 26, y + 7);
        doc.setFontSize(8); doc.setFont('helvetica', 'normal'); doc.setTextColor(100, 116, 139);
        doc.text(`Save ₹${rec.potential_cost_saving_monthly?.toLocaleString()}/month | Reduce ${rec.potential_co2_reduction_monthly_ton?.toFixed(2)} tCO2e/month | Payback: ${rec.payback_months} months`, 26, y + 14);
        y += 24;
      });

      // ─── FOOTER NOTICE ────────────────────────────────────────────
      checkPage(30);
      y += 8;
      doc.setFillColor(30, 41, 59);
      doc.roundedRect(20, y, pageW - 40, 22, 3, 3, 'F');
      doc.setFontSize(7.5); doc.setFont('helvetica', 'normal'); doc.setTextColor(100, 116, 139);
      doc.text([
        'This report is generated by CarbonTrack MSME and follows the ISO 14064-1:2018 GHG Quantification Standard and GHG Protocol Corporate Accounting',
        'and Reporting Standard. Emission factors: India CEA Grid Baseline Emission Factor v20 (~0.82 kg CO2e/kWh); IPCC AR6 fuel and waste factors.',
        'For official third-party verification, submit this report to a BIS-accredited verification body or MSME Green Credit Platform.'
      ], 24, y + 6, { maxWidth: pageW - 50 });

      // ─── Save the PDF ─────────────────────────────────────────────
      const filename = `CarbonTrack-ESG-Report-${biz.name?.replace(/\s+/g, '-') || 'MSME'}-${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(filename);
      setGenerated(true);
      setTimeout(() => setGenerated(false), 4000);
    } catch (err) {
      console.error('PDF generation error:', err);
      alert('PDF generation failed. Please ensure jsPDF is installed: npm install jspdf');
    } finally {
      setGenerating(false);
    }
  };

  const exportCSV = () => {
    if (!summary) return;
    const rows = [
      ['Category', 'Total Emission (kg CO2e)', 'Total Emission (tCO2e)', 'Share (%)'],
      ...Object.entries(summary.category_totals_kg || {}).map(([cat, kg]) => {
        const total = Object.values(summary.category_totals_kg).reduce((a, b) => a + b, 0);
        return [cat, kg.toFixed(1), (kg / 1000).toFixed(3), ((kg / total) * 100).toFixed(1)];
      })
    ];
    const csvContent = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'CarbonTrack-Emissions-Export.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return (
    <div className="flex items-center justify-center h-96">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
        <p className="text-slate-400 text-sm">Loading report data...</p>
      </div>
    </div>
  );

  const biz = summary?.business_info || {};
  const tot = summary?.totals || {};

  return (
    <div className="p-4 md:p-6 space-y-5 max-w-5xl mx-auto">
      {/* Report Config Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
        <h2 className="text-base font-bold text-white flex items-center gap-2 mb-4">
          <FileText className="w-5 h-5 text-brand-400" />
          ESG Sustainability Report Generator
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Report Purpose</label>
            <div className="space-y-2">
              {REPORT_PURPOSES.map(p => (
                <label key={p.id} className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                  selectedPurpose === p.id
                    ? 'border-brand-500/50 bg-brand-500/10'
                    : 'border-slate-800 hover:border-slate-700'
                }`}>
                  <input
                    type="radio"
                    name="purpose"
                    value={p.id}
                    checked={selectedPurpose === p.id}
                    onChange={() => setSelectedPurpose(p.id)}
                    className="mt-0.5 accent-brand-500"
                  />
                  <div>
                    <p className={`text-xs font-bold ${selectedPurpose === p.id ? 'text-brand-300' : 'text-slate-300'}`}>{p.label}</p>
                    <p className="text-[11px] text-slate-500">{p.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Preview Panel */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2.5">
              <div className="w-7 h-7 rounded-lg bg-brand-500/20 flex items-center justify-center">
                <Leaf className="w-4 h-4 text-brand-400" />
              </div>
              <div>
                <p className="text-[11px] font-extrabold text-white">CarbonTrack MSME Report Preview</p>
                <p className="text-[10px] text-slate-500">{biz.name || 'Business Name'} • {new Date().toLocaleDateString('en-IN')}</p>
              </div>
            </div>

            {[
              { label: 'YTD Emissions', value: `${tot.total_emission_ton?.toFixed(2) || '—'} tCO2e`, color: 'text-brand-400' },
              { label: 'Energy Spend', value: `₹${((tot.total_cost_inr || 0) / 1000).toFixed(1)}k`, color: 'text-amber-400' },
              { label: 'ESG Rank', value: benchmark?.rank_label || '—', color: 'text-emerald-400' },
              { label: 'Location', value: biz.location || '—', color: 'text-slate-300' },
              { label: 'Standard', value: 'ISO 14064-1 | GHG Protocol', color: 'text-slate-400' },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex items-center justify-between text-xs">
                <span className="text-slate-500">{label}</span>
                <span className={`font-bold ${color}`}>{value}</span>
              </div>
            ))}

            <div className="border-t border-slate-800 pt-2.5">
              <p className="text-[10px] text-slate-600">Sections: Executive Summary • Emission Breakdown • Monthly Trend • Benchmark • Recommendations</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={generatePDF}
            disabled={generating}
            className="flex-1 flex items-center justify-center gap-2.5 py-3 bg-brand-500 hover:bg-brand-400 text-slate-950 font-bold text-sm rounded-xl shadow-lg shadow-brand-500/20 transition-all disabled:opacity-50"
          >
            {generating ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Generating PDF Report...</>
            ) : generated ? (
              <><CheckCircle2 className="w-4 h-4" /> PDF Downloaded Successfully!</>
            ) : (
              <><Download className="w-4 h-4" /> Download PDF Sustainability Report</>
            )}
          </button>

          <button
            onClick={exportCSV}
            className="flex items-center justify-center gap-2 px-5 py-3 bg-slate-900 hover:bg-slate-800 text-slate-200 font-bold text-sm rounded-xl border border-slate-700 hover:border-brand-500/40 transition-all"
          >
            <FileDown className="w-4 h-4" />
            Export CSV Data
          </button>
        </div>

        {generated && (
          <div className="flex items-center gap-2 p-3 bg-brand-500/15 border border-brand-500/30 rounded-xl text-xs text-brand-400 font-semibold mt-3">
            <CheckCircle2 className="w-4 h-4" />
            PDF report downloaded! Check your browser's Downloads folder.
          </div>
        )}
      </div>

      {/* Compliance Guide */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
        <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
          <Shield className="w-4 h-4 text-blue-400" /> Compliance & Certification Use Cases
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { title: 'SIDBI Green Term Loan', desc: 'Submit this report with loan application under SIDBI SPEED / EnergyEfficiency scheme. Enables preferential rates for green MSMEs.', badge: 'Banking', color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
            { title: 'EU CBAM Export Compliance', desc: 'EU Carbon Border Adjustment Mechanism requires embedded carbon data for exports. Use this report for Section 6.2 declaration.', badge: 'Export', color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
            { title: 'MSME Green Credit Programme', desc: 'Apply under MoEFCC\'s Green Credit Rules 2023 for waste reduction, renewable energy, and sustainable manufacturing credits.', badge: 'Government', color: 'text-brand-400', bg: 'bg-brand-500/10 border-brand-500/20' },
            { title: 'BIS IS 4961 Eco Mark Certification', desc: 'Product-level eco-labelling certification requires facility carbon intensity data as part of environmental management evidence.', badge: 'Certification', color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' },
          ].map(({ title, desc, badge, color, bg }) => (
            <div key={title} className={`p-4 rounded-xl border ${bg}`}>
              <div className="flex items-center justify-between mb-2">
                <p className={`text-xs font-bold ${color}`}>{title}</p>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${bg} ${color}`}>{badge}</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
