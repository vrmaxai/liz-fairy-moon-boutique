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
   Founder / Designer: Liz Joseph | Operating Since 2010
   Google Category: Fashion Designer (Custom clothing design & Tailoring)
   Verified Address: M777+HJP Cheeral - Nambikkolly, Short cut Road,
                     Sultan Bathery, Wayanad, Kerala 673592
   Verified Phone: +91 80893 64897 | Place ID: ChIJpdFwCqQIpjsR6ZPtkR64FpQ
   Rating: 4.9★ | Timings: Mon–Sat 10:00 AM – 6:00 PM (Sun Closed)
   100% Verified Services & Creations:
   1. Custom Bridal & Occasion Creations:
      - Custom Wedding Gowns
      - Custom Wedding Blouses with detailed hand work (embroidery/beadwork/aari)
      - Custom Lehengas
      - Custom Churidhars
   2. Kids & Milestone Wear:
      - Custom Baptism Dresses
      - Custom Kids Frocks
   3. Saree Handwork & Retail Sales:
      - Custom Saree Hand Work (embroidery, cutwork & delicate hand detailing)
      - Saree and Churidhar Sales (curated ready-to-buy sarees & churidhars)
   4. Nail Art & Fashion Design Tailoring:
      - Nail Art services
      - Custom clothing design, accurate measurements, neat tailoring & timely delivery
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || 'Liz Joseph';
const SHOP_WORD = 'fashion designer boutique and custom tailoring studio';
const PRODUCT_WORD = 'a custom wedding gown, handwork wedding blouse, lehenga, churidhar, party wear, Baptism dress, kids frock, saree handwork, saree & churidhar shopping, nail art or custom tailoring';

// Verified Creation & Service Category groups (MODEL_SERIES):
const MODEL_SERIES = [
  { n: 'wedding gown|bridal gown|white gown|lace gown',                        w: 10, variants: [['Custom Wedding Gown', 5], ['Lace Bridal Wedding Gown', 4]] },
  { n: 'wedding blouse|hand work blouse|bridal blouse|aari|embroidery blouse', w: 10, variants: [['Wedding Blouse with Hand Work', 5], ['Custom Bridal Handwork Blouse', 4]] },
  { n: 'lehenga|lehanga|churidhar|churidar|party wear|occasion wear',          w: 10, variants: [['Custom Designer Lehenga', 5], ['Custom-Stitched Churidhar', 5], ['Custom Party & Occasion Wear', 4]] },
  { n: 'baptism|baptisum|kids frock|kids frocks|frock',                        w: 9,  variants: [['Custom Baptism Dress', 5], ['Custom Kids Frock', 5]] },
  { n: 'saree hand work|saree handwork|saree sales|churidhar sales',           w: 9,  variants: [['Saree Hand Work', 5], ['Saree & Churidhar Collection', 4]] },
  { n: 'nail art|bridal nail|nails|tailoring|alteration',                      w: 8,  variants: [['Custom Nail Art', 4], ['Bridal Nail Art', 3], ['Custom Clothing Design & Tailoring', 4]] },
];

