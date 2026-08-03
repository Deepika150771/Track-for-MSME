import React, { useState, useEffect, useRef } from 'react';
import {
  Zap, Flame, Truck, Trash2, Plus, Upload, MapPin, Search,
  Edit2, Trash, ChevronDown, X, Check, FileText, Navigation,
  CloudLightning, Leaf, AlertCircle, CheckCircle2, ScanLine
} from 'lucide-react';
import { api } from '../api/client';

const CATEGORIES = {
  electricity: {
    label: 'Electricity', icon: Zap, color: '#f59e0b', unit: 'kWh',
    subtypes: {
      grid: 'State Grid (DISCOM)',
      solar: 'Rooftop Solar PV',
      diesel_generator: 'Diesel Generator Backup'
    }
  },
  fuel: {
    label: 'Fuel & Energy', icon: Flame, color: '#ef4444', unit: 'litres',
    subtypes: {
      diesel: 'HSD Diesel',
      petrol: 'Petrol (MS)',
      lpg: 'LPG (Commercial)',
      cng: 'CNG',
      furnace_oil: 'Furnace Oil'
    }
  },
  logistics: {
    label: 'Logistics & Transport', icon: Truck, color: '#3b82f6', unit: 'km',
    subtypes: {
      scv_diesel: 'Small Cargo Van (Diesel)',
      med_truck_diesel: 'Medium Truck (Diesel)',
      heavy_truck_diesel: 'Heavy Duty Truck',
      three_wheeler: '3-Wheeler Cargo (CNG/Diesel)',
      ev_van: 'Electric Van (EV)'
    }
  },
  waste: {
    label: 'Waste Generation', icon: Trash2, color: '#8b5cf6', unit: 'kg',
    subtypes: {
      organic_landfill: 'Organic Waste (Landfill)',
      plastic_landfill: 'Plastic – Unrecycled',
      plastic_recycled: 'Plastic – Sent to Recycler',
      metal_scrap: 'Metal Scrap (Recycled)',
      hazardous_chemical: 'Hazardous / Chemical Waste',
      paper_cardboard: 'Paper & Cardboard'
    }
  }
};

// Quick preview calculation (client-side using same factors)
const CLIENT_FACTORS = {
  electricity: { grid: 0.82, solar: 0.05, diesel_generator: 0.80 },
  fuel: { diesel: 2.68, petrol: 2.31, lpg: 2.98, cng: 2.75, furnace_oil: 3.15 },
  logistics: { scv_diesel: 0.25, med_truck_diesel: 0.55, heavy_truck_diesel: 0.92, three_wheeler: 0.15, ev_van: 0.08 },
  waste: { organic_landfill: 1.50, plastic_landfill: 1.80, plastic_recycled: 0.10, metal_scrap: 0.05, hazardous_chemical: 2.20, paper_cardboard: 0.25 }
};

function liveEstimate(cat, sub, val) {
  if (!cat || !sub || !val) return 0;
  const factor = CLIENT_FACTORS[cat]?.[sub] || 0;
  return (parseFloat(val) * factor / 1000).toFixed(3);
}

const BADGE_COLORS = {
  electricity: 'bg-amber-500/15 text-amber-400 border-amber-500/20',
  fuel: 'bg-red-500/15 text-red-400 border-red-500/20',
  logistics: 'bg-blue-500/15 text-blue-400 border-blue-500/20',
  waste: 'bg-purple-500/15 text-purple-400 border-purple-500/20',
};

