import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/* =====================================================================
   SETTINGS (Cost Optimized, Fast & Hard-Locked Model)
   ===================================================================== */
const MODEL = 'gemini-3.5-flash-lite'; // Hard-locked: sabse fast aur sasta model
const MAX_ROUNDS = 2;                   // 1 single call; fail hone par sirf 1 retry round
const CALL_TIMEOUT_MS = 12000;          // 12 second timeout
const MAX_OUTPUT_TOKENS = 560;          // 1 to 8 lines ke liye proper token cap (8-line review cut na ho)
const HISTORY_SIZE = 120;               // Server memory: pichhle 120 reviews track honge
const RECENT_WINDOW = 25;               // Lagatar 25-50 reviews me pattern repeat nahi hoga

/* =====================================================================
   BUSINESS PACK  (Client: Liz Fairy Moon Boutique, Sultan Bathery, Wayanad)
   Founder / Designer: Liz Joseph | Operating Since 2010 (16+ Years Legacy)
   Verified Address: M777+HJP Cheeral - Nambikkolly, Short cut Road,
                     Sultan Bathery, Wayanad, Kerala 673592
   Verified Phone: +91 80893 64897 | Place ID: ChIJpdFwCqQIpjsR6ZPtkR64FpQ
   Rating: 4.9★ (43+ Reviews) | Timings: Mon–Sat 10:00 AM – 6:00 PM (Sun Closed)
   Complete Specialties & Services Analyzed from Google Profile:
   1. Occasion & Bridal Wear:
      - Custom-designed white bridal gowns, lace wedding dresses & veils
      - Engagement, reception & festive party wear tailored to perfection
   2. Kids' & Milestone Outfits:
      - Baptism dresses & christening gowns
      - First Holy Communion dresses
      - Newborn Onam collections (kasavu/traditional baby wear) & kids' frocks
   3. Bridal Nail Art:
      - Elegant bridal nail art & finishing touches for wedding looks
   4. Craftsmanship, Fabric & Fitting Excellence (Since 2010):
      - Strong workmanship, delicate lace & handwork, premium quality fabrics
      - Reliable custom fitting on special-occasion outfits with timely delivery
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || 'Liz Joseph';
const SHOP_WORD = 'fashion design boutique and custom bridal studio';
const PRODUCT_WORD = 'a custom bridal gown, party wear outfit, Baptism or Holy Communion dress, newborn Onam outfit, kids’ wear or bridal nail art';

// Couture, Milestone & Boutique Category groups (MODEL_SERIES):
const MODEL_SERIES = [
  { n: 'bridal|wedding gown|white gown|lace gown|bride|veil',                   w: 10, variants: [['Custom Bridal Wedding Gown', 5], ['Lace Bridal Dress', 4]] },
  { n: 'party wear|occasion wear|engagement|reception|custom gown',             w: 9,  variants: [['Custom Party Wear Gown', 5], ['Occasion Wear Outfit', 4]] },
  { n: 'baptism|christening|holy communion|communion|milestone',                w: 10, variants: [['Custom Baptism Dress', 5], ['Holy Communion Dress', 5]] },
  { n: 'newborn|onam|kids wear|kids frock|baby dress|kasavu',                   w: 9,  variants: [['Newborn Onam Collection', 5], ['Custom Kids’ Party Frock', 4]] },
  { n: 'nail art|bridal nail|nails|manicure',                                   w: 7,  variants: [['Bridal Nail Art', 4], ['Wedding Nail Styling', 2]] },
];

// Dedicated Local SEO Keywords covering Sultan Bathery, Wayanad, Cheeral & Kerala
const SEO_KEYWORDS = [
  'best bridal boutique in Sultan Bathery',
  'Liz Fairy Moon Boutique Sultan Bathery',
  'fashion designer in Sultan Bathery Wayanad',
  'custom bridal gowns in Wayanad Kerala',
  'Baptism dresses in Sultan Bathery Wayanad',
  'Holy Communion dresses in Wayanad Kerala',
  'newborn Onam collection in Sultan Bathery',
  'custom kids wear boutique in Wayanad',
  'wedding gown designer in Sultan Bathery Kerala',
  'party wear boutique in Cheeral Sultan Bathery',
  'bridal nail art in Sultan Bathery Wayanad',
  'best custom stitching boutique in Wayanad',
  'trusted bridal designer in Sultan Bathery since 2010',
  'Christian bridal gown boutique in Wayanad',
  'custom occasion wear in Sultan Bathery 673592',
  'best kids milestone dresses in Wayanad Kerala',
  'top rated fashion boutique in Sultan Bathery',
  'handmade bridal dresses in Wayanad Kerala',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics: id, prompt text, aur check regex — covering 100% of Bridal, Kids' Milestone & Nail Art Boutique
const TOPICS = {
  location: {
    id: 'location',
    text: 'the welcoming Wayanad boutique location: nestled on Cheeral–Nambikkolly Short cut Road in Sultan Bathery, Wayanad, Kerala — a beloved local destination for custom bridal and occasion outfits',
    must: /sultan bathery|bathery|wayanad|cheeral|nambikkolly|kerala|keralam|673592|location|boutique|studio/i,
  },
  bridal_gowns: {
    id: 'bridal_gowns',
    text: 'custom bridal gowns and wedding dresses: dreamy white lace bridal gowns and wedding outfits crafted with delicate detailing, graceful fall and flattering silhouette',
    must: /bridal|bride|wedding|gown|gowns|dress|dresses|lace|veil|silhouette|dreamy|graceful/i,
  },
  party_occasion_wear: {
    id: 'party_occasion_wear',
    text: 'custom party wear and occasion outfits: bespoke gowns, engagement and family celebration outfits designed to match the event theme and personal taste',
    must: /party|occasion|engagement|reception|outfit|outfits|gown|dress|custom|celebration|event|design/i,
  },
  baptism_communion: {
    id: 'baptism_communion',
    text: 'Baptism and Holy Communion dresses: dainty, comfortable custom Baptism gowns and Holy Communion dresses made with soft inner linings so little ones stay happy through the ceremony',
    must: /baptism|christening|holy communion|communion|ceremony|church|baby|child|kids|soft|dainty|dress|gown/i,
  },
  newborn_onam_kids: {
    id: 'newborn_onam_kids',
    text: 'newborn Onam collections and kids’ wear: adorable custom newborn Onam outfits and kids’ festive dresses stitched neatly with skin-friendly fabrics',
    must: /newborn|onam|kids|kid|baby|frock|frocks|children|child|festive|traditional|outfit|soft|cute|adorable/i,
  },
  bridal_nail_art: {
    id: 'bridal_nail_art',
    text: 'bridal nail art: neat, elegant bridal nail art that complemented the wedding gown and bouquet beautifully for close-up photos',
    must: /nail|nails|nail art|bridal nail|manicure|neat|elegant|bouquet|wedding|finish|photos/i,
  },
  custom_fitting: {
    id: 'custom_fitting',
    text: 'reliable custom fitting: accurate measurements and a comfortable, flattering fit right on the first trial with minimal alterations needed',
    must: /fit|fitting|measurement|measurements|tailor|tailoring|stitch|stitching|trial|alteration|comfortable|perfect/i,
  },
  fabrics_workmanship: {
    id: 'fabrics_workmanship',
    text: 'quality fabrics and strong workmanship: rich lace, breathable linings, fine handwork and neat seams that look truly designer up close',
    must: /fabric|fabrics|workmanship|lace|stitch|stitching|finishing|finish|handwork|detail|detailing|quality|neat/i,
  },
  designer_guidance: {
    id: 'designer_guidance',
    text: 'warm personal design consultation: patient guidance from Liz Joseph and team on fabric selection, necklines, shades and styling ideas tailored to the occasion',
    must: /liz|designer|staff|team|consult|guidance|guide|suggest|listen|polite|friendly|warm|helpful|patient/i,
  },
  timely_delivery: {
    id: 'timely_delivery',
    text: 'timely delivery before the event date: finished the custom outfit right on schedule ahead of the wedding or ceremony so there was zero last-minute stress',
    must: /time|timely|on time|schedule|deliver|delivery|ready|event|wedding|stress|prompt|before/i,
  },
  legacy_2010: {
    id: 'legacy_2010',
    text: 'trusted boutique operating since 2010: over 15 years of fashion design experience in Sultan Bathery, Wayanad with consistent quality families rely on',
    must: /2010|years|experience|experienced|legacy|trust|trusted|reputation|wayanad|bathery|consistent/i,
  },
  repeat: {
    id: 'repeat',
    text: 'repeat family boutique: first ordered a bridal or party outfit here and came back for Baptism, Holy Communion or Onam kids’ dresses because their fit and finish never disappoint',
    must: /again|regular|always|family|repeat|recommend|earlier|came back|favourite|favorite|trust/i,
  },
};

// Frontend liz-fairy-moon-boutique/app/page.js ke exact chip labels (bilkul same rahenge)
const CHIPS = {
  'Bridal Gowns & Dresses': {
    id: 'chip_bridal',
    text: 'custom bridal gowns and wedding dresses crafted with delicate lace and graceful finish',
    must: /bridal|bride|wedding gown|wedding dress|white gown|lace gown|veil/i,
    forbid: /baptism|christening|communion|newborn|onam|kids|frock|nail art|bridal nail/i,
    strictRule: 'Focus strictly on custom bridal gowns / wedding dresses. Do NOT mention baptism dresses, Holy Communion, newborn Onam, kids wear, or nail art.',
    personas: [
      'a bride from Sultan Bathery / Wayanad who got her custom white lace bridal gown stitched here, glowing, heartfelt and appreciative tone',
      'a Malayali bride visiting Wayanad for her wedding who ordered her custom bridal dress ahead of the ceremony, relieved by the exact fit and delicate lace',
    ],
    buyerLines: [
      'You got your custom white lace bridal wedding gown stitched here.',
      'You ordered a bespoke bridal gown and veil for your wedding.',
    ],
    openers: [
      'start with getting your custom bridal gown designed at Liz Fairy Moon Boutique',
      'start with how accurately the bridal gown fitting turned out on the first trial',
      'start with the delicate lace workmanship and graceful fall of your wedding gown',
    ],
    middleFlows: [
      'mention how neatly the lace detailing, seams and inner lining were finished so the bridal gown felt both dreamy and comfortable',
      'describe how attentively Liz and the team listened to your bridal vision and delivered the gown right before the wedding date',
    ],
    seoKeywords: [
      'best bridal boutique in Sultan Bathery',
      'custom bridal gowns in Wayanad Kerala',
      'wedding gown designer in Sultan Bathery Kerala',
      'Christian bridal gown boutique in Wayanad',
      'handmade bridal dresses in Wayanad Kerala',
    ],
  },
  'Custom Party Wear': {
    id: 'chip_party',
    text: 'bespoke party wear and special-occasion outfits tailored cleanly to personal style',
    must: /party|occasion|engagement|reception|evening gown|party gown|custom gown|party dress/i,
    forbid: /baptism|christening|communion|newborn|onam|baby|kids|frock|nail art|bridal nail/i,
    strictRule: 'Focus strictly on custom party wear / occasion wear (engagement, reception, evening or family party outfits). Do NOT mention baptism dresses, Holy Communion, newborn Onam, baby/kids wear, or bridal nail art.',
    personas: [
      'a woman attending a family celebration in Wayanad who ordered a custom party wear gown, crisp and impressed by the fabric quality and neat workmanship',
      'a shopper from Sultan Bathery who got a custom occasion wear outfit stitched for an engagement or reception, warm and happy with the tailored fit',
    ],
    buyerLines: [
      'You ordered a bespoke party wear gown for a family celebration.',
      'You got a custom occasion wear outfit stitched for an engagement / reception.',
    ],
    openers: [
      'start with ordering a custom party wear outfit at Liz Fairy Moon Boutique',
      'start with how flattering the custom party wear fitting turned out on the first trial',
      'start with the rich fabric and neat finishing on your custom occasion wear dress',
    ],
    middleFlows: [
      'mention how neatly the tailoring, seams and fabric fall were finished so the party wear outfit stood out effortlessly',
      'describe how attentively Liz and the team guided on fabric, shade and neckline for your party wear outfit and delivered on time',
    ],
    seoKeywords: [
      'party wear boutique in Cheeral Sultan Bathery',
      'custom occasion wear in Sultan Bathery 673592',
      'fashion designer in Sultan Bathery Wayanad',
      'best custom stitching boutique in Wayanad',
      'top rated fashion boutique in Sultan Bathery',
    ],
  },
  'Baptism & Holy Communion': {
    id: 'chip_baptism_communion',
    text: 'custom Baptism dresses and Holy Communion gowns made with soft, comfortable linings',
    must: /baptism|christening|holy communion|communion/i,
    forbid: /newborn onam|onam|nail art|bridal nail|party wear|bridal gown/i,
    strictRule: 'Focus strictly on custom Baptism dresses or First Holy Communion dresses. Do NOT mention bridal gowns, party wear, Onam collections, or nail art.',
    personas: [
      'young parents from Wayanad who ordered a custom Baptism dress for their baby, delighted by the soft inner lining and delicate finish',
      'a mother from Sultan Bathery who got her daughter’s First Holy Communion dress stitched here, grateful for the reliable fit and timely delivery',
    ],
    buyerLines: [
      'You ordered a custom Baptism dress for your baby.',
      'You got a First Holy Communion dress tailored for your child.',
    ],
    openers: [
      'start with ordering a custom Baptism or Holy Communion dress here',
      'start with how soft and comfortable the Baptism or Communion dress felt for your child',
    ],
    middleFlows: [
      'highlight how soft and skin-friendly the inner lining felt on the Baptism or Holy Communion dress throughout the church ceremony',
      'describe how neatly the lace detailing and measurements were handled and delivered well before the ceremony date',
    ],
    seoKeywords: [
      'Baptism dresses in Sultan Bathery Wayanad',
      'Holy Communion dresses in Wayanad Kerala',
      'best kids milestone dresses in Wayanad Kerala',
      'Liz Fairy Moon Boutique Sultan Bathery',
    ],
  },
  'Newborn Onam & Kids Wear': {
    id: 'chip_kids_onam',
    text: 'adorable newborn Onam collections and custom kids’ wear stitched with skin-friendly fabrics',
    must: /newborn|onam|kids|kid|baby|frock|children|child/i,
    forbid: /baptism|christening|communion|nail art|bridal nail|bridal gown/i,
    strictRule: 'Focus strictly on newborn Onam collections and custom kids wear. Do NOT mention bridal gowns, Baptism, Holy Communion, or bridal nail art.',
    personas: [
      'young parents from Wayanad who ordered a newborn Onam outfit for their baby, delighted by the soft skin-friendly fabric and cute finish',
      'a parent from Sultan Bathery who got custom kids festive wear stitched here, happy with the neat tailoring and comfort',
    ],
    buyerLines: [
      'You ordered a newborn Onam outfit for your baby.',
      'You got custom kids’ festive wear stitched here.',
    ],
    openers: [
      'start with ordering a newborn Onam outfit or custom kids’ dress here',
      'start with how soft and comfortable the baby / kids’ festive outfit felt',
    ],
    middleFlows: [
      'highlight how soft and skin-friendly the fabric felt on your baby’s newborn Onam outfit or kids’ dress',
      'mention the cute traditional finishing, accurate kids’ sizing and timely delivery before the festival',
    ],
    seoKeywords: [
      'newborn Onam collection in Sultan Bathery',
      'custom kids wear boutique in Wayanad',
      'best kids milestone dresses in Wayanad Kerala',
      'Liz Fairy Moon Boutique Sultan Bathery',
    ],
  },
  'Bridal Nail Art': {
    id: 'chip_nail_art',
    text: 'neat, elegant bridal nail art that pairs gracefully with wedding outfits',
    must: /nail|nails|nail art|bridal nail/i,
    forbid: /baptism|christening|communion|newborn|onam|kids|frock/i,
    strictRule: 'Focus strictly on bridal nail art. Do NOT mention Baptism dresses, Holy Communion, newborn Onam, or kids wear.',
    personas: [
      'a bride from Sultan Bathery / Wayanad who booked bridal nail art for her wedding day, happy with the neat, elegant finish',
    ],
    buyerLines: [
      'You booked bridal nail art for your wedding day.',
    ],
    openers: [
      'start with getting your bridal nail art done at Liz Fairy Moon Boutique',
      'start with how neat and elegant the bridal nail art looked for your wedding',
    ],
    middleFlows: [
      'talk about how neatly the bridal nail art was finished and how gracefully it complemented the wedding look in close-up photos',
    ],
    seoKeywords: [
      'bridal nail art in Sultan Bathery Wayanad',
      'best bridal boutique in Sultan Bathery',
      'Liz Fairy Moon Boutique Sultan Bathery',
    ],
  },
  'Perfect Custom Fit': {
    id: 'chip_fit',
    text: 'reliable custom fitting and accurate tailoring on special-occasion dresses',
    must: /fit|fitting|measurement|tailor|tailoring|stitch|stitching|comfortable|perfect/i,
  },
  'Quality Fabrics & Workmanship': {
    id: 'chip_fabrics',
    text: 'strong workmanship, delicate lace detailing and quality fabrics that stand out',
    must: /fabric|fabrics|workmanship|lace|stitch|stitching|finishing|finish|handwork|quality|neat/i,
  },
  'Timely Delivery': {
    id: 'chip_delivery',
    text: 'on-time delivery well before the wedding or ceremony date with zero stress',
    must: /time|timely|on time|schedule|deliver|delivery|ready|event|wedding|prompt/i,
  },
  'Trusted Since 2010': {
    id: 'chip_legacy',
    text: 'trusted fashion design boutique in Sultan Bathery operating since 2010',
    must: /2010|years|experience|experienced|legacy|trust|trusted|reputation|wayanad|bathery/i,
  },
  'Sultan Bathery Wayanad': {
    id: 'chip_location',
    text: 'charming custom boutique on Cheeral-Nambikkolly Road in Sultan Bathery, Wayanad',
    must: /sultan bathery|bathery|wayanad|cheeral|nambikkolly|kerala|keralam|location|boutique/i,
  },
};

const ALL_TOPICS = [
  'location', 'bridal_gowns', 'party_occasion_wear', 'baptism_communion',
  'newborn_onam_kids', 'bridal_nail_art', 'custom_fitting',
  'fabrics_workmanship', 'designer_guidance', 'timely_delivery',
  'legacy_2010', 'repeat',
];

// Neutral supporting topics safe to pair with ANY service chip (never introduces another dress category)
const SUPPORTING_TOPICS = [
  'location', 'custom_fitting', 'fabrics_workmanship',
  'designer_guidance', 'timely_delivery', 'legacy_2010', 'repeat',
];

// Socio-Economic Class Matrix (Sultan Bathery / Wayanad / Kerala & NRI Malayali brides & families)
const PERSONAS = [
  { id: 'wayanad_bride', cls: 'upper', text: 'a bride from Sultan Bathery / Wayanad who got her custom white lace bridal gown stitched here, glowing, heartfelt and appreciative tone' },
  { id: 'young_parents', cls: 'upper', text: 'young parents from Wayanad who ordered a custom Baptism dress or newborn Onam outfit for their baby, delighted by the soft fabrics and cute finish' },
  { id: 'communion_mom', cls: 'middle', text: 'a mother from Sultan Bathery who got her daughter’s First Holy Communion dress stitched here, grateful for the reliable fit and timely delivery' },
  { id: 'local_bathery', cls: 'mass', text: 'a local customer from Sultan Bathery / Cheeral Wayanad, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'party_wear_client', cls: 'upper', text: 'a woman attending a family celebration in Wayanad who ordered a custom party wear gown, crisp and impressed by the fabric quality and neat workmanship' },
  { id: 'nri_malayali', cls: 'upper', text: 'a Malayali visitor coming home to Wayanad for a wedding or church ceremony who ordered outfits ahead of the event date, relieved by the exact fit and zero stress' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense client, few words, says only what mattered about fitting, fabric and finishing' },
  { id: 'repeat_family', cls: 'middle', text: 'a loyal customer who has been ordering custom dresses from Liz Fairy Moon Boutique for years, warm and trusting tone' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like boutique, bridal gown, custom fit, fabric, Baptism, Onam, stitching',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const OPENERS = [
  'start with the occasion outfit you ordered (bridal gown, party wear, Baptism dress, Holy Communion gown, newborn Onam or kids’ wear)',
  'start with visiting Liz Fairy Moon Boutique in Sultan Bathery, Wayanad',
  'start with how accurately the custom fitting turned out on the very first trial',
  'start with the strong workmanship, delicate lace and quality fabrics',
  'start with how soft and comfortable the Baptism or newborn Onam dress felt on your baby',
  'start in the middle of a thought, casually',
  'start with getting your outfit delivered right on time ahead of the event date',
  'start with your plain verdict in your own words',
];

// Middle-Part Story Diversity: beech ka flow har review me alag rahe
const MIDDLE_FLOWS = [
  'mention how neatly the lace detailing, seams and inner lining were finished so the outfit felt both dreamy and comfortable',
  'highlight how soft and skin-friendly the fabric felt on a Baptism dress, Holy Communion gown or newborn Onam kids’ outfit',
  'describe how attentively Liz and the team listened to your design ideas and delivered the custom dress well before the event date',
  'talk about the reliable measurements, clean tailoring and how bridal nail art complemented the final wedding look',
  'focus on why families in Sultan Bathery and Wayanad have trusted this boutique since 2010 for special milestones',
];

const ENDINGS = [
  'end with a small heartfelt thanks to Liz and the boutique team',
  'end by saying you would recommend Liz Fairy Moon Boutique to brides and families in Wayanad',
  'end by saying you will definitely come back for your next family occasion',
  'end with a short plain remark about receiving so many compliments on the outfit',
  'end with one line about it being a dependable custom boutique in Sultan Bathery',
  'just stop naturally after your last point, no wrap-up line',
];

const BUYER_LINES = [
  'You got your custom white lace bridal wedding gown stitched here.',
  'You ordered a custom Baptism dress and newborn Onam outfit for your baby.',
  'You got a First Holy Communion dress tailored for your child.',
  'You ordered a bespoke party wear gown for a family celebration.',
  'You booked bridal nail art along with a custom wedding outfit.',
];

// 3 length-varied tone samples per language (short, medium, long feel ke liye)
const EXAMPLES = {
  ENGLISH: [
    'Loved the neat stitching and exact first-trial fit at Liz Fairy Moon Boutique.',
    'Got my custom white bridal gown stitched at Liz Fairy Moon Boutique in Sultan Bathery, the lace workmanship was neat, the fit was spot on at the first trial and it was ready ahead of the wedding.',
    'Visited Liz Fairy Moon Boutique on Cheeral Road in Sultan Bathery for my sister’s engagement party wear outfit and was genuinely impressed from the very first consultation. Liz patiently walked us through breathable fabrics, shade combinations and neckline ideas that suited the occasion without pushing anything expensive. The stitching and finishing looked truly designer up close, the fitting needed zero last-minute fixes at the trial, and the dress was delivered well before the event date.',
  ],
  HINGLISH: [
    'sultan bathery me custom fitting aur finishing dono ekdum neat mili.',
    'sultan bathery wayanad me custom bridal gown aur party wear dress banwaya tha, fabric quality aur fitting dono bahut achhi aayi aur time par ready mil gaya.',
    'cheeral road sultan bathery me Liz Fairy Moon Boutique se family function ke liye custom party wear outfit banwaya tha aur experience kaafi badhiya raha. Pehli mulaqat me hi unhone fabric aur design ke achhe options samjhaye aur measurement bilkul accurate liya. Stitching aur lace work ki safai dekh kar sabko bahut pasand aaya, trial par fitting bilkul perfect baithi aur event se pehle hi time par dress ready mil gayi.',
  ],
};

/* =====================================================================
   ENGINE  (Master Length Rotation + Single-Keyword Selection + Strict Alignment)
   ===================================================================== */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const countWords = (t) => t.trim().split(/\s+/).filter(Boolean).length;

