export const UPGRADES = [
  { id: 'beds', name: 'Patient Beds', base: 250, g: 1.35, max: 20, desc: 'Add a treatment and recovery bed.', eff: (l) => `${3 + l} beds` },
  { id: 'waiting', name: 'Waiting Room', base: 180, g: 1.3, max: 15, desc: 'More queue space and more patient patience.', eff: (l) => `${6 + 2 * l} spots, +${4 * l}% patience` },
  { id: 'staffRoom', name: 'Staff Lounge', base: 400, g: 1.45, max: 10, desc: 'Room for more staff members.', eff: (l) => `+${3 * l} staff capacity` },
  { id: 'scanner', name: 'Imaging Suite', base: 500, g: 1.4, max: 20, desc: 'Faster diagnosis speeds up every treatment.', eff: (l) => `+${6 * l}% treatment speed` },
  { id: 'lab', name: 'Diagnostics Lab', base: 450, g: 1.38, max: 20, desc: 'Quicker results raise speed and fees slightly.', eff: (l) => `+${3 * l}% speed, +${(1.5 * l).toFixed(1)}% fees` },
  { id: 'billing', name: 'Billing System', base: 600, g: 1.45, max: 20, desc: 'Collect more from every discharge.', eff: (l) => `+${8 * l}% fees` },
  { id: 'pharmacy', name: 'Pharmacy', base: 350, g: 1.4, max: 15, desc: 'Patients recover and free beds sooner.', eff: (l) => `+${6 * l}% recovery speed` },
  { id: 'triageKit', name: 'Triage Protocols', base: 300, g: 1.4, max: 15, desc: 'Nurses assess more accurately.', eff: (l) => `+${(2.5 * l).toFixed(1)}% auto-triage accuracy` },
  { id: 'ambulance', name: 'Ambulance Bay', base: 700, g: 1.5, max: 15, desc: 'More patients arrive.', eff: (l) => `+${6 * l}% arrival rate` },
  { id: 'generator', name: 'Automation Core', base: 800, g: 1.5, max: 15, desc: 'Boost passive income.', eff: (l) => `+${15 * l}% idle income` },
  { id: 'vault', name: 'Offline Vault', base: 900, g: 1.55, max: 12, desc: 'Earn more while you are away.', eff: (l) => `${2 + l}h cap, ${Math.min(100, 40 + 5 * l)}% efficiency` },
  { id: 'comfort', name: 'Comfort Program', base: 500, g: 1.45, max: 10, desc: 'Patients leave happier.', eff: (l) => `+${2 * l}% satisfaction` },
  { id: 'rush', name: 'Surge Training', base: 1200, g: 1.6, max: 10, desc: 'Longer surges and shorter cooldowns.', eff: (l) => `${20 + 3 * l}s surge, ${Math.max(45, 120 - 4 * l)}s cooldown` },
  { id: 'education', name: 'Training Program', base: 650, g: 1.5, max: 15, desc: 'Earn experience faster.', eff: (l) => `+${6 * l}% XP` }
]
export const UP_BY = Object.fromEntries(UPGRADES.map((u) => [u.id, u]))
