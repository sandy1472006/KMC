// Top Navigation Header Component
// Kopargaon Municipal Council

export function renderNavbar(appState) {
  const isMonsoon = appState.isMonsoonMode;
  const user = appState.currentUser;
  const isTech = user && user.userType === "technician";

  return `
    <header class="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 text-white shadow-lg">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16">
          
          <!-- Logo & Branding -->
          <div class="flex items-center space-x-3 cursor-pointer" id="nav-brand-btn">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-600 via-indigo-600 to-amber-500 p-0.5 shadow-md flex items-center justify-center">
              <div class="w-full h-full bg-slate-900 rounded-[10px] flex items-center justify-center font-bold text-sky-400 text-lg">
                🏛️
              </div>
            </div>
            <div>
              <div class="flex items-center space-x-2">
                <span class="font-bold text-base tracking-tight text-white">Kopargaon Municipal Council</span>
                <span class="hidden sm:inline-block px-2 py-0.5 text-[10px] font-semibold bg-sky-500/20 text-sky-300 rounded-full border border-sky-500/30">
                  कोपरगाव नगर परिषद
                </span>
              </div>
              <p class="text-[11px] text-slate-400 hidden md:block">Resource-Constrained Civic Decision Platform</p>
            </div>
          </div>

          <!-- Navigation Links -->
          <nav class="hidden lg:flex items-center space-x-1">
            <button class="nav-item px-3 py-2 rounded-lg text-xs font-medium transition-all ${appState.currentView === 'home' ? 'bg-sky-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}" data-view="home">
              🏠 Home
            </button>
            
            ${isTech ? `
              <button class="nav-item px-3 py-2 rounded-lg text-xs font-bold transition-all bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md flex items-center space-x-1" data-view="technician">
                <span>👷 My Work Orders</span>
                <span class="px-1.5 py-0.2 bg-black/40 rounded-full text-[10px]">${appState.complaints.filter(c => c.assigned_worker_id === user.workerId && c.status !== 'Resolved').length}</span>
              </button>
            ` : ''}

            <button class="nav-item px-3 py-2 rounded-lg text-xs font-medium transition-all ${appState.currentView === 'dashboard' ? 'bg-sky-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}" data-view="dashboard">
              📊 Ward Dashboard ${!user ? '🔒' : ''}
            </button>
            <button class="nav-item px-3 py-2 rounded-lg text-xs font-medium transition-all ${appState.currentView === 'map' ? 'bg-sky-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}" data-view="map">
              🗺️ Sector Map
            </button>
            <button class="nav-item px-3 py-2 rounded-lg text-xs font-medium transition-all ${appState.currentView === 'workers' ? 'bg-sky-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}" data-view="workers">
              👷 Workers & Audit ${!user ? '🔒' : ''}
            </button>
            <button class="nav-item px-3 py-2 rounded-lg text-xs font-medium transition-all ${appState.currentView === 'citizen' ? 'bg-sky-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}" data-view="citizen">
              🔍 Citizen Lookup
            </button>
            <button class="nav-item px-3 py-2 rounded-lg text-xs font-medium transition-all ${appState.currentView === 'tagging' ? 'bg-sky-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}" data-view="tagging">
              📸 Ingest & QA Tool
            </button>
          </nav>

          <!-- Right Controls (User Profile / Login, Monsoon Toggle & Reset) -->
          <div class="flex items-center space-x-2 sm:space-x-3">
            
            <!-- Monsoon Mode Toggle Switch -->
            <button id="monsoon-toggle-btn" 
              title="Toggle Monsoon Mode (boosts Godavari riverbank flood vulnerability & drainage weighting)"
              class="flex items-center space-x-1.5 sm:space-x-2 px-2.5 sm:px-3 py-1.5 rounded-xl border transition-all text-xs font-medium ${isMonsoon ? 'bg-indigo-950/80 border-indigo-500 text-indigo-200 shadow-indigo-500/20 shadow-lg ring-2 ring-indigo-500/30' : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'}">
              <span class="${isMonsoon ? 'animate-bounce text-base' : 'text-slate-400'}">🌧️</span>
              <span class="hidden md:inline">Monsoon</span>
              <span class="px-1.5 py-0.5 text-[10px] font-bold rounded ${isMonsoon ? 'bg-indigo-500 text-white' : 'bg-slate-700 text-slate-400'}">
                ${isMonsoon ? 'ACTIVE' : 'OFF'}
              </span>
            </button>

            <!-- User Profile or Login Button -->
            ${user ? `
              <div class="flex items-center space-x-2 ${isTech ? 'bg-emerald-950/80 border-emerald-500/40 ring-1 ring-emerald-500/30' : 'bg-slate-800/90 border-slate-700'} border rounded-xl px-2.5 py-1 text-xs">
                <span class="w-6 h-6 rounded-lg ${isTech ? 'bg-emerald-500/20 text-emerald-400' : 'bg-sky-500/20 text-sky-400'} flex items-center justify-center font-bold text-xs">
                  ${user.icon || '👤'}
                </span>
                <div class="hidden sm:block text-left">
                  <div class="font-bold text-white text-[11px] leading-tight truncate max-w-[110px]">${user.name}</div>
                  <div class="text-[9px] ${isTech ? 'text-emerald-300' : 'text-slate-400'}">${user.role || (isTech ? user.department : 'Officer')}</div>
                </div>
                <button id="logout-btn" class="text-[10px] font-medium text-rose-400 hover:text-rose-300 ml-1 p-1 hover:bg-slate-700 rounded" title="Logout">
                  Logout
                </button>
              </div>
            ` : `
              <button id="open-auth-btn" class="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shadow-md transition-all">
                <span>🔐</span>
                <span>Portal Login</span>
              </button>
            `}

            <!-- Reset Demo State Button -->
            <button id="reset-state-btn" title="Reset dataset to initial Kopargaon demo state"
              class="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors text-xs">
              <span class="text-sm">🔄</span>
            </button>

            <!-- Mobile Hamburger Menu Button -->
            <div class="lg:hidden">
              <button id="mobile-menu-btn" class="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
                </svg>
              </button>
            </div>

          </div>

        </div>

        <!-- Mobile Navigation Menu Dropdown -->
        <div id="mobile-menu" class="hidden lg:hidden py-3 border-t border-slate-800 space-y-1">
          <button class="nav-item w-full text-left px-3 py-2 rounded-md text-sm font-medium ${appState.currentView === 'home' ? 'bg-sky-600 text-white' : 'text-slate-300'}" data-view="home">🏠 Home</button>
          ${isTech ? `
            <button class="nav-item w-full text-left px-3 py-2 rounded-md text-sm font-bold bg-emerald-600 text-white" data-view="technician">👷 My Work Orders (${appState.complaints.filter(c => c.assigned_worker_id === user.workerId && c.status !== 'Resolved').length})</button>
          ` : ''}
          <button class="nav-item w-full text-left px-3 py-2 rounded-md text-sm font-medium ${appState.currentView === 'dashboard' ? 'bg-sky-600 text-white' : 'text-slate-300'}" data-view="dashboard">📊 Ward Officer Dashboard ${!user ? '🔒' : ''}</button>
          <button class="nav-item w-full text-left px-3 py-2 rounded-md text-sm font-medium ${appState.currentView === 'map' ? 'bg-sky-600 text-white' : 'text-slate-300'}" data-view="map">🗺️ Sector Priority Map</button>
          <button class="nav-item w-full text-left px-3 py-2 rounded-md text-sm font-medium ${appState.currentView === 'workers' ? 'bg-sky-600 text-white' : 'text-slate-300'}" data-view="workers">👷 Worker Dispatch & Audit Log ${!user ? '🔒' : ''}</button>
          <button class="nav-item w-full text-left px-3 py-2 rounded-md text-sm font-medium ${appState.currentView === 'citizen' ? 'bg-sky-600 text-white' : 'text-slate-300'}" data-view="citizen">🔍 Citizen Status Lookup</button>
          <button class="nav-item w-full text-left px-3 py-2 rounded-md text-sm font-medium ${appState.currentView === 'tagging' ? 'bg-sky-600 text-white' : 'text-slate-300'}" data-view="tagging">📸 Ingest & QA Tool</button>
        </div>

      </div>
    </header>
  `;
}