function pickWeighted(items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = Math.random() * total;
  for (const i of items) {
    if ((r -= i.w) <= 0) return i;
  }
  return items[0];
}

function pickModel(recentModels) {
  const flat = [];
  for (const sr of MODEL_SERIES) {
    const total = sr.variants.reduce((a, v) => a + v[1], 0);
    for (const [name, vw] of sr.variants) {
      if (recentModels.includes(name)) continue;
      flat.push({ name, series: sr.n, w: sr.w * (vw / total) });
    }
  }
  return pickWeighted(flat.length ? flat : [{ name: MODEL_SERIES[0].variants[0][0], series: MODEL_SERIES[0].n, w: 1 }]);
}

/* ---- Master Dynamic Length System (1 to 8 Lines · Forced Tier Rotation) ----
   Har review ek hi size ka nahi aayega:
   - short  (1–2 lines): 10–23 words  (crisp & direct)
   - medium (3–5 lines): 26–58 words  (balanced story)
   - long   (6–8 lines): 62–104 words (detailed experience)
   Consecutive reviews kabhi same bucket repeat nahi karte! */
const LENGTHS = [
  {
    w: 11,
    lines: 1,
    bucket: 'short',
    min: 9,
    max: 15,
    rule: 'STRICTLY ONE short line (1 crisp sentence, 10 to 15 words total). Be super brief and direct.',
  },
  {
    w: 20,
    lines: 2,
    bucket: 'short',
    min: 16,
    max: 24,
    rule: 'STRICTLY TWO short lines (1 to 2 crisp sentences, 17 to 23 words total). Keep it short and punchy.',
  },
  {
    w: 15,
    lines: 3,
    bucket: 'medium',
    min: 26,
    max: 35,
    rule: 'THREE lines (2 natural sentences, 27 to 34 words total).',
  },
  {
    w: 16,
    lines: 4,
    bucket: 'medium',
    min: 37,
    max: 47,
    rule: 'FOUR lines (3 sentences, 38 to 46 words total).',
  },
  {
    w: 11,
    lines: 5,
    bucket: 'medium',
    min: 49,
    max: 60,
    rule: 'FIVE lines (3 to 4 sentences, 50 to 59 words total).',
  },
  {
    w: 12,
    lines: 6,
    bucket: 'long',
    min: 62,
    max: 74,
    rule: 'SIX detailed lines (4 sentences, 63 to 73 words total). Share concrete details about fabric, fitting, guidance and delivery.',
  },
  {
    w: 9,
    lines: 7,
    bucket: 'long',
    min: 75,
    max: 88,
    rule: 'SEVEN detailed lines (4 to 5 sentences, 76 to 87 words total). Tell the full experience from consultation and fabric choice to trial fitting and timely delivery.',
  },
  {
    w: 6,
    lines: 8,
    bucket: 'long',
    min: 89,
    max: 105,
    rule: 'EIGHT rich lines (5 to 6 sentences, 90 to 103 words total). Write a thorough heartfelt story covering the occasion, design guidance, fabric & workmanship, fitting trial, timely delivery and compliments received.',
  },
];

