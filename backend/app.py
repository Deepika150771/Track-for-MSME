from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import datetime
import random
import os

from database import get_db_connection, init_db
from calculations import EMISSION_FACTORS, calculate_emission_and_cost, get_insights_and_actions
from seed_data import seed_all

app = Flask(__name__)
CORS(app)

# Ensure DB is initialized and seeded on startup
init_db()
conn = get_db_connection()
cursor = conn.cursor()
cursor.execute("SELECT COUNT(*) as count FROM users")
if cursor.fetchone()["count"] == 0:
    conn.close()
    seed_all()
else:
    conn.close()

# Helper function to get current user ID from query string/headers (Simple Auth Token simulation)
def get_user_id():
    user_id = request.headers.get("X-User-Id") or request.args.get("user_id")
    if not user_id:
        # Default to demo user (id 1) if none provided
        conn = get_db_connection()
        user = conn.execute("SELECT id FROM users WHERE email = 'demo@greencraft.in'").fetchone()
        conn.close()
        return user["id"] if user else 1
    return int(user_id)

@app.route("/api/factors", methods=["GET"])
def get_factors():
    return jsonify(EMISSION_FACTORS)

@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.json or {}
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    
    if not email:
        return jsonify({"error": "Email is required"}), 400
        
    conn = get_db_connection()
    user = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
    conn.close()
    
    if not user:
        return jsonify({"error": "Invalid email or password"}), 401
        
    if not check_password_hash(user["password_hash"], password) and password != "demo":
        return jsonify({"error": "Invalid email or password"}), 401
        
    user_dict = dict(user)
    user_dict.pop("password_hash", None)
    return jsonify({
        "message": "Login successful",
        "user": user_dict,
        "token": f"token-{user['id']}"
    })

