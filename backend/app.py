from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from analysis_engine import calculate_optimized_allocation

app = FastAPI(title="RedAtlas Predictive Backbone")

# Allow seamless local calls from frontend to backend layers
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mocked Region Spatial Coordinates (Hospitals & Danger Nodes mapped via PostGIS style rules)
MOCK_GEOSPATIAL_NODES = [
    {"id": 1, "name": "Apex Trauma Center", "lat": 19.125, "lng": 73.010, "type": "Trauma Care", "beds": 350, "highway_dist_km": 0.8},
    {"id": 2, "name": "Metro Oncology Institute", "lat": 19.140, "lng": 73.030, "type": "Oncology", "beds": 180, "highway_dist_km": 5.2},
    {"id": 3, "name": "Suburban General Hospital", "lat": 19.110, "lng": 72.990, "type": "General", "beds": 120, "highway_dist_km": 2.1}
]

@app.get("/api/regions")
def get_analytical_regions():
    response_payload = []
    for node in MOCK_GEOSPATIAL_NODES:
        # Programmatically inject custom blood requirements for each node
        optimized_stock = calculate_optimized_allocation(
            node["type"], node["beds"], node["highway_dist_km"]
        )
        response_payload.append({
            **node,
            "recommended_allocation": optimized_stock
        })
    return response_payload