const SERVER_LENGTHS = [];

function chooseLength(recent, minLines = 1) {
  const history = recent.length ? recent : SERVER_LENGTHS;
  const lastEntries = history.filter((r) => r && r.lines).slice(-3);
  const lastLines = lastEntries.map((r) => r.lines);
  const lastBucket = lastEntries.length
    ? lastEntries[lastEntries.length - 1].bucket ||
      (lastEntries[lastEntries.length - 1].lines <= 2
        ? 'short'
        : lastEntries[lastEntries.length - 1].lines <= 5
          ? 'medium'
          : 'long')
    : null;
  const recentBuckets = lastEntries.slice(-2).map(
    (r) => r.bucket || (r.lines <= 2 ? 'short' : r.lines <= 5 ? 'medium' : 'long')
  );

  let pool = LENGTHS.filter((x) => x.lines >= minLines);

  // Step 1: Never repeat the same length bucket twice in a row (e.g. short -> medium -> long -> short)
  if (lastBucket) {
    const diffBucket = pool.filter((x) => x.bucket !== lastBucket);
    if (diffBucket.length) pool = diffBucket;
  }

  // Step 2: If last 2 reviews covered 2 different buckets (e.g. short + medium), strongly prefer the 3rd bucket (long)
  if (recentBuckets.length === 2 && recentBuckets[0] !== recentBuckets[1]) {
    const thirdBucket = pool.filter((x) => !recentBuckets.includes(x.bucket));
    if (thirdBucket.length && chance(0.82)) {
      pool = thirdBucket;
    }
  }

  // Step 3: Avoid repeating any exact line count from the last 3 reviews
  const freshLines = pool.filter((x) => !lastLines.includes(x.lines));
  if (freshLines.length) pool = freshLines;

  return pickWeighted(pool);
}

