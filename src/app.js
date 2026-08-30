// Main Application Controller & State Engine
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
import { HoverPreview } from "./components/HoverPreview.js";

class KopargaonCivicApp {
  constructor() {
    this.hoverPreview = new HoverPreview();
    this.state = this.loadInitialState();
    this.recalculateAll();
  }

  loadInitialState() {
    const saved = localStorage.getItem("kopargaon_civic_state_v1");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          currentView: parsed.currentView || "home",
          isMonsoonMode: !!parsed.isMonsoonMode,
          complaints: parsed.complaints || JSON.parse(JSON.stringify(INITIAL_COMPLAINTS)),
          workers: parsed.workers || JSON.parse(JSON.stringify(INITIAL_WORKERS)),
          assignmentLogs: parsed.assignmentLogs || this.getDefaultLogs(),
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

    return {
      currentView: "home",
      isMonsoonMode: false,
      complaints: JSON.parse(JSON.stringify(INITIAL_COMPLAINTS)),
      workers: JSON.parse(JSON.stringify(INITIAL_WORKERS)),
      assignmentLogs: this.getDefaultLogs(),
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
        timestamp: "2025-05-27 09:15 AM",
        complaintId: "KPG-2025-019",
        complaintTitle: "Main Water Supply Pipeline Rupture",
        suggestedWorkerId: "w_05",
        suggestedWorkerName: "Babasaheb Gaikwad",
        assignedWorkerId: "w_05",
        assignedWorkerName: "Babasaheb Gaikwad",
        type: "AUTO_ACCEPTED",
        reason: "Auto-suggested: Babasaheb Gaikwad — Plumbing Lead, Free, Home sector matches Godavari Ghat Ward.",
        officerId: "System AI / Auto"
      },
      {
        id: "log-002",
        timestamp: "2025-05-26 05:00 PM",
        complaintId: "KPG-2025-027",
        complaintTitle: "Deep Pothole Cluster on Highway",
        suggestedWorkerId: "w_03",
        suggestedWorkerName: "Dnyaneshwar Shinde",
        assignedWorkerId: "w_03",
        assignedWorkerName: "Dnyaneshwar Shinde",
        type: "AUTO_ACCEPTED",
        reason: "Auto-suggested: Dnyaneshwar Shinde — Road/Civil, Free, Home sector matches NH-60 Highway Ward.",
        officerId: "System AI / Auto"
      }
    ];
  }

  saveState() {
    try {
      localStorage.setItem("kopargaon_civic_state_v1", JSON.stringify({
        currentView: this.state.currentView,
        isMonsoonMode: this.state.isMonsoonMode,
        complaints: this.state.complaints,
        workers: this.state.workers,
        assignmentLogs: this.state.assignmentLogs
      }));
    } catch (e) {
      console.warn("Storage quota warning:", e);
    }
  }

  recalculateAll() {
    // 1. Calculate Priority Scores for all complaints
    const scoredComplaints = this.state.complaints.map(complaint => {
      const scoreData = calculateComplaintScore(complaint, this.state.isMonsoonMode);
      return {
        ...complaint,
        scoreData,
        final_priority_score: scoreData.finalScore
      };
    });

    // 2. Sort queue descending by FinalScore
    scoredComplaints.sort((a, b) => b.scoreData.finalScore - a.scoreData.finalScore);

    // 3. Run Greedy Resource Allocation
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
      </div>
    `;

    this.bindEvents();

    // Map initializations if in map or tagging views
    if (this.state.currentView === "map") {
      requestAnimationFrame(() => initSectorMap(this.state));
    } else if (this.state.currentView === "tagging") {
      requestAnimationFrame(() => initTaggerMap(this.state));
    }
  }

  bindEvents() {
    // Navigation items
    document.querySelectorAll(".nav-item").forEach(btn => {
      btn.onclick = (e) => {
        const view = btn.dataset.view;
        if (view) this.navigateTo(view);
      };
    });

    const brandBtn = document.getElementById("nav-brand-btn");
    if (brandBtn) brandBtn.onclick = () => this.navigateTo("home");

    // Landing page action triggers
    document.querySelectorAll(".cta-dashboard-btn").forEach(b => b.onclick = () => this.navigateTo("dashboard"));
    document.querySelectorAll(".cta-citizen-btn").forEach(b => b.onclick = () => this.navigateTo("citizen"));
    document.querySelectorAll(".cta-map-btn").forEach(b => b.onclick = () => this.navigateTo("map"));

    // Monsoon Mode Toggle
    const monsoonBtn = document.getElementById("monsoon-toggle-btn");
    if (monsoonBtn) {
      monsoonBtn.onclick = () => {
        this.state.isMonsoonMode = !this.state.isMonsoonMode;
        this.recalculateAll();
        this.render();
      };
    }

    // Reset Demo State
    const resetBtn = document.getElementById("reset-state-btn");
    if (resetBtn) {
      resetBtn.onclick = () => {
        if (confirm("Reset dataset back to original Kopargaon demo state?")) {
          localStorage.removeItem("kopargaon_civic_state_v1");
          this.state = this.loadInitialState();
          this.recalculateAll();
          this.render();
        }
      };
    }

    // Mobile Hamburger Menu
    const mobileMenuBtn = document.getElementById("mobile-menu-btn");
    const mobileMenu = document.getElementById("mobile-menu");
    if (mobileMenuBtn && mobileMenu) {
      mobileMenuBtn.onclick = () => {
        mobileMenu.classList.toggle("hidden");
      };
    }

    // Hover-to-enlarge thumbnail listeners
    document.querySelectorAll(".complaint-thumb-container").forEach(el => {
      const id = el.dataset.id;
      const complaint = this.state.complaints.find(c => c.id === id);
      el.onmouseenter = (e) => this.hoverPreview.show(complaint, e);
      el.onmousemove = (e) => this.hoverPreview.position(e);
      el.onmouseleave = () => this.hoverPreview.hide();
    });

    // Dashboard Filters & Actions
    this.bindDashboardEvents();

    // Worker Panel Actions
    this.bindWorkerEvents();

    // Citizen Lookup Actions
    this.bindCitizenEvents();

    // Data Tagging Form Actions
    this.bindTaggingEvents();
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

    // Expand Row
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

    // Quick Assign Button
    document.querySelectorAll(".quick-assign-btn").forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        this.navigateTo("workers");
      };
    });

    // Mark Resolved Button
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
    // Accept Suggestion Button
    const acceptBtn = document.getElementById("accept-suggestion-btn");
    if (acceptBtn) {
      acceptBtn.onclick = () => {
        const complaintId = acceptBtn.dataset.complaintId;
        const workerId = acceptBtn.dataset.workerId;
        this.assignWorker(complaintId, workerId, "AUTO_ACCEPTED", "Algorithmic recommendation confirmed by Ward Officer.");
      };
    }

    // Open Override Modal
    const openOverrideBtn = document.getElementById("open-override-modal-btn");
    const overrideModal = document.getElementById("override-modal");
    if (openOverrideBtn && overrideModal) {
      openOverrideBtn.onclick = () => {
        const complaintId = openOverrideBtn.dataset.complaintId;
        const suggestedId = openOverrideBtn.dataset.suggestedId;
        
        document.getElementById("override-complaint-id").value = complaintId;
        document.getElementById("override-suggested-id").value = suggestedId;
        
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

    // Override Form Submit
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

    // Update complaint state
    complaint.assigned_worker_id = worker.id;
    complaint.status = "In Progress";

    // Update worker state
    const workerInState = this.state.workers.find(w => w.id === worker.id);
    if (workerInState) {
      workerInState.active_job_count += 1;
      workerInState.status = "Busy";
    }

    // Add immutable audit log entry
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
      officerId: officerId || "Ward Officer"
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

    // Preset Image Buttons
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

        // Run QA Check
        const qaResult = await validateImageClarity(url);
        this.updateQAStatus(qaResult);
      };
    });

    // File Upload dropzone
    const fileInput = document.getElementById("tag-file-input");
    if (fileInput) {
      fileInput.onchange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const previewImg = document.getElementById("tag-preview-img");
        const objectUrl = URL.createObjectURL(file);
        if (previewImg) previewImg.src = objectUrl;

        const qaResult = await validateImageClarity(file);
        this.updateQAStatus(qaResult);
      };
    }

    // Submit New Complaint Form
    const tagForm = document.getElementById("tagging-form");
    if (tagForm) {
      tagForm.onsubmit = async (e) => {
        e.preventDefault();

        const previewImg = document.getElementById("tag-preview-img");
        const imgSrc = previewImg ? previewImg.src : "assets/pothole_road.jpg";

        // Validate QA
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
          date_reported: new Date().toLocaleDateString('en-GB') + " 02:30 PM",
          days_open: daysOpen,
          citizen_name: "Citizen Submission",
          status: "Pending",
          assigned_worker_id: null,
          resource_hours: category === "Streetlights" ? 2 : 4
        };

        this.state.complaints.unshift(newComplaint);
        this.state.searchedCitizenId = newComplaint.id;
        this.recalculateAll();

        alert(`Complaint ${newComplaint.id} submitted successfully! Auto-assigned to ${sector.name} with Priority Score ${newComplaint.scoreData?.finalScore}.`);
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
    this.state.currentView = view;
    window.scrollTo({ top: 0, behavior: "smooth" });
    this.render();
  }
}

// Instantiate on DOM load
window.addEventListener("DOMContentLoaded", () => {
  window.app = new KopargaonCivicApp();
  window.app.render();
});
