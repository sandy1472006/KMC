// Sector Priority Map Component
// Kopargaon Municipal Council (~19.885°N, 74.477°E)

import { SECTORS, getSectorById } from "../data/sectors.js";
import { calculateSectorScore } from "../algorithms/priorityScoring.js";

export function renderSectorMap(appState) {
  const isMonsoon = appState.isMonsoonMode;

  return `
    <div class="space-y-6 py-4">
      
      <!-- Map Header & Controls -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Kopargaon Sector Priority Map</h1>
          <p class="text-xs sm:text-sm text-slate-400 mt-1">
            Hybrid GIS view with multi-factor ward vulnerability polygons and live geotagged complaint pins.
          </p>
        </div>

        <!-- Legend / Color Tiers -->
        <div class="flex flex-wrap items-center gap-2 text-xs">
          <span class="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30 font-semibold flex items-center space-x-1">
            <span class="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
            <span>Critical (≥8.0)</span>
          </span>
          <span class="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30 font-semibold flex items-center space-x-1">
            <span class="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
            <span>High (6.0–7.9)</span>
          </span>
          <span class="px-2.5 py-1 rounded-lg bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 font-semibold flex items-center space-x-1">
            <span class="w-2.5 h-2.5 rounded-full bg-yellow-500"></span>
            <span>Medium (4.0–5.9)</span>
          </span>
          <span class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-semibold flex items-center space-x-1">
            <span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <span>Low (&lt;4.0)</span>
          </span>
        </div>
      </div>

      <!-- Main Map Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <!-- Interactive Map Container (2 Cols) -->
        <div class="lg:col-span-2 space-y-3">
          <div class="relative bg-slate-950 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl h-[580px] z-10" id="map-wrapper">
            <div id="leaflet-map-container" class="w-full h-full"></div>

            <!-- Floating Map Layer Controls -->
            <div class="absolute top-4 right-4 z-20 bg-slate-900/90 backdrop-blur-md border border-slate-700 rounded-xl p-1.5 shadow-xl flex items-center space-x-1 text-xs">
              <button id="map-layer-sat" class="px-2.5 py-1 rounded-lg font-medium transition-all bg-sky-600 text-white shadow">
                🛰️ Satellite
              </button>
              <button id="map-layer-street" class="px-2.5 py-1 rounded-lg font-medium text-slate-300 hover:text-white transition-all">
                🗺️ Street
              </button>
              <button id="map-recenter-btn" class="px-2 py-1 rounded-lg text-slate-400 hover:text-white" title="Recenter on Kopargaon">
                🎯
              </button>
            </div>

            <!-- Floating Monsoon Alert (if active) -->
            ${isMonsoon ? `
              <div class="absolute bottom-4 left-4 z-20 bg-indigo-950/90 backdrop-blur-md border border-indigo-500/50 rounded-xl px-3.5 py-2 text-xs text-indigo-200 shadow-xl flex items-center space-x-2">
                <span class="text-base animate-bounce">🌧️</span>
                <div>
                  <div class="font-bold text-white text-[11px]">Monsoon Mode Active</div>
                  <div class="text-[10px] text-indigo-300">Godavari Riverbank flood vulnerability boosted to 10.0</div>
                </div>
              </div>
            ` : ''}
          </div>

          <div class="text-xs text-slate-400 flex items-center justify-between px-2">
            <span>Center: <b>19.885°N, 74.477°E (Kopargaon, Ahmednagar)</b></span>
            <span>Click any polygon or marker for in-depth ward intelligence</span>
          </div>
        </div>

        <!-- Selected Sector / Complaint Detail Sidebar (1 Col) -->
        <div class="space-y-4" id="map-sidebar-container">
          <div class="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4" id="sector-detail-card">
            
            <div class="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span class="text-[10px] font-bold text-sky-400 uppercase tracking-wider">Kopargaon Ward Profile</span>
                <h3 class="text-lg font-bold text-white" id="sector-card-name">Select a Ward on Map</h3>
              </div>
              <span class="px-2.5 py-1 rounded-xl text-xs font-mono font-bold bg-slate-800 text-slate-300" id="sector-card-score">
                Score --
              </span>
            </div>

            <p class="text-xs text-slate-300 leading-relaxed" id="sector-card-desc">
              Click any colored polygon boundary on the map to inspect its multi-factor vulnerability score, infrastructure density, and active civic defect queue.
            </p>

            <!-- Breakdown Grid -->
            <div class="space-y-2.5 pt-1" id="sector-score-breakdown">
              <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Sector Priority Breakdown</div>
              
              <div class="space-y-2 text-xs">
                <div>
                  <div class="flex justify-between text-[11px] mb-1">
                    <span class="text-slate-400">Population Density (30%)</span>
                    <span class="font-mono text-slate-200" id="stat-pop">-- / 10</span>
                  </div>
                  <div class="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div id="bar-pop" class="h-full bg-sky-500 rounded-full" style="width: 0%"></div>
                  </div>
                </div>

                <div>
                  <div class="flex justify-between text-[11px] mb-1">
                    <span class="text-slate-400">Critical Infrastructure (30%)</span>
                    <span class="font-mono text-slate-200" id="stat-infra">-- / 10</span>
                  </div>
                  <div class="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div id="bar-infra" class="h-full bg-indigo-500 rounded-full" style="width: 0%"></div>
                  </div>
                </div>

                <div>
                  <div class="flex justify-between text-[11px] mb-1">
                    <span class="text-slate-400">Vulnerability History (25%)</span>
                    <span class="font-mono text-slate-200" id="stat-vuln">-- / 10</span>
                  </div>
                  <div class="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div id="bar-vuln" class="h-full bg-rose-500 rounded-full" style="width: 0%"></div>
                  </div>
                </div>

                <div>
                  <div class="flex justify-between text-[11px] mb-1">
                    <span class="text-slate-400">Transit Connectivity (15%)</span>
                    <span class="font-mono text-slate-200" id="stat-conn">-- / 10</span>
                  </div>
                  <div class="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div id="bar-conn" class="h-full bg-amber-500 rounded-full" style="width: 0%"></div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Active Complaints in Selected Ward -->
            <div class="border-t border-slate-800 pt-3 space-y-2">
              <div class="flex items-center justify-between text-xs">
                <span class="text-slate-400 font-medium">Active Complaints in Sector:</span>
                <span class="font-bold text-white px-2 py-0.5 rounded bg-slate-800" id="sector-card-count">0</span>
              </div>
              <div id="sector-complaints-list" class="space-y-2 max-h-44 overflow-y-auto pr-1">
                <!-- Populated dynamically -->
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  `;
}