function choosePersona(recent) {
  const lastVoices = recent.map((r) => r.voice).filter(Boolean).slice(-12);
  const lastClass = recent.map((r) => r.cls).filter(Boolean).slice(-2);

  let pool = PERSONAS.filter((v) => !lastVoices.includes(v.id));
  if (lastClass.length === 2 && lastClass[0] === lastClass[1]) {
    const diffClass = pool.filter((v) => v.cls !== lastClass[1]);
    if (diffClass.length) pool = diffClass;
  }
  return pick(pool.length ? pool : PERSONAS);
}

function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-12);
  const pool = ALL_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : ALL_TOPICS)];
}

// Single-keyword selection only: sirf chuna hua 1 keyword hi process hoga
function chosenChips(body) {
  const labels = Array.isArray(body.selectedChips) ? body.selectedChips : [];
  const valid = labels.filter((l) => typeof l === 'string' && CHIPS[l]).slice(0, 1);
  return valid.map((l) => ({ label: l, ...CHIPS[l] }));
}

function chooseFrom(list, key, recent, n = 8) {
  const last = recent.map((r) => r[key]).filter((v) => v !== undefined && v !== null).slice(-n);
  const pool = list.filter((x) => !last.includes(x));
  return pick(pool.length ? pool : list);
}

const SERVER_KWS = [];

