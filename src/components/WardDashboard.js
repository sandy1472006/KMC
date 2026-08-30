// Ward Officer Dashboard Component (Main Screen)
// Kopargaon Municipal Council

import { SECTORS, getSectorById } from "../data/sectors.js";

export function renderWardDashboard(appState, handlers) {
  const {
    complaints = [],
    resourcePools = {},
    deferredList = [],
    filterCategory = "All",
    filterSector = "All",
    filterStatus = "All",
    searchQuery = "",
    expandedComplaintId = null
  } = appState;

  // Filter complaints
  const filteredComplaints = complaints.filter(c => {
    if (filterCategory !== "All" && c.category !== filterCategory) return false;
    if (filterSector !== "All" && c.sector_id !== filterSector) return false;
    if (filterStatus !== "All") {
      if (filterStatus === "Allocated" && !(c.allocation_status === "Allocated" || c.status === "In Progress" || c.status === "Assigned")) return false;
      if (filterStatus === "Deferred" && c.allocation_status !== "Deferred") return false;
      if (filterStatus === "Resolved" && c.status !== "Resolved") return false;
      if (filterStatus === "Pending" && c.status !== "Pending") return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchId = c.id.toLowerCase().includes(q);
      const matchTitle = c.title.toLowerCase().includes(q);
      const matchLandmark = (c.address_landmark || "").toLowerCase().includes(q);
      const matchCitizen = (c.citizen_name || "").toLowerCase().includes(q);
      if (!matchId && !matchTitle && !matchLandmark && !matchCitizen) return false;
    }
    return true;
  });

  return `
    <div class="space-y-8 py-4">
      
      <!-- Top Title & Cycle Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div class="flex items-center space-x-2">
            <h1 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Ward Officer Priority Dashboard</h1>
            <span class="px-2.5 py-1 text-xs font-semibold bg-sky-500/20 text-sky-300 rounded-lg border border-sky-500/30">
              Cycle Q3 Active
            </span>
          </div>
          <p class="text-xs sm:text-sm text-slate-400 mt-1">
            Data-driven triage queue scored via Category Severity (65%) + Sector Score (35%) + Aging Bonus.
          </p>
        </div>

        <div class="flex items-center space-x-3">
          <button id="dispatch-shortcut-btn" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-indigo-600/30 transition-all flex items-center space-x-1.5">
            <span>👷 Auto-Dispatch Top Job</span>
          </button>
          <button id="tag-new-complaint-btn" class="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 text-xs font-semibold rounded-xl transition-all flex items-center space-x-1.5">
            <span>📸 Ingest New Photo</span>
          </button>
        </div>
      </div>

      <!-- Department Resource Capacity Pools -->
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <h2 class="text-sm font-bold uppercase tracking-wider text-slate-400">Department Resource Capacity Pools (This Cycle)</h2>
          <span class="text-xs text-slate-400">Greedy budget constraints</span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          ${Object.keys(resourcePools).map(deptKey => {
            const pool = resourcePools[deptKey];
            const used = pool.capacity_used || 0;
            const total = pool.capacity_per_cycle || 16;
            const percent = Math.min(100, Math.round((used / total) * 100));
            const isFull = used >= total;
            const remaining = Math.max(0, total - used);

            return `
              <div class="bg-slate-900/80 border ${isFull ? 'border-amber-500/40 ring-1 ring-amber-500/20' : 'border-slate-800'} rounded-2xl p-4 space-y-3 relative overflow-hidden">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-bold text-white truncate max-w-[170px]">${pool.department}</span>
                  <span class="text-[10px] font-mono px-2 py-0.5 rounded-full ${isFull ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'bg-slate-800 text-slate-300'}">
                    ${isFull ? 'FULL' : `${remaining} ${pool.unit_label} left`}
                  </span>
                </div>

                <div>
                  <div class="flex justify-between text-xs font-mono mb-1.5">
                    <span class="text-slate-400">${used} / ${total} ${pool.unit_label}</span>
                    <span class="font-bold ${isFull ? 'text-amber-400' : 'text-sky-400'}">${percent}%</span>
                  </div>
                  <div class="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div class="h-full rounded-full transition-all duration-500 ${isFull ? 'bg-amber-500' : 'bg-gradient-to-r from-sky-500 to-indigo-500'}" style="width: ${percent}%"></div>
                  </div>
                </div>

                <div class="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
                  <span>Allocated: <b class="text-emerald-400">${pool.jobs_allocated || 0}</b></span>
                  <span>Deferred: <b class="text-amber-400">${pool.jobs_deferred || 0}</b></span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Filter Controls & Search -->
      <div class="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          
          <!-- Search Bar -->
          <div>
            <label class="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Search Complaints</label>
            <div class="relative">
              <input type="text" id="filter-search-input" value="${searchQuery}" placeholder="Search ID, title, landmark..."
                class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all">
              ${searchQuery ? `<button id="clear-search-btn" class="absolute right-2.5 top-2 text-slate-500 hover:text-white text-xs">✕</button>` : ''}
            </div>
          </div>

          <!-- Category Filter -->
          <div>
            <label class="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Category</label>
            <select id="filter-category-select" class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500">
              <option value="All" ${filterCategory === 'All' ? 'selected' : ''}>All Categories</option>
              <option value="Water Pipeline" ${filterCategory === 'Water Pipeline' ? 'selected' : ''}>💧 Water Pipeline (8-10)</option>
              <option value="Drainage" ${filterCategory === 'Drainage' ? 'selected' : ''}>🌊 Drainage & Nullahs (7-9)</option>
              <option value="Potholes" ${filterCategory === 'Potholes' ? 'selected' : ''}>🚧 Potholes & Roads (5-7)</option>
              <option value="Streetlights" ${filterCategory === 'Streetlights' ? 'selected' : ''}>💡 Streetlights (4-6)</option>
            </select>
          </div>

          <!-- Sector Filter -->
          <div>
            <label class="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Kopargaon Sector</label>
            <select id="filter-sector-select" class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500">
              <option value="All" ${filterSector === 'All' ? 'selected' : ''}>All 6 Kopargaon Wards</option>
              ${SECTORS.map(s => `
                <option value="${s.id}" ${filterSector === s.id ? 'selected' : ''}>${s.name}</option>
              `).join('')}
            </select>
          </div>

          <!-- Status Filter -->
          <div>
            <label class="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Status</label>
            <select id="filter-status-select" class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500">
              <option value="All" ${filterStatus === 'All' ? 'selected' : ''}>All Statuses</option>
              <option value="Allocated" ${filterStatus === 'Allocated' ? 'selected' : ''}>✅ Allocated / Active</option>
              <option value="Deferred" ${filterStatus === 'Deferred' ? 'selected' : ''}>⏳ Deferred (Cap Exceeded)</option>
              <option value="Resolved" ${filterStatus === 'Resolved' ? 'selected' : ''}>🎉 Resolved</option>
              <option value="Pending" ${filterStatus === 'Pending' ? 'selected' : ''}>⏳ Pending</option>
            </select>
          </div>

        </div>

        <div class="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800/80">
          <span>Showing <b class="text-white">${filteredComplaints.length}</b> of <b class="text-white">${complaints.length}</b> civic complaints</span>
          <span class="text-[11px] text-slate-500">Hover photo for instant preview • Click row to expand scoring</span>
        </div>
      </div>

      <!-- Ranked Queue Table -->
      <div class="bg-slate-900/90 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-slate-950/80 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800">
                <th class="py-3.5 px-4 w-16 text-center">Rank</th>
                <th class="py-3.5 px-4 w-20">Photo</th>
                <th class="py-3.5 px-4">Complaint / Category</th>
                <th class="py-3.5 px-4">Kopargaon Sector</th>
                <th class="py-3.5 px-4 text-center">Priority Score</th>
                <th class="py-3.5 px-4 text-center">Aging</th>
                <th class="py-3.5 px-4 text-center">Allocation Status</th>
                <th class="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/80 text-xs">
              ${filteredComplaints.length === 0 ? `
                <tr>
                  <td colspan="8" class="text-center py-12 text-slate-400 text-sm">
                    No complaints match the selected filter criteria.
                  </td>
                </tr>
              ` : filteredComplaints.map((complaint, idx) => {
                const isExpanded = expandedComplaintId === complaint.id;
                const sector = getSectorById(complaint.sector_id);
                const scoreData = complaint.scoreData || {};
                const isDeferred = complaint.allocation_status === "Deferred";
                const isResolved = complaint.status === "Resolved";

                return `
                  <!-- Main Row -->
                  <tr class="complaint-row hover:bg-slate-800/50 transition-colors cursor-pointer ${isExpanded ? 'bg-slate-800/60' : ''}" data-id="${complaint.id}">
                    
                    <!-- Rank -->
                    <td class="py-3 px-4 text-center font-bold font-mono text-sm ${idx < 3 ? 'text-amber-400' : 'text-slate-400'}">
                      #${idx + 1}
                    </td>

                    <!-- Thumbnail with Hover Zoom -->
                    <td class="py-3 px-4">
                      <div class="complaint-thumb-container w-14 h-14 rounded-xl overflow-hidden border border-slate-700 bg-slate-950 relative cursor-zoom-in" data-id="${complaint.id}">
                        <img src="${complaint.image_url}" alt="${complaint.title}" class="w-full h-full object-cover transition-transform hover:scale-110" />
                      </div>
                    </td>

                    <!-- Complaint Title & Category Badge -->
                    <td class="py-3 px-4">
                      <div class="space-y-1">
                        <div class="flex items-center space-x-2">
                          <span class="font-bold text-white text-sm hover:text-sky-400 transition-colors">${complaint.title}</span>
                        </div>
                        <div class="flex items-center space-x-2">
                          <span class="px-2 py-0.5 rounded text-[10px] font-semibold ${getCategoryBadgeClass(complaint.category)}">
                            ${getCategoryIcon(complaint.category)} ${complaint.category}
                          </span>
                          <span class="text-[11px] text-slate-400 font-mono">${complaint.id}</span>
                          ${scoreData.isMonsoonBoosted ? `<span class="px-1.5 py-0.5 rounded text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">🌧️ Monsoon</span>` : ''}
                        </div>
                      </div>
                    </td>

                    <!-- Sector -->
                    <td class="py-3 px-4">
                      <div class="space-y-0.5">
                        <div class="font-semibold text-slate-200">${sector.name}</div>
                        <div class="text-[11px] text-slate-400 truncate max-w-[200px]">${complaint.address_landmark || 'Kopargaon'}</div>
                      </div>
                    </td>

                    <!-- Priority Score -->
                    <td class="py-3 px-4 text-center">
                      <div class="inline-flex flex-col items-center">
                        <span class="px-2.5 py-1 rounded-lg font-bold text-sm border font-mono ${scoreData.badgeBg || 'bg-slate-800 text-white'}">
                          ${scoreData.finalScore ?? complaint.category_severity}
                        </span>
                        <span class="text-[10px] text-slate-400 mt-0.5">${scoreData.tier || 'Priority'}</span>
                      </div>
                    </td>

                    <!-- Aging -->
                    <td class="py-3 px-4 text-center">
                      <div class="font-medium text-slate-300">${complaint.days_open} days</div>
                      <div class="text-[10px] text-emerald-400">+${scoreData.agingBonus ?? 0} pts</div>
                    </td>

                    <!-- Status -->
                    <td class="py-3 px-4 text-center">
                      ${isResolved ? `
                        <span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                          ✓ Resolved
                        </span>
                      ` : isDeferred ? `
                        <span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30" title="${complaint.deferred_reason || ''}">
                          ⏳ Deferred
                        </span>
                      ` : complaint.assigned_worker_id ? `
                        <span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-500/10 text-sky-400 border border-sky-500/30">
                          👷 Assigned
                        </span>
                      ` : `
                        <span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
                          ⚡ Allocated
                        </span>
                      `}
                    </td>

                    <!-- Actions -->
                    <td class="py-3 px-4 text-right">
                      <div class="flex items-center justify-end space-x-2">
                        <button class="expand-row-btn p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors" data-id="${complaint.id}" title="Toggle Score Breakdown">
                          <span class="text-sm">${isExpanded ? '▲' : '▼'}</span>
                        </button>
                        <button class="quick-assign-btn px-2.5 py-1 bg-indigo-600/30 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/40 rounded-lg text-xs font-medium transition-all" data-id="${complaint.id}">
                          Assign
                        </button>
                      </div>
                    </td>
                  </tr>

                  <!-- Expandable Breakdown Drawer -->
                  ${isExpanded ? `
                    <tr class="bg-slate-950/90 border-b border-slate-800">
                      <td colspan="8" class="p-6">
                        <div class="space-y-4 max-w-4xl mx-auto">
                          
                          <!-- Title & Plain Language Explanation Sentence -->
                          <div class="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                            <div class="flex items-center justify-between">
                              <span class="text-xs font-bold uppercase tracking-wider text-sky-400">🤖 Generated Mathematical Explanation</span>
                              <span class="text-[11px] text-slate-400">Decision Rationale</span>
                            </div>
                            <p class="text-sm text-slate-200 font-medium leading-relaxed">
                              "${scoreData.explanation || 'Calculated based on municipal triage formula.'}"
                            </p>
                          </div>

                          <!-- Formula Breakdown Equation -->
                          <div class="grid grid-cols-1 md:grid-cols-4 gap-3 text-center">
                            
                            <div class="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                              <div class="text-[10px] uppercase font-bold text-slate-400">Category Severity (65%)</div>
                              <div class="text-lg font-bold text-white mt-1">${scoreData.categorySeverity} / 10</div>
                              <div class="text-xs text-sky-400 font-mono">+${scoreData.severityContribution} pts</div>
                            </div>

                            <div class="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                              <div class="text-[10px] uppercase font-bold text-slate-400">Sector Score (35%)</div>
                              <div class="text-lg font-bold text-white mt-1">${scoreData.sectorScore} / 10</div>
                              <div class="text-xs text-sky-400 font-mono">+${scoreData.sectorContribution} pts</div>
                            </div>

                            <div class="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                              <div class="text-[10px] uppercase font-bold text-slate-400">Aging Bonus (+0.1/day)</div>
                              <div class="text-lg font-bold text-white mt-1">${complaint.days_open} Days</div>
                              <div class="text-xs text-emerald-400 font-mono">+${scoreData.agingBonus} pts</div>
                            </div>

                            <div class="bg-slate-900/80 p-3 rounded-xl border border-indigo-500/40">
                              <div class="text-[10px] uppercase font-bold text-indigo-400">Final Priority Score</div>
                              <div class="text-xl font-extrabold text-white mt-1">${scoreData.finalScore}</div>
                              <div class="text-xs font-semibold ${scoreData.tierColor === 'red' ? 'text-rose-400' : 'text-amber-400'}">${scoreData.tier} Priority</div>
                            </div>

                          </div>

                          <!-- Allocation & Worker Controls -->
                          <div class="flex flex-wrap items-center justify-between gap-3 pt-2">
                            <div class="text-xs text-slate-400">
                              ${isDeferred ? `
                                <span class="text-amber-400 font-semibold">⚠️ Deferral Reason:</span> ${complaint.deferred_reason}
                              ` : `
                                <span class="text-emerald-400 font-semibold">✓ Allocation Status:</span> ${complaint.allocation_reason || 'Resource slot secured.'}
                              `}
                            </div>

                            <div class="flex items-center space-x-2">
                              <button class="mark-resolved-btn px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 rounded-lg text-xs font-semibold transition-all" data-id="${complaint.id}">
                                ${isResolved ? 'Mark Pending' : 'Mark Resolved ✓'}
                              </button>
                              <button class="quick-assign-btn px-4 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-semibold shadow-md transition-all" data-id="${complaint.id}">
                                Dispatch Repair Crew →
                              </button>
                            </div>
                          </div>

                        </div>
                      </td>
                    </tr>
                  ` : ''}
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Deferred Complaints This Cycle Panel -->
      <div class="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-2">
            <span class="text-base">⏳</span>
            <h3 class="text-sm font-bold uppercase tracking-wider text-amber-400">Deferred This Cycle (Resource Capacity Limits)</h3>
          </div>
          <span class="px-2 py-0.5 rounded text-[11px] font-mono bg-amber-500/10 text-amber-300 border border-amber-500/30">
            ${deferredList.length} deferred
          </span>
        </div>

        <p class="text-xs text-slate-400">
          Complaints that lost out on resource slots this cycle due to hard department budget ceilings, accompanied by auto-generated transparent justification.
        </p>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          ${deferredList.length === 0 ? `
            <div class="col-span-2 text-center py-6 text-slate-500 text-xs italic">
              All active complaints accommodated within current cycle crew capacities!
            </div>
          ` : deferredList.map(item => `
            <div class="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3.5 space-y-2">
              <div class="flex items-center justify-between">
                <span class="font-bold text-white text-xs truncate max-w-[240px]">${item.title}</span>
                <span class="text-[10px] font-mono text-amber-400 font-bold">Score: ${item.scoreData?.finalScore}</span>
              </div>
              <div class="text-[11px] text-amber-200/90 italic bg-amber-950/30 p-2 rounded-lg border border-amber-500/20">
                "${item.deferred_reason}"
              </div>
              <div class="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                <span>Sector: <b>${getSectorById(item.sector_id).name}</b></span>
                <span>Open: <b>${item.days_open} days</b></span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

    </div>
  `;
}

function getCategoryIcon(cat) {
  if (cat === "Water Pipeline") return "💧";
  if (cat === "Drainage") return "🌊";
  if (cat === "Potholes") return "🚧";
  return "💡";
}

function getCategoryBadgeClass(cat) {
  if (cat === "Water Pipeline") return "bg-blue-500/10 text-blue-400 border border-blue-500/30";
  if (cat === "Drainage") return "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30";
  if (cat === "Potholes") return "bg-amber-500/10 text-amber-400 border border-amber-500/30";
  return "bg-yellow-500/10 text-yellow-400 border border-yellow-500/30";
}