/**
 * Initializes and manages Leaflet Map with Kopargaon Polygons and Pins
 */
export function initSectorMap(appState, onSelectComplaint) {
  const container = document.getElementById("leaflet-map-container");
  if (!container) return;

  // Cleanup old map instance if exists
  if (window._leafletMap) {
    window._leafletMap.remove();
    window._leafletMap = null;
  }

  const isMonsoon = appState.isMonsoonMode;

  // 1. Initialize Leaflet Map centered on Kopargaon
  const kopargaonCenter = [19.8885, 74.4770];
  const map = L.map("leaflet-map-container", {
    center: kopargaonCenter,
    zoom: 14,
    zoomControl: true
  });

  window._leafletMap = map;

  // 2. Base Tile Layers (Satellite Hybrid & Street)
  const satelliteTiles = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    attribution: 'Esri, Maxar, Earthstar Geographics',
    maxZoom: 18
  });

  const labelOverlay = L.tileLayer('https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 18
  });

  const streetTiles = L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; <a href="https://carto.com/">CartoDB</a>',
    maxZoom: 19
  });

  // Default to Satellite Hybrid
  satelliteTiles.addTo(map);
  labelOverlay.addTo(map);

  // Layer Switchers
  const satBtn = document.getElementById("map-layer-sat");
  const streetBtn = document.getElementById("map-layer-street");
  const recenterBtn = document.getElementById("map-recenter-btn");

  if (satBtn && streetBtn) {
    satBtn.onclick = () => {
      map.removeLayer(streetTiles);
      satelliteTiles.addTo(map);
      labelOverlay.addTo(map);
      satBtn.className = "px-2.5 py-1 rounded-lg font-medium transition-all bg-sky-600 text-white shadow";
      streetBtn.className = "px-2.5 py-1 rounded-lg font-medium text-slate-300 hover:text-white transition-all";
    };

    streetBtn.onclick = () => {
      map.removeLayer(satelliteTiles);
      map.removeLayer(labelOverlay);
      streetTiles.addTo(map);
      streetBtn.className = "px-2.5 py-1 rounded-lg font-medium transition-all bg-sky-600 text-white shadow";
      satBtn.className = "px-2.5 py-1 rounded-lg font-medium text-slate-300 hover:text-white transition-all";
    };
  }

  if (recenterBtn) {
    recenterBtn.onclick = () => {
      map.setView(kopargaonCenter, 14);
    };
  }

  // 3. Draw Sector Polygons
  const polygonLayers = {};
  SECTORS.forEach(sector => {
    const score = calculateSectorScore(sector, isMonsoon);
    
    // Color mapping by score:
    // Red (≥8), Orange (6–8), Yellow (4–6), Green (<4)
    let fillColor = "#10B981"; // Green
    if (score >= 8.0) fillColor = "#EF4444"; // Red
    else if (score >= 6.0) fillColor = "#F97316"; // Orange
    else if (score >= 4.0) fillColor = "#EAB308"; // Yellow

    const poly = L.polygon(sector.polygon, {
      color: fillColor,
      weight: 2,
      opacity: 0.9,
      fillColor: fillColor,
      fillOpacity: 0.35
    }).addTo(map);

    poly.bindTooltip(`<b>${sector.name}</b><br>Score: ${score}`, {
      sticky: true,
      className: "custom-leaflet-tooltip"
    });

    poly.on("click", () => {
      updateSectorCard(sector, score, appState);
      map.fitBounds(poly.getBounds(), { padding: [40, 40] });
    });

    polygonLayers[sector.id] = poly;
  });

  // 4. Plot Complaint Pins
  const complaintMarkers = [];
  appState.complaints.forEach(c => {
    if (!c.lat || !c.lng) return;

    const iconColor = getCategoryHexColor(c.category);
    const customIcon = L.divIcon({
      className: "custom-map-pin",
      html: `
        <div class="w-8 h-8 rounded-full flex items-center justify-center text-white shadow-xl ring-2 ring-white transform hover:scale-125 transition-transform cursor-pointer" style="background-color: ${iconColor};">
          <span class="text-sm">${getCategoryIcon(c.category)}</span>
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });

    const marker = L.marker([c.lat, c.lng], { icon: customIcon }).addTo(map);

    const popupHtml = `
      <div class="w-64 text-slate-900 p-1 space-y-2">
        <div class="relative h-28 rounded-lg overflow-hidden bg-slate-950">
          <img src="${c.image_url}" class="w-full h-full object-cover" />
          <div class="absolute top-1.5 left-1.5 px-2 py-0.5 rounded text-[10px] font-bold text-white bg-black/70">
            ${c.category} • Score ${c.scoreData?.finalScore ?? c.category_severity}
          </div>
        </div>
        <div class="space-y-1">
          <h4 class="font-bold text-xs line-clamp-1">${c.title}</h4>
          <p class="text-[11px] text-slate-600 line-clamp-2">${c.address_landmark || ''}</p>
          <div class="text-[10px] text-slate-500 font-mono">ID: ${c.id} • ${c.days_open} days open</div>
        </div>
      </div>
    `;

    marker.bindPopup(popupHtml);
    complaintMarkers.push(marker);
  });

  // Select first sector by default in sidebar
  const defaultSector = SECTORS[0];
  const defaultScore = calculateSectorScore(defaultSector, isMonsoon);
  updateSectorCard(defaultSector, defaultScore, appState);
}

function updateSectorCard(sector, score, appState) {
  const cardName = document.getElementById("sector-card-name");
  const cardScore = document.getElementById("sector-card-score");
  const cardDesc = document.getElementById("sector-card-desc");
  const statPop = document.getElementById("stat-pop");
  const statInfra = document.getElementById("stat-infra");
  const statVuln = document.getElementById("stat-vuln");
  const statConn = document.getElementById("stat-conn");
  const barPop = document.getElementById("bar-pop");
  const barInfra = document.getElementById("bar-infra");
  const barVuln = document.getElementById("bar-vuln");
  const barConn = document.getElementById("bar-conn");
  const countEl = document.getElementById("sector-card-count");
  const listEl = document.getElementById("sector-complaints-list");

  if (!cardName) return;

  cardName.innerHTML = `${sector.name} <div class="text-xs font-normal text-slate-400">${sector.marathiName}</div>`;
  cardScore.innerHTML = `Score: ${score}`;
  cardScore.className = `px-2.5 py-1 rounded-xl text-xs font-mono font-bold ${score >= 8 ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' : score >= 6 ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/40'}`;
  
  cardDesc.textContent = sector.description + (sector.floodProne && appState.isMonsoonMode ? " ⚠️ Active Monsoon flood vulnerability applied." : "");

  statPop.textContent = `${sector.population_score} / 10`;
  statInfra.textContent = `${sector.infra_score} / 10`;
  statVuln.textContent = `${appState.isMonsoonMode && sector.floodProne ? '10.0' : sector.vulnerability_score} / 10`;
  statConn.textContent = `${sector.connectivity_score} / 10`;

  barPop.style.width = `${(sector.population_score / 10) * 100}%`;
  barInfra.style.width = `${(sector.infra_score / 10) * 100}%`;
  barVuln.style.width = `${((appState.isMonsoonMode && sector.floodProne ? 10 : sector.vulnerability_score) / 10) * 100}%`;
  barConn.style.width = `${(sector.connectivity_score / 10) * 100}%`;

  const sectorComplaints = appState.complaints.filter(c => c.sector_id === sector.id);
  countEl.textContent = `${sectorComplaints.length} active`;

  if (listEl) {
    if (sectorComplaints.length === 0) {
      listEl.innerHTML = `<div class="text-xs text-slate-500 italic py-2">No active complaints reported in this sector.</div>`;
    } else {
      listEl.innerHTML = sectorComplaints.map(c => `
        <div class="p-2 bg-slate-950/70 border border-slate-800 rounded-xl flex items-center justify-between text-xs hover:border-slate-700 transition-colors">
          <div class="flex items-center space-x-2 truncate pr-2">
            <span>${getCategoryIcon(c.category)}</span>
            <span class="text-white font-medium truncate">${c.title}</span>
          </div>
          <span class="font-mono text-[10px] font-bold text-sky-400">#${c.scoreData?.finalScore}</span>
        </div>
      `).join('');
    }
  }
}

function getCategoryIcon(cat) {
  if (cat === "Water Pipeline") return "💧";
  if (cat === "Drainage") return "🌊";
  if (cat === "Potholes") return "🚧";
  return "💡";
}

function getCategoryHexColor(cat) {
  if (cat === "Water Pipeline") return "#3B82F6";
  if (cat === "Drainage") return "#10B981";
  if (cat === "Potholes") return "#F97316";
  return "#EAB308";
}
