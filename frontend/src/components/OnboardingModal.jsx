import React, { useState } from 'react';
import { X, Building2, Layers, Users, IndianRupee, MapPin, CheckCircle2, Sparkles } from 'lucide-react';

export default function OnboardingModal({ isOpen, onClose, user, onSave }) {
  if (!isOpen) return null;

  const [formData, setFormData] = useState({
    business_name: user?.business_name || '',
    industry_sector: user?.industry_sector || 'Textile',
    business_size: user?.business_size || 'Small',
    employee_count: user?.employee_count || 25,
    annual_revenue_lakhs: user?.annual_revenue_lakhs || 120.0,
    location: user?.location || 'Coimbatore, Tamil Nadu'
  });

  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(formData);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const sectors = [
    'Textile',
    'Food Processing',
    'Automotive Components',
    'Logistics & Transport',
    'General Manufacturing',
    'Electronics & IT Hardware',
    'Chemicals & Polymers'
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-brand-500/20 text-brand-400 border border-brand-500/30 flex items-center justify-center">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">MSME Business Profile Setup</h3>
            <p className="text-xs text-slate-400">Configure sector & size for benchmark precision</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Business Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Enterprise Business Name</label>
            <div className="relative">
              <Building2 className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
              <input
                type="text"
                required
                value={formData.business_name}
                onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
                placeholder="e.g. GreenCraft Textiles Pvt Ltd"
                className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          {/* Industry Sector & Size Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Industry Sector</label>
              <select
                value={formData.industry_sector}
                onChange={(e) => setFormData({ ...formData, industry_sector: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-brand-500"
              >
                {sectors.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">MSME Category Size</label>
              <select
                value={formData.business_size}
                onChange={(e) => setFormData({ ...formData, business_size: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-brand-500"
              >
                <option value="Micro">Micro Enterprise (&lt; ₹5 Cr investment)</option>
                <option value="Small">Small Enterprise (&lt; ₹10 Cr investment)</option>
                <option value="Medium">Medium Enterprise (&lt; ₹50 Cr investment)</option>
              </select>
            </div>
          </div>

          {/* Employee Count & Revenue */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Active Employee Strength</label>
              <div className="relative">
                <Users className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                <input
                  type="number"
                  min="1"
                  max="1000"
                  required
                  value={formData.employee_count}
                  onChange={(e) => setFormData({ ...formData, employee_count: parseInt(e.target.value) || 1 })}
                  className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Annual Turnover (₹ Lakhs)</label>
              <div className="relative">
                <IndianRupee className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                <input
                  type="number"
                  min="1"
                  step="0.5"
                  required
                  value={formData.annual_revenue_lakhs}
                  onChange={(e) => setFormData({ ...formData, annual_revenue_lakhs: parseFloat(e.target.value) || 1 })}
                  className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Plant / Office Location</label>
            <div className="relative">
              <MapPin className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
              <input
                type="text"
                required
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="e.g. Tirupur, Tamil Nadu"
                className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="w-full flex items-center justify-center space-x-2 py-2.5 bg-brand-500 hover:bg-brand-400 text-slate-950 font-bold text-sm rounded-xl shadow-lg shadow-brand-500/20 transition-colors disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{saving ? 'Updating Profile...' : 'Save MSME Profile'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
