import type { Locale } from "@/lib/i18n/config";
import { SYNC_PAUSED } from "@/lib/sync/paused";

/**
 * Long-form bilingual copy for the static legal / about pages. Kept as a
 * content module (like `lib/calculators/content.ts`) rather than flat i18n keys
 * because it is prose, not UI labels. `body` entries are paragraphs.
 */
export type LegalDoc = "about" | "privacy" | "terms";

/** A link a section carries under its text: a data source's credit. */
type SectionLink = { label: string; href: string };
type Section = { heading: string; body: string[]; link?: SectionLink };

/** USDA FoodData Central's credit, in each language, linking its site. */
const USDA_CREDIT: Record<Locale, SectionLink> = {
  en: {
    label: "Food data: USDA FoodData Central",
    href: "https://fdc.nal.usda.gov",
  },
  es: {
    label: "Datos de alimentos: USDA FoodData Central",
    href: "https://fdc.nal.usda.gov",
  },
};
export type LegalContent = {
  title: string;
  lead: string;
  updated: string;
  sections: Section[];
};

/** The Terms' word on the sync pause (`lib/sync/paused.ts`): present only while it
 * holds, so the paragraph never outlives the pause. */
const syncPausedTerms: Record<Locale, string[]> = SYNC_PAUSED
  ? {
      en: [
        "Premium sync is temporarily paused for maintenance. While it is, sync sends and receives nothing, the copy already stored stays as it was, and your data keeps living on your phone, where you can export it at any time.",
      ],
      es: [
        "El sync Premium está pausado temporalmente por mantenimiento. Mientras tanto, el sync no envía ni recibe nada, la copia que ya estaba guardada se queda como estaba y tus datos siguen viviendo en tu teléfono, donde puedes exportarlos cuando quieras.",
      ],
    }
  : { en: [], es: [] };

/** The day the privacy policy and the terms last changed. Their `updated` lines
 * name its month and year (held by the test), and the sitemap gives both pages
 * it as `<lastmod>`: move it with any material change to either. */
export const LEGAL_UPDATED_ON = "2026-12-22";

