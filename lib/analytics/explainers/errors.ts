import type { Explainer } from "./types";

export const ERRORS_EXPLAINERS = {
  "errors.last24h": {
    summary:
      "Error events Sentry accepted from the website in the last 24 hours, whatever range is selected.",
    detail: {
      what: "How many errors the website reported to Sentry in the past 24 hours, from visitors' browsers and from the server together. The app's errors are not in it: they have their own number beside it, and the range picker is ignored, so it always shows the latest day.",
      how: "Sentry's usage statistics are asked for the website project's accepted error events over the last 24 hours in hourly buckets, on Sentry's own UTC clock and from every environment that reports to it, and the buckets are added up. Accepted means Sentry stored the event, so errors dropped by its filters, rate limits or quota aren't counted, and neither are the network and browser-extension errors the site discards before sending.",
      why: "It is the first number to check after a deploy: if it jumps, something just broke. It also tells you whether a reported problem is happening right now.",
      read: "Compare it with the 14-day hint, which gives the usual daily level. Several times that level means a fresh problem; zero on a day with visitors is good, though a broken Sentry setup also reads zero.",
      example:
        "The 14-day stat says about 6 a day and this one reads 41, nearly seven times the usual. If a deploy went out this morning, open Unresolved issues and look for a Web issue last seen in the past few hours.",
    },
  },
  "errors.last14d": {
    summary:
      "Error events Sentry accepted from the website over the last 14 days, with the daily average in the hint.",
    detail: {
      what: "How many errors the website reported to Sentry over the past two weeks, from browsers and the server together, without the app's. Like the 24-hour figure, it ignores the range picker.",
      how: "Sentry's usage statistics are asked for the website project's accepted error events over the last 14 days in daily buckets, on Sentry's UTC clock and from every environment that reports to it, and the buckets are added up. The hint divides that total by 14 and rounds it. Errors dropped by Sentry's filters, rate limits or quota, and the noise the site discards before sending, aren't counted.",
      why: "It is the website's baseline: long enough to smooth out a bad hour, short enough to reflect the site as it is now. Every other web number on this tab reads against it.",
      read: "A falling total after a release means fixes landed; a rising one means new breakage or more traffic, so check visits before worrying. One noisy issue can dominate it, which Unresolved issues will show.",
      example:
        "84 errors in 14 days gives a hint of about 6 a day. If one issue accounts for 60 of them, fixing that single bug brings the site down to under 2 a day.",
    },
  },
  "errors.app.last24h": {
    summary:
      "Error events Sentry accepted from the mobile app in the last 24 hours, crashes included, whatever range is selected.",
    detail: {
      what: "How many errors the Metri app reported to Sentry in the past 24 hours, from every phone running a release build, crashes and handled errors together. It ignores the range picker, so it always shows the latest day.",
      how: "Sentry's usage statistics are asked for the app project's accepted error events over the last 24 hours in hourly buckets, on Sentry's UTC clock, and the buckets are added up. Development builds never report, and the app drops lost-connection errors before sending, since an offline phone is normal. Errors Sentry dropped for its filters, rate limits or quota aren't counted either.",
      why: "It is the first number to check after an APK or an over-the-air update goes out: if it jumps, the release broke something on phones. A crash usually reaches Sentry the next time the app is opened, so a jump can trail a release by a few hours.",
      read: "Compare it with the 14-day hint beside it, which gives the usual daily level. Several times that level means a fresh problem; zero is good, though a day nobody opens the app also reads zero.",
      example:
        "The 14-day stat says about 3 a day and this one reads 25. If an over-the-air update went out this morning, open Unresolved issues and look for an App issue last seen in the past few hours.",
    },
  },
  "errors.app.last14d": {
    summary:
      "Error events Sentry accepted from the mobile app over the last 14 days, with the daily average in the hint.",
    detail: {
      what: "How many errors the app reported to Sentry over the past two weeks, crashes and handled errors together. Like the 24-hour figure, it ignores the range picker.",
      how: "Sentry's usage statistics are asked for the app project's accepted error events over the last 14 days in daily buckets, on Sentry's UTC clock, and the buckets are added up. The hint divides that total by 14 and rounds it. Errors from development builds, the lost-connection errors the app drops before sending, and anything Sentry dropped for its filters, rate limits or quota aren't counted.",
      why: "It is the app's baseline, kept apart from the website's because phones break in their own ways and on their own release cycle. Every other app number on this tab reads against it.",
      read: "A falling total after a release means fixes reached phones; a rising one means new breakage or more people using the app. Older versions keep reporting until their phones update, so a fix takes days to show fully.",
      example:
        "42 errors in 14 days gives a hint of about 3 a day. If By level shows 30 of them as fatal, most of the app's errors are crashes, and the top App issue is the one to fix first.",
    },
  },
  "errors.daily": {
    summary:
      "Error events Sentry accepted each day of the range, both projects together or the web or the app alone, on Sentry's UTC clock.",
    detail: {
      what: "A line of error events per day across the selected range, with its total and peak day beside it. Both adds the website (browsers and server) and the app together; Web and App show each alone.",
      how: "Sentry's usage statistics are asked for each project's accepted error events per day over the range's last 90 days at most: a range that ends today is read as that many days up to this moment, an older one as whole UTC days. Both is the two series added day by day, shown only when both projects answered, and a project that didn't answer is named under the chart. Each value lands on the UTC date Sentry gives it, so the first and last days can be partial, and errors Sentry dropped or the site and the app discarded before sending are left out.",
      why: "It shows when errors started and whether they stopped, which you can line up with deploys and app releases. Switching to Web or App tells you which side a spike came from.",
      read: "A flat, low line is a healthy product and isolated spikes are incidents. A step up that stays up is a lasting bug, and a slow climb that follows traffic may be one small error reaching more people.",
      example:
        "Over 30 days Both totals 190 errors, with a peak of 72 on one day and 3–5 on the others. If App shows 65 of them on that day, an app release is the suspect, and By app version names it.",
    },
  },
  "errors.issues": {
    summary:
      "The unresolved Sentry issues seen in the range, from the website and the app in one list, most events first, each opening in Sentry.",
    detail: {
      what: "Up to ten unresolved issues, each one error that Sentry groups however many times it happened, with its events, the users it reached and when it was last seen. A Web or App tag says which project it came from, and the title opens the issue in Sentry, where the stack trace and every occurrence live.",
      how: "Sentry's issue search is asked, for each project, for its unresolved issues seen during the range's last 90 days at most, sorted by event count, ten at most; the two lists are merged and the ten with the most events kept. Resolved and ignored issues stay out even if they happened in the range, and a project that didn't answer is named under the list. Events and Users are Sentry's own counts for that period; the site sends no account details and the app only a signed-in account's id, so Users can read low.",
      why: "It is the to-do list for the whole product: the issues at the top cause the most trouble for the most people. Fixing the first one or two usually removes most of the error volume.",
      read: "A new title near the top after a deploy or an app release is the regression to look at first. A fatal level on an App row is a crash, and many events from one user is one stuck browser or phone repeating itself.",
      example:
        "Over 30 days the top issue is an App crash with 60 events from 14 users, while Errors per day totals 150 across both projects. Fixing it would remove 40% of the error volume on its own.",
    },
  },
  "errors.release": {
    summary:
      "Website error events in the range split by the release of the site that sent them, the eight largest first.",
    detail: {
      what: "Which deployed version of the site the errors came from, as bars sized against the largest. A release named by a commit hash is shortened to its first seven characters.",
      how: "Sentry's event search counts the website project's error events that carry a release, grouped by release and sorted by count, for the range's last 90 days at most, and keeps the top eight. Events without a release are left out, and anything Sentry dropped or the site discarded before sending never reaches it.",
      why: "It tells you whether a deploy introduced errors or fixed them. If the newest release carries most of the errors, the latest change is the suspect.",
      read: "Older releases keep appearing while some visitors still have old pages open, so a short tail is normal. Judge a release by its errors per day live, not by its bar alone, because an older release has had more days to collect errors.",
      example:
        "a1b2c3d shows 48 errors and the release before it 12, but a1b2c3d has been live 3 days against the other's 11. That is 16 a day against about 1, so the new release broke something.",
    },
  },
  "errors.page": {
    summary:
      "Website error events in the range split by the route they happened on, the eight largest first.",
    detail: {
      what: "Which page or API route the errors came from, as bars sized against the largest. Routes are the names Sentry gives them, so a page with many addresses, like the guides, usually shows as one route pattern rather than a row per address.",
      how: "Sentry's event search counts the website project's error events that carry a route (Sentry's transaction name), grouped by it and sorted by count, for the range's last 90 days at most, and keeps the top eight. Events with no route are left out, as is anything Sentry dropped or the site discarded before sending.",
      why: "It points at the part of the site that breaks, which is usually where the fix lives. A calculator, a guide or an API route standing out tells you where to start reading issues.",
      read: "A route near the top that also gets the most traffic may simply be busy, so weigh it against its visits. A quiet route with many errors is broken for the people who reach it.",
      example:
        "If an API route shows 40 errors and the guides route 8, the server side is the problem even though far more people read guides. Open Unresolved issues and look for the one whose location names that API route.",
    },
  },
  "errors.browser": {
    summary:
      "Website error events in the range split by the browser that reported them, the eight largest first.",
    detail: {
      what: "Which browsers the website's errors came from, such as Chrome, Safari or Firefox, as bars sized against the largest. Only events that carry a browser name are counted.",
      how: "Sentry's event search counts the website project's error events that have a browser name, grouped by it and sorted by count, for the range's last 90 days at most, and keeps the top eight. Events with no browser, and anything Sentry dropped or the site discarded before sending, are left out.",
      why: "A bug that only one browser hits shows up here as that browser taking far more than its share. Safari standing out, for example, points at a WebKit quirk worth checking on a real iPhone.",
      read: "The bars roughly follow how many visitors use each browser, so weigh them against that before reading anything into them. A browser well above its share of visitors is the signal.",
      example:
        "Safari shows 52 errors and Chrome 30, while Chrome brings three times as many visitors. Per visitor, Safari errs over five times as often as Chrome, so check its top issue on an iPhone before the next release.",
    },
  },
  "errors.os": {
    summary:
      "Website error events in the range split by the operating system that reported them, the eight largest first.",
    detail: {
      what: "Which operating systems the website's errors came from, such as Android, iOS, Windows or macOS, as bars sized against the largest. Only events that carry a system name are counted.",
      how: "Sentry's event search counts the website project's error events that have an operating system name, grouped by it and sorted by count, for the range's last 90 days at most, and keeps the top eight. Events with no system, and anything Sentry dropped or the site discarded before sending, are left out.",
      why: "It separates phone problems from computer ones, which often have different causes: touch and small screens on one side, wide layouts and browser extensions on the other. That tells you which device to test on first.",
      read: "The bars roughly follow how many visitors use each system, so weigh them against that first. A system far above its share of visitors is the signal.",
      example:
        "iOS shows 45 errors and Android 15, while both bring about as many visitors, so iOS errs three times as often. Every browser on iOS runs on Safari's engine, so the By browser card and an iPhone are the next stops.",
    },
  },
  "errors.app.release": {
    summary:
      "App error events in the range split by the app version that sent them, the eight largest first.",
    detail: {
      what: "Which version of the app the errors came from, as bars sized against the largest. Each reads as the version with its build number in brackets, like 1.28.0 (34).",
      how: "Sentry's event search counts the app project's error events grouped by release, which the app reports as its package, version and build, sorted by count, for the range's last 90 days at most, and keeps the top eight. An over-the-air update keeps the version of the build it runs on, so its errors count under that build; Sentry's update tag tells them apart. Development builds never report, and lost-connection errors are dropped on the phone.",
      why: "It tells you whether a release introduced errors or fixed them, and whether people still run an old version that needs updating. If the newest version carries most of the errors, the latest change is the suspect.",
      read: "Phones update at their own pace, so older versions keep reporting for days after a release and a short tail is normal. Judge a version by its errors per day live, not by its bar alone.",
      example:
        "1.28.0 (34) shows 30 errors in its 3 days and 1.27.2 (33) shows 22 in the 11 before it. That is 10 a day against 2, so the new version broke something.",
    },
  },
  "errors.app.os": {
    summary:
      "App error events in the range split by system and version, like Android 14, the eight largest first.",
    detail: {
      what: "Which system versions the app's errors came from, as bars sized against the largest. A bug tied to one Android version shows here as that version taking far more than its share.",
      how: "Sentry's event search counts the app project's error events by the system tag Sentry sets from the phone, its name and version, sorted by count, for the range's last 90 days at most, and keeps the top eight. Events with no system, development builds and the lost-connection errors the app drops are left out.",
      why: "Android changes from one version to the next in permissions, background limits and Health Connect, so a version standing out tells you which phone to test on. It also shows how old a system the app still has to support.",
      read: "The bars follow how many people run each version, so weigh them against that before reading anything into them. A version far above its share is the signal.",
      example:
        "Android 15 shows 24 errors and Android 14 shows 8, while most people are on 14. Per person, 15 errs far more often, so test the top App issue on an Android 15 phone first.",
    },
  },
  "errors.app.device": {
    summary:
      "App error events in the range split by the phone model that sent them, the eight largest first.",
    detail: {
      what: "Which phone models the app's errors came from, as bars sized against the largest. Models print as their makers name them, so a Samsung reads like SM-A546E.",
      how: "Sentry's event search counts the app project's error events by the device tag, the model the phone reports, sorted by count, for the range's last 90 days at most, and keeps the top eight. Events with no model, development builds and the lost-connection errors the app drops are left out.",
      why: "Some bugs live in one maker's changes to Android, like aggressive battery savers or camera drivers. One model or one maker taking most of the errors points there.",
      read: "Popular phones collect more errors simply because more people use them. A model with few users and many errors is the signal, and many events from one model can be a single phone repeating itself.",
      example:
        "SM-A546E shows 18 errors and every other model under 4. If its top issue is the barcode scanner, test the camera on a Galaxy A54 before blaming the code.",
    },
  },
  "errors.app.level": {
    summary:
      "App error events in the range split by level, where fatal means the app crashed.",
    detail: {
      what: "How the app's errors split between crashes and the rest. Fatal is an error that closed the app, in its JavaScript or in the phone's native code; error is one the app caught or survived.",
      how: "Sentry's event search counts the app project's error events by their level, sorted by count, for the range's last 90 days at most. The app's Sentry library marks an uncaught error that brings the app down, and a native crash, as fatal, and what the app reports itself as error. A crash usually reaches Sentry the next time the app is opened.",
      why: "A crash costs far more than a handled error, since the person loses what they were doing. The fatal bar is the number to drive to zero.",
      read: "Fatal near zero beside a steady error bar is an app catching its own problems. A fatal bar that grows after a release means that release crashes, and its issue shows the fatal level in Unresolved issues.",
      example:
        "Of 41 app errors, 12 are fatal. If one App issue at the fatal level holds 10 of them, fixing it removes most of the crashes.",
    },
  },
} as const satisfies Record<`errors.${string}`, Explainer>;
