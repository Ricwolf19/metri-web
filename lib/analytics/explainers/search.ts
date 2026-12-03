import type { Explainer } from "./types";

export const SEARCH_EXPLAINERS = {
  "search.clicks": {
    summary:
      "Clicks from Google's web search results to the site in the window, final data only, counted on Pacific time days.",
    detail: {
      what: "How many times someone clicked a Metri result in Google's web search, any page, either language. Clicks from Google Images, Video, News and Discover are not included.",
      how: "Search Console's Search Analytics total for the window, search type web and final data only, so the window slides back about three days to end on the last finished day and keeps its length. Days are Pacific time, as Search Console counts them, and the answer is cached for about an hour. Unlike the query tables, this total includes the rare queries Google keeps private.",
      why: "It is the traffic Google search actually delivers, counted by Google whether or not the visitor accepted cookies, so it is the most complete count of search visitors.",
      read: "Clicks run higher than google / organic sessions on the Traffic tab because GA4 only sees visitors who accepted cookies. A drop with steady Impressions means fewer people chose Metri's results; a drop in both means fewer searches or lower rankings.",
      example:
        "Asking for the last 30 days on Dec 1 shows Oct 30 – Nov 28. 1,900 clicks in those 30 days is about 63 a day.",
    },
  },
  "search.impressions": {
    summary:
      "Times a link to the site appeared in Google's web search results in the window, whether or not anyone clicked.",
    detail: {
      what: "How often Google showed a Metri result to someone searching. A search counts once even if two Metri pages appeared in it.",
      how: "Search Console's total for the window, search type web, final data only, over the window slid back about three days, on Pacific time days. Google counts an impression when the result is on the results page the person loaded, usually without needing to be scrolled into view. This total includes queries too rare for Google to list in Top queries.",
      why: "It measures visibility before clicks: new guides and better rankings show up here first, often weeks before they bring many clicks.",
      read: "Rising impressions with flat clicks usually means new rankings on page two or deeper, which Striking distance lists. Falling impressions mean fewer searches or lost rankings; Average position tells the two apart.",
      example:
        "52,000 impressions and 1,900 clicks over 30 days means Google showed Metri about 1,700 times a day, and about 1 showing in 27 became a click.",
    },
  },
  "search.ctr": {
    summary:
      "Clicks divided by impressions for the whole window: how often a Metri result that Google showed was clicked.",
    detail: {
      what: "The share of Google showings that turned into a visit, across every query and page together.",
      how: "Search Console's own click-through rate for the window's total, search type web, final data only, over the window slid back about three days, on Pacific time days. It is total clicks over total impressions, so a busy query weighs more than a rare one.",
      why: "It reflects how attractive the results are: titles, descriptions and how high they rank all move it.",
      read: "Site-wide CTR falls when impressions grow faster on page two and beyond, even if nothing got worse, so read it next to Average position. For a fix-it list per query, see Seen, not clicked.",
      example:
        "1,900 clicks from 52,000 impressions is 1,900 ÷ 52,000, about 3.7%.",
    },
  },
  "search.position": {
    summary:
      "Where the site's highest result sat on Google's results page, averaged over every impression in the window.",
    detail: {
      what: "The average rank of Metri's best result in each search: 1 is the top result, and 10 is about the end of the first page. Lower is better.",
      how: "Search Console's average position for the window's total, search type web, final data only, over the window slid back about three days, on Pacific time days. For each impression Google takes the topmost Metri result's position and averages them, so many deep rankings on rare searches push the number up (worse) even while page-one rankings hold. With no impressions the card shows a dash.",
      why: "It is the quickest single signal of ranking health, and it explains CTR: results lower on the page get clicked far less.",
      read: "A rising number means worse rankings or, often, new rankings far down for new queries, which is not bad news, so check Impressions and Striking distance before reacting. Treat it as a trend, not a rank any one page holds.",
      example:
        "If 40,000 impressions sat at position 9 and 12,000 at position 45, the average is (40,000 × 9 + 12,000 × 45) ÷ 52,000, about 17.3.",
    },
  },
  "search.daily": {
    summary:
      "Clicks, impressions, CTR and average position for each Pacific time day of the window, final data only.",
    detail: {
      what: "One line per measure, one point per day. Above the line: the window's total for Clicks and Impressions and an average for CTR and Position; below it, the peak day on every tab but Position.",
      how: "One Search Console query by date, search type web, final data only, over the window slid back about three days to the last finished day, with days that have no row drawn as zero. On Position, a day without impressions repeats the last known position instead of diving to zero. The CTR and Position averages are plain means of the daily values that leave out days at zero, so they don't match the CTR and Average position stats, which weigh every impression.",
      why: "It ties changes in search to dates, so you can see whether a new guide, a title rewrite or a Google update moved anything.",
      read: "Search changes build over weeks, so judge one by the level a week or two later, not the next day. Impressions climbing while the Position number grows is usually new, deeper rankings, not a loss.",
      example:
        "A weekday with 90 clicks from 2,000 impressions (4.5%) and a Sunday with 20 from 1,000 (2.0%) average 3.25% as days. Together they are 110 ÷ 3,000, about 3.7%, which is what the CTR stat would say.",
    },
  },
  "search.queries": {
    summary:
      "The searches that brought the most clicks in the window, top 15, with impressions, CTR and average position for each.",
    detail: {
      what: "The words people typed into Google before clicking a Metri result, ranked by clicks and then impressions. Each row shows that query's clicks, impressions, CTR and average position.",
      how: "Search Console's query breakdown, search type web, final data only, over the window slid back about three days on Pacific time days: up to 1,000 queries are read, highest clicks first, and the 15 with the most clicks are shown. Queries too rare to show, which Google withholds for privacy, are missing, so the rows add up to less than the totals. The same 1,000 rows feed Seen, not clicked and Striking distance.",
      why: "It shows what people actually want from the site, in their own words and language, which is what titles, headings and new guides should answer.",
      read: "Many impressions with few clicks is a title or snippet problem; many impressions at a poor position is a content gap. Spanish and English wordings of the same need are separate rows, so add them up when judging a topic.",
      example:
        "If the query calculadora tdee has 140 clicks from 2,300 impressions at position 4.1, its CTR is 140 ÷ 2,300, about 6.1%, right around what a fourth or fifth place usually earns.",
    },
  },
  "search.underperforming": {
    summary:
      "Page-one queries clicked less than half as often as their position usually earns, with the clicks the gap costs.",
    detail: {
      what: "Up to ten queries where Metri already ranks on page one but people rarely choose it. Missed is how many more clicks the query would have had at a typical click-through rate for its position.",
      how: "From the same up-to-1,000 queries as Top queries, it keeps those with at least 20 impressions, an average position of 10.5 or better, and a CTR under half of a rough curve (28% around position 1, 15% around 2, 10% around 3, 6% for 4–5, 3% for 6–10). Missed is impressions times the curve's rate minus actual clicks, and the list is sorted by Missed. The curve is a public rule of thumb for ranking opportunities, not a forecast.",
      why: "These are the cheapest clicks to win: the ranking is already there, so a clearer title and meta description can lift traffic without new content.",
      read: "A row usually means the title or snippet doesn't match what the searcher wanted, or a richer result above it takes the clicks. Rewrite the title and description of the page that ranks and check again a few weeks later; an empty list is good news.",
      example:
        "A query at position 4.2 with 300 impressions and 2 clicks has a 0.7% CTR, under half the 6% expected there. It is listed with Missed = 300 × 6% − 2 = 16.",
    },
  },
  "search.striking": {
    summary:
      "Queries ranking between 8 and 20, at the foot of page one or just past it, where a stronger page could climb into the clicks.",
    detail: {
      what: "Up to ten queries with an average position from 8 to 20 and at least 5 impressions, the most seen first. At #3 is how many more clicks the same impressions would bring if the result ranked third.",
      how: "From the same up-to-1,000 queries as Top queries, it keeps positions 8–20 with 5 or more impressions and sorts by impressions, then by the better position. At #3 is impressions times 10%, a rough click-through rate for third place, minus the clicks already earned, never below zero.",
      why: "Google already connects these pages with the query, so a few improvements can move them from barely seen to a spot that earns clicks. It is the best list for choosing what to improve or expand next.",
      read: "Open the page that ranks for each query and make sure it answers it directly: the query in a heading, a clearer section, links to it from related guides. At #3 is a ceiling for sorting the list, not a forecast.",
      example:
        "A query at position 12.4 with 180 impressions and 1 click shows At #3 of 180 × 10% − 1 = 17 more clicks over the same window.",
    },
  },
  "search.pages": {
    summary:
      "The 25 URLs that earned the most clicks from Google web search in the window, with impressions, CTR and position.",
    detail: {
      what: "Which pages Google sends people to, ranked by clicks, with each page's impressions, CTR and its own average position. A URL on the site's own address shows as its path; any other address keeps its host.",
      how: "Search Console's page breakdown, search type web, final data only, over the window slid back about three days on Pacific time days, top 25 by clicks. It counts per page, so a search showing two Metri pages gives each an impression, and the rows can add up to more impressions than the total. A URL on the site's canonical origin (https://metrifitness.com by default) shows as its path with any query string and #fragment kept, and one on another host or protocol (www.metrifitness.com, http://) keeps its host, because Search Console reports each address separately and a domain property covers them all.",
      why: "It shows which pages carry the search traffic, so you know which ones to keep accurate and current, and where links to the app or the roadmap reach the most people.",
      read: "The same page can appear more than once: with a #fragment when Google showed a jump link to one of its sections, or with its host when Google reached it on www or http, so add their clicks for the page's full total. A row on another host that gets clicks means Google is showing a non-canonical address; check that it redirects to the canonical one.",
      example:
        "If /es/docs/tdee has 140 clicks and /es/docs/tdee#de-la-bmr-al-tdee another 12, the guide earned 152 clicks, 12 of them through a jump link to that section.",
    },
  },
  "search.countries": {
    summary:
      "Clicks from Google web search by the searcher's country, top ten, with impressions and average position for each.",
    detail: {
      what: "Where the people searching were, ranked by clicks. Each country is its three-letter code (MEX, USA, ESP), with its impressions and average position on the second line.",
      how: "Search Console's country breakdown, search type web, final data only, over the window slid back about three days on Pacific time days, the ten countries with the most clicks. Google names each country by its ISO 3166 three-letter code, shown here in capitals.",
      why: "It shows which markets Google search reaches, including countries where Metri appears often but rarely gets clicked.",
      read: "Compare position across countries: many impressions at a poor position is a market where the content ranks weakly. These rows don't have to match GA4's Countries, which counts visitors from every source and only those who accepted cookies.",
      example:
        "MEX with 960 clicks from 21,400 impressions at position 12.8 has a 4.5% CTR, while USA with 140 clicks from 9,800 impressions at 24.6 has 1.4%.",
    },
  },
  "search.devices": {
    summary:
      "Clicks from Google web search by device, mobile, desktop or tablet, with impressions and CTR for each.",
    detail: {
      what: "What people searched on before clicking a Metri result, with each device's impressions and click-through rate on the second line.",
      how: "Search Console's device breakdown, search type web, final data only, over the window slid back about three days on Pacific time days: up to the three device types Google reports. CTR is that device's clicks over its impressions.",
      why: "Google ranks and lays out results differently on phones and computers, so it shows where the search audience is and which screen a result has to win on.",
      read: "When mobile clicks dominate, how a title and description read when cut short on a phone decides most of the search traffic. A large CTR gap between devices at similar positions is worth a look at those snippets.",
      example:
        "Mobile with 1,500 clicks from 39,000 impressions is 3.8% CTR and desktop with 380 from 12,200 is 3.1%. Phones bring 1,500 of 1,900 search clicks, about 79%.",
    },
  },
  "search.sitemaps": {
    summary:
      "The sitemaps Search Console has on file for the site, with their status, URL count and when Google last read them.",
    detail: {
      what: "Each sitemap submitted for the property, with its status (Errors with their count, Pending, Warnings or OK), how many URLs it lists, when Google last read it and when it was submitted. A sitemap index is marked as one.",
      how: "Search Console's sitemaps list, cached for about an hour and independent of the date range, with dates shown in Mexico City time. The URL count is what Google read from the file, not how many are indexed; Index coverage below answers that per URL. Status shows the worst of what Google reports: errors first, then pending, then warnings.",
      why: "The sitemap is how Google learns every calculator and guide in both languages, so an error here slows new pages into search.",
      read: "OK with a recent Last read is the healthy state. Errors mean Google can't fetch or parse the file, so open it in Search Console for the details. A URL count well below the site's page count means pages are missing from the sitemap.",
      example:
        "/sitemap.xml showing OK with 126 URLs is what a site of 63 pages should list: each page once in English and once in Spanish.",
    },
  },
  "search.coverage": {
    summary:
      "Google's index status for every URL in the sitemap, from URL Inspection, grouped like Search Console's Page indexing report.",
    detail: {
      what: "How many of the sitemap's URLs Google has indexed, then those URLs grouped by Google's own coverage state (Submitted and indexed, Crawled - currently not indexed and so on), the largest group first. Expand a group to see each URL with how long ago Google last crawled it, and a note when Google picked another canonical than ours.",
      how: "Every URL in the site's sitemap, English and Spanish, goes through Search Console's URL Inspection five at a time, and each answer is kept for about a day, so a full pass costs one of the 2,000 daily inspections per URL per day. A URL counts as indexed when Google's verdict is a pass, a group's dot is green only when all of its URLs pass, and URLs Google didn't answer for are counted as didn't answer, not as unindexed. It reflects Google's last crawl, not a live test, and ignores the date range.",
      why: "It answers, URL by URL, whether each calculator and guide can show up in Google at all, which nothing else on this tab does.",
      read: "Discovered or Crawled - currently not indexed means Google knows the page but hasn't judged it worth indexing yet, which is common for new or thin pages and usually improves with time and stronger internal links. Google picked another canonical means Google treats the URL as a duplicate of another address, so check the page's canonical and hreflang tags.",
      example:
        "118 of 126 indexed · 3 didn't answer means 118 URLs pass, 3 are unknown this time, and 126 − 118 − 3 = 5 are known not to be indexed. Expand the groups without a green dot to see which.",
    },
  },
} as const satisfies Record<`search.${string}`, Explainer>;
