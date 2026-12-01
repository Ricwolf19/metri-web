import type { Explainer } from "./types";

export const TRAFFIC_EXPLAINERS = {
  "traffic.activeUsers": {
    summary:
      "Distinct browsers GA4 saw use the site in the window, counting only visitors who accepted cookies.",
    detail: {
      what: "How many different people, as GA4 counts them, used the site at least once in the selected window. GA4 knows a person by a cookie in their browser, so the same person on a phone and a laptop counts twice, and clearing cookies makes them someone new.",
      how: "GA4's activeUsers metric for the whole window, read from the Data API in one report with the other headline numbers, on the property's own time zone. The tag only loads after a visitor presses Accept on the cookie banner, so anyone who declines, ignores the banner or blocks Google Analytics is never counted. The last day or two can still grow while GA4 finishes processing.",
      why: "It is the size of the audience you can actually measure, and the base the other GA4 numbers are divided by. Compare windows of the same length to see whether reach is growing.",
      read: "Treat it as a floor, not a headcount: Vercel Analytics, which needs no cookies, will usually show more visitors. A drop while Search clicks hold steady more likely means fewer people accepted the banner than fewer people came.",
      example:
        "Over the last 30 days 1,240 browsers accepted cookies and used the site. If Vercel counted 2,900 visitors over the same days, GA4 sees roughly 1,240 ÷ 2,900, about 43%, of them.",
    },
  },
  "traffic.newUsers": {
    summary:
      "Browsers that visited the site for the first time during the window, among visitors who accepted cookies.",
    detail: {
      what: "The people GA4 met for the first time in the selected window: their browser had no Google Analytics cookie from the site before. It sits inside Active users; the rest of that number had been here before.",
      how: "GA4's newUsers metric for the whole window: users whose first_visit event fell inside it, by the property's own day. A visitor who only accepts cookies on a later visit is counted as new on that visit, and anyone who declines is never counted. Clearing cookies or switching browsers makes a returning person new again.",
      why: "It shows whether the site keeps reaching people it hasn't met, which is what search, shares and the download page should bring. Its share of Active users tells you how much of the audience comes back.",
      read: "Divide it by Active users: 80% or more is normal for a calculator and guide site most people find through a search. If the share falls while Active users holds, more of the audience is returning; if both fall, reach is shrinking.",
      example:
        "Active users 1,240 and New users 1,010 means 1,010 of 1,240, about 81%, were first-timers, and about 230 people had been here before.",
    },
  },
  "traffic.sessions": {
    summary:
      "Visits to the site in the window; a visit ends after 30 minutes without activity, so one person can make several.",
    detail: {
      what: "The number of separate visits GA4 recorded. One person who checks a calculator in the morning and reads a guide at night makes two sessions.",
      how: "GA4's sessions metric for the window, read from the Data API on the property's own time zone. GA4 starts a session with a session_start event and ends it after 30 minutes without activity, its default timeout. Only visitors who accepted cookies are counted.",
      why: "Sessions per person tells you whether people come back on their own. It is also the base for Engagement rate and for the Channels, Source / medium and Landing pages cards.",
      read: "Divide by Active users: close to 1 means most people come once, and above 1.3 means a real share returns. Sessions rising faster than users usually means repeat visits, not new reach.",
      example:
        "1,580 sessions from 1,240 active users is 1,580 ÷ 1,240, about 1.27 visits per person over the 30 days.",
    },
  },
  "traffic.pageviews": {
    summary:
      "Pages viewed in the window, counting every view, including reloads and repeat views of the same page.",
    detail: {
      what: "How many pages GA4 saw being viewed, all pages and visits together. A visitor who opens the TDEE calculator and then two guides adds three.",
      how: "GA4's screenPageViews metric for the window: the count of page_view events, on the property's own day. Moving between pages without a full reload counts too, as long as the property's enhanced measurement tracks browser history changes, which is on by default. Only visitors who accepted cookies are counted.",
      why: "Pageviews per session shows whether people go past the page they landed on, which is what guides linking to calculators and the roadmap are meant to do.",
      read: "Divide by Sessions: near 1 means most visits are one page and done, and 2 or more means people keep reading. A jump in pageviews with flat sessions can be a few people reloading a lot, so check Top pages.",
      example:
        "2,450 pageviews over 1,580 sessions is 2,450 ÷ 1,580, about 1.55 pages per visit.",
    },
  },
  "traffic.engagementRate": {
    summary:
      "Share of sessions that lasted over 10 seconds, viewed 2 or more pages or fired a key event.",
    detail: {
      what: "The share of visits GA4 counts as engaged rather than a glance. A session is engaged if the page stayed in front for longer than 10 seconds, it had two or more page views, or it triggered a key event.",
      how: "GA4's engagementRate for the window: engaged sessions divided by all sessions, by the property's own day. The site sends GA4 no custom events (its product events go to PostHog), so unless a built-in event is marked as a key event in GA4, time and page count decide. Only visitors who accepted cookies are counted.",
      why: "It separates people who used a calculator or read a guide from people who bounced, which raw visits can't tell apart.",
      read: "As a rough guide, 55–70% is healthy for a tool site, and under 40% means many visits leave within seconds, often from a search result that promised something the page doesn't open with. Check Landing pages to find the entry pages that pull it down.",
      example:
        "If 1,000 of 1,580 sessions were engaged, the rate is 1,000 ÷ 1,580, about 63%.",
    },
  },
  "traffic.engagementTime": {
    summary:
      "Average time each active user had the site in the foreground over the whole window, adding up all their visits.",
    detail: {
      what: "How long, on average, each person actually had a Metri page in front of them during the window, all their visits together. Time in a background tab or with the screen off isn't counted.",
      how: "GA4's userEngagementDuration (total foreground seconds) divided by activeUsers, both for the whole window on the property's own day. It is per person, not per visit, so someone who came back three times adds all three. Only visitors who accepted cookies are counted.",
      why: "It shows whether people stay long enough to fill in a calculator or read a guide, not just land and leave.",
      read: "Under 30 seconds means most people glance and go, while a minute or more means pages are being used. Because it is per person, more return visits raise it even if each visit stays the same length.",
      example:
        "If 1,240 active users had the site in front of them for 124,000 seconds in total, the card shows 124,000 ÷ 1,240 = 100 seconds, printed as 1m 40s.",
    },
  },
  "traffic.daily": {
    summary:
      "Users, sessions and pageviews for each day of the window, on the GA4 property's own calendar day.",
    detail: {
      what: "One line per measure, one point per day: Users is that day's active users, Sessions and Pageviews that day's counts. Above the line sit the window's total for the tab, and below it the peak day.",
      how: "One GA4 Data API report by date with activeUsers, sessions and screenPageViews, days counted in the property's own time zone, and any day GA4 returns nothing for drawn as zero. The Users total is the sum of daily users, so a person who came on five days counts five times and it runs higher than the Active users stat. Only visitors who accepted cookies are counted, and the last day or two can still fill in.",
      why: "It shows when traffic moved and by how much, so you can tie a spike or a dip to something you did: a guide published, a share, a release email.",
      read: "Look for steps rather than single spikes: a level that rises and stays up is a lasting gain, while a one-day spike is usually a share or a mention. Today is still in progress, so a low last point is expected.",
      example:
        "A 30-day window averaging 45 users a day shows a Users total of 30 × 45 = 1,350 while the Active users stat says 1,240. The extra 110 are repeat days from people who came back on another day.",
    },
  },
  "traffic.realtime": {
    summary:
      "People on the site in the last 30 minutes and the pages they're on, from GA4's realtime report.",
    detail: {
      what: "How many people GA4 saw on the site in the last 30 minutes, with up to eight pages listed by how many of them are on each. It ignores the date range above.",
      how: "Two GA4 realtime requests: activeUsers over the last 30 minutes, and activeUsers by page title (GA4's unifiedScreenName), top eight. The answer is cached only for seconds, so a reload is close to live, and only visitors who accepted cookies appear.",
      why: "It confirms within minutes that something is working: a share just landed, a release email went out, or the tag still collects after a deploy.",
      read: "Zero is common on a small site at quiet hours and means nothing on its own. A person who moved between pages counts under each one, so the page rows can add up to more than the total.",
      example:
        "Twenty minutes after a release email the card shows 14 on the site, with the download page at 9 and the home page at 6. That is 15 page rows for 14 people because one person visited both.",
    },
  },
  "traffic.channels": {
    summary:
      "Sessions by GA4's default channel group: the broad route people took to arrive, such as search, direct, referral or social.",
    detail: {
      what: "Where visits came from, in GA4's own buckets: Organic Search, Direct, Referral, Organic Social, Unassigned and so on. The top eight channels by sessions.",
      how: "GA4's sessions by sessionDefaultChannelGroup for the window, top eight, on the property's own day. GA4 places each session by the source and medium of the visit that started it, following its fixed rules, and what it can't place lands in Unassigned. Only visitors who accepted cookies are counted.",
      why: "It shows which kind of effort brings people: search content, word of mouth, social posts or links from other sites.",
      read: "On a guide and calculator site Organic Search should lead and grow. Direct covers typed and bookmarked visits but also links opened from apps that strip the referrer, like WhatsApp, Telegram or email, so a Direct spike often means a link was shared privately.",
      example:
        "Of 1,580 sessions, Organic Search with 920 is 58%, Direct with 410 is 26%, and Referral with 150 is about 9%.",
    },
  },
  "traffic.sourceMedium": {
    summary:
      "Sessions by the exact source and medium that started them, such as google / organic or (direct) / (none).",
    detail: {
      what: "The finer view behind Channels: which site or campaign sent each visit, and how. The top ten pairs by sessions.",
      how: "GA4's sessions by sessionSourceMedium for the window, top ten, on the property's own day. Source and medium come from utm_source and utm_medium on the link that started the session, or else from the referrer; with neither, GA4 writes (direct) / (none). Only visitors who accepted cookies are counted.",
      why: "It names the exact referrers, so you can see whether a forum post, a newsletter or a link you tagged actually brings people.",
      read: "google / organic should follow the trend of Search clicks, though it runs lower because GA4 only sees visitors who accepted cookies. Tag the links you share with utm_source and utm_medium, or they land in (direct) / (none) or under a bare referrer.",
      example:
        "If google / organic shows 880 sessions while Search Console shows 1,900 clicks for the same days, GA4 sees under half of what Google sends (880 ÷ 1,900 is about 46%). Most of the gap is visitors who didn't accept cookies or block Google Analytics.",
    },
  },
  "traffic.landingPages": {
    summary:
      "Sessions by the first page viewed in them: the pages people actually walk in through.",
    detail: {
      what: "The pages visits start on, as path plus any query string, top ten by sessions. English pages sit at the root and Spanish ones under /es, so the two versions of a page are separate rows.",
      how: "GA4's sessions by the landingPage dimension for the window, top ten, on the property's own day. A session with no page view of its own, for example one GA4 restarts after 30 minutes idle on the same page, shows as (not set). Only visitors who accepted cookies are counted.",
      why: "These pages make the first impression and carry the search traffic, so a better intro, a clearer calculator or a link to the next step pays off most here.",
      read: "Compare with Top pages: a page that leads here but trails there is one people arrive on and leave. A calculator path with a long query string is usually someone opening a shared result.",
      example:
        "If /es/herramientas/calculadora-tdee starts 240 of 1,580 sessions, about 15% of all visits begin on the Spanish TDEE calculator.",
    },
  },
  "traffic.pages": {
    summary:
      "Pageviews by page path, top ten, every view counted, with English and Spanish versions as separate rows.",
    detail: {
      what: "The most viewed pages in the window, by path without the query string. A page viewed twice in one visit counts twice.",
      how: "GA4's screenPageViews by pagePath for the window, top ten, on the property's own day. The path drops the query string, so every shared calculator result folds into its calculator's row. Only visitors who accepted cookies are counted.",
      why: "It shows where attention goes once people are on the site, which is where content and calculator improvements reach the most people.",
      read: "A page high here but low in Landing pages is reached by browsing, so internal links are doing their job. Compare each English path with its /es twin to see which language carries the page.",
      example:
        "If /tools/tdee-calculator has 310 views and /es/herramientas/calculadora-tdee has 520, the Spanish version carries 520 ÷ 830, about 63%, of that calculator's views.",
    },
  },
  "traffic.countries": {
    summary:
      "Active users by country, top ten, placed by GA4 from the visitor's IP address.",
    detail: {
      what: "Where the people who used the site were, by country. Someone who visited from two countries in the window counts in both.",
      how: "GA4's activeUsers by country for the window, top ten, on the property's own day. GA4 derives the country from the IP address, so a VPN can place people elsewhere, and visitors it can't place show as (not set). Only visitors who accepted cookies are counted.",
      why: "It tells you which audiences the English and Spanish content actually reaches, which guides the units, foods and examples to lead with.",
      read: "Rows can add up to a little more than Active users when people travel or use a VPN. A country that grows here but not in the Search tab's Countries is arriving from somewhere other than Google, worth a look in Source / medium.",
      example:
        "With 1,240 active users, Mexico at 620 is half the audience and the United States at 140 is about 11%.",
    },
  },
  "traffic.devices": {
    summary:
      "Active users by device type, mostly mobile, desktop or tablet, as GA4 reads it from the browser.",
    detail: {
      what: "What kind of device people used the site on, top five categories. In practice that is mobile, desktop and tablet, with the odd smart TV.",
      how: "GA4's activeUsers by deviceCategory for the window, on the property's own day, from the browser's user agent. Each browser is its own user, so a person on a phone and a laptop counts once in each row. Only visitors who accepted cookies are counted.",
      why: "It tells you which screen to design and test for first, and how large the phone audience the Android app can draw from is.",
      read: "A mobile share above 70% is common for traffic from search and messaging apps. When mobile dominates, phone layout and load speed matter more than anything on desktop.",
      example:
        "Mobile 930, desktop 290 and tablet 20 make up 1,240 active users, so 930 ÷ 1,240 = 75% are on phones.",
    },
  },
  "traffic.browsers": {
    summary:
      "Active users by browser, top eight, as GA4 identifies it from the user agent.",
    detail: {
      what: "Which browsers people used: Chrome, Safari, Samsung Internet, in-app browsers such as Android Webview, and so on.",
      how: "GA4's activeUsers by browser for the window, top eight, on the property's own day. A link opened inside an app such as Instagram, Facebook or a mail app usually shows as Android Webview or Safari (in-app), not as the app. Only visitors who accepted cookies are counted, and browsers that block trackers by default, such as Brave, barely appear.",
      why: "It tells you where to test before a release, and how many people meet the site inside another app's browser, where the APK download can't start and the page offers Open in Chrome instead.",
      read: "Chrome and Safari leading is normal. A growing Android Webview row means more people arrive from links inside apps, so the download and sign-in flows deserve a test there.",
      example:
        "Chrome 760, Safari 280 and Android Webview 95 out of 1,240 active users means about 8% opened the site inside another app's browser.",
    },
  },
  "traffic.newVsReturning": {
    summary:
      "Active users split by whether they had visited before, as GA4 decides it for each session.",
    detail: {
      what: "How many of the window's people were on a first visit (new) and how many had been here before (returning), plus (not set) when GA4 can't tell.",
      how: "GA4's activeUsers by the newVsReturning dimension for the window, on the property's own day. The label belongs to each session, so someone whose first visit and a return both fall inside the window counts in both rows, and the rows can add up to more than Active users. Only visitors who accepted cookies are counted, and clearing cookies turns a returning visitor into a new one.",
      why: "Returning people are the ones getting ongoing value: rechecking a calculator, coming back to a guide, following the roadmap. They are the audience most likely to make an account or install the app.",
      read: "Watch the returning row over time rather than its share in one window, since longer windows put more people in both rows. A returning count that grows month after month means the site has become a habit for some.",
      example:
        "New 1,010 and returning 360 against 1,240 active users adds up to 1,370, so about 130 people were new early in the window and came back later.",
    },
  },
} as const satisfies Record<`traffic.${string}`, Explainer>;
