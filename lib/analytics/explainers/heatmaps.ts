import type { Explainer } from "./types";

export const HEATMAPS_EXPLAINERS = {
  "heatmaps.map.click": {
    summary:
      "Where visitors clicked or tapped on this page, drawn as heat over the live page at the chosen device's size.",
    detail: {
      what: "Every click or tap PostHog recorded on the chosen page, from visitors whose browser window falls in the chosen device's width range, drawn as blobs from cool blue to hot red. Clicks on the header, menus and other fixed elements sit on their own layer, pinned to the screen, which the button under the map shows or hides.",
      how: "PostHog's heatmap records are read for the page in English and Spanish together on the production site, for the range's last 90 days at most, each day on UTC's clock (it starts at 6 pm Mexico City time). Clicks are grouped into spots about 1% of the screen width across and 16 px tall, counted as every click or as distinct visitors, and only the 5,000 busiest spots are kept. Colours are scaled to the 95th-percentile spot so one very busy button can't wash out the rest, and visitors who declined cookies and your own preview are never recorded.",
      why: "It shows what people actually reach for, so you can tell whether the page's main action gets the clicks or something else steals them. It is the quickest check after a layout change.",
      read: "Red is where clicks pile up and blue is a scattering; hovering a patch shows its clicks, how many different people made them and its share of all clicks. Heat on something that isn't a link or button means people expect it to do something. A main button that stays blue is being missed, often because it sits below the fold.",
      example:
        "Home on Desktop over 30 days shows 1,400 clicks across 620 spots, the reddest on the hero's main button. If 168 of those clicks were on the header and menu, the On fixed elements stat reads 12%.",
    },
  },
  "heatmaps.map.rageclick": {
    summary:
      "Spots where visitors clicked three or more times in a row, fast and in the same place, a sign of frustration.",
    detail: {
      what: "Rage clicks on the chosen page and device: places where someone clicked at least three times quickly in nearly the same spot. Each burst counts once, at the spot of its third click.",
      how: "PostHog's tracker flags a burst when three clicks land within about 30 px of each other with under a second between them, and those records are read for the page in English and Spanish, the chosen device and the range's last 90 days at most, each day on UTC's clock. They are grouped into spots about 1% of the width by 16 px, counted as bursts or as distinct visitors, with the 5,000 busiest spots kept. Visitors who declined cookies and your own preview are never recorded.",
      why: "A rage click usually means something looked clickable and didn't respond, or responded too slowly. A handful on one spot points straight at the element to fix.",
      read: "Anything above zero is worth a look, because a calm page has almost none. Several people raging on the same spot is a real problem; one person with many bursts may just be impatient, which the Unique visitors count tells apart.",
      example:
        "The TDEE calculator on Phone shows 14 rage clicks in 30 days, 11 of them on the activity level control. If Unique visitors shows 9 different people there, it isn't one impatient visitor but a control that feels unresponsive on touch.",
    },
  },
  "heatmaps.map.deadclick": {
    summary:
      "Clicks after which nothing on the page changed, which usually means something looked clickable but wasn't.",
    detail: {
      what: "Dead clicks on the chosen page and device: clicks that got no visible response. They are the clicks the note under the map describes, ones that changed nothing within a moment.",
      how: "PostHog's tracker counts a click as dead when the page didn't change within about 2.5 seconds and no scroll or text selection followed right away. The records are read for the page in English and Spanish, the chosen device and the range's last 90 days at most, each day on UTC's clock, grouped into spots about 1% of the width by 16 px and counted as clicks or distinct visitors, with the 5,000 busiest spots kept. Visitors who declined cookies and your own preview are never recorded.",
      why: "It finds the things people mistake for controls: a card that looks like a link, an icon, a heading, a number. Making them work, or look less clickable, removes small moments of confusion.",
      read: "A few dead clicks scattered over text are normal, since people click idly while they read. A cluster on one element is the signal, and a dead spot on a real button means it reacts too slowly or not at all.",
      example:
        "Guides on Desktop shows 60 dead clicks in 30 days, 25 of them on the same badge on one card. Those 25 are people expecting the badge to open the guide, so either make the whole card a link or make the badge look like plain text.",
    },
  },
  "heatmaps.map.mousemove": {
    summary:
      "Where the mouse pointer came to rest on this page, a rough guide to where attention lingers on a computer.",
    detail: {
      what: "Moves on the chosen page and device: each is a place where a visitor's pointer stopped for half a second. It is a mouse signal, so on phones and tablets, with no hovering pointer, the few moves mostly mirror taps.",
      how: "PostHog's tracker records the pointer's position once it has been still for half a second, so a long sweep across the page counts as one move where it stopped, not a trail. The records are read for the page in English and Spanish, the chosen device and the range's last 90 days at most, each day on UTC's clock, grouped into spots about 1% of the width by 16 px and counted as moves or distinct visitors, with the 5,000 busiest spots kept. Visitors who declined cookies and your own preview are never recorded.",
      why: "People often rest the pointer near what they are reading or weighing up, so it hints at attention beyond what gets clicked. It is most useful on reading-heavy pages on Desktop and Wide, such as guides and calculator explainers.",
      read: "Heat over a paragraph or a result means people dwell there, and a cold section may be skipped. Treat it as a hint, not proof, because many people park the mouse out of the way while they read.",
      example:
        "A guide on Desktop shows 2,300 moves in 30 days, most of the heat on the first two sections and little after the third. Before cutting the later sections, check the Scroll depth map: if half the visits never get there, they are unseen rather than ignored.",
    },
  },
  "heatmaps.map.scrolldepth": {
    summary:
      "How far down this page visits got, drawn as bands coloured by the share of visits that reached each depth.",
    detail: {
      what: "The page in 100 px bands from the top, each coloured by the share of visits whose deepest screen reached it, from red where all got there to blue where few did. Markers show how far 75%, 50% and 25% of visits got, and a line marks the chosen device's first screen.",
      how: "PostHog stores each page view's furthest scroll when the visitor opens another page or leaves, and the dashboard adds that visitor's screen height to get the bottom of the deepest screen shown, rounded down to 100 px. Readings are taken for the page in English and Spanish, the chosen device and the range's last 90 days at most, each day on UTC's clock. Visitors who declined cookies and your own preview are never recorded.",
      why: "It tells you whether the content lower on the page is ever seen, which decides where the important parts belong. A section few visits reach is a candidate to move up, shorten or cut.",
      read: "Red bands were seen by nearly every visit, and the colour cools as visits drop off. A sharp drop right after the first screen means the top doesn't invite a scroll, while a gentle fade is normal on a long guide.",
      example:
        "A guide on Phone with the 50% marker at 2,600 px and the 25% marker at 4,800 px means half the visits saw at least the first 2,600 px and fewer than a quarter got past 4,800 px. If the guide's key table starts at 5,000 px, most phone readers never see it.",
    },
  },
  "heatmaps.points.total": {
    summary:
      "How many interactions of this kind the map holds for the page, device and range, every repeat included.",
    detail: {
      what: "The number of clicks, rage clicks, dead clicks or moves on the chosen page and device, whichever the map shows. It appears with the count set to Every interaction, so one person clicking five times counts five.",
      how: "It adds up the counts of every spot the map draws: PostHog's heatmap records for the page in English and Spanish, the chosen device and the range's last 90 days at most, each day on UTC's clock. Records with no position are left out, and when the map hits its 5,000-spot cap the quietest spots and their counts are missing too. Visitors who declined cookies and your own preview are never in it.",
      why: "It tells you whether the map rests on enough data to trust. It also lets you compare the same page across ranges or devices.",
      read: "Under a few dozen, the heat is anecdote, since one or two visitors can paint the whole picture. In the hundreds, the patterns are worth acting on, and a jump after a change shows the change moved behaviour.",
      example:
        "Home on Desktop shows 1,400 total clicks in 30 days, about 47 a day. If the same page on Phone shows 3,100, most of the interaction happens on phones, so judge the layout there first.",
    },
  },
  "heatmaps.points.hottest": {
    summary:
      "How many different visitors interacted with the single busiest spot on the map.",
    detail: {
      what: "With the count set to Unique visitors, the number of different visitors behind the busiest spot on the map. A spot is a small patch about 1% of the screen width across and 16 px tall, so this is one precise place, not a whole button.",
      how: "Each spot counts the distinct PostHog visitor ids that clicked, raged, dead-clicked or rested the pointer there, from records for the page in English and Spanish, the chosen device and the range's last 90 days at most, each day on UTC's clock. The stat is the largest of those counts. Visitors who declined cookies and your own preview are never in it.",
      why: "It shows how widely shared the strongest habit on the page is, without one enthusiastic visitor inflating it. It is the number to quote when asking how many people use a given control.",
      read: "A big button spans many spots, so its real reach is larger than this number; hovering the heat shows the people in a somewhat larger patch. If the hottest spot has only one or two visitors, the range holds too little data to draw conclusions.",
      example:
        "The TDEE calculator on Phone shows 37 visitors at the hottest spot in 30 days, on the first preset. Hovering that preset might show 52 people, because taps land all over it and the stat sees only its busiest sliver.",
    },
  },
  "heatmaps.points.belowFold": {
    summary:
      "The share of interactions that landed below the visitor's first screen, on parts reached only by scrolling.",
    detail: {
      what: "Of the interactions on the page itself, not on fixed elements, the share that happened below the bottom of the visitor's first screen. The hint gives the median screen height across those interactions as the typical fold.",
      how: "Each interaction's distance from the top of the page is compared with that visitor's own window height, so a tall monitor has a lower fold than a laptop. Fixed elements such as the header are left out of both sides of the share, and it always counts interactions, even with Unique visitors chosen. It reads every record for the page in English and Spanish, the chosen device and the range's last 90 days at most, each day on UTC's clock, without the 5,000-spot cap.",
      why: "It tells you how much of the page's real use depends on scrolling. If the main action lives below the fold, this is how you know whether people find it.",
      read: "A low share means people act on what they see first, which is fine if the key controls are up there and a warning if they aren't. A high share on a page whose main button is at the top suggests people scroll past it looking for something else.",
      example:
        "A guide on Phone with 1,232 taps outside fixed elements, 308 of them below the fold, reads 25%. With the hint at 720 px, three quarters of the taps happen within the first 720 px of the page.",
    },
  },
  "heatmaps.points.fixed": {
    summary:
      "The share of interactions on parts of the page that stay put while scrolling, such as the header, menus and dialogs.",
    detail: {
      what: "How much of the activity on the map happened on fixed or sticky elements: the site header, its menus, pinned bars and any open dialog. These are drawn on their own layer, pinned to the screen, and the button under the map shows or hides them.",
      how: "PostHog marks each interaction whose target sits inside a fixed or sticky element and records its place on the screen rather than on the page. The stat adds up the counts of those spots and divides by the counts of every spot on the map, so it follows the count mode and covers only the 5,000 busiest spots when the cap is hit. Records come from the page in English and Spanish, the chosen device and the range's last 90 days at most, each day on UTC's clock.",
      why: "It separates navigation from engagement: clicks on the header are people moving on or looking around, clicks on the page are people using it. A page that gets mostly header clicks isn't holding attention.",
      read: "Some share is normal on every page, since the menu is how people get around. A high share on a calculator or guide means visitors head elsewhere instead of using the content, and a rise after a menu change is worth a look.",
      example:
        "Home on Desktop shows 1,400 clicks, 168 of them on the header and menu, so the stat reads 12%. On the Download page, 60% would mean most visitors use it only to navigate away instead of downloading.",
    },
  },
  "heatmaps.points.spots": {
    summary:
      "How many separate places on the page received at least one interaction on this map.",
    detail: {
      what: "The number of distinct spots on the map, each a small patch about 1% of the screen width across and 16 px tall. Fixed elements and the page are counted apart, so the same screen position on the header and on the page makes two spots.",
      how: "PostHog's records for the page in English and Spanish, the chosen device and the range's last 90 days at most, each day on UTC's clock, are grouped by spot and the groups are counted. At most 5,000 are kept, the busiest first, and the hint The busiest only appears when that cap is reached.",
      why: "It shows how scattered the activity is: many spots with a few interactions each is exploration, few spots with many each is a page everyone uses the same way. It also tells you when the cap has cut the map off.",
      read: "Read it against the total: 1,400 clicks over 1,300 spots is scattered, while 1,400 over 200 is concentrated. At 5,000 the quietest spots aren't drawn, so the total and the share on fixed elements cover only the busiest spots.",
      example:
        "Home on Desktop with 1,400 clicks over 620 spots averages about 2.3 clicks a spot. The same page on Movement can reach the 5,000 cap, because every resting place of the pointer lands somewhere new.",
    },
  },
  "heatmaps.scroll.visits": {
    summary:
      "How many page visits left a scroll-depth reading for this page and device in the range.",
    detail: {
      what: "The number of visits to the page on the chosen device that left a scroll-depth reading; with Unique visitors chosen it is labelled Visitors. Every other scroll-depth figure is a share of it.",
      how: "PostHog stores one reading per page view when the visitor opens another page or leaves, and the dashboard counts them for the page in English and Spanish, the chosen device and the range's last 90 days at most, each day on UTC's clock. With Unique visitors, each depth counts distinct visitors and the depths are added up, so someone who came back and stopped at two different depths counts twice. Visitors who declined cookies and your own preview are never in it.",
      why: "It tells you how much weight the scroll-depth percentages can bear. It is also a rough count of how often the page is read on that device.",
      read: "Under about 30 visits, one reader can move a marker by hundreds of pixels, so treat the depths as rough. A visit is counted once it ends, so the newest visits may not be in yet.",
      example:
        "A guide on Phone with 240 visits in 30 days averages 8 phone readings a day. If Desktop shows 60 for the same guide, phones bring four fifths of its readers and the phone map is the one to design for.",
    },
  },
  "heatmaps.scroll.half": {
    summary:
      "How far down the page at least half of the visits got, in pixels from the top.",
    detail: {
      what: "The typical reading depth: how far down the page, in CSS pixels from the top, at least half of the visits showed on screen. It matches the 50% marker on the map.",
      how: "Each visit's depth is the bottom of the deepest screen it showed, rounded down to 100 px, and the stat is the bottom of the deepest 100 px band at least half the visits reached, so it can read up to 100 px deeper than the exact midpoint. Visits come from the page in English and Spanish, the chosen device and the range's last 90 days at most, each day on UTC's clock.",
      why: "It tells you where the typical visit ends, which is where the most important content should already have appeared. It is the one number to compare before and after shortening or reordering a page.",
      read: "A value close to one screen's height means half the visits barely scrolled. A value that rises after an edit means the new opening pulls more people down the page.",
      example:
        "If 100 of 200 phone visits showed the page down to at least 2,400 px but only 90 got to 2,500 px, the stat reads 2,500. On a phone screen of about 750 px, that is a little over three screens.",
    },
  },
  "heatmaps.scroll.pastFirst": {
    summary:
      "The share of visits whose deepest screen went below the chosen device's first-screen height.",
    detail: {
      what: "The share of visits that showed anything below the first screen of the chosen device: 844 px for Phone, 1,024 for Tablet, 800 for Desktop and 1,080 for Wide. The hint names the height used.",
      how: "A visit counts when the bottom of its deepest screen, rounded down to 100 px, lies below that height, out of every visit with a reading for the page in English and Spanish, the chosen device and the range's last 90 days at most. The height is the device's reference screen, not each visitor's own window, so a window taller than it counts without scrolling and a shorter one needs a short scroll before it counts.",
      why: "It is the plainest measure of whether the top of the page persuades people to keep going. If most visits never scroll, everything below the first screen works only for a minority.",
      read: "On a long guide most visits should scroll, so a low share means the opening doesn't hold readers. On a short page like Download, a low share is fine as long as the main button sits on the first screen.",
      example:
        "A guide on Desktop with 200 visits, 130 of them deeper than 800 px, reads 65%. The other 70 visits, 35%, left having seen only the first screen.",
    },
  },
  "heatmaps.scroll.deepest": {
    summary:
      "The furthest down the page any single visit got, in pixels from the top.",
    detail: {
      what: "The deepest point any visit showed on screen, in CSS pixels from the top of the page. It is also where the scroll-depth bands on the map end.",
      how: "It takes the single deepest visit's screen bottom, rounded down to 100 px, and adds one 100 px band, so it reads up to 100 px past the true point. Visits come from the page in English and Spanish, the chosen device and the range's last 90 days at most, each day on UTC's clock.",
      why: "It tells you whether anyone reaches the end of the page, and roughly how long the page is on that device. Pages grow longer on narrow screens, so the same page reads deeper on Phone than on Desktop.",
      read: "A value near the page's full length means at least one visit read to the end; the 50% and 25% markers show how many came close. One reader is enough to set it, so it says nothing about how common that is.",
      example:
        "A guide on Phone reading 9,300 px with the 25% marker at 4,800 px means at least one visit got to about 9,300 px. Fewer than a quarter of the visits got past 4,800 px, so that one is far from typical.",
    },
  },
  "heatmaps.activity": {
    summary:
      "Page views across the whole site by weekday and hour, on Mexico City time, over the full range.",
    detail: {
      what: "A grid of seven weekdays by 24 hours showing when the site gets used, every page in both languages together. Each cell holds the page views in that hour of that weekday across the whole range, or distinct visitors with Unique visitors chosen.",
      how: "PostHog's page views are counted by the weekday and hour they happened on Mexico City time, for every day of the range; the grid ignores the page and device controls and the map's 90-day limit. With Unique visitors, a cell counts each person once however many weeks they came back at that hour, so the cells don't add up to the range's visitors. Only visitors who accepted cookies are tracked, and your own visits count too if you accepted them.",
      why: "It shows when your audience is around, which is when to publish a guide or announce a release. It also shows which hours are quiet enough for risky changes.",
      read: "The colour runs from the quietest hour to the busiest, and grey cells had nothing at all. Look for bands rather than single cells, because at tens of visitors a day one busy visitor can light up an hour alone.",
      example:
        "In a 30-day range with four Tuesdays, a Tuesday 20:00 cell of 60 page views means about 15 each Tuesday evening. If weekday evenings glow and mornings stay pale, a guide published at 19:00 meets more readers than one published at 9:00.",
    },
  },
  "heatmaps.calendar": {
    summary:
      "Page views across the whole site for each day of the range, on Mexico City time, shaded against the busiest day.",
    detail: {
      what: "A calendar with one square per day of the range, a column per week and Monday at the top, coloured by the day's page views for the whole site. With Unique visitors chosen it counts distinct visitors per day instead.",
      how: "PostHog's page views are counted per Mexico City calendar day across the whole range, every page in both languages, and days with none show as grey. The shade has four steps against the busiest day, so a day with any traffic is never blank. It ignores the page and device controls and the map's 90-day limit, and only visitors who accepted cookies are tracked.",
      why: "It shows streaks and one-off spikes at a glance: a launch, a mention somewhere, a quiet holiday week. It lets you match a jump to the day something happened.",
      read: "Even shades day after day mean a steady audience, and a single bright square is a spike worth tracing to its source in Traffic. A run of grey days in the middle of the range usually means tracking stopped, not that nobody came.",
      example:
        "If the busiest day had 180 page views, a day with 50 sits in the second of four shades, because 50 falls between a quarter and half of 180. A release day at 180 against a usual 40–60 stands out as the one bright square.",
    },
  },
} as const satisfies Record<`heatmaps.${string}`, Explainer>;
