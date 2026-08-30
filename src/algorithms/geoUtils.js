// Geographic & Spatial Utilities for Kopargaon
// Matches google.maps.geometry.poly.containsLocation logic

import { SECTORS } from "../data/sectors.js";

/**
 * Ray-casting algorithm to test if a [lat, lng] point is inside a polygon [[lat, lng], ...]
 * @param {Array<number>} point [lat, lng]
 * @param {Array<Array<number>>} polygon Array of [lat, lng]
 * @returns {boolean}
 */
export function isPointInPolygon(point, polygon) {
  const [x, y] = point; // lat, lng
  let inside = false;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i][0], yi = polygon[i][1];
    const xj = polygon[j][0], yj = polygon[j][1];

    const intersect = ((yi > y) !== (yj > y)) &&
      (x < (xj - xi) * (y - yi) / (yj - yi) + xi);

    if (intersect) inside = !inside;
  }

  return inside;
}

/**
 * Auto-detects the Kopargaon sector that contains a given lat/lng point,
 * or returns the closest sector by centroid distance if outside all boundaries.
 */
export function detectSectorForPoint(lat, lng) {
  const point = [Number(lat), Number(lng)];

  // 1. Exact polygon containment test
  for (const sector of SECTORS) {
    if (sector.polygon && isPointInPolygon(point, sector.polygon)) {
      return { sector, method: "exact_polygon" };
    }
  }

  // 2. Nearest centroid fallback
  let minDistance = Infinity;
  let nearestSector = SECTORS[0];

  for (const sector of SECTORS) {
    const dist = calculateDistance(lat, lng, sector.center[0], sector.center[1]);
    if (dist < minDistance) {
      minDistance = dist;
      nearestSector = sector;
    }
  }

  return { sector: nearestSector, method: "nearest_centroid", distanceKm: minDistance.toFixed(2) };
}

/**
 * Haversine formula for distance between two points in km
 */
export function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
