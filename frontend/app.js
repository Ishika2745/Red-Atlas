// Initialize geographic view focus point
const map = L.map('map-viewport').setView([19.125, 73.010], 13);

// Inject customized dark map skin parameters (using CartoDB open-source tile sets)
L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

// Async function pulling telemetry statistics from our FastAPI core service layer
async function bootSystemConsole() {
    try {
        const query_stream = await fetch('http://127.0.0.1:8000/api/regions');
        const regional_nodes = await query_stream.json();
        
        regional_nodes.forEach(node => {
            // Render location markers directly to the canvas matching coordinate data points
            const tactical_marker = L.circleMarker([node.lat, node.lng], {
                radius: 10,
                fillColor: '#DC2626',
                color: '#FEF08A',
                weight: 1.5,
                fillOpacity: 0.85
            }).addTo(map);

            // Bind clear hover label metadata flags
            tactical_marker.bindTooltip(`<b>${node.name}</b><br><span class="text-xs text-gray-400">${node.type}</span>`);

            // Attach operational click handler events
            tactical_marker.on('click', () => {
                updateTelemetryMetricsPanel(node);
                map.panTo([node.lat, node.lng]);
            });
        });
    } catch (critical_fault) {
        console.error("System connection execution interrupted:", critical_fault);
    }
}

function updateTelemetryMetricsPanel(node) {
    const target_panel = document.getElementById('telemetry-panel');
    
    // Generate programmatic bars showing blood type allocations cleanly
    let stock_rows_html = '';
    for (const [blood_group, allocation_pct] of Object.entries(node.recommended_allocation)) {
        const standard_clean_label = blood_group.replace(/_/g, ' ');
        stock_rows_html += `
            <div class="space-y-1">
                <div class="flex justify-between text-xs font-mono">
                    <span class="text-gray-300 uppercase">${standard_clean_label}</span>
                    <span class="text-red-400 font-bold">${allocation_pct}%</span>
                </div>
                <div class="w-full bg-gray-800 h-2 rounded-full overflow-hidden">
                    <div class="bg-gradient-to-r from-red-700 to-red-500 h-full rounded-full" style="width: ${allocation_pct}%"></div>
                </div>
            </div>
        `;
    }

    target_panel.innerHTML = `
        <div class="p-4 rounded-xl bg-[#1B1B22] border border-red-900/30 space-y-4">
            <div>
                <h3 class="text-lg font-bold text-white tracking-tight">${node.name}</h3>
                <span class="inline-block text-[10px] font-mono mt-1 px-2 py-0.5 rounded bg-gray-800 text-gray-300 border border-gray-700">${node.type} Unit</span>
            </div>
            
            <div class="grid grid-cols-2 gap-2 text-xs font-mono bg-black/30 p-3 rounded-lg border border-gray-800/40">
                <div><span class="text-gray-500">BED CAPACITY:</span> <span class="text-gray-200">${node.beds}</span></div>
                <div><span class="text-gray-500">HIGHWAY DIST:</span> <span class="text-gray-200">${node.highway_dist_km} KM</span></div>
            </div>

            <div class="space-y-3 mt-4">
                <h4 class="text-xs font-mono font-semibold tracking-wider text-gray-400 uppercase">Algorithmic Target Stock Matrix:</h4>
                ${stock_rows_html}
            </div>
        </div>
    `;
}

// Kick off API calls on load
bootSystemConsole();