// Dedicated Local SEO Keywords covering Sultan Bathery, Wayanad, Cheeral & Kerala
const SEO_KEYWORDS = [
  'best fashion designer in Sultan Bathery',
  'Liz Fairy Moon Boutique Sultan Bathery',
  'custom wedding gowns in Wayanad Kerala',
  'wedding blouse with hand work in Sultan Bathery',
  'custom lehenga designer in Wayanad Kerala',
  'best churidhar stitching and tailoring in Sultan Bathery',
  'Baptism dress designer in Sultan Bathery Wayanad',
  'custom kids frocks boutique in Wayanad',
  'party wear and occasion dresses in Sultan Bathery',
  'saree hand work boutique in Sultan Bathery Kerala',
  'saree and churidhar shop in Cheeral Sultan Bathery',
  'nail art studio in Sultan Bathery Wayanad',
  'custom clothing design and tailoring in Wayanad',
  'trusted fashion boutique in Sultan Bathery since 2010',
  'bridal handwork blouse stitching in Wayanad',
  'custom designer boutique in Sultan Bathery 673592',
  'top rated tailoring boutique in Sultan Bathery',
  'handmade wedding gowns and lehengas in Wayanad',
  'best ladies fashion designer in Sultan Bathery Wayanad',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics: id, prompt text, aur check regex — 100% matched to verified services
const TOPICS = {
  location: {
    id: 'location',
    text: 'the welcoming Wayanad boutique location: nestled on Cheeral–Nambikkolly Short cut Road in Sultan Bathery, Wayanad, Kerala — a trusted local destination for custom fashion design and tailoring',
    must: /sultan bathery|bathery|wayanad|cheeral|nambikkolly|kerala|673592|location|boutique|studio/i,
  },
  wedding_gown: {
    id: 'wedding_gown',
    text: 'custom wedding gowns: dreamy bespoke bridal wedding gowns crafted with delicate lace, graceful fall and flattering silhouette',
    must: /wedding gown|bridal gown|gown|gowns|bridal|wedding dress|lace|silhouette/i,
  },
  wedding_blouse: {
    id: 'wedding_blouse',
    text: 'custom wedding blouses with intricate hand work: neatly embroidered bridal blouses with fine beadwork, handwork detailing and spotless shoulder-and-sleeve fitting',
    must: /blouse|blouses|hand work|handwork|embroidery|bead|aari|bridal blouse|wedding blouse|fitting/i,
  },
  lehenga: {
    id: 'lehenga',
    text: 'custom-designed lehengas: rich, well-flared custom lehengas tailored cleanly to personal colour and design preferences for weddings and celebrations',
    must: /lehenga|lehanga|lehengas|flare|skirt|custom|wedding|festive|tailor/i,
  },
  churidhar: {
    id: 'churidhar',
    text: 'custom-stitched churidhars: comfortable, neatly tailored churidhars with clean neckline design, soft lining and accurate everyday or festive fit',
    must: /churidhar|churidar|churidhars|suit|stitch|stitching|tailoring|fit|neckline/i,
  },
  baptism_dress: {
    id: 'baptism_dress',
    text: 'custom Baptism dresses: dainty, soft-lined Baptism dresses crafted gently so babies stay comfortable and look adorable through the church ceremony',
    must: /baptism|baptisum|christening|baby|ceremony|church|soft|dainty|dress|gown/i,
  },
  kids_frocks: {
    id: 'kids_frocks',
    text: 'custom kids frocks: adorable, skin-friendly custom frocks for kids stitched with neat frills, soft inner linings and comfortable sizing',
    must: /kids|kid|frock|frocks|child|children|girl|cute|soft|lining|dress/i,
  },
  party_occasion_wear: {
    id: 'party_occasion_wear',
    text: 'custom party wear and occasion outfits: bespoke engagement, reception and festive dresses designed to match the celebration theme and personal style',
    must: /party|occasion|engagement|reception|festive|outfit|outfits|dress|gown|custom|celebration/i,
  },
  saree_handwork: {
    id: 'saree_handwork',
    text: 'custom saree hand work: delicate hand embroidery, cutwork and neat border detailing done on sarees that elevates the entire bridal or festive look',
    must: /saree|sarees|hand work|handwork|embroidery|border|detailing|workmanship|hand/i,
  },
  saree_churidhar_sales: {
    id: 'saree_churidhar_sales',
    text: 'saree and churidhar sales: tasteful ready-to-buy collection of sarees and churidhars in quality fabrics and fresh colours right inside the boutique',
    must: /saree|sarees|churidhar|churidar|sales|collection|shop|shopping|bought|buy|fabric|colours|colors/i,
  },
  nail_art: {
    id: 'nail_art',
    text: 'neat, elegant nail art: clean, stylish nail art that pairs gracefully with bridal gowns, sarees or party outfits',
    must: /nail|nails|nail art|manicure|neat|elegant|finish|design/i,
  },
  custom_tailoring: {
    id: 'custom_tailoring',
    text: 'custom clothing design and tailoring: accurate measurements, strong workmanship, neat seams, first-trial fit and reliable alterations',
    must: /design|tailor|tailoring|stitch|stitching|fit|fitting|measurement|workmanship|finishing|alteration/i,
  },
  fit_fabrics: {
    id: 'fit_fabrics',
    text: 'quality fabrics and spotless first-trial fitting: rich breathable fabrics, neat inner linings and flattering custom fit with strong workmanship',
    must: /fabric|fabrics|fit|fitting|quality|workmanship|lining|comfortable|neat|finishing/i,
  },
  timely_delivery: {
    id: 'timely_delivery',
    text: 'timely delivery before the event date: finished custom outfits right on schedule ahead of weddings or family functions with zero last-minute stress',
    must: /time|timely|on time|schedule|deliver|delivery|ready|event|wedding|prompt|before/i,
  },
  designer_guidance: {
    id: 'designer_guidance',
    text: 'warm personal guidance from Liz Joseph and team: patient help choosing fabrics, handwork patterns, necklines and shades without rushing',
    must: /liz|designer|staff|team|consult|guidance|guide|suggest|listen|polite|friendly|warm|patient/i,
  },
  repeat: {
    id: 'repeat',
    text: 'trusted repeat boutique since 2010: families in Sultan Bathery and Wayanad keep coming back for wedding outfits, handwork blouses, churidhars and kids frocks',
    must: /again|regular|always|family|repeat|recommend|2010|years|trust|trusted/i,
  },
};

// Frontend liz-fairy-moon-boutique/app/page.js ke exact short chip labels (strict isolation + 100% actual work + extra etc. covered)
const CHIPS = {
  'Wedding Gown': {
    id: 'chip_wedding_gown',
    text: 'custom-designed wedding gowns crafted with delicate lace and graceful bridal fit',
    must: /wedding gown|bridal gown|gown|gowns|bridal|lace/i,
    forbid: /baptism|baptisum|kids frock|frock|nail art|churidhar|lehenga|lehanga|saree/i,
    strictRule: 'Focus strictly on custom Wedding Gowns. Do NOT mention wedding blouses, lehengas, churidhars, Baptism dresses, kids frocks, sarees, or nail art.',
    personas: [
      'a bride from Sultan Bathery / Wayanad who got her custom white lace wedding gown created here, glowing and heartfelt tone',
      'a bride visiting Wayanad for her wedding who ordered her custom wedding gown ahead of the ceremony, relieved by the exact first-trial fit',
    ],
    buyerLines: [
      'You got your custom white lace wedding gown created here.',
      'You ordered a bespoke bridal wedding gown for your big day.',
    ],
    openers: [
      'start with getting your custom wedding gown created at Liz Fairy Moon Boutique',
      'start with how accurately the wedding gown fitting turned out on the first trial',
    ],
    middleFlows: [
      'mention how neatly the lace detailing, seams and inner lining were finished so the wedding gown felt dreamy and comfortable all day',
    ],
    seoKeywords: [
      'custom wedding gowns in Wayanad Kerala',
      'best fashion designer in Sultan Bathery',
      'Liz Fairy Moon Boutique Sultan Bathery',
      'handmade wedding gowns and lehengas in Wayanad',
    ],
  },
  'Handwork Blouse': {
    id: 'chip_wedding_blouse',
    text: 'custom wedding blouses with intricate hand work, fine embroidery, beadwork and spotless bridal fitting',
    must: /blouse|blouses|hand work|handwork|embroidery|bead|aari/i,
    forbid: /baptism|baptisum|kids frock|frock|nail art|churidhar|wedding gown/i,
    strictRule: 'Focus strictly on custom Wedding Blouses with hand work (embroidery/beadwork/aari and tailored fitting). Do NOT mention wedding gowns, churidhars, Baptism dresses, kids frocks, or nail art.',
    personas: [
      'a bride from Wayanad who got her custom wedding blouse with intricate hand work stitched here, thrilled by the neat embroidery and exact shoulder fit',
      'a family member from Sultan Bathery who ordered handwork bridal blouses here and loved the neat finishing and comfort',
    ],
    buyerLines: [
      'You got your custom wedding blouse with intricate hand work designed and stitched here.',
      'You ordered a handwork bridal blouse matched to your wedding saree.',
    ],
    openers: [
      'start with getting your wedding blouse with hand work designed at Liz Fairy Moon Boutique',
      'start with how neat the hand embroidery and exact fitting of your wedding blouse turned out',
    ],
    middleFlows: [
      'highlight the delicate handwork detailing, clean neckline finish and comfortable zero-alteration fit of the wedding blouse',
    ],
    seoKeywords: [
      'wedding blouse with hand work in Sultan Bathery',
      'bridal handwork blouse stitching in Wayanad',
      'best fashion designer in Sultan Bathery',
      'Liz Fairy Moon Boutique Sultan Bathery',
    ],
  },
  'Lehenga': {
    id: 'chip_lehenga',
    text: 'custom-designed lehengas tailored with graceful flare, rich fabrics and neat finishing',
    must: /lehenga|lehanga|lehengas/i,
    forbid: /baptism|baptisum|kids frock|frock|nail art|churidhar|wedding gown/i,
    strictRule: 'Focus strictly on custom Lehengas (design, flare, fabric, fitting). Do NOT mention wedding gowns, churidhars, Baptism dresses, kids frocks, or nail art.',
    personas: [
      'a woman in Wayanad who got a custom lehenga designed and tailored for a wedding function, impressed by the rich flare and exact waist fit',
      'a shopper from Sultan Bathery who ordered a bespoke festive lehenga here, warm and appreciative tone',
    ],
    buyerLines: [
      'You got a custom lehenga designed and stitched here for a wedding celebration.',
      'You ordered a bespoke festive lehenga tailored to your exact measurements.',
    ],
    openers: [
      'start with getting a custom lehenga designed at Liz Fairy Moon Boutique in Sultan Bathery',
      'start with how gracefully the custom lehenga flared and fit right on the first trial',
    ],
    middleFlows: [
      'mention the rich fabric fall, neat waist-and-blouse tailoring and timely delivery of the custom lehenga before the function',
    ],
    seoKeywords: [
      'custom lehenga designer in Wayanad Kerala',
      'handmade wedding gowns and lehengas in Wayanad',
      'best fashion designer in Sultan Bathery',
      'Liz Fairy Moon Boutique Sultan Bathery',
    ],
  },
  'Churidhar': {
    id: 'chip_churidhar',
    text: 'custom-stitched churidhars with neat tailoring, clean necklines and comfortable everyday or festive fit',
    must: /churidhar|churidar|churidhars/i,
    forbid: /baptism|baptisum|kids frock|frock|nail art|wedding gown|lehenga|lehanga/i,
    strictRule: 'Focus strictly on custom-stitched Churidhars (tailoring, fit, neckline, comfort). Do NOT mention wedding gowns, lehengas, Baptism dresses, kids frocks, or nail art.',
    personas: [
      'a local client from Sultan Bathery who gets her custom churidhars stitched here regularly because the fit and neckline finishing are always spot on',
      'a woman from Wayanad who ordered festive churidhars here and loved the soft lining and clean tailoring',
    ],
    buyerLines: [
      'You got custom churidhars designed and stitched here.',
      'You had festive churidhars tailored to your measurements at this boutique.',
    ],
    openers: [
      'start with getting your churidhars custom-stitched at Liz Fairy Moon Boutique',
      'start with how neat the tailoring and comfortable fitting of the churidhar turned out',
    ],
    middleFlows: [
      'highlight the clean neckline detailing, breathable inner lining and accurate measurements that make their custom churidhars super comfortable',
    ],
    seoKeywords: [
      'best churidhar stitching and tailoring in Sultan Bathery',
      'custom clothing design and tailoring in Wayanad',
      'top rated tailoring boutique in Sultan Bathery',
      'Liz Fairy Moon Boutique Sultan Bathery',
    ],
  },
  'Baptism Dress': {
    id: 'chip_baptism',
    text: 'dainty custom Baptism dresses crafted with soft, baby-friendly linings and delicate lace',
    must: /baptism|baptisum|christening/i,
    forbid: /lehenga|lehanga|churidhar|nail art|wedding gown|wedding blouse|saree/i,
    strictRule: 'Focus strictly on custom Baptism dresses. Do NOT mention wedding gowns, wedding blouses, lehengas, churidhars, sarees, or nail art.',
    personas: [
      'young parents from Wayanad who got a custom Baptism dress created for their baby, delighted by the soft inner lining and delicate finish',
      'a family from Sultan Bathery ordering a custom Baptism dress ahead of the church ceremony, grateful for the comfort and timely delivery',
    ],
    buyerLines: [
      'You got a custom Baptism dress created for your baby here.',
      'You ordered a soft-lined Baptism dress for your little one’s church ceremony.',
    ],
    openers: [
      'start with ordering a custom Baptism dress at Liz Fairy Moon Boutique in Sultan Bathery',
      'start with how soft, dainty and comfortable the Baptism dress felt for your baby',
    ],
    middleFlows: [
      'highlight how gentle and skin-friendly the inner lining felt so the baby stayed happy throughout the Baptism ceremony',
    ],
    seoKeywords: [
      'Baptism dress designer in Sultan Bathery Wayanad',
      'best fashion designer in Sultan Bathery',
      'Liz Fairy Moon Boutique Sultan Bathery',
    ],
  },
  'Kids Frocks': {
    id: 'chip_kids_frocks',
    text: 'adorable custom kids frocks stitched with soft inner linings, neat frills and comfortable fit',
    must: /kids|kid|frock|frocks|child|children/i,
    forbid: /baptism|baptisum|nail art|wedding gown|wedding blouse|lehenga|lehanga|saree/i,
    strictRule: 'Focus strictly on custom Kids Frocks. Do NOT mention Baptism dresses, wedding gowns, wedding blouses, lehengas, sarees, or nail art.',
    personas: [
      'a parent from Sultan Bathery who got custom kids frocks stitched for their daughter, happy with the cute design and soft skin-friendly lining',
      'a family in Wayanad ordering custom party frocks for kids, pleased with the neat finishing and comfortable sizing',
    ],
    buyerLines: [
      'You got a custom kids frock designed and stitched here.',
      'You ordered adorable party frocks for kids at Liz Fairy Moon Boutique.',
    ],
    openers: [
      'start with ordering custom kids frocks at Liz Fairy Moon Boutique in Wayanad',
      'start with how cute, soft and comfortable the custom kids frock turned out',
    ],
    middleFlows: [
      'mention the soft non-itchy inner lining, neat frills and accurate kids sizing that made the frock both pretty and easy to wear',
    ],
    seoKeywords: [
      'custom kids frocks boutique in Wayanad',
      'best fashion designer in Sultan Bathery',
      'Liz Fairy Moon Boutique Sultan Bathery',
    ],
  },
  'Party & Occasion Wear': {
    id: 'chip_party_wear',
    text: 'bespoke party wear, engagement, reception and festive outfits tailored cleanly to personal style',
    must: /party|occasion|engagement|reception|festive|outfit|gown|dress/i,
    forbid: /baptism|baptisum|kids frock|frock|nail art|saree sales/i,
    strictRule: 'Focus strictly on custom Party Wear & Occasion outfits (engagement, reception, evening or festive wear). Do NOT mention Baptism dresses, kids frocks, or nail art.',
    personas: [
      'a woman in Wayanad who got a custom party wear outfit designed for a family engagement or reception, impressed by the fabric fall and fit',
      'a shopper from Sultan Bathery ordering custom festive occasion wear here, warm and satisfied tone',
    ],
    buyerLines: [
      'You got a custom party wear outfit created here for an engagement / reception.',
      'You ordered a bespoke festive occasion dress tailored to your measurements.',
    ],
    openers: [
      'start with getting a custom party wear outfit designed at Liz Fairy Moon Boutique',
      'start with how flattering the bespoke occasion wear looked at the celebration',
    ],
    middleFlows: [
      'mention how thoughtfully Liz helped pick the colour, fabric and neckline so the party wear outfit stood out gracefully',
    ],
    seoKeywords: [
      'party wear and occasion dresses in Sultan Bathery',
      'best fashion designer in Sultan Bathery',
      'custom designer boutique in Sultan Bathery 673592',
      'Liz Fairy Moon Boutique Sultan Bathery',
    ],
  },
  'Saree Handwork': {
    id: 'chip_saree_handwork',
    text: 'custom saree hand work with delicate embroidery, beadwork and fine border detailing',
    must: /saree|sarees|hand work|handwork|embroidery/i,
    forbid: /baptism|baptisum|kids frock|frock|nail art|wedding gown|lehenga|lehanga/i,
    strictRule: 'Focus strictly on custom Saree Hand Work (embroidery, cutwork, border detailing on sarees). Do NOT mention wedding gowns, lehengas, Baptism dresses, kids frocks, or nail art.',
    personas: [
      'a bride or family shopper in Wayanad who got delicate hand work done on her saree here, amazed at the neat craftsmanship and rich look',
      'a woman from Sultan Bathery who customized her festive saree with fine hand embroidery at Liz Fairy Moon Boutique',
    ],
    buyerLines: [
      'You got custom hand work done on your festive saree here.',
      'You brought your wedding saree here for delicate hand embroidery and border detailing.',
    ],
    openers: [
      'start with getting custom saree hand work done at Liz Fairy Moon Boutique',
      'start with how intricate and clean the hand work on your saree turned out',
    ],
    middleFlows: [
      'highlight the neat hand embroidery, clean back-finish and thoughtful colour matching that gave the saree a true designer touch',
    ],
    seoKeywords: [
      'saree hand work boutique in Sultan Bathery Kerala',
      'best fashion designer in Sultan Bathery',
      'Liz Fairy Moon Boutique Sultan Bathery',
    ],
  },
  'Saree & Churidhar Sales': {
    id: 'chip_sales',
    text: 'curated saree and churidhar sales with fresh shades, quality fabrics and tasteful festive picks',
    must: /saree|sarees|churidhar|churidar|sales|collection|shop|bought|buy/i,
    forbid: /baptism|baptisum|kids frock|frock|nail art|wedding gown|lehenga|lehanga/i,
    strictRule: 'Focus strictly on Saree and Churidhar Sales (buying ready sarees or churidhar sets/materials from their boutique collection). Do NOT mention wedding gowns, lehengas, Baptism dresses, kids frocks, or nail art.',
    personas: [
      'a shopper in Sultan Bathery who visited for saree and churidhar shopping and loved the handpicked fabrics and fresh colour shades',
      'a local woman from Wayanad buying festive sarees and churidhars at Liz Fairy Moon Boutique, warm and satisfied tone',
    ],
    buyerLines: [
      'You shopped from their curated saree and churidhar collection here.',
      'You bought a festive saree and churidhar set from their boutique in Sultan Bathery.',
    ],
    openers: [
      'start with shopping from the saree and churidhar collection at Liz Fairy Moon Boutique',
      'start with how handpicked and fresh the saree and churidhar fabrics felt in the boutique',
    ],
    middleFlows: [
      'mention the nice variety of quality fabrics, tasteful colour combinations and helpful guidance while picking out sarees and churidhars',
    ],
    seoKeywords: [
      'saree and churidhar shop in Cheeral Sultan Bathery',
      'custom designer boutique in Sultan Bathery 673592',
      'Liz Fairy Moon Boutique Sultan Bathery',
    ],
  },
  'Nail Art': {
    id: 'chip_nail_art',
    text: 'neat, stylish nail art that pairs gracefully with bridal and festive looks',
    must: /nail|nails|nail art/i,
    forbid: /baptism|baptisum|kids frock|frock|churidhar|lehenga|lehanga/i,
    strictRule: 'Focus strictly on Nail Art. Do NOT mention Baptism dresses, kids frocks, churidhars, or lehengas.',
    personas: [
      'a bride or young woman from Sultan Bathery / Wayanad who got nail art done here and loved the neat, elegant finish',
    ],
    buyerLines: [
      'You got stylish nail art done at Liz Fairy Moon Boutique.',
    ],
    openers: [
      'start with getting your nail art done at Liz Fairy Moon Boutique in Sultan Bathery',
      'start with how neat, clean and elegant your nail art looked',
    ],
    middleFlows: [
      'talk about the tidy detailing, tasteful design and long-lasting finish of the nail art that looked lovely in photos',
    ],
    seoKeywords: [
      'nail art studio in Sultan Bathery Wayanad',
      'Liz Fairy Moon Boutique Sultan Bathery',
      'best fashion designer in Sultan Bathery',
    ],
  },
  'Custom Design & Tailoring': {
    id: 'chip_tailoring',
    text: 'custom clothing design, accurate measurements, neat tailoring and reliable alterations',
    must: /design|tailor|tailoring|stitch|stitching|fit|fitting|measurement|workmanship|alteration/i,
  },
  'Perfect Fit & Fabrics': {
    id: 'chip_fit_fabrics',
    text: 'quality fabrics, strong workmanship, neat inner linings and exact first-trial fitting',
    must: /fabric|fabrics|fit|fitting|quality|workmanship|lining|comfortable|neat|finishing/i,
  },
  'Timely Delivery': {
    id: 'chip_delivery',
    text: 'punctual on-time delivery ahead of weddings and family ceremonies with zero stress',
    must: /time|timely|on time|schedule|deliver|delivery|ready|event|wedding|prompt/i,
  },
  'Sultan Bathery Wayanad': {
    id: 'chip_location',
    text: 'trusted fashion designer boutique on Cheeral-Nambikkolly Road in Sultan Bathery, Wayanad since 2010',
    must: /sultan bathery|bathery|wayanad|cheeral|nambikkolly|kerala|2010|location|boutique/i,
  },
};

const ALL_TOPICS = [
  'location', 'wedding_gown', 'wedding_blouse', 'lehenga', 'churidhar',
  'baptism_dress', 'kids_frocks', 'party_occasion_wear', 'saree_handwork',
  'saree_churidhar_sales', 'nail_art', 'custom_tailoring', 'fit_fabrics',
  'timely_delivery', 'designer_guidance', 'repeat',
];

// Neutral supporting topics safe to pair with ANY service chip (never introduces another garment category)
const SUPPORTING_TOPICS = [
  'location', 'custom_tailoring', 'fit_fabrics', 'timely_delivery', 'designer_guidance', 'repeat',
];

// Neutral supporting topics safe to pair with ANY service chip (never introduces another garment category)
const SUPPORTING_TOPICS = [
  'location', 'custom_tailoring', 'designer_guidance', 'repeat',
];

// Socio-Economic Class Matrix (Sultan Bathery / Wayanad / Kerala & NRI Malayali brides & families)
const PERSONAS = [
  { id: 'wayanad_bride', cls: 'upper', text: 'a bride from Sultan Bathery / Wayanad who got her custom wedding gown and handwork wedding blouse created here, glowing and heartfelt tone' },
  { id: 'young_parents', cls: 'upper', text: 'young parents from Wayanad who ordered a custom Baptism dress or kids frock here, delighted by the soft linings and cute finish' },
  { id: 'lehenga_saree_client', cls: 'middle', text: 'a woman from Sultan Bathery who got a custom lehenga and saree hand work done for a family wedding, warm and appreciative tone' },
  { id: 'local_bathery', cls: 'mass', text: 'a local customer from Sultan Bathery / Cheeral Wayanad, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'churidhar_shopper', cls: 'middle', text: 'a shopper from Wayanad who buys sarees and churidhars here and gets custom churidhars tailored for the perfect fit, genuine and clear tone' },
  { id: 'nri_malayali', cls: 'upper', text: 'a Malayali visitor coming home to Wayanad for a wedding or Baptism who ordered custom outfits ahead of time, relieved by the exact fit and timely delivery' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense client, few words, says only what mattered about handwork, tailoring and fit' },
  { id: 'repeat_family', cls: 'middle', text: 'a loyal customer who has been coming to Liz Fairy Moon Boutique since its early years for custom clothing design and tailoring, warm and trusting tone' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like boutique, wedding gown, handwork blouse, lehenga, churidhar, Baptism dress, kids frock, saree, nail art, tailoring',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const OPENERS = [
  'start with the custom outfit or service you got (wedding gown, wedding blouse with hand work, lehenga, churidhar, Baptism dress, kids frock, saree handwork or nail art)',
  'start with visiting Liz Fairy Moon Boutique in Sultan Bathery, Wayanad',
  'start with how accurately the custom tailoring and fitting turned out on the very first trial',
  'start with the intricate hand work on your wedding blouse or saree',
  'start with shopping from their handpicked saree and churidhar collection',
  'start in the middle of a thought, casually',
  'start with how soft and comfortable the Baptism dress or kids frock felt',
  'start with your plain verdict in your own words',
];

// Middle-Part Story Diversity: beech ka flow har review me alag rahe
const MIDDLE_FLOWS = [
  'mention how neatly the lace detailing, hand work embroidery and inner lining were finished on the wedding gown, wedding blouse or saree',
  'highlight the flattering flare and accurate custom tailoring on the lehenga or churidhar with zero last-minute alterations',
  'describe how soft and baby-friendly the custom Baptism dress or kids frock felt during the ceremony',
  'talk about the tasteful saree and churidhar sales collection along with neat nail art styling under one roof',
  'focus on Liz Joseph’s patient design guidance and timely delivery before the event date in Sultan Bathery, Wayanad',
];

const ENDINGS = [
  'end with a small heartfelt thanks to Liz and the boutique team',
  'end by saying you would recommend Liz Fairy Moon Boutique to brides and families in Wayanad',
  'end by saying you will definitely come back for your next custom outfit or saree shopping',
  'end with a short plain remark about receiving so many compliments on the outfit',
  'end with one line about it being a dependable fashion designer and tailoring boutique in Sultan Bathery',
  'just stop naturally after your last point, no wrap-up line',
];

const BUYER_LINES = [
  'You got your custom wedding gown and handwork wedding blouse created here.',
  'You ordered a custom lehenga and saree hand work for a family wedding.',
  'You got a custom Baptism dress and kids frocks stitched here.',
  'You bought sarees and churidhars from their sales collection and got a churidhar custom tailored.',
  'You booked nail art along with custom wedding tailoring here.',
];

// 3 length-varied tone samples per language (short, medium, long feel ke liye)
const EXAMPLES = {
  ENGLISH: [
    'Loved the neat hand work on my wedding blouse and exact first-trial fit at Liz Fairy Moon Boutique.',
    'Got my custom wedding gown and saree hand work done at Liz Fairy Moon Boutique in Sultan Bathery, the embroidery was super clean, fitting was spot on and it was ready ahead of the wedding.',
    'Visited Liz Fairy Moon Boutique on Cheeral Road in Sultan Bathery for my sister’s wedding lehenga, handwork wedding blouse and a few custom churidhars, and was genuinely impressed from the very first consultation. Liz patiently walked us through fabrics, handwork patterns and neckline ideas without pushing anything unnecessary. They also have a lovely saree and churidhar sales collection, and every custom piece fit neatly on the first trial and arrived well before the wedding date.',
  ],
  HINGLISH: [
    'sultan bathery me wedding blouse ka hand work aur fitting dono ekdum neat mili.',
    'sultan bathery wayanad me custom lehenga aur churidhar banwaya tha, tailoring aur handwork dono bahut achhe aaye aur time par ready mil gaya.',
    'cheeral road sultan bathery me Liz Fairy Moon Boutique se wedding gown, handwork wedding blouse aur kids frock banwaya tha aur experience kaafi badhiya raha. Pehli mulaqat me hi unhone fabric aur embroidery designs aaram se samjhaye aur measurement bilkul accurate liya. Saree hand work aur unke saree-churidhar sales collection dono bahut pasand aaye, trial par fitting perfect baithi aur function se pehle time par delivery mil gayi.',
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
- CATALOG ACCURACY: Only mention verified creations and services of Liz Fairy Moon Boutique (custom Wedding Gowns, Wedding Blouses with hand work, Lehengas, Churidhars, Baptism Dresses, Kids Frocks, Party & Occasion Wear, Saree Hand Work, Saree & Churidhar Sales, Nail Art, and Custom Clothing Design & Tailoring). NEVER mention menswear.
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