function chooseKeyword(recent, allowedList = SEO_KEYWORDS) {
  let used = recent.map((r) => r.seo).filter(Boolean).slice(-15);
  if (!used.length) used = SERVER_KWS.slice(-15);
  const pool = allowedList.filter((k) => !used.includes(k));
  return pick(pool.length ? pool : allowedList);
}

const BANNED_OPENINGS = [
  'Great', 'Best', 'Amazing', 'Excellent', 'Highly recommend', 'Bhai', 'Superb', 'Awesome', 'The staff here',
  'Outstanding', 'Fantastic', 'Wonderful', 'Perfect', 'Must visit', 'Trust me',
];

const AI_PHRASES = /seamless|hassle[- ]free|top[- ]notch|look no further|go-to|game[- ]changer|one[- ]stop|unparalleled|exceptional|impeccable|commendable|must[- ]visit|highly recommended|hands down|truly|delighted|kudos|—|–/i;

const DANGLING = new Set([
  'to', 'aur', 'ki', 'ke', 'ka', 'se', 'me', 'mein', 'par', 'pe', 'ko', 'toh',
  'and', 'but', 'the', 'a', 'an', 'of', 'in', 'on', 'for', 'with', 'at', 'that',
  'so', 'if', 'or', 'because', 'jo', 'jab', 'agar', 'lekin', 'ya', 'jaise', 'kyunki',
]);

