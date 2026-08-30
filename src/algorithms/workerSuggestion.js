// Worker Suggestion Engine
// Kopargaon Municipal Council

import { getSectorById } from "../data/sectors.js";

/**
 * Auto-suggests the best fit worker for a given complaint
 * @param {Object} complaint 
 * @param {Array} workers 
 * @returns {Object} { suggestedWorker, reason, scoreExplanation, alternativeWorkers }
 */
export function suggestWorkerForComplaint(complaint, workers) {
  if (!complaint || !workers || workers.length === 0) {
    return { suggestedWorker: null, reason: "No workers available in database." };
  }

  const deptKey = complaint.departmentKey;
  const sector = getSectorById(complaint.sector_id);

  // 1. Filter workers by matching department (excluding on leave)
  const deptWorkers = workers.filter(w => w.departmentKey === deptKey && w.status !== "Leave");

  if (deptWorkers.length === 0) {
    // Fallback: any non-leave worker
    const anyWorkers = workers.filter(w => w.status !== "Leave");
    if (anyWorkers.length === 0) {
      return { suggestedWorker: null, reason: "All department workers are currently on leave or unavailable." };
    }
  }

  const candidatePool = deptWorkers.length > 0 ? deptWorkers : workers.filter(w => w.status !== "Leave");

  // 2. Score candidates:
  // - Free status: +100 points
  // - 0 active jobs: +50 points (or -25 points per active job)
  // - Proximity / Home sector match: +40 points
  const scoredWorkers = candidatePool.map(worker => {
    let score = 0;
    let reasons = [];

    // Department match
    if (worker.departmentKey === deptKey) {
      score += 100;
      reasons.push("Exact department match");
    } else {
      reasons.push("Cross-department auxiliary");
    }

    // Availability
    if (worker.status === "Free") {
      score += 60;
      reasons.push("Status: Free");
    } else if (worker.status === "Busy") {
      score += 10;
      reasons.push(`Status: Busy (${worker.active_job_count} active jobs)`);
    }

    // Workload penalty
    score -= (worker.active_job_count * 15);

    // Proximity / Home sector match
    const isHomeMatch = worker.home_sector_id === complaint.sector_id;
    if (isHomeMatch) {
      score += 40;
      reasons.push(`Home sector matches (${sector.name})`);
    }

    return {
      worker,
      score,
      reasons,
      isHomeMatch
    };
  });

  // Sort descending by score
  scoredWorkers.sort((a, b) => b.score - a.score);

  const bestCandidate = scoredWorkers[0];
  const suggestedWorker = bestCandidate.worker;

  // Build clean one-line reason
  let reason = `Suggested: ${suggestedWorker.name} — ${suggestedWorker.department} Dept, ${suggestedWorker.status} (${suggestedWorker.active_job_count} active jobs)${bestCandidate.isHomeMatch ? `, Home sector matches ${sector.name}` : `, Nearest available specialist`}.`;

  return {
    suggestedWorker,
    reason,
    score: bestCandidate.score,
    alternativeWorkers: scoredWorkers.slice(1).map(s => s.worker)
  };
}
