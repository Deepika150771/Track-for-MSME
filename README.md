# 🌱 CarbonTrack MSME
### Carbon Footprint Tracker for Micro, Small & Medium Enterprises

> Built for Indian MSME owners — effortless carbon tracking, cost-saving insights, sector benchmarking, and export-ready ESG compliance reports. Designed around low technical effort for non-expert users.

---

## ✨ Features

| Feature | Description |
|---|---|
| **Multi-category Emission Logging** | Electricity (kWh), Fuel (litres), Logistics (km), Waste (kg) |
| **Smart OCR Bill Scanner** | Upload electricity/fuel bills — auto-extracts units, vendor, and calculates CO2e |
| **GPS Route Logger** | Log logistics routes with origin/destination, vehicle type and get instant emission estimate |
| **Real-time Live Calculator** | See CO2e impact before saving any entry |
| **Visual Dashboard** | Stacked area trend chart, category donut pie, stat cards with month-over-month delta |
| **High-Impact Area Detection** | Auto-flags the biggest emission driver with percentage breakdown |
| **Cost-Saving Insights** | Financial savings estimates: Solar PV ROI, VFD motors, EV fleet, waste monetization |
| **Sector Benchmarking** | Percentile rank vs same sector+size peers across 7 MSME industry categories |
| **PDF Sustainability Report** | Multi-page ISO 14064-aligned PDF with charts, tables & action items — for bank loans, EU CBAM export, DIC subsidy |
| **CSV Data Export** | Raw emission log export for internal auditing |
| **Activity Log** | Full sortable/searchable table with inline Edit & Delete |
| **Industrial Cluster Hub** | Future-scope policymaker view (preview/locked — Q2 2027 roadmap) |
| **Demo MSME Account** | Pre-seeded "GreenCraft Textiles Pvt Ltd" with 22 entries across 3 months |
| **Mobile-Responsive** | Full bottom-nav mobile layout for on-the-go MSME owners |

---

## 🏗️ Tech Stack

```
Frontend:  React 18 + Vite + Tailwind CSS 3 + Recharts + jsPDF + Lucide Icons
Backend:   Python Flask 3 + flask-cors
Database:  SQLite (file: backend/carbontrack.db)
```

---

## 📁 Project Structure

```
carbontrack/
├── backend/
│   ├── app.py              # Flask REST API server — all endpoints
│   ├── calculations.py     # Emission factors engine + cost-saving insights
│   ├── database.py         # SQLite schema init & connection helper
│   ├── seed_data.py        # Demo MSME & industry benchmarks seeder
│   ├── requirements.txt    # Python dependencies
│   └── carbontrack.db      # SQLite database (auto-created on first run)
│
└── frontend/
    ├── index.html
    ├── vite.config.js      # Dev proxy → Flask :5000
    ├── tailwind.config.js
    ├── package.json
    └── src/
        ├── api/client.js   # Axios API client
        ├── components/
        │   ├── Sidebar.jsx
        │   ├── Navbar.jsx
        │   └── OnboardingModal.jsx
        ├── pages/
        │   ├── AuthPage.jsx
        │   ├── Dashboard.jsx
        │   ├── DataCapture.jsx
        │   ├── Benchmarking.jsx
        │   ├── Reports.jsx
        │   └── ClusterDashboard.jsx
        ├── App.jsx
        ├── main.jsx
        └── index.css
```

---

## 🚀 Setup & Run

### Prerequisites

