import { CALC_AUTHOR } from "@/lib/calculators/sources";

/** A cited reference. `text` is the human-readable citation (same in every
 * locale); `url` is optional and only set when a stable canonical page exists. */
type Citation = { text: string; url?: string };

/** Author/reviewer shown on docs — shared with the calculators so the site has a
 * single, consistent byline. Edit in `lib/calculators/sources.ts`. */
export const DOC_AUTHOR = CALC_AUTHOR;

/** ISO date of the last knowledge-base review. Bump when you revise articles. */
export const DOC_LAST_REVIEWED = "2026-12-03";

/**
 * Docs whose subject is health/nutrition/recovery (YMYL). These render a
 * `MedicalWebPage` (instead of `Article`) with author/reviewer + lastReviewed,
 * which is what Google's Quality Rater Guidelines expect for such topics. Pure
 * training/technique articles stay `Article`.
 */
export const HEALTH_DOCS: ReadonlySet<string> = new Set<string>([
  "bmi-healthy-weight",
  "bmr-tdee-guide",
  "body-fat-guide",
  "ffmi-guide",
  "hydration",
  "hydration-calculator-guide",
  "macros",
  "macros-calculator-guide",
  "tdee",
  "personalizing-your-diet",
  "sleep",
  "supplements",
  "choosing-your-phase",
  "breaking-a-plateau",
  "tracking-food",
  "food-swaps",
  "diet-quality",
  "fat-loss-myths",
  "weight-tracking",
  "reading-your-numbers",
  "cardio-and-neat",
  "adaptive-thermogenesis",
  "insulin-sensitivity",
  "sleep-quality",
  "somatotypes",
  "why-training-matters",
  "training-for-women",
]);

/**
 * Peer-reviewed / authoritative sources per article, keyed by slug (EN and ES
 * share slugs). Text-only by design — a wrong link is worse than none. Articles
 * without an entry simply render no sources section (intro/glossary pages).
 */
