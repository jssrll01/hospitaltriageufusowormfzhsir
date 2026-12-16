export const ACU = [null,
  { n: 1, label: 'Resuscitation', short: 'Critical', patience: 45, xp: 40 },
  { n: 2, label: 'Emergent', short: 'Emergent', patience: 70, xp: 28 },
  { n: 3, label: 'Urgent', short: 'Urgent', patience: 110, xp: 18 },
  { n: 4, label: 'Less urgent', short: 'Standard', patience: 160, xp: 11 },
  { n: 5, label: 'Non-urgent', short: 'Minor', patience: 220, xp: 7 }
]
export const DEPTS = [
  { id: 'er', name: 'General Emergency', lvl: 1, cost: 0, mult: 1.0, blurb: 'Everyday emergencies and walk-ins.' },
  { id: 'cardio', name: 'Cardiology', lvl: 3, cost: 2500, mult: 1.25, blurb: 'Heart and circulation cases.' },
  { id: 'trauma', name: 'Trauma and Orthopedics', lvl: 5, cost: 9000, mult: 1.4, blurb: 'Injuries, fractures and wounds.' },
  { id: 'peds', name: 'Pediatrics', lvl: 7, cost: 25000, mult: 1.5, blurb: 'Young patients and their families.' },
  { id: 'neuro', name: 'Neurology', lvl: 10, cost: 80000, mult: 1.7, blurb: 'Brain and nerve conditions.' },
  { id: 'pulm', name: 'Pulmonology', lvl: 13, cost: 220000, mult: 1.9, blurb: 'Breathing and lung conditions.' }
]
const RAW = [
  ['fever','Persistent Fever','er',4,60,14,'High temperature|Chills|Fatigue'],
  ['food','Food Poisoning','er',4,70,16,'Nausea|Cramping|Dehydration'],
  ['cold','Cold Symptoms','er',5,35,10,'Cough|Sore throat|Congestion'],
  ['allergy','Allergic Reaction','er',3,120,18,'Hives|Swelling|Itching'],
  ['abd','Abdominal Pain','er',3,140,22,'Sharp pain|Nausea|Tenderness'],
  ['sepsis','Suspected Sepsis','er',1,520,40,'Fever|Confusion|Rapid pulse'],
  ['palp','Heart Palpitations','cardio',3,160,20,'Fluttering chest|Dizziness|Anxiety'],
  ['chest','Chest Pain','cardio',2,300,28,'Chest pressure|Sweating|Arm ache'],
  ['arr','Arrhythmia','cardio',2,280,26,'Irregular pulse|Dizziness|Breathlessness'],
  ['arrest','Cardiac Arrest','cardio',1,700,45,'Unresponsive|No pulse|Collapse'],
  ['htn','Hypertensive Episode','cardio',3,170,20,'Headache|Blurred vision|Flushing'],
  ['sprain','Ankle Sprain','trauma',5,45,12,'Swelling|Bruising|Limping'],
  ['frac','Wrist Fracture','trauma',4,110,20,'Deformity|Swelling|Severe pain'],
  ['cut','Deep Laceration','trauma',3,130,18,'Heavy bleeding|Open wound|Pain'],
  ['head','Head Injury','trauma',2,320,30,'Disorientation|Headache|Vomiting'],
  ['multi','Multi-Trauma','trauma',1,760,48,'Multiple injuries|Low pressure|Pain'],
  ['earache','Ear Infection','peds',5,40,10,'Ear pain|Irritability|Mild fever'],
  ['croup','Croup','peds',3,150,18,'Barking cough|Noisy breathing|Fever'],
  ['rash','Childhood Rash','peds',4,65,12,'Red rash|Itching|Low fever'],
  ['dehyd','Pediatric Dehydration','peds',3,170,20,'Dry mouth|Lethargy|Sunken eyes'],
  ['asthp','Pediatric Asthma Attack','peds',2,290,26,'Wheezing|Tight chest|Rapid breathing'],
  ['migraine','Severe Migraine','neuro',4,90,16,'Throbbing pain|Light sensitivity|Nausea'],
  ['seiz','Seizure','neuro',2,330,30,'Convulsions|Confusion|Drowsiness'],
  ['stroke','Suspected Stroke','neuro',1,740,44,'Face drooping|Slurred speech|Weakness'],
  ['vertigo','Vertigo','neuro',4,85,14,'Spinning|Nausea|Imbalance'],
  ['neuralg','Nerve Pain','neuro',5,50,12,'Tingling|Burning|Numbness'],
  ['asthma','Asthma Flare','pulm',3,140,18,'Wheezing|Cough|Chest tightness'],
  ['pneu','Pneumonia','pulm',2,310,30,'Productive cough|Fever|Short breath'],
  ['copd','COPD Exacerbation','pulm',2,300,28,'Breathlessness|Wheeze|Fatigue'],
  ['pe','Suspected Embolism','pulm',1,720,46,'Sudden breathlessness|Sharp chest pain|Fast heart rate'],
  ['bronch','Bronchitis','pulm',5,48,12,'Cough|Mucus|Mild wheeze']
]
export const CONDITIONS = RAW.map(([id, name, dept, ac, fee, time, sym]) => ({ id, name, dept, ac, fee, time, sym: sym.split('|') }))
export const COND = Object.fromEntries(CONDITIONS.map((c) => [c.id, c]))
export const DEPT = Object.fromEntries(DEPTS.map((d) => [d.id, d]))
