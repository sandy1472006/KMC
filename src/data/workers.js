// Kopargaon Municipal Repair Crew Database
// Kopargaon Municipal Council

export const INITIAL_WORKERS = [
  {
    id: "w_01",
    name: "Ramesh Kale",
    marathiName: "रमेश काळे",
    department: "Electrical",
    departmentKey: "electrical",
    status: "Free", // Free | Busy | Leave
    active_job_count: 0,
    home_sector_id: "sanjivani_road",
    phone: "+91 98220 12451",
    skill_level: "Senior Electrician (8 yrs exp)",
    vehicle: "MH-17-BC-4412 (Utility Van)",
    avatar: "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150&auto=format&fit=crop&q=80"
  },
  {
    id: "w_02",
    name: "Sunil Patil",
    marathiName: "सुनील पाटील",
    department: "Electrical",
    departmentKey: "electrical",
    status: "Busy",
    active_job_count: 2,
    home_sector_id: "station_bazar",
    phone: "+91 94231 67890",
    skill_level: "Lineman Specialist (5 yrs exp)",
    vehicle: "MH-17-AK-8821 (Scooter)",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"
  },
  {
    id: "w_03",
    name: "Dnyaneshwar Shinde",
    marathiName: "ज्ञानेश्वर शिंदे",
    department: "Road/Civil",
    departmentKey: "road_civil",
    status: "Free",
    active_job_count: 0,
    home_sector_id: "nh60_corridor",
    phone: "+91 98901 23456",
    skill_level: "Road Surface & Masonry Lead (10 yrs exp)",
    vehicle: "MH-17-TR-1044 (Patching Truck)",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80"
  },
  {
    id: "w_04",
    name: "Vinod Deshmukh",
    marathiName: "विनोद देशमुख",
    department: "Road/Civil",
    departmentKey: "road_civil",
    status: "Free",
    active_job_count: 1,
    home_sector_id: "godavari_ghat",
    phone: "+91 97654 32109",
    skill_level: "Civil Mason (6 yrs exp)",
    vehicle: "MH-17-BX-3390 (Tipper)",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80"
  },
  {
    id: "w_05",
    name: "Babasaheb Gaikwad",
    marathiName: "बाबासाहेब गायकवाड",
    department: "Plumbing",
    departmentKey: "plumbing",
    status: "Free",
    active_job_count: 0,
    home_sector_id: "godavari_ghat",
    phone: "+91 99223 45678",
    skill_level: "Pipeline Hydraulic Technician (12 yrs exp)",
    vehicle: "MH-17-CW-5561 (Pipeline Rig)",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80"
  },
  {
    id: "w_06",
    name: "Anand Thorat",
    marathiName: "आनंद थोरात",
    department: "Plumbing",
    departmentKey: "plumbing",
    status: "Busy",
    active_job_count: 2,
    home_sector_id: "midc_industrial",
    phone: "+91 98234 56789",
    skill_level: "Plumber (4 yrs exp)",
    vehicle: "MH-17-DP-7714 (Utility Cart)",
    avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80"
  },
  {
    id: "w_07",
    name: "Prakash Jadhav",
    marathiName: "प्रकाश जाधव",
    department: "Drainage",
    departmentKey: "drainage",
    status: "Free",
    active_job_count: 0,
    home_sector_id: "godavari_ghat",
    phone: "+91 94220 98765",
    skill_level: "Sewage & Suction Machine Operator (9 yrs exp)",
    vehicle: "MH-17-SK-9988 (Jetting Machine)",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80"
  },
  {
    id: "w_08",
    name: "Sachin More",
    marathiName: "सचिन मोरे",
    department: "Drainage",
    departmentKey: "drainage",
    status: "Leave",
    active_job_count: 0,
    home_sector_id: "shirdi_road",
    phone: "+91 98601 11223",
    skill_level: "Drainage Technician (5 yrs exp)",
    vehicle: "On Medical Leave",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
  },
  {
    id: "w_09",
    name: "Sandip Tambe",
    marathiName: "संदीप तांबे",
    department: "Road/Civil",
    departmentKey: "road_civil",
    status: "Free",
    active_job_count: 0,
    home_sector_id: "station_bazar",
    phone: "+91 98811 44556",
    skill_level: "Asphalt & Paver Specialist (7 yrs exp)",
    vehicle: "MH-17-EM-2219 (Road Roller Team)",
    avatar: "https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=150&auto=format&fit=crop&q=80"
  },
  {
    id: "w_10",
    name: "Nitin Kulkarni",
    marathiName: "नितीन कुलकर्णी",
    department: "Electrical",
    departmentKey: "electrical",
    status: "Free",
    active_job_count: 0,
    home_sector_id: "midc_industrial",
    phone: "+91 99702 33445",
    skill_level: "Electrical Substation Tech (6 yrs exp)",
    vehicle: "MH-17-GG-6632 (Ladder Van)",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80"
  }
];

export function getWorkerById(workerId) {
  return INITIAL_WORKERS.find(w => w.id === workerId) || null;
}
