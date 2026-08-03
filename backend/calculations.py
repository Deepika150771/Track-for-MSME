"""
Emission Factors & Calculation Logic for CarbonTrack MSME.
Factors aligned with CEA India Grid Baseline (v19/v20 avg ~0.82 kg CO2/kWh),
IPCC GHG Protocol emission factors for transport/fuel, and standard waste factors.
"""

EMISSION_FACTORS = {
    "electricity": {
        "grid": {"factor": 0.82, "unit": "kg CO2e/kWh", "label": "State Grid Electricity", "cost_per_unit": 8.50},
        "solar": {"factor": 0.05, "unit": "kg CO2e/kWh", "label": "Rooftop Solar PV", "cost_per_unit": 2.10},
        "diesel_generator": {"factor": 0.80, "unit": "kg CO2e/kWh", "label": "Diesel Generator Backup", "cost_per_unit": 18.00}
    },
    "fuel": {
        "diesel": {"factor": 2.68, "unit": "kg CO2e/litre", "label": "Diesel (Boiler/Generators)", "cost_per_unit": 92.50},
        "petrol": {"factor": 2.31, "unit": "kg CO2e/litre", "label": "Petrol", "cost_per_unit": 101.20},
        "lpg": {"factor": 2.98, "unit": "kg CO2e/kg", "label": "LPG (Commercial Cylinder)", "cost_per_unit": 78.00},
        "cng": {"factor": 2.75, "unit": "kg CO2e/kg", "label": "CNG", "cost_per_unit": 84.00},
        "furnace_oil": {"factor": 3.15, "unit": "kg CO2e/litre", "label": "Furnace Oil (Industrial Industrial Boiler)", "cost_per_unit": 65.00}
    },
    "logistics": {
        "scv_diesel": {"factor": 0.25, "unit": "kg CO2e/km", "label": "Small Cargo Van (Diesel)", "cost_per_unit": 9.00},
        "med_truck_diesel": {"factor": 0.55, "unit": "kg CO2e/km", "label": "Medium Duty Truck (Diesel)", "cost_per_unit": 18.50},
        "heavy_truck_diesel": {"factor": 0.92, "unit": "kg CO2e/km", "label": "Heavy Duty Multi-Axle Truck", "cost_per_unit": 32.00},
        "three_wheeler": {"factor": 0.15, "unit": "kg CO2e/km", "label": "3-Wheeler Auto Cargo (CNG/Diesel)", "cost_per_unit": 5.50},
        "ev_van": {"factor": 0.08, "unit": "kg CO2e/km", "label": "Electric Delivery Van (Grid Charged)", "cost_per_unit": 2.80}
    },
    "waste": {
        "organic_landfill": {"factor": 1.50, "unit": "kg CO2e/kg", "label": "Organic/Food Waste (Landfill)", "cost_per_unit": 1.20},
        "plastic_landfill": {"factor": 1.80, "unit": "kg CO2e/kg", "label": "Mixed Plastic Waste (Unrecycled)", "cost_per_unit": 3.50},
        "plastic_recycled": {"factor": 0.10, "unit": "kg CO2e/kg", "label": "Plastic Waste (Sent to Recycler)", "cost_per_unit": -4.00}, # negative = revenue from sale
        "metal_scrap": {"factor": 0.05, "unit": "kg CO2e/kg", "label": "Metal Scrap (Recycled)", "cost_per_unit": -25.00},
        "hazardous_chemical": {"factor": 2.20, "unit": "kg CO2e/kg", "label": "Hazardous/Chemical Waste", "cost_per_unit": 12.00},
        "paper_cardboard": {"factor": 0.25, "unit": "kg CO2e/kg", "label": "Paper & Packaging Cardboard", "cost_per_unit": -6.00}
    }
}

def calculate_emission_and_cost(category: str, sub_type: str, input_value: float):
    """
    Calculates CO2e emissions (in kg CO2e) and estimated cost (in INR)
    for a given category, sub_type, and input numerical quantity.
    """
    category = category.lower().strip()
    sub_type = sub_type.lower().strip()
    
    if category not in EMISSION_FACTORS:
        raise ValueError(f"Unknown category: {category}")
    
    cat_factors = EMISSION_FACTORS[category]
    
    if sub_type not in cat_factors:
        # Fallback to first item if subtype not found
        sub_type = list(cat_factors.keys())[0]
        
    info = cat_factors[sub_type]
    factor = info["factor"]
    cost_per_unit = info["cost_per_unit"]
    
    emission_kg = round(float(input_value) * factor, 2)
    estimated_cost = round(float(input_value) * cost_per_unit, 2)
    
    return {
        "emission_kg": emission_kg,
        "emission_ton": round(emission_kg / 1000.0, 4),
        "cost_inr": estimated_cost,
        "factor_used": factor,
        "unit": info["unit"],
        "label": info["label"]
    }

