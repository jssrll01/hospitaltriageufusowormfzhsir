export const STAFF = [
  { id: 'doctor', name: 'Physician', base: 150, g: 1.17, passive: 0.4, blurb: 'Each physician treats one patient at a time. Higher levels treat faster.' },
  { id: 'nurse', name: 'Triage Nurse', base: 90, g: 1.15, passive: 0.25, blurb: 'Assess arrivals automatically. Higher levels are more accurate and calm waiting patients.' },
  { id: 'paramedic', name: 'Paramedic', base: 120, g: 1.16, passive: 0.2, blurb: 'Bring in more patients, faster.' },
  { id: 'tech', name: 'Technician', base: 200, g: 1.17, passive: 0.3, blurb: 'Operate equipment to speed up every treatment.' },
  { id: 'admin', name: 'Administrator', base: 300, g: 1.18, passive: 1.5, blurb: 'Raise billing fees and automate idle income.' }
]
export const STAFF_BY = Object.fromEntries(STAFF.map((r) => [r.id, r]))
export const STAFF_MAX = 25
export const staffLevelCost = (r, lvl) => Math.round(r.base * 4 * Math.pow(1.55, lvl - 1))
