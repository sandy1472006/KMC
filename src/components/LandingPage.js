// Landing / Home Page Component
// Kopargaon Municipal Council

export function renderLandingPage(appState) {
  const isMonsoon = appState.isMonsoonMode;
  const user = appState.currentUser;
  const stats = appState.allocationResults?.summaryStats || {
    totalComplaints: 3,
    allocatedCount: 3,
    deferredCount: 0,
    resolvedCount: 0
  };

  return `
    <div class="space-y-12 py-6">
      
      <!-- Hero Banner -->
      <div class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 p-8 sm:p-12 shadow-2xl text-white">
        <div class="absolute -right-20 -top-20 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div class="absolute -left-20 -bottom-20 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div class="relative z-10 max-w-3xl space-y-6">
          <div class="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-300 text-xs font-semibold">
            <span>🏛️ Kopargaon Municipal Council (कोपरगाव नगर परिषद)</span>
            <span class="w-1.5 h-1.5 rounded-full bg-sky-400"></span>
            <span>Civic Tech Platform</span>
          </div>

          <h1 class="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            Resource-Constrained <span class="bg-clip-text text-transparent bg-gradient-to-r from-sky-400 via-indigo-300 to-amber-300">Civic Decision Platform</span> for Kopargaon
          </h1>

          <p class="text-base sm:text-lg text-slate-300 leading-relaxed">
            Eliminating arbitrary political triage through mathematical priority scoring, capacity-aware repair crew dispatching, and complete audit transparency for every municipal decision.
          </p>

          <!-- 2 Main CTAs + Auth Guard -->
          <div class="flex flex-wrap gap-4 pt-2">
            <button class="cta-dashboard-btn px-6 py-3.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold shadow-lg shadow-sky-600/30 transition-all flex items-center space-x-2 text-sm sm:text-base">
              <span>📊 Open Ward Officer Dashboard</span>
              <span>${!user ? '🔒' : '→'}</span>
            </button>

            <button class="cta-citizen-btn px-6 py-3.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 hover:text-white font-bold border border-slate-700 transition-all flex items-center space-x-2 text-sm sm:text-base">
              <span>🔍 Check My Complaint Status</span>
            </button>

            <button class="cta-map-btn px-5 py-3.5 rounded-xl bg-slate-800/50 hover:bg-slate-700/60 text-slate-300 hover:text-white font-semibold border border-slate-700/50 transition-all flex items-center space-x-2 text-sm">
              <span>🗺️ Sector Priority Map</span>
            </button>
          </div>

          ${!user ? `
            <div class="pt-1 flex items-center space-x-2 text-xs text-slate-400">
              <span class="text-amber-400">ℹ️</span>
              <span>Ward Dashboard requires verified <b>Municipal Officer Login / Account</b>. Citizen portal remains public.</span>
            </div>
          ` : `
            <div class="pt-1 flex items-center space-x-2 text-xs text-emerald-400">
              <span>✓</span>
              <span>Logged in as <b>${user.name}</b> (${user.role} - ${user.ward || 'Kopargaon'})</span>
            </div>
          `}
        </div>

        <!-- Live Snapshot Metrics Card -->
        <div class="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-slate-800/80 pt-8">
          <div class="bg-slate-900/60 rounded-2xl p-4 border border-slate-800">
            <div class="text-xs text-slate-400 font-medium">Active Complaints</div>
            <div class="text-2xl sm:text-3xl font-extrabold text-white mt-1">${stats.totalComplaints}</div>
            <div class="text-[11px] text-sky-400 mt-0.5">Across 6 Kopargaon Wards</div>
          </div>

          <div class="bg-slate-900/60 rounded-2xl p-4 border border-slate-800">
            <div class="text-xs text-slate-400 font-medium">Allocated This Cycle</div>
            <div class="text-2xl sm:text-3xl font-extrabold text-emerald-400 mt-1">${stats.allocatedCount}</div>
            <div class="text-[11px] text-emerald-500/80 mt-0.5">Within repair capacity</div>
          </div>

          <div class="bg-slate-900/60 rounded-2xl p-4 border border-slate-800">
            <div class="text-xs text-slate-400 font-medium">Deferred With Rationale</div>
            <div class="text-2xl sm:text-3xl font-extrabold text-amber-400 mt-1">${stats.deferredCount}</div>
            <div class="text-[11px] text-amber-400/80 mt-0.5">Capacity constraint logged</div>
          </div>

          <div class="bg-slate-900/60 rounded-2xl p-4 border border-slate-800">
            <div class="text-xs text-slate-400 font-medium">Monsoon Mode</div>
            <div class="text-2xl sm:text-3xl font-extrabold ${isMonsoon ? 'text-indigo-400' : 'text-slate-500'} mt-1">
              ${isMonsoon ? 'ACTIVE 🌧️' : 'OFF ☀️'}
            </div>
            <div class="text-[11px] text-slate-400 mt-0.5">Godavari flood risk weighting</div>
          </div>
        </div>
      </div>

      <!-- Feature Grid -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div class="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-all space-y-3">
          <div class="w-12 h-12 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center text-xl font-bold border border-rose-500/20">
            ⚖️
          </div>
          <h3 class="text-lg font-bold text-white">Mathematical Triage Formula</h3>
          <p class="text-xs text-slate-300 leading-relaxed">
            Combines Issue Severity (65%) with Sector Infrastructure Score (35%) and a daily Aging Bonus (+0.1/day up to +2.0). Ensures life-threatening pipeline and drainage hazards beat cosmetic fixes.
          </p>
          <div class="font-mono text-[11px] bg-slate-950 p-2.5 rounded-lg text-slate-400 border border-slate-800">
            FinalScore = (Severity × 0.65) + (Sector × 0.35) + AgingBonus
          </div>
        </div>

        <div class="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-all space-y-3">
          <div class="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center text-xl font-bold border border-amber-500/20">
            ⏳
          </div>
          <h3 class="text-lg font-bold text-white">Greedy Resource Allocation</h3>
          <p class="text-xs text-slate-300 leading-relaxed">
            Allocates repair crews against hard departmental budget constraints (Road/Civil, Plumbing, Drainage, Electrical). Transparently explains why lower-ranked issues are deferred to the next cycle.
          </p>
          <div class="text-[11px] bg-slate-950 p-2.5 rounded-lg text-amber-300/90 border border-slate-800 italic">
            "Road crew capacity exhausted (16/16 hrs) after higher-priority repairs."
          </div>
        </div>

        <div class="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-all space-y-3">
          <div class="w-12 h-12 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center text-xl font-bold border border-sky-500/20">
            👷
          </div>
          <h3 class="text-lg font-bold text-white">Audited Worker Dispatch</h3>
          <p class="text-xs text-slate-300 leading-relaxed">
            Auto-suggests the best available technician based on trade, workload, and home ward proximity. Any manual officer override requires a logged reason to prevent favoritism.
          </p>
          <div class="text-[11px] bg-slate-950 p-2.5 rounded-lg text-sky-300/90 border border-slate-800">
            Suggested vs Assigned tracking with immutable audit trail.
          </div>
        </div>

      </div>

      <!-- Kopargaon Specific Context Section -->
      <div class="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 class="text-xl font-bold text-white">Kopargaon Localized Context & Ward Profiles</h2>
            <p class="text-xs text-slate-400 mt-1">Calibrated specifically for Kopargaon's topography, riverfront, and transit highways.</p>
          </div>
          <button class="cta-map-btn px-4 py-2 bg-sky-600/20 hover:bg-sky-600/30 text-sky-300 border border-sky-500/30 rounded-xl text-xs font-semibold transition-all">
            Explore 6 Kopargaon Wards on Map →
          </button>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div class="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-rose-400">🌊 Godavari Ghat Ward</span>
              <span class="text-[10px] px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 font-mono">Score: 8.30</span>
            </div>
            <p class="text-[11px] text-slate-400">Riverbanks, Bet Kopargaon bridge approach. Flood & drainage vulnerability bonus in Monsoon Mode.</p>
          </div>

          <div class="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-amber-400">🚛 NH-60 Highway Ward</span>
              <span class="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 font-mono">Score: 7.58</span>
            </div>
            <p class="text-[11px] text-slate-400">High heavy vehicle freight corridor. High traffic volume elevates pothole accident risk scoring.</p>
          </div>

          <div class="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-rose-400">🛍️ Station & Bazar Ward</span>
              <span class="text-[10px] px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 font-mono">Score: 8.55</span>
            </div>
            <p class="text-[11px] text-slate-400">Dense commercial heart, railway station road, daily vegetable market with high pedestrian footfall.</p>
          </div>

          <div class="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-amber-400">🎓 Sanjivani Road Ward</span>
              <span class="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 font-mono">Score: 7.65</span>
            </div>
            <p class="text-[11px] text-slate-400">Educational campus, hospitals, student hostels, and dense residential clusters.</p>
          </div>

          <div class="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-amber-400">🏭 MIDC Industrial Ward</span>
              <span class="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 font-mono">Score: 6.50</span>
            </div>
            <p class="text-[11px] text-slate-400">Manufacturing units, sugar factory supply lines, heavy pipeline pressure requirements.</p>
          </div>

          <div class="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-yellow-400">🛕 Shirdi Road Ward</span>
              <span class="text-[10px] px-2 py-0.5 rounded bg-yellow-500/10 text-yellow-400 font-mono">Score: 5.35</span>
            </div>
            <p class="text-[11px] text-slate-400">Southern gateway corridor leading toward Shirdi shrine, suburban housing developments.</p>
          </div>
        </div>
      </div>

    </div>
  `;
}
