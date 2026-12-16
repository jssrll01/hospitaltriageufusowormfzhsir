export const DEFAULT_SETTINGS = {
  theme: 'system', textSize: 'm', density: 'comfortable', motion: 'full', corners: 'soft',
  numFmt: 'compact', currency: '$', hospitalName: 'St. Meridian General', director: 'Dr. Avery',
  autoTriage: true, autoTreat: false, sort: 'urgency', speed: 1, sound: false, vibrate: true,
  showVitals: true, toastPos: 'top', focus: 'any',
  notifyArrival: true, notifyDischarge: true, notifyLost: true, notifyMisc: true
}
export const ENUMS = {
  theme: ['system', 'light', 'dark'], textSize: ['s', 'm', 'l'], density: ['comfortable', 'compact'],
  motion: ['full', 'reduced', 'off'], corners: ['soft', 'round', 'sharp'], numFmt: ['compact', 'full'],
  currency: ['$', '€', '£', '¥'], sort: ['urgency', 'arrival', 'patience', 'fee'], speed: [1, 1.5, 2],
  toastPos: ['top', 'bottom'], focus: ['any', 'er', 'cardio', 'trauma', 'peds', 'neuro', 'pulm']
}
