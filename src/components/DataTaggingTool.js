// Demo Data Tagging & Ingestion Tool Component
// Kopargaon Municipal Council

import { SECTORS } from "../data/sectors.js";
import { detectSectorForPoint } from "../algorithms/geoUtils.js";
import { validateImageClarity } from "../utils/imageValidator.js";

export function renderDataTaggingTool(appState) {
  return `
    <div class="max-w-4xl mx-auto space-y-8 py-4">
      
      <!-- Header -->
      <div class="text-center space-y-2">
        <span class="px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs font-semibold">
          📸 Civic Ingestion & Edge QA Simulator • नवीन तक्रार नोंदणी
        </span>
        <h1 class="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">Demo Data Tagging & Quality Check Tool</h1>
        <p class="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
          Simulates live mobile capture, client-side blur/darkness quality rejection, point-in-polygon ward assignment, and algorithmic priority scoring.
        </p>
      </div>

      <div class="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
        
        <form id="tagging-form" class="space-y-6">
          
          <!-- Image Upload & Quality Check Section -->
          <div class="space-y-3">
            <label class="block text-xs font-bold uppercase tracking-wider text-slate-300">
              1. Civic Site Photo & Quality Validation <span class="text-rose-400">*</span>
            </label>

            <!-- Test Preset Buttons -->
            <div class="flex flex-wrap gap-2 text-xs">
              <span class="text-slate-500 text-[11px] self-center">Try Presets:</span>
              <button type="button" class="preset-img-btn px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-400 text-[11px] border border-slate-700 font-medium" 
                data-url="assets/pothole_road.jpg" data-cat="Potholes" data-sev="7.0">
                📸 Clear Pothole (Passes)
              </button>
              <button type="button" class="preset-img-btn px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-400 text-[11px] border border-slate-700 font-medium" 
                data-url="assets/water_leakage_drainage.jpg" data-cat="Drainage" data-sev="9.0">
                🌊 Drainage Leak (Passes)
              </button>
              <button type="button" class="preset-img-btn px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-yellow-400 text-[11px] border border-slate-700 font-medium" 
                data-url="assets/streetlight_issue.jpg" data-cat="Streetlights" data-sev="5.5">
                💡 Streetlight (Passes)
              </button>
              <button type="button" class="preset-img-btn px-2.5 py-1 rounded-lg bg-rose-950/60 hover:bg-rose-900/60 text-rose-300 text-[11px] border border-rose-800/80 font-medium" 
                data-url="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==" data-cat="Potholes" data-sev="5.0">
                🚫 Dark / Black Image (Fails QA)
              </button>
            </div>

            <!-- Upload Area & Live Preview -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              
              <!-- File Input Dropzone -->
              <div class="border-2 border-dashed border-slate-700 hover:border-sky-500 rounded-2xl p-6 text-center bg-slate-950/60 transition-colors cursor-pointer relative" id="dropzone-area">
                <input type="file" id="tag-file-input" accept="image/*" class="absolute inset-0 opacity-0 cursor-pointer w-full h-full" />
                <div class="space-y-2">
                  <div class="text-3xl">📤</div>
                  <div class="text-xs font-bold text-white">Click or drag photo here</div>
                  <p class="text-[11px] text-slate-500">Supports JPG, PNG with auto blur/exposure analysis</p>
                </div>
              </div>

              <!-- Live Photo Preview & QA Result Card -->
              <div class="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between space-y-3 min-h-[160px]">
                <div class="relative h-28 rounded-xl overflow-hidden bg-slate-900 border border-slate-800" id="preview-image-container">
                  <img id="tag-preview-img" src="assets/pothole_road.jpg" class="w-full h-full object-cover" />
                </div>

                <!-- Quality Status Alert -->
                <div id="qa-status-box" class="p-2.5 rounded-xl text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center space-x-2">
                  <span>✓</span>
                  <span id="qa-status-text">Image Quality Verified (Sharp edges & adequate lighting)</span>
                </div>
              </div>

            </div>
          </div>

          <!-- Category & Severity Section -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <div>
              <label class="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                2. Civic Defect Category
              </label>
              <select id="tag-category-select" class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500">
                <option value="Water Pipeline" data-dept="plumbing" data-default="9.0">💧 Water Pipeline Rupture (Severity 8–10)</option>
                <option value="Drainage" data-dept="drainage" data-default="8.5">🌊 Drainage Overflow / Nullah Blockage (Severity 7–9)</option>
                <option value="Potholes" data-dept="road_civil" data-default="7.0" selected>🚧 Pothole / Bitumen Failure (Severity 5–7)</option>
                <option value="Streetlights" data-dept="electrical" data-default="5.5">💡 Streetlight Non-Functional (Severity 4–6)</option>
              </select>
            </div>

            <div>
              <div class="flex justify-between items-center mb-1.5">
                <label class="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Category Severity Rating
                </label>
                <span class="font-mono font-bold text-sky-400 text-sm" id="severity-display">7.0 / 10</span>
              </div>
              <input type="range" id="tag-severity-slider" min="1.0" max="10.0" step="0.5" value="7.0"
                class="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500" />
              <div class="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>Minor (1.0)</span>
                <span>Moderate (5.0)</span>
                <span>Critical Risk (10.0)</span>
              </div>
            </div>

          </div>

          <!-- Geolocation & Point-in-Polygon Ward Detection -->
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-300">
                3. Geotag Location (Interactive Clicker)
              </label>
              <div class="text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-sky-500/20 text-sky-300 border border-sky-500/40" id="detected-sector-badge">
                Auto-Detected: NH-60 Highway Ward
              </div>
            </div>

            <!-- Mini Map for Pin Placement -->
            <div class="h-64 rounded-2xl overflow-hidden border border-slate-700 bg-slate-950 relative" id="tagger-map-wrapper">
              <div id="tagger-mini-map" class="w-full h-full"></div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label class="block text-slate-400 mb-1">Latitude</label>
                <input type="number" step="0.000001" id="tag-lat-input" value="19.900486"
                  class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono" />
              </div>
              <div>
                <label class="block text-slate-400 mb-1">Longitude</label>
                <input type="number" step="0.000001" id="tag-lng-input" value="74.494992"
                  class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono" />
              </div>
            </div>
          </div>

          <!-- Metadata & Title -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div class="sm:col-span-2">
              <label class="block text-slate-400 mb-1">Complaint Title / Landmark</label>
              <input type="text" id="tag-title-input" value="Pothole on Road near Kopargaon North Bypass" required
                class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white" />
            </div>
            <div>
              <label class="block text-slate-400 mb-1">Days Open</label>
              <input type="number" id="tag-days-input" min="0" max="30" value="1"
                class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono" />
            </div>
          </div>

          <!-- Submit Button -->
          <div class="pt-4 border-t border-slate-800 flex items-center justify-between">
            <span class="text-xs text-slate-400">
              ⚡ Instantly triggers mathematical scoring & greedy resource allocation
            </span>
            <button type="submit" id="submit-complaint-btn"
              class="px-6 py-3 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/30 transition-all text-xs">
              Submit to Priority Queue →
            </button>
          </div>

        </form>

      </div>

    </div>
  `;
}

