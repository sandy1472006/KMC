// Resource Pool Capacities per Municipal Cycle
// Kopargaon Municipal Council

export const INITIAL_RESOURCE_POOLS = {
  "road_civil": {
    department: "Road / Civil Works",
    marathiDept: "रस्ते व सार्वजनिक बांधकाम",
    categoryKey: "Potholes",
    capacity_per_cycle: 16, // Crew hours available
    unit_cost_per_job: 4,   // 4 crew hours per pothole repair
    unit_label: "crew-hrs",
    color: "#F97316", // Orange/Amber
    icon: "construction"
  },
  "plumbing": {
    department: "Water Supply & Plumbing",
    marathiDept: "पाणी पुरवठा विभाग",
    categoryKey: "Water Pipeline",
    capacity_per_cycle: 12, // Crew hours available
    unit_cost_per_job: 4,   // 4 crew hours per pipeline fix
    unit_label: "crew-hrs",
    color: "#3B82F6", // Blue
    icon: "droplet"
  },
  "drainage": {
    department: "Drainage & Sewerage",
    marathiDept: "सांडपाणी व गटार व्यवस्थापन",
    categoryKey: "Drainage",
    capacity_per_cycle: 12, // Crew hours available
    unit_cost_per_job: 4,   // 4 crew hours per drainage de-clog
    unit_label: "crew-hrs",
    color: "#10B981", // Emerald
    icon: "waves"
  },
  "electrical": {
    department: "Electrical & Streetlights",
    marathiDept: "विद्युत व पथदिवे विभाग",
    categoryKey: "Streetlights",
    capacity_per_cycle: 10, // Crew hours available
    unit_cost_per_job: 2,   // 2 crew hours per streetlight fix
    unit_label: "crew-hrs",
    color: "#EAB308", // Yellow
    icon: "lightbulb"
  }
};
