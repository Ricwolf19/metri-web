// Must cover every key from `en.ts`.
import type { TranslationKey } from "./en";

export const es: Record<TranslationKey, string> = {
  "common.and": "y",
  "common.continue": "Continuar",
  "common.learnMore": "Saber más",
  "common.readMore": "Leer más",
  "common.comingSoon": "Próximamente",
  "common.openSource": "Código abierto",
  "common.search": "Buscar",
  "common.cancel": "Cancelar",
  "common.loading": "Cargando…",
  "common.resultsCount": "{count} resultados",
  "common.breadcrumb": "Ruta de navegación",
  "motion.pause": "Pausar animaciones",

  "pwa.installTitle": "Instalar Metri",
  "pwa.installBody":
    "Añade Metri a tu pantalla de inicio para usar las calculadoras sin conexión.",
  "pwa.install": "Instalar",
  "pwa.dismiss": "Descartar",
  "pwa.offlineTitle": "Estás sin conexión",
  "pwa.offlineBody":
    "No pudimos conectar con la red. Las calculadoras que ya abriste siguen funcionando sin conexión: todo se calcula en tu dispositivo.",
  "pwa.offlineHome": "Volver al inicio",
  "notFound.title": "Esta página no existe",
  "notFound.body":
    "Puede que el enlace sea viejo o tenga un error. Las calculadoras y las guías están a un clic.",

  "lang.en": "Inglés",
  "lang.es": "Español",

  "nav.home": "Inicio",
  "nav.docs": "Docs",
  "nav.tools": "Herramientas",
  "nav.download": "Descargar",
  "nav.signIn": "Iniciar sesión",
  "nav.signUp": "Registrarse",
  "nav.signOut": "Cerrar sesión",
  "nav.signingOut": "Cerrando sesión…",
  "nav.admin": "Panel admin",
  "nav.account": "Mi cuenta",
  "nav.activity": "Mi actividad",
  "nav.github": "GitHub",
  "nav.contact": "Contacto",
  "nav.changelog": "Changelog",
  "nav.menu": "Menú",
  "nav.sections": "Secciones",
  "nav.links": "Enlaces",
  "nav.skipToContent": "Saltar al contenido",
  "nav.switchLanguage": "Cambiar idioma: {language} ({code})",

  "cmd.title": "Paleta de comandos",
  "cmd.open": "Buscar",
  "cmd.hint":
    "Usa las flechas para moverte, Intro para abrir y Esc para cerrar.",
  "cmd.placeholder": "Busca calculadoras, guías, páginas…",
  "cmd.empty": "Sin resultados.",
  "cmd.group.pages": "Páginas",
  "cmd.group.calculators": "Calculadoras",
  "cmd.group.docs": "Guías",
  "cmd.group.account": "Cuenta",

  "nav.close": "Cerrar",
  "nav.learn": "Aprende",
  "nav.app": "App",
  "nav.allTools": "Todas las herramientas",
  "nav.group.energy": "Energía y nutrición",
  "nav.group.body": "Cuerpo",
  "nav.group.training": "Entrenamiento",
  "nav.allDocs": "Todas las guías",
  "nav.recommended": "Recomendado",
  "og.note": "Gratis · código abierto",
  "og.homeEyebrow": "Registro de fitness de código abierto",
  "og.calcCount": "{n} calculadoras",
  "og.guideCount": "{n} guías",
  "og.topics": "Temas",
  "og.areas": "Qué evalúa",
  "og.stages": "Cuatro etapas",
  "nav.quiz.desc": "Treinta y dos preguntas y un mapa de qué estudiar después.",
  "nav.glossary": "Glosario",
  "nav.glossary.desc": "Cada término, en palabras simples.",
  "nav.download.desc": "La app para Android que funciona sin conexión.",
  "nav.changelog.desc": "Qué trae cada versión.",
  "nav.contact.desc": "Dudas, errores o ideas: escríbenos.",
  "nav.roadmap.desc": "Diez preguntas, un plan paso a paso.",

  "auth.signIn": "Iniciar sesión",
  "auth.signUp": "Crear cuenta",
  "auth.email": "Correo",
  "auth.password": "Contraseña",
  "auth.passwordHint": "Al menos 8 caracteres.",
  "auth.showPassword": "Mostrar contraseña",
  "auth.name": "Nombre",
  "auth.or": "o",
  "auth.continueGoogle": "Continuar con Google",
  "auth.continueGithub": "Continuar con GitHub",
  "auth.signInTitle": "Bienvenido de vuelta",
  "auth.signInSubtitle":
    "Inicia sesión para guardar tus resultados y sincronizar con la app.",
  "auth.signUpTitle": "Crea tu cuenta",
  "auth.signUpSubtitle":
    "Gratis para siempre. Guarda tus cálculos y tu progreso.",
  "auth.noAccount": "¿No tienes cuenta?",
  "auth.haveAccount": "¿Ya tienes cuenta?",
  "auth.createAccount": "Crea una",
  "auth.backHome": "Volver al inicio",
  "auth.errorGeneric": "Algo salió mal. Inténtalo de nuevo.",
  "auth.brandTitle": "Entrena con cabeza,",
  "auth.brandHighlight": "mide todo.",
  "auth.brandSubtitle":
    "Calculadoras y guías de fitness gratis. Tu cuenta mantiene tus resultados sincronizados.",
  "auth.forgotPassword": "¿Olvidaste tu contraseña?",
  "auth.newPassword": "Nueva contraseña",
  "auth.confirmPassword": "Confirmar contraseña",
  "auth.backToSignIn": "Volver a iniciar sesión",
  "auth.forgotTitle": "Restablece tu contraseña",
  "auth.forgotSubtitle":
    "Escribe tu correo y te enviaremos un enlace para crear una nueva contraseña.",
  "auth.forgotSubmit": "Enviar enlace",
  "auth.forgotSent":
    "Si existe una cuenta con ese correo, el enlace de restablecimiento va en camino. Revisa tu bandeja.",
  "auth.resetTitle": "Elige una nueva contraseña",
  "auth.resetSubtitle":
    "Usa una contraseña segura que no utilices en otro sitio.",
  "auth.resetSubmit": "Actualizar contraseña",
  "auth.resetSuccess": "Contraseña actualizada. Ya puedes iniciar sesión.",
  "auth.resetInvalidToken":
    "Este enlace no es válido o ya expiró. Solicita uno nuevo.",
  "auth.errorPasswordShort": "La contraseña debe tener al menos 8 caracteres.",
  "auth.errorPasswordMatch": "Las contraseñas no coinciden.",
  "auth.errorPasswordLong":
    "La contraseña no puede tener más de 128 caracteres.",
  "auth.errorNameInvalid":
    "Escribe solo tu nombre, sin enlaces, correos ni símbolos especiales.",
  "auth.errorNameLong": "El nombre no puede tener más de 100 caracteres.",
  "auth.errorUserExists":
    "Ya existe una cuenta con ese correo. Prueba iniciar sesión.",
  "auth.errorEmailInvalid": "Escribe un correo electrónico válido.",
  "auth.errorInvalidCredentials": "Correo o contraseña incorrectos.",
  "auth.errorRateLimit":
    "Demasiados intentos. Espera unos minutos e inténtalo de nuevo.",
  "auth.errorRateLimitMinute":
    "Demasiados intentos. Inténtalo de nuevo en un minuto.",
  "auth.errorRateLimitMinutes":
    "Demasiados intentos. Inténtalo de nuevo en {n} minutos.",
  "auth.errorRateLimitHour":
    "Demasiados intentos. Inténtalo de nuevo en una hora.",
  "auth.errorRateLimitHours":
    "Demasiados intentos. Inténtalo de nuevo en {n} horas.",
  "auth.errorNetwork":
    "No se pudo contactar al servidor. Revisa tu conexión e inténtalo de nuevo.",
  "auth.errorInvalidToken": "Este enlace no es válido o ya expiró.",
  "auth.signUpCheckEmail":
    "Revisa tu bandeja: te enviamos un enlace de confirmación para terminar de crear tu cuenta.",
  "auth.openInbox": "Abrir Gmail",
  "auth.checkSpam":
    "¿No lo ves? Revisa la carpeta de spam o espera un minuto; algunos proveedores tardan en entregar.",
  "auth.errorEmailNotVerified":
    "Primero confirma tu correo. Revisa tu bandeja (o la carpeta de spam) para encontrar el enlace que te enviamos.",
  "auth.errorBot":
    "No pudimos verificar que seas humano. Inténtalo otra vez en un momento.",
  "auth.recaptchaNotice":
    "Protegido por reCAPTCHA. Aplican la Política de Privacidad y los Términos de Servicio de Google.",

  "hero.kicker":
    "Open source · App offline-first · Herramientas y guías web gratis",
  "hero.title": "Mide. Progresa. Evoluciona.",
  "hero.subtitle":
    "Una app gratuita y offline-first para Android con tus programas, series, comida y check-ins corporales, más 17 calculadoras web y guías basadas en evidencia. La sincronización en la nube de Premium está en desarrollo.",
  "hero.ctaDownload": "Descargar app",
  "hero.ctaTools": "Probar las calculadoras",

  "tour.eyebrow": "La app móvil",
  "tour.eyebrowBeta": "Beta para Android · instálala hoy",
  "tour.title": "Una app para todo el",
  "tour.highlight": "ciclo de entrenamiento.",
  "tour.subtitle":
    "Cuatro pestañas cubren tu día, cada serie que registras, cómo responde tu cuerpo y qué comes, y el libro en la cabecera de cada pestaña abre las guías y herramientas. Totalmente sin conexión y sin cuenta.",
  "tour.tabsAria": "Secciones de la app",
  "tour.tab.home": "Inicio",
  "tour.tab.train": "Entrenar",
  "tour.tab.metrics": "Métricas",
  "tour.tab.nutrition": "Nutrición",
  "tour.home.title": "Tu día, de un vistazo",
  "tour.home.body":
    "Inicio es hoy, en el orden en que lo usas: lo que comiste frente a tu fase, el entrenamiento que sigue, el calendario, tus fotos de progreso y guías elegidas para la fase en la que estás. En la parte superior de cualquier pestaña, desliza hacia abajo para buscar en toda la app.",
  "tour.home.p1": "Un toque por comida, directo al buscador de alimentos",
  "tour.home.p2":
    "El siguiente split con Iniciar, o Continuar si hay uno en curso",
  "tour.home.p3":
    "Tira de ocho semanas con entrenamientos, descansos y faltas que se abre en el mes",
  "tour.train.title": "Sigue un programa, registra cada serie",
  "tour.train.body":
    "Empieza un programa listo o arma el tuyo: los splits se desbloquean en orden y uno que faltas pasa a la siguiente sesión. Al entrenar ves un ejercicio a la vez frente a tus números de la última vez, con el ± de peso y reps fijo bajo tu pulgar.",
  "tour.train.p1":
    "Toca el peso para cargar la barra disco a disco, o escríbelo exacto",
  "tour.train.p2":
    "Descanso con un − y un +, hasta 5:00, y cuenta regresiva en la pantalla de bloqueo",
  "tour.train.p3": "Planes listos, tus propios splits y semanas de test de RM",
  "tour.metrics.title": "Mira dónde cae el trabajo",
  "tour.metrics.body":
    "Métricas abre con un mapa corporal de lo que has entrenado y, justo debajo, las series de esta semana por músculo. Luego los levantamientos que mejoran, tu promedio semanal de peso frente al plan, y tu actividad y sueño.",
  "tour.metrics.p1": "Mapa corporal en tres vistas: balance, fatiga y fuerza",
  "tour.metrics.p2":
    "El peso se juzga por su promedio semanal, con recordatorios para pesarte tres mañanas por semana",
  "tour.metrics.p3":
    "Pasos, energía activa y sueño leídos al momento de Health Connect, sin guardarlos",
  "tour.nutrition.title": "Come para la fase en la que estás",
  "tour.nutrition.body":
    "Nutrición abre con hoy: calorías y macros frente a tu fase, tu racha, tu agua y cinco comidas. El + de una comida abre el buscador de alimentos sobre el diario, con tus favoritos primero y tus comidas guardadas a un toque. Fase y metas guarda tu fase junto a la TMB y el TDEE de los que parte, y los reportes leen la semana por su promedio.",
  "tour.nutrition.p1":
    "Más de 5,000 alimentos en español e inglés, escaneo de código de barras o una comida descrita con palabras, todo sin conexión",
  "tour.nutrition.p2":
    "Reportes semanales: calorías por día, por comida y por macro",
  "tour.nutrition.p3":
    "Definición, mantenimiento, recomp o volumen: arranca la fase paso a paso, con un plan semana a semana",
  "tour.guides.label": "Guías y herramientas",
  "tour.guides.title": "Aprende sobre la marcha",
  "tour.guides.body":
    "El libro en la cabecera de cada pestaña abre Guías y herramientas: las guías de metri.info y sus 17 calculadoras en los mismos grupos que el sitio, sin conexión y a una búsqueda.",
  "tour.guides.p1": "17 calculadoras con las mismas fórmulas que la web",
  "tour.guides.p2": "Las guías de metri.info en español e inglés, sin conexión",
  "tour.guides.p3": "El test de conocimientos y tu ruta, en metri.info",
  "tour.ctaDownload": "Descargar para Android",
  "tour.ctaNote":
    "Gratis, de código abierto y sin cuenta. iOS es lo siguiente.",
  "tour.liveAlt":
    "La app Metri mostrando por turnos Inicio, un entrenamiento, Métricas, Nutrición y Guías y herramientas",

  "tour.mock.weekdays": "L,M,M,J,V,S,D",
  "tour.mock.progressPhotos": "Fotos de progreso",
  "tour.mock.energy": "Gasto energético",
  "tour.mock.bmr": "TMB",
  "tour.mock.tdee": "TDEE",
  "tour.mock.kcalDay": "kcal/día",
  "tour.mock.energyMeta": "Moderado · Mifflin–St Jeor",
  "tour.mock.jump.weekSets": "Series de la semana",
  "tour.mock.jump.foodData": "Tus datos",
  "tour.mock.home.food": "Comida de hoy",
  "tour.mock.home.diary": "Diario",
  "tour.mock.home.mealEmpty": "Aún nada",
  "tour.mock.home.training": "Próximo entrenamiento",
  "tour.mock.home.inProgress": "En curso",
  "tour.mock.home.continue": "Continuar",
  "tour.mock.home.calendar": "Calendario",
  "tour.mock.home.month": "Mes",
  "tour.mock.home.photos": "Fotos",
  "tour.mock.home.photosBody": "Sigue tu evolución con el tiempo.",
  "tour.mock.home.forYou": "Para ti",
  "tour.mock.home.guideKicker": "Guía · Para tu definición",
  "tour.mock.home.guide1Title": "Salir de un estancamiento",
  "tour.mock.home.guide1Body":
    "Los estancamientos son normales. A medida que bajas de peso tu cuerpo gasta menos, y el déficit que funcionaba la primera semana se va cerrando en silencio (termogénesis adaptativa explica por qué).",
  "tour.mock.home.guide2Title": "Mitos de la pérdida de grasa",
  "tour.mock.home.guide2Body":
    "La mayoría de consejos sobre pérdida de grasa que suenan precisos son una observación de ventana corta estirada hasta convertirla en regla.",
  "tour.mock.home.readGuide": "Leer la guía",
  "tour.mock.palette.title": "Buscar",
  "tour.mock.palette.release": "Suelta para buscar",
  "tour.mock.palette.recent": "Recientes",
  "tour.mock.palette.actions": "Acciones rápidas",
  "tour.mock.palette.kindAction": "Acción",
  "tour.mock.palette.kindExercise": "Ejercicio",
  "tour.mock.palette.kindGuide": "Guía",
  "tour.mock.palette.train": "Entrenamiento de hoy",
  "tour.mock.palette.food": "Registrar comida",
  "tour.mock.palette.water": "Registrar agua",
  "tour.mock.palette.checkin": "Registrar un check-in",
  "tour.mock.palette.photo": "Tomar una foto de progreso",
  "tour.mock.palette.hint":
    "En la parte superior de cualquier pestaña, desliza hacia abajo y suelta para abrir esto.",
  "tour.mock.palette.placeholder": "Buscar en metri…",
  "tour.mock.metrics.bodyMap": "Mapa corporal",
  "tour.mock.metrics.balanceCaption": "Series frente a tu meta semanal",
  "tour.mock.metrics.fatigueCaption": "Lo que aún se recupera",
  "tour.mock.metrics.strengthCaption": "Último entrenamiento y mejor 1RM",
  "tour.mock.metrics.balanceHint":
    "Series duras por semana y músculo, frente a una meta de {min}–{max}.",
  "tour.mock.metrics.fatigueHint":
    "Es una estimación, no una medición: tus series recientes ponderadas por cuánto te acercaste al fallo, y que baja mientras te recuperas.",
  "tour.mock.metrics.front": "Frente",
  "tour.mock.metrics.back": "Espalda",
  "tour.mock.metrics.tapMuscle":
    "Toca un músculo en el diagrama para ver su detalle.",
  "tour.mock.metrics.weekSets": "Series por músculo esta semana",
  "tour.mock.metrics.weekSetsHint":
    "Series efectivas desde el lunes, frente a las {min}–{max} por semana que hacen crecer el músculo. Un músculo que solo ayuda cuenta como media serie.",
  "tour.mock.metrics.weekSetsTarget": "Meta {min}–{max}",
  "tour.mock.metrics.weekSetsTap": "Toca un músculo para ver su detalle.",
  "tour.mock.metrics.trends": "Tendencias por ejercicio",
  "tour.mock.metrics.trendsActive":
    "{exercises} ejercicios · {sessions} sesiones en los últimos 30 días",
  "tour.mock.metrics.trendsImproved": "Los que más mejoran · 90 días",
  "tour.mock.metrics.trendsImprovedHint":
    "Máximo estimado a reps parecidas, dos primeras frente a dos últimas sesiones. Necesita 4+ sesiones; menos de un 3 % es variación normal.",
  "tour.mock.metrics.trendsDelta": "+{kg} kg e1RM · +{pct}%",
  "tour.mock.metrics.sessions": "{n} sesiones",
  "tour.mock.metrics.lift1": "Peso muerto rumano",
  "tour.mock.metrics.lift2": "Sentadilla libre",
  "tour.mock.metrics.lift3": "Press banca",
  "tour.mock.metrics.body": "Cuerpo",
  "tour.mock.metrics.weekAverage": "Promedio semanal",
  "tour.mock.metrics.vsLastWeek": "Vs semana pasada",
  "tour.mock.metrics.waist": "Cintura",
  "tour.mock.metrics.legendWeekly": "Promedio semanal",
  "tour.mock.metrics.legendDaily": "Diario",
  "tour.mock.metrics.legendPlan": "Plan",
  "tour.mock.metrics.weekOf": "Semana del {date}",
  "tour.mock.metrics.dayMonth": "{day} {month}",
  "tour.mock.metrics.months": "ene,feb,mar,abr,may,jun,jul,ago,sep,oct,nov,dic",
  "tour.mock.metrics.date": "{d}/{m}/{y}",
  "tour.mock.metrics.onTrack": "Peso y cinta coinciden. Sigue igual.",
  "tour.mock.metrics.howToRead": "Cómo leer tus números",
  "tour.mock.metrics.weighIn": "Pesarme",
  "tour.mock.metrics.checkin": "Check-in",
  "tour.mock.metrics.health": "Actividad y sueño",
  "tour.mock.metrics.steps": "Pasos hoy",
  "tour.mock.metrics.activeToday": "Activa hoy",
  "tour.mock.metrics.lastNight": "Anoche",
  "tour.mock.metrics.average":
    "Promedio de 7 días: {steps} pasos · {kcal} kcal activas · {sleep} h de sueño",
  "tour.mock.metrics.manualNote":
    "El peso y la grasa corporal se quedan en tus check-ins: básculas y relojes los miden distinto, y metri juzga tu semana con sus propios números.",
  "tour.mock.nutrition.subtitle":
    "Lo que comiste hoy, frente a la fase en la que estás.",
  "tour.mock.nutrition.today": "Hoy",
  "tour.mock.nutrition.ofKcal": "de {n} kcal",
  "tour.mock.nutrition.left": "Quedan {n} kcal",
  "tour.mock.nutrition.protein": "Proteína",
  "tour.mock.nutrition.carbs": "Carbos",
  "tour.mock.nutrition.fat": "Grasa",
  "tour.mock.nutrition.fiber": "Fibra",
  "tour.mock.nutrition.water": "Agua",
  "tour.mock.nutrition.waterToGo": "Faltan {n} L",
  "tour.mock.nutrition.waterOf": "de {n} L",
  "tour.mock.nutrition.waterAdd": "+{n} ml",
  "tour.mock.nutrition.waterOther": "Otra cantidad",
  "tour.mock.nutrition.waterHint":
    "Calculada con tu peso y tu actividad. Guarda un resultado en la calculadora de hidratación para fijar la tuya.",
  "tour.mock.nutrition.waterCalc": "Calculadora de hidratación",
  "tour.mock.nutrition.breakfast": "Desayuno",
  "tour.mock.nutrition.lunch": "Comida",
  "tour.mock.nutrition.dinner": "Cena",
  "tour.mock.nutrition.snacks": "Colaciones",
  "tour.mock.nutrition.other": "Otros",
  "tour.mock.nutrition.macroLine": "P {p} · C {c} · G {f}",
  "tour.mock.nutrition.oats": "Avena, en seco",
  "tour.mock.nutrition.egg": "Huevo entero",
  "tour.mock.nutrition.pasta": "Pasta, cocida",
  "tour.mock.nutrition.chicken": "Pechuga de pollo, cocida",
  "tour.mock.nutrition.almonds": "Almendras",
  "tour.mock.nutrition.granola": "Granola",
  "tour.mock.nutrition.ideas": "Ideas de comidas y planes",
  "tour.mock.nutrition.reports": "Reportes",
  "tour.mock.nutrition.reportsHint":
    "Una semana a la vez. Lo que cuenta es el promedio: un día de más o de menos no cambia nada.",
  "tour.mock.nutrition.thisWeekRange": "Esta semana · {range}",
  "tour.mock.nutrition.calories": "Calorías",
  "tour.mock.nutrition.daysLogged": "{n} de 7 días registrados",
  "tour.mock.nutrition.todayLong": "Miércoles · {date}",
  "tour.mock.nutrition.goalLine": "Meta {n} kcal",
  "tour.mock.nutrition.averageLine": "Promedio diario {n} kcal",
  "tour.mock.nutrition.byMeal": "Por comida",
  "tour.mock.nutrition.byMealHint":
    "Calorías por día registrado, en promedio, y la parte de la semana que aporta cada comida.",
  "tour.mock.nutrition.phaseTargets": "Fase y metas",
  "tour.mock.nutrition.phaseHint":
    "Lo que fija tus metas diarias: la fase en la que estás y el gasto del que parte.",
  "tour.mock.nutrition.cut": "Definición",
  "tour.mock.nutrition.weekOf": "Semana {n} de {total}",
  "tour.mock.nutrition.losing": "Perdiendo {n} kg por semana",
  "tour.mock.nutrition.carbsLever":
    "Proteína y grasa se quedan fijas. Cuando las calorías deben moverse, se mueven los carbos.",
  "tour.mock.nutrition.weekPlan": "Plan semana a semana",
  "tour.mock.nutrition.thisWeek": "Esta semana",
  "tour.mock.nutrition.thisWeekHint": "Tu promedio semanal frente al plan.",
  "tour.mock.nutrition.planned": "Plan",
  "tour.mock.nutrition.onPlan": "Vas según el plan. Deja todo igual.",
  "tour.mock.nutrition.foodData": "Tus datos de alimentación",
  "tour.mock.nutrition.foodDataHint":
    "Tu diario es tuyo y lo puedes mover: trae lo que registraste en otro lado, guarda una copia o ábrelo en una hoja de cálculo.",
  "tour.mock.nutrition.foodDataIn": "Trae tu historial",
  "tour.mock.nutrition.foodDataInBody":
    "Desde una hoja de cálculo, otra app, un chat de IA o una exportación de metri: tu diario, o un archivo con tus propios alimentos y recetas. Lo que ya está en tu diario se omite, así que importar el mismo archivo dos veces no agrega nada.",
  "tour.mock.nutrition.foodDataImport": "Importar historial (.csv o .json)",
  "tour.mock.nutrition.foodDataOut": "Saca tu diario",
  "tour.mock.nutrition.exportCsv": "Exportar CSV",
  "tour.mock.nutrition.exportJson": "Exportar JSON",
  "tour.mock.log.search": "Buscar alimento",
  "tour.mock.log.history": "Historial",
  "tour.mock.log.searchTab": "Buscar",
  "tour.mock.log.mine": "Mis alimentos",
  "tour.mock.log.scan": "Escanear código",
  "tour.mock.log.describe": "Describe tu comida",
  "tour.mock.log.quick": "Registro rápido",
  "tour.mock.log.newFood": "Nuevo alimento",
  "tour.mock.log.ideas": "Ideas de comidas",
  "tour.mock.log.kcalShare": "{n} kcal ({pct}%)",
  "tour.mock.log.credit":
    "Datos de alimentos: USDA FoodData Central (FNDDS 2021–2023 y SR Legacy). Nombres en español: traducción de metri.",
  "tour.mock.log.chipFoods": "Alimentos",
  "tour.mock.log.chipMeals": "Comidas",
  "tour.mock.log.chipRecipes": "Recetas",
  "tour.mock.log.mineTag": "Mío",
  "tour.mock.log.ownBar": "Barra de proteína",
  "tour.mock.log.savedBreakfast": "Desayuno de siempre",
  "tour.mock.log.savedLunch": "Pasta con pollo",
  "tour.mock.log.ofTarget": "{pct}% de tu meta",
  "tour.mock.nutrition.streak": "Registraste comida {n} días seguidos.",
  "tour.mock.nutrition.sameAsYesterday": "Igual que ayer",
  "tour.mock.nutrition.foodsLine": "{n} alimentos · {kcal} kcal",
  "tour.mock.nutrition.copyDay": "Copiar este día a otros días",
  "tour.mock.nutrition.aiTitle": "Llénalo con IA",
  "tour.mock.nutrition.aiLead":
    "¿No tienes un archivo? Un chat de IA puede escribirlo con lo que recuerdes, en tres pasos.",
  "tour.mock.nutrition.aiStepCopy":
    "Copia el prompt. Le dice a la IA exactamente qué puede leer metri.",
  "tour.mock.nutrition.aiCopy": "Copiar el prompt de IA",
  "tour.mock.nutrition.aiTell":
    "Pégalo en cualquier chat de IA y cuéntale qué comiste y bebiste. Te pregunta día por día y comida por comida, y estima los números que no sepas.",
  "tour.mock.nutrition.aiImport":
    "Guarda su respuesta como archivo .csv y elígelo con «{button}», más arriba.",
  "tour.mock.nutrition.foodsAiTitle": "Tus alimentos y recetas, con IA",
  "tour.mock.nutrition.foodsAiLead":
    "Un prompt que convierte una receta, o una lista de productos con su etiqueta, en un archivo con tus propios alimentos y recetas.",
  "tour.mock.nutrition.foodsAiTell":
    "Pégalo en cualquier chat de IA y luego pega tu receta, o los productos con los números de su etiqueta.",
  "tour.mock.nutrition.foodsAiImport":
    "Guarda su respuesta como archivo .json y elígelo con «{button}», más arriba.",
  "tour.mock.train.split": "Cara B",
  "tour.mock.train.week": "Semana {n}",
  "tour.mock.train.sets": "series",
  "tour.mock.train.exerciseOf": "Ejercicio {n} de {total}",
  "tour.mock.train.chips":
    "Abs declinado,Crunch polea,Banca,Banca incl.,Aperturas",
  "tour.mock.train.add": "Agregar",
  "tour.mock.train.warmupDone": "Calentamiento hecho",
  "tour.mock.train.change": "Cambiar",
  "tour.mock.train.exercise": "Press banca",
  "tour.mock.train.lastTraining": "La última vez · 16 nov",
  "tour.mock.train.setN": "Serie {n}",
  "tour.mock.train.target": "{reps} reps @ Al fallo",
  "tour.mock.train.reps": "reps",
  "tour.mock.train.hard": "Dura",
  "tour.mock.train.kitBar": "Barra · {kg} kg",
  "tour.mock.train.eachSide": "Cada lado",
  "tour.mock.train.effort": "Esfuerzo",
  "tour.mock.train.restOver": "Descanso terminado",
  "tour.mock.train.ready": "Listo",
  "tour.mock.train.sheetTitle": "Peso total",
  "tour.mock.train.sheetHint":
    "Elige cómo se carga el ejercicio; el total va a la serie y la configuración se recuerda para este ejercicio.",
  "tour.mock.train.exactWeight": "Peso exacto",
  "tour.mock.train.bar": "Barra",
  "tour.mock.train.noBar": "Sin barra",
  "tour.mock.train.plates": "Discos (un lado)",
  "tour.mock.train.total": "Total",
  "tour.mock.train.cancel": "Cancelar",
  "tour.mock.train.apply": "Aplicar",
  "tour.mock.guides.search": "Buscar",
  "tour.mock.guides.guides": "Guías",
  "tour.mock.guides.tools": "Herramientas",
  "tour.mock.guides.faqTitle": "Respuestas rápidas",
  "tour.mock.guides.faqBody":
    "El estado de la sincronización, los planes, la web y la app, y cómo enviar comentarios.",
  "tour.mock.guides.quizTitle": "Prueba de conocimientos",
  "tour.mock.guides.quizBody":
    "Descubre tu nivel en nutrición, entrenamiento, composición corporal y fundamentos.",
  "tour.mock.guides.roadmapTitle": "Tu ruta",
  "tour.mock.guides.roadmapBody":
    "Diez preguntas para tu fase, tu ritmo y los pasos a seguir, en orden.",
  "tour.mock.guides.web": "Se abre en metri.info",
  "tour.mock.guides.catStart": "Primeros pasos",
  "tour.mock.guides.doc1Title": "¿Qué es metri?",
  "tour.mock.guides.doc1Body":
    "metri en una página: calculadoras y guías gratis en la web, una app de Android sin conexión para registrar, y una cuenta opcional que une las dos.",
  "tour.mock.guides.doc2Title": "Qué es metri.info",
  "tour.mock.guides.doc2Body":
    "La mitad web de metri: calculadoras gratis, las guías, un test de conocimientos, una ruta y una cuenta opcional.",
  "tour.mock.guides.doc3Title": "La app de metri",
  "tour.mock.guides.doc3Body":
    "Para qué sirve la app de metri, sus cuatro pestañas y qué guarda cada una.",
  "tour.mock.guides.doc4Title": "Usar la app: módulos y consejos",
  "tour.mock.guides.doc4Body":
    "Un recorrido por la app de metri: Inicio, Entrenar, Métricas y Nutrición, el buzón, las guías y el menú de cada pestaña, y los hábitos que agilizan el día a día.",
  "tour.mock.guides.read": "Leída",
  "tour.mock.guides.groupEnergy": "Energía y nutrición",
  "tour.mock.guides.groupBody": "Cuerpo",
  "tour.mock.guides.groupTraining": "Entrenamiento",
  "tour.mock.guides.groupEnergyHint":
    "Tus calorías del día, los macros y la proteína que te tocan, el agua que debes tomar y lo que quema un entrenamiento.",
  "tour.mock.guides.groupBodyHint":
    "Cómo está tu cuerpo: grasa corporal, IMC, un peso saludable, músculo para tu estatura y tu cintura.",
  "tour.mock.guides.groupTrainingHint":
    "Tu máximo, los discos que vas a cargar, puntuaciones de fuerza, zonas de frecuencia cardiaca y libras a kilos.",
  "tour.mock.guides.tool.tdee": "Calculadora de TDEE",
  "tour.mock.guides.tool.tdeeBody":
    "Encuentra tus calorías de mantenimiento, la base de cualquier plan.",
  "tour.mock.guides.tool.macros": "Calculadora de Macros",
  "tour.mock.guides.tool.macrosBody":
    "Reparte tus calorías en proteína, carbohidratos y grasa según tu meta.",
  "tour.mock.guides.tool.deficit": "Calculadora de Déficit Calórico",
  "tour.mock.guides.tool.deficitBody":
    "Convierte un peso objetivo en un déficit diario y un plazo realista.",
  "tour.mock.guides.tool.protein": "Calculadora de Proteína",
  "tour.mock.guides.tool.proteinBody":
    "Cuánta proteína comer al día según tu peso y tu meta.",
  "tour.mock.guides.tool.water": "Calculadora de Agua",
  "tour.mock.guides.tool.waterBody":
    "Cuánta agua beber al día, según tu peso y actividad.",
  "tour.mock.guides.tool.calsburned": "Calculadora de Calorías Quemadas",
  "tour.mock.guides.tool.calsburnedBody":
    "Cuántas calorías quema una actividad según tu peso y duración.",
  "tour.mock.guides.tool.bodyfat": "Calculadora de Grasa Corporal",
  "tour.mock.guides.tool.bodyfatBody":
    "Estima el % de grasa con una cinta métrica: el método de la Marina de EE. UU.",
  "tour.mock.guides.tool.bmi": "Calculadora de IMC",
  "tour.mock.guides.tool.bmiBody":
    "Tu índice de masa corporal y el rango de peso saludable para tu altura.",
  "tour.mock.guides.tool.idealweight": "Calculadora de Peso Ideal",
  "tour.mock.guides.tool.idealweightBody":
    "Encuentra un peso objetivo saludable para tu altura y sexo.",
  "tour.mock.guides.tool.ffmi": "Calculadora de FFMI",
  "tour.mock.guides.tool.ffmiBody":
    "Cuánto músculo llevas para tu altura, la versión magra del IMC.",
  "tour.mock.guides.tool.leanmass": "Calculadora de Masa Magra",
  "tour.mock.guides.tool.leanmassBody":
    "Estima tu masa libre de grasa y cuánto de ti es músculo y órganos.",
  "tour.mock.guides.tool.whtr": "Calculadora de Ratio Cintura-Altura",
  "tour.mock.guides.tool.whtrBody":
    "Un tamizaje simple de grasa central: mantén tu cintura por debajo de media altura.",
  "tour.mock.guides.tool.library": "Ejercicios",
  "tour.mock.guides.tool.libraryBody":
    "Todos los ejercicios de la app: los músculos que trabajan y cómo hacerlos.",
  "tour.mock.guides.tool.onerm": "Calculadora de 1RM",
  "tour.mock.guides.tool.onermBody":
    "Estima tu repetición máxima desde cualquier serie, sin intentar un máximo real.",
  "tour.mock.guides.tool.plates": "Calculadora de Discos",
  "tour.mock.guides.tool.platesBody":
    "Qué discos cargar en cada lado de la barra para cualquier peso objetivo.",
  "tour.mock.guides.tool.wilks": "Calculadora Wilks / DOTS",
  "tour.mock.guides.tool.wilksBody":
    "Puntúa tu total según tu peso para comparar la fuerza entre categorías.",
  "tour.mock.guides.tool.heartrate":
    "Calculadora de Zonas de Frecuencia Cardíaca",
  "tour.mock.guides.tool.heartrateBody":
    "Tu frecuencia cardíaca máxima y cinco zonas de entrenamiento en pulsaciones.",
  "tour.mock.guides.tool.lbkg": "Conversor lb ↔ kg",
  "tour.mock.guides.tool.lbkgBody":
    "Convierte libras a kilos y al revés: exacto, en ambos sentidos.",

  "web.eyebrow": "En la web",
  "web.title": "La app lo registra.",
  "web.highlight": "La web lo explica.",
  "web.subtitle":
    "Diecisiete calculadoras y una base de conocimiento bilingüe, gratis y abiertas, con las mismas fórmulas que la app.",
  "plans.own1": "Funciona sin conexión",
  "plans.own2": "Exporta e importa en JSON",
  "plans.own3": "Licencia MIT · sin anuncios ni rastreo",
  "plans.repo": "Lee el código en GitHub",
  "plans.eyebrow": "Planes",
  "plans.title": "Gratis es el plan.",
  "plans.highlight": "Premium es sync.",
  "plans.subtitle":
    "Usa Metri sin cuenta, con una gratuita o con sync Premium en la nube. Hoy nada en el producto es de pago.",
  "plans.local.name": "Local",
  "plans.local.price": "Gratis",
  "plans.local.tagline": "Sin cuenta. Todo se queda en tu teléfono.",
  "plans.local.f1": "Todas las funciones y todas las actualizaciones",
  "plans.local.f2": "Exporta e importa tus datos cuando quieras",
  "plans.local.f3": "Los datos viven solo en este teléfono (SQLite)",
  "plans.local.f4": "Sin recuperación si pierdes el teléfono",
  "plans.free.name": "Cuenta gratis",
  "plans.free.badge": "Recomendado",
  "plans.free.price": "Gratis",
  "plans.free.tagline": "Correo o Google / GitHub, sin tarjeta.",
  "plans.free.f1": "Contraseña y recuperación administradas por el servidor",
  "plans.free.f2": "Restaura tu perfil tras reinstalar",
  "plans.free.f3": "Historial y favoritos en metri.info",
  "plans.free.f4": "Avisos de nuevas versiones que puedes apagar",
  "plans.premium.name": "Premium",
  "plans.premium.badge": "En desarrollo",
  "plans.premium.price": "Aún no",
  "plans.premium.tagline":
    "Sync y copia de seguridad en la nube, todavía en construcción.",
  "plans.premium.f1": "Sync automático de entrenamiento, cuerpo y comida",
  "plans.premium.f2": "Dispositivos ilimitados, siempre sincronizados",
  "plans.premium.f3": "Vistas de actividad sincronizada en la web",
  "plans.premium.f4": "Apps futuras incluidas (versión para reloj en progreso)",
  // Mientras los puentes del sync están en pausa (lib/sync/paused.ts).
  "sync.paused":
    "La sincronización está pausada temporalmente por mantenimiento.",
  "sync.pausedActivity":
    "La sincronización está pausada temporalmente por mantenimiento, así que aquí ves lo que la app sincronizó antes de la pausa.",
  "plans.note":
    "Premium está en desarrollo: todavía se está construyendo, así que aún no hay nada que solicitar. Cuando abra su primera fase de prueba, se anunciará y podrás pedir unirte con una cuenta gratuita. No hay pago, tarjeta ni periodo de prueba. Detalles en los",
  "plans.noteLink": "Términos.",
  "plans.ctaCreate": "Crear una cuenta gratis",
  "plans.premiumWip": "Premium está en desarrollo",

  "quiz.roadmapCta": "Conviértelo en un plan: arma tu ruta",
  "quiz.title": "Test de conocimientos",
  "quiz.eyebrow": "Gratis · {n} preguntas · unos {min} minutos",
  "quiz.seoDescription":
    "Un diagnóstico gratuito de nutrición, entrenamiento, composición corporal y fundamentos: {n} preguntas, {levels} niveles por área y un mapa de qué estudiar después.",
  "quiz.intro.kicker": "Diagnóstico gratuito",
  "quiz.fact.areas": "áreas",
  "quiz.fact.explained": "Cada respuesta explicada",
  "quiz.intro.step1":
    "{perArea} por área, de básico a pro y en orden mezclado. Cada nivel se pregunta {perLevel} veces con preguntas distintas, así que un acierto de suerte no cuenta.",
  "quiz.intro.step2.title": "Lee el porqué tras cada respuesta",
  "quiz.intro.step2":
    "Cada respuesta viene explicada y nada avanza hasta que pulses Siguiente. «No lo sé» también es una respuesta: va a tu lista de repaso.",
  "quiz.intro.step3.title": "Recibe tu mapa",
  "quiz.intro.step3":
    "Tu nivel en cada área, cada pregunta que fallaste con su explicación y las guías que conviene leer después.",
  "quiz.intro.getTitle": "Un mapa de lo que sabes",
  "quiz.intro.getBody":
    "Tu nivel en cada una de las {n} áreas, de básico a pro.",
  "quiz.intro.levels": "{n} niveles por área",
  "quiz.intro.getMisses":
    "Cada fallo en una lista, con su explicación y dónde leer más",
  "quiz.intro.getGuides":
    "Guías para leer después: recomendadas, nunca bloqueadas",
  "quiz.intro.keptBrowser": "Tu último resultado se queda en este navegador.",
  "quiz.intro.keptAccount":
    "Con tu sesión iniciada, cada intento también se guarda en tu página de actividad.",
  "quiz.intro.roadmapLink": "¿Prefieres un plan? Arma tu ruta",
  "quiz.honest":
    "Esto es un diagnóstico, no un examen que aprobar. Responde lo que de verdad piensas: un acierto de suerte esconde justo el hueco que el mapa debería mostrarte.",
  "quiz.intro.perArea": "{n} preguntas",
  "quiz.start": "Empezar el test",
  "quiz.retake": "Hacerlo de nuevo",
  "quiz.resultTitle": "Tu mapa de conocimientos",
  "quiz.resultBody":
    "Tu nivel en cada área es la racha de niveles superados seguidos desde básico. Abajo aparece cada pregunta fallada con su explicación.",
  "quiz.questionN": "Pregunta {n}",
  "quiz.dontKnow": "No lo sé",
  "quiz.next": "Siguiente pregunta",
  "quiz.seeResult": "Ver mi mapa",
  "quiz.correct": "Correcto.",
  "quiz.incorrect": "No exactamente.",
  "quiz.answerWas": "La respuesta: {answer}",
  "quiz.rightAnswer": "Respuesta correcta",
  "quiz.yourAnswer": "Tu respuesta",
  "quiz.why": "Por qué",
  "quiz.cardTitle": "Test de conocimientos",
  "quiz.cardBody":
    "Descubre tu nivel en nutrición, entrenamiento, composición corporal y fundamentos.",
  "quiz.cardCta": "Hacer el test",
  "quiz.area.nutrition": "Nutrición",
  "quiz.area.training": "Entrenamiento",
  "quiz.area.body": "Composición corporal",
  "quiz.area.fundamentals": "Fundamentos",
  "quiz.areaShort.nutrition": "Nutr",
  "quiz.areaShort.training": "Entr",
  "quiz.areaShort.body": "Cuerpo",
  "quiz.areaShort.fundamentals": "Fund",
  "quiz.level0": "Empezando",
  "quiz.level1": "Básico",
  "quiz.level2": "Intermedio",
  "quiz.level3": "Avanzado",
  "quiz.level4": "Pro",
  "quiz.levelOf": "{level} · {n}/4",
  "quiz.studyTitle": "Qué estudiar después",
  "quiz.studyAllClear":
    "Superaste todas las áreas. Mantén la ventaja con las guías más recientes.",
  "quiz.studyGuides": "Abrir las guías de {area}",
  "quiz.lastResult": "Tu último resultado",
  "quiz.lastTaken": "Hecho el {date}",
  "quiz.saved": "Guardado en tu actividad",
  "quiz.saveFailed":
    "No se pudo guardar este intento. Tu resultado se conserva en este dispositivo.",
  "quiz.keptLocally": "Guardado en este dispositivo",
  "quiz.historyTitle": "Test de conocimientos",
  "quiz.historySubtitle":
    "Tus intentos, del más reciente al más antiguo, y qué leer después.",
  "quiz.historyEmpty":
    "Aún no hay intentos. Haz el test y tu mapa aparecerá aquí.",
  "quiz.remaining": "{n} más",
  "quiz.review": "Repasa esto",
  "quiz.reviewHint":
    "Las preguntas que fallaste, con la explicación y dónde leer más.",
  "quiz.shareCta": "Compartir mi mapa",
  "quiz.shareTitle": "Comparte tu mapa de conocimientos",
  "quiz.shareDesc":
    "El enlace abre tu mapa; la imagen está lista para chats y publicaciones.",
  "quiz.sharedTitle": "Un mapa de conocimientos compartido",
  "quiz.sharedBody":
    "Alguien te envió su resultado. Haz el test para obtener el tuyo.",
  "quiz.signUpCta": "Crea una cuenta gratis para guardar este resultado",
  "quiz.signInCta": "Iniciar sesión",
  "quiz.attemptMeta": "{n} preguntas",
  "quiz.progress": "{area} · {level}",

  "tools.title": "Calculadoras y herramientas",
  "tools.subtitle":
    "Las mismas fórmulas que la app, al instante en tu navegador. Comparte resultados con un enlace.",
  "tools.searchPlaceholder": "Buscar calculadoras…",
  "tools.noResults": "Ninguna calculadora coincide con tu búsqueda.",
  "tools.popular": "Popular",
  "tools.example.title": "Lo ves en cuanto escribes.",
  "tools.example.body":
    "Cada dato recalcula al instante, sin botón de enviar. Los resultados van codificados por color según rangos saludables y se comparten con un toque.",
  "tools.example.p1": "Instantáneo: responde a cada tecla",
  "tools.example.p2": "Rangos y metas codificados por color",
  "tools.example.p3": "Comparte o guarda cualquier resultado",
  "tools.example.caption":
    "Ejemplo: calorías de mantenimiento, con metas de definición / mantenimiento / volumen.",
  "tools.popularAria": "Calculadora popular",
  "tools.bmr.title": "TMB y TDEE",
  "tools.macros.title": "Reparto de macros",
  "tools.onerm.title": "Calculadora de 1RM",
  "tools.bodyfat.title": "Grasa corporal",
  "tools.ideal.title": "Peso saludable e IMC",
  "tools.ffmi.title": "FFMI",
  "tools.water.title": "Hidratación",
  "tools.plates.title": "Calculadora de discos",
  "tools.idealweight.title": "Peso ideal",
  "tools.deficit.title": "Déficit calórico",
  "tools.protein.title": "Proteína",
  "tools.leanmass.title": "Masa magra",
  "tools.heartrate.title": "Zonas de frecuencia cardíaca",
  "tools.whtr.title": "Ratio cintura-altura",
  "tools.wilks.title": "Wilks / DOTS",
  "tools.calsburned.title": "Calorías quemadas",
  "tools.lbkg.title": "Conversor lb ↔ kg",

  "calc.weight": "Peso",
  "calc.bodyWeight": "Peso corporal",
  "calc.reps": "Reps",
  "calc.height": "Altura",
  "calc.age": "Edad",
  "calc.sex": "Sexo",
  "calc.male": "Hombre",
  "calc.female": "Mujer",
  "calc.activity": "Nivel de actividad",
  "calc.formula": "Fórmula",
  "calc.result": "Resultado",
  "calc.share": "Copiar enlace",
  "calc.copied": "Copiado",
  "calc.shareCta": "Compartir resultado",
  "calc.shareTitle": "Comparte este resultado",
  "calc.shareDesc":
    "Cualquiera con el enlace ve los mismos datos y resultado, sin cuenta.",
  "calc.shareQrHint": "Escanea para abrirlo en tu teléfono",
  "calc.cardTitle": "Tarjeta de resultado",
  "calc.saveImage": "Descargar imagen",
  "calc.actions": "Acciones de la calculadora",
  "calc.compare": "Comparar",
  "calc.compareExit": "Vista simple",
  "calc.scenarioA": "Escenario A",
  "calc.scenarioB": "Escenario B",
  "calc.difference": "Diferencia",
  "calc.increase": "Aumentar {field}",
  "calc.decrease": "Disminuir {field}",
  "calc.presets": "Valores rápidos de {field}",
  "calc.outOfRange": "Introduce un valor entre {min} y {max}.",
  "calc.noResult": "Ajusta los valores para ver un resultado.",
  "calc.saveCta": "Guardar cálculo",
  "calc.saving": "Guardando…",
  "calc.saved": "Guardado",
  "calc.savePromptTitle": "Guarda tus cálculos",
  "calc.savePromptDesc":
    "Crea una cuenta gratis para guardar este resultado en tu historial, fijar favoritos y sincronizar en toda la app web.",
  "calc.savePromptTerms": "Al crear una cuenta aceptas nuestros",
  "calc.savePromptTermsLink": "Términos",
  "calc.savePromptPrivacyLink": "Política de Privacidad",
  "calc.savePromptCreate": "Crear cuenta gratis",
  "calc.savePromptSignIn": "Iniciar sesión",
  "share.action": "Compartir",
  "share.copyLink": "Copiar enlace",
  "share.copied": "Enlace copiado",
  "share.copyImage": "Copiar imagen",
  "share.shareLink": "Compartir enlace",
  "share.shareImage": "Compartir imagen",
  "share.imageCopied": "Imagen copiada al portapapeles",
  "share.open": "Abrir la calculadora",
  "share.note":
    "Se calcula al instante en tu navegador. Ábrela para cambiar los datos.",
  "calc.metric": "Métrico",
  "calc.imperial": "Imperial",
  "calc.profilePrefilled":
    "Llenamos esto con tu perfil y tus últimos registros. Edita lo que quieras abajo.",
  "calc.hint.bodyFatKatch":
    "Solo la fórmula Katch-McArdle usa la grasa corporal; Mifflin y Harris la ignoran.",
  "calc.hint.useKatch": "Usar Katch-McArdle",
  "calc.hint.katchSkips":
    "Katch-McArdle parte de la masa magra, así que no usa este dato.",
  "calc.hint.hipFemaleOnly":
    "Solo la fórmula Navy para mujeres usa la circunferencia de cadera.",
  "calc.hint.caloriesTdee": "Tus calorías diarias de mantenimiento (TDEE).",
  "calc.hint.caloriesTdeeLink": "Calcúlalas con la calculadora de TDEE.",
  "calc.perSideEach": "por lado",
  "calc.rack": "Discos del rack",
  "calc.rack.kg": "Discos en kg (de 25 a 0.5)",
  "calc.rack.lb": "Discos en lb (de 45 a 2.5)",
  "calc.result.remainder": "Sobrante, ningún disco cabe",
  "calc.bodyFatOptional": "Grasa corporal (opcional)",
  "calc.macrosLeanBasis":
    "La proteína se calcula con tu masa magra (2.2 g/kg), no con tu peso.",
  "calc.macrosLeanBasisLb":
    "La proteína se calcula con tu masa magra (1.0 g/lb), no con tu peso.",
  "calc.macrosCarbsExhausted":
    "La proteína y la grasa ya agotan estas calorías. Sube las calorías o baja las metas.",
  "calc.bodyFat": "Grasa corporal",
  "calc.neck": "Cuello",
  "calc.waist": "Cintura",
  "calc.hip": "Cadera",
  "calc.calories": "Calorías",
  "calc.goalLabel": "Meta",
  "calc.targetWeight": "Peso objetivo",
  "calc.barWeight": "Peso de la barra",
  "calc.currentWeight": "Peso actual",
  "calc.goalWeight": "Peso objetivo",
  "calc.weeklyRate": "Ritmo semanal",
  "calc.restingHr": "Frecuencia cardíaca en reposo",
  "calc.liftTotal": "Total levantado",
  "calc.minutes": "Duración",
  "calc.value": "Cantidad",
  "calc.direction": "Dirección",
  "calc.direction.lbkg": "Libras → Kilos",
  "calc.direction.kglb": "Kilos → Libras",
  "activity.sedentary": "Sedentario",
  "activity.light": "Ligero",
  "activity.moderate": "Moderado",
  "activity.active": "Activo",
  "activity.veryActive": "Muy activo",
  "activity.sedentary.desc": "Trabajo de escritorio, poco o nada de ejercicio",
  "activity.light.desc": "Ejercicio ligero 1 a 3 días por semana",
  "activity.moderate.desc": "Ejercicio moderado 3 a 5 días por semana",
  "activity.active.desc": "Ejercicio intenso 6 a 7 días por semana",
  "activity.veryActive.desc":
    "Entrenamiento intenso diario, o trabajo físico más entrenamiento",
  "calc.goal.cut": "Definición",
  "calc.goal.maintain": "Mantenimiento",
  "calc.goal.bulk": "Volumen",
  "calc.formula.epley": "Epley",
  "calc.formula.brzycki": "Brzycki",
  "calc.formula.mifflin": "Mifflin-St Jeor",
  "calc.formula.harris": "Harris-Benedict",
  "calc.formula.katch": "Katch-McArdle",
  "calc.result.oneRm": "1RM estimado",
  "calc.result.tdee": "Mantenimiento (TDEE)",
  "calc.result.bmr": "TMB",
  "calc.result.cut": "Definición (−10%)",
  "calc.result.bulk": "Volumen limpio (+10%)",
  "calc.result.protein": "Proteína",
  "calc.result.carbs": "Carbohidratos",
  "calc.result.fat": "Grasa",
  "calc.result.bodyFat": "Grasa corporal",
  "calc.result.bmi": "IMC",
  "calc.result.healthyRange": "Peso saludable",
  "calc.result.ffmi": "FFMI normalizado",
  "calc.result.ffmiRaw": "FFMI bruto",
  "calc.result.water": "Agua diaria",
  "calc.result.milliliters": "Mililitros",
  "calc.result.cups": "Vasos (~240 ml)",
  "calc.result.perSide": "Por lado",
  "calc.result.idealWeight": "Peso ideal (Devine)",
  "calc.result.devine": "Devine",
  "calc.result.robinson": "Robinson",
  "calc.result.dailyDeficit": "Déficit diario",
  "calc.result.dailySurplus": "Superávit diario",
  "calc.result.toLose": "Total a perder",
  "calc.result.toGain": "Total a ganar",
  "calc.result.weeksToGoal": "Semanas hasta la meta",
  "calc.result.monthsToGoal": "Meses hasta la meta",
  "calc.result.proteinKcal": "De la proteína",
  "calc.result.perMeal": "Por comida (×4)",
  "calc.result.leanMass": "Masa magra (Boer)",
  "calc.result.lbmFromBf": "Masa magra desde % de grasa",
  "calc.result.fatMass": "Masa grasa",
  "calc.result.maxHr": "Frecuencia cardíaca máxima",
  "calc.result.whtr": "Ratio cintura-altura",
  "calc.result.dots": "Puntuación DOTS",
  "calc.result.caloriesBurned": "Calorías quemadas",
  "calc.result.perHour": "Por hora",
  "calc.result.kilograms": "Kilogramos",
  "calc.result.pounds": "Libras",
  "calc.result.factor": "Factor de conversión",
  "calc.bmi.underweight": "Bajo peso",
  "calc.bmi.normal": "Peso normal",
  "calc.bmi.overweight": "Sobrepeso",
  "calc.bmi.obese": "Obesidad",
  "calc.bf.essential": "Grasa esencial",
  "calc.bf.athlete": "Atlético",
  "calc.bf.fitness": "Fitness",
  "calc.bf.average": "Promedio",
  "calc.bf.high": "Alto",
  "calc.ffmi.below": "Bajo la media",
  "calc.ffmi.average": "Media",
  "calc.ffmi.aboveAverage": "Sobre la media",
  "calc.ffmi.excellent": "Excelente",
  "calc.ffmi.superior": "Superior",
  "calc.ffmi.suspicious": "Excepcional",
  "calc.whtr.low": "Bajo (bajo peso)",
  "calc.whtr.healthy": "Saludable",
  "calc.whtr.increased": "Riesgo aumentado",
  "calc.whtr.high": "Riesgo alto",
  "calc.hr.z1": "Z1 · Recuperación",
  "calc.hr.z2": "Z2 · Aeróbico",
  "calc.hr.z3": "Z3 · Tempo",
  "calc.hr.z4": "Z4 · Umbral",
  "calc.hr.z5": "Z5 · Máximo",
  "calc.deficit.lose": "Pérdida de grasa",
  "calc.deficit.gain": "Ganancia de peso",
  "calc.met.walking": "Caminar",
  "calc.met.running": "Correr",
  "calc.met.cycling": "Ciclismo",
  "calc.met.swimming": "Natación",
  "calc.met.weightlifting": "Pesas",
  "calc.met.hiit": "HIIT",
  "calc.met.yoga": "Yoga",
  "calc.met.soccer": "Fútbol",
  "calc.eyebrow": "Calculadora gratis",
  "calc.overviewTitle": "Resumen",
  "calc.howTitle": "Cómo se calcula",
  "calc.interpretTitle": "Cómo leer tu resultado",
  "calc.faqTitle": "Preguntas frecuentes",
  "calc.sourcesTitle": "Fuentes y referencias",
  "calc.reviewedBy": "Escrito y revisado por",
  "calc.lastUpdated": "Última actualización",
  "calc.disclaimerTitle": "Aviso médico",
  "calc.disclaimer":
    "Esta calculadora es solo para fines educativos generales y no es consejo médico. Las estimaciones se basan en fórmulas poblacionales y pueden no ajustarse a tu situación individual. Consulta a un profesional de la salud o del fitness cualificado antes de tomar decisiones de salud, nutrición o entrenamiento.",
  "calc.relatedTitle": "Calculadoras relacionadas",
  "calc.relatedGuides": "Aprende los conceptos",
  "calc.trustTitle": "Gratis y de código abierto",
  "calc.trustBody":
    "Cada calculadora de Metri corre en tu navegador: sin cuenta, sin muros de pago, sin rastreo.",
  "calc.trustCta": "Ver todas las calculadoras",

  "muscle.chest": "Pecho",
  "muscle.upperBack": "Espalda alta",
  "muscle.lats": "Dorsales",
  "muscle.lowerBack": "Espalda baja",
  "muscle.traps": "Trapecios",
  "muscle.frontDelts": "Deltoides frontal",
  "muscle.sideDelts": "Deltoides lateral",
  "muscle.triceps": "Tríceps",
  "muscle.biceps": "Bíceps",
  "muscle.forearms": "Antebrazos",
  "muscle.quads": "Cuádriceps",
  "muscle.hamstrings": "Isquiotibiales",
  "muscle.glutes": "Glúteos",
  "muscle.calves": "Pantorrillas",
  "muscle.abs": "Abdominales",
  "muscle.obliques": "Oblicuos",
  "muscle.core": "Core",

  "docs.title": "Base de conocimiento",
  "docs.subtitle":
    "Guías basadas en evidencia sobre nutrición, entrenamiento y recuperación, escritas para lifters, no clickbait.",
  "docs.searchPlaceholder": "Buscar en la documentación…",
  "docs.example.title": "En lenguaje claro y con evidencia.",
  "docs.example.body":
    "Cada guía explica el porqué (fórmulas, rangos y compensaciones) con fuentes que puedes verificar.",
  "docs.example.p1": "Escrito para personas, no para libros de texto",
  "docs.example.p2": "Citado, revisado y al día",
  "docs.example.snippetTitle": "Cómo leer tu IMC",
  "docs.example.snippetBody":
    "El IMC es una herramienta de cribado, no un diagnóstico: no distingue músculo de grasa, por eso muchos atletas marcan «sobrepeso».",
  "glossary.search": "Buscar términos…",
  "glossary.empty": "Ningún término coincide.",
  "glossary.relatedLabel": "Guías",

  "about.features.eyebrow": "Funciones",
  "about.features.title": "Qué puedes hacer con Metri",
  "about.features.lead":
    "Herramientas y guías gratis para quienes entrenan en serio. Sin cuenta para empezar.",
  "about.features.calc.title": "17 calculadoras instantáneas",
  "about.features.calc.desc":
    "1RM, TDEE, macros, grasa corporal y más. Los resultados se actualizan mientras escribes, y puedes compartir o guardar cualquiera.",
  "about.features.docs.title": "Guías basadas en evidencia",
  "about.features.docs.desc":
    "Una base de conocimientos sobre nutrición, entrenamiento y recuperación, con fuentes que puedes verificar.",
  "about.features.account.title": "Tu cuenta",
  "about.features.account.desc":
    "Guarda historial de cálculos y favoritos, y sigue el nivel de tu cuenta.",
  "about.features.offline.title": "Instalable y offline",
  "about.features.offline.desc":
    "Añade Metri a tu dispositivo y usa cada calculadora sin conexión.",
  "about.features.cmd.title": "Paleta de comandos",
  "about.features.cmd.desc":
    "Salta a cualquier calculadora, guía o página con una tecla.",
  "about.features.glossaryHint":
    "¿Ves un término resaltado? Tócalo para una definición clara, como",
  "docs.noResults": "Sin resultados.",
  "docs.readingTime": "{minutes} min de lectura",
  "docs.onThisPage": "En esta página",
  "docs.callout.tip": "Consejo",
  "docs.callout.info": "Nota",
  "docs.callout.warning": "Advertencia",
  "docs.callout.app": "App móvil",
  "app.callout.title": "Dale seguimiento en la app de Metri",
  "app.callout.cta": "Descarga la app",
  "app.feature.weighins":
    "Registra tu pesaje de cada mañana y la app calcula el promedio semanal por ti, con cada lectura guardada en tu teléfono.",
  "app.feature.measurements":
    "Tus medidas con cinta quedan junto a tu tendencia de peso en la app, así lees la báscula y la cinta juntas en un solo teléfono.",
  "app.feature.checkin":
    "Elige definición, mantenimiento, recomposición o volumen, y los check-ins de la app ajustan tus calorías y macros sobre la marcha, todo en un solo teléfono.",
  "app.feature.food":
    "Registra comidas desde un catálogo bilingüe de más de 5,000 alimentos, el código de barras de un paquete, una comida descrita con palabras o una entrada rápida de calorías, todo sin conexión, y el día se suma solo en tu teléfono.",
  "app.feature.program":
    "Sigue un programa en la app: cada semana te muestra lo que toca y ahí registras peso, repeticiones y RIR, serie por serie, en un solo teléfono.",
  "app.feature.rest":
    "El temporizador de descanso de la app arranca al terminar una serie, te dice cuál sigue y corre en las notificaciones con +30 s y Omitir, así el teléfono puede quedarse bloqueado.",
  "app.feature.plates":
    "La hoja de carga de la app convierte cada peso de trabajo en lo que hay que cargar (discos en la barra, placas de máquina o mancuernas) sin salir del entrenamiento.",
  "app.feature.strength":
    "La app estima tu 1RM a partir de las series que registras en cada ejercicio y guarda la tendencia y tus PRs en tu teléfono.",
  "app.feature.volume":
    "La app convierte las series que registras en volumen semanal por músculo y muestra la fatiga y el último entrenamiento en un mapa corporal, todo en un solo teléfono.",
  "app.feature.energy":
    "La pestaña Nutrición de la app guarda tu TMB y tu TDEE, calculados con tu perfil, junto a la fase cuyas calorías parten de ellos.",
  "nearby.title": "Cerca de ti",
  "nearby.gym": "Gimnasios",
  "nearby.gym.query": "gimnasios cerca de mí",
  "nearby.nutritionist": "Nutriólogos",
  "nearby.nutritionist.query": "nutriólogo cerca de mí",
  "nearby.supplements": "Tiendas de suplementos",
  "nearby.supplements.query": "tienda de suplementos cerca de mí",
  "nearby.sporting-goods": "Tiendas de deportes",
  "nearby.sporting-goods.query": "tienda de deportes cerca de mí",
  "nearby.note":
    "Se abre Google Maps. Metri no ve ni guarda tu ubicación, y los resultados son de Google, no recomendaciones nuestras.",
  "nearby.newTab": "(abre Google Maps en una pestaña nueva)",
  "docs.sourcesTitle": "Fuentes y referencias",
  "docs.reviewedBy": "Escrito y revisado por",
  "docs.lastUpdated": "Última actualización",
  "docs.disclaimer":
    "Contenido educativo. No es consejo médico; consulta a un profesional para tu caso.",
  "docs.category.gettingStarted": "Primeros pasos",
  "docs.category.calculators": "Calculadoras",
  "docs.category.nutrition": "Nutrición",
  "docs.category.training": "Entrenamiento",
  "docs.category.recovery": "Recuperación",
  "docs.category.supplements": "Suplementos",
  "docs.category.progress": "Progreso",
  "docs.category.glossary": "Glosario",

  "home.toolsCta": "Ver las 17 calculadoras",
  "home.docsCta": "Explorar la base de conocimiento",
  "stats.calculators": "Calculadoras gratis",
  "stats.guides": "Guías basadas en evidencia",
  "stats.private": "Corre en tu navegador",
  "stats.account": "Cuentas necesarias",
  "stats.license": "Código abierto (MIT)",

  "soon.badge": "Próximamente",
  "soon.body":
    "Esta sección se está construyendo y llegará en una próxima versión.",
  "soon.backHome": "Volver al inicio",

  "footer.tagline": "Fitness de código abierto, hecho para lifters.",
  "footer.product": "Producto",
  "footer.resources": "Recursos",
  "footer.company": "Proyecto",
  "footer.calculators": "Calculadoras",
  "footer.tagline2":
    "Calculadoras y guías de fitness gratis y de código abierto: sin cuenta, sin muros de pago, hechas para lifters.",
  "footer.about": "Acerca de",
  "footer.privacy": "Privacidad",
  "footer.terms": "Términos",
  "footer.contact": "Contacto",
  "footer.rights": "Todos los derechos reservados.",
  "footer.builtWith": "Gratis y de código abierto.",
  "footer.builtBy": "Hecho por",
  "footer.siteSource": "Código del sitio",

  "contact.title": "Hablemos",
  "contact.subtitle":
    "Dudas, comentarios, un error o una colaboración: envía un mensaje y llegará directo a mi bandeja de entrada.",
  "contact.nameLabel": "Nombre",
  "contact.emailLabel": "Correo",
  "contact.messageLabel": "Mensaje",
  "contact.namePlaceholder": "Tu nombre",
  "contact.emailPlaceholder": "tu@ejemplo.com",
  "contact.messagePlaceholder": "¿En qué puedo ayudarte?",
  "contact.submit": "Enviar mensaje",
  "contact.sending": "Enviando…",
  "contact.success": "¡Gracias! Tu mensaje va en camino. Te responderé pronto.",
  "contact.sendAnother": "Enviar otro mensaje",
  "contact.developer": "Desarrollado y mantenido por",
  "contact.errorRequired": "Este campo es obligatorio.",
  "contact.errorName": "Escribe tu nombre.",
  "contact.errorNameLong": "Ese nombre es demasiado largo.",
  "contact.errorEmail": "Escribe un correo electrónico válido.",
  "contact.errorMessage": "Escribe al menos unas palabras.",
  "contact.errorMessageLong": "Ese mensaje es demasiado largo.",
  "contact.errorBot":
    "No pudimos verificar que eres humano. Inténtalo de nuevo.",
  "contact.errorGeneric": "No se pudo enviar tu mensaje. Inténtalo de nuevo.",
  "contact.recaptchaProtected":
    "Este sitio está protegido por reCAPTCHA y se aplican la",
  "contact.recaptchaPrivacy": "Política de Privacidad",
  "contact.recaptchaAnd": "y los",
  "contact.recaptchaTerms": "Términos de Servicio",
  "contact.recaptchaApply": "de Google.",

  "download.title": "Lleva Metri en tu teléfono",
  "download.subtitle":
    "Gratis, open source y offline-first. No requiere cuenta; una cuenta gratuita opcional agrega extras.",
  "download.ios": "Descargar en el App Store",
  "download.android": "Disponible en Google Play",
  "download.scan": "Escanea para descargar",
  "download.devBadge": "App móvil en desarrollo",
  "download.devTitle": "Una app nativa está en camino",
  "download.devBody":
    "Metri es gratis y de código abierto en la web: todas las calculadoras y guías, sin cuenta, para siempre. La app nativa de iOS y Android es un extra opcional que funciona por completo sin cuenta (modo local), exportar e importar incluidos; una cuenta gratuita agrega la restauración del perfil y tu historial en metri.info, y Premium agrega sync automático en la nube.",
  "download.devCtaTools": "Explorar las calculadoras",
  "download.devCtaGithub": "Sigue el avance en GitHub",

  "download.betaBadge": "Versión beta · instalación manual",
  "download.betaTitle": "Prueba la beta de Metri",
  "download.betaBody":
    "La app nativa de Android está disponible como descarga directa mientras preparamos el lanzamiento en tienda. Descarga el APK más reciente abajo; recibe actualizaciones OTA entre versiones. Úsala sin cuenta (modo local: tus datos se quedan en tu teléfono y puedes exportarlos e importarlos cuando quieras) o crea una gratuita (correo o Google / GitHub, sin tarjeta) para restaurar tu perfil y tener tu historial en metri.info. Premium agrega sync automático en la nube.",
  "download.androidDownload": "Descargar APK para Android",
  "download.iosBeta": "Beta de iOS · próximamente",
  "download.githubReleases": "Ver todos los releases y changelog",
  "download.disclaimerTitle": "Antes de instalar",
  "download.disclaimer":
    "Metri todavía no está en el App Store ni en Google Play. Esta es una beta temprana que instalas bajo tu propio riesgo. Tu navegador y tu teléfono probablemente te mostrarán advertencias al instalar una app fuera de la tienda; es normal al instalar fuera de la tienda (sideload) y no significa que sea insegura. La app está en desarrollo activo, así que las funciones pueden cambiar o fallar entre versiones.",

  "download.otaNote":
    "La descarga es la compilación {apkVersion}: la versión {version} se instala sola la primera vez que abras la app.",
  "download.releaseTitle": "Última versión",
  "download.version": "Versión {version}",
  "download.releasedOn": "Publicada el {date}",
  "download.sizeMb": "{size} MB",
  "download.checksumHint":
    "Compáralo con el archivo descargado para confirmar que el APK llegó íntegro.",
  "download.releaseNotes": "Notas de la versión",

  "download.installTitle": "Instálala en tres pasos",
  "download.step1Title": "Descarga el APK",
  "download.step1Body":
    "Toca el botón de arriba desde tu teléfono o escanea el código para abrir el mismo enlace.",
  "download.step2Title": "Permite la instalación",
  "download.step2Body":
    "Android pide una vez permiso para instalar desde tu navegador. Acepta y abre el archivo descargado.",
  "download.step3Title": "Elige cómo usarla",
  "download.step3Body":
    "Empieza en modo local sin cuenta o inicia sesión para restaurar tu perfil. Puedes cambiar después.",
  "download.verifyTitle": "Verifica el archivo",
  "download.verifyBody":
    "Cada versión publica su SHA-256. Compáralo antes de instalar si descargaste desde una computadora.",
  "download.copy": "Copiar",
  "download.noReleaseYet":
    "Todavía no hay una versión publicada; el botón lleva a la página de releases en GitHub.",
  "download.reqAndroid": "Android 8.0 o más reciente",
  "download.reqSize": "Unos {size} MB",
  "download.reqSizeUnknown": "Descarga ligera",
  "download.reqOffline": "Funciona totalmente sin conexión",
  "download.reqOta": "Actualizaciones OTA automáticas",
  "download.modesTitle": "Tres formas de usarla",
  "download.modeLocal":
    "Modo local: sin cuenta, todo se queda en tu teléfono, exporta cuando quieras.",
  "download.modeFree":
    "Cuenta gratis: recuperación de contraseña, restauración del perfil, historial y favoritos en la web.",
  "download.modePremium":
    "Premium: sync y copia de seguridad automáticos en la nube, en desarrollo y aún sin nada que solicitar.",
  "download.iosNote":
    "iOS es lo siguiente. Mientras tanto, la app web se instala en iPhone desde el menú de compartir de Safari.",
  "download.faqTitle": "Preguntas frecuentes",
  "download.faq1Q": "¿Por qué todavía no está en Google Play?",
  "download.faq1A":
    "La app está en beta abierta y cambia cada semana. Publicar el APK directamente mantiene las versiones rápidas mientras se prepara la ficha de la tienda; la misma compilación llegará ahí.",
  "download.faq2Q": "¿Es seguro instalar un APK fuera de la tienda?",
  "download.faq2A":
    "El APK lo compila un workflow público de GitHub Actions a partir del repositorio de código abierto, y cada versión publica su SHA-256 para que compruebes que el archivo que recibiste es el que se compiló.",
  "download.faq3Q": "¿Necesito una cuenta?",
  "download.faq3A":
    "No. El modo local tiene todas las funciones. La cuenta solo sirve para recuperación, restauración y el sitio web, y Premium solo agrega el sync en la nube.",
  "download.faq4Q": "¿Puedo pasar a un teléfono nuevo?",
  "download.faq4A":
    "Sí. Exporta tus datos como archivo JSON desde la pantalla Plan e impórtalos en el teléfono nuevo.",

  "contact.topicLabel": "Tema",
  "contact.topicFeedback": "Comentario o idea",
  "contact.topicBug": "Reporte de error",
  "contact.topicPartnership": "Colaboración",
  "contact.topicOther": "Otra cosa",
  "contact.successTitle": "Mensaje enviado",
  "contact.issuesLabel": "Errores y funciones",
  "contact.issuesValue": "Abre un issue en GitHub",
  "contact.responseNote":
    "Los mensajes llegan a la bandeja del mantenedor y suelen responderse en pocos días. Para errores, los issues de GitHub mantienen todo a la vista.",

  "account.tier.wip": "En desarrollo",

  "releaseEmail.subject": "Ya salió Metri {version}",
  "releaseEmail.otaSubject": "Metri {version} se instala sola",
  "releaseEmail.preview":
    "Hay una nueva versión de la app para Android lista para descargar.",
  "releaseEmail.otaPreview":
    "Nada que descargar: la actualización se instala la próxima vez que abras la app.",
  "releaseEmail.kicker": "Nueva versión · {version}",
  "releaseEmail.otaKicker": "Actualización · {version}",
  "releaseEmail.heading": "Hay una nueva versión",
  "releaseEmail.otaHeading": "Viene una actualización",
  "releaseEmail.intro":
    "Consíguela en la página de descarga e instálala sobre la app que ya tienes.",
  "releaseEmail.otaIntro":
    "Metri {version} se instala sola la próxima vez que abras la app. No hay nada que descargar.",
  "releaseEmail.download": "Descargar Metri {version}",
  "releaseEmail.whatsNew": "Novedades",
  "releaseEmail.fixed": "Correcciones",
  "releaseEmail.seeAll": "Ver los {count} cambios",
  "releaseEmail.seeChanges": "Ver qué cambió",
  "releaseEmail.otaNewPhone":
    "¿Vas a instalar Metri en otro teléfono? La app está en la página de descarga.",
  "releaseEmail.otaDownload": "Ir a la página de descarga",
  "releaseEmail.tagline":
    "Metri · fitness de código abierto, hecho para quienes entrenan.",
  "releaseEmail.unsubscribe": "Dejar de recibir avisos de versiones",

  "unsubscribe.metaTitle": "Avisos de versiones",
  "unsubscribe.title": "¿Dejar de recibir avisos de versiones?",
  "unsubscribe.body":
    "Te escribimos cuando sale una nueva versión de la app de Metri. Confirma abajo y dejaremos de hacerlo; tu cuenta y tus datos quedan exactamente igual.",
  "unsubscribe.confirm": "Cancelar suscripción",
  "unsubscribe.doneTitle": "Suscripción cancelada",
  "unsubscribe.doneBody":
    "Ya no recibirás avisos de nuevas versiones. Puedes volver a activarlos cuando quieras desde Notificaciones en tu cuenta en metri.info o desde tu perfil en la app de Metri.",
  "unsubscribe.invalidTitle": "Este enlace no funciona",
  "unsubscribe.invalidBody":
    "El enlace para cancelar la suscripción no es válido o está incompleto. Ábrelo de nuevo desde el último correo de versión.",
  "unsubscribe.home": "Volver a metri.info",

  "favorites.pin": "Añadir a favoritos",
  "favorites.unpin": "Quitar de favoritos",

  "history.search": "Busca en tu historial…",
  "history.filtersTitle": "Filtrar historial",
  "history.filterCalculator": "Calculadora",
  "history.delete": "Eliminar este cálculo",
  "history.deleteTitle": "¿Eliminar este cálculo?",
  "history.deleteBody": "Desaparece de tu historial. No se puede deshacer.",
  "history.deleted": "Cálculo eliminado",
  "history.deleteFailed": "No se pudo eliminar. Inténtalo de nuevo.",
  "history.filterDate": "Guardado",
  "history.colCalculator": "Calculadora",
  "history.colResult": "Resultado",
  "history.colSaved": "Guardado",
  "history.emptyTitle": "Ningún cálculo guardado coincide",
  "history.emptyHint":
    "Guarda un resultado desde cualquier calculadora y aparecerá aquí.",
  "account.title": "Mi cuenta",
  "account.subtitle": "Tu historial de cálculos y favoritos, en un solo lugar.",
  "account.memberSince": "Miembro desde",
  "account.verified": "Correo verificado",
  "account.activityLink": "Ver mi actividad",
  "account.activityEyebrow": "Mi actividad",
  "account.activityTitle": "Actividad",
  "account.activitySubtitle":
    "Tus cálculos guardados y favoritos, en un solo lugar.",
  "account.statsCalcs": "guardados",
  "account.statsFavs": "favoritos",
  "account.tier.title": "Tu plan",
  "account.tier.current": "Actual",
  "account.tier.free": "Cuenta gratis",
  "account.tier.freeDesc": "Calculadoras, historial y favoritos.",
  "account.tier.pro": "Premium",
  "account.tier.proDesc":
    "Sync automático en la nube de los datos de entrenamiento, cuerpo y comida de la app. Todavía en desarrollo.",
  "account.historyTitle": "Historial de cálculos",
  "account.historySubtitle": "Tus cálculos más recientes.",
  "account.favoritesTitle": "Favoritos",
  "account.favoritesSubtitle": "Calculadoras y guías que has fijado.",
  "account.favoritesEmpty":
    "Aún no hay favoritos. Fija una calculadora o guía con la estrella para encontrarla aquí.",
  "account.favoriteCalculators": "Calculadoras",
  "account.favoriteDocs": "Guías",
  "account.openCalculator": "Abrir calculadora",
  "account.loggedAt": "Registrado",
  "account.settingsTitle": "Ajustes",
  "account.settingsSubtitle": "Gestiona tu perfil, contraseña y conexiones.",
  "account.settingsLink": "Ajustes de la cuenta",
  "account.backToAccount": "Volver a la cuenta",

  "settings.title": "Ajustes de la cuenta",
  "settings.subtitle":
    "Actualiza tu perfil, protege tu cuenta y administra cómo inicias sesión.",
  "settings.eyebrow": "Mi cuenta",
  "settings.save": "Guardar cambios",
  "settings.saving": "Guardando…",
  "settings.saved": "Guardado.",
  "settings.errorGeneric": "Algo salió mal. Inténtalo de nuevo.",
  "settings.errorRange":
    "Un número está fuera de su rango habitual. Revisa tu edad, peso, estatura y grasa corporal.",
  "settings.required": "Este campo es obligatorio.",

  "settings.navProfile": "Perfil",
  "settings.navProfileDesc": "Nombre y métricas",
  "settings.navPicture": "Foto de perfil",
  "settings.navPictureDesc": "Foto o inicial",
  "settings.navSecurity": "Seguridad",
  "settings.navSecurityDesc": "Contraseña",
  "settings.navConnections": "Cuentas vinculadas",
  "settings.navConnectionsDesc": "Google y GitHub",

  "settings.profileTitle": "Perfil",
  "settings.profileDesc":
    "Cómo apareces y las métricas corporales que usan las herramientas.",
  "settings.name": "Nombre",
  "settings.displayName": "Nombre visible",
  "settings.displayNamePlaceholder": "Se muestra en Metri",
  "settings.bio": "Biografía",
  "settings.bioPlaceholder": "Una línea breve sobre ti",
  "settings.units": "Unidades",
  "settings.unitsKg": "Métrico (kg / cm)",
  "settings.unitsLb": "Imperial (lb / in)",
  "settings.sex": "Sexo",
  "settings.sexUnset": "Prefiero no decirlo",
  "settings.sexMale": "Hombre",
  "settings.sexFemale": "Mujer",
  "settings.activityLevel": "Nivel de actividad",
  "settings.activityUnset": "Sin definir",
  "settings.activitySedentary": "Sedentario",
  "settings.activityLight": "Actividad ligera",
  "settings.activityModerate": "Actividad moderada",
  "settings.activityActive": "Activo",
  "settings.bodyWeight": "Peso corporal (kg)",
  "settings.bodyHeight": "Estatura (cm)",
  "settings.profileSaved": "Perfil actualizado.",

  "settings.navNotifications": "Notificaciones",
  "settings.navNotificationsDesc": "Avisos de versiones",
  "settings.bodyTitle": "Métricas corporales",
  "settings.bodyDesc":
    "Prellenan las calculadoras y se restauran en la app tras reinstalar. Los check-ins de la app también las actualizan.",
  "settings.age": "Edad",
  "settings.bodyFat": "Grasa corporal (%)",
  "settings.activityVeryActive": "Muy activo",
  "settings.bmrFormula": "Fórmula de TMB",
  "settings.formulaUnset": "Predeterminada de la app (Mifflin-St Jeor)",
  "settings.energySnapshot": "Último cálculo en la app:",
  "settings.prefsTitle": "Preferencias de la app",
  "settings.prefsDesc":
    "Se sincronizan con la app móvil la próxima vez que inicie sesión.",
  "settings.clockFormat": "Formato de hora",
  "settings.clock24": "24 horas",
  "settings.clock12": "12 horas",
  "settings.appLanguage": "Idioma de la app",

  "notifications.title": "Notificaciones",
  "notifications.desc": "Lo que Metri puede enviar a esta cuenta.",
  "notifications.releaseTitle": "Correos de nueva versión",
  "notifications.releaseDesc":
    "Un correo cuando sale una nueva compilación de la app de Android, con los cambios y el enlace de descarga. Nada más, sin marketing.",
  "notifications.pushNote":
    "Los recordatorios de entrenamiento, el temporizador de descanso y los tips son notificaciones en tu teléfono. Se configuran en la app, en Notificaciones, y nunca salen del dispositivo.",
  "notifications.savedAutomatically": "Los cambios se guardan al activarlos.",
  "notifications.releaseOnToast": "Avisos de versiones activados",
  "notifications.releaseOffToast": "Avisos de versiones desactivados",

  "activity.sync.title": "Desde la app",
  "activity.sync.subtitle":
    "Una vista de solo lectura de lo que la app de Metri ha sincronizado con tu cuenta.",
  "activity.sync.upsellTitle": "El sync Premium muestra tu entrenamiento aquí",
  "activity.sync.upsellBody":
    "Con Premium, la app respalda tus pesajes, sesiones, diario de comida y fase de nutrición en tu cuenta y esta página los muestra. Premium está en desarrollo, así que aún no hay nada que solicitar; su primera fase de prueba se anunciará cuando abra.",
  "activity.sync.empty":
    "Todavía no hay nada sincronizado. Lo que la app sincronice con esta cuenta aparece aquí.",
  "activity.sync.weight": "Peso corporal",
  "activity.sync.noWeighIns": "Aún no hay pesajes sincronizados.",
  "activity.sync.weekOverWeek": "prom. 7 días vs anterior",
  "activity.sync.weighInsCount": "pesajes",
  "activity.sync.sessions": "Sesiones recientes",
  "activity.sync.noSessions": "Aún no hay sesiones completadas sincronizadas.",
  "activity.sync.session": "Sesión",
  "activity.sync.week": "semana {n}",
  "activity.sync.nutrition": "Últimos 7 días registrados",
  "activity.sync.noFood":
    "Aún no hay entradas del diario de comida sincronizadas.",
  "activity.sync.target": "Objetivo",
  "activity.sync.phase": "Fase de nutrición",
  "activity.sync.phaseRecomp": "Recomposición",
  "activity.sync.noPhase": "No hay una fase de nutrición activa.",
  "activity.sync.since": "Desde",
  "activity.sync.phaseNote":
    "Las fases, check-ins y ajustes de calorías se administran en la app; esta página solo los refleja.",

  "settings.securityTitle": "Contraseña",
  "settings.securityDesc":
    "Se usa para iniciar sesión con tu correo. Mantenla en privado.",
  "settings.changePassword": "Cambiar contraseña",
  "settings.setPassword": "Crear una contraseña",
  "settings.setPasswordDesc":
    "Te registraste con una cuenta social. Crea una contraseña para iniciar sesión también con tu correo.",
  "settings.currentPassword": "Contraseña actual",
  "settings.newPassword": "Nueva contraseña",
  "settings.confirmPassword": "Confirmar nueva contraseña",
  "settings.passwordSaved": "Contraseña actualizada.",
  "settings.passwordSet":
    "Contraseña creada. Ya puedes iniciar sesión con tu correo.",
  "settings.errorPasswordShort":
    "La contraseña debe tener al menos 8 caracteres.",
  "settings.errorPasswordMatch": "Las contraseñas no coinciden.",
  "settings.errorCurrentPassword": "Tu contraseña actual es incorrecta.",
  "settings.setPasswordEmailFallback":
    "Te enviamos un enlace por correo para crear tu contraseña. Revisa tu bandeja.",

  "settings.connectionsTitle": "Cuentas vinculadas",
  "settings.connectionsDesc":
    "Conecta Google o GitHub para iniciar sesión más rápido. La opción de correo y contraseña aparece cuando la configuras.",
  "settings.providerCredential": "Correo y contraseña",
  "settings.providerGoogle": "Google",
  "settings.providerGithub": "GitHub",
  "settings.connected": "Conectado",
  "settings.notConnected": "No conectado",
  "settings.connect": "Conectar",
  "settings.disconnect": "Desconectar",
  "settings.connectionsNoPasswordNotice":
    "Aún no tienes contraseña. Crea una en Contraseña para poder iniciar sesión si desconectas un proveedor.",
  "settings.lastMethodNotice":
    "Es tu única forma de iniciar sesión: agrega otro método antes de desconectarlo.",
  "settings.disconnected": "Desconectado.",
  "settings.disconnectedPictureCleared":
    "Desconectado. Tu foto de perfil vuelve a ser tu inicial.",
  "settings.connectError":
    "No se pudo conectar esa cuenta. Inténtalo de nuevo.",

  "settings.pictureTitle": "Foto de perfil",
  "settings.pictureDesc":
    "Muestra la foto de una cuenta de Google o GitHub que vinculaste, o solo tu inicial.",
  "settings.pictureGoogle": "Foto de Google",
  "settings.pictureGithub": "Foto de GitHub",
  "settings.pictureNone": "Sin foto",
  "settings.pictureFromLinked": "De tu cuenta vinculada",
  "settings.pictureNoneDesc": "Muestra tu inicial",
  "settings.pictureLinkHint":
    "Aquí solo aparecen las cuentas que vinculaste; vincula una en Cuentas vinculadas.",
  "settings.pictureCurrentOther":
    "Tu foto actual no viene de una cuenta vinculada. Elige una para reemplazarla.",
  "settings.pictureSaved": "Foto de perfil actualizada.",
  "settings.pictureUnavailable":
    "Esa cuenta ya no está vinculada. Elige otra foto.",
  "settings.pictureDescUploads":
    "Sube una foto tuya, usa la de una cuenta de Google o GitHub que vinculaste o solo tu inicial.",
  "settings.pictureUploadOption": "Tu foto",
  "settings.pictureUploadOptionDesc": "La que subiste",
  "settings.pictureUploadOptionEmpty": "Súbela abajo",
  "settings.pictureUploadTitle": "Sube una foto",
  "settings.pictureReplaceTitle": "Cambia tu foto",
  "settings.pictureUploadHint":
    "PNG, JPG o WebP. Se reduce a 512 px en tu dispositivo antes de enviarse.",
  "settings.pictureUpload": "Subir",
  "settings.pictureReplace": "Cambiar",
  "settings.pictureRemove": "Quitar",
  "settings.pictureUploading": "Subiendo tu foto",
  "settings.pictureUploaded": "Foto subida. Ya es tu foto de perfil.",
  "settings.pictureRemoved": "Foto eliminada.",
  "settings.pictureRemovedInitial":
    "Foto eliminada. Tu foto de perfil vuelve a ser tu inicial.",
  "settings.pictureUploadMissing":
    "Tu foto subida ya no está. Vuelve a subirla.",
  "settings.pictureTooBig":
    "Esta foto sigue pesando más de {max} después de reducirla. Prueba con una más ligera.",
  "settings.pictureUploadsOff":
    "La subida de fotos está desactivada por ahora.",
  "settings.pictureUploadWip": "En desarrollo",
  "settings.pictureUploadWipDesc":
    "Subir una foto propia aún no está disponible.",
  "settings.pictureUploadRateLimited":
    "Ya subiste muchas fotos. Inténtalo de nuevo en {minutes} min.",
  "settings.pictureUploadSignedOut":
    "Tu sesión terminó. Vuelve a iniciar sesión para subir una foto.",

  "cookies.title": "Cookies",
  "cookies.message":
    "Usamos cookies para entender el uso y mejorar tu experiencia.",
  "cookies.learnMore": "Política de privacidad",
  "cookies.accept": "Aceptar",
  "cookies.decline": "Rechazar",

  "toast.dismiss": "Descartar",
  "toast.genericError": "Algo salió mal. Inténtalo de nuevo.",
  "toast.calcSaved": "Guardado en tu historial",
  "toast.calcSaveError": "No se pudo guardar tu cálculo. Inténtalo de nuevo.",
  "toast.favError":
    "No se pudieron actualizar tus favoritos. Inténtalo de nuevo.",
  "toast.profileSaved": "Perfil actualizado",
  "toast.profileError": "No se pudo actualizar tu perfil. Inténtalo de nuevo.",
  "toast.passwordChanged": "Contraseña cambiada",
  "toast.passwordSet": "Contraseña establecida",
  "toast.passwordError":
    "No se pudo actualizar tu contraseña. Inténtalo de nuevo.",
  "toast.disconnected": "Cuenta desconectada",
  "toast.connectError":
    "No se pudo actualizar esa conexión. Inténtalo de nuevo.",
  "toast.pictureSaved": "Foto de perfil actualizada",
  "toast.pictureError":
    "No se pudo actualizar tu foto de perfil. Inténtalo de nuevo.",
  "toast.pictureUploaded": "Foto subida",
  "toast.pictureUploadError": "No se pudo subir tu foto",
  "toast.pictureRemoved": "Foto eliminada",
  "toast.pictureRemoveError": "No se pudo quitar tu foto. Inténtalo de nuevo.",

  "body.eyebrow": "Desde la app",
  "body.title": "Mapa corporal y de entrenamiento",
  "body.subtitle":
    "Tus pesajes como promedios semanales, la cinta y dónde está cayendo el trabajo, leídos de lo que sincronizó la app.",
  "body.link": "Mapa corporal y de entrenamiento",
  "body.linkHint": "Tendencia de peso, zonas de cinta y mapa muscular",
  "body.back": "Volver a actividad",
  "body.weekAverage": "Promedio semanal",
  "body.vsLastWeek": "Vs semana pasada",
  "body.bodyFat": "Grasa corporal",
  "body.keySite": "Sitio clave",
  "body.sessions": "Sesiones",
  "body.sets": "Series efectivas",
  "body.sectionWeight": "Peso",
  "body.sectionWeightHint":
    "Puntos diarios y la línea del promedio semanal. Un día es agua y comida; la semana es la señal.",
  "body.sectionTape": "Cinta",
  "body.sectionTapeHint":
    "Última lectura por zona y cuánto cambió desde la anterior.",
  "body.sectionMap": "Mapa muscular",
  "body.sectionMapHint":
    "Dónde cayeron las series registradas, por músculo. Elige una región para ver los ejercicios detrás.",
  "body.window.7": "Esta semana",
  "body.window.30": "Mes",
  "body.window.90": "3 meses",
  "body.view.balance": "Balance",
  "body.view.fatigue": "Fatiga",
  "body.view.strength": "Fuerza",
  "body.side.front": "Frente",
  "body.side.back": "Espalda",
  "body.pickWindow": "Periodo",
  "body.pickView": "Qué muestra el mapa",
  "body.pickSide": "Lado del cuerpo",
  "body.legend.untrained": "Sin entrenar",
  "body.legend.low": "Bajo la meta",
  "body.legend.optimal": "En la meta",
  "body.legend.high": "Sobre la meta",
  "body.legend.fresh": "Recuperado",
  "body.legend.fatigued": "Fatigado",
  "body.legend.recent": "Entrenado hace poco",
  "body.legend.detrained": "Perdiendo terreno",
  "body.chartSummary":
    "Peso promedio semanal, del {from} al {to}. Última lectura {latest} {unit}, {n} lecturas.",
  "body.balanceHint":
    "Series duras por semana y músculo, frente a una meta de {min}–{max}.",
  "body.fatigueHint":
    "Es una estimación, no una medición: tus series recientes ponderadas por cuánto te acercaste al fallo, y que baja mientras te recuperas.",
  "body.strengthHint":
    "Hace cuánto entrenaste cada músculo y su mejor 1RM estimado.",
  "body.setsPerWeek": "{n} series/semana",
  "body.daysAgo": "hace {n} d",
  "body.today": "hoy",
  "body.never": "Sin entrenar aún",
  "body.e1rm": "mejor e1RM",
  "body.muscleDetail": "Detalle del músculo",
  "body.topExercises": "Ejercicios detrás",
  "body.noTape":
    "Aún no hay lecturas de cinta sincronizadas. Los check-ins con cinta que sincronice la app llenan esto.",
  "body.noWeight": "No hay pesajes en este periodo.",
  "body.noSets": "No hay sesiones completadas en este periodo.",
  "body.needMore": "Faltan {n} pesajes esta semana para un promedio sólido.",
  "body.empty":
    "Nada sincronizado todavía. Los pesajes, check-ins y sesiones que sincronice la app aparecen aquí.",
  "body.share": "Compartir mi mapa",
  "body.shareTitle": "Comparte tu mapa corporal",
  "body.shareDesc":
    "La tarjeta lleva tu promedio semanal, su cambio, tu zona clave y el balance muscular. Sin nombre ni cuenta.",
  "body.export": "Exportar",
  "body.exportCsv": "CSV",
  "body.exportXlsx": "Excel",
  "body.exportPdf": "PDF",
  "body.exportHint":
    "CSV y Excel incluyen cada pesaje, cada lectura de cinta y las series semanales por músculo. PDF imprime esta página.",
  "body.readings": "{n} lecturas",
  "body.previous": "ant. {value}",
  "body.printedOn": "Impreso el {date}",
  "body.cardWindow": "últimos {n} días",
  "site.chest": "Pecho",
  "site.waist": "Cintura",
  "site.hips": "Cadera",
  "site.arm_left": "Brazo izquierdo",
  "site.arm_right": "Brazo derecho",
  "site.leg_left": "Muslo izquierdo",
  "site.leg_right": "Muslo derecho",
  "site.neck": "Cuello",
  "site.shoulders": "Hombros",
  "site.arm_flexed": "Brazo flexionado",
  "site.forearm": "Antebrazo",
  "site.calf": "Pantorrilla",
  "muscle.upper_chest": "Pecho superior",
  "muscle.mid_back": "Espalda media",
  "muscle.lower_back": "Espalda baja",
  "muscle.front_delts": "Deltoides anterior",
  "muscle.side_delts": "Deltoides lateral",
  "muscle.rear_delts": "Deltoides posterior",
  "muscle.adductors": "Aductores",

  "download.webviewTitle": "Abre esta página en tu navegador",
  "download.webviewBody":
    "Estás dentro de tu app de correo y no puede descargar archivos. Abre Chrome para obtener el APK, o copia el enlace y pégalo en cualquier navegador.",
  "download.webviewOpen": "Abrir en Chrome",
  "download.webviewCopy": "Copiar enlace",
  "notifications.monthlyTitle": "Reporte mensual",
  "notifications.monthlyDesc":
    "Un resumen de tu mes por correo, con un PDF completo cuando tienes datos de entrenamiento, o consejos y recomendaciones cuando no.",
  "notifications.monthlyOnToast": "Correos mensuales activados",
  "notifications.monthlyOffToast": "Correos mensuales desactivados",
  "monthlyPrompt.title": "¿Quieres recibir tu mes por correo?",
  "monthlyPrompt.body":
    "Un resumen mensual con un reporte completo en PDF cuando tienes datos de entrenamiento, o consejos y recomendaciones cuando no. Puede incluir datos corporales, así que queda apagado hasta que digas que sí.",
  "monthlyPrompt.accept": "Activarlo",
  "monthlyPrompt.decline": "Ahora no",
  "unsubscribe.monthlyTitle": "¿Dejar de recibir los correos mensuales?",
  "unsubscribe.monthlyBody":
    "Te enviamos un resumen de tu mes, o consejos cuando no hay nada que reportar. Confirma abajo y dejaremos de hacerlo; tu cuenta y tus datos quedan exactamente igual.",
  "unsubscribe.monthlyDoneBody":
    "Ya no recibirás correos mensuales. Puedes volver a activarlos cuando quieras desde Notificaciones en tu cuenta de metri.info.",
  "monthlyReport.subject": "Tu reporte de Metri de {month}",
  "monthlyReport.kicker": "Reporte mensual",
  "monthlyReport.footer":
    "Recibes esto porque activaste los correos mensuales en tu cuenta de Metri.",
  "monthlyReport.unsubscribe": "Cancelar los correos mensuales",
  "monthlyReport.cta": "Abrir tu mapa corporal",
  "monthlyReport.pdfNote": "Tu reporte completo va adjunto en PDF.",
  "monthlyReport.attention": "Vale la pena revisar",
  "monthlyReport.nextStep": "Siguiente paso",
  "monthlyReport.readGuide": "Leer la guía",
  "monthlyReport.stat.sessions": "Sesiones",
  "monthlyReport.stat.sets": "Series efectivas",
  "monthlyReport.stat.weightChange": "Cambio de peso",
  "monthlyReport.stat.protein": "Proteína prom.",
  "monthlyReport.verdict.first":
    "Tu primer mes registrado. A partir de ahora, cada reporte se compara con este.",
  "monthlyReport.verdict.strong":
    "Un mes fuerte: entrenaste al menos lo mismo que el mes pasado y tus levantamientos subieron.",
  "monthlyReport.verdict.steady":
    "Un mes estable: tu entrenamiento se mantuvo cerca del mes pasado.",
  "monthlyReport.verdict.down":
    "Un mes más ligero: entrenaste bastante menos que el mes pasado.",
  "monthlyReport.verdict.tracking":
    "Seguiste registrando este mes, aunque sin sesiones.",
  "monthlyReport.anomaly.weight_down.title": "El peso está bajando rápido",
  "monthlyReport.anomaly.weight_down.body":
    "Tu promedio semanal bajó cerca de {rate}% del peso corporal por semana, más rápido de lo que tu fase suele pedir. Si no era el plan, revisa tus calorías y tu recuperación.",
  "monthlyReport.anomaly.weight_up.title": "El peso está subiendo rápido",
  "monthlyReport.anomaly.weight_up.body":
    "Tu promedio semanal subió cerca de {rate}% del peso corporal por semana, más rápido de lo que tu fase suele pedir. Si no era el plan, revisa tu meta de calorías.",
  "monthlyReport.anomaly.gap.title": "Un descanso largo entre sesiones",
  "monthlyReport.anomaly.gap.body":
    "Pasaron {days} días sin una sesión en algún momento del mes.",
  "monthlyReport.anomaly.strength.title": "{exercise} bajó",
  "monthlyReport.anomaly.strength.body":
    "Tu 1RM estimado bajó {pct}% respecto al mes pasado. El sueño, la comida y la fatiga acumulada son los primeros lugares donde mirar.",
  "monthlyReport.anomaly.volume.title":
    "El volumen de entrenamiento se disparó",
  "monthlyReport.anomaly.volume.body":
    "Hiciste {pct}% más series por semana de lo habitual. Un salto repentino cuesta más recuperarlo, así que vigila tus articulaciones y tu energía.",
  "monthlyReport.anomaly.muscle.title": "{muscle} recibió menos trabajo",
  "monthlyReport.anomaly.muscle.body":
    "Cerca de {now} series por semana, frente a tus {usual} habituales.",
  "monthlyReport.step.adjust_phase":
    "Compara el ritmo de este mes con tu plan y ajusta tus calorías si hace falta.",
  "monthlyReport.step.plan_days":
    "Elige desde ahora tus días de entrenamiento del próximo mes, y haz las sesiones más cortas si eso ayuda a que sucedan.",
  "monthlyReport.step.recover":
    "Mantén los pesos una o dos semanas y prioriza el sueño antes de volver a exigirte.",
  "monthlyReport.step.hold_volume":
    "Mantén tu volumen actual el próximo mes en lugar de aumentarlo, y deja que la recuperación te alcance.",
  "monthlyReport.step.restore_muscle":
    "Vuelve a incluir algunas series para ese músculo en tu semana.",
  "monthlyReport.step.log_food":
    "Registra tu comida más días el próximo mes para que los promedios signifiquen algo.",
  "monthlyReport.step.weigh_in":
    "Pésate al menos tres veces por semana para que tu tendencia sea confiable.",
  "monthlyReport.step.keep_progressing":
    "Sigue sumando repeticiones o carga en tus levantamientos principales.",
  "monthlyReport.pdf.weight": "Peso corporal",
  "monthlyReport.pdf.vsLast": "{delta} vs. mes pasado",
  "monthlyReport.pdf.target": "Meta {value}",
  "monthlyReport.pdf.training": "Entrenamiento",
  "monthlyReport.pdf.perWeekLong": "Por semana",
  "monthlyReport.pdf.sessionsUnit": "sesiones",
  "monthlyReport.pdf.timeTrained": "Tiempo entrenado",
  "monthlyReport.pdf.hoursUnit": "horas",
  "monthlyReport.pdf.skipped": "Omitidos",
  "monthlyReport.pdf.daysUnit": "días",
  "monthlyReport.pdf.longestBreak": "Mayor descanso",
  "monthlyReport.pdf.strength": "Fuerza",
  "monthlyReport.pdf.noLifts":
    "Todavía no hay levantamientos para comparar con el mes pasado.",
  "monthlyReport.pdf.exercise": "Ejercicio",
  "monthlyReport.pdf.before": "Mes pasado",
  "monthlyReport.pdf.now": "Este mes",
  "monthlyReport.pdf.change": "Cambio",
  "monthlyReport.pdf.stalled": "Sin cambios: {names}.",
  "monthlyReport.pdf.e1rmNote": "1RM estimado, mejor serie del mes.",
  "monthlyReport.pdf.muscles": "Series semanales por músculo",
  "monthlyReport.pdf.muscle": "Músculo",
  "monthlyReport.pdf.perWeek": "Series",
  "monthlyReport.pdf.usual": "Habitual",
  "monthlyReport.pdf.muscleLegend":
    "El rango productivo es de {min} a {max} series efectivas por semana. Habitual es tu promedio de los últimos tres meses.",
  "monthlyReport.pdf.body": "Cuerpo",
  "monthlyReport.pdf.weightRange":
    "Tu promedio semanal pasó de {start} a {end}.",
  "monthlyReport.pdf.weightRate":
    "Equivale a {rate}% del peso corporal por semana.",
  "monthlyReport.pdf.weighIns": "Pesajes este mes: {count}.",
  "monthlyReport.pdf.excluded":
    "Excluidos por parecer errores de captura: {count}.",
  "monthlyReport.pdf.nutrition": "Nutrición",
  "monthlyReport.pdf.daysLogged": "Registrado en {count} de {total} días.",
  "monthlyReport.pdf.averages":
    "Promedios: {kcal} kcal y {protein} g de proteína al día.",
  "monthlyReport.pdf.kcalTarget": "Objetivo de calorías: {kcal} kcal.",
  "monthlyReport.pdf.unreliable":
    "Registrado en menos de la mitad de los días, así que se omiten los promedios.",
  "monthlyReport.pdf.disclaimer":
    "metri.info · Información general, no es consejo médico.",
  "monthlyTips.subject": "Tu mes en Metri: 3 cosas para probar",
  "monthlyTips.preview":
    "Tres ideas para probar este mes, tomadas de nuestras guías.",
  "monthlyTips.kicker": "Tu mes en Metri",
  "monthlyTips.heading": "Tres cosas que vale la pena probar este mes",
  "monthlyTips.headingQuiet": "Un mes tranquilo, y cómo retomar",
  "monthlyTips.intro":
    "Todavía no hay datos de entrenamiento en tu cuenta, así que esta vez no hay reporte. Esto te puede ayudar mientras tanto.",
  "monthlyTips.introQuiet":
    "No hubo suficientes registros en {month} para un reporte completo. Esto te puede ayudar a retomar.",
  "monthlyTips.savedOne": "Guardaste 1 cálculo en {month}.",
  "monthlyTips.savedMany": "Guardaste {count} cálculos en {month}.",
  "monthlyTips.mostUsed": "El más usado: {name}.",
  "monthlyTips.tipsLabel": "Consejos del mes",
  "monthlyTips.recommendedLabel": "Recomendado para ti",
  "monthlyTips.takeQuiz": "Descubre en qué vas bien y qué leer después.",
  "monthlyTips.studyArea":
    "Tu test de conocimientos indica que {area} es el área por trabajar ahora.",
  "monthlyTips.tryCalculator": "Siguiente herramienta por probar: {name}.",
  "monthlyTips.openCalculator": "Abrirla",
  "monthlyTips.newsLabel": "Novedades en Metri",
  "monthlyTips.news":
    "La app para Android va en la versión {version}: gratuita y offline-first, con tus programas, series, comida y check-ins corporales. La sincronización Premium, que convierte lo que registras ahí en un reporte mensual completo, está en desarrollo.",
  "monthlyTips.newsQuiet":
    "Metri {version} es la versión más reciente de la app. Actualízala si aún no lo haces.",
  "monthlyTips.ctaApp": "Obtener la app para Android",
  "monthlyTips.overload.title": "Suma una repetición antes de subir peso",
  "monthlyTips.overload.body":
    "Supera tu sesión anterior por una repetición en tus levantamientos principales, y sube el peso al llegar al tope de tu rango.",
  "monthlyTips.volume.title":
    "Apunta a 10 a 20 series efectivas por músculo a la semana",
  "monthlyTips.volume.body":
    "Es el rango productivo para la mayoría. Empieza cerca del mínimo y agrega series solo si te recuperas bien.",
  "monthlyTips.intensity.title": "Haz que tus series cuenten",
  "monthlyTips.intensity.body":
    "Dejar de 3 a 5 repeticiones en reserva es trabajo casi desperdiciado. Anota cuántas te quedaban y baja ese número.",
  "monthlyTips.measuring.title": "No midas tu progreso solo con la báscula",
  "monthlyTips.measuring.body":
    "Registra peso, medidas y fotos, cada semana y en ayunas. Juntos muestran lo que un solo número no puede.",
  "monthlyTips.protein.title": "Define primero tu proteína",
  "monthlyTips.protein.body":
    "Preserva músculo en déficit y lo construye en superávit. Después acomoda carbohidratos y grasas.",
  "monthlyTips.tdee.title": "Encuentra tus calorías de mantenimiento",
  "monthlyTips.tdee.body":
    "Todo déficit o superávit empieza ahí. Saca un estimado y ajústalo según lo que de verdad hace tu peso semanal.",
  "monthlyTips.sleep.title": "Trata el sueño como parte del entrenamiento",
  "monthlyTips.sleep.body":
    "Apunta a dormir de 7 a 9 horas. Es la herramienta de recuperación con más impacto que tienes.",
  "monthlyTips.technique.title": "Controla la bajada",
  "monthlyTips.technique.body":
    "Baja el peso en unos 3 segundos y usa todo el rango. Nunca cambies rango por más peso.",
  "monthlyTips.diet.title": "Mantén simple tu dieta",
  "monthlyTips.diet.body":
    "Dos palancas importan más: calorías totales y proteína total. Ajústalas antes de preocuparte por lo demás.",
  "nav.roadmap": "Mi ruta",
  "quiz.heroCta": "Hacer el test de conocimientos",
  "roadmap.heroCta": "Arma tu ruta gratis",
  "roadmap.title": "Tu ruta fitness",
  "roadmap.eyebrow": "Gratis · {n} preguntas · {min} minutos",
  "roadmap.seoDescription":
    "¿Definición, volumen o recomposición? Responde {n} preguntas y obtén un plan paso a paso: tu fase, a qué ritmo ir, qué hacer esta semana y qué sigue después.",
  "intro.about": "unos",
  "intro.how": "Cómo funciona",
  "intro.get": "Qué obtienes",
  "intro.kept": "Dónde queda tu resultado",
  "intro.answer": "Responde {n} preguntas",
  "intro.fact.questions": "preguntas",
  "intro.fact.minutes": "minutos",
  "roadmap.intro.kicker": "Plan paso a paso gratuito",
  "roadmap.fact.stages": "etapas",
  "roadmap.fact.plan": "Fase, ritmo y bloque",
  "roadmap.intro.start": "Empezar las preguntas",
  "roadmap.intro.step1":
    "Tu objetivo, grasa corporal, experiencia y hábitos. Con tu sesión iniciada, lo que tu cuenta ya sabe, como tu peso, ya viene lleno.",
  "roadmap.intro.step2.title": "Recibe tu fase",
  "roadmap.intro.step2":
    "Tu grasa corporal marca la dirección y tu experiencia el ritmo. Tras una dieta larga, primero toca un bloque de mantenimiento.",
  "roadmap.intro.step3.title": "Síguela paso a paso",
  "roadmap.intro.step3":
    "Los pasos enlazan las guías y calculadoras que hacen el trabajo. Tú marcas cada uno al terminarlo, y puedes repetir el test cuando quieras.",
  "roadmap.intro.getTitle": "Un plan hecho con tus respuestas",
  "roadmap.intro.phases": "Tu fase: una de {n}",
  "roadmap.intro.block": "Bloque de {weeks} semanas",
  "roadmap.intro.pace":
    "A qué ritmo perder o ganar, en kg o % de tu peso por semana. La recomposición y el mantenimiento conservan tu peso.",
  "roadmap.intro.steps": "Tus pasos, en orden",
  "roadmap.intro.more": "Y otros si tus respuestas los piden",
  "roadmap.intro.keptGuest":
    "Sin cuenta, tu resultado se queda solo en este navegador hasta que inicies sesión y lo guardes.",
  "roadmap.intro.keptAccount":
    "Con tu sesión iniciada, espera en la página hasta que lo guardes; entonces queda en tu cuenta, en cualquier dispositivo.",
  "roadmap.intro.quizLink":
    "¿No sabes cuánto sabes? Haz el test de conocimientos",
  "roadmap.q.progress": "Pregunta {n} de {total}",
  "roadmap.q.required": "Elige una opción para continuar.",
  "roadmap.q.back": "Atrás",
  "roadmap.q.next": "Siguiente",
  "roadmap.q.finish": "Ver mi plan",
  "roadmap.q.prefilled":
    "Lo llenamos desde tu cuenta. Cámbialo si ya no está al día.",
  "roadmap.q.goal": "¿Qué quieres más ahora mismo?",
  "roadmap.q.goal.lose_fat": "Perder grasa",
  "roadmap.q.goal.lose_fat.desc": "Definir y conservar el músculo",
  "roadmap.q.goal.build_muscle": "Ganar músculo",
  "roadmap.q.goal.build_muscle.desc": "Crecer y ser más fuerte",
  "roadmap.q.goal.both": "Ambas",
  "roadmap.q.goal.both.desc": "Perder grasa y ganar músculo",
  "roadmap.q.goal.maintain": "Mantener y rendir",
  "roadmap.q.goal.maintain.desc": "Conservar mi peso y entrenar mejor",
  "roadmap.q.goal.unsure": "No lo sé",
  "roadmap.q.goal.unsure.desc": "Dime por dónde empezar",
  "roadmap.q.sex": "¿Qué rangos de grasa corporal te aplican?",
  "roadmap.q.sex.hint":
    "Los rangos sanos cambian: las mujeres tienen más grasa esencial.",
  "roadmap.q.sex.male": "Hombre",
  "roadmap.q.sex.female": "Mujer",
  "roadmap.q.bodyFat": "¿Cuál es tu grasa corporal?",
  "roadmap.q.bodyFat.hint":
    "La grasa corporal decide la fase, no tu tipo de cuerpo.",
  "roadmap.q.bodyFat.somatotypes": "¿Por qué no ecto, meso o endo?",
  "roadmap.q.bodyFat.known": "Conozco mi número",
  "roadmap.q.bodyFat.estimate": "Estímalo por mí",
  "roadmap.q.bodyFat.label": "Grasa corporal",
  "roadmap.q.bodyFat.range": "Escribe un valor entre {min} y {max} %.",
  "roadmap.q.bodyFat.measure": "Mídela con la calculadora de grasa corporal",
  "roadmap.q.band.lean": "Definido",
  "roadmap.q.band.lean.desc":
    "Se marcan los abdominales y las venas de los brazos",
  "roadmap.q.band.athletic": "Atlético",
  "roadmap.q.band.athletic.desc": "Un contorno de abdominales, cintura plana",
  "roadmap.q.band.average": "Promedio",
  "roadmap.q.band.average.desc": "Sin abdominales marcados, cintura suave",
  "roadmap.q.band.above": "Arriba del promedio",
  "roadmap.q.band.above.desc": "La grasa se acumula en cintura y cadera",
  "roadmap.q.band.high": "Alto",
  "roadmap.q.band.high.desc": "Abdomen o cadera notables",
  "roadmap.q.weight": "¿Cuánto pesas?",
  "roadmap.q.weight.hint":
    "Opcional. Con tu peso, el plan habla en kilos y calorías en vez de porcentajes.",
  "roadmap.q.weight.label": "Peso corporal",
  "roadmap.q.weight.range":
    "Escribe un valor entre {min} y {max} {unit}, o déjalo vacío.",
  "roadmap.q.experience": "¿Cuánto tiempo llevas entrenando con constancia?",
  "roadmap.q.experience.none": "Nunca he entrenado",
  "roadmap.q.experience.beginner": "Menos de un año",
  "roadmap.q.experience.intermediate": "De uno a tres años",
  "roadmap.q.experience.advanced": "Más de tres años",
  "roadmap.q.trainingNow": "¿Cómo estás entrenando ahora?",
  "roadmap.q.trainingNow.none": "No estoy entrenando",
  "roadmap.q.trainingNow.irregular": "A ratos",
  "roadmap.q.trainingNow.consistent": "Tres días o más por semana",
  "roadmap.q.tracking": "¿Registras lo que comes?",
  "roadmap.q.tracking.never": "Nunca",
  "roadmap.q.tracking.sometimes": "A veces",
  "roadmap.q.tracking.now": "Sí, ahora mismo",
  "roadmap.q.sleep": "¿Cuánto duermes la mayoría de las noches?",
  "roadmap.q.sleep.under6": "Menos de seis horas",
  "roadmap.q.sleep.six_seven": "De seis a siete horas",
  "roadmap.q.sleep.seven_plus": "Siete horas o más",
  "roadmap.q.dietHistory": "¿Has estado a dieta últimamente?",
  "roadmap.q.dietHistory.none": "No",
  "roadmap.q.dietHistory.short": "Sí, menos de tres meses",
  "roadmap.q.dietHistory.long": "Sí, tres meses o más sin descanso",
  "roadmap.q.caution": "¿Te aplica algo de esto?",
  "roadmap.q.caution.hint":
    "Una condición médica como diabetes o enfermedad del corazón, embarazo o lactancia, tener menos de 18 años, o antecedentes de trastornos de la conducta alimentaria.",
  "roadmap.q.caution.yes": "Sí",
  "roadmap.q.caution.no": "No",
  "roadmap.phase.cut": "Definición",
  "roadmap.phase.bulk": "Volumen limpio",
  "roadmap.phase.recomp": "Recomposición",
  "roadmap.phase.maintain": "Mantenimiento",
  "roadmap.phase.cut.line":
    "Pierde grasa a un ritmo constante mientras sigues entrenando fuerte.",
  "roadmap.phase.bulk.line": "Come un superávit pequeño y sube tus marcas.",
  "roadmap.phase.recomp.line":
    "Come en mantenimiento y entrena fuerte: menos grasa, más músculo, el mismo peso.",
  "roadmap.phase.maintain.line":
    "Conserva tu peso y pon el esfuerzo en el entrenamiento y los hábitos.",
  "roadmap.reason.bfHigh":
    "Con cerca de {bf} % de grasa, primero va un déficit: un superávit desde aquí se va sobre todo a grasa.",
  "roadmap.reason.bfModerate":
    "Con cerca de {bf} % estás por encima del rango donde un superávit construye músculo bien. Vuelve a él con una definición; seguirás ganando fuerza en el camino.",
  "roadmap.reason.optimalCut":
    "Con cerca de {bf} % ya estás dentro del rango sano, así que la definición es corta y suave, hasta el piso del rango.",
  "roadmap.reason.optimalRecomp":
    "Con cerca de {bf} % ya estás dentro del rango sano. Comer en mantenimiento y entrenar fuerte cambia grasa por músculo sin elegir una dirección.",
  "roadmap.reason.leanBulk":
    "Con cerca de {bf} % tienes margen para ganar: un superávit lento se vuelve músculo, no grasa.",
  "roadmap.reason.leanMaintain":
    "Con cerca de {bf} % ya estás definido. Bajar más cuesta recuperación, fuerza y sueño, así que mantente y entrena.",
  "roadmap.reason.notTraining":
    "Todavía no entrenas, así que las primeras cuatro semanas son entrenamiento en mantenimiento: la comida sin el estímulo no construye nada.",
  "roadmap.reason.longDiet":
    "Tras meses en déficit, tu gasto bajó. Dos semanas en mantenimiento primero hacen que el siguiente bloque funcione.",
  "roadmap.reason.caution":
    "Por tu respuesta a la última pregunta, el plan es conservador. Revísalo con tu médico o con un nutriólogo antes de empezar.",
  "roadmap.stat.bodyFat": "Grasa corporal",
  "roadmap.stat.pace": "Ritmo",
  "roadmap.stat.paceKg": "{kg} kg por semana",
  "roadmap.stat.pacePct": "{pct} % del peso por semana",
  "roadmap.stat.paceHold": "Mantén tu peso",
  "roadmap.stat.calories": "Calorías",
  "roadmap.stat.kcal": "≈ {kcal} kcal al día",
  "roadmap.stat.kcalFrom": "Mantenimiento {maintenance} kcal, {delta}",
  "roadmap.stat.kcalDelta": "{delta} kcal al día respecto a tu mantenimiento",
  "roadmap.stat.kcalHold": "En mantenimiento",
  "roadmap.stat.block": "Bloque",
  "roadmap.stat.weeks": "{weeks} semanas",
  "roadmap.stat.dates": "Del {start} al {end}",
  "roadmap.totalWeeks":
    "Llegar a cerca de {target} % toma unas {weeks} semanas. Hazlo en bloques de {block} con dos semanas en mantenimiento entre ellos.",
  "roadmap.lead.foundations":
    "Primero: cuatro semanas entrenando en mantenimiento, hasta el {date}.",
  "roadmap.lead.dietBreak":
    "Primero: dos semanas en mantenimiento, hasta el {date}.",
  "roadmap.why": "Por qué este plan",
  "roadmap.whyLinks": "Lee más:",
  "roadmap.link.phase": "Cómo se elige la fase",
  "roadmap.weekOf": "Semana {week} de {total}",
  "roadmap.progress": "{done} de {total} pasos",
  "roadmap.next": "Siguiente paso",
  "roadmap.allDone":
    "Completaste todos los pasos. Repite el diagnóstico para planear tu siguiente fase.",
  "roadmap.youAreHere": "Estás aquí",
  "roadmap.stage.baseline": "Conoce tu punto de partida",
  "roadmap.stage.setup": "Prepara tu fase",
  "roadmap.stage.run": "Llévala semana a semana",
  "roadmap.stage.finish": "Ciérrala y decide qué sigue",
  "roadmap.markDone": "Marcar como hecho",
  "roadmap.undo": "Deshacer",
  "roadmap.doneOn": "Hecho el {date}",
  "roadmap.retake": "Repetir el diagnóstico",
  "roadmap.retakeConfirm": "Empezar un plan nuevo",
  "roadmap.retakeHint": "Este plan pasa a tu historial.",
  "roadmap.cancel": "Cancelar",
  "roadmap.history.title": "Lo que has hecho",
  "roadmap.history.empty":
    "Nada todavía. Marca un paso cuando lo hagas y aparecerá aquí con el día en que lo hiciste.",
  "roadmap.history.started": "Empezaste este plan",
  "roadmap.history.past": "Planes anteriores",
  "roadmap.history.pastLine": "{done} de {total} pasos",
  "roadmap.status.guestTitle": "Este plan es temporal",
  "roadmap.status.guestBody":
    "Solo vive en este navegador: si lo limpias o cambias de dispositivo, se pierde. Haz el test las veces que quieras; para seguir un plan, inicia sesión y guárdalo.",
  "roadmap.status.signIn": "Inicia sesión para guardarlo",
  "roadmap.status.draftTitle": "Aún sin guardar",
  "roadmap.status.draftBody":
    "Guarda este resultado para seguirlo y marcar sus pasos desde cualquier dispositivo. Mientras no lo hagas, no queda en tu cuenta.",
  "roadmap.status.replacing":
    "Tu plan actual ({phase}, desde el {date}) se queda hasta que guardes este.",
  "roadmap.status.keptTitle": "Guardado en tu cuenta",
  "roadmap.status.keptBody":
    "¿Te equivocaste o algo cambió? Haz el test otra vez: el nuevo resultado espera a que lo guardes y este plan sigue hasta entonces.",
  "roadmap.keep": "Guardar este plan",
  "roadmap.discard": "Descartar",
  "roadmap.retakeTest": "Hacer el test otra vez",
  "roadmap.kept": "Plan guardado en tu cuenta.",
  "roadmap.loadError":
    "No pudimos cargar tu ruta. Revisa tu conexión e inténtalo de nuevo.",
  "roadmap.retry": "Reintentar",
  "roadmap.saveError":
    "No pudimos guardar ese cambio en tu cuenta. Revisa tu conexión e inténtalo de nuevo.",
  "roadmap.step.measure": "Toma tus medidas de inicio",
  "roadmap.step.measure.body":
    "Pésate cada mañana durante una semana y usa el promedio, mide tu cintura (y cadera) y toma fotos con la misma luz. Cada decisión posterior se compara con esto.",
  "roadmap.step.maintenance": "Encuentra tus calorías de mantenimiento",
  "roadmap.step.maintenance.body":
    "Estima tu TDEE y compruébalo con dos semanas comiendo y pesándote: si tu peso se mantiene, esa ingesta es tu mantenimiento.",
  "roadmap.step.knowledge": "Haz el test de conocimientos",
  "roadmap.step.knowledge.body":
    "Treinta y dos preguntas encuentran los huecos que frenarían esta fase y te llevan a las guías que los cierran.",
  "roadmap.step.sleep": "Arregla tu sueño primero",
  "roadmap.step.sleep.body":
    "Con menos de siete horas sube el hambre, baja la recuperación y más del peso que pierdes es músculo. Empieza con una hora fija para despertar.",
  "roadmap.step.tracking": "Aprende a registrar tu comida",
  "roadmap.step.tracking.body":
    "Dos semanas pesando y registrando todo te enseñan las porciones para siempre y hacen precisos los ajustes que vengan.",
  "roadmap.step.dietBreak": "Dos semanas en mantenimiento",
  "roadmap.step.dietBreak.body":
    "Después de una dieta larga, come en mantenimiento dos semanas antes del siguiente bloque: el hambre se calma, el entrenamiento se recupera y el déficit vuelve a funcionar.",
  "roadmap.step.foundations": "Entrena cuatro semanas en mantenimiento",
  "roadmap.step.foundations.body":
    "Elige un programa, aprende los ejercicios y registra cada sesión. La comida solo construye lo que el entrenamiento pide.",
  "roadmap.step.calories": "Fija las calorías de tu fase",
  "roadmap.step.calories.body":
    "Fija tus calorías diarias a partir de tu mantenimiento y el ritmo de tu plan, y mantenlas dos semanas antes de juzgar.",
  "roadmap.step.protein": "Fija tu meta de proteína",
  "roadmap.step.protein.body":
    "La proteína protege el músculo en definición y lo construye en superávit. Cúmplela cada día antes que cualquier otra cosa.",
  "roadmap.step.training": "Sigue un programa con sobrecarga progresiva",
  "roadmap.step.training.body":
    "Entrena cada músculo unas dos veces por semana, suma repeticiones o peso con el tiempo y regístralo, para distinguir el progreso real del ruido.",
  "roadmap.step.quality": "Mantén limpio el superávit",
  "roadmap.step.quality.body":
    "Comida casi siempre poco procesada, con los carbohidratos alrededor del entrenamiento, para que el superávit vaya a músculo y no a grasa.",
  "roadmap.step.weighins": "Pésate a diario, juzga por semana",
  "roadmap.step.weighins.body":
    "A la misma hora y en las mismas condiciones. Compara promedios semanales, nunca días sueltos.",
  "roadmap.step.checkins": "Mídete cada dos semanas",
  "roadmap.step.checkins.body":
    "La cinta y las fotos distinguen grasa de agua. Lee la báscula y la cinta juntas.",
  "roadmap.step.adjust": "Ajusta cuando la tendencia se estanque",
  "roadmap.step.adjust.body":
    "Dos semanas planas seguidas: cambia una sola cosa, alrededor de un 10 %, y dale dos semanas más.",
  "roadmap.step.transition": "Cierra la fase a propósito",
  "roadmap.step.transition.body":
    "Termina una definición con dos semanas en mantenimiento; termina un volumen cuando tu cintura crezca más rápido que tus marcas.",
  "roadmap.step.reassess": "Reevalúa y planea la siguiente fase",
  "roadmap.step.reassess.body":
    "Repite el diagnóstico con tus números nuevos. Este plan pasa a tu historial y empieza el siguiente.",
};
