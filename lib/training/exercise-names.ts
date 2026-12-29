import type { Locale } from "@/lib/i18n/config";
import { EXERCISE_CATALOG } from "@/lib/training/catalog";

/** Display names for every catalog exercise in both languages, from the
 * app's `exercise-content.ts`. Apart from the technique cues so the body
 * map and the palette can name an exercise without shipping them. A custom
 * exercise shows the name it synced. */
export const EXERCISE_NAMES: Record<string, Record<Locale, string>> = {
  // Documented library
  "barbell-back-squat": { es: "Sentadilla libre", en: "Squat" },
  "barbell-bench-press": { es: "Press banca", en: "Bench Press" },
  "incline-bench-press": {
    es: "Press banca inclinado",
    en: "Incline Bench Press",
  },
  "close-grip-bench-press": {
    es: "Press banca agarre cerrado",
    en: "Close-Grip Bench Press",
  },
  deadlift: { es: "Peso muerto convencional", en: "Conventional Deadlift" },
  "sumo-deadlift": { es: "Peso muerto sumo", en: "Sumo Deadlift" },
  "romanian-deadlift": { es: "Peso muerto rumano", en: "Romanian Deadlift" },
  "overhead-press": {
    es: "Press militar con barra",
    en: "Barbell Overhead Press",
  },
  "seated-barbell-press": {
    es: "Press militar sentado con barra",
    en: "Seated Barbell Press",
  },
  "seated-dumbbell-press": {
    es: "Press militar con mancuernas",
    en: "Dumbbell Overhead Press",
  },
  "lat-pulldown": { es: "Jalón al pecho", en: "Lat Pulldown" },
  "supinated-lat-pulldown": {
    es: "Jalón al pecho agarre supino",
    en: "Underhand Lat Pulldown",
  },
  "close-grip-lat-pulldown": {
    es: "Jalón al pecho agarre estrecho",
    en: "Close-Grip Lat Pulldown",
  },
  "wide-grip-lat-pulldown": {
    es: "Jalón al pecho agarre ancho",
    en: "Wide-Grip Lat Pulldown",
  },
  "leg-press": { es: "Prensa de piernas", en: "Leg Press" },
  "leg-extension": { es: "Extensión de cuádriceps", en: "Leg Extension" },
  "lying-leg-curl": { es: "Curl femoral", en: "Leg Curl" },
  "standing-leg-curl": {
    es: "Curl femoral de pie a una pierna",
    en: "Standing Single-Leg Curl",
  },
  "barbell-curl": { es: "Curl de bíceps con barra", en: "Barbell Bicep Curl" },
  "hammer-curl": { es: "Curl martillo", en: "Hammer Curl" },
  "cable-hammer-curl": {
    es: "Curl martillo en polea",
    en: "Cable Hammer Curl",
  },
  skullcrusher: {
    es: "Press francés acostado con mancuernas",
    en: "Lying Dumbbell French Press",
  },
  "barbell-skullcrusher": {
    es: "Press francés acostado con barra",
    en: "Lying Barbell French Press",
  },
  "back-extension": {
    es: "Hiperextensiones",
    en: "Back Extension (Hyperextension)",
  },
  crunch: { es: "Crunch en el piso", en: "Floor Crunch" },
  "cable-crunch": { es: "Crunch en polea", en: "Cable Crunch" },
  "decline-sit-up": {
    es: "Abdominales en banco declinado",
    en: "Decline Sit-Up",
  },
  "machine-crunch": { es: "Crunch en máquina", en: "Machine Crunch" },
  "standing-calf-raise": { es: "Elevación de pantorrillas", en: "Calf Raise" },
  // Support movements (preset tables)
  "machine-chest-press": {
    es: "Chest press en máquina",
    en: "Machine Chest Press",
  },
  "dumbbell-fly": { es: "Aperturas con mancuernas", en: "Dumbbell Fly" },
  "cable-fly": { es: "Aperturas en polea", en: "Cable Fly" },
  "machine-fly": {
    es: "Aperturas en máquina (pec deck)",
    en: "Machine Fly (Pec Deck)",
  },
  "lateral-raise": { es: "Elevaciones laterales", en: "Lateral Raise" },
  "cable-lateral-raise": {
    es: "Elevaciones laterales en polea",
    en: "Cable Lateral Raise",
  },
  "rear-delt-fly": {
    es: "Hombro posterior con mancuernas",
    en: "Dumbbell Rear Delt Fly",
  },
  "machine-rear-delt-fly": {
    es: "Hombro posterior en máquina",
    en: "Reverse Pec Deck",
  },
  "machine-shoulder-press": {
    es: "Press militar en máquina",
    en: "Machine Shoulder Press",
  },
  pullover: { es: "Pullover con mancuerna", en: "Dumbbell Pullover" },
  "cable-pullover": {
    es: "Pullover en polea (brazos rectos)",
    en: "Cable Pullover (Straight-Arm)",
  },
  "machine-row": { es: "Remo en máquina", en: "Machine Row" },
  "dumbbell-row": { es: "Remo con mancuernas", en: "Dumbbell Row" },
  "seated-cable-row": { es: "Remo sentado en polea", en: "Seated Cable Row" },
  "t-bar-row": { es: "Remo T", en: "T-Bar Row" },
  "hack-squat": { es: "Hack squat", en: "Hack Squat" },
  "bulgarian-split-squat": {
    es: "Sentadilla búlgara",
    en: "Bulgarian Split Squat",
  },
  "preacher-curl": { es: "Curl Scott", en: "Preacher Curl" },
  "spider-curl": {
    es: "Spider curl con mancuernas",
    en: "Dumbbell Spider Curl",
  },
  "barbell-spider-curl": {
    es: "Spider curl con barra",
    en: "Barbell Spider Curl",
  },
  "incline-dumbbell-curl": {
    es: "Curl inclinado con mancuerna",
    en: "Incline Dumbbell Curl",
  },
  "tricep-pushdown": {
    es: "Extensiones de tríceps en polea",
    en: "Tricep Pushdown",
  },
  "overhead-tricep-extension": {
    es: "Press francés sentado con mancuerna",
    en: "Seated Dumbbell French Press",
  },
  "cable-overhead-extension": {
    es: "Tríceps tras nuca en polea",
    en: "Cable Overhead Extension",
  },
  "french-press": {
    es: "Press francés sentado con barra",
    en: "Seated Barbell French Press",
  },
  "cable-kickback": { es: "Kickback en polea", en: "Cable Kickback" },
  // Equipment variants (seed v10)
  "dumbbell-bench-press": {
    es: "Press banca con mancuernas",
    en: "Dumbbell Bench Press",
  },
  "smith-machine-bench-press": {
    es: "Press banca en Smith",
    en: "Smith Machine Bench Press",
  },
  "incline-dumbbell-press": {
    es: "Press inclinado con mancuernas",
    en: "Incline Dumbbell Press",
  },
  "goblet-squat": { es: "Sentadilla goblet", en: "Goblet Squat" },
  "smith-machine-squat": {
    es: "Sentadilla en Smith",
    en: "Smith Machine Squat",
  },
  "walking-lunge": { es: "Desplantes caminando", en: "Walking Lunge" },
  "reverse-lunge": { es: "Desplantes hacia atrás", en: "Reverse Lunge" },
  "barbell-row": { es: "Remo con barra", en: "Barbell Row" },
  "chest-supported-row": {
    es: "Remo con mancuernas en banco inclinado",
    en: "Chest-Supported Dumbbell Row",
  },
  "pull-up": { es: "Dominadas", en: "Pull-Up" },
  "assisted-pull-up": { es: "Dominadas asistidas", en: "Assisted Pull-Up" },
  "dumbbell-romanian-deadlift": {
    es: "Peso muerto rumano con mancuernas",
    en: "Dumbbell Romanian Deadlift",
  },
  "hip-thrust": { es: "Hip thrust con barra", en: "Barbell Hip Thrust" },
  "dumbbell-curl": {
    es: "Curl de bíceps con mancuernas",
    en: "Dumbbell Bicep Curl",
  },
  "cable-curl": { es: "Curl de bíceps en polea", en: "Cable Bicep Curl" },
  "machine-preacher-curl": {
    es: "Curl Scott en máquina",
    en: "Machine Preacher Curl",
  },
  "dumbbell-kickback": {
    es: "Kickback con mancuerna",
    en: "Dumbbell Kickback",
  },
  "machine-lateral-raise": {
    es: "Elevaciones laterales en máquina",
    en: "Machine Lateral Raise",
  },
  "seated-calf-raise": {
    es: "Elevación de pantorrillas sentado",
    en: "Seated Calf Raise",
  },
  "single-leg-calf-raise": {
    es: "Elevación de pantorrilla a una pierna con mancuerna",
    en: "Single-Leg Dumbbell Calf Raise",
  },
  // Home training (seed v19)
  "push-up": { es: "Lagartijas", en: "Push-Up" },
  "deficit-push-up": { es: "Lagartijas con déficit", en: "Deficit Push-Up" },
  "decline-push-up": {
    es: "Lagartijas declinadas (pies elevados)",
    en: "Decline Push-Up (Feet Elevated)",
  },
  "close-grip-push-up": {
    es: "Lagartijas con agarre cerrado",
    en: "Close-Grip Push-Up",
  },
  "dumbbell-floor-press": {
    es: "Press en el piso con mancuernas",
    en: "Dumbbell Floor Press",
  },
  "chin-up": { es: "Dominadas supinas", en: "Chin-Up" },
  "negative-pull-up": { es: "Dominadas negativas", en: "Negative Pull-Up" },
  "band-assisted-pull-up": {
    es: "Dominadas asistidas con banda",
    en: "Band-Assisted Pull-Up",
  },
  "band-lat-pulldown": {
    es: "Jalón al pecho con banda",
    en: "Band Lat Pulldown",
  },
  "band-row": { es: "Remo con banda", en: "Band Row" },
  "band-face-pull": { es: "Face pull con banda", en: "Band Face Pull" },
  "band-pull-apart": { es: "Pull-apart con banda", en: "Band Pull-Apart" },
  "split-squat": {
    es: "Desplante estático con mancuernas",
    en: "Dumbbell Split Squat",
  },
  "front-foot-elevated-split-squat": {
    es: "Desplante con pie delantero elevado",
    en: "Front-Foot-Elevated Split Squat",
  },
  "step-up": { es: "Subida al banco con mancuernas", en: "Dumbbell Step-Up" },
  "single-leg-romanian-deadlift": {
    es: "Peso muerto rumano a una pierna",
    en: "Single-Leg Romanian Deadlift",
  },
  "nordic-hamstring-curl": { es: "Curl nórdico", en: "Nordic Hamstring Curl" },
  "sliding-leg-curl": { es: "Curl femoral deslizante", en: "Sliding Leg Curl" },
  "sissy-squat": { es: "Sentadilla sissy", en: "Sissy Squat" },
  "kettlebell-swing": { es: "Swing con kettlebell", en: "Kettlebell Swing" },
  "kettlebell-goblet-squat": {
    es: "Sentadilla goblet con kettlebell",
    en: "Kettlebell Goblet Squat",
  },
  "hanging-knee-raise": {
    es: "Elevación de rodillas colgado",
    en: "Hanging Knee Raise",
  },
  // Variants (seed v22)
  "smith-machine-shoulder-press": {
    es: "Press militar en Smith",
    en: "Smith Machine Shoulder Press",
  },
  "single-arm-dumbbell-shoulder-press": {
    es: "Press militar a una mano con mancuerna",
    en: "Single-Arm Dumbbell Shoulder Press",
  },
  "smith-machine-incline-press": {
    es: "Press inclinado en Smith",
    en: "Smith Machine Incline Press",
  },
  "machine-incline-press": {
    es: "Press inclinado en máquina",
    en: "Machine Incline Press",
  },
  "incline-push-up": {
    es: "Lagartijas inclinadas (manos elevadas)",
    en: "Incline Push-Up (Hands Elevated)",
  },
  "cable-rear-delt-fly": {
    es: "Hombro posterior en polea",
    en: "Cable Rear Delt Fly",
  },
  "cable-face-pull": { es: "Face pull en polea", en: "Cable Face Pull" },
  "single-arm-cable-row": {
    es: "Remo en polea a una mano",
    en: "Single-Arm Cable Row",
  },
  "inverted-row": { es: "Remo invertido", en: "Inverted Row" },
  "single-arm-lat-pulldown": {
    es: "Jalón al pecho a una mano",
    en: "Single-Arm Lat Pulldown",
  },
  "single-leg-press": { es: "Prensa a una pierna", en: "Single-Leg Press" },
  "machine-hip-thrust": {
    es: "Hip thrust en máquina",
    en: "Machine Hip Thrust",
  },
  "smith-machine-hip-thrust": {
    es: "Hip thrust en Smith",
    en: "Smith Machine Hip Thrust",
  },
  "single-leg-hip-thrust": {
    es: "Hip thrust a una pierna",
    en: "Single-Leg Hip Thrust",
  },
  "glute-bridge": { es: "Puente de glúteo", en: "Glute Bridge" },
  "seated-leg-curl": { es: "Curl femoral sentado", en: "Seated Leg Curl" },
  "single-leg-extension": {
    es: "Extensión de cuádriceps a una pierna",
    en: "Single-Leg Extension",
  },
  "calf-press": { es: "Pantorrillas en prensa", en: "Calf Press (Leg Press)" },
  "concentration-curl": { es: "Curl concentrado", en: "Concentration Curl" },
  "dumbbell-preacher-curl": {
    es: "Curl Scott a una mano con mancuerna",
    en: "Single-Arm Dumbbell Preacher Curl",
  },
  "bayesian-cable-curl": {
    es: "Curl bayesiano en polea",
    en: "Bayesian Cable Curl",
  },
  "band-curl": { es: "Curl de bíceps con banda", en: "Band Bicep Curl" },
  "single-arm-dumbbell-overhead-extension": {
    es: "Tríceps tras nuca a una mano con mancuerna",
    en: "Single-Arm Dumbbell Overhead Extension",
  },
  "single-arm-cable-overhead-extension": {
    es: "Tríceps tras nuca en polea a una mano",
    en: "Single-Arm Cable Overhead Extension",
  },
  "rope-pushdown": {
    es: "Extensiones de tríceps en polea con cuerda",
    en: "Rope Pushdown",
  },
  "single-arm-cable-pushdown": {
    es: "Extensión de tríceps en polea a una mano",
    en: "Single-Arm Cable Pushdown",
  },
  "band-pushdown": {
    es: "Extensiones de tríceps con banda",
    en: "Band Pushdown",
  },
  // Glutes on their own (seed v23)
  "hip-abduction-machine": {
    es: "Abducción de cadera en máquina",
    en: "Machine Hip Abduction",
  },
  "cable-glute-kickback": {
    es: "Patada de glúteo en polea",
    en: "Cable Glute Kickback",
  },
};

const CATALOG_NAMES = new Map(EXERCISE_CATALOG.map((e) => [e.id, e.name]));

/** What to call an exercise id: the localized catalog name, else the name a
 * custom exercise synced, else the catalog's English, else the id itself. */
export const exerciseLabel = (
  id: string,
  locale: Locale,
  customNames: Record<string, string>,
): string =>
  EXERCISE_NAMES[id]?.[locale] ??
  customNames[id] ??
  CATALOG_NAMES.get(id) ??
  id;
