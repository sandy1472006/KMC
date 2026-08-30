// Field Technician Work Order Console Component
// Kopargaon Municipal Council (कोपरगाव नगर परिषद)

import { getSectorById } from "../data/sectors.js";

export function renderTechnicianConsole(appState) {
  const user = appState.currentUser;
  if (!user || user.userType !== "technician") {
    return `
      <div class="max-w-4xl mx-auto py-12 text-center space-y-4">
        <div class="text-4xl">🔒</div>
        <h2 class="text-xl font-bold text-white">Technician Portal Access Required</h2>
        <p class="text-xs text-slate-400">Please log in as an assigned Field Technician to view your personalized work orders and task timelines.</p>
        <button id="tech-login-redirect-btn" class="px-5 py-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold shadow-lg transition-all">
          Open Technician Login →
        </button>
      </div>
    `;
  }

  const workerId = user.workerId;
  const myComplaints = appState.complaints.filter(c => c.assigned_worker_id === workerId);
  const activeJobs = myComplaints.filter(c => c.status !== "Resolved");
  const completedJobs = myComplaints.filter(c => c.status === "Resolved");

  return `
    <div class="space-y-8 py-4">
      
      <!-- Technician Header Banner -->
      <div class="bg-gradient-to-br from-slate-900 via-indigo-950/60 to-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div class="flex items-center space-x-4">
            <div class="w-14 h-14 rounded-2xl bg-gradient-to-tr ${user.badgeColor || 'from-sky-500/20 to-indigo-500/20 text-sky-400 border-sky-500/30'} border flex items-center justify-center text-2xl shadow-lg">
              ${user.icon || '👷'}
            </div>
            <div>
              <div class="flex items-center space-x-2">
                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  Field Authority Console
                </span>
                <span class="text-xs text-slate-400 font-mono">ID: ${user.workerId}</span>
              </div>
              <h1 class="text-2xl font-extrabold text-white mt-1">${user.name}</h1>
              <div class="text-xs text-slate-300 mt-0.5">
                ${user.department} Department • Vehicle: <span class="font-mono text-sky-300">${user.vehicle || 'MH-17 Utility'}</span>
              </div>
            </div>
          </div>

          <div class="flex items-center space-x-3 text-xs">
            <div class="bg-slate-950/80 border border-slate-800 rounded-2xl px-4 py-2.5 text-center">
              <div class="text-[10px] text-slate-400 uppercase font-medium">Pending Tasks</div>
              <div class="text-xl font-bold ${activeJobs.length > 0 ? 'text-amber-400' : 'text-slate-400'} font-mono mt-0.5">${activeJobs.length}</div>
            </div>
            <div class="bg-slate-950/80 border border-slate-800 rounded-2xl px-4 py-2.5 text-center">
              <div class="text-[10px] text-slate-400 uppercase font-medium">Completed</div>
              <div class="text-xl font-bold text-emerald-400 font-mono mt-0.5">${completedJobs.length}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Active Assigned Work Orders Section -->
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-base font-bold text-white">📋 My Active Work Orders & SLA Timelines</h2>
            <p class="text-xs text-slate-400">Allotted repair tasks assigned by Ward Officers with resolution deadlines.</p>
          </div>
          <span class="px-3 py-1 bg-slate-900 border border-slate-800 rounded-xl text-xs font-mono text-sky-400">
            ${activeJobs.length} Assigned Task${activeJobs.length !== 1 ? 's' : ''}
          </span>
        </div>

        ${activeJobs.length === 0 ? `
          <div class="bg-slate-900/60 border border-slate-800 rounded-3xl p-10 text-center space-y-2">
            <div class="text-3xl">☕</div>
            <h3 class="text-base font-bold text-white">No Pending Work Orders!</h3>
            <p class="text-xs text-slate-400">All assigned municipal repair jobs have been resolved and closed.</p>
          </div>
        ` : `
          <div class="grid grid-cols-1 gap-6">
            ${activeJobs.map((job, idx) => {
              const sector = getSectorById(job.sector_id);
              const scoreData = job.scoreData || {};
              const isInProgress = job.status === "In Progress";
              const isAssigned = job.status === "Assigned" || job.status === "Allocated" || job.status === "Pending";

              return `
                <div class="bg-slate-900 border ${isInProgress ? 'border-sky-500/40 ring-1 ring-sky-500/20' : 'border-slate-800'} rounded-3xl p-6 shadow-xl space-y-5 transition-all">
                  
                  <!-- Top Bar: Task Token & Status Badges -->
                  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
                    <div class="flex items-center space-x-3">
                      <span class="px-3 py-1 rounded-xl text-xs font-mono font-bold bg-sky-500/20 text-sky-300 border border-sky-500/40">
                        ${job.id}
                      </span>
                      <span class="px-2.5 py-1 rounded-xl text-xs font-semibold ${scoreData.badgeBg || 'bg-slate-800 text-white'}">
                        ${job.category} • Score ${scoreData.finalScore}
                      </span>
                    </div>

                    <div class="flex items-center space-x-2">
                      <span class="px-3 py-1 rounded-full text-xs font-bold ${isInProgress ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40 animate-pulse' : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'}">
                        ${isInProgress ? '⚡ Site Work In Progress' : '⏳ Awaiting Site Start'}
                      </span>
                    </div>
                  </div>

                  <!-- Main Grid: Photo + Details + Timeline SLA Box -->
                  <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    
                    <!-- Defect Photo -->
                    <div class="relative h-48 sm:h-52 rounded-2xl overflow-hidden bg-slate-950 border border-slate-800">
                      <img src="${job.image_url}" alt="${job.title}" class="w-full h-full object-cover" />
                      <div class="absolute bottom-2 left-2 right-2 p-2 rounded-xl bg-black/70 backdrop-blur-md text-[10px] font-mono text-slate-300 flex justify-between">
                        <span>📍 ${Number(job.lat).toFixed(4)}, ${Number(job.lng).toFixed(4)}</span>
                        <span>📅 ${job.date_reported}</span>
                      </div>
                    </div>

                    <!-- Defect Description & Location Info -->
                    <div class="space-y-3 lg:col-span-1">
                      <div>
                        <h3 class="text-base font-bold text-white">${job.title}</h3>
                        <div class="text-xs text-slate-400">${job.marathiTitle || ''}</div>
                      </div>

                      <div class="text-xs space-y-1.5 bg-slate-950/70 p-3 rounded-2xl border border-slate-800">
                        <div class="flex justify-between">
                          <span class="text-slate-400">Ward / Sector:</span>
                          <span class="font-bold text-slate-200">${sector.name}</span>
                        </div>
                        <div class="flex justify-between">
                          <span class="text-slate-400">Landmark:</span>
                          <span class="text-slate-300 truncate max-w-[150px]">${job.address_landmark || 'Kopargaon'}</span>
                        </div>
                        <div class="flex justify-between">
                          <span class="text-slate-400">Citizen Contact:</span>
                          <span class="font-mono text-sky-400">${job.citizen_phone || '+91 98221 55432'}</span>
                        </div>
                      </div>

                      <div class="text-[11px] text-slate-300 italic bg-slate-950/40 p-2 rounded-xl border border-slate-800/60">
                        "${scoreData.explanation || 'Prioritized for immediate municipal maintenance.'}"
                      </div>
                    </div>

                    <!-- SLA Timeline & Action Box (The Core Proof of Authority Execution!) -->
                    <div class="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between space-y-4">
                      <div class="space-y-2.5">
                        <div class="flex items-center justify-between">
                          <span class="text-[10px] font-bold text-sky-400 uppercase tracking-wider">⏱️ Resolution SLA Timeline</span>
                          <span class="text-[10px] font-mono text-emerald-400 font-bold">Target: 24-48 Hrs</span>
                        </div>

                        <div class="space-y-1.5 text-xs">
                          <div class="flex justify-between text-[11px]">
                            <span class="text-slate-400">Allotted Crew Hours:</span>
                            <span class="font-bold text-white font-mono">${job.resource_hours || 4} Hours</span>
                          </div>
                          <div class="flex justify-between text-[11px]">
                            <span class="text-slate-400">Target Deadline:</span>
                            <span class="font-bold text-amber-400 font-mono">Today, 06:00 PM</span>
                          </div>
                          <div class="flex justify-between text-[11px]">
                            <span class="text-slate-400">Current Phase:</span>
                            <span class="font-semibold ${isInProgress ? 'text-sky-400' : 'text-amber-400'}">${isInProgress ? 'Phase 2: Execution' : 'Phase 1: Mobilization'}</span>
                          </div>
                        </div>

                        <!-- Mini Step Tracker -->
                        <div class="w-full bg-slate-800 h-2 rounded-full overflow-hidden mt-2">
                          <div class="h-full ${isInProgress ? 'bg-gradient-to-r from-sky-500 to-indigo-500 w-2/3' : 'bg-amber-500 w-1/3'} rounded-full transition-all"></div>
                        </div>
                      </div>

                      <!-- Action Buttons for the Assigned Authority -->
                      <div class="space-y-2 pt-2 border-t border-slate-800">
                        ${!isInProgress ? `
                          <button class="start-work-btn w-full py-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl font-bold text-xs shadow-lg shadow-sky-600/30 transition-all flex items-center justify-center space-x-1.5"
                            data-id="${job.id}">
                            <span>▶️ Acknowledge & Start Site Repair</span>
                          </button>
                        ` : `
                          <button class="open-complete-modal-btn w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl font-bold text-xs shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center space-x-1.5"
                            data-id="${job.id}">
                            <span>✅ Upload Proof & Mark Resolved</span>
                          </button>
                        `}
                      </div>

                    </div>

                  </div>

                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>

      <!-- Completed Work Orders Archive -->
      ${completedJobs.length > 0 ? `
        <div class="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="text-sm font-bold uppercase tracking-wider text-slate-400">🎉 My Completed Tasks Archive</h2>
            <span class="text-xs font-mono text-emerald-400">${completedJobs.length} Closed</span>
          </div>

          <div class="divide-y divide-slate-800">
            ${completedJobs.map(job => `
              <div class="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div class="flex items-center space-x-3">
                  <div class="w-10 h-10 rounded-xl overflow-hidden bg-slate-950 border border-slate-800 flex-shrink-0">
                    <img src="${job.image_url}" class="w-full h-full object-cover" />
                  </div>
                  <div>
                    <div class="font-bold text-white">${job.title}</div>
                    <div class="text-[11px] text-slate-400 font-mono">${job.id} • ${getSectorById(job.sector_id).name}</div>
                  </div>
                </div>

                <div class="flex items-center space-x-3 text-right">
                  <div class="text-[11px] text-slate-400">
                    <span class="text-emerald-400 font-semibold">✓ Completed & Closed</span>
                    <div>${job.resolution_note || 'Site repair verified by technician.'}</div>
                  </div>
                  <button class="reopen-task-btn px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[10px]" data-id="${job.id}">
                    Reopen
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <!-- Resolution Completion Proof Modal -->
      <div id="complete-task-modal" class="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm hidden items-center justify-center p-4">
        <div class="bg-slate-900 border border-slate-700 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5">
          <div class="flex items-center justify-between border-b border-slate-800 pb-3">
            <div class="flex items-center space-x-2">
              <span class="text-xl">✅</span>
              <h3 class="text-base font-bold text-white">Submit Work Completion Proof</h3>
            </div>
            <button id="close-complete-modal-btn" class="text-slate-400 hover:text-white text-lg">✕</button>
          </div>

          <form id="complete-task-form" class="space-y-4 text-xs">
            <input type="hidden" id="complete-complaint-id" />

            <div>
              <label class="block font-semibold text-slate-400 uppercase tracking-wider mb-1">Technician / Authority Remarks</label>
              <textarea id="complete-remarks-input" rows="3" required placeholder="e.g. Pipeline joint welded with new PVC collar; water flow restored with zero leakage."
                class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-emerald-500 placeholder-slate-600"></textarea>
            </div>

            <div>
              <label class="block font-semibold text-slate-400 uppercase tracking-wider mb-1">Actual Crew Hours Spent</label>
              <input type="number" id="complete-hours-input" value="3.5" step="0.5" min="0.5" max="16" required
                class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-emerald-500" />
            </div>

            <div class="p-3 bg-emerald-950/30 border border-emerald-500/30 rounded-xl text-[11px] text-emerald-300 space-y-1">
              <div class="font-bold">✓ Immediate System Sync:</div>
              <div>Marking resolved will update the Ward Dashboard, citizen lookup status, and live GIS map in real-time.</div>
            </div>

            <div class="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
              <button type="button" id="cancel-complete-btn" class="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold">
                Cancel
              </button>
              <button type="submit" class="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold shadow-lg shadow-emerald-600/30">
                Confirm & Close Work Order
              </button>
            </div>
          </form>
        </div>
      </div>

    </div>
  `;
}
