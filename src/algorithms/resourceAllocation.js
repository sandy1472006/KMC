// Greedy Resource Allocation Engine
// Kopargaon Municipal Council

import { INITIAL_RESOURCE_POOLS } from "../data/resourcePools.js";

/**
 * Runs greedy resource allocation over a prioritized complaints list
 * @param {Array} rankedComplaints - complaints already sorted by FinalScore descending
 * @param {Object} customPools - optional override for resource capacities
 * @returns {Object} { allocatedComplaints, updatedPools, deferredList, summaryStats }
 */
export function runResourceAllocation(rankedComplaints, customPools = null) {
  // Deep clone pools to track cycle usage
  const pools = JSON.parse(JSON.stringify(customPools || INITIAL_RESOURCE_POOLS));

  // Initialize usage
  Object.keys(pools).forEach(deptKey => {
    pools[deptKey].capacity_used = 0;
    pools[deptKey].jobs_allocated = 0;
    pools[deptKey].jobs_deferred = 0;
  });

  const allocatedComplaints = [];
  const deferredList = [];

  rankedComplaints.forEach((complaint, index) => {
    const deptKey = complaint.departmentKey;
    const pool = pools[deptKey];
    const unitCost = pool ? pool.unit_cost_per_job : 4;

    const item = { ...complaint };

    if (item.status === "Resolved") {
      // Already resolved, does not consume active maintenance slot
      item.allocation_status = "Resolved";
      item.allocation_reason = "Completed and closed by Municipal field officer.";
      allocatedComplaints.push(item);
      return;
    }

    if (pool && (pool.capacity_used + unitCost <= pool.capacity_per_cycle)) {
      // Slot available! Allocate resource
      pool.capacity_used += unitCost;
      pool.jobs_allocated += 1;

      item.allocation_status = "Allocated";
      if (item.status === "Pending" || item.status === "Deferred") {
        item.status = "Allocated";
      }
      item.allocation_reason = `Resource slot confirmed: ${pool.department} (${pool.capacity_used}/${pool.capacity_per_cycle} crew-hrs committed). Ranked #${index + 1} overall.`;
      item.capacity_slot = pool.jobs_allocated;

      allocatedComplaints.push(item);
    } else {
      // Capacity exhausted for this department in this cycle
      if (pool) {
        pool.jobs_deferred += 1;
      }
      
      item.allocation_status = "Deferred";
      if (item.status === "Pending" || item.status === "Allocated") {
        item.status = "Deferred";
      }

      const reason = generateDeferredReason(item, pool, index + 1);
      item.deferred_reason = reason;
      item.allocation_reason = reason;

      allocatedComplaints.push(item);
      deferredList.push(item);
    }
  });

  const summaryStats = {
    totalComplaints: rankedComplaints.length,
    allocatedCount: allocatedComplaints.filter(c => c.allocation_status === "Allocated" || c.status === "In Progress" || c.status === "Assigned").length,
    deferredCount: deferredList.length,
    resolvedCount: allocatedComplaints.filter(c => c.status === "Resolved").length
  };

  return {
    allocatedComplaints,
    updatedPools: pools,
    deferredList,
    summaryStats
  };
}

function generateDeferredReason(complaint, pool, rank) {
  const deptName = pool ? pool.department : "Municipal repair crew";
  const capacity = pool ? pool.capacity_per_cycle : 16;

  if (complaint.category === "Potholes") {
    return `${deptName} capacity exhausted (${capacity}/${capacity} crew-hrs) after higher-priority arterial road and NH-60 repairs. Deferred to next dispatch cycle.`;
  } else if (complaint.category === "Water Pipeline") {
    return `Plumbing emergency crew at full deployment capacity (${capacity}/${capacity} hrs). Non-rupture seepage held for secondary maintenance batch.`;
  } else if (complaint.category === "Drainage") {
    return `Suction jetting machine capacity fully engaged (${capacity}/${capacity} hrs) on high-risk Godavari/Bazar nullah blockages. Scheduled for rotation.`;
  } else {
    return `Electrical crew capacity limit reached (${capacity}/${capacity} hrs). Critical junction high-masts prioritized ahead of residential lane fix.`;
  }
}