export default function DataCapture({ onEntryAdded }) {
  const [activeSubTab, setActiveSubTab] = useState('manual');
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Manual entry form
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    category: 'electricity',
    sub_type: 'grid',
    input_value: '',
    notes: ''
  });
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // OCR state
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrResult, setOcrResult] = useState(null);
  const [ocrDragOver, setOcrDragOver] = useState(false);
  const fileInputRef = useRef();

  // Route logger state
  const [route, setRoute] = useState({ origin: '', destination: '', vehicle: 'scv_diesel', distance: '', notes: '' });
  const [routeSaving, setRouteSaving] = useState(false);

  // Edit modal
  const [editEntry, setEditEntry] = useState(null);

  useEffect(() => { fetchEntries(); }, []);

  const fetchEntries = async () => {
    setLoading(true);
    try {
      const data = await api.getEntries();
      setEntries(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.createEntry(form);
      setSaveSuccess(true);
      setForm({ ...form, input_value: '', notes: '' });
      await fetchEntries();
      onEntryAdded?.();
      setTimeout(() => setSaveSuccess(false), 2500);
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this emission entry?')) return;
    await api.deleteEntry(id);
    await fetchEntries();
    onEntryAdded?.();
  };

  const handleEditSave = async (e) => {
    e.preventDefault();
    await api.updateEntry(editEntry.id, editEntry);
    setEditEntry(null);
    await fetchEntries();
    onEntryAdded?.();
  };

  // OCR bill scan simulation
  const handleOcrFile = async (file) => {
    setOcrLoading(true);
    setOcrResult(null);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('filename', file.name);
    formData.append('bill_type', file.name.toLowerCase().includes('fuel') || file.name.toLowerCase().includes('diesel') ? 'fuel' : 'electricity');
    try {
      await new Promise(r => setTimeout(r, 1600)); // Simulate OCR processing
      const result = await api.scanBill(formData);
      setOcrResult(result);
    } catch (err) { console.error(err); }
    finally { setOcrLoading(false); }
  };

  const handleOcrSaveEntry = async () => {
    if (!ocrResult) return;
    setSaving(true);
    try {
      await api.createEntry({
        date: ocrResult.invoice_date || new Date().toISOString().split('T')[0],
        category: ocrResult.category,
        sub_type: ocrResult.sub_type,
        input_value: ocrResult.extracted_value,
        notes: `OCR Import – ${ocrResult.vendor} – Invoice: ${ocrResult.invoice_number}`
      });
      setOcrResult(null);
      await fetchEntries();
      onEntryAdded?.();
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const handleRouteSave = async (e) => {
    e.preventDefault();
    if (!route.distance || parseFloat(route.distance) <= 0) return;
    setRouteSaving(true);
    try {
      await api.createEntry({
        date: new Date().toISOString().split('T')[0],
        category: 'logistics',
        sub_type: route.vehicle,
        input_value: parseFloat(route.distance),
        notes: `Route: ${route.origin || 'Origin'} → ${route.destination || 'Destination'}. ${route.notes}`
      });
      setRoute({ origin: '', destination: '', vehicle: 'scv_diesel', distance: '', notes: '' });
      await fetchEntries();
      onEntryAdded?.();
    } catch (err) { console.error(err); }
    finally { setRouteSaving(false); }
  };

  const filteredEntries = entries.filter(e =>
    !searchQuery ||
    e.category?.includes(searchQuery.toLowerCase()) ||
    e.notes?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.sub_type?.includes(searchQuery.toLowerCase())
  );

  const subTabs = [
    { id: 'manual', label: 'Manual Entry', icon: Plus },
    { id: 'ocr', label: 'OCR Bill Scanner', icon: ScanLine },
    { id: 'route', label: 'GPS Route Logger', icon: Navigation },
    { id: 'log', label: 'Activity Log', icon: FileText },
  ];

  const catInfo = CATEGORIES[form.category];
  const estTon = liveEstimate(form.category, form.sub_type, form.input_value);

  return (
    <div className="p-4 md:p-6 space-y-5 max-w-7xl mx-auto">
      {/* Sub-tab navigation */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {subTabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveSubTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
              activeSubTab === id
                ? 'bg-brand-500 text-slate-950'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Manual Entry */}
      {activeSubTab === 'manual' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-5">
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <Plus className="w-4 h-4 text-brand-400" /> Log New Emission Activity
            </h3>
            <form onSubmit={handleManualSubmit} className="space-y-4">
              {/* Date */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Activity Date</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={e => setForm({ ...form, date: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-brand-500"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Emission Category</label>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(CATEGORIES).map(([key, cat]) => {
                    const Icon = cat.icon;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setForm({ ...form, category: key, sub_type: Object.keys(cat.subtypes)[0] })}
                        className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                          form.category === key
                            ? 'border-opacity-100 text-white'
                            : 'border-slate-800 text-slate-400 hover:border-slate-600'
                        }`}
                        style={form.category === key ? { borderColor: cat.color, background: `${cat.color}18` } : {}}
                      >
                        <Icon className="w-3.5 h-3.5" style={form.category === key ? { color: cat.color } : {}} />
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sub-type */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {catInfo.label} Type
                </label>
                <select
                  value={form.sub_type}
                  onChange={e => setForm({ ...form, sub_type: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-brand-500"
                >
                  {Object.entries(catInfo.subtypes).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>

              {/* Quantity */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Quantity ({catInfo.unit})
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                    value={form.input_value}
                    onChange={e => setForm({ ...form, input_value: e.target.value })}
                    placeholder={`Enter ${catInfo.unit} consumed`}
                    className="w-full pl-3 pr-16 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-brand-500"
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-slate-500 font-medium">{catInfo.unit}</span>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Notes (optional)</label>
                <input
                  type="text"
                  value={form.notes}
                  onChange={e => setForm({ ...form, notes: e.target.value })}
                  placeholder="e.g. Monthly grid electricity bill – Factory A"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-brand-500"
                />
              </div>

              <button
                type="submit"
                disabled={saving || !form.input_value}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-brand-500 hover:bg-brand-400 text-slate-950 font-bold text-sm rounded-xl shadow-lg shadow-brand-500/20 transition-all disabled:opacity-50"
              >
                {saving ? <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" /> : <Plus className="w-4 h-4" />}
                {saving ? 'Saving Entry...' : 'Save Emission Log'}
              </button>

              {saveSuccess && (
                <div className="flex items-center gap-2 p-2.5 bg-brand-500/15 border border-brand-500/30 rounded-xl text-xs text-brand-400 font-semibold">
                  <CheckCircle2 className="w-4 h-4" /> Entry saved successfully!
                </div>
              )}
            </form>
          </div>

          {/* Live Estimate Preview */}
          <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-5 flex flex-col justify-center">
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <CloudLightning className="w-4 h-4 text-brand-400" /> Live Emission Estimate
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-950 rounded-xl border border-slate-800">
                <div>
                  <p className="text-xs text-slate-400 font-medium">Estimated Emission</p>
                  <p className="text-3xl font-extrabold text-white mt-0.5">
                    {form.input_value ? estTon : '—'}
                    <span className="text-base text-slate-400 font-semibold ml-2">tCO2e</span>
                  </p>
                </div>
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: `${catInfo.color}18` }}>
                  {React.createElement(catInfo.icon, { className: 'w-7 h-7', style: { color: catInfo.color } })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-center">
                  <p className="text-[11px] text-slate-400">In kg CO2e</p>
                  <p className="font-bold text-white text-lg">
                    {form.input_value ? (parseFloat(estTon) * 1000).toFixed(1) : '—'}
                  </p>
                </div>
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-center">
                  <p className="text-[11px] text-slate-400">Emission Factor</p>
                  <p className="font-bold text-white text-sm">
                    {(CLIENT_FACTORS[form.category]?.[form.sub_type] || 0)} kg/{catInfo.unit}
                  </p>
                </div>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                <p className="text-[11px] text-slate-400 mb-1">Category & Source</p>
                <div className="flex items-center gap-2">
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-lg border ${BADGE_COLORS[form.category] || ''}`}>
                    {catInfo.label}
                  </span>
                  <span className="text-xs text-slate-300">{catInfo.subtypes[form.sub_type]}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* OCR Bill Scanner */}
      {activeSubTab === 'ocr' && (
        <div className="max-w-2xl mx-auto space-y-5">
          <div
            onDragOver={e => { e.preventDefault(); setOcrDragOver(true); }}
            onDragLeave={() => setOcrDragOver(false)}
            onDrop={e => { e.preventDefault(); setOcrDragOver(false); const file = e.dataTransfer.files[0]; if (file) handleOcrFile(file); }}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${
              ocrDragOver ? 'border-brand-500 bg-brand-500/5' : 'border-slate-700 hover:border-brand-500/50 hover:bg-slate-900'
            }`}
          >
            <input ref={fileInputRef} type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={e => { if (e.target.files[0]) handleOcrFile(e.target.files[0]); }} />
            {ocrLoading ? (
              <div className="flex flex-col items-center gap-3">
                <div className="w-12 h-12 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
                <p className="text-slate-300 font-semibold">Analyzing bill with OCR engine...</p>
                <p className="text-slate-500 text-sm">Extracting kWh / litres from invoice...</p>
              </div>
            ) : (
              <>
                <ScanLine className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-200 font-bold text-lg">Drop Electricity or Fuel Bill Here</p>
                <p className="text-slate-400 text-sm mt-1">PDF, JPG, PNG supported • Auto-extracts units & amounts</p>
                <p className="text-[11px] text-slate-600 mt-2">Try: "electricity_bill.pdf" or "diesel_invoice.pdf"</p>
              </>
            )}
          </div>

          {ocrResult && (
            <div className="bg-slate-900 border border-brand-500/30 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2 text-brand-400 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5" />
                OCR Extraction Complete – Confidence {ocrResult.confidence_score}%
              </div>

              <div className="bg-slate-950 rounded-xl p-3 font-mono text-xs text-slate-400 border border-slate-800 leading-relaxed whitespace-pre-line">
                {ocrResult.detected_raw_text}
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Vendor', value: ocrResult.vendor },
                  { label: 'Invoice No.', value: ocrResult.invoice_number },
                  { label: 'Date', value: ocrResult.invoice_date },
                  { label: 'Extracted Value', value: `${ocrResult.extracted_value} ${ocrResult.unit}` },
                  { label: 'Bill Amount', value: `₹${ocrResult.cost_inr?.toLocaleString()}` },
                  { label: 'CO2e Emission', value: `${ocrResult.calculated_emission_ton} tCO2e` },
                ].map(({ label, value }) => (
                  <div key={label} className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                    <p className="text-[11px] text-slate-500">{label}</p>
                    <p className="text-sm font-bold text-white mt-0.5 truncate">{value}</p>
                  </div>
                ))}
              </div>

              <button
                onClick={handleOcrSaveEntry}
                disabled={saving}
                className="w-full py-2.5 bg-brand-500 hover:bg-brand-400 text-slate-950 font-bold rounded-xl text-sm flex items-center justify-center gap-2 transition-all"
              >
                <Check className="w-4 h-4" />
                Import Extracted Data as Emission Entry
              </button>
            </div>
          )}

          <div className="bg-slate-900/60 rounded-xl border border-slate-800 p-4">
            <p className="text-xs text-slate-400 font-medium">
              <AlertCircle className="w-3.5 h-3.5 inline mr-1 text-amber-400" />
              <strong>Demo OCR Simulation:</strong> In production, this uses Tesseract OCR + custom regex parser for TANGEDCO/BESCOM/IOC bill formats. Drop any file to see the extraction preview with pre-seeded results.
            </p>
          </div>
        </div>
      )}

      {/* Route Logger */}
      {activeSubTab === 'route' && (
        <div className="max-w-2xl mx-auto">
          <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-5">
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <Navigation className="w-4 h-4 text-blue-400" /> GPS Logistics Route Logger
            </h3>
            <form onSubmit={handleRouteSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">From (Origin)</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                    <input
                      type="text"
                      value={route.origin}
                      onChange={e => setRoute({ ...route, origin: e.target.value })}
                      placeholder="e.g. Tirupur Factory"
                      className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">To (Destination)</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 absolute left-3 top-3 text-blue-400" />
                    <input
                      type="text"
                      value={route.destination}
                      onChange={e => setRoute({ ...route, destination: e.target.value })}
                      placeholder="e.g. Chennai Port Hub"
                      className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Vehicle Type</label>
                  <select
                    value={route.vehicle}
                    onChange={e => setRoute({ ...route, vehicle: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-blue-500"
                  >
                    {Object.entries(CATEGORIES.logistics.subtypes).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Total Distance (km)</label>
                  <input
                    type="number"
                    min="0.5"
                    step="0.5"
                    required
                    value={route.distance}
                    onChange={e => setRoute({ ...route, distance: e.target.value })}
                    placeholder="e.g. 148"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Cargo / Route Notes</label>
                <input
                  type="text"
                  value={route.notes}
                  onChange={e => setRoute({ ...route, notes: e.target.value })}
                  placeholder="e.g. 2.5 tonnes fabric rolls export consignment"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Estimate preview */}
              {route.distance && (
                <div className="flex items-center justify-between p-3 bg-blue-950/40 border border-blue-800/40 rounded-xl">
                  <div>
                    <p className="text-xs text-blue-300/70">Estimated Emission for this Route</p>
                    <p className="text-xl font-extrabold text-white">{liveEstimate('logistics', route.vehicle, route.distance)} <span className="text-sm text-slate-400">tCO2e</span></p>
                  </div>
                  <Truck className="w-8 h-8 text-blue-400 opacity-60" />
                </div>
              )}

              <button
                type="submit"
                disabled={routeSaving || !route.distance}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-500 hover:bg-blue-400 text-white font-bold text-sm rounded-xl transition-all disabled:opacity-50"
              >
                <Navigation className="w-4 h-4" />
                {routeSaving ? 'Logging Route...' : 'Log Logistics Route'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Activity Log Table */}
      {activeSubTab === 'log' && (
        <div className="bg-slate-900/80 rounded-2xl border border-slate-800 overflow-hidden">
          <div className="p-4 border-b border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-white">All Emission Entries ({filteredEntries.length})</h3>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search entries..."
                className="pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 w-52 focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          {loading ? (
            <div className="p-10 text-center text-slate-500 text-sm">Loading entries...</div>
          ) : filteredEntries.length === 0 ? (
            <div className="p-10 text-center text-slate-500 text-sm">
              <Leaf className="w-8 h-8 mx-auto mb-2 opacity-30" />
              No entries yet. Start logging emission activities above.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/50">
                    {['Date', 'Category', 'Type', 'Quantity', 'CO2e (kg)', 'Cost (₹)', 'Notes', 'Actions'].map(h => (
                      <th key={h} className="text-left px-4 py-2.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredEntries.map(entry => (
                    <tr key={entry.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-slate-300 whitespace-nowrap">{entry.date}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-lg font-bold border text-[11px] ${BADGE_COLORS[entry.category] || 'text-slate-400'}`}>
                          {entry.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-400 whitespace-nowrap">{entry.sub_type?.replace(/_/g, ' ')}</td>
                      <td className="px-4 py-3 font-semibold text-white">{entry.input_value?.toLocaleString()}</td>
                      <td className="px-4 py-3 font-bold text-emerald-400">{entry.emission_kg?.toFixed(1)}</td>
                      <td className="px-4 py-3 text-amber-300 font-semibold">{entry.cost_inr ? `₹${Math.abs(entry.cost_inr).toLocaleString()}` : '—'}</td>
                      <td className="px-4 py-3 text-slate-400 max-w-[160px] truncate" title={entry.notes}>{entry.notes || '—'}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setEditEntry({ ...entry })}
                            className="p-1.5 text-slate-500 hover:text-blue-400 rounded-lg hover:bg-slate-800 transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(entry.id)}
                            className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition-colors"
                          >
                            <Trash className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Edit Modal */}
      {editEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white">Edit Emission Entry</h3>
              <button onClick={() => setEditEntry(null)} className="p-2 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleEditSave} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Date</label>
                  <input type="date" value={editEntry.date} onChange={e => setEditEntry({ ...editEntry, date: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-brand-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Quantity</label>
                  <input type="number" min="0.01" step="0.01" value={editEntry.input_value} onChange={e => setEditEntry({ ...editEntry, input_value: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-brand-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Notes</label>
                <input type="text" value={editEntry.notes || ''} onChange={e => setEditEntry({ ...editEntry, notes: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-brand-500" />
              </div>
              <div className="flex gap-2 pt-1">
                <button type="button" onClick={() => setEditEntry(null)} className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-semibold rounded-xl transition-colors">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-brand-500 hover:bg-brand-400 text-slate-950 text-sm font-bold rounded-xl transition-colors">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
