import { Activity, Ambulance, Baby, BedDouble, Brain, Briefcase, Building2, ClipboardList, Coffee, Coins, Droplets, Flame, Gauge, Heart, HeartPulse, LayoutDashboard, Lock, Pill, Settings, Siren, Stethoscope, Target, Trophy, Users, Wind, Wrench, Zap } from 'lucide-react'
export const ICONS = {
  dash: LayoutDashboard, triage: ClipboardList, team: Users, upgrades: Building2, records: Trophy, settings: Settings,
  er: Siren, cardio: HeartPulse, trauma: Activity, peds: Baby, neuro: Brain, pulm: Wind,
  doctor: Stethoscope, nurse: Heart, paramedic: Ambulance, tech: Wrench, admin: Briefcase,
  beds: BedDouble, waiting: Users, staffRoom: Coffee, scanner: Gauge, lab: Droplets, billing: Coins, pharmacy: Pill,
  triageKit: ClipboardList, ambulance: Ambulance, generator: Zap, vault: Lock, comfort: Heart, rush: Flame, education: Target
}
export function Ico({ n, size = 18, ...p }) {
  const C = ICONS[n] || Activity
  return <C size={size} {...p} />
}
