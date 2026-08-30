// Worker Assignment & Audit Trail Panel Component
// Kopargaon Municipal Council

import { getSectorById } from "../data/sectors.js";
import { suggestWorkerForComplaint } from "../algorithms/workerSuggestion.js";

export function renderWorkerPanel(appState) {
  const { workers = [], complaints = [], assignmentLogs = [] } = appState;

  // Find top unresolved complaint that has an allocated resource slot and is not yet assigned
  const unassignedAllocated = complaints.filter(c => 
    (c.allocation_status === "Allocated" || c.status === "Allocated" || c.status === "Pending") && 
    !c.assigned_worker_id &&
    c.status !== "Resolved" &&
    c.allocation_status !== "Deferred"
  );

  const topComplaint = unassignedAllocated.length > 0 ? unassignedAllocated[0] : complaints.find(c => c.status !== "Resolved" && !c.assigned_worker_id);

  let suggestionData = null;
  if (topComplaint) {
    suggestionData = suggestWorkerForComplaint(topComplaint, workers);
  }

  return `
    <div class="space-y-8 py-4">
      
      <!-- Panel Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div class="flex items-center space-x-2">
            <h1 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Worker Dispatch & Accountable Audit Trail</h1>
            <span class="px-2.5 py-1 text-xs font-semibold bg-indigo-500/20 text-indigo-300 rounded-lg border border-indigo-500/30">
              Anti-Favoritism USP
            </span>
          </div>
          <p class="text-xs sm:text-sm text-slate-400 mt-1">
            Algorithmic worker suggestions based on department, workload, and home ward proximity, with mandatory logged override justifications.
          </p>
        </div>

        <div class="flex items-center space-x-3 text-xs">
          <span class="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300">
            Available: <b class="text-emerald-400">${workers.filter(w => w.status === 'Free').length}</b>
          </span>
          <span class="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300">
            Busy: <b class="text-amber-400">${workers.filter(w => w.status === 'Busy').length}</b>
          </span>
          <span class="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300">
            Leave: <b class="text-slate-500">${workers.filter(w => w.status === 'Leave').length}</b>
          </span>
        </div>
      </div>

      <!-- Top Dispatch Recommendation Card -->
      ${topComplaint && suggestionData && suggestionData.suggestedWorker ? `
        <div class="bg-gradient-to-br from-slate-900 via-indigo-950/40 to-slate-900 border-2 border-indigo-500/40 rounded-3xl p-6 shadow-2xl space-y-5 relative overflow-hidden">
          <div class="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div class="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 text-xs font-bold mb-2">
                <span>⚡ Next Priority Job In Line</span>
                <span>•</span>
                <span class="font-mono">${topComplaint.id}</span>
              </div>
              <h2 class="text-xl font-bold text-white">${topComplaint.title}</h2>
              <div class="flex items-center space-x-3 text-xs text-slate-300 mt-1">
                <span>Category: <b>${topComplaint.category}</b></span>
                <span>•</span>
                <span>Ward: <b>${getSectorById(topComplaint.sector_id).name}</b></span>
                <span>•</span>
                <span>Score: <b class="text-rose-400 font-mono">${topComplaint.scoreData?.finalScore}</b></span>
              </div>
            </div>

            <!-- Auto-Suggestion Pill -->
            <div class="bg-slate-900/90 border border-indigo-500/30 rounded-2xl p-4 md:max-w-md space-y-2">
              <div class="flex items-center justify-between">
                <span class="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">🤖 Algorithmic Suggestion</span>
                <span class="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  Best Fit Score: ${suggestionData.score}
                </span>
              </div>
              <p class="text-xs text-slate-200 font-medium leading-relaxed">
                "${suggestionData.reason}"
              </p>
            </div>
          </div>

          <!-- Suggested Worker Profile (Clean Badge, No Face Photo) & Action Buttons -->
          <div class="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div class="flex items-center space-x-3">
              <div class="w-12 h-12 rounded-2xl bg-gradient-to-tr ${suggestionData.suggestedWorker.badgeColor || 'from-sky-500/20 to-indigo-500/20 text-sky-400 border-sky-500/30'} border flex items-center justify-center text-xl shadow-md">
                ${suggestionData.suggestedWorker.icon || '👷'}
              </div>
              <div>
                <div class="flex items-center space-x-2">
                  <span class="font-bold text-white text-sm">${suggestionData.suggestedWorker.name}</span>
                  <span class="text-xs text-slate-400">(${suggestionData.suggestedWorker.marathiName})</span>
                </div>
                <div class="text-xs text-slate-400 mt-0.5">
                  ${suggestionData.suggestedWorker.department} Dept • Home: ${getSectorById(suggestionData.suggestedWorker.home_sector_id).name}
                </div>
              </div>
            </div>

            <div class="flex items-center space-x-3">
              <button id="accept-suggestion-btn" 
                data-complaint-id="${topComplaint.id}" 
                data-worker-id="${suggestionData.suggestedWorker.id}"
                data-suggested-id="${suggestionData.suggestedWorker.id}"
                class="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-600/30 transition-all flex items-center space-x-1.5">
                <span>✓ Accept Algorithmic Suggestion</span>
              </button>

              <button id="open-override-modal-btn" 
                data-complaint-id="${topComplaint.id}"
                data-suggested-id="${suggestionData.suggestedWorker.id}"
                class="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-amber-300 hover:text-amber-200 border border-amber-500/40 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5">
                <span>⚠️ Manual Override (Requires Log)</span>
              </button>
            </div>
          </div>

        </div>
      ` : `
        <div class="bg-slate-900/60 border border-slate-800 rounded-3xl p-8 text-center space-y-2">
          <div class="text-3xl">🎉</div>
          <h3 class="text-base font-bold text-white">All High Priority Complaints Dispatched!</h3>
          <p class="text-xs text-slate-400">All allocated maintenance slots have been assigned to technicians for this cycle.</p>
        </div>
      `}

      <!-- Municipal Worker Roster Grid (Badges Only, No Faces) -->
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-sm font-bold uppercase tracking-wider text-slate-400">Municipal Repair Crew Roster (Kopargaon)</h2>
          <span class="text-xs text-slate-500">${workers.length} registered technicians</span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          ${workers.map(w => {
            const isFree = w.status === "Free";
            const isBusy = w.status === "Busy";
            const homeSector = getSectorById(w.home_sector_id);

            return `
              <div class="bg-slate-900/80 border ${isFree ? 'border-slate-800 hover:border-slate-700' : 'border-slate-800/60 opacity-90'} rounded-2xl p-4 space-y-3 transition-all">
                <div class="flex items-start justify-between">
                  <div class="flex items-center space-x-3">
                    <div class="w-10 h-10 rounded-xl bg-gradient-to-tr ${w.badgeColor || 'from-sky-500/20 to-indigo-500/20 text-sky-400 border-sky-500/30'} border flex items-center justify-center text-lg shadow-sm">
                      ${w.icon || '👷'}
                    </div>
                    <div>
                      <div class="font-bold text-white text-xs leading-tight">${w.name}</div>
                      <div class="text-[11px] text-slate-400">${w.marathiName}</div>
                    </div>
                  </div>
                  <span class="px-2 py-0.5 rounded text-[10px] font-bold ${isFree ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : isBusy ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' : 'bg-slate-800 text-slate-500'}">
                    ${w.status}
                  </span>
                </div>

                <div class="text-xs space-y-1 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80">
                  <div class="flex justify-between">
                    <span class="text-slate-400">Trade / Dept:</span>
                    <span class="font-medium text-sky-400">${w.department}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-slate-400">Active Jobs:</span>
                    <span class="font-medium ${w.active_job_count === 0 ? 'text-emerald-400' : 'text-amber-400'} font-mono">${w.active_job_count}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-slate-400">Home Ward:</span>
                    <span class="font-medium text-slate-200 truncate max-w-[120px]">${homeSector.name}</span>
                  </div>
                </div>

                <div class="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                  <span class="truncate max-w-[140px] text-[10px]">${w.vehicle}</span>
                  <span class="font-mono text-[10px] text-slate-500">${w.phone}</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Assignment Log & Override Audit Trail -->
      <div class="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
          <div>
            <div class="flex items-center space-x-2">
              <span class="text-base">📜</span>
              <h2 class="text-base font-bold text-white">Immutable Assignment & Override Audit Trail</h2>
            </div>
            <p class="text-xs text-slate-400 mt-0.5">
              Tracks suggested vs actual dispatch decisions with logged reasons (Anti-Corruption / Transparency log).
            </p>
          </div>
          <span class="text-xs font-mono px-3 py-1 bg-slate-950 text-slate-300 rounded-xl border border-slate-800">
            ${assignmentLogs.length} logged events
          </span>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-slate-950/80 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800">
                <th class="py-3 px-3">Timestamp</th>
                <th class="py-3 px-3">Complaint</th>
                <th class="py-3 px-3">Suggested Worker</th>
                <th class="py-3 px-3">Actual Assigned</th>
                <th class="py-3 px-3">Decision Mode</th>
                <th class="py-3 px-3">Override Reason / Justification</th>
                <th class="py-3 px-3">Officer</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/80">
              ${assignmentLogs.length === 0 ? `
                <tr>
                  <td colspan="7" class="text-center py-8 text-slate-500 italic">
                    No dispatch actions recorded yet this cycle. Assign a technician above to generate the first audit log.
                  </td>
                </tr>
              ` : assignmentLogs.map(log => {
                const isOverride = log.type === "OVERRIDE";
                return `
                  <tr class="hover:bg-slate-800/40 transition-colors">
                    <td class="py-3 px-3 text-slate-400 font-mono text-[11px] whitespace-nowrap">${log.timestamp}</td>
                    <td class="py-3 px-3">
                      <div class="font-bold text-white">${log.complaintTitle}</div>
                      <div class="text-[10px] text-slate-400 font-mono">${log.complaintId}</div>
                    </td>
                    <td class="py-3 px-3 font-medium text-slate-300">${log.suggestedWorkerName}</td>
                    <td class="py-3 px-3 font-bold ${isOverride ? 'text-amber-400' : 'text-emerald-400'}">${log.assignedWorkerName}</td>
                    <td class="py-3 px-3">
                      <span class="px-2 py-0.5 rounded text-[10px] font-bold ${isOverride ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'}">
                        ${isOverride ? '⚠️ OVERRIDDEN' : '✓ AUTO-ACCEPTED'}
                      </span>
                    </td>
                    <td class="py-3 px-3 text-slate-300 italic max-w-xs">
                      "${log.reason}"
                    </td>
                    <td class="py-3 px-3 font-mono text-slate-400 text-[11px]">${log.officerId || 'Ward Officer #1'}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Override Modal -->
      <div id="override-modal" class="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm hidden items-center justify-center p-4">
        <div class="bg-slate-900 border border-slate-700 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5">
          <div class="flex items-center justify-between border-b border-slate-800 pb-3">
            <div class="flex items-center space-x-2">
              <span class="text-xl">⚠️</span>
              <h3 class="text-base font-bold text-white">Manual Worker Override</h3>
            </div>
            <button id="close-override-modal-btn" class="text-slate-400 hover:text-white text-lg">✕</button>
          </div>

          <p class="text-xs text-slate-300 leading-relaxed">
            Overriding the algorithm's recommendation requires a mandatory justification reason to prevent municipal bias and maintain the public audit log.
          </p>

          <form id="override-form" class="space-y-4 text-xs">
            <input type="hidden" id="override-complaint-id" />
            <input type="hidden" id="override-suggested-id" />

            <div>
              <label class="block font-semibold text-slate-400 uppercase tracking-wider mb-1">Select Alternate Worker</label>
              <select id="override-worker-select" class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-amber-500">
                ${workers.map(w => `
                  <option value="${w.id}">
                    ${w.name} (${w.department} - ${w.status}, ${w.active_job_count} active jobs)
                  </option>
                `).join('')}
              </select>
            </div>

            <div>
              <label class="block font-semibold text-slate-400 uppercase tracking-wider mb-1">Ward Officer Name / Badge ID</label>
              <input type="text" id="override-officer-id" value="S. Deshmukh (Ward Officer - Kopargaon Central)" required
                class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-amber-500" />
            </div>

            <div>
              <label class="block font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Mandatory Override Justification Reason <span class="text-rose-400">*</span>
              </label>
              <textarea id="override-reason-input" rows="3" required placeholder="e.g. Ramesh is deployed on high-voltage substation outage; assigning Sunil Patil due to critical commercial priority..."
                class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-amber-500 placeholder-slate-600"></textarea>
            </div>

            <div class="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
              <button type="button" id="cancel-override-btn" class="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold">
                Cancel
              </button>
              <button type="submit" class="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-bold shadow-lg shadow-amber-600/30">
                Confirm & Log Override
              </button>
            </div>
          </form>
        </div>
      </div>

    </div>
  `;
}
