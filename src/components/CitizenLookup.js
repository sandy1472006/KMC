// Citizen Status Lookup Component
// Kopargaon Municipal Council

import { getSectorById } from "../data/sectors.js";
import { getWorkerById } from "../data/workers.js";

export function renderCitizenLookup(appState, searchedId = "KPG-2025-081") {
  const { complaints = [] } = appState;
  
  // Find current complaint or default to first
  const complaint = complaints.find(c => c.id.toLowerCase() === (searchedId || "").trim().toLowerCase()) || complaints[0];
  const sector = complaint ? getSectorById(complaint.sector_id) : null;
  const worker = complaint?.assigned_worker_id ? getWorkerById(complaint.assigned_worker_id) : null;
  const scoreData = complaint?.scoreData || {};

  // Determine timeline step
  let currentStep = 2; // Default prioritized
  if (complaint?.status === "Resolved") currentStep = 5;
  else if (complaint?.assigned_worker_id) currentStep = 4;
  else if (complaint?.allocation_status === "Allocated" || complaint?.status === "Allocated") currentStep = 3;
  else if (complaint?.allocation_status === "Deferred") currentStep = 2.5; // Deferred step

  return `
    <div class="max-w-4xl mx-auto space-y-8 py-4">
      
      <!-- Header -->
      <div class="text-center space-y-2">
        <span class="px-3 py-1 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/30 text-xs font-semibold">
          🏛️ Citizen Grievance Redressal Portal • कोपरगाव नागरिक सेवा
        </span>
        <h1 class="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">Check My Civic Complaint Status</h1>
        <p class="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
          Transparent, plain-language status updates and algorithmic prioritization explanations directly from the Municipal Council.
        </p>
      </div>

      <!-- Search Input Card -->
      <div class="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
        <form id="citizen-search-form" class="flex flex-col sm:flex-row gap-3">
          <div class="relative flex-1">
            <input type="text" id="citizen-search-input" value="${searchedId}" placeholder="Enter Complaint Token (e.g. KPG-2025-081)"
              class="w-full bg-slate-950 border border-slate-700 rounded-2xl px-4 py-3 text-sm text-white font-mono placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all uppercase" />
          </div>
          <button type="submit" class="px-6 py-3 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-2xl shadow-lg shadow-sky-600/30 transition-all">
            Track Status →
          </button>
        </form>

        <!-- Quick Demo Pill Chips -->
        <div class="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span class="text-slate-400 text-[11px]">Quick Demo Samples:</span>
          <button class="quick-token-btn px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-400 font-mono text-[11px] border border-slate-700" data-id="KPG-2025-081">
            KPG-2025-081 (Drainage)
          </button>
          <button class="quick-token-btn px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 font-mono text-[11px] border border-slate-700" data-id="KPG-2025-042">
            KPG-2025-042 (Pothole)
          </button>
          <button class="quick-token-btn px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-yellow-400 font-mono text-[11px] border border-slate-700" data-id="KPG-2025-103">
            KPG-2025-103 (Streetlight)
          </button>
          <button class="quick-token-btn px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-blue-400 font-mono text-[11px] border border-slate-700" data-id="KPG-2025-019">
            KPG-2025-019 (Pipeline)
          </button>
        </div>
      </div>

      ${complaint ? `
        <!-- Complaint Detail Card -->
        <div class="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl space-y-6">
          
          <!-- Top Media & Status Banner -->
          <div class="grid grid-cols-1 md:grid-cols-2 bg-slate-950 border-b border-slate-800">
            
            <!-- Photo Preview -->
            <div class="relative h-64 sm:h-80 bg-slate-950 overflow-hidden">
              <img src="${complaint.image_url}" alt="${complaint.title}" class="w-full h-full object-cover" />
              <div class="absolute top-3 left-3 px-3 py-1 rounded-lg text-xs font-bold ${scoreData.badgeBg || 'bg-slate-800 text-white'} backdrop-blur-md">
                ${complaint.category} • Priority ${scoreData.finalScore}
              </div>
              <div class="absolute bottom-3 left-3 right-3 p-2 rounded-xl bg-black/70 backdrop-blur-md text-[11px] font-mono text-slate-300 flex justify-between">
                <span>📍 ${Number(complaint.lat).toFixed(4)}, ${Number(complaint.lng).toFixed(4)}</span>
                <span>📅 ${complaint.date_reported}</span>
              </div>
            </div>

            <!-- Complaint Meta & Plain Language Explanation -->
            <div class="p-6 sm:p-8 flex flex-col justify-between space-y-4">
              <div class="space-y-3">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-mono font-bold text-sky-400">${complaint.id}</span>
                  <span class="px-2.5 py-1 rounded-full text-xs font-bold ${complaint.status === 'Resolved' ? 'bg-emerald-500/20 text-emerald-300' : complaint.allocation_status === 'Deferred' ? 'bg-amber-500/20 text-amber-300' : 'bg-sky-500/20 text-sky-300'}">
                    ${complaint.status}
                  </span>
                </div>

                <h2 class="text-xl font-bold text-white">${complaint.title}</h2>
                <div class="text-xs text-slate-400">${complaint.marathiTitle || ''}</div>
                <div class="text-xs text-slate-300">
                  <span class="text-slate-500">Location:</span> <b>${sector.name}</b> (${complaint.address_landmark})
                </div>
              </div>

              <!-- Plain Language Explanation Box (USP) -->
              <div class="bg-slate-900 border border-indigo-500/30 rounded-2xl p-4 space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-[10px] uppercase font-bold text-sky-400 tracking-wider">💬 Plain-Language Triage Explanation</span>
                  <span class="text-[10px] text-slate-400 font-mono">Civic AI</span>
                </div>
                <p class="text-xs text-slate-200 font-medium leading-relaxed">
                  "${scoreData.explanation || 'Assessed based on municipal hazard formula.'}"
                </p>
                <div class="text-[11px] text-slate-400 border-t border-slate-800/80 pt-2 flex justify-between">
                  <span>Queue Standing: <b>Ranked #${complaint.capacity_slot || 1} in ${sector.name}</b></span>
                  <span>Days Open: <b>${complaint.days_open} days</b></span>
                </div>
              </div>

            </div>

          </div>

          <!-- Progress Tracker Timeline -->
          <div class="p-6 sm:p-8 space-y-6">
            <h3 class="text-sm font-bold uppercase tracking-wider text-slate-400">Resolution Progress Timeline</h3>

            <div class="grid grid-cols-1 sm:grid-cols-4 gap-4 relative">
              
              <!-- Step 1 -->
              <div class="p-4 rounded-2xl bg-slate-950/70 border ${currentStep >= 1 ? 'border-emerald-500/40' : 'border-slate-800'} space-y-1.5">
                <div class="flex items-center space-x-2 text-xs font-bold ${currentStep >= 1 ? 'text-emerald-400' : 'text-slate-500'}">
                  <span>✓ 1. Geotagged</span>
                </div>
                <p class="text-[11px] text-slate-400">Logged with GPS coordinates in Kopargaon municipal database.</p>
              </div>

              <!-- Step 2 -->
              <div class="p-4 rounded-2xl bg-slate-950/70 border ${currentStep >= 2 ? 'border-emerald-500/40' : 'border-slate-800'} space-y-1.5">
                <div class="flex items-center space-x-2 text-xs font-bold ${currentStep >= 2 ? 'text-emerald-400' : 'text-slate-500'}">
                  <span>✓ 2. AI Scored</span>
                </div>
                <p class="text-[11px] text-slate-400">Priority score ${scoreData.finalScore} assigned via multi-factor formula.</p>
              </div>

              <!-- Step 3 -->
              <div class="p-4 rounded-2xl bg-slate-950/70 border ${currentStep >= 3 ? 'border-emerald-500/40' : complaint.allocation_status === 'Deferred' ? 'border-amber-500/50 bg-amber-950/20' : 'border-slate-800'} space-y-1.5">
                <div class="flex items-center space-x-2 text-xs font-bold ${currentStep >= 3 ? 'text-emerald-400' : complaint.allocation_status === 'Deferred' ? 'text-amber-400' : 'text-slate-500'}">
                  <span>${complaint.allocation_status === 'Deferred' ? '⏳ 3. Deferred' : '✓ 3. Allocated'}</span>
                </div>
                <p class="text-[11px] text-slate-400">
                  ${complaint.allocation_status === 'Deferred' ? 'Cycle crew capacity exhausted; scheduled for next batch.' : 'Department crew hours reserved for this cycle.'}
                </p>
              </div>

              <!-- Step 4 -->
              <div class="p-4 rounded-2xl bg-slate-950/70 border ${currentStep >= 4 ? 'border-emerald-500/40' : 'border-slate-800'} space-y-1.5">
                <div class="flex items-center space-x-2 text-xs font-bold ${currentStep >= 4 ? 'text-emerald-400' : 'text-slate-500'}">
                  <span>${currentStep >= 4 ? '✓ 4. Dispatched' : '○ 4. Dispatched'}</span>
                </div>
                <p class="text-[11px] text-slate-400">
                  ${worker ? `Assigned to ${worker.name} (${worker.department})` : 'Awaiting field crew dispatch.'}
                </p>
              </div>

            </div>
          </div>

          <!-- Assigned Crew Info (if assigned) -->
          ${worker ? `
            <div class="mx-6 sm:mx-8 mb-6 p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
              <div class="flex items-center space-x-3">
                <img src="${worker.avatar}" class="w-12 h-12 rounded-xl object-cover border border-slate-700" />
                <div>
                  <div class="font-bold text-white text-sm">Assigned Field Technician: ${worker.name}</div>
                  <div class="text-xs text-slate-400">${worker.department} Specialist • Vehicle: ${worker.vehicle}</div>
                </div>
              </div>
              <div class="text-right text-xs">
                <div class="text-slate-400 font-mono">${worker.phone}</div>
                <div class="text-emerald-400 font-semibold">Active Dispatch</div>
              </div>
            </div>
          ` : ''}

        </div>
      ` : `
        <div class="bg-slate-900/60 border border-slate-800 rounded-3xl p-12 text-center space-y-3">
          <div class="text-4xl">🔍</div>
          <h3 class="text-lg font-bold text-white">Complaint Not Found</h3>
          <p class="text-xs text-slate-400">Please check your token or try one of the quick demo sample tokens above.</p>
        </div>
      `}

    </div>
  `;
}
