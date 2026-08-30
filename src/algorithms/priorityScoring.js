// Core Priority Scoring Algorithm for Kopargaon Municipal Council
import { getSectorById } from "../data/sectors.js";

/**
 * Calculates sector score from its components
 * SectorScore = population(30%) + critical_infra(30%) + vulnerability_history(25%) + connectivity(15%)
 */
export function calculateSectorScore(sector, isMonsoonMode = false) {
  if (!sector) return 5.0;

  let vuln = sector.vulnerability_score;
  let conn = sector.connectivity_score;

  // Monsoon Mode: Godavari riverbanks face increased flood/drainage vulnerability
  if (isMonsoonMode && sector.floodProne) {
    vuln = Math.min(10.0, vuln + 1.5);
  }

  const score = (sector.population_score * 0.30) +
                (sector.infra_score * 0.30) +
                (vuln * 0.25) +
                (conn * 0.15);

  return Number(score.toFixed(2));
}

/**
 * Calculates Final Priority Score for a complaint
 * FinalScore = (CategorySeverity * 0.65) + (SectorScore * 0.35) + AgingBonus
 * AgingBonus = +0.1 per day open, capped at +2.0
 */
export function calculateComplaintScore(complaint, isMonsoonMode = false) {
  const sector = getSectorById(complaint.sector_id);
  const sectorScore = calculateSectorScore(sector, isMonsoonMode);

  let categorySeverity = Number(complaint.category_severity) || 5.0;

  // Monsoon Mode: Drainage issues get higher priority due to overflow & disease risk
  let monsoonBonus = 0;
  if (isMonsoonMode && (complaint.categoryKey === 'drainage' || complaint.category === 'Drainage')) {
    monsoonBonus = 1.0;
  }

  // Highway Safety: NH-60 pothole safety weighting
  let highwayBonus = 0;
  if (sector.highwayCorridor && (complaint.categoryKey === 'potholes' || complaint.category === 'Potholes')) {
    highwayBonus = 0.5;
  }

  const effectiveSeverity = Math.min(10.0, categorySeverity + monsoonBonus + highwayBonus);

  // Aging bonus: +0.1 per day open, capped at +2.0
  const daysOpen = Number(complaint.days_open) || 0;
  const agingBonus = Number(Math.min(daysOpen * 0.1, 2.0).toFixed(2));

  const severityContribution = Number((effectiveSeverity * 0.65).toFixed(2));
  const sectorContribution = Number((sectorScore * 0.35).toFixed(2));
  const rawFinalScore = severityContribution + sectorContribution + agingBonus;
  const finalScore = Number(rawFinalScore.toFixed(2));

  // Determine Priority Tier
  let tier = "Low";
  let tierColor = "green"; // < 4.0
  let badgeBg = "bg-emerald-500/10 text-emerald-500 border-emerald-500/30";
  let hexColor = "#10B981";

  if (finalScore >= 8.0) {
    tier = "Critical";
    tierColor = "red";
    badgeBg = "bg-rose-500/10 text-rose-500 border-rose-500/30";
    hexColor = "#EF4444";
  } else if (finalScore >= 6.0) {
    tier = "High";
    tierColor = "orange";
    badgeBg = "bg-amber-500/10 text-amber-500 border-amber-500/30";
    hexColor = "#F97316";
  } else if (finalScore >= 4.0) {
    tier = "Medium";
    tierColor = "yellow";
    badgeBg = "bg-yellow-500/10 text-yellow-500 border-yellow-500/30";
    hexColor = "#EAB308";
  }

  // Auto-generate Plain-Language Explanation Sentence
  let explanation = generateScoreExplanation(complaint, sector, effectiveSeverity, sectorScore, agingBonus, isMonsoonMode);

  return {
    finalScore,
    categorySeverity: effectiveSeverity,
    baseSeverity: categorySeverity,
    severityContribution,
    sectorScore,
    sectorContribution,
    agingBonus,
    daysOpen,
    tier,
    tierColor,
    badgeBg,
    hexColor,
    explanation,
    isMonsoonBoosted: monsoonBonus > 0 || (isMonsoonMode && sector.floodProne)
  };
}

function generateScoreExplanation(complaint, sector, severity, sectorScore, agingBonus, isMonsoonMode) {
  const categoryName = complaint.category;
  const sectorName = sector.name;

  if (complaint.category === "Water Pipeline") {
    return `High utility & health risk (${severity}/10) in ${sectorName} (Sector Score: ${sectorScore}) + ${agingBonus} aging bonus due to ${complaint.days_open} days open.`;
  } else if (complaint.category === "Drainage") {
    if (isMonsoonMode && sector.floodProne) {
      return `Elevated flood hazard (+1.0 Monsoon boost) along Godavari riverbank in ${sectorName} with severe drainage backflow risk.`;
    }
    return `Disease & overflow risk (${severity}/10) in ${sectorName} (Score: ${sectorScore}) with ${agingBonus} aging compensation.`;
  } else if (complaint.category === "Potholes") {
    if (sector.highwayCorridor) {
      return `Critical accident hazard along heavy-vehicle NH-60 transit corridor (${severity}/10) taking precedence over local feeder lanes.`;
    }
    return `Road safety hazard (${severity}/10) in ${sectorName} (Sector Score: ${sectorScore}) with +${agingBonus} days open adjustment.`;
  } else {
    // Streetlights
    return `Night public safety concern (${severity}/10) in ${sectorName} (Sector Score: ${sectorScore}), scheduled based on neighborhood transit volume.`;
  }
}
