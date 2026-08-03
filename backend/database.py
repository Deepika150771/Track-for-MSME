import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "carbontrack.db")

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Users table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            business_name TEXT NOT NULL,
            industry_sector TEXT NOT NULL,
            business_size TEXT NOT NULL,
            employee_count INTEGER DEFAULT 10,
            annual_revenue_lakhs REAL DEFAULT 50.0,
            location TEXT DEFAULT 'India',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Emission Entries table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS emission_entries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            date TEXT NOT NULL,
            category TEXT NOT NULL,
            sub_type TEXT NOT NULL,
            input_value REAL NOT NULL,
            unit TEXT NOT NULL,
            emission_kg REAL NOT NULL,
            cost_inr REAL DEFAULT 0.0,
            notes TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
        )
    ''')
    
    # Industry Benchmarks table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS industry_benchmarks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            industry_sector TEXT NOT NULL,
            business_size TEXT NOT NULL,
            avg_emission_kg_per_employee_yr REAL NOT NULL,
            avg_emission_kg_per_lakh_revenue_yr REAL NOT NULL,
            top_20_percentile_emission_per_emp REAL NOT NULL,
            sample_count INTEGER DEFAULT 150
        )
    ''')
    
    conn.commit()
    conn.close()

if __name__ == "__main__":
    init_db()
    print("Database initialized successfully.")
