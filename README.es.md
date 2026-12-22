<p align="center">
  <a href="./README.md">English</a> · <b>Español</b>
</p>

<p align="center">
  <a href="https://metrifitness.com/es"><img src="./public/brand/icon-512.png" alt="Metri" width="88" height="88" /></a>
</p>

<h1 align="center">Metri</h1>

<p align="center">
  <b>Mide. Progresa. Evoluciona.</b><br />
  Calculadoras de fitness gratis, guías con fuentes y un plan para empezar en la web,<br />
  y una app para Android offline-first para las series, comidas y pesajes del día a día.
</p>

<p align="center">
  <a href="https://metrifitness.com/es"><img src="https://img.shields.io/website?url=https%3A%2F%2Fmetrifitness.com&label=metrifitness.com&labelColor=18181b&up_color=bef82b&up_message=en%20l%C3%ADnea" alt="Estado de metrifitness.com" /></a>
  <a href="https://metrifitness.com/es/descargar"><img src="https://img.shields.io/badge/Android-beta%20APK-bef82b?logo=android&logoColor=white&labelColor=18181b" alt="APK beta para Android" /></a>
  <a href="https://github.com/Ricwolf19/metri-web/actions/workflows/ci.yml"><img src="https://github.com/Ricwolf19/metri-web/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <img src="https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs&labelColor=18181b" alt="Next.js 16" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/licencia-MIT-bef82b?labelColor=18181b" alt="Licencia: MIT" /></a>
</p>

<p align="center">
  <a href="https://metrifitness.com/es">Sitio web</a> ·
  <a href="https://metrifitness.com/es/descargar"><b>Descargar la app</b></a> ·
  <a href="https://metrifitness.com/es/herramientas">Calculadoras</a> ·
  <a href="https://metrifitness.com/es/docs">Guías</a> ·
  <a href="https://metrifitness.com/es/test">Test de conocimientos</a> ·
  <a href="https://metrifitness.com/es/ruta">Ruta</a>
  <br />
  <a href="https://github.com/Ricwolf19/metri-mobile">Repo de la app</a> ·
  <a href="https://metrifitness.com/es/contacto">Contacto</a> ·
  <a href="https://github.com/Ricwolf19/metri-web/issues">Issues</a>
</p>

<p align="center">
  <a href="https://metrifitness.com/es"><img src="./docs/screenshots/landing-es.webp" alt="La página de inicio de metrifitness.com: Mide. Progresa. Evoluciona." width="960" /></a>
</p>

## Qué es Metri

