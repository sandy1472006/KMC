// Kopargaon Municipal Repair Crew Database
// Professional departmental badges with NO human face photos

export const INITIAL_WORKERS = [
  {
    id: "w_01",
    name: "Ramesh Kale",
    marathiName: "रमेश काळे",
    department: "Electrical",
    departmentKey: "electrical",
    icon: "⚡",
    badgeColor: "from-amber-500/20 to-yellow-500/20 text-amber-400 border-amber-500/30",
    status: "Free",
    active_job_count: 0,
    home_sector_id: "sanjivani_road",
    phone: "+91 98220 12451",
    skill_level: "Senior Electrician",
    vehicle: "MH-17-BC-4412 (Utility Van)"
  },
  {
    id: "w_02",
    name: "Sunil Patil",
    marathiName: "सुनील पाटील",
    department: "Electrical",
    departmentKey: "electrical",
    icon: "⚡",
    badgeColor: "from-amber-500/20 to-yellow-500/20 text-amber-400 border-amber-500/30",
    status: "Busy",
    active_job_count: 1,
    home_sector_id: "station_bazar",
    phone: "+91 94231 67890",
    skill_level: "Lineman Specialist",
    vehicle: "MH-17-AK-8821 (Scooter)"
  },
  {
    id: "w_03",
    name: "Dnyaneshwar Shinde",
    marathiName: "ज्ञानेश्वर शिंदे",
    department: "Road/Civil",
    departmentKey: "road_civil",
    icon: "🏗️",
    badgeColor: "from-orange-500/20 to-amber-500/20 text-orange-400 border-orange-500/30",
    status: "Free",
    active_job_count: 0,
    home_sector_id: "nh60_corridor",
    phone: "+91 98901 23456",
    skill_level: "Road Surface Lead",
    vehicle: "MH-17-TR-1044 (Patching Truck)"
  },
  {
    id: "w_04",
    name: "Vinod Deshmukh",
    marathiName: "विनोद देशमुख",
    department: "Road/Civil",
    departmentKey: "road_civil",
    icon: "🏗️",
    badgeColor: "from-orange-500/20 to-amber-500/20 text-orange-400 border-orange-500/30",
    status: "Free",
    active_job_count: 0,
    home_sector_id: "godavari_ghat",
    phone: "+91 97654 32109",
    skill_level: "Civil Mason",
    vehicle: "MH-17-BX-3390 (Tipper)"
  },
  {
    id: "w_05",
    name: "Babasaheb Gaikwad",
    marathiName: "बाबासाहेब गायकवाड",
    department: "Plumbing",
    departmentKey: "plumbing",
    icon: "💧",
    badgeColor: "from-blue-500/20 to-cyan-500/20 text-blue-400 border-blue-500/30",
    status: "Free",
    active_job_count: 0,
    home_sector_id: "godavari_ghat",
    phone: "+91 99223 45678",
    skill_level: "Pipeline Hydraulic Tech",
    vehicle: "MH-17-CW-5561 (Pipeline Rig)"
  },
  {
    id: "w_06",
    name: "Anand Thorat",
    marathiName: "आनंद थोरात",
    department: "Plumbing",
    departmentKey: "plumbing",
    icon: "💧",
    badgeColor: "from-blue-500/20 to-cyan-500/20 text-blue-400 border-blue-500/30",
    status: "Busy",
    active_job_count: 1,
    home_sector_id: "midc_industrial",
    phone: "+91 98234 56789",
    skill_level: "Plumber Specialist",
    vehicle: "MH-17-DP-7714 (Utility Cart)"
  },
  {
    id: "w_07",
    name: "Prakash Jadhav",
    marathiName: "प्रकाश जाधव",
    department: "Drainage",
    departmentKey: "drainage",
    icon: "🌊",
    badgeColor: "from-emerald-500/20 to-teal-500/20 text-emerald-400 border-emerald-500/30",
    status: "Free",
    active_job_count: 0,
    home_sector_id: "godavari_ghat",
    phone: "+91 94220 98765",
    skill_level: "Suction Jetting Operator",
    vehicle: "MH-17-SK-9988 (Jetting Machine)"
  },
  {
    id: "w_08",
    name: "Sachin More",
    marathiName: "सचिन मोरे",
    department: "Drainage",
    departmentKey: "drainage",
    icon: "🌊",
    badgeColor: "from-emerald-500/20 to-teal-500/20 text-emerald-400 border-emerald-500/30",
    status: "Leave",
    active_job_count: 0,
    home_sector_id: "shirdi_road",
    phone: "+91 98601 11223",
    skill_level: "Drainage Technician",
    vehicle: "On Medical Leave"
  }
];

export function getWorkerById(workerId) {
  return INITIAL_WORKERS.find(w => w.id === workerId) || null;
}
