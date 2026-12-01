import type { Explainer } from "./types";

export const BEHAVIOR_EXPLAINERS = {
  "behavior.visitors": {
    summary:
      "Distinct people PostHog recorded with at least one pageview in the selected range.",
    detail: {
      what: "How many different people opened at least one page during the range.",
      how: "PostHog counts distinct people with a pageview between the range's first and last day, inclusive, in Mexico City time. A person is one browser, or one account once a signed-in person is recognised across devices; a private window or cleared cookies starts a new one. Anyone who declined or ignored the cookie banner, or whose browser sends Do Not Track, is not recorded.",
      why: "It is the reach of the site, and the starting point for every rate and funnel on this tab.",
      read: "It undercounts real traffic, since everyone who skipped the cookie banner is missing, so use it for trends rather than as a census. A 30-day figure is not four times a 7-day one, because a person who comes back counts once.",
      example:
        "840 visitors and 2,520 pageviews over 30 days is 3 pages per person; the 840 is not 28 new people a day, because people who came back on other days count once.",
    },
  },
  "behavior.pageviews": {
    summary:
      "Every page opened in the selected range, repeats included, from browsers that accepted cookies.",
    detail: {
      what: "The total number of pages opened during the range; one person reading five pages counts five.",
      how: "PostHog counts pageview events over the range's calendar days in Mexico City time, sent only by browsers that accepted cookies and don't send Do Not Track. One fires on each page load and each move to another page inside the site. One also fires whenever a page rewrites its address, which a calculator does each time its inputs settle.",
      why: "Read with Visitors it tells you how deep people go: more pages per person means the site holds attention.",
      read: "Pages per visitor is this number divided by Visitors, and a rise with steady visitors means people are going further. A rise driven by calculator pages is not necessarily more reading, since changing inputs adds pageviews.",
      example:
        "2,520 pageviews from 840 visitors is 3 pages each; if 900 of them are calculator pages, part of that is people adjusting inputs.",
    },
  },
  "behavior.calculatorUses": {
    summary:
      "How many times a calculator showed a result for at least 1.5 seconds, counted once per calculator per page visit.",
    detail: {
      what: "How often people used the calculators, counted as calculator_used events.",
      how: "A calculator_used event fires once each time a calculator page is opened, after it has held a valid result for 1.5 seconds; changing inputs on the same page does not fire it again. Every calculator opens with example values filled in, so staying 1.5 seconds counts even if the person typed nothing. Only browsers that accepted cookies are recorded, over the range's calendar days in Mexico City time.",
      why: "It measures how much the calculators, the core of the site, actually get used.",
      read: "Divide it by Visitors for uses per person, and set Saved calculations against it for the share of uses that end in a save. The Calculators used card splits it by calculator.",
      example:
        "1,050 uses from 840 visitors is 1.25 per person; if 63 calculations were saved, 6% of uses ended in a save.",
    },
  },
  "behavior.calculationsSaved": {
    summary:
      "Calculations saved to an account in the selected range, counted as calculation_saved events in PostHog.",
    detail: {
      what: "How many times a signed-in person pressed Save on a calculator and the save went through.",
      how: "The browser sends a calculation_saved event once the server confirms the save, counted over the range's calendar days in Mexico City time. Saves from browsers that declined cookies are not recorded, so this can be lower than the saved calculations Postgres holds for the same days.",
      why: "Saving is the moment the site becomes personal, and the main thing an account is for.",
      read: "Divide it by Calculator uses for the save rate. A signed-out visitor who presses Save sees a sign-up prompt instead, which shows as save_prompt_shown under Product events, not here.",
      example:
        "63 saves against 1,050 calculator uses is a 6% save rate; if the Overview's Postgres chart shows 70 for the same days, about 7 saves came from browsers that declined cookies.",
    },
  },
  "behavior.guideViews": {
    summary:
      "Pageviews of individual guides, English and Spanish, glossary included, in the selected range.",
    detail: {
      what: "How many times a guide was opened during the range, repeats included.",
      how: "PostHog pageviews whose path is a single guide, /docs/ or /es/docs/ followed by one slug, over the range's calendar days in Mexico City time. The guides index is left out and the glossary counts as a guide. Only browsers that accepted cookies are recorded.",
      why: "Guides earn search traffic and trust; this shows whether people read them, not just the calculators.",
      read: "Divide it by Pageviews for the share of attention guides get. Guides read further down names the guides behind the total.",
      example:
        "430 guide views out of 2,520 pageviews means 17% of what people open is a guide.",
    },
  },
  "behavior.quizCompleted": {
    summary:
      "Knowledge checks played through to the result screen in the selected range, with the share of started ones.",
    detail: {
      what: "How many times someone finished the knowledge check and reached their result.",
      how: "Counts quiz_completed events, sent when the result screen appears, over the range's calendar days in Mexico City time. The percentage under it divides that by quiz_started events, sent each time someone presses start, retakes included. Only browsers that accepted cookies are recorded.",
      why: "It shows whether the check holds people to the end, which is where it recommends guides.",
      read: "These are attempts, not people: one person who takes it three times counts three. The Knowledge check funnel shows the same path per person, and a finish rate that falls after the questions change means the new ones lose people.",
      example:
        "If 45 checks were started and 27 finished, the card reads 27 with 60% of 45 started under it.",
    },
  },
  "behavior.apkDownloads": {
    summary:
      "Taps on the Android download button on the download page in the selected range.",
    detail: {
      what: "How many times someone tapped the button that downloads the Android app.",
      how: "Counts apk_download_clicked events, sent when the download button on the English or Spanish download page is tapped, over the range's calendar days in Mexico City time. It counts taps, not finished downloads or installs. Scans of the QR code, direct links to the file and browsers that declined cookies are not counted.",
      why: "It is the closest the site gets to counting new app users, the step the download page exists for.",
      read: "One person can tap twice and a tap is not an install, while QR scans and cookie decliners are missing, so read it as a trend rather than a count of installs. The App download funnel shows how many visitors reach the page at all.",
      example:
        "38 taps in the month a release email reached 400 accounts suggests about one reader in ten went on to download.",
    },
  },
  "behavior.signups": {
    summary:
      "New accounts created in the selected range, recorded by the server for every sign-up method.",
    detail: {
      what: "How many accounts were created during the range, by email, Google or GitHub.",
      how: "Counts signup_completed events, which the server sends when an account is created, over the range's calendar days in Mexico City time. Because the server sends it, it counts every new account whether or not that person accepted cookies, sign-ups from the mobile app included.",
      why: "It is the outcome the sign-up funnel and the Save prompt work toward.",
      read: "Unlike the Overview's Signups chart it keeps accounts deleted since and uses Mexico City days rather than UTC days, so the two can differ a little. The Sign-up funnel only links up sign-ups whose browser accepted cookies, so its last step reads lower.",
      example:
        "If 14 accounts were created this month and 3 were deleted later, this card shows 14 and the Overview's chart shows 11.",
    },
  },
  "behavior.daily": {
    summary:
      "Visitors and pageviews for each Mexico City day of the selected range, with the total and the busiest day.",
    detail: {
      what: "Two daily lines for the range, switched with the tabs: distinct visitors per day and pageviews per day.",
      how: "PostHog counts, per calendar day in Mexico City time, distinct people with a pageview and all pageviews, with empty days drawn as zero. The figure above the chart adds up the daily values, and the line under it names the first day, the peak day and the last. Only browsers that accepted cookies are recorded.",
      why: "It shows trend and rhythm: whether traffic is growing, and which days a post or a release moved it.",
      read: "The Visitors total counts a person once for each day they came, so it is higher than the Visitors number above. Today is still running and usually sits low at the right edge.",
      example:
        "If 840 people visited in 30 days but the Visitors tab totals 1,010, the extra 170 are return visits on other days.",
    },
  },
  "behavior.funnel.signup": {
    summary:
      "People who went from a visit to a calculator, the sign-up page and a new account, in that order within 7 days.",
    detail: {
      what: "How many people reached each step of the path from visiting to creating an account, and where the rest stopped.",
      how: "For each PostHog person with events in the range, finds the furthest step reached in order (a pageview, then calculator_used, then a view of the English or Spanish sign-up page, then signup_completed), all within 7 days of the first step. Each bar shows people at that step and their share of step 1, and inside the bar, the share of the step before. The last step only links up when the new account's browser accepted cookies, since that is what lets PostHog join the account to the visit.",
      why: "It shows which leg loses the most people, so you know whether to work on the calculators, the push to sign up or the sign-up form.",
      read: "Someone who signed up without using a calculator first stops at step 1 here, so the last step is lower than the Sign-ups total. A big drop between the sign-up page and an account points at the form, the verification email or social sign-in.",
      example:
        "800 visited, 300 used a calculator (37.5%), 30 reached sign-up (10% of those) and 12 created an account (40% of those, 1.5% of visitors).",
    },
  },
  "behavior.funnel.app": {
    summary:
      "People who went from a visit to the download page to tapping the APK button, in that order within 7 days.",
    detail: {
      what: "How many visitors made it to the app's download page, and how many of those tapped download.",
      how: "For each PostHog person with events in the range, finds the furthest step reached in order: any pageview, a view of the English or Spanish download page, then apk_download_clicked, all within 7 days of the first. Landing straight on the download page counts as both of the first two steps. Each bar shows people and their share of step 1, and inside the bar, the share of the step before.",
      why: "It shows whether people find the download page at all, and whether the page convinces the ones who do.",
      read: "A low step 2 means the app is hard to find from the rest of the site; a low step 3 means the page itself loses people. Taps are not installs, and QR scans skip the button entirely.",
      example:
        "If 800 visited, 64 opened the download page (8%) and 24 tapped download, the page converts 37.5% of the people who see it.",
    },
  },
  "behavior.funnel.quiz": {
    summary:
      "People who opened the knowledge check, started it and finished it, in that order within 7 days.",
    detail: {
      what: "Of the people who opened the quiz page, how many started the check and how many reached their result.",
      how: "For each PostHog person with events in the range, finds the furthest step reached in order: a view of the English or Spanish quiz page, then quiz_started, then quiz_completed, all within 7 days of opening the page. A person counts once however many times they take it. Each bar shows people and their share of step 1, and inside the bar, the share of the step before.",
      why: "It separates two problems: a page that doesn't get people to start, and a check too long or too hard to finish.",
      read: "Knowledge checks finished above counts attempts while this counts people, so their percentages differ when people retake it. A big drop from started to finished suggests the check is too long or the questions too hard.",
      example:
        "120 opened the quiz page, 42 started (35%) and 25 finished, so 59.5% of those who started made it to the end.",
    },
  },
  "behavior.pages": {
    summary:
      "The 12 most viewed paths in the selected range, with pageviews and how many people viewed each.",
    detail: {
      what: "Which pages draw the most views, and how many different people are behind them.",
      how: "PostHog pageviews over the range's calendar days in Mexico City time, grouped by path without the query string, top 12 by views. English and Spanish versions are separate rows, and admin pages count when your own browser accepted cookies. A calculator gains a view each time its inputs settle, which lifts calculators against guides.",
      why: "It shows where attention goes, so improvements land where the most people will see them.",
      read: "Views well above people means repeat visits or, on a calculator, changed inputs; views close to people means one look each. Bars are scaled to the top row.",
      example:
        "/docs/tdee with 600 views from 410 people is about 1.5 views each, while /tools/tdee-calculator with 1,800 from 500 people is 3.6 each.",
    },
  },
  "behavior.entryPages": {
    summary:
      "The 10 pages the most visits started on in the selected range, counted per PostHog session.",
    detail: {
      what: "The first page of each visit, ranked by how many visits began there.",
      how: "For each PostHog session with a pageview in the range, takes the path of its earliest pageview and counts sessions per path, keeping the top 10. A session ends after 30 minutes without activity, so one person can start several. Only browsers that accepted cookies are recorded, over the range's calendar days in Mexico City time.",
      why: "Entry pages are the site's front doors: the pages search, shares and links actually send people to, often not the home page.",
      read: "A guide or calculator high on this list is bringing people in on its own, so its first screen matters most. A page with many views in Top pages but few entries here is reached by browsing, not from outside.",
      example:
        "If 520 sessions started in the range and 180 began on /tools/tdee-calculator, that calculator is the first impression for about a third of visits.",
    },
  },
  "behavior.sources": {
    summary:
      "Where visits came from: the referring site of each session's first page, top 10, with no referrer shown as Direct.",
    detail: {
      what: "The websites that sent visits, ranked by how many sessions each started.",
      how: "For each PostHog session with a pageview in the range, takes the referring domain recorded on its first pageview and counts sessions per domain, keeping the top 10. Sessions with no referrer are grouped as Direct. Only browsers that accepted cookies are recorded, over the range's calendar days in Mexico City time.",
      why: "It shows which channels work: search, social posts, emails or links on other sites.",
      read: "Direct includes typed addresses and bookmarks, but also many links opened from apps and emails that pass no referrer, so it runs larger than it deserves. Search engines appear under their own domain, such as www.google.com, and the Search tab shows the queries behind them.",
      example:
        "Out of 520 sessions, 230 from www.google.com, 150 Direct and 40 from chatgpt.com means search brings 44% of visits.",
    },
  },
  "behavior.guides": {
    summary:
      "The 10 most viewed guides in the selected range, English and Spanish, with views and distinct readers.",
    detail: {
      what: "Which guides people open most, and how many different people read each.",
      how: "PostHog pageviews of single guide paths, /docs/ or /es/docs/ followed by one slug, grouped by path and ranked by views, top 10. Each language version is its own row, the glossary counts as a guide and the guides index is left out. Only browsers that accepted cookies are recorded, over the range's calendar days in Mexico City time.",
      why: "It shows which topics people come for, which guides to keep sharp and which gaps to fill next.",
      read: "Views counts every opening and readers counts distinct people, so a wide gap means people come back to that guide. A guide that ranks in one language only may need its translation looked at, or simply serves a different audience.",
      example:
        "/docs/tdee with 180 views from 150 readers and /es/docs/tdee with 90 from 80 adds up to 270 views for the topic, a third of them in Spanish.",
    },
  },
  "behavior.calculators": {
    summary:
      "How often each calculator was used in the selected range, by calculator_used events, with distinct people per calculator.",
    detail: {
      what: "The calculators used in the range, ranked by uses, with how many different people used each.",
      how: "Counts calculator_used events per calculator, named by its English title, up to 17 rows, enough for every calculator today. The event fires once per page visit after a result has shown for 1.5 seconds, and calculators open with example values, so a visit that long counts as a use. Only browsers that accepted cookies are recorded, over the range's calendar days in Mexico City time.",
      why: "It shows which tools carry the site and which ones nobody opens, which is where to focus or prune.",
      read: "Uses well above people means people return to that calculator. Top calculators on the Overview ranks saves instead: a tool used often but rarely saved gives a quick answer nobody needs to keep.",
      example:
        "TDEE Calculator with 310 uses from 220 people is 1.4 uses each; Plate Calculator with 90 uses from 30 people is 3 each, a tool people come back to.",
    },
  },
  "behavior.languages": {
    summary:
      "Visitors split by whether the pages they read were English or Spanish, with the pageviews for each.",
    detail: {
      what: "How many people read the English site and how many the Spanish one.",
      how: "Each PostHog pageview in the range is labelled Spanish when its path starts with /es and English otherwise; each row counts distinct people, with pageviews beside it. It reflects the version read, not the browser's language setting. Someone who read both versions counts in both rows, so the rows can add up to more than Visitors.",
      why: "It shows whether the Spanish site pulls its weight, and how much translation work is worth.",
      read: "Compare the share of people with the share of pageviews: a language with fewer people but proportionally more pageviews has more engaged readers.",
      example:
        "If 600 people read English with 1,700 pageviews and 260 read Spanish with 820, Spanish readers view about 3.2 pages each against 2.8 in English.",
    },
  },
  "behavior.countries": {
    summary:
      "The 10 countries with the most visitors in the selected range, located by PostHog from each visitor's IP address.",
    detail: {
      what: "Where visitors are, by country, ranked by distinct people.",
      how: "PostHog places each event in a country from its IP address; this counts distinct people with a pageview per country, top 10, with unknown locations shown as (not set). A person seen from two countries, through travel or a VPN, counts in both. Only browsers that accepted cookies are recorded, over the range's calendar days in Mexico City time.",
      why: "It tells you which markets the site reaches, which matters for language, units and where to promote the app.",
      read: "A country that jumps up for a few days usually traces back to one share or link. VPN users appear wherever their server is.",
      example:
        "Of 840 visitors, 390 in Mexico and 120 in Spain means 46% of the audience is in Mexico.",
    },
  },
  "behavior.devices": {
    summary:
      "Visitors by device type, such as mobile, desktop or tablet, as PostHog reads it from the browser.",
    detail: {
      what: "What people visit on: phones, computers or tablets, counted in distinct people.",
      how: "Counts distinct people with a pageview per device type PostHog detects from the browser, top 5. A signed-in person who visited from a phone and a laptop counts in both rows. Only browsers that accepted cookies are recorded, over the range's calendar days in Mexico City time.",
      why: "It tells you which screen to design and test for first.",
      read: "Rows can add up to more than Visitors, because of people seen on two devices. If Desktop leads unexpectedly, check how much of it is your own visits.",
      example:
        "560 Mobile and 300 Desktop against 840 visitors means about 20 people were seen on both, and phones reach two thirds of the audience.",
    },
  },
  "behavior.browsers": {
    summary: "Visitors by browser, top 8, as PostHog reads it from each visit.",
    detail: {
      what: "Which browsers people use, counted in distinct people.",
      how: "Counts distinct people with a pageview per browser name PostHog detects, top 8. A person who used two browsers counts in both. Only browsers that accepted cookies are recorded, over the range's calendar days in Mexico City time.",
      why: "It tells you which browsers to test on first and how many people a browser-specific bug could reach.",
      read: "Mobile Safari is Safari on an iPhone or iPad. In-app browsers, like the ones inside Instagram or Facebook, can appear under their own names and usually mean social traffic.",
      example:
        "If Chrome has 420 visitors, Mobile Safari 250 and Firefox 30 out of 840, a bug only in Mobile Safari could reach about 30% of people.",
    },
  },
  "behavior.events": {
    summary:
      "The 15 most frequent product events in the selected range, with PostHog's automatic events left out.",
    detail: {
      what: "A ranking of the actions the site reports itself, like calculator_used, quiz_started or share_clicked.",
      how: "Counts every event in the range whose name doesn't begin with $, which leaves out PostHog's automatic ones such as pageviews, clicks and page leaves, and keeps the top 15. These are the events the site sends from browsers that accepted cookies, plus signup_completed, which the server sends for every new account. Days are calendar days in Mexico City time.",
      why: "It is the inventory of what people do beyond reading, and the place to spot a new feature catching on or a tracked action going silent.",
      read: "Counts are events, not people. An event that drops to zero right after a deploy may mean the tracking broke rather than that people stopped.",
      example:
        "calculator_used at 1,050, quiz_started at 45 and nearby_opened at 12 means the calculators see about 23 times the activity of the quiz.",
    },
  },
} as const satisfies Record<`behavior.${string}`, Explainer>;