export const LEGAL_CONTENT: Record<LegalDoc, Record<Locale, LegalContent>> = {
  about: {
    en: {
      title: "About Metri",
      lead: "Metri is a free, open-source toolkit for people who take training seriously: accurate calculators and evidence-based guides, with no paywalls and no clutter.",
      updated: "",
      sections: [
        {
          heading: "What Metri is",
          body: [
            "Metri is web-first. Every calculator (1RM, TDEE, macros, body fat, BMI, FFMI, hydration and plate loading) runs instantly in your browser, free, forever. Alongside them is a growing knowledge base of practical, no-nonsense guides on nutrition, training and recovery.",
            "A native iOS and Android app is in development as an optional extra: the same tools, fully offline, with progress tracking and reminders. You never need it to use Metri; the web is the product.",
          ],
        },
        {
          heading: "Free and open source",
          body: [
            "Metri is MIT-licensed and developed in the open. There are no ads and nothing to pay. The only account-gated feature is Premium cloud sync, which is still a work in progress. You can read the code, file issues, suggest features or fork it entirely.",
            "Keeping it open keeps it honest: the formulas behind every result are inspectable, so you can trust what the numbers mean.",
          ],
        },
        {
          heading: "Private by design",
          body: [
            "The calculators do their math locally; your numbers stay in your browser. An account is optional and only exists to sync saved results across devices and with the app.",
          ],
        },
        {
          heading: "Who builds it",
          body: [
            "Metri is built and maintained independently. Contributions are welcome; the best place to get involved is the GitHub repository.",
          ],
        },
      ],
    },
    es: {
      title: "Acerca de Metri",
      lead: "Metri es un conjunto de herramientas gratuito y de código abierto para quienes se toman el entrenamiento en serio: calculadoras precisas y guías basadas en evidencia, sin muros de pago ni distracciones.",
      updated: "",
      sections: [
        {
          heading: "Qué es Metri",
          body: [
            "Metri es, ante todo, web. Todas las calculadoras (1RM, TDEE, macros, grasa corporal, IMC, FFMI, hidratación y carga de discos) funcionan al instante en tu navegador, gratis y para siempre. Junto a ellas hay una base de conocimiento en crecimiento con guías prácticas y directas sobre nutrición, entrenamiento y recuperación.",
            "Una app nativa para iOS y Android está en desarrollo como un extra opcional: las mismas herramientas, totalmente sin conexión, con seguimiento de progreso y recordatorios. Nunca la necesitas para usar Metri: la web es el producto.",
          ],
        },
        {
          heading: "Gratis y de código abierto",
          body: [
            "Metri tiene licencia MIT y se desarrolla de forma abierta. No hay anuncios ni nada que pagar. La única función ligada a la cuenta es el sync Premium en la nube, que todavía está en desarrollo. Puedes leer el código, reportar problemas, sugerir funciones o hacer un fork completo.",
            "Mantenerlo abierto lo mantiene honesto: las fórmulas detrás de cada resultado son inspeccionables, así puedes confiar en lo que significan los números.",
          ],
        },
        {
          heading: "Privado por diseño",
          body: [
            "Las calculadoras hacen sus cálculos localmente: tus datos se quedan en tu navegador. La cuenta es opcional y solo existe para sincronizar resultados guardados entre dispositivos y con la app.",
          ],
        },
        {
          heading: "Quién lo construye",
          body: [
            "Metri se construye y mantiene de forma independiente. Las contribuciones son bienvenidas; el mejor lugar para participar es el repositorio de GitHub.",
          ],
        },
      ],
    },
  },

  privacy: {
    en: {
      title: "Privacy Policy",
      lead: "We collect as little as possible. The calculators work without an account, and the mobile app does too: its local mode keeps everything on your phone and we store nothing at all. Exporting and importing your data works without one. An optional free account (for profile restore, your history on metrifitness.com and Premium sync) stores your email, your name and what you choose to save. We never sell your data, and there is nothing to pay.",
      updated: "Last updated: December 2026",
      sections: [
        {
          heading: "Calculators run locally",
          body: [
            "All calculator inputs and results are processed in your browser. They are not sent to or stored on our servers. The values appear in the page URL only so you can copy and share a result link, nothing more.",
          ],
        },
        {
          heading: "Accounts (optional)",
          body: [
            "If you create an account, we store the minimum needed to provide it: your email address, an optional display name, and the results you choose to save. Authentication is handled by Better Auth. If you sign in with Google or GitHub, we receive your basic profile (email, name and photo) from that provider, never your password. Each time you sign in, the session also records the IP address and the browser or app it came from; we use them only to keep your account secure and to stop abuse.",
            "If you upload a profile photo, it is stored with our storage provider, Backblaze, in the United States, at a public link so it can show beside your name, as a Google or GitHub photo does. It is deleted when you remove it in your account settings, or when your account is deleted (ask from the contact page).",
            "You can have your account deleted at any time, which removes your saved data: ask from the contact page, with the email of your account. Please don't ask in a GitHub issue: issues are public, and yours would show your email to everyone. An account whose email address is never confirmed is deleted automatically: once a month, we remove those at least 7 days old.",
          ],
        },
        {
          heading: "Online features in the app (optional)",
          body: [
            "The app works fully offline, and everything it records stays on your phone. A few conveniences use the internet, each off until you turn it on after reading what it reaches and what it sends, and each can be turned off again in the app's settings. While one is off, nothing of it leaves your phone.",
            "Today there is one: online food search, which looks up foods, dishes and packaged products that are not on your lists. It sends only the words you search for and the app's language, never your food diary, your body data, your name or your email; like any website, our server also sees your phone's internet address. The words go to metrifitness.com, with or without an account, which looks in its own food library: foods from USDA, and packaged products from Open Food Facts, stored on our server. It also asks USDA FoodData Central, the US Department of Agriculture's public food database, through our server, with or without an account: metrifitness.com passes on only the words to USDA with our own key. When you pick one of its foods, the food's number goes the same way. Nothing of your search is kept with your account or your identity, and the words are never logged. A food you pick works offline afterwards; when your phone does not have it yet, it is saved there as one of your own foods. Older versions of the app also ask Open Food Facts directly from your phone, which then sees the words, your phone's internet address and the app's name and version.",
            "The food library on this website searches USDA FoodData Central the same way for anyone, with or without an account: the words you type go to our server and on to USDA, and nothing of the search is kept with your identity. To share USDA's hourly allowance fairly, our server counts the searches from each internet address, the app's and this website's, over an hour, keeping the count at most a day, under an irreversible form of the address (a hash) and never beside the words.",
          ],
          link: USDA_CREDIT.en,
        },
        {
          heading: "Analytics",
          body: [
            "We may use privacy-friendly, aggregate analytics to understand which pages are useful. These measure traffic in aggregate and are not used to build advertising profiles. Analytics are disabled in development.",
          ],
        },
        {
          heading: "Error reports",
          body: [
            "When the website or the mobile app crashes or hits an unexpected error, a technical report is sent to our error-tracking provider (Sentry) so we can find and fix the bug. A report contains the error itself, your browser or device model and OS version, the app version and, if you are signed in, your account id. It never contains your email, your name, form contents, or any of your training data. Error reporting is disabled in development.",
          ],
        },
        {
          heading: "Cookies",
          body: [
            "We use only essential cookies: your language preference and, if you sign in, your authentication session. No third-party advertising cookies are set.",
          ],
        },
        {
          heading: "Your rights and contact",
          body: [
            "You can access, export or delete your account data. For any privacy request or question, write to us from the contact page, and we will respond.",
          ],
        },
        {
          heading: "Children",
          body: [
            "Metri is not directed at children under 13, and we do not knowingly collect their data.",
          ],
        },
      ],
    },
    es: {
      title: "Política de Privacidad",
      lead: "Recopilamos lo mínimo posible. Las calculadoras funcionan sin cuenta, y la app móvil también: su modo local mantiene todo en tu teléfono y no guardamos absolutamente nada. Exportar e importar tus datos funciona sin ella. Una cuenta gratuita opcional (para restaurar tu perfil, tu historial en metrifitness.com y el sync Premium) guarda tu correo, tu nombre y lo que decidas guardar. Nunca vendemos tus datos y no hay nada que pagar.",
      updated: "Última actualización: diciembre de 2026",
      sections: [
        {
          heading: "Las calculadoras funcionan localmente",
          body: [
            "Todos los datos y resultados de las calculadoras se procesan en tu navegador. No se envían ni se almacenan en nuestros servidores. Los valores aparecen en la URL de la página solo para que puedas copiar y compartir un enlace con el resultado, nada más.",
          ],
        },
        {
          heading: "Cuentas (opcional)",
          body: [
            "Si creas una cuenta, almacenamos lo mínimo necesario para ofrecerla: tu correo electrónico, un nombre opcional y los resultados que decidas guardar. La autenticación la administra Better Auth. Si inicias sesión con Google o GitHub, recibimos tu perfil básico (correo, nombre y foto) de ese proveedor, nunca tu contraseña. Cada vez que inicias sesión, la sesión también registra la dirección IP y el navegador o la app desde donde entraste; solo los usamos para mantener tu cuenta segura y frenar abusos.",
            "Si subes una foto de perfil, se guarda con nuestro proveedor de almacenamiento, Backblaze, en Estados Unidos, en un enlace público para que pueda mostrarse junto a tu nombre, como una foto de Google o GitHub. Se elimina cuando la quitas en la configuración de tu cuenta o cuando se elimina tu cuenta (pídelo desde la página de contacto).",
            "Puedes pedir que eliminemos tu cuenta en cualquier momento, lo que borra tus datos guardados: pídelo desde la página de contacto, con el correo de tu cuenta. Por favor, no lo pidas en un issue de GitHub: los issues son públicos y el tuyo dejaría tu correo a la vista de todos. Una cuenta cuyo correo nunca se confirma se elimina automáticamente: una vez al mes, quitamos las que tienen al menos 7 días.",
          ],
        },
        {
          heading: "Funciones en línea de la app (opcionales)",
          body: [
            "La app funciona completamente sin conexión, y todo lo que registra se queda en tu teléfono. Algunas comodidades usan internet, cada una apagada hasta que la activas después de leer a qué se conecta y qué envía, y cada una se puede volver a apagar en los ajustes de la app. Mientras una está apagada, nada de ella sale de tu teléfono.",
            "Hoy hay una: la búsqueda de alimentos en línea, que busca alimentos, platillos y productos empacados que no están en tus listas. Envía solo las palabras que buscas y el idioma de la app, nunca tu diario de comidas, tus datos corporales, tu nombre ni tu correo; como cualquier sitio web, nuestro servidor también ve la dirección de internet de tu teléfono. Las palabras van a metrifitness.com, con o sin cuenta, que busca en su propia biblioteca de alimentos: alimentos del USDA y productos empacados de Open Food Facts, guardados en nuestro servidor. También consulta USDA FoodData Central, la base de datos pública de alimentos del Departamento de Agricultura de EE. UU., a través de nuestro servidor, con o sin cuenta: metrifitness.com solo reenvía las palabras al USDA con nuestra propia clave. Cuando eliges uno de sus alimentos, el número de ese alimento sigue el mismo camino. Nada de tu búsqueda se guarda con tu cuenta ni con tu identidad, y las palabras nunca se registran. Un alimento que eliges funciona después sin conexión; cuando tu teléfono todavía no lo tiene, se guarda ahí como uno de tus propios alimentos. Las versiones anteriores de la app también consultan Open Food Facts directamente desde tu teléfono, que entonces ve las palabras, la dirección de internet de tu teléfono y el nombre y la versión de la app.",
            "La biblioteca de alimentos de este sitio web busca en USDA FoodData Central de la misma forma para cualquiera, con o sin cuenta: las palabras que escribes van a nuestro servidor y de ahí al USDA, y nada de la búsqueda se guarda con tu identidad. Para repartir con justicia el límite por hora del USDA, nuestro servidor cuenta las búsquedas de cada dirección de internet, las de la app y las de este sitio, durante una hora, guarda la cuenta como mucho un día, bajo una forma irreversible de la dirección (un hash) y nunca junto a las palabras.",
          ],
          link: USDA_CREDIT.es,
        },
        {
          heading: "Analítica",
          body: [
            "Podemos usar analítica agregada y respetuosa con la privacidad para entender qué páginas son útiles. Mide el tráfico de forma agregada y no se usa para crear perfiles publicitarios. La analítica está desactivada en desarrollo.",
          ],
        },
        {
          heading: "Reportes de errores",
          body: [
            "Cuando el sitio web o la app móvil fallan o encuentran un error inesperado, se envía un reporte técnico a nuestro proveedor de monitoreo de errores (Sentry) para poder encontrar y corregir el bug. Un reporte contiene el error, tu navegador o modelo de dispositivo y versión del sistema, la versión de la app y, si iniciaste sesión, el id de tu cuenta. Nunca contiene tu correo, tu nombre, el contenido de formularios ni tus datos de entrenamiento. El reporte de errores está desactivado en desarrollo.",
          ],
        },
        {
          heading: "Cookies",
          body: [
            "Solo usamos cookies esenciales: tu preferencia de idioma y, si inicias sesión, tu sesión de autenticación. No se establecen cookies publicitarias de terceros.",
          ],
        },
        {
          heading: "Tus derechos y contacto",
          body: [
            "Puedes acceder, exportar o eliminar los datos de tu cuenta. Para cualquier solicitud o duda sobre privacidad, escríbenos desde la página de contacto y te responderemos.",
          ],
        },
        {
          heading: "Menores",
          body: [
            "Metri no está dirigido a menores de 13 años y no recopilamos sus datos de forma consciente.",
          ],
        },
      ],
    },
  },

  terms: {
    en: {
      title: "Terms of Service",
      lead: "The short version: Metri is free, provided as-is, and is not medical advice. Premium is cloud sync: still a work in progress, not open to requests yet, and with nothing to pay. Use your judgment.",
      updated: "Last updated: December 2026",
      sections: [
        {
          heading: "Acceptance",
          body: [
            "By using Metri you agree to these terms. If you do not agree, please do not use the service.",
          ],
        },
        {
          heading: "Not medical advice",
          body: [
            "Metri's calculators and guides are for educational and informational purposes only. They are estimates based on published formulas and are not a substitute for professional medical, nutritional or fitness advice. Consult a qualified professional before making decisions about your health or training.",
          ],
        },
        {
          heading: "Provided “as is”",
          body: [
            "The service is provided without warranties of any kind. We do not guarantee that results are accurate for your individual circumstances or that the service will be uninterrupted or error-free. To the extent permitted by law, we are not liable for any loss arising from your use of Metri.",
          ],
        },
        {
          heading: "Your account",
          body: [
            "If you create an account, you are responsible for keeping access to it secure and for the activity that happens under it. Don't use Metri to break the law or to disrupt the service for others.",
          ],
        },
        {
          heading: "Plans and Premium",
          body: [
            "Metri has three ways to use it, and all of them are free today. Local mode needs no account: every feature works, your data lives only on your phone, and you can export or import it as a file at any time. A free account adds password recovery, profile restore after a reinstall, and your calculation history and favorites on metrifitness.com. Premium adds automatic cloud sync and backup of your training, body and food data across unlimited devices.",
            "There is no payment, no card and no trial for any of this. Premium is a work in progress and is not open to requests yet; when its first test phase opens, these terms will say how to join it. An account that already has Premium keeps it under these terms, and it can be withdrawn when the beta ends or if the service is misused. If paid plans are introduced later, these terms will be updated first and nothing you already have will be charged retroactively.",
            "Premium sync stores the data the app sends: exercises, programs, routines, workouts and set logs, training days, per-exercise defaults, custom warm-ups, weigh-ins, tape measurements, nutrition phases, food diary and custom foods. Progress photos, reminders and your password never leave the device. You can export everything from the app at any time, and when your account is deleted (ask from the contact page) the synced copy goes with it.",
            ...syncPausedTerms.en,
          ],
        },
        {
          heading: "Open-source license",
          body: [
            "The Metri source code is released under the MIT License. Your use of the code is governed by that license, which is available in the repository.",
          ],
        },
        {
          heading: "Changes",
          body: [
            "We may update these terms as the project evolves. Material changes will be reflected by the “last updated” date above. Questions can be raised on the GitHub repository or through the contact page.",
          ],
        },
      ],
    },
    es: {
      title: "Términos del Servicio",
      lead: "La versión corta: Metri es gratis, se ofrece tal cual y no es consejo médico. Premium es el sync en la nube: sigue en desarrollo, todavía no se puede solicitar y no hay nada que pagar. Usa tu criterio.",
      updated: "Última actualización: diciembre de 2026",
      sections: [
        {
          heading: "Aceptación",
          body: [
            "Al usar Metri aceptas estos términos. Si no estás de acuerdo, por favor no uses el servicio.",
          ],
        },
        {
          heading: "No es consejo médico",
          body: [
            "Las calculadoras y guías de Metri tienen fines únicamente educativos e informativos. Son estimaciones basadas en fórmulas publicadas y no sustituyen el consejo profesional médico, nutricional o deportivo. Consulta a un profesional calificado antes de tomar decisiones sobre tu salud o entrenamiento.",
          ],
        },
        {
          heading: "Se ofrece “tal cual”",
          body: [
            "El servicio se ofrece sin garantías de ningún tipo. No garantizamos que los resultados sean exactos para tus circunstancias individuales ni que el servicio sea ininterrumpido o esté libre de errores. En la medida que permita la ley, no somos responsables de ninguna pérdida derivada del uso de Metri.",
          ],
        },
        {
          heading: "Tu cuenta",
          body: [
            "Si creas una cuenta, eres responsable de mantener su acceso seguro y de la actividad que ocurra en ella. No uses Metri para infringir la ley ni para perjudicar el servicio a otros.",
          ],
        },
        {
          heading: "Planes y Premium",
          body: [
            "Metri se puede usar de tres formas y hoy todas son gratuitas. El modo local no necesita cuenta: todas las funciones están disponibles, tus datos viven solo en tu teléfono y puedes exportarlos o importarlos como archivo cuando quieras. Una cuenta gratuita agrega recuperación de contraseña, restauración del perfil tras reinstalar y tu historial de cálculos y favoritos en metrifitness.com. Premium agrega sincronización automática y copia de seguridad en la nube de tus datos de entrenamiento, cuerpo y comida en dispositivos ilimitados.",
            "No hay pago, tarjeta ni periodo de prueba para nada de esto. Premium está en desarrollo y todavía no se puede solicitar; cuando abra su primera fase de prueba, estos términos dirán cómo unirte. Una cuenta que ya tiene Premium lo conserva bajo estos términos, y puede retirarse cuando termine la beta o si se hace un mal uso del servicio. Si en el futuro se introducen planes de pago, estos términos se actualizarán antes y nada de lo que ya tengas se cobrará de forma retroactiva.",
            "El sync Premium guarda los datos que envía la app: ejercicios, programas, rutinas, sesiones y series, días de entrenamiento, ajustes por ejercicio, calentamientos propios, pesajes, medidas con cinta, fases de nutrición, diario de comida y alimentos propios. Las fotos de progreso, los recordatorios y tu contraseña nunca salen del dispositivo. Puedes exportar todo desde la app en cualquier momento, y cuando tu cuenta se elimina (pídelo desde la página de contacto) la copia sincronizada desaparece con ella.",
            ...syncPausedTerms.es,
          ],
        },
        {
          heading: "Licencia de código abierto",
          body: [
            "El código fuente de Metri se publica bajo la Licencia MIT. Tu uso del código se rige por esa licencia, disponible en el repositorio.",
          ],
        },
        {
          heading: "Cambios",
          body: [
            "Podemos actualizar estos términos a medida que el proyecto evoluciona. Los cambios importantes se reflejarán en la fecha de «última actualización» de arriba. Las dudas pueden plantearse en el repositorio de GitHub o desde la página de contacto.",
          ],
        },
      ],
    },
  },
};
