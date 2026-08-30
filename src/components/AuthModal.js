// Municipal Officer Authentication Component (Login & Account Creation)
// Kopargaon Municipal Council (कोपरगाव नगर परिषद)

import { SECTORS } from "../data/sectors.js";

export function renderAuthModal(appState) {
  const isRegister = appState.authMode === "register";

  return `
    <div id="auth-modal" class="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div class="bg-slate-900 border border-slate-700 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden">
        
        <!-- Background Ambient Glow -->
        <div class="absolute -right-20 -top-20 w-64 h-64 bg-sky-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div class="absolute -left-20 -bottom-20 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <!-- Header -->
        <div class="flex items-start justify-between relative z-10">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-600 to-indigo-600 flex items-center justify-center text-white text-lg shadow-md">
              🏛️
            </div>
            <div>
              <h3 class="text-lg font-bold text-white leading-tight">
                ${isRegister ? 'Create Municipal Account' : 'Ward Officer Portal'}
              </h3>
              <p class="text-[11px] text-slate-400">कोपरगाव नगर परिषद • Authorized Access Only</p>
            </div>
          </div>
          <button id="close-auth-modal-btn" class="text-slate-400 hover:text-white text-lg transition-colors" title="Close">✕</button>
        </div>

        <p class="text-xs text-slate-300 leading-relaxed relative z-10">
          The Ward Officer Dashboard and Technician Dispatch controls are restricted to verified municipal council personnel.
        </p>

        <!-- Tabs: Login vs Register -->
        <div class="grid grid-cols-2 p-1 bg-slate-950 rounded-xl border border-slate-800 text-xs font-semibold relative z-10">
          <button id="auth-tab-login" class="py-2 rounded-lg transition-all ${!isRegister ? 'bg-sky-600 text-white shadow' : 'text-slate-400 hover:text-white'}">
            Officer Login
          </button>
          <button id="auth-tab-register" class="py-2 rounded-lg transition-all ${isRegister ? 'bg-sky-600 text-white shadow' : 'text-slate-400 hover:text-white'}">
            Create Account
          </button>
        </div>

        ${!isRegister ? `
          <!-- LOGIN FORM -->
          <form id="officer-login-form" class="space-y-4 text-xs relative z-10">
            <div>
              <label class="block font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Officer ID / Govt Email
              </label>
              <input type="text" id="login-email" value="officer.kopargaon@mahagov.in" required
                placeholder="e.g. officer@kopargaon.gov.in"
                class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 transition-all font-mono" />
            </div>

            <div>
              <div class="flex justify-between items-center mb-1">
                <label class="font-semibold text-slate-400 uppercase tracking-wider">Password</label>
                <span class="text-[10px] text-sky-400 cursor-pointer">Municipal SSO</span>
              </div>
              <input type="password" id="login-password" value="Kopargaon@2025" required
                class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 transition-all" />
            </div>

            <button type="submit" class="w-full py-3 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/30 transition-all text-xs">
              Authenticate & Open Dashboard →
            </button>

            <!-- Quick Demo 1-Click Login -->
            <div class="pt-2">
              <button type="button" id="quick-demo-login-btn" class="w-full py-2 bg-slate-800/80 hover:bg-slate-800 text-amber-300 hover:text-amber-200 border border-amber-500/30 rounded-xl font-medium transition-all text-[11px] flex items-center justify-center space-x-1.5">
                <span>⚡ 1-Click Demo Officer Login (Ward Officer S. Deshmukh)</span>
              </button>
            </div>
          </form>
        ` : `
          <!-- CREATE ACCOUNT FORM -->
          <form id="officer-register-form" class="space-y-3.5 text-xs relative z-10">
            <div>
              <label class="block font-semibold text-slate-400 uppercase tracking-wider mb-1">Full Officer Name</label>
              <input type="text" id="reg-name" placeholder="e.g. S. Deshmukh / सागर देशमुख" required
                class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-sky-500" />
            </div>

            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="block font-semibold text-slate-400 uppercase tracking-wider mb-1">Employee / Badge ID</label>
                <input type="text" id="reg-badge" placeholder="KMC-OFF-2025" required
                  class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-sky-500 uppercase" />
              </div>
              <div>
                <label class="block font-semibold text-slate-400 uppercase tracking-wider mb-1">Designation</label>
                <select id="reg-role" class="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-white focus:outline-none focus:border-sky-500">
                  <option value="Ward Officer">Ward Officer</option>
                  <option value="Chief Municipal Officer">Chief Officer (CO)</option>
                  <option value="Junior Engineer">Junior Engineer (JE)</option>
                  <option value="Sanitary Inspector">Sanitary Inspector</option>
                </select>
              </div>
            </div>

            <div>
              <label class="block font-semibold text-slate-400 uppercase tracking-wider mb-1">Assigned Kopargaon Ward</label>
              <select id="reg-ward" class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-sky-500">
                ${SECTORS.map(s => `
                  <option value="${s.id}">${s.name} (${s.marathiName})</option>
                `).join('')}
              </select>
            </div>

            <div>
              <label class="block font-semibold text-slate-400 uppercase tracking-wider mb-1">Govt Email Address</label>
              <input type="email" id="reg-email" placeholder="officer@kopargaon.gov.in" required
                class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-sky-500" />
            </div>

            <div>
              <label class="block font-semibold text-slate-400 uppercase tracking-wider mb-1">Password</label>
              <input type="password" id="reg-password" placeholder="••••••••" required minlength="6"
                class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-sky-500" />
            </div>

            <button type="submit" class="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/30 transition-all text-xs">
              Register Municipal Account & Access Dashboard →
            </button>
          </form>
        `}

        <div class="text-center pt-2 border-t border-slate-800/80 text-[11px] text-slate-500 relative z-10">
          Kopargaon Municipal Council • Cyber Security & Audit Compliance
        </div>

      </div>
    </div>
  `;
}