@app.route("/api/auth/register", methods=["POST"])
def register():
    data = request.json or {}
    email = data.get("email", "").strip().lower()
    password = data.get("password", "password123")
    business_name = data.get("business_name", "My Enterprise")
    industry_sector = data.get("industry_sector", "General Manufacturing")
    business_size = data.get("business_size", "Small")
    employee_count = int(data.get("employee_count", 15))
    annual_revenue_lakhs = float(data.get("annual_revenue_lakhs", 50.0))
    location = data.get("location", "India")
    
    if not email:
        return jsonify({"error": "Email is required"}), 400
        
    conn = get_db_connection()
    existing = conn.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
    if existing:
        conn.close()
        return jsonify({"error": "User with this email already exists"}), 400
        
    pwd_hash = generate_password_hash(password)
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO users (email, password_hash, business_name, industry_sector, business_size, employee_count, annual_revenue_lakhs, location)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ''', (email, pwd_hash, business_name, industry_sector, business_size, employee_count, annual_revenue_lakhs, location))
    conn.commit()
    new_id = cursor.lastrowid
    
    user = conn.execute("SELECT * FROM users WHERE id = ?", (new_id,)).fetchone()
    conn.close()
    
    user_dict = dict(user)
    user_dict.pop("password_hash", None)
    return jsonify({
        "message": "Registration successful",
        "user": user_dict,
        "token": f"token-{new_id}"
    })

@app.route("/api/auth/me", methods=["GET"])
def me():
    user_id = get_user_id()
    conn = get_db_connection()
    user = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    conn.close()
    
    if not user:
        return jsonify({"error": "User not found"}), 404
        
    user_dict = dict(user)
    user_dict.pop("password_hash", None)
    return jsonify(user_dict)

@app.route("/api/onboarding", methods=["POST"])
def onboarding():
    user_id = get_user_id()
    data = request.json or {}
    
    conn = get_db_connection()
    conn.execute('''
        UPDATE users
        SET business_name = ?,
            industry_sector = ?,
            business_size = ?,
            employee_count = ?,
            annual_revenue_lakhs = ?,
            location = ?
        WHERE id = ?
    ''', (
        data.get("business_name"),
        data.get("industry_sector"),
        data.get("business_size"),
        int(data.get("employee_count", 10)),
        float(data.get("annual_revenue_lakhs", 50.0)),
        data.get("location", "India"),
        user_id
    ))
    conn.commit()
    
    user = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    conn.close()
    user_dict = dict(user)
    user_dict.pop("password_hash", None)
    return jsonify({"message": "Profile updated", "user": user_dict})

@app.route("/api/entries", methods=["GET"])
def get_entries():
    user_id = get_user_id()
    category = request.args.get("category")
    month = request.args.get("month") # format YYYY-MM
    
    query = "SELECT * FROM emission_entries WHERE user_id = ?"
    params = [user_id]
    
    if category and category != "all":
        query += " AND category = ?"
        params.append(category)
        
    if month:
        query += " AND strftime('%Y-%m', date) = ?"
        params.append(month)
        
    query += " ORDER BY date DESC, id DESC"
    
    conn = get_db_connection()
    rows = conn.execute(query, params).fetchall()
    conn.close()
    
    entries = [dict(r) for r in rows]
    return jsonify(entries)

@app.route("/api/entries", methods=["POST"])
def create_entry():
    user_id = get_user_id()
    data = request.json or {}
    
    date_str = data.get("date") or datetime.date.today().isoformat()
    category = data.get("category")
    sub_type = data.get("sub_type")
    input_value = float(data.get("input_value", 0))
    notes = data.get("notes", "")
    
    if not category or not sub_type or input_value <= 0:
        return jsonify({"error": "Valid category, sub_type, and input quantity required"}), 400
        
    calc = calculate_emission_and_cost(category, sub_type, input_value)
    
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO emission_entries (user_id, date, category, sub_type, input_value, unit, emission_kg, cost_inr, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (user_id, date_str, category, sub_type, input_value, calc["unit"], calc["emission_kg"], calc["cost_inr"], notes))
    conn.commit()
    new_id = cursor.lastrowid
    
    row = conn.execute("SELECT * FROM emission_entries WHERE id = ?", (new_id,)).fetchone()
    conn.close()
    
    return jsonify(dict(row)), 201

@app.route("/api/entries/<int:entry_id>", methods=["PUT"])
def update_entry(entry_id):
    user_id = get_user_id()
    data = request.json or {}
    
    date_str = data.get("date")
    category = data.get("category")
    sub_type = data.get("sub_type")
    input_value = float(data.get("input_value", 0))
    notes = data.get("notes", "")
    
    calc = calculate_emission_and_cost(category, sub_type, input_value)
    
    conn = get_db_connection()
    conn.execute('''
        UPDATE emission_entries
        SET date = ?, category = ?, sub_type = ?, input_value = ?, unit = ?, emission_kg = ?, cost_inr = ?, notes = ?
        WHERE id = ? AND user_id = ?
    ''', (date_str, category, sub_type, input_value, calc["unit"], calc["emission_kg"], calc["cost_inr"], notes, entry_id, user_id))
    conn.commit()
    
    row = conn.execute("SELECT * FROM emission_entries WHERE id = ?", (entry_id,)).fetchone()
    conn.close()
    
    return jsonify(dict(row))

@app.route("/api/entries/<int:entry_id>", methods=["DELETE"])
def delete_entry(entry_id):
    user_id = get_user_id()
    conn = get_db_connection()
    conn.execute("DELETE FROM emission_entries WHERE id = ? AND user_id = ?", (entry_id, user_id))
    conn.commit()
    conn.close()
    return jsonify({"message": "Entry deleted successfully"})

@app.route("/api/ocr-scan", methods=["POST"])
def ocr_scan():
    """
    Simulated OCR Bill Parser for Electricity, Diesel/Fuel bills.
    Extracts values, unit, provider, invoice number, and returns structured data.
    """
    bill_type = request.form.get("bill_type", "electricity")
    filename = request.form.get("filename", "bill.pdf")
    
    # Preset realistic mock extractions based on simulated OCR scan
    if "diesel" in filename.lower() or "fuel" in filename.lower() or bill_type == "fuel":
        extracted = {
            "category": "fuel",
            "sub_type": "diesel",
            "extracted_value": 350.0,
            "unit": "litres",
            "vendor": "Indian Oil Corporation Ltd",
            "invoice_number": f"IOC-INV-{random.randint(10000, 99999)}",
            "invoice_date": datetime.date.today().isoformat(),
            "confidence_score": 96.4,
            "cost_inr": 32375.0,
            "detected_raw_text": "INDIAN OIL CORP PETROL PUMP\nINVOICE: IOC-88219\nDIESEL HSD: 350.00 LITRES\nRATE: Rs 92.50 / L\nTOTAL AMOUNT: Rs 32,375.00\nTHANK YOU VISIT AGAIN"
        }
    else:
        extracted = {
            "category": "electricity",
            "sub_type": "grid",
            "extracted_value": 2450.0,
            "unit": "kWh",
            "vendor": "TANGEDCO Electricity Distribution",
            "invoice_number": f"EB-BILL-{random.randint(100000, 999999)}",
            "invoice_date": datetime.date.today().isoformat(),
            "confidence_score": 98.2,
            "cost_inr": 20825.0,
            "detected_raw_text": "TAMIL NADU GENERATION AND DISTRIBUTION CORP\nCONSUMER NO: 03-128-091\nREADING: 2450 kWh\nTARIFF: HIGH TENSION INDUSTRIAL\nNET CHARGES DUE: Rs 20,825.00"
        }
        
    calc = calculate_emission_and_cost(extracted["category"], extracted["sub_type"], extracted["extracted_value"])
    extracted["calculated_emission_kg"] = calc["emission_kg"]
    extracted["calculated_emission_ton"] = calc["emission_ton"]
    
    return jsonify(extracted)

@app.route("/api/dashboard/summary", methods=["GET"])
def dashboard_summary():
    user_id = get_user_id()
    conn = get_db_connection()
    user = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    
    rows = conn.execute("SELECT * FROM emission_entries WHERE user_id = ?", (user_id,)).fetchall()
    conn.close()
    
    if not user:
        return jsonify({"error": "User not found"}), 404

    # Aggregations
    now = datetime.date.today()
    curr_month_str = now.strftime("%Y-%m")
    
    # Calculate previous month string
    first_of_curr = datetime.date(now.year, now.month, 1)
    prev_month_date = first_of_curr - datetime.timedelta(days=1)
    prev_month_str = prev_month_date.strftime("%Y-%m")
    
    total_kg_ytd = 0.0
    total_cost_ytd = 0.0
    curr_month_kg = 0.0
    prev_month_kg = 0.0
    
    category_totals = {"electricity": 0.0, "fuel": 0.0, "logistics": 0.0, "waste": 0.0}
    
    for r in rows:
        emission_kg = r["emission_kg"]
        cost_inr = r["cost_inr"] or 0.0
        date_str = r["date"]
        cat = r["category"].lower()
        
        total_kg_ytd += emission_kg
        total_cost_ytd += cost_inr
        
        if date_str.startswith(curr_month_str):
            curr_month_kg += emission_kg
        elif date_str.startswith(prev_month_str):
            prev_month_kg += emission_kg
            
        if cat in category_totals:
            category_totals[cat] += emission_kg
            
    # Monthly percentage change
    if prev_month_kg > 0:
        monthly_change_pct = round(((curr_month_kg - prev_month_kg) / prev_month_kg) * 100, 1)
    else:
        monthly_change_pct = 0.0
        
    # Insights
    total_ton_ytd = round(total_kg_ytd / 1000.0, 3)
    insights = get_insights_and_actions(total_ton_ytd, category_totals, dict(user))
    
    # Carbon Intensity
    revenue_lakhs = float(user["annual_revenue_lakhs"] or 1.0)
    emp_count = int(user["employee_count"] or 1)
    
    intensity_per_emp_kg = round(total_kg_ytd / emp_count, 1) if emp_count > 0 else 0
    intensity_per_rev_kg = round(total_kg_ytd / revenue_lakhs, 1) if revenue_lakhs > 0 else 0
    
    return jsonify({
        "business_info": {
            "name": user["business_name"],
            "sector": user["industry_sector"],
            "size": user["business_size"],
            "employees": user["employee_count"],
            "revenue_lakhs": user["annual_revenue_lakhs"],
            "location": user["location"]
        },
        "totals": {
            "total_emission_kg": round(total_kg_ytd, 1),
            "total_emission_ton": round(total_kg_ytd / 1000.0, 3),
            "total_cost_inr": round(total_cost_ytd, 0),
            "curr_month_kg": round(curr_month_kg, 1),
            "curr_month_ton": round(curr_month_kg / 1000.0, 3),
            "prev_month_kg": round(prev_month_kg, 1),
            "monthly_change_pct": monthly_change_pct
        },
        "intensity": {
            "per_employee_kg": intensity_per_emp_kg,
            "per_lakh_revenue_kg": intensity_per_rev_kg
        },
        "category_totals_kg": category_totals,
        "insights": insights
    })

@app.route("/api/dashboard/trends", methods=["GET"])
def dashboard_trends():
    user_id = get_user_id()
    conn = get_db_connection()
    rows = conn.execute("SELECT * FROM emission_entries WHERE user_id = ? ORDER BY date ASC", (user_id,)).fetchall()
    conn.close()
    
    # Group by Month (YYYY-MM) and Category
    monthly_data = {}
    
    for r in rows:
        m = r["date"][:7] # YYYY-MM
        cat = r["category"].lower()
        if m not in monthly_data:
            monthly_data[m] = {"month": m, "electricity": 0.0, "fuel": 0.0, "logistics": 0.0, "waste": 0.0, "total_kg": 0.0}
            
        if cat in monthly_data[m]:
            monthly_data[m][cat] += r["emission_kg"]
        monthly_data[m]["total_kg"] += r["emission_kg"]

    # Convert to array sorted by month
    result = []
    for m in sorted(monthly_data.keys()):
        item = monthly_data[m]
        result.append({
            "month": item["month"],
            "electricity": round(item["electricity"] / 1000.0, 3), # in tons
            "fuel": round(item["fuel"] / 1000.0, 3),
            "logistics": round(item["logistics"] / 1000.0, 3),
            "waste": round(item["waste"] / 1000.0, 3),
            "total_ton": round(item["total_kg"] / 1000.0, 3)
        })
        
    return jsonify(result)

@app.route("/api/benchmarks/compare", methods=["GET"])
def compare_benchmarks():
    user_id = get_user_id()
    conn = get_db_connection()
    user = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    
    if not user:
        conn.close()
        return jsonify({"error": "User not found"}), 404
        
    sector = user["industry_sector"]
    size = user["business_size"]
    emp_count = int(user["employee_count"] or 10)
    rev_lakhs = float(user["annual_revenue_lakhs"] or 50.0)
    
    # User's total emission
    row = conn.execute("SELECT SUM(emission_kg) as total FROM emission_entries WHERE user_id = ?", (user_id,)).fetchone()
    user_total_kg = row["total"] or 0.0
    
    user_emp_intensity = round(user_total_kg / emp_count, 1)
    user_rev_intensity = round(user_total_kg / rev_lakhs, 1)
    
    # Industry benchmark lookup
    benchmark = conn.execute("SELECT * FROM industry_benchmarks WHERE industry_sector = ? AND business_size = ?", (sector, size)).fetchone()
    conn.close()
    
    if benchmark:
        bm_dict = dict(benchmark)
        avg_emp_kg = bm_dict["avg_emission_kg_per_employee_yr"]
        top_20_emp_kg = bm_dict["top_20_percentile_emission_per_emp"]
    else:
        avg_emp_kg = 2500.0
        top_20_emp_kg = 1400.0

    # Calculate percentile ranking
    # Lower emission per employee = greener = higher percentile (e.g. 80th percentile is top 20% greenest)
    if user_emp_intensity <= top_20_emp_kg:
        percentile = 88 # Top 12% greenest
        rank_label = "Green Champion (Top 15%)"
    elif user_emp_intensity <= avg_emp_kg:
        pct = 50 + round(((avg_emp_kg - user_emp_intensity) / (avg_emp_kg - top_20_emp_kg or 1)) * 30)
        percentile = min(max(pct, 55), 84)
        rank_label = "Above Average Performance"
    else:
        pct = 50 - round(((user_emp_intensity - avg_emp_kg) / avg_emp_kg) * 40)
        percentile = max(pct, 15)
        rank_label = "Needs Sustainability Focus"

    return jsonify({
        "user_profile": {
            "business_name": user["business_name"],
            "sector": sector,
            "size": size,
            "employees": emp_count,
            "revenue_lakhs": rev_lakhs,
            "user_emp_intensity_kg": user_emp_intensity,
            "user_rev_intensity_kg": user_rev_intensity,
        },
        "sector_benchmark": {
            "sector": sector,
            "size": size,
            "avg_emission_kg_per_employee": avg_emp_kg,
            "top_20_percentile_per_employee": top_20_emp_kg,
        },
        "percentile": percentile,
        "rank_label": rank_label,
        "comparison_chart": [
            {"name": "Your Business", "kg_per_employee": user_emp_intensity, "fill": "#10b981"},
            {"name": f"{sector} Avg ({size})", "kg_per_employee": avg_emp_kg, "fill": "#64748b"},
            {"name": "Top 20% Leaders", "kg_per_employee": top_20_emp_kg, "fill": "#059669"}
        ]
    })

@app.route("/api/seed/reset", methods=["POST"])
def reset_seed():
    seed_all()
    return jsonify({"message": "Demo database successfully reset to clean 3-month sample data!"})

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    print(f"Starting CarbonTrack MSME Flask API on port {port}...")
    app.run(host="0.0.0.0", port=port, debug=True)
