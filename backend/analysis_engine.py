import numpy as np

def calculate_optimized_allocation(hospital_type, baseline_bed_count, highway_proximity_km):
    """
    Algorithmic optimization matrix balancing demographic baselines with trauma risks.
    """
    # 1. Base distribution configuration
    base_allocation = {
        "O_Positive": 35.0,
        "A_Positive": 25.0,
        "B_Positive": 20.0,
        "AB_Positive": 10.0,
        "Universal_Negative_O": 10.0
    }
    
    # 2. Extract risk adjustments (Trauma Bias)
    # Proximity to a highway blackspot heavily tilts demand toward Universal O-Negative
    if highway_proximity_km < 3.0:
        trauma_surge = 15.0 if highway_proximity_km < 1.0 else 8.0
        base_allocation["Universal_Negative_O"] += trauma_surge
        base_allocation["O_Positive"] += (trauma_surge * 0.4)
        
        # Deduct proportionally from non-emergency rare types to normalize to 100%
        drain_factor = (trauma_surge * 1.4) / 3
        base_allocation["A_Positive"] -= drain_factor
        base_allocation["B_Positive"] -= drain_factor
        base_allocation["AB_Positive"] -= drain_factor

    # 3. Handle specific clinical specialties (e.g., Cancer units consuming platelets/plasma)
    if hospital_type.lower() == "oncology" or hospital_type.lower() == "multispecialty":
        base_allocation["AB_Positive"] += 5.0
        base_allocation["A_Positive"] -= 5.0

    # Ensure no values dip below zero due to aggressive adjustments
    for k in base_allocation:
        base_allocation[k] = round(max(2.0, base_allocation[k]), 1)
        
    return base_allocation