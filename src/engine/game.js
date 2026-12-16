import { CONDITIONS, COND, DEPT, ACU } from '../data/conditions.js'
import { STAFF, STAFF_BY, STAFF_MAX, staffLevelCost } from '../data/staff.js'
import { UP_BY } from '../data/upgrades.js'
import { ACHIEVEMENTS } from '../data/achievements.js'
import { POOL } from '../data/challenges.js'
import { FIRST, LAST } from '../data/names.js'
import { DEFAULT_SETTINGS } from '../data/settings.js'
import { geoCost, affordable } from './econ.js'
import { money, dur } from './fmt.js'

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const rnd = (a, b) => a + Math.random() * (b - a)
const ri = (a, b) => Math.floor(rnd(a, b + 1))
const pick = (a) => a[Math.floor(Math.random() * a.length)]
export const xpNeed = (L) => Math.round(60 * Math.pow(L, 1.6))
export const localDay = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')

export function newGame() {
  const now = Date.now()
  return {
    created: now, lastSeen: now, t: 0, funds: 250, xp: 0, level: 1, rep: 3.5,
    patients: [], nextId: 1, nextArr: 3, triAcc: 0, achT: 0, nid: 1, surge: 0, surgeCd: 0,
    staff: { doctor: { count: 1, level: 1 }, nurse: { count: 0, level: 1 }, paramedic: { count: 0, level: 1 }, tech: { count: 0, level: 1 }, admin: { count: 0, level: 1 } },
    upgrades: {}, depts: { er: true },
    stats: { treated: 0, lost: 0, diverted: 0, redirected: 0, earned: 0, passive: 0, exact: 0, near: 0, wrong: 0, sumSat: 0, sumWait: 0, byAc: [0, 0, 0, 0, 0, 0], surges: 0, hired: 0, expedites: 0, manual: 0 },
    history: [], achievements: {},
    daily: { day: '', picks: [], progress: { treat: 0, earn: 0, exact: 0, crit: 0, hire: 0, surge: 0 }, claimed: {} },
    streak: { last: '', count: 0 },
    onboarded: false, settings: { ...DEFAULT_SETTINGS }, notes: [], welcome: null
  }
}

export function clone(s) {
  return {
    ...s,
    patients: s.patients.map((p) => ({ ...p })),
    stats: { ...s.stats, byAc: [...s.stats.byAc] },
    daily: { ...s.daily, progress: { ...s.daily.progress }, claimed: { ...s.daily.claimed } },
    staff: Object.fromEntries(Object.entries(s.staff).map(([k, v]) => [k, { ...v }])),
    upgrades: { ...s.upgrades }, depts: { ...s.depts }, achievements: { ...s.achievements }, streak: { ...s.streak }
  }
}

export function occ(s) {
  let bed = 0
  let doc = 0
  for (const p of s.patients) {
    if (p.st === 'treat') { bed++; doc++ } else if (p.st === 'rec') bed++
  }
  return { bed, doc }
}

export function derive(s) {
  const L = s.level
  const st = s.staff
  const u = (id) => s.upgrades[id] || 0
  const sl = (r) => st[r].level
  const sc = (r) => st[r].count
  const o = occ(s)
  const surgeOn = s.surge > 0
  const techB = 1 + 0.04 * sc('tech') * (1 + 0.15 * (sl('tech') - 1))
  const adminB = 1 + 0.04 * sc('admin') * (1 + 0.1 * (sl('admin') - 1))
  let passive = 0
  for (const r of STAFF) passive += st[r.id].count * r.passive * (1 + 0.25 * (st[r.id].level - 1))
  passive *= (1 + 0.15 * u('generator')) * (1 + 0.01 * L)
  return {
    beds: 3 + u('beds'), bedsUsed: o.bed, docSlots: sc('doctor'), docUsed: o.doc,
    queueCap: 6 + 2 * u('waiting'),
    staffCap: 5 + 3 * u('staffRoom') + Math.floor(L / 2),
    staffUsed: Object.values(st).reduce((a, r) => a + r.count, 0),
    speed: (1 + 0.12 * (sl('doctor') - 1)) * (1 + 0.06 * u('scanner')) * (1 + 0.03 * u('lab')) * techB,
    feeMult: (1 + 0.06 * (L - 1)) * (1 + 0.08 * u('billing')) * (1 + 0.015 * u('lab')) * adminB * (0.9 + 0.04 * s.rep) * (surgeOn ? 1.5 : 1),
    passive,
    arrivalEvery: Math.max(2.2, 9 * Math.pow(0.94, L - 1) / ((1 + 0.06 * u('ambulance')) * (1 + 0.04 * sc('paramedic') * (1 + 0.1 * (sl('paramedic') - 1))) * (0.85 + 0.06 * s.rep) * (surgeOn ? 1.8 : 1))),
    patienceMult: (1 + 0.04 * u('waiting')) * (1 + 0.03 * sc('nurse') * (1 + 0.1 * (sl('nurse') - 1))),
    triageAcc: Math.min(0.98, 0.55 + 0.04 * (sl('nurse') - 1) + 0.025 * u('triageKit')),
    triageRate: sc('nurse') * (0.35 + 0.05 * (sl('nurse') - 1)),
    recoveryMult: 1 + 0.06 * u('pharmacy'),
    offlineCap: (2 + u('vault')) * 3600, offlineEff: Math.min(1, 0.4 + 0.05 * u('vault')),
    xpMult: 1 + 0.06 * u('education'), satBonus: 0.02 * u('comfort'),
    surgeDur: 20 + 3 * u('rush'), surgeCdMax: Math.max(45, 120 - 4 * u('rush')), surgeOn
  }
}

