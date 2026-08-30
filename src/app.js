// Main Application Controller & State Engine with Officer Authentication
// Kopargaon Municipal Council (कोपरगाव नगर परिषद)

import { INITIAL_COMPLAINTS } from "./data/initialComplaints.js";
import { INITIAL_WORKERS, getWorkerById } from "./data/workers.js";
import { INITIAL_RESOURCE_POOLS } from "./data/resourcePools.js";
import { SECTORS, getSectorById } from "./data/sectors.js";
import { calculateComplaintScore } from "./algorithms/priorityScoring.js";
import { runResourceAllocation } from "./algorithms/resourceAllocation.js";
import { suggestWorkerForComplaint } from "./algorithms/workerSuggestion.js";
import { detectSectorForPoint } from "./algorithms/geoUtils.js";
import { validateImageClarity } from "./utils/imageValidator.js";

import { renderNavbar } from "./components/Navbar.js";
import { renderLandingPage } from "./components/LandingPage.js";
import { renderWardDashboard } from "./components/WardDashboard.js";
import { renderSectorMap, initSectorMap } from "./components/SectorMap.js";
import { renderWorkerPanel } from "./components/WorkerPanel.js";
import { renderCitizenLookup } from "./components/CitizenLookup.js";
import { renderDataTaggingTool, initTaggerMap } from "./components/DataTaggingTool.js";
import { renderTechnicianConsole } from "./components/TechnicianConsole.js";
import { renderAuthModal } from "./components/AuthModal.js";
import { HoverPreview } from "./components/HoverPreview.js";

class KopargaonCivicApp {
  constructor() {
    this.hoverPreview = new HoverPreview();
    this.state = this.loadInitialState();
    this.recalculateAll();
  }