Metri es un kit de fitness de código abierto en dos mitades. **[metrifitness.com](https://metrifitness.com/es)**
es para aprender y planear: 17 calculadoras, guías breves con fuentes, un test de conocimientos y
una ruta, todo gratis, sin registro y sin publicidad. **La app de Metri** es para hacer: un
registro offline-first para Android de tu programa, cada serie, tu comida y tus check-ins
corporales. Una sola cuenta, opcional y gratis, sirve para las dos.

## Dos repos, un producto

| Repo                                                             | Qué vive ahí                                                                                                                                                                                                         |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **[metrifitness.com](https://github.com/Ricwolf19/metri-web)** (este) | El sitio web (calculadoras, guías, glosario, test de conocimientos, ruta), la base de conocimiento de la que se generan las guías de la app, las cuentas, la API de sync Premium, el feed de versiones y sus correos |
| **[metri](https://github.com/Ricwolf19/metri-mobile)**                  | La app offline-first para Android (Expo, React Native): programas, registro, métricas, diario de comidas y registro corporal en SQLite en el teléfono, exportar e importar, y el pipeline de versiones               |

Se encuentran en unos pocos contratos. Si cambias un lado, cambia el otro:

| Contrato     | Aquí                                                                      | En la app                                                                             |
| ------------ | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Cuentas      | Better Auth en `/api/auth`, perfil en `/api/profile`                      | Inicia sesión contra metrifitness.com                                                       |
| Sync Premium | `app/api/sync/*`, `SYNC_TABLES` · [`docs/sync.md`](./docs/sync.md)        | [`src/features/sync/tables.ts`][app-sync]                                             |
| Versiones    | `/api/releases/notify`, `/api/latest-version` · [AGENTS.md][distribution] | [Releases](https://github.com/Ricwolf19/metri-mobile/releases) `metri-v<versión>`, un APK o una actualización OTA |
| Fórmulas     | `lib/calculations` · [AGENTS.md][calc-math]                               | [`src/features/calculators/math`][app-math]                                           |
| Guías        | `content/docs/{en,es}` (MDX)                                              | Generadas por `scripts/sync-docs.ts`                                                  |

[distribution]: ./AGENTS.md#mobile-app-distribution
[calc-math]: ./lib/calculators/AGENTS.md#mirrored-with-the-app
[app-sync]: https://github.com/Ricwolf19/metri-mobile/blob/main/src/features/sync/tables.ts
[app-math]: https://github.com/Ricwolf19/metri-mobile/tree/main/src/features/calculators/math

## Funciones

### En la web

- **17 calculadoras**: TDEE, macros, 1RM, grasa corporal, FFMI, discos, zonas de frecuencia
  cardiaca y más. Métrico o imperial, un modo para comparar lado a lado, y los datos viven en la
  URL, así que cada resultado es un enlace que puedes compartir. Las mismas fórmulas que la app,
  así que las dos dan el mismo número.
- **Guías y glosario**: guías breves en ocho secciones, cada una con sus fuentes y un enlace a la
  calculadora que la pone en práctica. Los términos resaltados abren el glosario.
- **Test de conocimientos**: 32 preguntas de nutrición, entrenamiento, composición corporal y
  fundamentos, dos por nivel, cada respuesta explicada, y al final un mapa de qué leer después.
- **Ruta**: diez preguntas te dan tu fase (definición, mantenimiento, recomposición o volumen),
  tu ritmo y los pasos en orden, cada uno con la guía o calculadora que hace el trabajo.
- **Cuenta gratis y opcional**: correo y contraseña, o Google o GitHub. Guarda tus cálculos, tus
  favoritos, tus intentos del test y tu ruta, y llena las calculadoras con tus datos.
- **Mapa corporal y de entreno (Premium)**: la tendencia de tu peso, tus medidas y un mapa
  muscular, exportables en CSV, Excel o PDF, a partir de lo que sincronizó la app. El sync es una
  función de Premium que sigue en desarrollo, **en pausa por ahora**; Premium es gratis y aún no
  acepta solicitudes.
- **Correos, solo estos**: los de tu cuenta, uno por cada versión de la app (te das de baja con un
  clic) y un correo mensual que activas tú: un reporte con PDF para Premium, consejos para los
  demás.
- **En todas partes**: inglés y español con URLs localizadas, instalable como PWA, búsqueda con
  `⌘K` / `Ctrl K`.

### En la app

<p align="center">
  <img src="./docs/screenshots/app-tour-es.webp" alt="El recorrido de la app en metrifitness.com: la pantalla del entrenamiento junto al paso 'Sigue un programa, registra cada serie'" width="960" />
</p>

- **Cuatro pestañas**: Inicio (tu día), Entrenar (programas, el entrenamiento con su temporizador
  de descanso y la hoja de carga, el historial), Métricas (un mapa muscular, la tendencia de cada
  ejercicio, los pesajes junto a las medidas) y Nutrición (comida y agua frente a tu fase,
  reportes semanales).
- **Offline-first**: los datos viven en el teléfono. El modo local tiene todas las funciones sin
  cuenta, y **exportar e importar nunca necesitan cuenta**.
- **Health Connect, solo lectura**: los pasos, la energía activa y el sueño se leen en vivo y no se
  guardan.
- **Las mismas guías y calculadoras** que metrifitness.com, sin conexión, en inglés y español.

Detalles, stack e instrucciones de compilación: **[Ricwolf19/metri-mobile](https://github.com/Ricwolf19/metri-mobile)**.

## Descarga

<a href="https://metrifitness.com/es/descargar"><img src="./docs/screenshots/download-es.webp" alt="La página de descarga: Prueba la beta de Metri, con el botón del APK y la versión" width="960" /></a>

- **Android (beta, 8.0 o más reciente)**: descarga el APK desde
  **[metrifitness.com/es/descargar](https://metrifitness.com/es/descargar)**. En una computadora, escanea el
  código QR para abrirlo en tu teléfono. Cada versión es un release en
  [Ricwolf19/metri-mobile](https://github.com/Ricwolf19/metri-mobile/releases) con su SHA-256, y la app se
  actualiza sola entre versiones.
- **Modo local**: empieza sin cuenta. Todo se queda en tu teléfono, y puedes exportarlo e
  importarlo cuando quieras. Si creas la cuenta después, la app conserva lo que registraste.
- **iOS**: todavía no está disponible.
- **La web**: no hay nada que instalar. Abre [metrifitness.com](https://metrifitness.com/es), o instálala como
  app desde tu navegador.

## Capturas

<table>
  <tr>
    <td width="50%"><a href="https://metrifitness.com/es/herramientas/calculadora-tdee"><img src="./docs/screenshots/calculator-es.webp" alt="La calculadora de TDEE con un resultado y sus datos" /></a><br /><sub>Una calculadora: primero el resultado, los datos en la URL</sub></td>
    <td width="50%"><a href="https://metrifitness.com/es/docs/choosing-your-phase"><img src="./docs/screenshots/guide-es.webp" alt="La guía '¿Definir, volumen o mantener?'" /></a><br /><sub>Una guía, con sus secciones y fuentes</sub></td>
  </tr>
  <tr>
    <td width="50%"><a href="https://metrifitness.com/es/test"><img src="./docs/screenshots/quiz-es.webp" alt="La introducción del test de conocimientos" /></a><br /><sub>El test de conocimientos</sub></td>
    <td width="50%"><a href="https://metrifitness.com/es/ruta"><img src="./docs/screenshots/roadmap-es.webp" alt="La introducción de la ruta" /></a><br /><sub>La ruta</sub></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><img src="./docs/screenshots/command-palette-es.webp" alt="La búsqueda con 'grasa' escrito: la calculadora de grasa corporal y dos guías" width="50%" /><br /><sub>Busca calculadoras y guías desde cualquier página: ⌘K / Ctrl K</sub></td>
  </tr>
</table>

<p align="center">
  <img src="./docs/screenshots/phone-landing-es.webp" alt="La página de inicio en un teléfono" width="30%" />
  &nbsp;
  <img src="./docs/screenshots/phone-calculator-es.webp" alt="La calculadora de TDEE en un teléfono" width="30%" />
  &nbsp;
  <img src="./docs/screenshots/phone-roadmap-es.webp" alt="La ruta en un teléfono" width="30%" />
</p>

## Para desarrolladores

**Stack**: Next.js 16 (App Router, React 19) · TypeScript · Tailwind CSS v4 · MDX ·
Drizzle + Neon Postgres · Better Auth · Bun · desplegado en Vercel.

```bash
git clone https://github.com/Ricwolf19/metri-web.git
cd metrifitness.com
bun install
cp .env.example .env   # opcional: las calculadoras y guías no necesitan claves
bun run dev            # http://localhost:3000
bun run verify         # formato, lint, tipos, tests, dependencias circulares, build
```

Las calculadoras y las guías son contenido incluido en el build, así que el sitio funciona sin
base de datos. Cada capa se activa con sus claves:

| Para activar                         | Define                                                     |
| ------------------------------------ | ---------------------------------------------------------- |
| Cuentas, historial, favoritos        | `DATABASE_URL`, `BETTER_AUTH_SECRET`                       |
| Inicio de sesión con Google o GitHub | `GOOGLE_CLIENT_ID`/`_SECRET`, `GITHUB_CLIENT_ID`/`_SECRET` |
| Correo (cuenta, contacto, versiones) | `RESEND_API_KEY`, `AUTH_FROM_EMAIL`                        |
| Webhook de versiones de la app       | `RELEASE_WEBHOOK_SECRET`                                   |
| Búsqueda de alimentos (USDA)         | `FDC_API_KEY`                                              |
| Analítica                            | `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_GA_ID`             |

Todo lo demás (scripts, cada variable, base de datos, crons, despliegue, tests en navegadores)
está en **[docs/development.md](./docs/development.md)** (en inglés). Las convenciones viven en
[AGENTS.md](./AGENTS.md) y el protocolo de sync en [docs/sync.md](./docs/sync.md).

**Despliegue**: Vercel. Las migraciones se generan en local (`bun run db:generate`), se suben en
`drizzle/` y el script `vercel-build` las aplica en cada despliegue.

## Contribuir

Los reportes de errores y las ideas son bienvenidos: issues del sitio
[aquí](https://github.com/Ricwolf19/metri-web/issues), issues de la app en
[Ricwolf19/metri-mobile](https://github.com/Ricwolf19/metri-mobile/issues). Para un pull request, lee
[AGENTS.md](./AGENTS.md), usa [Conventional Commits](https://www.conventionalcommits.org/es/) y
asegúrate de que `bun run verify` pase.

## Privacidad

Sin publicidad ni perfiles publicitarios: PostHog y Google Analytics solo arrancan después de que
aceptas las cookies, y el servidor de sync guarda tus filas como datos que nunca lee. Detalles en
la [página de privacidad](https://metrifitness.com/es/privacidad).

## Contacto

- **[metrifitness.com/es/contacto](https://metrifitness.com/es/contacto)**: preguntas, comentarios y
  eliminación de cuenta (con el correo de tu cuenta; nunca en un issue público).
- **Issues de GitHub** (errores e ideas): [sitio web](https://github.com/Ricwolf19/metri-web/issues) ·
  [app](https://github.com/Ricwolf19/metri-mobile/issues).

## Licencia

[MIT](./LICENSE) © 2026 Ricardo Tapia.

La licencia MIT cubre el código. Los datos de alimentos empacados en
`lib/foods/data/packaged.data.ts` derivan de Open Food Facts, © colaboradores de Open Food Facts,
bajo la [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/)
(`lib/foods/data/ATTRIBUTION.md`).

---

<p align="center">
  Diseñado y creado por <a href="https://ricardotapia.dev">ricardotapia.dev</a> · <a href="https://github.com/Ricwolf19">@Ricwolf19</a>
</p>
