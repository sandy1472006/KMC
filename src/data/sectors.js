// Kopargaon Sectors Data & Geographical Boundaries
// Kopargaon Municipal Council (कोपरगाव नगर परिषद), Ahmednagar District, Maharashtra

export const SECTORS = [
  {
    id: "godavari_ghat",
    name: "Godavari Ghat Ward",
    marathiName: "गोदावरी घाट प्रभाग",
    description: "Riverbank ward with high flood vulnerability, temples, and ghat infrastructure.",
    center: [19.8920, 74.4820],
    polygon: [
      [19.8985, 74.4750],
      [19.8995, 74.4860],
      [19.8940, 74.4920],
      [19.8880, 74.4880],
      [19.8870, 74.4780],
      [19.8920, 74.4730]
    ],
    population_score: 8.5, // 30%
    infra_score: 8.0,      // 30%
    vulnerability_score: 9.2, // 25% (High flood & waterborne risk)
    connectivity_score: 7.0,  // 15%
    color: "#EF4444", // High priority base
    floodProne: true,
    highwayCorridor: false
  },
  {
    id: "nh60_corridor",
    name: "NH-60 Highway Ward",
    marathiName: "राष्ट्रीय महामार्ग ६० प्रभाग",
    description: "Major highway transit bypass with high heavy vehicle traffic and accident risk.",
    center: [19.9005, 74.4950],
    polygon: [
      [19.9060, 74.4880],
      [19.9075, 74.5020],
      [19.8960, 74.5060],
      [19.8935, 74.4930]
    ],
    population_score: 6.5,
    infra_score: 9.0,
    vulnerability_score: 6.0,
    connectivity_score: 9.5, // Critical highway link
    color: "#F97316",
    floodProne: false,
    highwayCorridor: true
  },
  {
    id: "station_bazar",
    name: "Station & Central Bazar Ward",
    marathiName: "रेल्वे स्टेशन व मुख्य बाजारपेठ",
    description: "High density commercial heart, daily vegetable market, railway station corridor.",
    center: [19.8910, 74.4710],
    polygon: [
      [19.8960, 74.4660],
      [19.8970, 74.4760],
      [19.8860, 74.4770],
      [19.8850, 74.4670]
    ],
    population_score: 9.5, // Dense commercial/transit
    infra_score: 8.5,
    vulnerability_score: 7.5,
    connectivity_score: 8.5,
    color: "#EF4444",
    floodProne: false,
    highwayCorridor: false
  },
  {
    id: "sanjivani_road",
    name: "Sanjivani Road Ward",
    marathiName: "संजीवनी रोड प्रभाग",
    description: "Educational and healthcare belt, engineering college, residential neighborhoods.",
    center: [19.8820, 74.4720],
    polygon: [
      [19.8860, 74.4670],
      [19.8870, 74.4780],
      [19.8760, 74.4800],
      [19.8750, 74.4680]
    ],
    population_score: 9.0,
    infra_score: 7.5,
    vulnerability_score: 6.0,
    connectivity_score: 8.0,
    color: "#F97316",
    floodProne: false,
    highwayCorridor: false
  },
  {
    id: "midc_industrial",
    name: "MIDC / Industrial Road Ward",
    marathiName: "एमआयडीसी औद्योगिक क्षेत्र",
    description: "Industrial estate, sugar factory access roads, heavy water supply mains.",
    center: [19.8760, 74.4600],
    polygon: [
      [19.8840, 74.4520],
      [19.8850, 74.4660],
      [19.8700, 74.4670],
      [19.8690, 74.4530]
    ],
    population_score: 4.5,
    infra_score: 8.0,
    vulnerability_score: 6.5,
    connectivity_score: 7.5,
    color: "#F59E0B",
    floodProne: false,
    highwayCorridor: false
  },
  {
    id: "shirdi_road",
    name: "Shirdi Road Ward",
    marathiName: "शिर्डी रोड प्रभाग",
    description: "Southern pilgrimage gateway corridor, tourist transit, expanding suburbs.",
    center: [19.8670, 74.4880],
    polygon: [
      [19.8740, 74.4800],
      [19.8750, 74.4950],
      [19.8600, 74.4960],
      [19.8590, 74.4810]
    ],
    population_score: 5.5,
    infra_score: 5.0,
    vulnerability_score: 4.0,
    connectivity_score: 8.0,
    color: "#EAB308",
    floodProne: false,
    highwayCorridor: false
  }
];

export function getSectorById(sectorId) {
  return SECTORS.find(s => s.id === sectorId) || SECTORS[0];
}