const HINDI_WORDS = new Set([
  'hai', 'hain', 'nahi', 'nahin', 'bahut', 'bohot', 'bhot', 'mera', 'meri', 'mere', 'mujhe', 'hume',
  'aur', 'ki', 'ke', 'ka', 'ko', 'se', 'par', 'pe', 'tha', 'thi', 'kiya', 'mila', 'mil', 'gaya', 'gayi',
  'liya', 'wala', 'wale', 'jo', 'kaafi', 'accha', 'acha', 'achha', 'sach', 'yahan', 'yaha', 'kar', 'karke', 'raha',
  'rahe', 'rahi', 'laga', 'lagi', 'bilkul', 'ekdum', 'sab', 'kuch', 'koi', 'phir', 'fir', 'bhi', 'toh', 'lekin',
  'isliye', 'abhi', 'dekh', 'dekha', 'diya', 'dikhaya', 'samjhaya', 'sahi', 'pyara', 'shaadi', 'aap', 'aapne',
  'paise', 'kam', 'jyada', 'zyada', 'badhiya', 'mast', 'yaar', 'mein', 'yeh', 'ye', 'woh', 'wo', 'ne', 'hu', 'hun', 'tak', 'wahan', 'sabse',
]);

const KW_STOP_WORDS = new Set([
  'liz', 'fairy', 'moon', 'boutique', 'sultan', 'bathery', 'wayanad', 'kerala',
  'cheeral', 'nambikkolly', 'bridal', 'fashion', 'designer', 'custom', 'best', 'near', 'in', 'and', 'for',
]);

/* ------------------ Memory & 50-Review Anti-Repetition ------------------ */
const HISTORY = [];
const HITS = new Map();

const openingOf = (text) => text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean).slice(0, 3).join(' ');
const wordSet = (t) =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KW_STOP_WORDS.has(w))
  );

function tooSimilar(text, recentOpenings) {
  const open = openingOf(text);
  if (recentOpenings.includes(open)) return true;
  const ws = wordSet(text);
  for (const h of HISTORY) {
    if (h.open === open) return true;
    if (ws.size < 7 || h.ws.size < 7) continue;
    let inter = 0;
    for (const w of ws) if (h.ws.has(w)) inter++;
    const union = ws.size + h.ws.size - inter || 1;
    if (inter / union > 0.36) return true; // Strict 36% similarity limit across last 120 reviews
  }
  return false;
}

function remember(text) {
  HISTORY.push({ open: openingOf(text), ws: wordSet(text) });
  while (HISTORY.length > HISTORY_SIZE) HISTORY.shift();
}

function rateLimited(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const arr = (HITS.get(ip) || []).filter((t) => now - t < 5 * 60 * 1000);
  arr.push(now);
  HITS.set(ip, arr);
  if (HITS.size > 2000) {
    for (const [k, v] of HITS) if (!v.some((t) => now - t < 5 * 60 * 1000)) HITS.delete(k);
  }
  return arr.length > 35; // 5 minute me 35 requests allowed
}

/* ------------------ Auto-Repair & Cleaning Pipeline ------------------ */
function scrubRobotic(text) {
  const startedUpper = /^[A-Z]/.test(text);
  let t = text
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\btruly\s+/gi, '')
    .replace(/\bseamless(ly)?\b/gi, (m, ly) => (ly ? 'smoothly' : 'smooth'))
    .replace(/\bhassle[- ]free\b/gi, 'easy')
    .replace(/\btop[- ]notch\b/gi, 'very good')
    .replace(/\bexceptional(ly)?\b/gi, (m, ly) => (ly ? 'very' : 'very good'))
    .replace(/\bimpeccabl(e|y)\b/gi, (m, e) => (e === 'y' ? 'very well' : 'very good'))
    .replace(/\bcommendable\b/gi, 'good')
    .replace(/\bunparalleled\b/gi, 'very good')
    .replace(/\bgo-to\b/gi, 'favourite')
    .replace(/\bgame[- ]changer\b/gi, 'big plus')
    .replace(/\bone[- ]stop\b/gi, 'complete')
    .replace(/\bmust[- ]visit\b/gi, 'worth visiting')
    .replace(/\bhighly recommended\b/gi, 'recommended')
    .replace(/\bhands down,?\s*/gi, '')
    .replace(/\bdelighted\b/gi, 'happy')
    .replace(/\bkudos( to)?\b/gi, (m, to) => (to ? 'thanks to' : 'thanks'));
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([.,])/g, '$1').trim();
  if (startedUpper && /^[a-z]/.test(t)) t = t[0].toUpperCase() + t.slice(1);
  return t;
}