- **Python 3.10+** — for the Flask backend  
- **Node.js 18+** — for the React frontend ([Download Node.js](https://nodejs.org/en/download))

---

### Step 1: Backend Setup

```bash
cd carbontrack/backend

# Install Python dependencies
pip install -r requirements.txt

# Seed the demo database (creates carbontrack.db automatically)
python seed_data.py

# Start the Flask API server
python app.py
```

> Backend runs on **http://localhost:5000**

---

### Step 2: Frontend Setup

```bash
cd carbontrack/frontend

# Install Node.js dependencies
npm install

# Start the React dev server
npm run dev
```

> Frontend runs on **http://localhost:3000**

---

### Step 3: Open in Browser

Navigate to: **http://localhost:3000**

Click **"🚀 Explore Demo – GreenCraft Textiles"** to instantly load the pre-seeded demo account with 3 months of real data.

---

## 🔑 Demo Account

| Field | Value |
|---|---|
| Email | `demo@greencraft.in` |
| Password | `demo` |
| Business Name | GreenCraft Textiles Pvt Ltd |
| Sector | Textile (Small Enterprise) |
| Employees | 35 |
| Location | Tirupur, Tamil Nadu |
| Annual Turnover | ₹180 Lakhs |
| Sample Data | 22 entries across May–July 2026 |

---

## 📊 Emission Factors Used

All factors are aligned with India-specific standards:

| Category | Source | Factor |
|---|---|---|
| **Electricity – Grid** | India CEA Grid Baseline v20 | 0.82 kg CO2e/kWh |
| **Electricity – Solar** | IPCC AR6 lifecycle | 0.05 kg CO2e/kWh |
| **Diesel** | GHG Protocol / IPCC | 2.68 kg CO2e/litre |
| **Petrol** | GHG Protocol / IPCC | 2.31 kg CO2e/litre |
| **LPG** | GHG Protocol / IPCC | 2.98 kg CO2e/kg |
| **CNG** | GHG Protocol / IPCC | 2.75 kg CO2e/kg |
| **SCV Diesel Van** | MoRTH / IPCC | 0.25 kg CO2e/km |
| **Medium Truck** | MoRTH / IPCC | 0.55 kg CO2e/km |
| **Heavy Truck** | MoRTH / IPCC | 0.92 kg CO2e/km |
| **EV Van** | Grid-charged, India | 0.08 kg CO2e/km |
| **Plastic (Landfill)** | IPCC AR6 | 1.80 kg CO2e/kg |
| **Organic Waste** | IPCC AR6 | 1.50 kg CO2e/kg |
| **Hazardous Waste** | IPCC AR6 | 2.20 kg CO2e/kg |

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register new MSME user |
| `POST` | `/api/auth/login` | Login & get user token |
| `GET` | `/api/auth/me` | Get current user profile |
| `POST` | `/api/onboarding` | Update MSME business profile |
| `GET` | `/api/entries` | Get all emission entries (filterable) |
| `POST` | `/api/entries` | Create new emission entry |
| `PUT` | `/api/entries/<id>` | Update an entry |
| `DELETE` | `/api/entries/<id>` | Delete an entry |
| `POST` | `/api/ocr-scan` | Simulate OCR bill scanning |
| `GET` | `/api/dashboard/summary` | Dashboard KPIs, insights, category totals |
| `GET` | `/api/dashboard/trends` | Monthly trend data by category |
| `GET` | `/api/benchmarks/compare` | Sector benchmarking & percentile rank |
| `GET` | `/api/factors` | Full emission factors reference table |
| `POST` | `/api/seed/reset` | Reset demo database to original state |

All endpoints accept `X-User-Id` header to identify the authenticated user.

---

## 📋 ESG Report Compliance Use Cases

The generated PDF report is structured to support:

- 🏦 **SIDBI Green Term Loan / SBI Eco-Loan** — Green financing for MSMEs
- 🌍 **EU CBAM Export Compliance** — Carbon Border Adjustment Mechanism embedded carbon declaration
- 📜 **DIC MSME Green Manufacturing Subsidy** — District Industries Centre applications
- 🏷️ **BIS IS 4961 Eco Mark Certification** — Product-level eco-labelling
- 🔍 **ISO 14064-1:2018 Internal GHG Audit** — Annual GHG inventory review

---

## 🗺️ Future Roadmap

- **Q4 2026** — Cluster Formation & MSME Invitation System
- **Q1 2027** — Industrial Zone Carbon Aggregation Leaderboard
- **Q2 2027** — Collective Renewable PPA Procurement Module
- **Q3 2027** — DIC Officer Policy Analytics & Subsidy Allocation Engine

---

## 📝 License

MIT License — Built for Indian MSME sustainability enablement.
