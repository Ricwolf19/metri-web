import { EMPTY_MESSAGE, type MessageInput } from "./model";

/**
 * Starting points for the composer, in both languages. `[[…]]` is a blank to
 * fill in: `messageProblems` keeps a message with one left from going out.
 */
export type MessageTemplate = {
  id: string;
  name: string;
  /** When to reach for it. */
  hint: string;
  message: MessageInput;
};

const template = (
  id: string,
  name: string,
  hint: string,
  content: MessageInput["content"],
  rest: Partial<MessageInput> = {},
): MessageTemplate => ({
  id,
  name,
  hint,
  message: { ...EMPTY_MESSAGE, ...rest, content },
});

export const MESSAGE_TEMPLATES: readonly MessageTemplate[] = [
  template(
    "feature",
    "New feature",
    "Something new on the site or in the app",
    {
      en: {
        subject: "New in Metri: [[feature]]",
        heading: "[[Feature]] is here",
        body: "You can now [[what it lets them do, in one sentence]].\n\n- [[What changes for them]]\n- [[Where to find it]]\n\nIt's free, like the rest of Metri. If something doesn't work as you expect, tell us from the [contact page](/contact).",
        ctaLabel: "Try it",
        ctaUrl: "/[[path]]",
      },
      es: {
        subject: "Nuevo en Metri: [[función]]",
        heading: "Ya está aquí [[función]]",
        body: "Ahora puedes [[qué les permite hacer, en una frase]].\n\n- [[Qué cambia para ellos]]\n- [[Dónde encontrarlo]]\n\nEs gratis, como el resto de Metri. Si algo no funciona como esperas, cuéntanos desde la [página de contacto](/es/contacto).",
        ctaLabel: "Pruébalo",
        ctaUrl: "/es/[[ruta]]",
      },
    },
  ),
  template(
    "announcement",
    "Announcement",
    "News that isn't a feature: a launch, a change, a date",
    {
      en: {
        subject: "[[The news, in a few words]]",
        heading: "[[The news]]",
        body: "[[What is happening, and when.]]\n\n[[What it means for them, and whether they need to do anything.]]",
        ctaLabel: "",
        ctaUrl: "",
      },
      es: {
        subject: "[[La noticia, en pocas palabras]]",
        heading: "[[La noticia]]",
        body: "[[Qué va a pasar y cuándo.]]\n\n[[Qué significa para ellos y si tienen que hacer algo.]]",
        ctaLabel: "",
        ctaUrl: "",
      },
    },
  ),
  template(
    "programs",
    "Training programs",
    "Points to the programs and warm-ups to print or keep",
    {
      en: {
        subject: "Five training programs to print or keep",
        heading: "Pick a program and start this week",
        body: "Metri's built-in programs are on the site, whole: every phase, set, rep and rest.\n\n- **For the gym**: Foundations if you're starting, Progression if you already train.\n- **At home**: three, four or five days with dumbbells, a bench and a bar.\n\nDownload any of them as a PDF, a spreadsheet or plain text. The warm-ups are there too.",
        ctaLabel: "See the programs",
        ctaUrl: "/programs",
      },
      es: {
        subject: "Cinco programas de entrenamiento para imprimir o guardar",
        heading: "Elige un programa y empieza esta semana",
        body: "Los programas que trae Metri ya están en el sitio, completos: cada fase, serie, repetición y descanso.\n\n- **Para el gimnasio**: Cimientos si vas empezando, Progresión si ya entrenas.\n- **En casa**: tres, cuatro o cinco días con mancuernas, un banco y una barra.\n\nDescarga cualquiera en PDF, hoja de cálculo o texto. Los calentamientos también están ahí.",
        ctaLabel: "Ver los programas",
        ctaUrl: "/es/programas",
      },
    },
  ),
  template(
    "welcome",
    "After sign-up",
    "Goes to each new account a few days in",
    {
      en: {
        subject: "Where to start with Metri",
        heading: "Three things worth ten minutes",
        body: "You signed up a few days ago. If you haven't had a look around yet, start here:\n\n- [The roadmap](/roadmap): a few questions, then your phase, your pace and the steps in order.\n- [The programs](/programs): follow one as it is, on paper or in the app.\n- [The TDEE calculator](/tools/tdee-calculator): the number every diet starts from.",
        ctaLabel: "Get your roadmap",
        ctaUrl: "/roadmap",
      },
      es: {
        subject: "Por dónde empezar con Metri",
        heading: "Tres cosas que valen diez minutos",
        body: "Te registraste hace unos días. Si todavía no has explorado, empieza por aquí:\n\n- [La ruta](/es/ruta): unas preguntas y tienes tu fase, tu ritmo y los pasos en orden.\n- [Los programas](/es/programas): sigue uno tal cual, en papel o en la app.\n- [La calculadora de TDEE](/es/herramientas/calculadora-tdee): el número del que parte cualquier dieta.",
        ctaLabel: "Haz tu ruta",
        ctaUrl: "/es/ruta",
      },
    },
    { trigger: "signup", delayDays: 3 },
  ),
  template(
    "new-year",
    "New year",
    "Every January, for whoever is starting again",
    {
      en: {
        subject: "A plan for the new year, not a resolution",
        heading: "Start with a plan you can keep",
        body: "The first weeks of January are when most people start, and a plan is what gets them to February.\n\nAnswer a few questions and Metri gives you a phase, a pace and the steps in order. Then pick a [training program](/programs) that fits the days you really have.",
        ctaLabel: "Get your roadmap",
        ctaUrl: "/roadmap",
      },
      es: {
        subject: "Un plan para el año nuevo, no un propósito",
        heading: "Empieza con un plan que puedas mantener",
        body: "Las primeras semanas de enero son cuando más gente empieza, y un plan es lo que los lleva a febrero.\n\nResponde unas preguntas y Metri te da una fase, un ritmo y los pasos en orden. Después elige un [programa de entrenamiento](/es/programas) que quepa en los días que de verdad tienes.",
        ctaLabel: "Haz tu ruta",
        ctaUrl: "/es/ruta",
      },
    },
    { trigger: "yearly", sendOn: "2027-01-04" },
  ),
];
