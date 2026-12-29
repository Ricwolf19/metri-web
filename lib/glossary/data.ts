import type { Locale } from "@/lib/i18n/config";

/**
 * The glossary — a single source of truth for the technical terms used across
 * calculators, docs and the site. Each entry is bilingual and links to the
 * guides where the concept is covered, so readers can jump from a highlighted
 * term straight to a definition (and from there to the full guide).
 *
 * `id` is the anchor used by the <Term> component (`/docs/glossary#<id>`).
 */
type L = Record<Locale, string>;

export type GlossaryTerm = {
  id: string;
  term: L;
  def: L;
  /** Related doc slugs (content/docs/{locale}/<slug>.mdx). */
  related?: string[];
};

export const localize = (value: L, locale: Locale): string => value[locale];

export const GLOSSARY: GlossaryTerm[] = [
  {
    id: "bmr",
    term: { en: "BMR", es: "TMB" },
    def: {
      en: "Basal Metabolic Rate: calories your body burns at complete rest to keep you alive.",
      es: "Tasa Metabólica Basal: calorías que tu cuerpo quema en reposo total para mantenerte con vida.",
    },
    related: ["bmr-tdee-guide", "tdee"],
  },
  {
    id: "tdee",
    term: { en: "TDEE", es: "TDEE" },
    def: {
      en: "Total Daily Energy Expenditure: all the calories you burn in a day, including activity. Your maintenance level.",
      es: "Gasto Energético Diario Total: todas las calorías que quemas al día, incluida la actividad. Tu nivel de mantenimiento.",
    },
    related: ["bmr-tdee-guide", "personalizing-your-diet"],
  },
  {
    id: "maintenance",
    term: { en: "Maintenance calories", es: "Calorías de mantenimiento" },
    def: {
      en: "The intake at which your weight stays stable: equal to your TDEE.",
      es: "La ingesta con la que tu peso se mantiene estable: igual a tu TDEE.",
    },
    related: ["personalizing-your-diet"],
  },
  {
    id: "deficit",
    term: { en: "Calorie deficit", es: "Déficit calórico" },
    def: {
      en: "Eating fewer calories than you burn, so the body uses stored energy and you lose weight.",
      es: "Comer menos calorías de las que quemas, así el cuerpo usa energía almacenada y pierdes peso.",
    },
    related: ["personalizing-your-diet"],
  },
  {
    id: "surplus",
    term: { en: "Calorie surplus", es: "Superávit calórico" },
    def: {
      en: "Eating more calories than you burn: needed to gain muscle and weight.",
      es: "Comer más calorías de las que quemas: necesario para ganar músculo y peso.",
    },
    related: ["personalizing-your-diet"],
  },
  {
    id: "adaptive-thermogenesis",
    term: { en: "Adaptive thermogenesis", es: "Termogénesis adaptativa" },
    def: {
      en: "Expenditure falling as you lose weight and rising as you gain, beyond what the size change alone explains: yesterday's deficit becomes today's maintenance.",
      es: "El gasto que baja al perder peso y sube al ganarlo, más allá de lo que explica el cambio de tamaño: el déficit de ayer se vuelve el mantenimiento de hoy.",
    },
    related: ["adaptive-thermogenesis", "tdee"],
  },
  {
    id: "macros",
    term: { en: "Macros", es: "Macros" },
    def: {
      en: "Macronutrients: protein, carbohydrates and fat, the three nutrients that supply calories.",
      es: "Macronutrientes: proteína, carbohidratos y grasa, los tres nutrientes que aportan calorías.",
    },
    related: ["macros", "macros-calculator-guide"],
  },
  {
    id: "protein",
    term: { en: "Protein", es: "Proteína" },
    def: {
      en: "The macronutrient that builds and repairs muscle. Lifters target ~1.6–2.2 g per kg of bodyweight.",
      es: "El macronutriente que construye y repara músculo. Quienes entrenan apuntan a ~1.6–2.2 g por kg de peso.",
    },
    related: ["macros"],
  },
  {
    id: "insulin-sensitivity",
    term: { en: "Insulin sensitivity", es: "Sensibilidad a la insulina" },
    def: {
      en: "How strongly your cells respond to insulin. Training, muscle, sleep and losing excess fat raise it.",
      es: "Qué tan fuerte responden tus células a la insulina. Entrenar, el músculo, dormir y perder la grasa que sobra la suben.",
    },
    related: ["insulin-sensitivity", "diet-quality"],
  },
  {
    id: "bmi",
    term: { en: "BMI", es: "IMC" },
    def: {
      en: "Body Mass Index: weight relative to height. A population screening tool, not a body-composition measure.",
      es: "Índice de Masa Corporal: peso en relación a la altura. Herramienta de tamizaje poblacional, no mide composición corporal.",
    },
    related: ["bmi-healthy-weight"],
  },
  {
    id: "body-fat",
    term: { en: "Body fat %", es: "% de grasa corporal" },
    def: {
      en: "The proportion of your bodyweight that is fat. Better than BMI for assessing composition.",
      es: "La proporción de tu peso que es grasa. Mejor que el IMC para evaluar composición.",
    },
    related: ["body-fat-guide"],
  },
  {
    id: "navy-method",
    term: { en: "Navy method", es: "Método Navy" },
    def: {
      en: "A body-fat estimate from circumference measurements (neck, waist, and hips for women).",
      es: "Una estimación de grasa corporal a partir de circunferencias (cuello, cintura y cadera en mujeres).",
    },
    related: ["body-fat-guide"],
  },
  {
    id: "ffmi",
    term: { en: "FFMI", es: "FFMI" },
    def: {
      en: "Fat-Free Mass Index: lean mass relative to height. A way to gauge muscularity independent of fat.",
      es: "Índice de Masa Libre de Grasa: masa magra en relación a la altura. Mide musculatura independiente de la grasa.",
    },
    related: ["ffmi-guide"],
  },
  {
    id: "lean-mass",
    term: { en: "Lean body mass", es: "Masa magra" },
    def: {
      en: "Everything in your body that isn't fat: muscle, bone, organs and water.",
      es: "Todo en tu cuerpo que no es grasa: músculo, hueso, órganos y agua.",
    },
    related: ["ffmi-guide", "body-fat-guide"],
  },
  {
    id: "sarcopenia",
    term: { en: "Sarcopenia", es: "Sarcopenia" },
    def: {
      en: "The loss of muscle strength and mass with age, to the point it affects daily life and raises the risk of falls and fractures. Strength training is the main defence.",
      es: "La pérdida de fuerza y masa muscular con la edad, hasta el punto de afectar la vida diaria y subir el riesgo de caídas y fracturas. El entrenamiento de fuerza es la principal defensa.",
    },
    related: ["why-training-matters"],
  },
  {
    id: "osteoporosis",
    term: { en: "Osteoporosis", es: "Osteoporosis" },
    def: {
      en: "A loss of bone density and strength that makes bones break more easily. Loading bones through strength and impact training helps keep them dense.",
      es: "Una pérdida de densidad y resistencia del hueso que hace que se rompa con más facilidad. Cargar los huesos con entrenamiento de fuerza y de impacto ayuda a mantenerlos densos.",
    },
    related: ["why-training-matters"],
  },
  {
    id: "somatotype",
    term: { en: "Somatotype", es: "Somatotipo" },
    def: {
      en: "The ectomorph, mesomorph or endomorph label: a snapshot of fat, muscle and frame that changes as you train, not a plan.",
      es: "La etiqueta de ectomorfo, mesomorfo o endomorfo: una foto de grasa, músculo y complexión que cambia al entrenar, no un plan.",
    },
    related: ["somatotypes"],
  },
  {
    id: "one-rep-max",
    term: { en: "1RM (one-rep max)", es: "1RM (repetición máxima)" },
    def: {
      en: "The most weight you can lift for a single rep of an exercise. Estimated from submaximal sets.",
      es: "El máximo peso que puedes levantar en una sola repetición. Se estima a partir de series submáximas.",
    },
    related: ["one-rep-max-guide", "progressive-overload"],
  },
  {
    id: "progressive-overload",
    term: { en: "Progressive overload", es: "Sobrecarga progresiva" },
    def: {
      en: "Gradually increasing the demands on a muscle (weight, reps or sets) to keep driving adaptation.",
      es: "Aumentar gradualmente la demanda sobre un músculo (peso, reps o series) para seguir provocando adaptación.",
    },
    related: ["progressive-overload"],
  },
  {
    id: "hypertrophy",
    term: { en: "Hypertrophy", es: "Hipertrofia" },
    def: {
      en: "Muscle growth: an increase in the size of muscle fibers from training.",
      es: "Crecimiento muscular: un aumento del tamaño de las fibras musculares por el entrenamiento.",
    },
    related: ["volume-frequency", "progressive-overload"],
  },
  {
    id: "volume",
    term: { en: "Volume", es: "Volumen" },
    def: {
      en: "Total work done: usually counted as hard sets per muscle per week.",
      es: "Trabajo total realizado: normalmente se cuenta como series efectivas por músculo por semana.",
    },
    related: ["volume-frequency"],
  },
  {
    id: "frequency",
    term: { en: "Frequency", es: "Frecuencia" },
    def: {
      en: "How often you train a muscle or movement per week.",
      es: "Con qué frecuencia entrenas un músculo o movimiento por semana.",
    },
    related: ["volume-frequency"],
  },
  {
    id: "warm-up",
    term: { en: "Warm-up", es: "Calentamiento" },
    def: {
      en: "The general work before lifting: a few minutes of easy movement, then mobility for the joints you'll use. Ramp-up sets come after it.",
      es: "El trabajo general antes de levantar: unos minutos de movimiento suave y movilidad para las articulaciones que vas a usar. Las series de aproximación van después.",
    },
    related: ["warm-up-sets", "how-swaps-warmups"],
  },
  {
    id: "ramp-up-set",
    term: { en: "Ramp-up sets", es: "Series de aproximación" },
    def: {
      en: "Short, easy sets of the same exercise with less weight, on the way to the working weight. Also called warm-up or approximation sets. They don't count as volume.",
      es: "Series cortas y fáciles del mismo ejercicio con menos peso, camino al peso de trabajo. También les dicen series de calentamiento. No cuentan como volumen.",
    },
    related: ["warm-up-sets", "progressive-overload"],
  },
  {
    id: "working-set",
    term: { en: "Working sets", es: "Series efectivas" },
    def: {
      en: "The sets your plan asks for, at the day's real weight and effort. Also called effective or hard sets. They are the ones that count as volume.",
      es: "Las series que pide tu plan, con el peso y el esfuerzo reales del día. También les dicen series de trabajo o series duras. Son las que cuentan como volumen.",
    },
    related: ["warm-up-sets", "volume-frequency"],
  },
  {
    id: "top-set",
    term: { en: "Top set", es: "Top set" },
    def: {
      en: "The heaviest set of an exercise that day, often taken to failure or close to it. Lighter back-off sets may follow.",
      es: "La serie más pesada de un ejercicio ese día, muchas veces al fallo o cerca. Después pueden ir series back-off, más ligeras.",
    },
    related: ["set-types", "how-progression"],
  },
  {
    id: "back-off-set",
    term: { en: "Back-off sets", es: "Series back-off" },
    def: {
      en: "Lighter sets done after the top set, to add volume with less fatigue.",
      es: "Series más ligeras que van después del top set, para sumar volumen con menos fatiga.",
    },
    related: ["set-types"],
  },
  {
    id: "drop-set",
    term: { en: "Drop set", es: "Drop set" },
    def: {
      en: "A set taken to failure or close, then continued right away with less weight, once or several times. It saves time on isolation work.",
      es: "Una serie llevada al fallo o cerca, que sigue de inmediato con menos peso, una o varias veces. Ahorra tiempo en el trabajo de aislamiento.",
    },
    related: ["set-types"],
  },
  {
    id: "superset",
    term: { en: "Superset", es: "Superserie" },
    def: {
      en: "Two exercises back to back with little or no rest between them. Pairing opposite muscles keeps your reps up. Pairing the same muscle costs you some.",
      es: "Dos ejercicios seguidos, con poco o ningún descanso entre ellos. Con músculos opuestos conservas tus reps. Con el mismo músculo pierdes algunas.",
    },
    related: ["set-types", "volume-frequency"],
  },
  {
    id: "rest-pause",
    term: { en: "Rest-pause", es: "Rest-pause" },
    def: {
      en: "A hard set, a pause of some 15 to 30 seconds, then a few more reps with the same weight.",
      es: "Una serie dura, una pausa de unos 15 a 30 segundos y unas reps más con el mismo peso.",
    },
    related: ["set-types"],
  },
  {
    id: "cluster-set",
    term: { en: "Cluster sets", es: "Series cluster" },
    def: {
      en: "Heavy sets split into small groups of reps with short rests inside, so the reps slow down less.",
      es: "Series pesadas divididas en grupos pequeños de reps, con descansos cortos adentro, para que las reps pierdan menos velocidad.",
    },
    related: ["set-types"],
  },
  {
    id: "unilateral",
    term: { en: "Unilateral", es: "Unilateral" },
    def: {
      en: "Training one side at a time (a split squat, a single-arm row): each side does the same sets and reps, and a set counts once, not once per side.",
      es: "Entrenar un lado a la vez (sentadilla búlgara, remo a una mano): cada lado hace las mismas series y reps, y la serie cuenta una vez, no una por lado.",
    },
    related: ["progressive-overload", "volume-frequency"],
  },
  {
    id: "rir",
    term: { en: "RIR", es: "RIR" },
    def: {
      en: "Reps in reserve: how many reps you stop short of failure. A way to gauge effort.",
      es: "Repeticiones en reserva: cuántas reps te quedan antes del fallo. Una forma de medir el esfuerzo.",
    },
    related: ["training-intensity"],
  },
  {
    id: "failure",
    term: { en: "Failure", es: "Fallo" },
    def: {
      en: "The point where you can't complete another rep with good form.",
      es: "El punto donde no puedes completar otra repetición con buena técnica.",
    },
    related: ["training-intensity"],
  },
  {
    id: "rom",
    term: { en: "ROM", es: "ROM" },
    def: {
      en: "Range of motion: how far a joint travels during a rep. Full ROM generally builds more muscle.",
      es: "Rango de movimiento: cuánto se desplaza una articulación en una repetición. El ROM completo suele construir más músculo.",
    },
    related: ["lifting-technique"],
  },
  {
    id: "tut",
    term: { en: "TUT", es: "TUT" },
    def: {
      en: "Time under tension: how long a muscle is loaded during a set (~20–40 s).",
      es: "Tiempo bajo tensión: cuánto tiempo está cargado un músculo durante una serie (~20–40 s).",
    },
    related: ["lifting-technique"],
  },
  {
    id: "apnea",
    term: { en: "Apnea (breath hold)", es: "Apnea (aire retenido)" },
    def: {
      en: "Holding your breath on purpose to brace: a deep belly breath held through the hardest part of a heavy rep (the Valsalva maneuver), let out at the top. It raises blood pressure for those seconds, so with high blood pressure, heart disease or an eye condition, ask your doctor before lifting heavy this way. Not to be confused with sleep apnea, pauses in breathing during sleep.",
      es: "Aguantar el aire a propósito para estabilizar el tronco: una inspiración profunda con la barriga, retenida durante la parte más dura de una repetición pesada (maniobra de Valsalva) y soltada arriba. Sube la presión arterial durante esos segundos, así que con hipertensión, una enfermedad del corazón o de los ojos, consulta a tu médico antes de entrenar pesado así. No confundir con la apnea del sueño, pausas al respirar mientras duermes.",
    },
    related: ["lifting-technique", "sleep-quality"],
  },
  {
    id: "met",
    term: { en: "MET", es: "MET" },
    def: {
      en: "Metabolic equivalent: a measure of an activity's intensity used to estimate calories burned.",
      es: "Equivalente metabólico: una medida de la intensidad de una actividad para estimar calorías quemadas.",
    },
    related: ["tdee"],
  },
  {
    id: "wilks-dots",
    term: { en: "Wilks / DOTS", es: "Wilks / DOTS" },
    def: {
      en: "Scores that compare powerlifting totals across bodyweights, so lifters of different sizes can be ranked fairly.",
      es: "Puntuaciones que comparan totales de powerlifting entre pesos corporales, para clasificar de forma justa a personas de distinto tamaño.",
    },
    related: ["one-rep-max-guide"],
  },
  {
    id: "sleep-hygiene",
    term: { en: "Sleep hygiene", es: "Higiene del sueño" },
    def: {
      en: "The daily habits that set up good sleep: a fixed wake time, morning light, caffeine and alcohol cut-offs, a cool dark room.",
      es: "Los hábitos diarios que preparan un buen sueño: hora fija de despertar, luz por la mañana, límites para la cafeína y el alcohol, un cuarto fresco y oscuro.",
    },
    related: ["sleep-quality", "sleep"],
  },
];