def get_insights_and_actions(total_emission_ton, category_totals, business_info):
    """
    Generates tailored cost-saving and carbon reduction insights for MSMEs.
    """
    insights = []
    
    if not category_totals or total_emission_ton == 0:
        return insights
    
    # Identify top category
    sorted_cats = sorted(category_totals.items(), key=lambda x: x[1], reverse=True)
    top_cat, top_val = sorted_cats[0]
    top_pct = round((top_val / (sum(category_totals.values()) or 1)) * 100, 1)
    
    # High-impact highlight
    high_impact = {
        "category": top_cat,
        "percentage": top_pct,
        "emission_ton": round(top_val / 1000.0, 2),
        "message": f"{top_cat.title()} is your highest emission driver, accounting for {top_pct}% of your total carbon footprint."
    }
    
    # Cost savings opportunities based on categories
    elec_val = category_totals.get("electricity", 0)
    fuel_val = category_totals.get("fuel", 0)
    logistics_val = category_totals.get("logistics", 0)
    waste_val = category_totals.get("waste", 0)
    
    if elec_val > 0:
        # Solar PV recommendation
        monthly_kwh_est = elec_val / 0.82
        potential_solar_kwh = monthly_kwh_est * 0.40 # 40% offset
        monthly_cost_saved = round(potential_solar_kwh * (8.50 - 2.10))
        co2_reduced_ton = round((potential_solar_kwh * (0.82 - 0.05)) / 1000.0, 2)
        
        insights.append({
            "id": "solar_pv",
            "title": "Install Rooftop Solar PV (PM Surya Ghar / State MSME Subsidy)",
            "impact": "High Savings",
            "category": "Electricity",
            "potential_cost_saving_monthly": monthly_cost_saved,
            "potential_co2_reduction_monthly_ton": co2_reduced_ton,
            "description": f"Transitioning 40% of your grid electricity to rooftop solar can save ~₹{monthly_cost_saved:,}/mo and eliminate {co2_reduced_ton} tCO2e/mo. Eligible for up to 40% MSME capital subsidy.",
            "payback_months": 28
        })
        
        # Energy Efficiency LED & Variable Frequency Drives
        insights.append({
            "id": "energy_efficiency",
            "title": "VFD Motor Controllers & Smart Energy Meters",
            "impact": "Quick Win",
            "category": "Electricity",
            "potential_cost_saving_monthly": round(elec_val * 0.12 * 8.50 / 0.82),
            "potential_co2_reduction_monthly_ton": round(elec_val * 0.12 / 1000.0, 2),
            "description": "Installing Variable Frequency Drives (VFDs) on motors and upgrading to LED shop floor lighting reduces idle power loss by ~12%.",
            "payback_months": 8
        })

    if fuel_val > 0:
        insights.append({
            "id": "boiler_waste_heat",
            "title": "Boiler Insulation & Waste Heat Recovery",
            "impact": "Medium Impact",
            "category": "Fuel",
            "potential_cost_saving_monthly": round((fuel_val * 0.15 / 2.68) * 92.50),
            "potential_co2_reduction_monthly_ton": round(fuel_val * 0.15 / 1000.0, 2),
            "description": "Insulating steam pipes and recovering flue gas waste heat cuts diesel/furnace oil consumption by 15%.",
            "payback_months": 14
        })

    if logistics_val > 0:
        insights.append({
            "id": "ev_fleet",
            "title": "Route Optimization & EV Cargo 3-Wheeler Transition",
            "impact": "High Impact",
            "category": "Logistics",
            "potential_cost_saving_monthly": round((logistics_val * 0.35 / 0.25) * (9.00 - 2.80)),
            "potential_co2_reduction_monthly_ton": round(logistics_val * 0.35 * (0.25 - 0.08) / 1000.0, 2),
            "description": "Replacing last-mile diesel delivery vans with Electric 3-Wheelers reduces transport operational costs by ~68% per km.",
            "payback_months": 18
        })

    if waste_val > 0:
        insights.append({
            "id": "waste_segregation",
            "title": "Scrap Metal & Plastic Segregation for Recycler Monetization",
            "impact": "Revenue Generating",
            "category": "Waste",
            "potential_cost_saving_monthly": round((waste_val / 1.5) * 5.0),
            "potential_co2_reduction_monthly_ton": round((waste_val * 0.8) / 1000.0, 2),
            "description": "Segregating plastic and scrap metal at source allows direct sale to authorized recyclers instead of paying municipal landfill tipping fees.",
            "payback_months": 1
        })
        
    return {
        "high_impact": high_impact,
        "recommendations": insights
    }
