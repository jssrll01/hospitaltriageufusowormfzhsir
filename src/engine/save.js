import { newGame, clone } from './game.js'
import { COND } from '../data/conditions.js'
import { STAFF_MAX } from '../data/staff.js'
import { UP_BY } from '../data/upgrades.js'
import { DEFAULT_SETTINGS, ENUMS } from '../data/settings.js'

export const SAVE_KEY = 'hospitaltriage.save.v1'
export const BACKUP_KEY = 'hospitaltriage.backup'
export const SAVE_VERSION = 1

function merge(base, src) {
  if (Array.isArray(base)) return Array.isArray(src) ? src : base
  if (base && typeof base === 'object') {
    const out = { ...base }
    if (src && typeof src === 'object' && !Array.isArray(src)) {
      for (const k of Object.keys(src)) out[k] = k in base ? merge(base[k], src[k]) : src[k]
    }
    return out
  }
  return typeof src === typeof base ? src : base
}

function sanitize(raw) {
  const n = clone(merge(newGame(), raw))
  n.settings = { ...DEFAULT_SETTINGS, ...(raw && raw.settings && typeof raw.settings === 'object' ? raw.settings : {}) }
  const fin = (v, def, min) => (Number.isFinite(v) && v >= min ? v : def)
  n.funds = fin(n.funds, 250, 0)
  n.xp = fin(n.xp, 0, 0)
  n.level = Math.max(1, Math.floor(fin(n.level, 1, 1)))
  n.rep = Math.min(5, fin(n.rep, 3.5, 0))
  n.t = fin(n.t, 0, 0)
  n.surge = fin(n.surge, 0, 0)
  n.surgeCd = fin(n.surgeCd, 0, 0)
  n.nextArr = fin(n.nextArr, 3, 0)
  n.lastSeen = fin(n.lastSeen, Date.now(), 0)
  n.patients = n.patients.filter((p) => p && COND[p.cid] && Number.isFinite(p.pat) && Number.isFinite(p.pmax) && p.pmax > 0 && ['wait', 'treat', 'rec'].includes(p.st) && p.vit && typeof p.name === 'string')
  n.patients.forEach((p) => { if (!(p.tri >= 1 && p.tri <= 5)) { p.tri = null; p.acc = null } p.prog = fin(p.prog, 0, 0); p.rec = fin(p.rec, 0, 0) })
  n.nextId = Math.max(fin(n.nextId, 1, 1), 1 + n.patients.reduce((m, p) => Math.max(m, p.id || 0), 0))
  n.history = n.history.filter((h) => h && typeof h === 'object').slice(0, 120)
  n.depts = { ...n.depts, er: true }
  for (const k of Object.keys(n.staff)) { n.staff[k].count = Math.max(0, Math.floor(fin(n.staff[k].count, 0, 0))); n.staff[k].level = Math.min(STAFF_MAX, Math.max(1, Math.floor(fin(n.staff[k].level, 1, 1)))) }
  for (const k of Object.keys(n.upgrades)) { if (!UP_BY[k]) delete n.upgrades[k]; else n.upgrades[k] = Math.min(UP_BY[k].max, Math.max(0, Math.floor(fin(n.upgrades[k], 0, 0)))) }
  if (!Array.isArray(n.stats.byAc) || n.stats.byAc.length !== 6) n.stats.byAc = [0, 0, 0, 0, 0, 0]
  for (const k of Object.keys(ENUMS)) if (!ENUMS[k].includes(n.settings[k])) n.settings[k] = DEFAULT_SETTINGS[k]
  n.settings.hospitalName = String(n.settings.hospitalName || DEFAULT_SETTINGS.hospitalName).slice(0, 28)
  n.settings.director = String(n.settings.director || DEFAULT_SETTINGS.director).slice(0, 24)
  n.notes = []
  n.welcome = null
  return n
}

export function serialize(s) {
  const { notes, welcome, ...rest } = s
  return JSON.stringify({ v: SAVE_VERSION, app: 'hospitaltriage', savedAt: Date.now(), state: { ...rest, lastSeen: Date.now() } })
}

export function parseSave(text) {
  const j = JSON.parse(text)
  if (!j || typeof j !== 'object' || typeof j.state !== 'object' || j.state === null) throw new Error('This is not a Hospital Triage save.')
  if (typeof j.v !== 'number' || j.v > SAVE_VERSION) throw new Error('This save comes from a newer version.')
  return sanitize(j.state)
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return { state: newGame(), fresh: true, recovered: false }
    try {
      return { state: parseSave(raw), fresh: false, recovered: false }
    } catch (e) {
      try { localStorage.setItem(BACKUP_KEY, raw) } catch (_) {}
      return { state: newGame(), fresh: true, recovered: true }
    }
  } catch (e) {
    return { state: newGame(), fresh: true, recovered: false }
  }
}

export function saveGame(s) {
  try { localStorage.setItem(SAVE_KEY, serialize(s)); return true } catch (e) { return false }
}
export function wipeSave() {
  try { localStorage.removeItem(SAVE_KEY) } catch (e) {}
}