/**
 * Initializes the Mini Interactive Map for the Data Tagging Tool
 */
export function initTaggerMap(appState, onCoordinatesChanged) {
  const container = document.getElementById("tagger-mini-map");
  if (!container) return;

  if (window._taggerMap) {
    window._taggerMap.remove();
    window._taggerMap = null;
  }

  const initialLat = Number(document.getElementById("tag-lat-input")?.value) || 19.900486;
  const initialLng = Number(document.getElementById("tag-lng-input")?.value) || 74.494992;

  const map = L.map("tagger-mini-map", {
    center: [initialLat, initialLng],
    zoom: 14
  });

  window._taggerMap = map;

  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    maxZoom: 19
  }).addTo(map);

  // Sector Polygons for context
  SECTORS.forEach(s => {
    L.polygon(s.polygon, {
      color: s.color,
      weight: 1.5,
      fillOpacity: 0.15
    }).addTo(map);
  });

  // Draggable Marker
  let marker = L.marker([initialLat, initialLng], { draggable: true }).addTo(map);

  function updatePoint(lat, lng) {
    const latInput = document.getElementById("tag-lat-input");
    const lngInput = document.getElementById("tag-lng-input");
    const badge = document.getElementById("detected-sector-badge");

    if (latInput) latInput.value = lat.toFixed(6);
    if (lngInput) lngInput.value = lng.toFixed(6);

    const { sector } = detectSectorForPoint(lat, lng);
    if (badge && sector) {
      badge.textContent = `Auto-Detected: ${sector.name}`;
    }
  }

  marker.on("dragend", (e) => {
    const pos = marker.getLatLng();
    updatePoint(pos.lat, pos.lng);
  });

  map.on("click", (e) => {
    marker.setLatLng(e.latlng);
    updatePoint(e.latlng.lat, e.latlng.lng);
  });
}