  loadInitialState() {
    let savedUser = null;
    try {
      const userStr = localStorage.getItem("kopargaon_current_user_v4");
      if (userStr) savedUser = JSON.parse(userStr);
    } catch (e) {}

    const saved = localStorage.getItem("kopargaon_civic_state_v4");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          currentView: parsed.currentView || "home",
          isMonsoonMode: !!parsed.isMonsoonMode,
          complaints: parsed.complaints || JSON.parse(JSON.stringify(INITIAL_COMPLAINTS)),
          workers: parsed.workers || JSON.parse(JSON.stringify(INITIAL_WORKERS)),
          assignmentLogs: parsed.assignmentLogs || this.getDefaultLogs(),
          currentUser: savedUser,
          showAuthModal: false,
          authMode: "officer",
          pendingView: "dashboard",
          filterCategory: "All",
          filterSector: "All",
          filterStatus: "All",
          searchQuery: "",
          searchedCitizenId: "KPG-2025-081",
          expandedComplaintId: null
        };
      } catch (e) {
        console.warn("Failed to parse saved state, using default:", e);
      }
    }

    // Default seed with one pre-assigned job to Prakash Jadhav so technician portal can be tested immediately
    const initialComplaints = JSON.parse(JSON.stringify(INITIAL_COMPLAINTS));
    if (initialComplaints.length > 0) {
      initialComplaints[0].assigned_worker_id = "w_07";
      initialComplaints[0].status = "In Progress";
    }

    return {
      currentView: "home",
      isMonsoonMode: false,
      complaints: initialComplaints,
      workers: JSON.parse(JSON.stringify(INITIAL_WORKERS)),
      assignmentLogs: this.getDefaultLogs(),
      currentUser: savedUser,
      showAuthModal: false,
      authMode: "officer",
      pendingView: "dashboard",
      filterCategory: "All",
      filterSector: "All",
      filterStatus: "All",
      searchQuery: "",
      searchedCitizenId: "KPG-2025-081",
      expandedComplaintId: null
    };
  }

  getDefaultLogs() {
    return [
      {
        id: "log-001",
        timestamp: "2025-05-29 12:00 PM",
        complaintId: "KPG-2025-081",
        complaintTitle: "Water leakage through drainage",
        suggestedWorkerId: "w_07",
        suggestedWorkerName: "Prakash Jadhav",
        assignedWorkerId: "w_07",
        assignedWorkerName: "Prakash Jadhav",
        type: "AUTO_ACCEPTED",
        reason: "Auto-suggested: Prakash Jadhav — Drainage Lead, Free, Home sector matches Godavari Ghat Ward.",
        officerId: "Ward Officer S. Deshmukh"
      }
    ];
  }

  saveState() {
    try {
      localStorage.setItem("kopargaon_civic_state_v4", JSON.stringify({
        currentView: this.state.currentView,
        isMonsoonMode: this.state.isMonsoonMode,
        complaints: this.state.complaints,
        workers: this.state.workers,
        assignmentLogs: this.state.assignmentLogs
      }));
      if (this.state.currentUser) {
        localStorage.setItem("kopargaon_current_user_v4", JSON.stringify(this.state.currentUser));
      } else {
        localStorage.removeItem("kopargaon_current_user_v4");
      }
    } catch (e) {
      console.warn("Storage quota warning:", e);
    }
  }

  recalculateAll() {
    const scoredComplaints = this.state.complaints.map(complaint => {
      const scoreData = calculateComplaintScore(complaint, this.state.isMonsoonMode);
      return {
        ...complaint,
        scoreData,
        final_priority_score: scoreData.finalScore
      };
    });

    scoredComplaints.sort((a, b) => b.scoreData.finalScore - a.scoreData.finalScore);

    const allocationResults = runResourceAllocation(scoredComplaints);

    this.state.complaints = allocationResults.allocatedComplaints;
    this.state.resourcePools = allocationResults.updatedPools;
    this.state.deferredList = allocationResults.deferredList;
    this.state.allocationResults = allocationResults;

    this.saveState();
  }

  render() {
    const root = document.getElementById("app-root");
    if (!root) return;

    let mainContentHtml = "";
    switch (this.state.currentView) {
      case "technician":
        mainContentHtml = renderTechnicianConsole(this.state);
        break;
      case "dashboard":
        mainContentHtml = renderWardDashboard(this.state);
        break;
      case "map":
        mainContentHtml = renderSectorMap(this.state);
        break;
      case "workers":
        mainContentHtml = renderWorkerPanel(this.state);
        break;
      case "citizen":
        mainContentHtml = renderCitizenLookup(this.state, this.state.searchedCitizenId);
        break;
      case "tagging":
        mainContentHtml = renderDataTaggingTool(this.state);
        break;
      case "home":
      default:
        mainContentHtml = renderLandingPage(this.state);
        break;
    }

    const authModalHtml = this.state.showAuthModal ? renderAuthModal(this.state) : "";

    root.innerHTML = `
      <div class="min-h-screen flex flex-col bg-slate-950 text-slate-100 font-sans selection:bg-sky-500 selection:text-white">
        ${renderNavbar(this.state)}
        <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4">
          ${mainContentHtml}
        </main>
        <footer class="border-t border-slate-900 bg-slate-950 text-slate-500 text-xs py-6 mt-12">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div class="flex items-center space-x-2">
              <span class="font-bold text-slate-300">Kopargaon Municipal Council</span>
              <span>•</span>
              <span>Civic Priority & Resource Allocation Platform</span>
            </div>
            <div class="text-[11px] text-slate-400">
              Built for Kopargaon (Godavari Ghat, NH-60, Sanjivani Road, Bazar, MIDC, Shirdi Road)
            </div>
          </div>
        </footer>
        ${authModalHtml}
      </div>
    `;

    this.bindEvents();

    if (this.state.currentView === "map") {
      requestAnimationFrame(() => initSectorMap(this.state));
    } else if (this.state.currentView === "tagging") {
      requestAnimationFrame(() => initTaggerMap(this.state));
    }
  }

  bindEvents() {
    document.querySelectorAll(".nav-item").forEach(btn => {
      btn.onclick = (e) => {
        const view = btn.dataset.view;
        if (view) this.navigateTo(view);
      };
    });

    const brandBtn = document.getElementById("nav-brand-btn");
    if (brandBtn) brandBtn.onclick = () => this.navigateTo("home");

    document.querySelectorAll(".cta-dashboard-btn").forEach(b => b.onclick = () => this.navigateTo("dashboard"));
    document.querySelectorAll(".cta-citizen-btn").forEach(b => b.onclick = () => this.navigateTo("citizen"));
    document.querySelectorAll(".cta-map-btn").forEach(b => b.onclick = () => this.navigateTo("map"));

    const monsoonBtn = document.getElementById("monsoon-toggle-btn");
    if (monsoonBtn) {
      monsoonBtn.onclick = () => {
        this.state.isMonsoonMode = !this.state.isMonsoonMode;
        this.recalculateAll();
        this.render();
      };
    }

    const resetBtn = document.getElementById("reset-state-btn");
    if (resetBtn) {
      resetBtn.onclick = () => {
        if (confirm("Reset to clean Kopargaon civic state?")) {
          localStorage.removeItem("kopargaon_civic_state_v3");
          localStorage.removeItem("kopargaon_civic_state_v2");
          localStorage.removeItem("kopargaon_civic_state_v1");
          this.state = this.loadInitialState();
          this.recalculateAll();
          this.render();
        }
      };
    }

    const mobileMenuBtn = document.getElementById("mobile-menu-btn");
    const mobileMenu = document.getElementById("mobile-menu");
    if (mobileMenuBtn && mobileMenu) {
      mobileMenuBtn.onclick = () => {
        mobileMenu.classList.toggle("hidden");
      };
    }

    const openAuthBtn = document.getElementById("open-auth-btn");
    if (openAuthBtn) {
      openAuthBtn.onclick = () => {
        this.state.showAuthModal = true;
        this.state.authMode = "officer";
        this.render();
      };
    }

    const logoutBtn = document.getElementById("logout-btn");
    if (logoutBtn) {
      logoutBtn.onclick = () => {
        this.state.currentUser = null;
        this.saveState();
        alert("Logged out of session.");
        this.navigateTo("home");
      };
    }

    const techLoginRedirect = document.getElementById("tech-login-redirect-btn");
    if (techLoginRedirect) {
      techLoginRedirect.onclick = () => {
        this.state.showAuthModal = true;
        this.state.authMode = "technician";
        this.render();
      };
    }

    // Auth Modal Handlers
    this.bindAuthEvents();
    this.bindTechnicianConsoleEvents();

    document.querySelectorAll(".complaint-thumb-container").forEach(el => {
      const id = el.dataset.id;
      const complaint = this.state.complaints.find(c => c.id === id);
      el.onmouseenter = (e) => this.hoverPreview.show(complaint, e);
      el.onmousemove = (e) => this.hoverPreview.position(e);
      el.onmouseleave = () => this.hoverPreview.hide();
    });

    this.bindDashboardEvents();
    this.bindWorkerEvents();
    this.bindCitizenEvents();
    this.bindTaggingEvents();
  }

  bindAuthEvents() {
    const closeAuthBtn = document.getElementById("close-auth-modal-btn");
    if (closeAuthBtn) {
      closeAuthBtn.onclick = () => {
        this.state.showAuthModal = false;
        this.render();
      };
    }

    const tabOfficer = document.getElementById("auth-tab-officer");
    const tabTech = document.getElementById("auth-tab-tech");
    const tabRegister = document.getElementById("auth-tab-register");

    if (tabOfficer) {
      tabOfficer.onclick = () => {
        this.state.authMode = "officer";
        this.render();
      };
    }
    if (tabTech) {
      tabTech.onclick = () => {
        this.state.authMode = "technician";
        this.render();
      };
    }
    if (tabRegister) {
      tabRegister.onclick = () => {
        this.state.authMode = "register";
        this.render();
      };
    }

    // 1-Click Technician Selection Login
    document.querySelectorAll(".tech-select-btn").forEach(btn => {
      btn.onclick = () => {
        const workerId = btn.dataset.id;
        const worker = getWorkerById(workerId);
        if (worker) {
          this.state.currentUser = {
            userType: "technician",
            workerId: worker.id,
            name: worker.name,
            marathiName: worker.marathiName,
            department: worker.department,
            icon: worker.icon,
            badgeColor: worker.badgeColor,
            vehicle: worker.vehicle
          };
          this.state.showAuthModal = false;
          this.saveState();
          this.navigateTo("technician");
        }
      };
    });

    // 1-Click Demo Officer Login
    const quickDemoBtn = document.getElementById("quick-demo-login-btn");
    if (quickDemoBtn) {
      quickDemoBtn.onclick = () => {
        this.state.currentUser = {
          userType: "officer",
          name: "S. Deshmukh",
          role: "Ward Officer",
          badgeId: "KMC-WARD-04",
          ward: "Godavari Ghat Ward",
          email: "officer.kopargaon@mahagov.in"
        };
        this.state.showAuthModal = false;
        this.saveState();
        this.navigateTo(this.state.pendingView || "dashboard");
      };
    }

    // Officer Login Form Submit
    const loginForm = document.getElementById("officer-login-form");
    if (loginForm) {
      loginForm.onsubmit = (e) => {
        e.preventDefault();
        const email = document.getElementById("login-email").value;
        const namePart = email.split('@')[0].replace('.', ' ');
        const formattedName = namePart.charAt(0).toUpperCase() + namePart.slice(1);

        this.state.currentUser = {
          userType: "officer",
          name: formattedName || "S. Deshmukh",
          role: "Ward Officer",
          badgeId: "KMC-OFF-2025",
          ward: "Kopargaon Municipal Ward",
          email: email
        };
        this.state.showAuthModal = false;
        this.saveState();
        this.navigateTo(this.state.pendingView || "dashboard");
      };
    }

    // Register Form Submit
    const regForm = document.getElementById("officer-register-form");
    if (regForm) {
      regForm.onsubmit = (e) => {
        e.preventDefault();
        const name = document.getElementById("reg-name").value;
        const badge = document.getElementById("reg-badge").value;
        const role = document.getElementById("reg-role").value;
        const wardId = document.getElementById("reg-ward").value;
        const email = document.getElementById("reg-email").value;
        const sector = getSectorById(wardId);

        this.state.currentUser = {
          userType: "officer",
          name: name,
          role: role,
          badgeId: badge,
          ward: sector.name,
          email: email
        };
        this.state.showAuthModal = false;
        this.saveState();
        alert(`Account created successfully for ${name} (${role})! Opening Ward Dashboard.`);
        this.navigateTo(this.state.pendingView || "dashboard");
      };
    }
  }

  bindTechnicianConsoleEvents() {
    // Start Work Order
    document.querySelectorAll(".start-work-btn").forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.id;
        const c = this.state.complaints.find(x => x.id === id);
        if (c) {
          c.status = "In Progress";
          const now = new Date();
          const timestamp = now.toLocaleDateString('en-GB') + " " + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

          this.state.assignmentLogs.unshift({
            id: `log-${Date.now()}`,
            timestamp,
            complaintId: c.id,
            complaintTitle: c.title,
            suggestedWorkerId: c.assigned_worker_id,
            suggestedWorkerName: this.state.currentUser?.name || "Technician",
            assignedWorkerId: c.assigned_worker_id,
            assignedWorkerName: this.state.currentUser?.name || "Technician",
            type: "SITE_STARTED",
            reason: `Field Technician acknowledged task and initiated on-site repair at ${timestamp}.`,
            officerId: `${this.state.currentUser?.name} (Field Authority)`
          });

          this.recalculateAll();
          this.render();
        }
      };
    });

    // Open Complete Modal
    document.querySelectorAll(".open-complete-modal-btn").forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.id;
        const modal = document.getElementById("complete-task-modal");
        const idInput = document.getElementById("complete-complaint-id");
        if (modal && idInput) {
          idInput.value = id;
          modal.classList.remove("hidden");
          modal.classList.add("flex");
        }
      };
    });

    const closeCompleteBtn = document.getElementById("close-complete-modal-btn");
    const cancelCompleteBtn = document.getElementById("cancel-complete-btn");
    const hideCompleteModal = () => {
      const modal = document.getElementById("complete-task-modal");
      if (modal) {
        modal.classList.add("hidden");
        modal.classList.remove("flex");
      }
    };
    if (closeCompleteBtn) closeCompleteBtn.onclick = hideCompleteModal;
    if (cancelCompleteBtn) cancelCompleteBtn.onclick = hideCompleteModal;

    // Complete Task Form Submit
    const completeForm = document.getElementById("complete-task-form");
    if (completeForm) {
      completeForm.onsubmit = (e) => {
        e.preventDefault();
        const id = document.getElementById("complete-complaint-id").value;
        const remarks = document.getElementById("complete-remarks-input").value;
        const hours = document.getElementById("complete-hours-input").value;

        const c = this.state.complaints.find(x => x.id === id);
        if (c) {
          c.status = "Resolved";
          c.resolution_note = remarks;
          c.resolution_hours = hours;
          c.resolved_at = new Date().toLocaleDateString('en-GB') + " " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

          const w = this.state.workers.find(x => x.id === c.assigned_worker_id);
          if (w) {
            w.active_job_count = Math.max(0, w.active_job_count - 1);
            if (w.active_job_count === 0) w.status = "Free";
          }

          const now = new Date();
          const timestamp = now.toLocaleDateString('en-GB') + " " + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

          this.state.assignmentLogs.unshift({
            id: `log-${Date.now()}`,
            timestamp,
            complaintId: c.id,
            complaintTitle: c.title,
            suggestedWorkerId: c.assigned_worker_id,
            suggestedWorkerName: this.state.currentUser?.name || "Technician",
            assignedWorkerId: c.assigned_worker_id,
            assignedWorkerName: this.state.currentUser?.name || "Technician",
            type: "RESOLVED_CLOSED",
            reason: `Field Technician closed work order: "${remarks}" (${hours} crew-hrs spent).`,
            officerId: `${this.state.currentUser?.name} (Field Authority)`
          });

          hideCompleteModal();
          this.recalculateAll();
          this.render();
          alert(`Task ${c.id} marked as RESOLVED! System updated across Citizen Portal and Ward Dashboard.`);
        }
      };
    }

    // Reopen Task
    document.querySelectorAll(".reopen-task-btn").forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.id;
        const c = this.state.complaints.find(x => x.id === id);
        if (c) {
          c.status = "In Progress";
          this.recalculateAll();
          this.render();
        }
      };
    });
  }

  bindDashboardEvents() {
    const searchInput = document.getElementById("filter-search-input");
    if (searchInput) {
      searchInput.oninput = (e) => {
        this.state.searchQuery = e.target.value;
        this.render();
      };
    }

    const clearSearch = document.getElementById("clear-search-btn");
    if (clearSearch) {
      clearSearch.onclick = () => {
        this.state.searchQuery = "";
        this.render();
      };
    }

    const catSelect = document.getElementById("filter-category-select");
    if (catSelect) {
      catSelect.onchange = (e) => {
        this.state.filterCategory = e.target.value;
        this.render();
      };
    }

    const secSelect = document.getElementById("filter-sector-select");
    if (secSelect) {
      secSelect.onchange = (e) => {
        this.state.filterSector = e.target.value;
        this.render();
      };
    }

    const statSelect = document.getElementById("filter-status-select");
    if (statSelect) {
      statSelect.onchange = (e) => {
        this.state.filterStatus = e.target.value;
        this.render();
      };
    }

    document.querySelectorAll(".expand-row-btn").forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        this.state.expandedComplaintId = this.state.expandedComplaintId === id ? null : id;
        this.render();
      };
    });

    document.querySelectorAll(".complaint-row").forEach(row => {
      row.onclick = (e) => {
        if (e.target.closest("button") || e.target.closest("select")) return;
        const id = row.dataset.id;
        this.state.expandedComplaintId = this.state.expandedComplaintId === id ? null : id;
        this.render();
      };
    });

    document.querySelectorAll(".quick-assign-btn").forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        this.navigateTo("workers");
      };
    });

    document.querySelectorAll(".mark-resolved-btn").forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        const c = this.state.complaints.find(x => x.id === id);
        if (c) {
          c.status = c.status === "Resolved" ? "Pending" : "Resolved";
          this.recalculateAll();
          this.render();
        }
      };
    });

    const dispatchTop = document.getElementById("dispatch-shortcut-btn");
    if (dispatchTop) dispatchTop.onclick = () => this.navigateTo("workers");

    const tagNew = document.getElementById("tag-new-complaint-btn");
    if (tagNew) tagNew.onclick = () => this.navigateTo("tagging");
  }

  bindWorkerEvents() {
    const acceptBtn = document.getElementById("accept-suggestion-btn");
    if (acceptBtn) {
      acceptBtn.onclick = () => {
        const complaintId = acceptBtn.dataset.complaintId;
        const workerId = acceptBtn.dataset.workerId;
        const officerName = this.state.currentUser ? `${this.state.currentUser.name} (${this.state.currentUser.role})` : "Ward Officer";
        this.assignWorker(complaintId, workerId, "AUTO_ACCEPTED", "Algorithmic recommendation confirmed by Ward Officer.", null, officerName);
      };
    }

    const openOverrideBtn = document.getElementById("open-override-modal-btn");
    const overrideModal = document.getElementById("override-modal");
    if (openOverrideBtn && overrideModal) {
      openOverrideBtn.onclick = () => {
        const complaintId = openOverrideBtn.dataset.complaintId;
        const suggestedId = openOverrideBtn.dataset.suggestedId;
        
        document.getElementById("override-complaint-id").value = complaintId;
        document.getElementById("override-suggested-id").value = suggestedId;
        
        if (this.state.currentUser) {
          document.getElementById("override-officer-id").value = `${this.state.currentUser.name} (${this.state.currentUser.role} - ${this.state.currentUser.ward || 'Kopargaon'})`;
        }

        overrideModal.classList.remove("hidden");
        overrideModal.classList.add("flex");
      };
    }

    const closeOverrideBtn = document.getElementById("close-override-modal-btn");
    const cancelOverrideBtn = document.getElementById("cancel-override-btn");
    const hideModal = () => {
      if (overrideModal) {
        overrideModal.classList.add("hidden");
        overrideModal.classList.remove("flex");
      }
    };
    if (closeOverrideBtn) closeOverrideBtn.onclick = hideModal;
    if (cancelOverrideBtn) cancelOverrideBtn.onclick = hideModal;

    const overrideForm = document.getElementById("override-form");
    if (overrideForm) {
      overrideForm.onsubmit = (e) => {
        e.preventDefault();
        const complaintId = document.getElementById("override-complaint-id").value;
        const suggestedId = document.getElementById("override-suggested-id").value;
        const workerId = document.getElementById("override-worker-select").value;
        const officerId = document.getElementById("override-officer-id").value;
        const reason = document.getElementById("override-reason-input").value;

        this.assignWorker(complaintId, workerId, "OVERRIDE", reason, suggestedId, officerId);
        hideModal();
      };
    }
  }

  assignWorker(complaintId, workerId, mode = "AUTO_ACCEPTED", reason = "", suggestedId = null, officerId = "Ward Officer") {
    const complaint = this.state.complaints.find(c => c.id === complaintId);
    const worker = getWorkerById(workerId);
    const suggestedWorker = suggestedId ? getWorkerById(suggestedId) : worker;

    if (!complaint || !worker) return;

    complaint.assigned_worker_id = worker.id;
    complaint.status = "In Progress";

    const workerInState = this.state.workers.find(w => w.id === worker.id);
    if (workerInState) {
      workerInState.active_job_count += 1;
      workerInState.status = "Busy";
    }

    const now = new Date();
    const timestamp = now.toLocaleDateString('en-GB') + " " + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    this.state.assignmentLogs.unshift({
      id: `log-${Date.now()}`,
      timestamp,
      complaintId: complaint.id,
      complaintTitle: complaint.title,
      suggestedWorkerId: suggestedWorker.id,
      suggestedWorkerName: suggestedWorker.name,
      assignedWorkerId: worker.id,
      assignedWorkerName: worker.name,
      type: mode,
      reason: reason || "Standard dispatch allocation",
      officerId: officerId || (this.state.currentUser ? this.state.currentUser.name : "Ward Officer")
    });

    this.recalculateAll();
    this.render();
  }

  bindCitizenEvents() {
    const searchForm = document.getElementById("citizen-search-form");
    if (searchForm) {
      searchForm.onsubmit = (e) => {
        e.preventDefault();
        const input = document.getElementById("citizen-search-input");
        if (input) {
          this.state.searchedCitizenId = input.value.trim();
          this.render();
        }
      };
    }

    document.querySelectorAll(".quick-token-btn").forEach(btn => {
      btn.onclick = () => {
        this.state.searchedCitizenId = btn.dataset.id;
        this.render();
      };
    });
  }

  bindTaggingEvents() {
    const slider = document.getElementById("tag-severity-slider");
    const display = document.getElementById("severity-display");
    if (slider && display) {
      slider.oninput = () => {
        display.textContent = `${Number(slider.value).toFixed(1)} / 10`;
      };
    }

    const catSelect = document.getElementById("tag-category-select");
    if (catSelect && slider && display) {
      catSelect.onchange = () => {
        const opt = catSelect.options[catSelect.selectedIndex];
        const defaultSev = opt.dataset.default || "7.0";
        slider.value = defaultSev;
        display.textContent = `${Number(defaultSev).toFixed(1)} / 10`;
      };
    }

    document.querySelectorAll(".preset-img-btn").forEach(btn => {
      btn.onclick = async () => {
        const url = btn.dataset.url;
        const cat = btn.dataset.cat;
        const sev = btn.dataset.sev;

        const previewImg = document.getElementById("tag-preview-img");
        if (previewImg) previewImg.src = url;

        if (cat && catSelect) {
          catSelect.value = cat;
          if (slider && display) {
            slider.value = sev;
            display.textContent = `${Number(sev).toFixed(1)} / 10`;
          }
        }

        const qaResult = await validateImageClarity(url);
        this.updateQAStatus(qaResult);
      };
    });

    const fileInput = document.getElementById("tag-file-input");
    if (fileInput) {
      fileInput.onchange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async (event) => {
          const base64Url = event.target.result;
          const previewImg = document.getElementById("tag-preview-img");
          if (previewImg) previewImg.src = base64Url;

          const qaResult = await validateImageClarity(base64Url);
          this.updateQAStatus(qaResult);
        };
        reader.readAsDataURL(file);
      };
    }

    const tagForm = document.getElementById("tagging-form");
    if (tagForm) {
      tagForm.onsubmit = async (e) => {
        e.preventDefault();

        const previewImg = document.getElementById("tag-preview-img");
        const imgSrc = previewImg ? previewImg.src : "assets/pothole_road.jpg";

        const qaResult = await validateImageClarity(imgSrc);
        if (!qaResult.passed) {
          alert(`Submission Rejected: ${qaResult.reason}`);
          return;
        }

        const category = document.getElementById("tag-category-select").value;
        const severity = Number(document.getElementById("tag-severity-slider").value);
        const lat = Number(document.getElementById("tag-lat-input").value);
        const lng = Number(document.getElementById("tag-lng-input").value);
        const title = document.getElementById("tag-title-input").value;
        const daysOpen = Number(document.getElementById("tag-days-input").value) || 0;

        const { sector } = detectSectorForPoint(lat, lng);

        let deptKey = "road_civil";
        let categoryKey = "potholes";
        if (category === "Water Pipeline") { deptKey = "plumbing"; categoryKey = "water_pipeline"; }
        else if (category === "Drainage") { deptKey = "drainage"; categoryKey = "drainage"; }
        else if (category === "Streetlights") { deptKey = "electrical"; categoryKey = "streetlights"; }

        const newComplaint = {
          id: `KPG-2025-${Math.floor(100 + Math.random() * 900)}`,
          title,
          category,
          categoryKey,
          departmentKey: deptKey,
          category_severity: severity,
          image_url: imgSrc,
          sector_id: sector.id,
          lat,
          lng,
          address_landmark: `${sector.name}, Kopargaon`,
          date_reported: new Date().toLocaleDateString('en-GB') + " " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          days_open: daysOpen,
          citizen_name: "Citizen Ingestion",
          status: "Pending",
          assigned_worker_id: null,
          resource_hours: category === "Streetlights" ? 2 : 4
        };

        this.state.complaints.unshift(newComplaint);
        this.state.searchedCitizenId = newComplaint.id;
        this.recalculateAll();

        alert(`Complaint ${newComplaint.id} ingested successfully! Placed in Ward Dashboard queue with Priority Score ${newComplaint.scoreData?.finalScore}.`);
        this.navigateTo("dashboard");
      };
    }
  }

  updateQAStatus(qaResult) {
    const statusBox = document.getElementById("qa-status-box");
    const statusText = document.getElementById("qa-status-text");

    if (!statusBox || !statusText) return;

    if (qaResult.passed) {
      statusBox.className = "p-2.5 rounded-xl text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center space-x-2";
      statusBox.innerHTML = `<span>✓</span><span>Image Quality Verified (Sharp edges & adequate lighting)</span>`;
    } else {
      statusBox.className = "p-2.5 rounded-xl text-xs font-medium bg-rose-500/10 text-rose-400 border border-rose-500/40 flex items-center space-x-2";
      statusBox.innerHTML = `<span>🚫</span><span>${qaResult.reason || 'Image unclear — please re-upload.'}</span>`;
    }
  }

  navigateTo(view) {
    if (view === "technician" && (!this.state.currentUser || this.state.currentUser.userType !== "technician")) {
      this.state.pendingView = "technician";
      this.state.showAuthModal = true;
      this.state.authMode = "technician";
      this.render();
      return;
    }

    if ((view === "dashboard" || view === "workers") && (!this.state.currentUser || this.state.currentUser.userType !== "officer")) {
      this.state.pendingView = view;
      this.state.showAuthModal = true;
      this.state.authMode = "officer";
      this.render();
      return;
    }

    this.state.showAuthModal = false;
    this.state.currentView = view;
    window.scrollTo({ top: 0, behavior: "smooth" });
    this.render();
  }
}

window.addEventListener("DOMContentLoaded", () => {
  window.app = new KopargaonCivicApp();
  window.app.render();
});
