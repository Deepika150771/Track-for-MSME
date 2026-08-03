from database import get_db_connection, init_db
from calculations import calculate_emission_and_cost
from werkzeug.security import generate_password_hash
import datetime

def seed_benchmarks(conn):
    cursor = conn.cursor()
    cursor.execute("DELETE FROM industry_benchmarks")
    
    benchmarks = [
        # sector, size, avg_emp_yr_kg, avg_rev_lakh_yr_kg, top_20_pct_emp
        ("Textile", "Micro", 1850.0, 420.0, 1100.0),
        ("Textile", "Small", 2400.0, 510.0, 1450.0),
        ("Textile", "Medium", 3100.0, 630.0, 1800.0),
        
        ("Food Processing", "Micro", 2100.0, 480.0, 1300.0),
        ("Food Processing", "Small", 2850.0, 590.0, 1720.0),
        ("Food Processing", "Medium", 3600.0, 710.0, 2100.0),
        
        ("Automotive Components", "Micro", 2600.0, 530.0, 1600.0),
        ("Automotive Components", "Small", 3400.0, 680.0, 2050.0),
        ("Automotive Components", "Medium", 4200.0, 820.0, 2550.0),
        
        ("Logistics & Transport", "Micro", 4500.0, 920.0, 2800.0),
        ("Logistics & Transport", "Small", 6200.0, 1250.0, 3900.0),
        ("Logistics & Transport", "Medium", 8400.0, 1680.0, 5200.0),
        
        ("General Manufacturing", "Micro", 2200.0, 450.0, 1350.0),
        ("General Manufacturing", "Small", 2900.0, 580.0, 1750.0),
        ("General Manufacturing", "Medium", 3750.0, 740.0, 2300.0),

        ("Electronics & IT Hardware", "Micro", 1200.0, 290.0, 750.0),
        ("Electronics & IT Hardware", "Small", 1650.0, 360.0, 980.0),
        ("Electronics & IT Hardware", "Medium", 2200.0, 470.0, 1350.0),

        ("Chemicals & Polymers", "Micro", 3100.0, 640.0, 1900.0),
        ("Chemicals & Polymers", "Small", 4300.0, 890.0, 2600.0),
        ("Chemicals & Polymers", "Medium", 5800.0, 1180.0, 3500.0),
    ]
    
    for sector, size, avg_emp, avg_rev, top20 in benchmarks:
        cursor.execute('''
            INSERT INTO industry_benchmarks (industry_sector, business_size, avg_emission_kg_per_employee_yr, avg_emission_kg_per_lakh_revenue_yr, top_20_percentile_emission_per_emp)
            VALUES (?, ?, ?, ?, ?)
        ''', (sector, size, avg_emp, avg_rev, top20))

def seed_demo_user_and_entries(conn):
    cursor = conn.cursor()
    
    # Check if demo user exists
    cursor.execute("SELECT id FROM users WHERE email = ?", ("demo@greencraft.in",))
    row = cursor.fetchone()
    
    if row:
        user_id = row["id"]
        cursor.execute("DELETE FROM emission_entries WHERE user_id = ?", (user_id,))
    else:
        pwd_hash = generate_password_hash("demo")
        cursor.execute('''
            INSERT INTO users (email, password_hash, business_name, industry_sector, business_size, employee_count, annual_revenue_lakhs, location)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', ("demo@greencraft.in", pwd_hash, "GreenCraft Textiles Pvt Ltd", "Textile", "Small", 35, 180.0, "Tirupur, Tamil Nadu"))
        user_id = cursor.lastrowid

    # 3 Months of Sample Data (May 2026, June 2026, July 2026)
    sample_entries = [
        # --- MAY 2026 ---
        ("2026-05-02", "electricity", "grid", 3800.0, "Monthly Power Grid Bill - Weaving Unit"),
        ("2026-05-05", "fuel", "diesel", 450.0, "Dyeing Boiler Diesel Generator"),
        ("2026-05-12", "logistics", "scv_diesel", 850.0, "Yarn transport from Coimbatore spinning mill"),
        ("2026-05-18", "logistics", "med_truck_diesel", 620.0, "Garment delivery to Chennai port hub"),
        ("2026-05-25", "waste", "plastic_landfill", 320.0, "Polybag packaging waste"),
        ("2026-05-28", "waste", "metal_scrap", 150.0, "Loom machine scrap metal parts"),
        ("2026-05-30", "electricity", "solar", 1200.0, "Rooftop Solar PV Generation (Offset)"),

        # --- JUNE 2026 ---
        ("2026-06-03", "electricity", "grid", 4100.0, "Grid Electricity - High Demand Batch"),
        ("2026-06-07", "fuel", "diesel", 520.0, "Boiler fuel during power cuts"),
        ("2026-06-11", "fuel", "petrol", 110.0, "Field staff 2-wheeler inspection fuel"),
        ("2026-06-16", "logistics", "scv_diesel", 940.0, "Local fabric transport to embroidery workshop"),
        ("2026-06-22", "logistics", "heavy_truck_diesel", 480.0, "Interstate export cargo shipment"),
        ("2026-06-26", "waste", "plastic_recycled", 280.0, "Sorted polythene rolls sold to recycler"),
        ("2026-06-29", "waste", "paper_cardboard", 410.0, "Corrugated packaging boxes scrap"),

        # --- JULY 2026 ---
        ("2026-07-02", "electricity", "grid", 3450.0, "Grid Electricity (Efficiency Improvements)"),
        ("2026-07-05", "electricity", "solar", 1650.0, "Solar PV Generation Expansion"),
        ("2026-07-09", "fuel", "diesel", 380.0, "Boiler operation (Low sulphur diesel)"),
        ("2026-07-14", "logistics", "ev_van", 680.0, "New EV Van local garment deliveries"),
        ("2026-07-19", "logistics", "scv_diesel", 520.0, "Raw cotton yarn pick up"),
        ("2026-07-24", "waste", "organic_landfill", 180.0, "Canteen organic waste"),
        ("2026-07-28", "waste", "hazardous_chemical", 95.0, "Dyeing effluent sludge residue"),
        ("2026-07-31", "fuel", "lpg", 140.0, "Factory canteen cooking cylinder"),
    ]
    
    for date_str, cat, sub_type, val, notes in sample_entries:
        res = calculate_emission_and_cost(cat, sub_type, val)
        cursor.execute('''
            INSERT INTO emission_entries (user_id, date, category, sub_type, input_value, unit, emission_kg, cost_inr, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (user_id, date_str, cat, sub_type, val, res["unit"], res["emission_kg"], res["cost_inr"], notes))
        
    print(f"Seeded demo user ID {user_id} with {len(sample_entries)} entries.")

def seed_all():
    init_db()
    conn = get_db_connection()
    seed_benchmarks(conn)
    seed_demo_user_and_entries(conn)
    conn.commit()
    conn.close()
    print("All demo data seeded successfully!")

if __name__ == "__main__":
    seed_all()