function cleanReview(text, useFullStop) {
  let t = text
    .replace(/[*#]/g, '')
    .replace(/^["'`\s]+|["'`\s]+$/g, '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/[—–]/g, ', ');

  if (useFullStop) {
    t = t
      .replace(/!+/g, '.')
      .replace(/\.{2,}|…/g, '.')
      .replace(/\s+([.,])/g, '$1')
      .replace(/\.(?=[A-Za-z])/g, '. ')
      .replace(/\.\s*\./g, '.')
      .replace(/,\s*\./g, '.');
  } else {
    t = t
      .replace(/!+/g, ',')
      .replace(/\.{2,}|…/g, ' ')
      .replace(/\.\s+/g, ', ')
      .replace(/\.+$/g, '');
  }

  return t
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function fixCutOff(text) {
  let parts = text.trim().replace(/[,\-\s]+$/g, '').split(/\s+/);
  while (parts.length > 5) {
    const last = parts[parts.length - 1].toLowerCase().replace(/[^a-z]/g, '');
    if (!DANGLING.has(last)) break;
    parts.pop();
    parts = parts.join(' ').replace(/[,\-\s]+$/g, '').split(/\s+/);
  }
  return parts.join(' ');
}

function trimToLimit(text, maxWords, stillOk) {
  const m = text.match(/^([\s\S]*?)([\s\uFE0F\u200D\p{Extended_Pictographic}]*)$/u);
  const core = m ? m[1].trim() : text;
  const tail = m ? m[2].trim() : '';
  const sentences = core.split(/(?<=[.,])\s+/).filter(Boolean);

  while (countWords(sentences.join(' ')) > maxWords && sentences.length > 2) {
    let removed = false;
    for (let i = sentences.length - 1; i >= 1; i--) {
      const test = sentences.filter((_, j) => j !== i).join(' ');
      if (!stillOk(test)) continue;
      sentences.splice(i, 1);
      removed = true;
      break;
    }
    if (!removed) break;
  }
  const out = sentences.join(' ');
  return tail ? `${out} ${tail}` : out;
}

function finalizeReview(text, useFullStop) {
  const m = text.match(/^([\s\S]*?)([\s\p{Extended_Pictographic}\uFE0F\u200D]*)$/u);
  let core = (m ? m[1] : text).replace(/[,;:\-\s]+$/g, '').trim();
  const tail = (m ? m[2] : '').replace(/\s+/g, '');

  if (useFullStop) {
    if (!/\.$/.test(core)) core += '.';
  } else {
    core = core.replace(/\.+$/g, '').trim();
  }
  return tail ? `${core} ${tail}` : core;
}

function looksCutOff(text) {
  const last = text.split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
  return DANGLING.has(last) || /[,\-]$/.test(text.trim());
}

function hindiCount(text) {
  return text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => HINDI_WORDS.has(w)).length;
}

function languageOk(text, language, words) {
  const h = hindiCount(text);
  if (language === 'HINGLISH') return h >= Math.max(2, Math.floor(words * 0.18));
  return h <= 2;
}

function startsBanned(text) {
  const t = text.trim().toLowerCase();
  return BANNED_OPENINGS.some((b) => t.startsWith(b.toLowerCase()));
}

/* ------------------ Compressed Prompt Builder (Length-Aware + Strict Alignment) ------------------ */
function buildPrompt(body, recent) {
  const language = body.language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH';
  const businessName = String(body.businessName || '').slice(0, 120);
  const category = String(body.category || '').slice(0, 200);
  const description = String(body.description || '').slice(0, 600);
  const city = String(body.city || '').slice(0, 120);

  const recentModels = recent.map((r) => r.model).filter(Boolean).slice(-6);
  const chips = chosenChips(body);
  const activeChip = chips[0] || null;
  const isServiceChip = Boolean(activeChip && activeChip.strictRule);

  const length = chooseLength(recent, 1);
  const isShort = length.bucket === 'short';
  const isLong = length.bucket === 'long';

  const picked = !isServiceChip && !isShort && chance(0.58) ? pickModel(recentModels) : null;
  const model = picked ? picked.name : null;

  const persona = isServiceChip
    ? { id: `chip_${activeChip.id}`, cls: 'upper', text: pick(activeChip.personas) }
    : choosePersona(recent);

  const primaryTopic = activeChip
    ? { id: activeChip.id, text: activeChip.text, must: activeChip.must, forbid: activeChip.forbid || null }
    : chooseTopic(recent);
  const extraChips = [];

  let bonusTopic = null;
  let secondBonusTopic = null;
  if (length.lines >= 4 && (isLong || chance(0.65))) {
    const bonusPool = isServiceChip ? SUPPORTING_TOPICS : ALL_TOPICS;
    const recentTopics = recent.map((r) => r.topic).filter(Boolean).slice(-12);
    const freshPool = bonusPool.filter((t) => t !== primaryTopic.id && !recentTopics.includes(t));
    const candidateKey = pick(freshPool.length ? freshPool : bonusPool.filter((t) => t !== primaryTopic.id));
    if (candidateKey && TOPICS[candidateKey]) bonusTopic = TOPICS[candidateKey];

    // 6–8 line long reviews get a second supporting detail so they stay naturally rich without fluff
    if (isLong) {
      const secondPool = SUPPORTING_TOPICS.filter(
        (t) => t !== primaryTopic.id && (!bonusTopic || t !== bonusTopic.id)
      );
      const secondKey = pick(secondPool);
      if (secondKey && TOPICS[secondKey]) secondBonusTopic = TOPICS[secondKey];
    }
  }

  const opener = isServiceChip
    ? pick(activeChip.openers)
    : chooseFrom(OPENERS, 'opener', recent, 9);
  const middleFlow = isServiceChip
    ? pick(activeChip.middleFlows)
    : chooseFrom(MIDDLE_FLOWS, 'mid', recent, 5);
  const ending = chooseFrom(ENDINGS, 'ending', recent, 5);

  const hasSpellingSlip = chance(0.10);
  const style = hasSpellingSlip
    ? 'casual WhatsApp typing with 1 or 2 natural human spelling slips (like real customers typing fast on phone)'
    : pick(WRITING_STYLES);
  const useFullStop = chance(0.80);
  const hinglishLevel = pick(HINGLISH_LEVELS);
  const buyerLine = isShort
    ? ''
    : isServiceChip
      ? pick(activeChip.buyerLines) + ' '
      : length.lines >= 3 && chance(0.5)
        ? pick(BUYER_LINES) + ' '
        : '';

  const mentionName = length.lines >= 3 && chance(0.45);
  const mentionDesigner = length.lines >= 4 && (primaryTopic.id === 'designer_guidance' ? chance(0.65) : chance(0.28));
  const designerLabel = chance(0.6) ? 'Liz' : OWNER_NAME;
  const useEmoji = chance(0.08);

  // 1-line reviews stay super crisp; 2+ lines include the natural SEO keyword
  const includeSeo = length.lines >= 2;
  const seo = chooseKeyword(recent, isServiceChip ? activeChip.seoKeywords : SEO_KEYWORDS);
  const kwPlacement = pick(KEYWORD_PLACEMENTS);

  const languageBlock =
    language === 'HINGLISH'
      ? `LANGUAGE: HINGLISH = Hindi sentences typed in Roman/English letters like an Indian shopper on WhatsApp. Level: ${hinglishLevel}. Hindi grammar (hai, tha, kiya, mila, nahi, bahut, aur, ke liye). Boutique/bridal/SEO words can stay in English. Never write a full English sentence. No Devanagari.`
      : `LANGUAGE: Simple natural Indian English. Do not use Hindi words.`;

  const examples = shuffle(EXAMPLES[language]).map((e) => `- ${e}`).join('\n');

  const punctuationRule = useFullStop
    ? `- FULL STOPS: End every sentence with a full stop (.) and end the review with a full stop (.). No exclamation marks or dashes.`
    : `- NO FULL STOPS: Do NOT use a full stop (.) anywhere. Use commas, "aur"/"and", or natural flow.`;

  const prompt = `${languageBlock}

You are ${persona.text}. ${buyerLine}You visited or ordered from this ${SHOP_WORD} for ${isServiceChip ? activeChip.text : PRODUCT_WORD} and are writing a Google Maps review.
Business: ${businessName} (${city}) | ${category}
About: ${description}

Tone samples (feel only, never copy words/structure):
${examples}

THIS REVIEW:
- TARGET LENGTH (CRITICAL — DO NOT IGNORE): ${length.rule} You MUST stay strictly within ${length.min} to ${length.max} words.
- Main topic: ${primaryTopic.text}.
${isServiceChip ? `- STRICT TOPIC BOUNDARY: ${activeChip.strictRule}` : ''}
${bonusTopic ? `- Also weave in a natural mention of ${bonusTopic.text}.` : '- Keep it focused strictly on the main topic.'}
${secondBonusTopic ? `- Since this is a longer review, also naturally touch on ${secondBonusTopic.text}.` : ''}
- Style: ${style}.
- Opening: ${opener}.
${length.lines >= 4 ? `- Middle flow: ${middleFlow}.` : ''}
${length.lines >= 3 ? `- Ending: ${ending}.` : '- Stop immediately after the short point — no extra wrap-up sentence.'}
${includeSeo ? `- SEO KEYWORD (MANDATORY): Naturally include the phrase "${seo}" ${kwPlacement}.` : '- Keep it ultra-brief; no need to force a long keyword phrase.'}
${mentionName ? `- Mention "${businessName}" once naturally.` : '- Do not repeat the full boutique name.'}
${model ? `- You may mention ${model}.` : ''}
${mentionDesigner ? `- Mention "${designerLabel}" once naturally.` : '- Do not name any person.'}
${useEmoji ? '- One emoji at the very end is allowed.' : '- No emojis.'}

RULES:
- ONE single paragraph. No line breaks, bullets, or title.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
- Sound like a real human customer praising from the heart, not an ad. No hashtags, slogans, keyword stuffing, or heavy marketing words.
- No fake facts: no other boutique names, no exact rupee dress prices or stitching charges, no fake discount percentages, and do not claim wheelchair accessibility.
- Complete thought only. Output ONLY the review text.`;

  return { prompt, length, persona, topic: primaryTopic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop };
}

async function callGemini(apiKey, payload, signal) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    }
  );
  const data = await res.json();
  return { res, data };
}

