import type { Locale } from "@/lib/i18n/config";
import { isOneOf } from "@/lib/utils";

/**
 * The live examples a guide can place with `<AppDemo id="…" />`. The app
 * (`scripts/sync-docs/convert.ts`, `DEMO_IDS` in its `src/features/docs/demos`)
 * draws the real component there, to try; the web draws a still figure that
 * names it (`components/docs/AppDemo.tsx`). An id is a contract with the
 * app: add one there first, never rename one.
 */
export const APP_DEMO_IDS = [
  "set-row",
  "effort",
  "suggestion",
  "plates",
  "effort-check",
  "rest",
  "kcal-macros",
  "body-map",
  "trend",
] as const;

export type AppDemoId = (typeof APP_DEMO_IDS)[number];

export const isAppDemoId = (value: unknown): value is AppDemoId =>
  isOneOf(APP_DEMO_IDS, value);

type DemoCopy = { title: string; body: string };

/** The frame's label, the same for every demo. */
export const APP_DEMO_LABEL: Record<Locale, string> = {
  en: "Interactive in the app",
  es: "Interactivo en la app",
};

/**
 * Each demo's name and one sentence on what the app's version lets you try.
 * Bilingual copy lives here, beside the ids, like the other content modules:
 * a new id fails `app-demos.test.ts` until both languages have it.
 */
export const APP_DEMO_COPY: Record<AppDemoId, Record<Locale, DemoCopy>> = {
  "set-row": {
    en: {
      title: "Logging a set",
      body: "In the app's guide you type the reps, pick the load and tap the check, as in a real session. Nothing is saved.",
    },
    es: {
      title: "Registrar una serie",
      body: "En la guía de la app escribes las reps, eliges la carga y tocas la palomita, como en una sesión real. No se guarda nada.",
    },
  },
  effort: {
    en: {
      title: "RIR and RPE",
      body: "In the app's guide you pick how hard a set was and see the same effort read as reps in reserve and as RPE.",
    },
    es: {
      title: "RIR y RPE",
      body: "En la guía de la app eliges qué tan exigente fue una serie y ves el mismo esfuerzo leído como repeticiones en reserva y como RPE.",
    },
  },
  suggestion: {
    en: {
      title: "The suggested load",
      body: "In the app's guide you change last session's set and watch the next suggestion go up, hold or drop.",
    },
    es: {
      title: "La carga sugerida",
      body: "En la guía de la app cambias la serie de la sesión anterior y ves cómo la siguiente sugerencia sube, se queda o baja.",
    },
  },
  plates: {
    en: {
      title: "Plates on the bar",
      body: "In the app's guide you tap plates onto a bar and read the total and what goes on each side.",
    },
    es: {
      title: "Discos en la barra",
      body: "En la guía de la app tocas discos para cargar una barra y lees el total y lo que va en cada lado.",
    },
  },
  "effort-check": {
    en: {
      title: "The effort check",
      body: "In the app's guide a few sample sessions show when your ratings don't add up with the load and the reps.",
    },
    es: {
      title: "La revisión del esfuerzo",
      body: "En la guía de la app unas sesiones de ejemplo muestran cuándo tus valoraciones no cuadran con la carga y las reps.",
    },
  },
  rest: {
    en: {
      title: "The rest timer",
      body: "In the app's guide a sample rest counts down, and you add time or skip it as you would between sets.",
    },
    es: {
      title: "El temporizador de descanso",
      body: "En la guía de la app corre un descanso de ejemplo, y le sumas tiempo o lo omites como entre series.",
    },
  },
  "kcal-macros": {
    en: {
      title: "Calories and macros",
      body: "In the app's guide a sample day adds up against its targets, calories first, then protein, carbs and fat.",
    },
    es: {
      title: "Calorías y macros",
      body: "En la guía de la app un día de ejemplo se suma contra sus objetivos, primero las calorías y luego proteína, carbohidratos y grasa.",
    },
  },
  "body-map": {
    en: {
      title: "The body map",
      body: "In the app's guide a sample week's sets light up the muscles they trained, and a tap names each one.",
    },
    es: {
      title: "El mapa corporal",
      body: "En la guía de la app las series de una semana de ejemplo iluminan los músculos que trabajaron, y un toque nombra cada uno.",
    },
  },
  trend: {
    en: {
      title: "Records and the estimated max",
      body: "In the app's guide sample sessions draw an exercise's estimated max over the weeks and star its records.",
    },
    es: {
      title: "Récords y máximo estimado",
      body: "En la guía de la app unas sesiones de ejemplo dibujan el máximo estimado de un ejercicio a lo largo de las semanas y marcan sus récords.",
    },
  },
};

/** A demo's copy; throws on an id outside `APP_DEMO_IDS`, so a typo in a
 * guide fails the build instead of drawing an empty figure. */
export const appDemoCopy = (id: string, locale: Locale): DemoCopy => {
  if (!isAppDemoId(id))
    throw new Error(
      `AppDemo: unknown demo "${id}"; use one of APP_DEMO_IDS (lib/docs/app-demos.ts).`,
    );
  return APP_DEMO_COPY[id][locale];
};
