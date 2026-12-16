const ul = (s) => Object.values(s.upgrades).reduce((a, b) => a + b, 0)
const sf = (s) => Object.values(s.staff).reduce((a, r) => a + r.count, 0)
const dp = (s) => Object.values(s.depts).filter(Boolean).length
export const ACHIEVEMENTS = [
  { id: 't1', name: 'Open for Business', desc: 'Treat your first patient.', reward: 50, test: (s) => s.stats.treated >= 1 },
  { id: 't10', name: 'Steady Hands', desc: 'Treat 10 patients.', reward: 120, test: (s) => s.stats.treated >= 10 },
  { id: 't50', name: 'Busy Shift', desc: 'Treat 50 patients.', reward: 400, test: (s) => s.stats.treated >= 50 },
  { id: 't250', name: 'Community Pillar', desc: 'Treat 250 patients.', reward: 1500, test: (s) => s.stats.treated >= 250 },
  { id: 't1000', name: 'City Lifeline', desc: 'Treat 1,000 patients.', reward: 6000, test: (s) => s.stats.treated >= 1000 },
  { id: 't5000', name: 'Legend of the ER', desc: 'Treat 5,000 patients.', reward: 30000, test: (s) => s.stats.treated >= 5000 },
  { id: 'e1k', name: 'First Thousand', desc: 'Earn 1,000 in lifetime funds.', reward: 100, test: (s) => s.stats.earned >= 1e3 },
  { id: 'e25k', name: 'Healthy Budget', desc: 'Earn 25,000 in lifetime funds.', reward: 600, test: (s) => s.stats.earned >= 25e3 },
  { id: 'e500k', name: 'Well Funded', desc: 'Earn 500,000 in lifetime funds.', reward: 5000, test: (s) => s.stats.earned >= 5e5 },
  { id: 'e10m', name: 'Medical Empire', desc: 'Earn 10,000,000 in lifetime funds.', reward: 60000, test: (s) => s.stats.earned >= 1e7 },
  { id: 'l5', name: 'Growing Clinic', desc: 'Reach hospital level 5.', reward: 300, test: (s) => s.level >= 5 },
  { id: 'l10', name: 'Regional Hospital', desc: 'Reach hospital level 10.', reward: 1500, test: (s) => s.level >= 10 },
  { id: 'l20', name: 'Medical Center', desc: 'Reach hospital level 20.', reward: 12000, test: (s) => s.level >= 20 },
  { id: 'l30', name: 'World Class', desc: 'Reach hospital level 30.', reward: 60000, test: (s) => s.level >= 30 },
  { id: 'x25', name: 'Sharp Eye', desc: 'Assign 25 exact priorities.', reward: 200, test: (s) => s.stats.exact >= 25 },
  { id: 'x250', name: 'Master Triager', desc: 'Assign 250 exact priorities.', reward: 1500, test: (s) => s.stats.exact >= 250 },
  { id: 'c10', name: 'Calm Under Pressure', desc: 'Treat 10 critical patients.', reward: 500, test: (s) => s.stats.byAc[1] >= 10 },
  { id: 's8', name: 'Full Roster', desc: 'Employ 8 staff members.', reward: 300, test: (s) => sf(s) >= 8 },
  { id: 's20', name: 'Large Team', desc: 'Employ 20 staff members.', reward: 2500, test: (s) => sf(s) >= 20 },
  { id: 'u10', name: 'Upgrade Season', desc: 'Buy 10 upgrade levels.', reward: 400, test: (s) => ul(s) >= 10 },
  { id: 'u60', name: 'State of the Art', desc: 'Buy 60 upgrade levels.', reward: 6000, test: (s) => ul(s) >= 60 },
  { id: 'd3', name: 'Expanding Wings', desc: 'Open 3 departments.', reward: 1000, test: (s) => dp(s) >= 3 },
  { id: 'd6', name: 'Full Service', desc: 'Open all 6 departments.', reward: 20000, test: (s) => dp(s) >= 6 },
  { id: 'r45', name: 'Trusted Care', desc: 'Hold a 4.5 rating after 30 patients.', reward: 1500, test: (s) => s.rep >= 4.5 && s.stats.treated >= 30 },
  { id: 'sg1', name: 'All Hands', desc: 'Activate Surge Protocol.', reward: 150, test: (s) => s.stats.surges >= 1 },
  { id: 'sg10', name: 'Surge Specialist', desc: 'Activate Surge Protocol 10 times.', reward: 1200, test: (s) => s.stats.surges >= 10 },
  { id: 'st3', name: 'Regular Rounds', desc: 'Reach a 3 day streak.', reward: 200, test: (s) => s.streak.count >= 3 },
  { id: 'st7', name: 'Dedicated Director', desc: 'Reach a 7 day streak.', reward: 800, test: (s) => s.streak.count >= 7 },
  { id: 'sat', name: 'Happy Patients', desc: 'Average 90% satisfaction over 50 patients.', reward: 2000, test: (s) => s.stats.treated >= 50 && s.stats.sumSat / s.stats.treated >= 0.9 }
]