export const DOC_SOURCES: Record<string, Citation[]> = {
  "bmi-healthy-weight": [
    {
      text: "World Health Organization. Body mass index (BMI) and classification of overweight and obesity.",
    },
    {
      text: "Nuttall FQ. Body mass index: obesity, BMI, and health: a critical review. Nutr Today. 2015;50(3):117-128.",
    },
  ],
  "bmr-tdee-guide": [
    {
      text: "Mifflin MD, St Jeor ST, et al. A new predictive equation for resting energy expenditure in healthy individuals. Am J Clin Nutr. 1990;51(2):241-247.",
    },
    {
      text: "Harris JA, Benedict FG. A biometric study of human basal metabolism. Proc Natl Acad Sci. 1918;4(12):370-373.",
    },
  ],
  "body-fat-guide": [
    {
      text: "Jackson AS, Pollock ML. Generalized equations for predicting body density of men. Br J Nutr. 1978;40(3):497-504.",
    },
    {
      text: "Hodgdon JA, Beckett MB. Prediction of percent body fat for U.S. Navy men and women from body circumferences and height. Naval Health Research Center; 1984.",
    },
  ],
  "ffmi-guide": [
    {
      text: "Kouri EM, Pope HG, Katz DL, Oliva P. Fat-free mass index in users and nonusers of anabolic-androgenic steroids. Clin J Sport Med. 1995;5(4):223-228.",
    },
    {
      text: "Kudsk KA, Munoz-Del-Rio A, Busch RA, Kight CE, Schoeller DA. Stratification of fat-free mass index percentiles for body composition based on National Health and Nutrition Examination Survey III bioelectric impedance data. JPEN J Parenter Enteral Nutr. 2017;41(2):249-257.",
    },
    {
      text: "Harty PS, Zabriskie HA, Stecker RA, et al. Upper and lower thresholds of fat-free mass index in a large cohort of female collegiate athletes. J Sports Sci. 2019;37(20):2381-2388.",
    },
  ],
  hydration: [
    {
      text: "EFSA Panel on Dietetic Products, Nutrition and Allergies. Scientific opinion on dietary reference values for water. EFSA Journal. 2010;8(3):1459.",
    },
    {
      text: "Institute of Medicine. Dietary Reference Intakes for Water, Potassium, Sodium, Chloride, and Sulfate. National Academies Press; 2004.",
    },
    {
      text: "Paluch AE, Bajpai S, Bassett DR, et al. Daily steps and all-cause mortality: a meta-analysis of 15 international cohorts. Lancet Public Health. 2022;7(3):e219-e228.",
    },
  ],
  "hydration-calculator-guide": [
    {
      text: "EFSA Panel on Dietetic Products, Nutrition and Allergies. Scientific opinion on dietary reference values for water. EFSA Journal. 2010;8(3):1459.",
    },
    {
      text: "Sawka MN, et al. American College of Sports Medicine position stand: exercise and fluid replacement. Med Sci Sports Exerc. 2007;39(2):377-390.",
    },
  ],
  macros: [
    {
      text: "Institute of Medicine. Dietary Reference Intakes: Acceptable Macronutrient Distribution Ranges (AMDR). National Academies Press; 2005.",
    },
    {
      text: "Jäger R, et al. International Society of Sports Nutrition position stand: protein and exercise. J Int Soc Sports Nutr. 2017;14:20.",
    },
    {
      text: "Morton RW, Murphy KT, McKellar SR, et al. A systematic review, meta-analysis and meta-regression of the effect of protein supplementation on resistance training-induced gains in muscle mass and strength in healthy adults. Br J Sports Med. 2018;52(6):376-384.",
    },
  ],
  "macros-calculator-guide": [
    {
      text: "Institute of Medicine. Dietary Reference Intakes: Acceptable Macronutrient Distribution Ranges (AMDR). National Academies Press; 2005.",
    },
    {
      text: "Helms ER, Aragon AA, Fitschen PJ. Evidence-based recommendations for natural bodybuilding contest preparation: nutrition and supplementation. J Int Soc Sports Nutr. 2014;11:20.",
    },
  ],
  tdee: [
    {
      text: "Mifflin MD, St Jeor ST, et al. A new predictive equation for resting energy expenditure in healthy individuals. Am J Clin Nutr. 1990;51(2):241-247.",
    },
    {
      text: "Frankenfield D, Roth-Yousey L, Compher C. Comparison of predictive equations for resting metabolic rate in healthy nonobese and obese adults: a systematic review. J Am Diet Assoc. 2005;105(5):775-789.",
    },
  ],
  "personalizing-your-diet": [
    {
      text: "Helms ER, Aragon AA, Fitschen PJ. Evidence-based recommendations for natural bodybuilding contest preparation: nutrition and supplementation. J Int Soc Sports Nutr. 2014;11:20.",
    },
    {
      text: "Aragon AA, Schoenfeld BJ. Nutrient timing revisited: is there a post-exercise anabolic window? J Int Soc Sports Nutr. 2013;10:5.",
    },
  ],
  sleep: [
    {
      text: "Watson AM. Sleep and athletic performance. Curr Sports Med Rep. 2017;16(6):413-418.",
    },
    {
      text: "Watson NF, et al. Recommended amount of sleep for a healthy adult: AASM and Sleep Research Society consensus statement. Sleep. 2015;38(6):843-844.",
    },
  ],
  supplements: [
    {
      text: "Maughan RJ, et al. IOC consensus statement: dietary supplements and the high-performance athlete. Br J Sports Med. 2018;52(7):439-455.",
    },
    {
      text: "Kerksick CM, et al. ISSN exercise & sports nutrition review update: research & recommendations. J Int Soc Sports Nutr. 2018;15:38.",
    },
    {
      text: "Kreider RB, Kalman DS, Antonio J, et al. International Society of Sports Nutrition position stand: safety and efficacy of creatine supplementation in exercise, sport, and medicine. J Int Soc Sports Nutr. 2017;14:18.",
    },
    {
      text: "Guest NS, VanDusseldorp TA, Nelson MT, et al. International Society of Sports Nutrition position stand: caffeine and exercise performance. J Int Soc Sports Nutr. 2021;18(1):1.",
    },
    {
      text: "Ferracioli-Oda E, Qawasmi A, Bloch MH. Meta-analysis: melatonin for the treatment of primary sleep disorders. PLoS One. 2013;8(5):e63773.",
    },
  ],
  "one-rep-max-guide": [
    {
      text: "Brzycki M. Strength testing—predicting a one-rep max from reps-to-fatigue. JOPERD. 1993;64(1):88-90.",
    },
    {
      text: "Epley B. Poundage chart. Boyd Epley Workout. Lincoln, NE; 1985.",
    },
  ],
  "progressive-overload": [
    {
      text: "American College of Sports Medicine. Position stand: progression models in resistance training for healthy adults. Med Sci Sports Exerc. 2009;41(3):687-708.",
    },
    {
      text: "Schoenfeld BJ, Ogborn D, Krieger JW. Dose-response relationship between weekly resistance training volume and increases in muscle mass: a systematic review and meta-analysis. J Sports Sci. 2017;35(11):1073-1082.",
    },
  ],
  "volume-frequency": [
    {
      text: "Schoenfeld BJ, Ogborn D, Krieger JW. Effects of resistance training frequency on measures of muscle hypertrophy: a systematic review and meta-analysis. Sports Med. 2016;46(11):1689-1697.",
    },
    {
      text: "Schoenfeld BJ, Ogborn D, Krieger JW. Dose-response relationship between weekly resistance training volume and increases in muscle mass. J Sports Sci. 2017;35(11):1073-1082.",
    },
    {
      text: "Schoenfeld BJ, Pope ZK, Benik FM, et al. Longer interset rest periods enhance muscle strength and hypertrophy in resistance-trained men. J Strength Cond Res. 2016;30(7):1805-1812.",
    },
  ],
  "training-intensity": [
    {
      text: "Schoenfeld BJ, et al. Strength and hypertrophy adaptations between low- vs. high-load resistance training. J Strength Cond Res. 2017;31(12):3508-3523.",
    },
    {
      text: "Refalo MC, Helms ER, Trexler ET, Hamilton DL, Fyfe JJ. Influence of resistance training proximity-to-failure on skeletal muscle hypertrophy: a systematic review with meta-analysis. Sports Med. 2023;53(3):649-665.",
    },
  ],
  "warm-up-sets": [
    {
      text: "Ribeiro B, et al. The role of specific warm-up during bench press and squat exercises: a novel approach. Int J Environ Res Public Health. 2020;17(18):6882.",
    },
    {
      text: "Enes A, et al. Warming up to improved performance? Effects of different specific warm-up protocols on neuromuscular performance in trained individuals. Sports Med Health Sci. 2026;8(6):691-697.",
    },
    {
      text: "Ribeiro AS, Romanzini M, Schoenfeld BJ, Souza MF, Avelar A, Cyrino ES. Effect of different warm-up procedures on the performance of resistance training exercises. Percept Mot Skills. 2014;119(1):133-145.",
    },
    {
      text: "Iversen VM, Norum M, Schoenfeld BJ, Fimland MS. No time to lift? Designing time-efficient training programs for strength and hypertrophy: a narrative review. Sports Med. 2021;51(10):2079-2095.",
    },
    {
      text: "Behm DG, Blazevich AJ, Kay AD, McHugh M. Acute effects of muscle stretching on physical performance, range of motion, and injury incidence in healthy active individuals: a systematic review. Appl Physiol Nutr Metab. 2016;41(1):1-11.",
    },
  ],
  "set-types": [
    {
      text: "Cowley N, Nicholson V, Timmins R, Munteanu G, Weakley J. The effects of advanced resistance training prescription methods on strength, power, hypertrophy, and performance adaptations in healthy adults: a systematic review and Bayesian network meta-analysis. Sports Med. 2026;56(8):1955-1977.",
    },
    {
      text: "Zhang X, Weakley J, Li H, Li Z, García-Ramos A. Superset versus traditional resistance training prescriptions: a systematic review and meta-analysis exploring acute and chronic effects on mechanical, metabolic, and perceptual variables. Sports Med. 2025;55(4):953-975.",
    },
    {
      text: "Sødal LK, Kristiansen E, Larsen S, van den Tillaar R. Effects of drop sets on skeletal muscle hypertrophy: a systematic review and meta-analysis. Sports Med Open. 2023;9:66.",
    },
    {
      text: "Prestes J, et al. Strength and muscular adaptations after 6 weeks of rest-pause vs. traditional multiple-sets resistance training in trained subjects. J Strength Cond Res. 2019;33(7S):S113-S121.",
    },
    {
      text: "Enes A, et al. Rest-pause and drop-set training elicit similar strength and hypertrophy adaptations compared with traditional sets in resistance-trained males. Appl Physiol Nutr Metab. 2021;46(11):1417-1424.",
    },
    {
      text: "Davies TB, Tran DL, Hogan CM, Haff GG, Latella C. Chronic effects of altering resistance training set configurations using cluster sets: a systematic review and meta-analysis. Sports Med. 2021;51(4):707-736.",
    },
    {
      text: "Iversen VM, Norum M, Schoenfeld BJ, Fimland MS. No time to lift? Designing time-efficient training programs for strength and hypertrophy: a narrative review. Sports Med. 2021;51(10):2079-2095.",
    },
  ],
  "training-for-women": [
    {
      text: "Refalo MC, Nuckols G, Galpin AJ, Gallagher IJ, Hamilton DL, Fyfe JJ. Sex differences in absolute and relative changes in muscle size following resistance training in healthy adults: a systematic review with Bayesian meta-analysis. PeerJ. 2025;13:e19042.",
    },
    {
      text: "Roberts BM, Nuckols G, Krieger JW. Sex differences in resistance training: a systematic review and meta-analysis. J Strength Cond Res. 2020;34(5):1448-1460.",
    },
    {
      text: "Colenso-Semple LM, D'Souza AC, Elliott-Sale KJ, Phillips SM. Current evidence shows no influence of women's menstrual cycle phase on acute strength performance or adaptations to resistance exercise training. Front Sports Act Living. 2023;5:1054542.",
    },
    {
      text: "Salamunes ACC, Williams NI, De Souza MJ. Are menstrual disturbances associated with an energy availability threshold? A critical review of the evidence. Appl Physiol Nutr Metab. 2024;49(5):584-598.",
    },
    {
      text: "Mifflin MD, St Jeor ST, Hill LA, Scott BJ, Daugherty SA, Koh YO. A new predictive equation for resting energy expenditure in healthy individuals. Am J Clin Nutr. 1990;51(2):241-247.",
    },
    {
      text: "Kyle UG, Schutz Y, Dupertuis YM, Pichard C. Body composition interpretation: contributions of the fat-free mass index and the body fat mass index. Nutrition. 2003;19(7-8):597-604.",
    },
    {
      text: "Watson SL, et al. High-intensity resistance and impact training improves bone mineral density and physical function in postmenopausal women with osteopenia and osteoporosis: the LIFTMOR randomized controlled trial. J Bone Miner Res. 2018;33(2):211-220.",
    },
  ],
  "lifting-technique": [
    {
      text: "Haff GG, Triplett NT (eds). NSCA's Essentials of Strength Training and Conditioning. 4th ed. Human Kinetics; 2016.",
    },
    {
      text: "Schoenfeld BJ, Ogborn DI, Krieger JW. Effect of repetition duration during resistance training on muscle hypertrophy. Sports Med. 2015;45(4):577-585.",
    },
    {
      text: "Pallarés JG, Hernández-Belmonte A, Martínez-Cava A, et al. Effects of range of motion on resistance training adaptations: a systematic review and meta-analysis. Scand J Med Sci Sports. 2021;31(10):1866-1881.",
    },
  ],
  "choosing-your-phase": [
    {
      text: "Garthe I, Raastad T, Refsnes PE, Koivisto A, Sundgot-Borgen J. Effect of two different weight-loss rates on body composition and strength and power-related performance in elite athletes. Int J Sport Nutr Exerc Metab. 2011;21(2):97-104.",
    },
    {
      text: "Iraki J, Fitschen P, Espinar S, Helms E. Nutrition recommendations for bodybuilders in the off-season: a narrative review. Sports (Basel). 2019;7(7):154.",
    },
    {
      text: "Barakat C, Pearson J, Escalante G, Campbell B, De Souza EO. Body recomposition: can trained individuals build muscle and lose fat at the same time? Strength Cond J. 2020;42(5):7-21.",
    },
  ],
  "breaking-a-plateau": [
    {
      text: "Hall KD, Sacks G, Chandramohan D, et al. Quantification of the effect of energy imbalance on bodyweight. Lancet. 2011;378(9793):826-837.",
    },
    {
      text: "Levine JA, Eberhardt NL, Jensen MD. Role of nonexercise activity thermogenesis in resistance to fat gain in humans. Science. 1999;283(5399):212-214.",
    },
    {
      text: "Nedeltcheva AV, Kilkus JM, Imperial J, Schoeller DA, Penev PD. Insufficient sleep undermines dietary efforts to reduce adiposity. Ann Intern Med. 2010;153(7):435-441.",
    },
  ],
  "tracking-food": [
    {
      text: "Burke LE, Wang J, Sevick MA. Self-monitoring in weight loss: a systematic review of the literature. J Am Diet Assoc. 2011;111(1):92-102.",
    },
    {
      text: "Merrill AL, Watt BK. Energy value of foods: basis and derivation. Agriculture Handbook No. 74. U.S. Department of Agriculture; 1973.",
    },
    {
      text: "U.S. Department of Agriculture, Agricultural Research Service. FoodData Central.",
    },
  ],
  "food-swaps": [
    {
      text: "U.S. Department of Agriculture, Agricultural Research Service. FoodData Central.",
    },
  ],
  "diet-quality": [
    {
      text: "Hall KD, Ayuketah A, Brychta R, et al. Ultra-processed diets cause excess calorie intake and weight gain: an inpatient randomized controlled trial of ad libitum food intake. Cell Metab. 2019;30(1):67-77.e3.",
    },
    {
      text: "Reynolds A, Mann J, Cummings J, Winter N, Mete E, Te Morenga L. Carbohydrate quality and human health: a series of systematic reviews and meta-analyses. Lancet. 2019;393(10170):434-445.",
    },
    {
      text: "Liu D, Huang Y, Huang C, et al. Calorie restriction with or without time-restricted eating in weight loss. N Engl J Med. 2022;386(16):1495-1504.",
    },
    {
      text: "Melina V, Craig W, Levin S. Position of the Academy of Nutrition and Dietetics: vegetarian diets. J Acad Nutr Diet. 2016;116(12):1970-1980.",
    },
    {
      text: "Forbes GB. Body fat content influences the body composition response to nutrition and exercise. Ann N Y Acad Sci. 2000;904:359-365.",
    },
  ],
  "fat-loss-myths": [
    {
      text: "Schoenfeld BJ, Aragon AA, Wilborn CD, Krieger JW, Sonmez GT. Body composition changes associated with fasted versus non-fasted aerobic exercise. J Int Soc Sports Nutr. 2014;11:54.",
    },
    {
      text: "Hall KD, Guo J. Obesity energetics: body weight regulation and the effects of diet composition. Gastroenterology. 2017;152(7):1718-1727.e3.",
    },
    {
      text: "Hall KD, Ayuketah A, Brychta R, et al. Ultra-processed diets cause excess calorie intake and weight gain: an inpatient randomized controlled trial of ad libitum food intake. Cell Metab. 2019;30(1):67-77.e3.",
    },
    {
      text: "Iwayama K, Kurihara R, Nabekura Y, et al. Exercise increases 24-h fat oxidation only when it is performed before breakfast. EBioMedicine. 2015;2(12):2003-2009.",
    },
    {
      text: "Hackett D, Hagstrom AD. Effect of overnight fasted exercise on weight loss and body composition: a systematic review and meta-analysis. J Funct Morphol Kinesiol. 2017;2(4):43.",
    },
  ],
  "weight-tracking": [
    {
      text: "Garthe I, Raastad T, Refsnes PE, Koivisto A, Sundgot-Borgen J. Effect of two different weight-loss rates on body composition and strength and power-related performance in elite athletes. Int J Sport Nutr Exerc Metab. 2011;21(2):97-104.",
    },
    {
      text: "Helms ER, Aragon AA, Fitschen PJ. Evidence-based recommendations for natural bodybuilding contest preparation: nutrition and supplementation. J Int Soc Sports Nutr. 2014;11:20.",
    },
    {
      text: "Iraki J, Fitschen P, Espinar S, Helms E. Nutrition recommendations for bodybuilders in the off-season: a narrative review. Sports (Basel). 2019;7(7):154.",
    },
  ],
  "reading-your-numbers": [
    {
      text: "Kreitzman SN, Coxon AY, Szaz KF. Glycogen storage: illusions of easy weight loss, excessive weight regain, and distortions in estimates of body composition. Am J Clin Nutr. 1992;56(1 Suppl):292S-293S.",
    },
    {
      text: "Barakat C, Pearson J, Escalante G, Campbell B, De Souza EO. Body recomposition: can trained individuals build muscle and lose fat at the same time? Strength Cond J. 2020;42(5):7-21.",
    },
  ],
  "cardio-and-neat": [
    {
      text: "Levine JA, Eberhardt NL, Jensen MD. Role of nonexercise activity thermogenesis in resistance to fat gain in humans. Science. 1999;283(5399):212-214.",
    },
    {
      text: "Paluch AE, Bajpai S, Bassett DR, et al. Daily steps and all-cause mortality: a meta-analysis of 15 international cohorts. Lancet Public Health. 2022;7(3):e219-e228.",
    },
    {
      text: "Wilson JM, Marin PJ, Rhea MR, Wilson SMC, Loenneke JP, Anderson JC. Concurrent training: a meta-analysis examining interference of aerobic and resistance exercises. J Strength Cond Res. 2012;26(8):2293-2307.",
    },
    {
      text: "Schoenfeld BJ, Aragon AA, Wilborn CD, Krieger JW, Sonmez GT. Body composition changes associated with fasted versus non-fasted aerobic exercise. J Int Soc Sports Nutr. 2014;11:54.",
    },
    {
      text: "Iwayama K, Kurihara R, Nabekura Y, et al. Exercise increases 24-h fat oxidation only when it is performed before breakfast. EBioMedicine. 2015;2(12):2003-2009.",
    },
  ],
  "how-a-program-works": [
    {
      text: "Simão R, de Salles BF, Figueiredo T, Dias I, Willardson JM. Exercise order in resistance training. Sports Med. 2012;42(3):251-265.",
    },
    {
      text: "American College of Sports Medicine. Position stand: progression models in resistance training for healthy adults. Med Sci Sports Exerc. 2009;41(3):687-708.",
    },
  ],
  "when-to-test-rm": [
    {
      text: "Grgic J, Lazinica B, Schoenfeld BJ, Pedisic Z. Test-retest reliability of the one-repetition maximum (1RM) strength assessment: a systematic review. Sports Med Open. 2020;6(1):31.",
    },
    {
      text: "Haff GG, Triplett NT (eds). NSCA's Essentials of Strength Training and Conditioning. 4th ed. Human Kinetics; 2016.",
    },
    {
      text: "Epley B. Poundage chart. Boyd Epley Workout. Lincoln, NE; 1985.",
    },
  ],
  "adaptive-thermogenesis": [
    {
      text: "Leibel RL, Rosenbaum M, Hirsch J. Changes in energy expenditure resulting from altered body weight. N Engl J Med. 1995;332(10):621-628.",
    },
    {
      text: "Rosenbaum M, Leibel RL. Adaptive thermogenesis in humans. Int J Obes (Lond). 2010;34(Suppl 1):S47-S55.",
    },
    {
      text: "Levine JA, Eberhardt NL, Jensen MD. Role of nonexercise activity thermogenesis in resistance to fat gain in humans. Science. 1999;283(5399):212-214.",
    },
    {
      text: "Byrne NM, Sainsbury A, King NA, Hills AP, Wood RE. Intermittent energy restriction improves weight loss efficiency in obese men: the MATADOR study. Int J Obes (Lond). 2018;42(2):129-138.",
    },
    {
      text: "Peos JJ, Helms ER, Fournier PA, Krieger J, Sainsbury A. Continuous versus intermittent dieting for fat loss and fat-free mass retention in resistance-trained adults: the ICECAP trial. Med Sci Sports Exerc. 2021;53(8):1685-1698.",
    },
    {
      text: "Fothergill E, et al. Persistent metabolic adaptation 6 years after “The Biggest Loser” competition. Obesity (Silver Spring). 2016;24(8):1612-1619.",
    },
    {
      text: "Keys A, Brožek J, Henschel A, Mickelsen O, Taylor HL. The Biology of Human Starvation. University of Minnesota Press; 1950.",
    },
    {
      text: "Lichtman SW, et al. Discrepancy between self-reported and actual caloric intake and exercise in obese subjects. N Engl J Med. 1992;327(27):1893-1898.",
    },
  ],
  "insulin-sensitivity": [
    {
      text: "Richter EA, Hargreaves M. Exercise, GLUT4, and skeletal muscle glucose uptake. Physiol Rev. 2013;93(3):993-1017.",
    },
    {
      text: "Spiegel K, Leproult R, Van Cauter E. Impact of sleep debt on metabolic and endocrine function. Lancet. 1999;354(9188):1435-1439.",
    },
    {
      text: "Donga E, et al. A single night of partial sleep deprivation induces insulin resistance in multiple metabolic pathways in healthy subjects. J Clin Endocrinol Metab. 2010;95(6):2963-2968.",
    },
    {
      text: "Olsen RH, Krogh-Madsen R, Thomsen C, Booth FW, Pedersen BK. Metabolic responses to reduced daily steps in healthy nonexercising men. JAMA. 2008;299(11):1261-1263.",
    },
    {
      text: "Knowler WC, et al. Reduction in the incidence of type 2 diabetes with lifestyle intervention or metformin. N Engl J Med. 2002;346(6):393-403.",
    },
    {
      text: "Hall KD, Guo J. Obesity energetics: body weight regulation and the effects of diet composition. Gastroenterology. 2017;152(7):1718-1727.",
    },
    {
      text: "Gardner CD, et al. Effect of low-fat vs low-carbohydrate diet on 12-month weight loss in overweight adults and the association with genotype pattern or insulin secretion: the DIETFITS randomized clinical trial. JAMA. 2018;319(7):667-679.",
    },
  ],
  "sleep-quality": [
    {
      text: "Nedeltcheva AV, Kilkus JM, Imperial J, Schoeller DA, Penev PD. Insufficient sleep undermines dietary efforts to reduce adiposity. Ann Intern Med. 2010;153(7):435-441.",
    },
    {
      text: "Al Khatib HK, Harding SV, Darzi J, Pot GK. The effects of partial sleep deprivation on energy balance: a systematic review and meta-analysis. Eur J Clin Nutr. 2017;71(5):614-624.",
    },
    {
      text: "Drake C, Roehrs T, Shambroom J, Roth T. Caffeine effects on sleep taken 0, 3, or 6 hours before going to bed. J Clin Sleep Med. 2013;9(11):1195-1200.",
    },
    {
      text: "Ebrahim IO, Shapiro CM, Williams AJ, Fenwick PB. Alcohol and sleep I: effects on normal sleep. Alcohol Clin Exp Res. 2013;37(4):539-549.",
    },
    {
      text: "Haghayegh S, Khoshnevis S, Smolensky MH, Diller KR, Castriotta RJ. Before-bedtime passive body heating by warm shower or bath to improve sleep: a systematic review and meta-analysis. Sleep Med Rev. 2019;46:124-135.",
    },
    {
      text: "Stutz J, Eiholzer R, Spengler CM. Effects of evening exercise on sleep in healthy participants: a systematic review and meta-analysis. Sports Med. 2019;49(2):269-287.",
    },
    {
      text: "Ferracioli-Oda E, Qawasmi A, Bloch MH. Meta-analysis: melatonin for the treatment of primary sleep disorders. PLoS One. 2013;8(5):e63773.",
    },
  ],
  somatotypes: [
    {
      text: "Sheldon WH, Stevens SS, Tucker WB. The Varieties of Human Physique. Harper & Brothers; 1940.",
    },
    {
      text: "Heath BH, Carter JEL. A modified somatotype method. Am J Phys Anthropol. 1967;27(1):57-74.",
    },
    {
      text: "Hubal MJ, et al. Variability in muscle size and strength gain after unilateral resistance training. Med Sci Sports Exerc. 2005;37(6):964-972.",
    },
    {
      text: "Gardner CD, et al. Effect of low-fat vs low-carbohydrate diet on 12-month weight loss in overweight adults and the association with genotype pattern or insulin secretion: the DIETFITS randomized clinical trial. JAMA. 2018;319(7):667-679.",
    },
  ],
  "training-at-home": [
    {
      text: "Lopez P, et al. Resistance training load effects on muscle hypertrophy and strength gain. Med Sci Sports Exerc. 2021. doi:10.1249/MSS.0000000000002585",
    },
    {
      text: "Schoenfeld BJ, et al. Strength and hypertrophy adaptations between low- vs. high-load resistance training. J Strength Cond Res. 2017. doi:10.1519/JSC.0000000000002200",
    },
    {
      text: "Lasevicius T, et al. Muscle failure promotes greater muscle hypertrophy in low-load but not in high-load resistance training. J Strength Cond Res. 2022. doi:10.1519/JSC.0000000000003454",
    },
    {
      text: "Currier BS, et al. ACSM position stand: resistance training prescription for muscle function, hypertrophy, and physical performance in healthy adults. Med Sci Sports Exerc. 2026. doi:10.1249/MSS.0000000000003897",
    },
    {
      text: "Kikuchi N, Nakazato K. Low-load bench press and push-up induce similar muscle hypertrophy and strength gain. J Exerc Sci Fit. 2017. doi:10.1016/j.jesf.2017.06.003",
    },
    {
      text: "Calatayud J, et al. Bench press and push-up at comparable levels of muscle activity results in similar strength gains. J Strength Cond Res. 2015. doi:10.1519/JSC.0000000000000589",
    },
    {
      text: "Ebben WP, et al. Kinetic analysis of several variations of push-ups. J Strength Cond Res. 2011. doi:10.1519/JSC.0b013e31820c8587",
    },
    {
      text: "Lopes JSS, et al. Effects of training with elastic resistance versus conventional resistance on muscular strength. SAGE Open Med. 2019. doi:10.1177/2050312119831116",
    },
    {
      text: "Iversen VM, et al. Multiple-joint exercises using elastic resistance bands vs. conventional resistance-training equipment. Eur J Sport Sci. 2017. doi:10.1080/17461391.2017.1337229",
    },
    {
      text: "DeForest BA, et al. Muscle activity in single- vs. double-leg squats. Int J Exerc Sci. 2014. doi:10.70252/MXVZ7653",
    },
    {
      text: "Speirs DE, et al. Unilateral vs. bilateral squat training for strength, sprints, and agility in academy rugby players. J Strength Cond Res. 2016. doi:10.1519/JSC.0000000000001096",
    },
    {
      text: "Saeterbakken AH, et al. Resistance-training exercises with different stability requirements: time course of task specificity. Eur J Appl Physiol. 2016. doi:10.1007/s00421-016-3470-3",
    },
    {
      text: "Mattocks KT, et al. Practicing the test produces strength equivalent to higher volume training. Med Sci Sports Exerc. 2017. doi:10.1249/MSS.0000000000001300",
    },
    {
      text: "Cintineo HP, et al. Effects of minimal-equipment resistance training and blood flow restriction on military-relevant performance outcomes. J Strength Cond Res. 2024. doi:10.1519/JSC.0000000000004596",
    },
    {
      text: "Schoenfeld BJ, et al. Effect of repetition duration during resistance training on muscle hypertrophy. Sports Med. 2015. doi:10.1007/s40279-015-0304-0",
    },
    {
      text: "Reynolds JM, et al. Prediction of one repetition maximum strength from multiple repetition maximum testing and anthropometry. J Strength Cond Res. 2006. doi:10.1519/R-15304.1",
    },
  ],
  "why-training-matters": [
    {
      text: "Bull FC, et al. World Health Organization 2020 guidelines on physical activity and sedentary behaviour. Br J Sports Med. 2020;54(24):1451-1462.",
    },
    {
      text: "Piercy KL, et al. The Physical Activity Guidelines for Americans. JAMA. 2018;320(19):2020-2028.",
    },
    {
      text: "2018 Physical Activity Guidelines Advisory Committee. 2018 Physical Activity Guidelines Advisory Committee Scientific Report. Washington, DC: U.S. Department of Health and Human Services; 2018.",
    },
    {
      text: "Momma H, et al. Muscle-strengthening activities are associated with lower risk and mortality in major non-communicable diseases: a systematic review and meta-analysis of cohort studies. Br J Sports Med. 2022;56(13):755-763.",
    },
    {
      text: "Cornelissen VA, Smart NA. Exercise training for blood pressure: a systematic review and meta-analysis. J Am Heart Assoc. 2013;2(1):e004473.",
    },
    {
      text: "Umpierre D, et al. Physical activity advice only or structured exercise training and association with HbA1c levels in type 2 diabetes: a systematic review and meta-analysis. JAMA. 2011;305(17):1790-1799.",
    },
    {
      text: "Moore SC, et al. Association of leisure-time physical activity with risk of 26 types of cancer in 1.44 million adults. JAMA Intern Med. 2016;176(6):816-825.",
    },
    {
      text: "Campbell KL, et al. Exercise guidelines for cancer survivors: consensus statement from international multidisciplinary roundtable. Med Sci Sports Exerc. 2019;51(11):2375-2390.",
    },
    {
      text: "Cruz-Jentoft AJ, et al. Sarcopenia: revised European consensus on definition and diagnosis. Age Ageing. 2019;48(1):16-31.",
    },
    {
      text: "Peterson MD, Sen A, Gordon PM. Influence of resistance exercise on lean body mass in aging adults: a meta-analysis. Med Sci Sports Exerc. 2011;43(2):249-258.",
    },
    {
      text: "Watson SL, et al. High-intensity resistance and impact training improves bone mineral density and physical function in postmenopausal women with osteopenia and osteoporosis: the LIFTMOR randomized controlled trial. J Bone Miner Res. 2018;33(2):211-220.",
    },
    {
      text: "Sherrington C, et al. Exercise for preventing falls in older people living in the community. Cochrane Database Syst Rev. 2019;1:CD012424.",
    },
    {
      text: "GBD 2021 Low Back Pain Collaborators. Global, regional, and national burden of low back pain, 1990-2020, its attributable risk factors, and projections to 2050. Lancet Rheumatol. 2023;5(6):e316-e329.",
    },
    {
      text: "Hayden JA, et al. Exercise therapy for chronic low back pain. Cochrane Database Syst Rev. 2021;9:CD009790.",
    },
    {
      text: "Steffens D, et al. Prevention of low back pain: a systematic review and meta-analysis. JAMA Intern Med. 2016;176(2):199-208.",
    },
    {
      text: "Gross A, et al. Exercises for mechanical neck disorders. Cochrane Database Syst Rev. 2015;1:CD004250.",
    },
    {
      text: "Gordon BR, et al. Association of efficacy of resistance exercise training with depressive symptoms: meta-analysis and meta-regression analysis of randomized clinical trials. JAMA Psychiatry. 2018;75(6):566-576.",
    },
    {
      text: "Gordon BR, et al. The effects of resistance exercise training on anxiety: a meta-analysis and meta-regression analysis. Sports Med. 2017;47(12):2521-2532.",
    },
    {
      text: "Singh B, et al. Effectiveness of physical activity interventions for improving depression, anxiety and distress: an overview of systematic reviews. Br J Sports Med. 2023;57(18):1203-1209.",
    },
    {
      text: "Paluch AE, et al. Daily steps and all-cause mortality: a meta-analysis of 15 international cohorts. Lancet Public Health. 2022;7(3):e219-e228.",
    },
    {
      text: "World Health Organization. Tobacco. Fact sheet.",
    },
    {
      text: "Jha P, et al. 21st-century hazards of smoking and benefits of cessation in the United States. N Engl J Med. 2013;368(4):341-350.",
    },
    {
      text: "World Health Organization. Tobacco: E-cigarettes. Questions and answers; 2024.",
    },
    {
      text: "Anderson BO, et al. Health and cancer risks associated with low levels of alcohol consumption. Lancet Public Health. 2023;8(1):e6-e7.",
    },
    {
      text: "Parr EB, et al. Alcohol ingestion impairs maximal post-exercise rates of myofibrillar protein synthesis following a single bout of concurrent training. PLoS One. 2014;9(2):e88384.",
    },
    {
      text: "Ekelund U, et al. Does physical activity attenuate, or even eliminate, the detrimental association of sitting time with mortality? A harmonised meta-analysis of data from more than 1 million men and women. Lancet. 2016;388(10051):1302-1310.",
    },
    {
      text: "Cappuccio FP, et al. Sleep duration and all-cause mortality: a systematic review and meta-analysis of prospective studies. Sleep. 2010;33(5):585-592.",
    },
    {
      text: "Watson NF, et al. Recommended amount of sleep for a healthy adult: a joint consensus statement of the American Academy of Sleep Medicine and Sleep Research Society. Sleep. 2015;38(6):843-844.",
    },
    {
      text: "Lane MM, et al. Ultra-processed food exposure and adverse health outcomes: umbrella review of epidemiological meta-analyses. BMJ. 2024;384:e077310.",
    },
    {
      text: "Pope HG Jr, et al. Adverse health consequences of performance-enhancing drugs: an Endocrine Society scientific statement. Endocr Rev. 2014;35(3):341-375.",
    },
    {
      text: "Riebe D, et al. Updating ACSM's recommendations for exercise preparticipation health screening. Med Sci Sports Exerc. 2015;47(11):2473-2479.",
    },
  ],
};