/* ------------------ Single-Shot Attempt + Auto-Repair ------------------ */
async function attempt(apiKey, body, recent, signal, strict = true) {
  const built = buildPrompt(body, recent);
  const { prompt, length, persona, topic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop } = built;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: `Write the review for ${body.businessName} now.` }] }],
    systemInstruction: { parts: [{ text: prompt }] },
    generationConfig: {
      temperature: 1.0,
      topP: 0.95,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    },
  };

  try {
    const { res, data } = await callGemini(apiKey, payload, signal);
    if (!res.ok) return { ok: false, error: data?.error?.message || 'Gemini API request failed.' };

    const candidate = data.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const raw = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    const usage = data.usageMetadata;

    if (!raw.trim()) return { ok: false, error: 'Empty response from Gemini.' };
    if (candidate?.finishReason === 'MAX_TOKENS') return { ok: false, error: 'Response was cut off.' };

    let review = scrubRobotic(raw);
    review = fixCutOff(cleanReview(review, useFullStop));
    if (looksCutOff(review)) return { ok: false, error: 'Review ended mid-sentence.' };

    const stillOk = (t) => topic.must.test(t) && extraChips.every((c) => c.must.test(t));

    let words = countWords(review);
    if (words > length.max + 4) {
      review = trimToLimit(review, length.max + 2, stillOk);
      words = countWords(review);
    }

    review = finalizeReview(review, useFullStop);
    words = countWords(review);

    // Strict length guardrails so 1-2 line reviews stay truly short and 6-8 line reviews stay truly detailed
    const maxPad = length.bucket === 'short' ? (strict ? 3 : 6) : (strict ? 7 : 14);
    const minFactor = length.bucket === 'long' ? (strict ? 0.82 : 0.72) : (strict ? 0.78 : 0.68);
    const maxAllowed = length.max + maxPad;
    const minAllowed = Math.max(7, Math.floor(length.min * minFactor));

    if (words > maxAllowed) return { ok: false, error: 'Review too long for target length.' };
    if (words < minAllowed) return { ok: false, error: 'Review too short for target length.' };
    if (/[\u0900-\u097F]/.test(review)) return { ok: false, error: 'Devanagari used.' };
    if (AI_PHRASES.test(review)) return { ok: false, error: 'Robotic phrase used.' };
    if (startsBanned(review)) return { ok: false, error: 'Banned opening used.' };
    if (!languageOk(review, language, words)) return { ok: false, error: 'Wrong language style.' };
    if (!topic.must.test(review)) return { ok: false, error: 'Review missed the selected topic.' };
    if (topic.forbid && topic.forbid.test(review)) return { ok: false, error: 'Review mentioned an unrelated service.' };
    if (extraChips.some((c) => !c.must.test(review))) return { ok: false, error: 'Review missed a selected keyword.' };

    const recentOpenings = recent.map((r) => r.open).filter(Boolean);
    if (tooSimilar(review, recentOpenings)) return { ok: false, error: 'Too similar to an earlier review.' };

    return {
      ok: true,
      review,
      usage,
      meta: {
        lines: length.lines,
        bucket: length.bucket,
        voice: persona.id,
        cls: persona.cls,
        topic: topic.id,
        opener,
        mid: middleFlow,
        ending,
        seo,
        model: model || null,
        open: openingOf(review),
      },
    };
  } catch (e) {
    return {
      ok: false,
      error: e?.name === 'AbortError' ? 'Request timed out.' : e?.message || 'Request failed.',
    };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API Key not configured.' }, { status: 500 });
    }
    if (rateLimited(request)) {
      return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
    }

    const recent = (Array.isArray(body.recentLengths) ? body.recentLengths : [])
      .filter((r) => r && typeof r === 'object')
      .slice(-RECENT_WINDOW);

    let lastError = 'Failed to generate review draft.';

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const strict = round === 0;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);

      const result = await attempt(apiKey, body, recent, controller.signal, strict);
      clearTimeout(timer);

      if (result.ok) {
        remember(result.review);
        SERVER_KWS.push(result.meta.seo);
        while (SERVER_KWS.length > SEO_KEYWORDS.length) SERVER_KWS.shift();
        SERVER_LENGTHS.push({ lines: result.meta.lines, bucket: result.meta.bucket });
        while (SERVER_LENGTHS.length > RECENT_WINDOW) SERVER_LENGTHS.shift();

        if (result.usage) {
          console.log(
            `[API Cost] ${MODEL} | In: ${result.usage.promptTokenCount} | Out: ${result.usage.candidatesTokenCount} | Total: ${result.usage.totalTokenCount}`
          );
        }
        return NextResponse.json({ review: result.review, meta: result.meta });
      }
      lastError = result.error;
    }

    throw new Error(lastError);
  } catch (error) {
    console.error('API Review Generation Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate review draft.' },
      { status: 500 }
    );
  }
}