const FLAG = { arrival: 'notifyArrival', success: 'notifyDischarge', danger: 'notifyLost', info: 'notifyMisc', level: 'notifyMisc', ach: 'notifyMisc' }
function note(n, kind, text) {
  const f = FLAG[kind]
  if (f && n.settings[f] === false) return
  n.notes = [...n.notes.slice(-3), { id: n.nid++, kind, text, at: Date.now() }]
}
const mny = (n, v) => money(v, n.settings.currency, n.settings.numFmt === 'compact')

function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 }
function seeded(seed) { let a = seed; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
function pickChallenges(day, level) {
  const r = seeded(hash(day))
  const pool = [...POOL]
  const out = []
  while (out.length < 3 && pool.length) {
    const c = pool.splice(Math.floor(r() * pool.length), 1)[0]
    const sc = c.fixed ? 1 : 1 + 0.12 * (level - 1)
    const rd = c.round || 1
    out.push({ id: c.id, key: c.key, text: c.text, target: Math.max(1, Math.round(c.base * sc / rd) * rd), reward: Math.round(c.reward * (1 + 0.2 * (level - 1))) })
  }
  return out
}

function ensureDay(n) {
  const today = localDay()
  if (n.daily.day === today) return
  n.daily = { day: today, picks: pickChallenges(today, n.level), progress: { treat: 0, earn: 0, exact: 0, crit: 0, hire: 0, surge: 0 }, claimed: {} }
  if (n.streak.last !== today) {
    const y = new Date()
    y.setDate(y.getDate() - 1)
    n.streak = { last: today, count: n.streak.last === localDay(y) ? n.streak.count + 1 : 1 }
    const b = Math.min(n.streak.count, 7) * 75
    n.funds += b
    note(n, 'info', 'Day ' + n.streak.count + ' streak bonus +' + mny(n, b))
  }
}

function vitals(ac) {
  const r = { 1: [[128, 158], [62, 86], [78, 89], [36.0, 40.2]], 2: [[106, 128], [150, 184], [88, 93], [36.5, 39.5]], 3: [[92, 112], [124, 148], [92, 95], [36.6, 38.8]], 4: [[78, 98], [114, 134], [95, 98], [36.4, 38.2]], 5: [[64, 88], [108, 124], [97, 100], [36.3, 37.4]] }[ac]
  return { hr: ri(r[0][0], r[0][1]), sys: ri(r[1][0], r[1][1]), spo2: ri(r[2][0], r[2][1]), temp: Math.round(rnd(r[3][0], r[3][1]) * 10) / 10 }
}

function pickCond(n) {
  const L = n.level
  const w = [0, clamp(0.04 + 0.012 * L, 0, 0.22), clamp(0.12 + 0.015 * L, 0, 0.3), 0.3, 0.3, clamp(0.25 - 0.01 * L, 0.08, 0.25)]
  const f = n.settings.focus
  let tot = 0
  const list = []
  for (const c of CONDITIONS) {
    if (!n.depts[c.dept]) continue
    let x = w[c.ac]
    if (f !== 'any' && c.dept === f) x *= 3
    list.push([c, x])
    tot += x
  }
  let r = Math.random() * tot
  for (const [c, x] of list) { r -= x; if (r <= 0) return c }
  return list[0][0]
}

function spawn(n, d) {
  const queue = n.patients.filter((p) => p.st === 'wait').length
  if (queue >= d.queueCap) {
    n.stats.diverted++
    n.rep = clamp(n.rep * 0.97 + 1.2 * 0.03, 0, 5)
    note(n, 'danger', 'Waiting room full, a patient was diverted')
    return
  }
  const c = pickCond(n)
  const p = { id: n.nextId++, name: pick(FIRST) + ' ' + pick(LAST), age: c.dept === 'peds' ? ri(1, 14) : ri(16, 89), sex: Math.random() < 0.5 ? 'F' : 'M', cid: c.id, ac: c.ac, tri: null, acc: null, st: 'wait', pat: 0, pmax: 0, prog: 0, need: 0, rec: 0, recNeed: 0, sat: 1, t: n.t, vit: vitals(c.ac) }
  p.pmax = ACU[c.ac].patience * d.patienceMult * rnd(0.9, 1.1)
  p.pat = p.pmax
  n.patients.push(p)
  note(n, 'arrival', p.name + ': ' + c.sym[0])
}

function addHist(n, e) { n.history = [{ at: Date.now(), ...e }, ...n.history].slice(0, 120) }
function addXp(n, x) {
  n.xp += x
  while (n.xp >= xpNeed(n.level)) {
    n.xp -= xpNeed(n.level)
    n.level++
    n.funds += 100 * n.level
    note(n, 'level', 'Hospital level ' + n.level + ' reached, bonus +' + mny(n, 100 * n.level))
  }
}
function earn(n, v) { n.funds += v; n.stats.earned += v; n.daily.progress.earn += v }

function assign(n, p, lvl, manual) {
  p.tri = lvl
  const diff = Math.abs(lvl - p.ac)
  p.acc = diff === 0 ? 'exact' : diff === 1 ? 'near' : 'wrong'
  n.stats[p.acc]++
  if (p.acc === 'exact') n.daily.progress.exact++
  if (manual) n.stats.manual++
}

function canStart(n, d) { const o = occ(n); return o.bed < d.beds && o.doc < d.docSlots }
function startTreat(n, p, d) {
  const c = COND[p.cid]
  p.st = 'treat'
  p.prog = 0
  p.need = c.time
  p.sat = clamp(0.4 + 0.6 * (p.pat / p.pmax) + d.satBonus, 0, 1)
  n.stats.sumWait += n.t - p.t
}
function nextWaiting(n) {
  let best = null
  for (const p of n.patients) {
    if (p.st !== 'wait' || p.tri == null) continue
    if (!best || p.tri < best.tri || (p.tri === best.tri && p.pat < best.pat)) best = p
  }
  return best
}
function oldestUntriaged(n) {
  let best = null
  for (const p of n.patients) if (p.st === 'wait' && p.tri == null && (!best || p.id < best.id)) best = p
  return best
}

function discharge(n, p, d) {
  const c = COND[p.cid]
  const dep = DEPT[c.dept]
  const accM = p.acc === 'exact' ? 1.2 : p.acc === 'near' ? 1 : 0.55
  const fee = Math.round(c.fee * dep.mult * accM * (0.7 + 0.6 * p.sat) * d.feeMult)
  earn(n, fee)
  addXp(n, Math.round(ACU[p.ac].xp * (p.acc === 'exact' ? 1.2 : p.acc === 'near' ? 1 : 0.6) * d.xpMult))
  n.stats.treated++
  n.stats.byAc[p.ac]++
  n.stats.sumSat += p.sat
  n.rep = clamp(n.rep * 0.93 + p.sat * 5 * 0.07, 0, 5)
  n.daily.progress.treat++
  if (p.ac <= 2) n.daily.progress.crit++
  addHist(n, { name: p.name, cid: p.cid, ac: p.ac, tri: p.tri, res: 'treated', fee, sat: p.sat, wait: 0 })
  note(n, 'success', p.name + ' discharged +' + mny(n, fee))
  p.st = 'done'
}
function leave(n, p) {
  n.stats.lost++
  n.rep = clamp(n.rep * 0.93 + 0.4 * 0.07, 0, 5)
  addHist(n, { name: p.name, cid: p.cid, ac: p.ac, tri: p.tri, res: 'left', fee: 0, sat: 0, wait: 0 })
  note(n, 'danger', p.name + ' left without care')
  p.st = 'gone'
}

function checkAch(n) {
  for (const a of ACHIEVEMENTS) {
    if (!n.achievements[a.id] && a.test(n)) {
      n.achievements[a.id] = Date.now()
      n.funds += a.reward
      note(n, 'ach', 'Achievement: ' + a.name)
    }
  }
}

function tick(s, raw) {
  const n = clone(s)
  const dt = raw * (n.settings.speed || 1)
  n.t += dt
  if (n.surge > 0) n.surge = Math.max(0, n.surge - dt)
  if (n.surgeCd > 0) n.surgeCd = Math.max(0, n.surgeCd - dt)
  const d = derive(n)
  ensureDay(n)
  const inc = d.passive * dt
  n.funds += inc
  n.stats.earned += inc
  n.stats.passive += inc
  n.daily.progress.earn += inc
  n.nextArr -= dt
  if (n.nextArr <= 0) { spawn(n, d); n.nextArr = d.arrivalEvery * rnd(0.6, 1.4) }
  for (const p of n.patients) {
    if (p.st === 'wait') {
      p.pat -= dt
      if (p.pat <= 0) leave(n, p)
    } else if (p.st === 'treat') {
      p.prog += dt * d.speed
      if (p.prog >= p.need) { p.st = 'rec'; p.rec = 0; p.recNeed = COND[p.cid].time * 0.35 }
    } else if (p.st === 'rec') {
      p.rec += dt * d.recoveryMult
      if (p.rec >= p.recNeed) discharge(n, p, d)
    }
  }
  if (n.settings.autoTriage && d.triageRate > 0) {
    n.triAcc += d.triageRate * dt
    while (n.triAcc >= 1) {
      const p = oldestUntriaged(n)
      if (!p) { n.triAcc = 0; break }
      const lvl = Math.random() < d.triageAcc ? p.ac : clamp(p.ac + (Math.random() < 0.5 ? -1 : 1) * (Math.random() < 0.8 ? 1 : 2), 1, 5)
      assign(n, p, lvl, false)
      n.triAcc -= 1
    }
  } else n.triAcc = 0
  if (n.settings.autoTreat) {
    while (canStart(n, d)) {
      const p = nextWaiting(n)
      if (!p) break
      startTreat(n, p, d)
    }
  }
  n.patients = n.patients.filter((p) => p.st !== 'gone' && p.st !== 'done')
  n.achT += dt
  if (n.achT >= 1) { n.achT = 0; checkAch(n) }
  const now = Date.now()
  if (n.notes.some((x) => now - x.at > 4200)) n.notes = n.notes.filter((x) => now - x.at <= 4200)
  return n
}

export function boot(s, fresh, recovered) {
  const n = clone(s)
  n.notes = []
  n.welcome = null
  if (!fresh) {
    const away = (Date.now() - s.lastSeen) / 1000
    if (away > 60) {
      const d = derive(n)
      const sec = Math.min(away, d.offlineCap)
      const g = d.passive * sec * d.offlineEff
      n.funds += g; n.stats.earned += g; n.stats.passive += g
      if (g >= 1) n.welcome = { away, earned: g, capped: away > d.offlineCap }
    }
  }
  if (recovered) note(n, 'warn', 'Saved data was unreadable. A backup copy was kept and a new game started.')
  ensureDay(n)
  return n
}

export function reducer(s, a) {
  switch (a.type) {
    case 'TICK': return tick(s, a.dt)
    case 'OFFLINE': {
      const n = clone(s)
      const d = derive(n)
      const g = d.passive * Math.min(a.sec, d.offlineCap) * d.offlineEff
      n.funds += g; n.stats.earned += g; n.stats.passive += g
      if (g >= 1) note(n, 'info', 'Away ' + dur(a.sec) + ': +' + mny(n, g))
      return n
    }
    case 'TRIAGE': {
      const n = clone(s)
      const p = n.patients.find((x) => x.id === a.id)
      if (!p || p.st !== 'wait' || p.tri != null) return s
      assign(n, p, a.level, true)
      note(n, p.acc === 'wrong' ? 'warn' : 'info', p.name + ': ' + (p.acc === 'exact' ? 'priority matched' : p.acc === 'near' ? 'close call' : 'priority was off'))
      return n
    }
    case 'START':
    case 'TREAT_NEXT': {
      const n = clone(s)
      const d = derive(n)
      const p = a.type === 'START' ? n.patients.find((x) => x.id === a.id) : nextWaiting(n)
      if (!p || p.st !== 'wait' || p.tri == null) return s
      if (!canStart(n, d)) { note(n, 'warn', 'No free bed or physician right now'); return n }
      startTreat(n, p, d)
      return n
    }
    case 'EXPEDITE': {
      const n = clone(s)
      const p = n.patients.find((x) => x.id === a.id)
      if (!p || p.st !== 'treat') return s
      const cost = Math.round(COND[p.cid].fee * 0.35)
      if (n.funds < cost) { note(n, 'warn', 'Not enough funds to expedite'); return n }
      n.funds -= cost
      p.prog = p.need
      n.stats.expedites++
      return n
    }
    case 'REDIRECT': {
      const n = clone(s)
      const p = n.patients.find((x) => x.id === a.id)
      if (!p || p.st !== 'wait') return s
      n.stats.redirected++
      n.rep = clamp(n.rep * 0.95 + (p.ac <= 3 ? 1.5 : 3) * 0.05, 0, 5)
      addHist(n, { name: p.name, cid: p.cid, ac: p.ac, tri: p.tri, res: 'redirected', fee: 0, sat: 0, wait: 0 })
      n.patients = n.patients.filter((x) => x.id !== p.id)
      note(n, 'info', p.name + ' redirected to another facility')
      return n
    }
    case 'SURGE': {
      if (s.surge > 0 || s.surgeCd > 0) return s
      const n = clone(s)
      const d = derive(n)
      n.surge = d.surgeDur
      n.surgeCd = d.surgeCdMax
      n.stats.surges++
      n.daily.progress.surge++
      note(n, 'info', 'Surge Protocol active: more patients, higher fees')
      return n
    }
    case 'HIRE': {
      const n = clone(s)
      const r = STAFF_BY[a.role]
      const st = n.staff[a.role]
      const d = derive(n)
      const room = d.staffCap - d.staffUsed
      let k = a.qty === 'max' ? room : Math.min(a.qty, room)
      k = affordable(n.funds, r.base, r.g, st.count, Math.max(0, k))
      if (k <= 0) { note(n, 'warn', room <= 0 ? 'Staff capacity is full' : 'Not enough funds'); return n }
      n.funds = Math.max(0, n.funds - geoCost(r.base, r.g, st.count, k))
      st.count += k
      n.stats.hired += k
      n.daily.progress.hire += k
      note(n, 'info', 'Hired ' + k + ' ' + r.name + (k > 1 ? 's' : ''))
      return n
    }
    case 'STAFF_LEVEL': {
      const n = clone(s)
      const r = STAFF_BY[a.role]
      const st = n.staff[a.role]
      if (st.count < 1) { note(n, 'warn', 'Hire a ' + r.name + ' first'); return n }
      if (st.level >= STAFF_MAX) return s
      const cost = staffLevelCost(r, st.level)
      if (n.funds < cost) { note(n, 'warn', 'Not enough funds'); return n }
      n.funds -= cost
      st.level++
      note(n, 'info', r.name + ' training reached level ' + st.level)
      return n
    }
    case 'UPGRADE': {
      const n = clone(s)
      const u = UP_BY[a.id]
      const owned = n.upgrades[a.id] || 0
      const lim = u.max - owned
      if (lim <= 0) return s
      const want = a.qty === 'max' ? lim : Math.min(a.qty, lim)
      const k = affordable(n.funds, u.base, u.g, owned, want)
      if (k <= 0) { note(n, 'warn', 'Not enough funds'); return n }
      n.funds = Math.max(0, n.funds - geoCost(u.base, u.g, owned, k))
      n.upgrades[a.id] = owned + k
      note(n, 'info', u.name + ' upgraded to level ' + (owned + k))
      return n
    }
    case 'DEPT_UNLOCK': {
      const n = clone(s)
      const dp = DEPT[a.id]
      if (n.depts[a.id]) return s
      if (n.level < dp.lvl) { note(n, 'warn', 'Requires hospital level ' + dp.lvl); return n }
      if (n.funds < dp.cost) { note(n, 'warn', 'Not enough funds'); return n }
      n.funds -= dp.cost
      n.depts[a.id] = true
      note(n, 'level', dp.name + ' is now open')
      return n
    }
    case 'CLAIM': {
      const n = clone(s)
      const pk = n.daily.picks.find((x) => x.id === a.id)
      if (!pk || n.daily.claimed[a.id] || n.daily.progress[pk.key] < pk.target) return s
      n.daily.claimed[a.id] = true
      n.funds += pk.reward
      note(n, 'success', 'Challenge reward +' + mny(n, pk.reward))
      return n
    }
    case 'SET': return { ...s, settings: { ...s.settings, [a.key]: a.value } }
    case 'ONBOARD': return { ...s, onboarded: true }
    case 'ACK_WELCOME': return { ...s, welcome: null }
    case 'NOTE_DISMISS': return { ...s, notes: s.notes.filter((x) => x.id !== a.id) }
    case 'CLEAR_HISTORY': return { ...s, history: [] }
    case 'IMPORT': return boot(a.state, true, false)
    case 'RESET': return boot(newGame(), true, false)
    default: return s
  }
}
