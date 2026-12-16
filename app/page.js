"use client";

import { useState, useEffect, useRef, useCallback } from "react";

/* =====================================================================
   GALLERY (safe mode)
   Photos ko /public/ folder me rakho: photo1.webp ... photo16.webp
   - Jo photos milengi wahi gallery me dikhengi
   - Ek bhi photo nahi hui to 5 "Insert your photo here" demo slides dikhengi
   ===================================================================== */
const GALLERY_MAX = 16;
const GALLERY_FOLDER = ""; // Empty means root of public folder
const GALLERY_EXT = "webp";
const PLACEHOLDER_COUNT = 5;

const GALLERY_CANDIDATES = Array.from(
  { length: GALLERY_MAX },
  (_, i) => `${GALLERY_FOLDER}/photo${i + 1}.${GALLERY_EXT}`
);

function probeImage(src) {
  return new Promise((resolve) => {
    try {
      const img = new window.Image();
      img.onload = () => resolve(src);
      img.onerror = () => resolve(null);
      img.src = src;
    } catch {
      resolve(null);
    }
  });
}

/* =====================================================================
   CLIENT CONFIG — Liz Fairy Moon Boutique (Sultan Bathery, Wayanad, Kerala)
   Operating Since 2010 · Designer: Liz Joseph · 4.9★ Rated
   M777+HJP Cheeral - Nambikkolly, Short cut Road, Sultan Bathery, Kerala 673592
   ===================================================================== */
const CLIENT_CONFIG = {
  clientId: "liz_fairy_moon_boutique_01",
  businessName: "Liz Fairy Moon Boutique",
  subHeading: "Wedding Gowns · Handwork Blouses · Lehenga · Churidhar",
  tagline: "FASHION DESIGNER, CUSTOM CLOTHING DESIGN & TAILORING IN WAYANAD",
  description:
    "Operating since 2010 in Sultan Bathery, Wayanad, Kerala, Liz Fairy Moon Boutique by Liz Joseph is a custom fashion designer and tailoring studio specializing in custom Wedding Gowns, Wedding Blouses with intricate hand work, Lehengas, Churidhars, Baptism Dresses, Kids Frocks, Saree Hand Work, curated Saree & Churidhar Sales, Nail Art and accurate custom tailoring.",
  city: "Sultan Bathery, Wayanad, Kerala",
  fullAddress:
    "M777+HJP Cheeral - Nambikkolly, Short cut Road, Sultan Bathery, Wayanad, Kerala 673592",
  phone: "+918089364897",
  cleanPhone: "918089364897",
  logoUrl: "/logo.png", // /public/logo.png (na ho to monogram dikhega)
  logoInitials: "LF",
  googleReviewUrl:
    "https://search.google.com/local/writereview?placeid=ChIJpdFwCqQIpjsR6ZPtkR64FpQ",
  mapsDirectionUrl:
    "https://www.google.com/maps/dir/?api=1&destination=Liz+Fairy+Moon+Boutique+Sultan+Bathery+Wayanad&destination_place_id=ChIJpdFwCqQIpjsR6ZPtkR64FpQ",
  // 8 Quick Actions (Kisi bhi link ko khali "" rakhne par uska button apne aap hide ho jayega)
  instagramUrl: "https://www.instagram.com/liz_fairy_moon?bqrl=MTRtam54Znd3amp2bg==",
  facebookUrl: "https://www.facebook.com/share/1CgsM3u8rH/",
  websiteUrl: "",
  googlePageUrl:
    "https://www.google.com/maps/place/?q=place_id:ChIJpdFwCqQIpjsR6ZPtkR64FpQ",
  agencyName: "VR Max AI",
  agencyWhatsapp: "918700660097",
  agencyPhoneDisplay: "+91 87006 60097",
  customInstruction:
    "You are an authentic boutique client in Sultan Bathery / Wayanad, Kerala writing an unscripted Google Maps review for Liz Fairy Moon Boutique (Fashion Designer — Custom clothing design & Tailoring, operating since 2010). Write like a real human speaking straight from the heart about their custom Wedding Gowns, Wedding Blouses with hand work, Lehengas, Churidhars, Baptism Dresses, Kids Frocks, Saree Hand Work, Saree & Churidhar Sales, Nail Art, accurate tailoring and timely delivery. Never use robotic or repetitive openings.",
  // NOTE: chips ke labels liz-fairy-moon-boutique/app/api/reviews/route.js ke CHIPS se bilkul exact same hain
  chips: [
    {
      label: "All",
      context:
        "overall fashion design, custom tailoring and boutique experience at Liz Fairy Moon Boutique",
    },
    {
      label: "Wedding Gown",
      context:
        "custom-designed wedding gowns crafted with delicate lace and graceful bridal fit",
    },
    {
      label: "Handwork Blouse",
      context:
        "custom wedding blouses with intricate hand work, fine embroidery, beadwork and spotless bridal fitting",
    },
    {
      label: "Lehenga",
      context:
        "custom-designed lehengas tailored with graceful flare, rich fabrics and neat finishing",
    },
    {
      label: "Churidhar",
      context:
        "custom-stitched churidhars with neat tailoring, clean necklines and comfortable everyday or festive fit",
    },
    {
      label: "Baptism Dress",
      context:
        "dainty custom Baptism dresses crafted with soft, baby-friendly linings and delicate lace",
    },
    {
      label: "Kids Frocks",
      context:
        "adorable custom kids frocks stitched with soft inner linings, neat frills and comfortable fit",
    },
    {
      label: "Party & Occasion Wear",
      context:
        "bespoke party wear, engagement, reception and festive outfits tailored cleanly to personal style",
    },
    {
      label: "Saree Handwork",
      context:
        "custom saree hand work with delicate embroidery, beadwork and fine border detailing",
    },
    {
      label: "Saree & Churidhar Sales",
      context:
        "curated saree and churidhar sales with fresh shades, quality fabrics and tasteful festive picks",
    },
    {
      label: "Nail Art",
      context:
        "neat, stylish nail art that pairs gracefully with bridal and festive looks",
    },
    {
      label: "Custom Design & Tailoring",
      context:
        "custom clothing design, accurate measurements, neat tailoring and reliable alterations",
    },
    {
      label: "Perfect Fit & Fabrics",
      context:
        "quality fabrics, strong workmanship, neat inner linings and exact first-trial fitting",
    },
    {
      label: "Timely Delivery",
      context:
        "punctual on-time delivery ahead of weddings and family ceremonies with zero stress",
    },
    {
      label: "Sultan Bathery Wayanad",
      context:
        "trusted fashion designer boutique on Cheeral-Nambikkolly Road in Sultan Bathery, Wayanad since 2010",
    },
  ],
};

const MAP_EMBED_URL = `https://maps.google.com/maps?q=${encodeURIComponent(
  "Liz Fairy Moon Boutique, Cheeral - Nambikkolly, Short cut Road, Sultan Bathery, Kerala 673592"
)}&t=&z=16&ie=UTF8&iwloc=B&output=embed`;

const AGENCY_WA_LINK = `https://wa.me/${
  CLIENT_CONFIG.agencyWhatsapp
}?text=${encodeURIComponent(
  "Hi VR Max AI, I want to get a QR review system for my business."
)}`;

/* =====================================================================
   TYPEWRITER HOOK
   ===================================================================== */
function useTypewriter(fullText, totalMs = 2300) {
  const [displayText, setDisplayText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (!fullText) {
      setDisplayText("");
      setIsTyping(false);
      return;
    }

    setDisplayText("");
    setIsTyping(true);

    const COMMA_PAUSE = 90;
    const commas = (fullText.match(/,/g) || []).length;
    const base = Math.min(
      26,
      Math.max(10, (totalMs - commas * COMMA_PAUSE) / fullText.length)
    );

    const times = [];
    let t = 0;

    for (let i = 0; i < fullText.length; i++) {
      t += base;
      times.push(t);
      if (fullText[i] === ",") t += COMMA_PAUSE;
    }

    const start = performance.now();
    let raf;

    const tick = (now) => {
      const elapsed = now - start;
      let n = 0;

      while (n < times.length && times[n] <= elapsed) n++;

      setDisplayText(fullText.slice(0, n));

      if (n >= fullText.length) {
        setIsTyping(false);
      } else {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(raf);
  }, [fullText, totalMs]);

  return { displayText, isTyping };
}

/* =====================================================================
   CLIPBOARD HELPER
   ===================================================================== */
async function copyToClipboard(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);

    const ok = document.execCommand("copy");
    ta.remove();

    return ok;
  } catch {
    return false;
  }
}

/* =====================================================================
   FAIRY MOON CELESTA HARP CHIME (Web Audio API)
   Dreamy couture music-box arpeggio (D5 -> F#5 -> A5 -> D6)
   ===================================================================== */
function playFairyMoonChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    const ctx = new AudioCtx();
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.38, now);
    master.connect(ctx.destination);

    [587.33, 739.99, 880.0, 1174.66].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const startAt = now + idx * 0.085;
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, startAt);

      gain.gain.setValueAtTime(0.001, startAt);
      gain.gain.linearRampToValueAtTime(0.14, startAt + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, startAt + 0.56);

      osc.connect(gain);
      gain.connect(master);
      osc.start(startAt);
      osc.stop(startAt + 0.6);
    });

    const played = ctx.state === "running";
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 840);
    return played;
  } catch {
    return false;
  }
}

export default function LizFairyMoonBoutiquePage() {
  const [mounted, setMounted] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [introGlowing, setIntroGlowing] = useState(false);
  const [introFading, setIntroFading] = useState(false);
  const soundPlayedRef = useRef(false);

  const [selectedLabels, setSelectedLabels] = useState(["All"]);
  const firstRunRef = useRef(true);
  const [language, setLanguage] = useState("ENGLISH");
  const [reviewDraft, setReviewDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [logoFailed, setLogoFailed] = useState(false);

  // Gallery state
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [galleryPhotos, setGalleryPhotos] = useState([]);
  const galleryTouchStartXRef = useRef(0);

  const isDemoGallery = galleryPhotos.length === 0;
  const slideCount = isDemoGallery ? PLACEHOLDER_COUNT : galleryPhotos.length;

  const abortControllerRef = useRef(null);
  const requestIdRef = useRef(0);
  const recentLengthsRef = useRef([]);

  const { displayText, isTyping } = useTypewriter(reviewDraft);

  useEffect(() => {
    setMounted(true);

    return () => {
      requestIdRef.current++;
      abortControllerRef.current?.abort();
    };
  }, []);

  // Opening-only 2.2-Second Crescent Fairy Moon & Couture Lace Bridal Gown Intro
  useEffect(() => {
    if (!mounted) return;

    const triggerSoundOnce = () => {
      if (soundPlayedRef.current) return;
      const ok = playFairyMoonChime();
      if (ok) soundPlayedRef.current = true;
    };

    const glowTimer = window.setTimeout(() => {
      setIntroGlowing(true);
      triggerSoundOnce();
    }, 240);

    const fadeTimer = window.setTimeout(() => {
      setIntroFading(true);
    }, 1820);

    const hideTimer = window.setTimeout(() => {
      setShowIntro(false);
    }, 2220);

    const onFirstTouch = () => {
      if (!soundPlayedRef.current) {
        playFairyMoonChime();
        soundPlayedRef.current = true;
      }
      window.removeEventListener("pointerdown", onFirstTouch);
    };
    window.addEventListener("pointerdown", onFirstTouch, { passive: true });

    return () => {
      window.clearTimeout(glowTimer);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
      window.removeEventListener("pointerdown", onFirstTouch);
    };
  }, [mounted]);

  // Check which gallery photos actually exist in /public
  useEffect(() => {
    if (!mounted) return;

    let cancelled = false;

    Promise.all(GALLERY_CANDIDATES.map(probeImage)).then((results) => {
      if (cancelled) return;
      setGalleryPhotos(results.filter(Boolean));
      setGalleryIndex(0);
    });

    return () => {
      cancelled = true;
    };
  }, [mounted]);

  // Gallery automatic sliding - every 3 seconds
  useEffect(() => {
    if (!mounted || slideCount < 2) return;

    const galleryTimer = window.setInterval(() => {
      setGalleryIndex((current) => (current + 1) % slideCount);
    }, 3000);

    return () => window.clearInterval(galleryTimer);
  }, [mounted, slideCount]);

  function handleGalleryTouchStart(event) {
    galleryTouchStartXRef.current = event.changedTouches[0].clientX;
  }

  function handleGalleryTouchEnd(event) {
    const touchEndX = event.changedTouches[0].clientX;
    const difference = galleryTouchStartXRef.current - touchEndX;

    if (Math.abs(difference) < 45) return;

    if (difference > 0) {
      setGalleryIndex((current) => (current + 1) % slideCount);
    } else {
      setGalleryIndex((current) => (current - 1 + slideCount) % slideCount);
    }
  }

  function handleGalleryPrevious() {
    setGalleryIndex((current) => (current - 1 + slideCount) % slideCount);
  }

  function handleGalleryNext() {
    setGalleryIndex((current) => (current + 1) % slideCount);
  }

  const generateAIReview = useCallback(async (labels, lang) => {
    abortControllerRef.current?.abort();

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const requestId = ++requestIdRef.current;

    setLoading(true);
    setCopied(false);
    setError("");
    setNotice("");
    setReviewDraft("");

    try {
      const effectiveFocus = labels.join(" + ");

      const res = await fetch("/api/reviews", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          businessName: CLIENT_CONFIG.businessName,
          category: CLIENT_CONFIG.tagline,
          description: CLIENT_CONFIG.description,
          city: CLIENT_CONFIG.city,
          selectedService: effectiveFocus,
          selectedChips: labels,
          customInstruction: CLIENT_CONFIG.customInstruction,
          language: lang,
          nonce: Math.random().toString(36).substring(2, 12),
          timestamp: Date.now(),
          randomSeed: Math.floor(Math.random() * 100000),
          recentLengths: recentLengthsRef.current,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(
          data.error || `Draft generation failed (${res.status}).`
        );
      }

      if (!data.review?.trim()) {
        throw new Error("The API returned an empty draft.");
      }

      if (requestId !== requestIdRef.current) return;

      if (data.meta) {
        recentLengthsRef.current = [
          ...recentLengthsRef.current,
          data.meta,
        ].slice(-6);
      }

      setReviewDraft(data.review.trim());
    } catch (err) {
      if (err.name === "AbortError") return;

      if (requestId === requestIdRef.current) {
        const focusLabel = labels[0] || "All";
        const isHinglish = lang === "HINGLISH";
        const fallbackText = isHinglish
          ? `sultan bathery wayanad me Liz Fairy Moon Boutique par ${focusLabel.toLowerCase()} ka kaam bahut neat aur graceful mila, fitting ekdum accurate thi aur time par ready ho gaya.`
          : `Visited Liz Fairy Moon Boutique in Sultan Bathery for ${focusLabel.toLowerCase()}, the handwork and custom tailoring fit cleanly on the first trial with timely delivery.`;
        setReviewDraft(fallbackText);
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const delay = firstRunRef.current ? 0 : 350;
    firstRunRef.current = false;

    const t = setTimeout(
      () => generateAIReview(selectedLabels, language),
      delay
    );

    return () => {
      clearTimeout(t);
      abortControllerRef.current?.abort();
    };
  }, [mounted, selectedLabels, language, generateAIReview]);

  // Single-Keyword Selection Only
  function handleChipChange(chipObj) {
    if (selectedLabels.length === 1 && selectedLabels[0] === chipObj.label) {
      generateAIReview([chipObj.label], language);
      return;
    }

    setSelectedLabels([chipObj.label]);
  }

  function handleLanguageChange(lang) {
    if (lang === language) {
      generateAIReview(selectedLabels, lang);
      return;
    }

    setLanguage(lang);
  }

  async function handleCopyAndRedirect() {
    if (!reviewDraft || loading || isTyping) return;

    const ok = await copyToClipboard(reviewDraft);

    if (!ok) {
      setError(
        "Could not copy the draft. Please select and copy it manually."
      );
      return;
    }

    setCopied(true);

    if (!CLIENT_CONFIG.googleReviewUrl) {
      setNotice("Review copied. Google review link is not set yet.");
      setTimeout(() => setCopied(false), 2000);
      return;
    }

    setTimeout(() => {
      window.location.href = CLIENT_CONFIG.googleReviewUrl;
    }, 550);
  }

  function handleSaveContact() {
    try {
      const vcard = `BEGIN:VCARD
VERSION:3.0
FN:Liz Fairy Moon Boutique (Liz Joseph)
ORG:Liz Fairy Moon Boutique
TEL;TYPE=CELL:${CLIENT_CONFIG.phone}
ADR;TYPE=WORK:;;${CLIENT_CONFIG.fullAddress};;;;
NOTE:${CLIENT_CONFIG.subHeading}
END:VCARD`;

      const blob = new Blob([vcard], {
        type: "text/vcard;charset=utf-8;",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "Liz_Fairy_Moon_Boutique_Wayanad.vcf";

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch {
      setError("Could not download contact card.");
    }
  }

  // Matches the starry velvet-amethyst intro backdrop before hydration so there is ZERO white flash
  if (!mounted) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background:
            "radial-gradient(circle at 50% 42%, #3a194d 0%, #1d0929 58%, #0d0414 100%)",
        }}
      />
    );
  }

  return (
    <main className="soft-luxury-viewport">
      {/* =========================================
          OPENING-ONLY 2.2-SECOND FAIRY MOON & BRIDAL COUTURE INTRO
          Velvet Amethyst Night Sky + Luminous Crescent Moon + White Lace Bridal Gown
          ========================================= */}
      {showIntro && (
        <div
          className={`moon-intro-overlay ${introGlowing ? "glowing" : ""} ${
            introFading ? "fading" : ""
          }`}
          onClick={() => {
            setIntroGlowing(true);
            playFairyMoonChime();
            soundPlayedRef.current = true;
          }}
          role="presentation"
        >
          <div className="moon-intro-glow" aria-hidden="true"></div>

          <div className="moon-intro-card">
            <div className="moon-3d-stage" aria-hidden="true">
              <span className="moon-halo ring-1"></span>
              <span className="moon-halo ring-2"></span>

              {/* 3D Crescent Fairy Moon + White Lace Bridal Gown Silhouette + Twinkling Stars */}
              <div className="moon-svg-model">
                <svg viewBox="0 0 248 184" width="232" height="172" fill="none">
                  <defs>
                    <linearGradient
                      id="fairyMoonGold"
                      x1="40"
                      y1="18"
                      x2="188"
                      y2="162"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#fffaf0" />
                      <stop offset="48%" stopColor="#ecd09b" />
                      <stop offset="100%" stopColor="#b0813b" />
                    </linearGradient>
                    <linearGradient
                      id="bridalLaceGown"
                      x1="92"
                      y1="52"
                      x2="164"
                      y2="156"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#ffffff" />
                      <stop offset="55%" stopColor="#f5edfa" />
                      <stop offset="100%" stopColor="#dfcceb" />
                    </linearGradient>
                    <radialGradient id="moonAura" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#f3e5ff" stopOpacity="0.34" />
                      <stop offset="60%" stopColor="#c59d5f" stopOpacity="0.12" />
                      <stop offset="100%" stopColor="transparent" />
                    </radialGradient>
                  </defs>

                  <circle cx="124" cy="92" r="76" fill="url(#moonAura)" />

                  <circle
                    cx="124"
                    cy="92"
                    r="66"
                    stroke="#e6cf9e"
                    strokeWidth="0.9"
                    strokeDasharray="3 6"
                    opacity="0.58"
                  />

                  <ellipse
                    cx="124"
                    cy="168"
                    rx="72"
                    ry="8"
                    fill="#07010b"
                    opacity="0.62"
                  />

                  <path
                    d="M114 24C79 26 52 55 52 91C52 128 82 158 119 158C136 158 151 151 163 141C149 146 135 147 121 144C91 138 71 109 76 79C80 54 96 34 114 24Z"
                    fill="url(#fairyMoonGold)"
                    opacity="0.96"
                  />

                  <path
                    d="M114 58C117 55 121 56 124 60C127 56 131 55 134 58L132 82H116L114 58Z"
                    fill="url(#bridalLaceGown)"
                    stroke="#e6cf9e"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M113 61C106 63 103 68 106 72M135 61C142 63 145 68 142 72"
                    stroke="#fff9ee"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    opacity="0.88"
                  />
                  <path
                    d="M115 82H133L164 152C140 160 108 160 84 152L115 82Z"
                    fill="url(#bridalLaceGown)"
                    stroke="#e6cf9e"
                    strokeWidth="1.4"
                  />
                  <path
                    className="lace-thread-draw"
                    d="M120 83L106 153M124 83V156M128 83L142 153"
                    stroke="#c9aedc"
                    strokeWidth="1.15"
                    opacity="0.72"
                  />
                  <path
                    d="M89 144C111 151 137 151 159 144"
                    stroke="#d8b574"
                    strokeWidth="1.6"
                    strokeDasharray="3 4"
                    strokeLinecap="round"
                  />

                  <path
                    className="lace-thread-draw"
                    d="M134 54C152 66 164 88 172 118"
                    stroke="#fffaf0"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    opacity="0.7"
                  />

                  <path
                    className="moon-sparkle"
                    d="M174 36L176.2 42.8L183 45L176.2 47.2L174 54L171.8 47.2L165 45L171.8 42.8L174 36Z"
                    fill="#fff7e2"
                  />
                  <path
                    className="moon-sparkle sp-2"
                    d="M192 78L193.6 82.4L198 84L193.6 85.6L192 90L190.4 85.6L186 84L190.4 82.4L192 78Z"
                    fill="#ecd09b"
                  />
                  <path
                    className="moon-sparkle sp-3"
                    d="M54 44L55.4 47.6L59 49L55.4 50.4L54 54L52.6 50.4L49 49L52.6 47.6L54 44Z"
                    fill="#f3e5ff"
                  />
                  <circle cx="152" cy="30" r="1.8" fill="#fffaf0" opacity="0.85" />
                  <circle cx="184" cy="116" r="1.6" fill="#e6cf9e" opacity="0.8" />
                </svg>
              </div>
            </div>

            <div className="moon-intro-meta">
              <p className="moon-intro-brand">{CLIENT_CONFIG.businessName}</p>
              <div className="moon-intro-pill">
                <span className="moon-pill-dot"></span>
                <span>WEDDING GOWNS • HANDWORK • TAILORING • SINCE 2010</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================
          STATIC ZERO-GLITCH COUTURE ARCH DECORATION
          (No full-screen SVG stroke-dashoffset loops = Zero Android WebView button vanish!)
          ========================================= */}
      <div className="couture-arch-bg" aria-hidden="true">
        <svg
          className="bg-couture-svg"
          viewBox="0 0 420 520"
          preserveAspectRatio="xMidYMin slice"
          fill="none"
        >
          <path
            d="M44 260V128C44 64 118 24 210 24C302 24 376 64 376 128V260"
            stroke="#c59d5f"
            strokeWidth="1.15"
            opacity="0.26"
          />
          <path
            d="M68 250V136C68 82 132 48 210 48C288 48 352 82 352 136V250"
            stroke="#c59d5f"
            strokeWidth="0.9"
            strokeDasharray="4 6"
            opacity="0.24"
          />
          <path
            d="M-20 420Q110 385 220 420T440 420"
            stroke="#e5d7f0"
            strokeWidth="1.2"
            opacity="0.72"
          />
        </svg>
      </div>

      <div className="main-content-flow">
        {/* Logo */}
        <div className="brand-medallion-badge">
          <div
            className="logo-circle-container"
            role="img"
            aria-label={`${CLIENT_CONFIG.businessName} logo`}
          >
            {!logoFailed ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={CLIENT_CONFIG.logoUrl}
                alt=""
                className="logo-img"
                onError={() => setLogoFailed(true)}
                draggable={false}
              />
            ) : (
              <span className="logo-monogram">
                {CLIENT_CONFIG.logoInitials}
              </span>
            )}
          </div>

          <h1 className="brand-main-title">{CLIENT_CONFIG.businessName}</h1>
        </div>

        <p className="brand-serif-subtitle">{CLIENT_CONFIG.subHeading}</p>

        {/* Crescent Moon & Star Atelier Divider */}
        <div className="royal-shahi-divider">
          <span className="divider-line"></span>
          <span className="divider-crest" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="17"
              height="17"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z" />
              <path d="M17 5l.6 1.8L19.4 7.4l-1.8.6L17 9.8l-.6-1.8-1.8-.6 1.8-.6L17 5z" />
            </svg>
          </span>
          <span className="divider-line"></span>
        </div>

        <div className="stars-cluster" aria-hidden="true">
          <span>★</span>
          <span>★</span>
          <span>★</span>
          <span>★</span>
          <span>★</span>
        </div>

        {/* Filter Chips (Single-Keyword Selection Only) */}
        <div className="floating-pills-cloud">
          {CLIENT_CONFIG.chips.map((chip) => {
            const active = selectedLabels.includes(chip.label);

            return (
              <button
                key={chip.label}
                type="button"
                onClick={() => handleChipChange(chip)}
                aria-pressed={active}
                className={`embossed-pill ${active ? "active" : ""}`}
              >
                {active && (
                  <span className="pill-check" aria-hidden="true">
                    ✓
                  </span>
                )}
                <span>{chip.label}</span>
              </button>
            );
          })}
        </div>

        {/* Language Selector */}
        <div className="capsule-lang-dock">
          {["ENGLISH", "HINGLISH"].map((lang) => {
            const active = language === lang;

            return (
              <button
                key={lang}
                type="button"
                onClick={() => handleLanguageChange(lang)}
                aria-pressed={active}
                className={`capsule-lang-btn ${active ? "active" : ""}`}
              >
                {lang}
              </button>
            );
          })}
        </div>

        {/* Review Box with Animated Waiting Loader */}
        <div className="signature-review-box">
          <div className="box-top-ribbon">
            <div className="label-badge">
              <span className="dot-ping"></span>
              YOUR REVIEW
            </div>

            <button
              type="button"
              disabled={loading || isTyping}
              onClick={() => generateAIReview(selectedLabels, language)}
              className="top-rewrite-btn"
            >
              <span>Rewrite</span>
            </button>
          </div>

          <div className="review-display-zone">
            {loading ? (
              <div className="ai-loader-stage" role="status" aria-live="polite">
                <div className="ai-loader-lines" aria-hidden="true">
                  <span className="ai-skel-line line-1"></span>
                  <span className="ai-skel-line line-2"></span>
                  <span className="ai-skel-line line-3"></span>
                  <span className="ai-writing-nib">
                    <svg
                      viewBox="0 0 24 24"
                      width="17"
                      height="17"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 19l7-7 3 3-7 7-3-3z" />
                      <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
                      <path d="M2 2l7.586 7.586" />
                      <circle
                        cx="11"
                        cy="11"
                        r="1.5"
                        fill="currentColor"
                        stroke="none"
                      />
                    </svg>
                  </span>
                </div>
                <div className="ai-loader-status">
                  <span className="ai-spark-pulse" aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      width="13"
                      height="13"
                      fill="currentColor"
                    >
                      <path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z" />
                    </svg>
                  </span>
                  <span className="ai-status-text">Writing your review</span>
                  <span className="ai-typing-dots" aria-hidden="true">
                    <span></span>
                    <span></span>
                    <span></span>
                  </span>
                </div>
              </div>
            ) : error ? (
              <p className="review-error">{error}</p>
            ) : reviewDraft ? (
              <p className="review-body-text">
                {displayText}
                {isTyping && <span className="typewriter-cursor"></span>}
              </p>
            ) : (
              <p className="review-placeholder">
                Your review draft will appear here.
              </p>
            )}
          </div>

          <div className="card-ornament-center">
            <span>◆</span>
          </div>

          <button
            type="button"
            disabled={loading || isTyping || !reviewDraft}
            onClick={handleCopyAndRedirect}
            className={`full-luxury-copy-btn ${copied ? "copied" : ""}`}
          >
            <span>
              {copied
                ? CLIENT_CONFIG.googleReviewUrl
                  ? "Copied! Opening Google..."
                  : "Copied!"
                : "Copy & Paste on Google"}
            </span>
          </button>

          <p className="card-disclaimer-note">
            {notice || "Please review the wording before posting."}
          </p>
        </div>

        {/* =========================================
            QUICK ACTIONS (SCULPTED 3D LAVENDER-PEARL & AMETHYST BUTTONS)
            ========================================= */}
        <div className="quick-actions-card">
          <div className="soft-action-grid">
            <div className="action-row-upper">
              {CLIENT_CONFIG.phone?.trim() && (
                <a
                  href={`tel:${CLIENT_CONFIG.phone.trim()}`}
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21.2 16.6v2.7a1.9 1.9 0 0 1-2.1 1.9 18.6 18.6 0 0 1-8.1-2.9 18.3 18.3 0 0 1-5.6-5.6 18.6 18.6 0 0 1-2.9-8.1A1.9 1.9 0 0 1 4.4 2.5h2.7a1.9 1.9 0 0 1 1.9 1.6c.1.9.3 1.8.7 2.6a1.9 1.9 0 0 1-.4 2l-1.1 1.1a15 15 0 0 0 5.6 5.6l1.1-1.1a1.9 1.9 0 0 1 2-.4c.8.3 1.7.6 2.6.7a1.9 1.9 0 0 1 1.7 2z" />
                    </svg>
                  </div>
                  <span className="icon-tag">Call</span>
                </a>
              )}

              {CLIENT_CONFIG.cleanPhone?.trim() && (
                <a
                  href={`https://wa.me/${CLIENT_CONFIG.cleanPhone.trim()}`}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21z" />
                      <g transform="translate(12 11.7) scale(0.46) translate(-12 -12)">
                        <path
                          fill="currentColor"
                          style={{ stroke: "none" }}
                          d="M21.2 16.6v2.7a1.9 1.9 0 0 1-2.1 1.9 18.6 18.6 0 0 1-8.1-2.9 18.3 18.3 0 0 1-5.6-5.6 18.6 18.6 0 0 1-2.9-8.1A1.9 1.9 0 0 1 4.4 2.5h2.7a1.9 1.9 0 0 1 1.9 1.6c.1.9.3 1.8.7 2.6a1.9 1.9 0 0 1-.4 2l-1.1 1.1a15 15 0 0 0 5.6 5.6l1.1-1.1a1.9 1.9 0 0 1 2-.4c.8.3 1.7.6 2.6.7a1.9 1.9 0 0 1 1.7 2z"
                        />
                      </g>
                    </svg>
                  </div>
                  <span className="icon-tag">WhatsApp</span>
                </a>
              )}

              {CLIENT_CONFIG.phone?.trim() && (
                <button
                  type="button"
                  onClick={handleSaveContact}
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="9.5" cy="7.5" r="3.8" />
                      <path d="M2.8 20.2v-1.4a4.8 4.8 0 0 1 4.8-4.8h3.8a4.8 4.8 0 0 1 4.8 4.8v1.4" />
                      <path d="M19.5 7.5v5.4M16.8 10.2h5.4" />
                    </svg>
                  </div>
                  <span className="icon-tag">Save Contact</span>
                </button>
              )}

              {CLIENT_CONFIG.mapsDirectionUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.mapsDirectionUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 21s-6.8-5.6-6.8-11.2a6.8 6.8 0 1 1 13.6 0C18.8 15.4 12 21 12 21z" />
                      <circle cx="12" cy="9.8" r="2.6" />
                    </svg>
                  </div>
                  <span className="icon-tag">Directions</span>
                </a>
              )}
            </div>

            <div className="action-row-lower">
              {CLIENT_CONFIG.instagramUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.instagramUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="2.5" y="2.5" width="19" height="19" rx="5.2" />
                      <circle cx="12" cy="12" r="4.2" />
                      <circle
                        cx="17.4"
                        cy="6.6"
                        r="1"
                        fill="currentColor"
                        stroke="none"
                      />
                    </svg>
                  </div>
                  <span className="icon-tag">Instagram</span>
                </a>
              )}

              {CLIENT_CONFIG.facebookUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.facebookUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M17.5 3h-2.8a4.7 4.7 0 0 0-4.7 4.7v2.8H7v3.6h3V21h3.7v-6.9h3l.8-3.6h-3.8V7.8c0-.7.5-1.2 1.2-1.2h2.6V3z" />
                    </svg>
                  </div>
                  <span className="icon-tag">Facebook</span>
                </a>
              )}

              {CLIENT_CONFIG.websiteUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.websiteUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="12" cy="12" r="9.5" />
                      <path d="M2.5 12h19" />
                      <path d="M12 2.5a14.5 14.5 0 0 1 3.8 9.5A14.5 14.5 0 0 1 12 21.5 14.5 14.5 0 0 1 8.2 12 14.5 14.5 0 0 1 12 2.5z" />
                    </svg>
                  </div>
                  <span className="icon-tag">Website</span>
                </a>
              )}

              {CLIENT_CONFIG.googlePageUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.googlePageUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20.945 11a9 9 0 1 1-3.284-5.997l-2.655 2.392A5.5 5.5 0 1 0 17.125 14H13v-3h7.945z" />
                    </svg>
                  </div>
                  <span className="icon-tag">Google Page</span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* =========================================
            PHOTO GALLERY
            ========================================= */}
        <section
          className="cafe-gallery-section"
          aria-label="Liz Fairy Moon Boutique couture gallery"
        >
          <div className="gallery-heading">
            <span className="gallery-eyebrow">
              LIZ FAIRY MOON BOUTIQUE • SINCE 2010
            </span>

            <h2 className="gallery-title">Explore Our Couture Creations</h2>

            <p className="gallery-subtitle">
              Wedding gowns, handwork blouses, lehengas, churidhars, Baptism &amp; kids frocks
            </p>
          </div>

          <div
            className="gallery-slider"
            onTouchStart={handleGalleryTouchStart}
            onTouchEnd={handleGalleryTouchEnd}
            onTouchCancel={() => {
              galleryTouchStartXRef.current = 0;
            }}
          >
            <div
              className="gallery-track"
              style={{
                transform: `translate3d(-${galleryIndex * 100}%, 0, 0)`,
              }}
            >
              {isDemoGallery
                ? Array.from({ length: PLACEHOLDER_COUNT }).map((_, index) => (
                    <div
                      className="gallery-slide"
                      key={`gallery-placeholder-${index + 1}`}
                    >
                      <div className="gallery-image-frame gallery-placeholder-frame">
                        <div className="gallery-placeholder-inner">
                          <div className="gallery-placeholder-icon">
                            <svg
                              viewBox="0 0 24 24"
                              width="26"
                              height="26"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.7"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                              <circle cx="12" cy="13" r="4" />
                            </svg>
                          </div>
                          <p className="gallery-placeholder-title">
                            Insert your photo here
                          </p>
                          <p className="gallery-placeholder-hint">
                            Photo {index + 1} • add photo{index + 1}.
                            {GALLERY_EXT} in public folder
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                : galleryPhotos.map((src, index) => (
                    <div
                      className="gallery-slide"
                      key={`gallery-photo-${index + 1}`}
                    >
                      <div className="gallery-image-frame">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={src}
                          alt={`${CLIENT_CONFIG.businessName} gallery photo ${index + 1}`}
                          className="gallery-real-img"
                          loading={index === 0 ? "eager" : "lazy"}
                          decoding="async"
                          draggable={false}
                        />
                      </div>
                    </div>
                  ))}
            </div>

            <button
              type="button"
              className="gallery-arrow gallery-arrow-left"
              onClick={handleGalleryPrevious}
              aria-label="Previous gallery photo"
            >
              <svg
                viewBox="0 0 24 24"
                width="19"
                height="19"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>

            <button
              type="button"
              className="gallery-arrow gallery-arrow-right"
              onClick={handleGalleryNext}
              aria-label="Next gallery photo"
            >
              <svg
                viewBox="0 0 24 24"
                width="19"
                height="19"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>

          <div className="gallery-bottom-controls">
            <div className="gallery-dots" aria-label="Gallery slides">
              {Array.from({ length: slideCount }).map((_, index) => (
                <button
                  key={`gallery-dot-${index + 1}`}
                  type="button"
                  className={`gallery-dot ${
                    galleryIndex === index ? "active" : ""
                  }`}
                  onClick={() => setGalleryIndex(index)}
                  aria-label={`Show photo ${index + 1}`}
                  aria-current={galleryIndex === index ? "true" : undefined}
                />
              ))}
            </div>

            <span className="gallery-counter">
              {String(galleryIndex + 1).padStart(2, "0")}
              <span className="gallery-counter-divider"> / </span>
              {String(slideCount).padStart(2, "0")}
            </span>
          </div>
        </section>

        {/* Map Card */}
        <div className="embedded-map-card">
          <a
            href={CLIENT_CONFIG.googlePageUrl || CLIENT_CONFIG.mapsDirectionUrl}
            target="_blank"
            rel="noreferrer"
            className="map-card-header-link"
          >
            <div className="address-highlight-box">
              <p className="agency-clean-address">
                <strong>Address:</strong> {CLIENT_CONFIG.fullAddress}
              </p>
            </div>

            <div className="map-card-header">
              <span>Visit Us • Sultan Bathery, Wayanad (Mon–Sat 10 AM – 6 PM)</span>
            </div>
          </a>

          <div className="map-iframe-container">
            <iframe
              title={`${CLIENT_CONFIG.businessName} Location`}
              src={MAP_EMBED_URL}
              width="100%"
              height="170"
              style={{ border: 0, display: "block" }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          <a
            href={CLIENT_CONFIG.mapsDirectionUrl}
            target="_blank"
            rel="noreferrer"
            className="map-directions-link"
          >
            Get Directions on Google Maps &rarr;
          </a>
        </div>

        {/* Mini Footer */}
        <footer className="mini-footer">
          <span className="mini-footer-pill">
            Powered by <strong>{CLIENT_CONFIG.agencyName}</strong>
            <span className="mini-footer-dot">•</span>
            Get QR:
            <a href={AGENCY_WA_LINK} target="_blank" rel="noreferrer">
              {CLIENT_CONFIG.agencyPhoneDisplay}
            </a>
          </span>
        </footer>
      </div>

      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,500;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap");

        /* =========================================
           LIZ FAIRY MOON BOUTIQUE — SULTAN BATHERY, WAYANAD
           MOONLIT LAVENDER-PEARL (#faf7fc) + ROYAL VELVET AMETHYST (#4a235a) + CHAMPAGNE MOONLIGHT GOLD (#c59d5f)
           ========================================= */

        :root {
          --brand: #4a235a;
          --brand-mid: #66337a;
          --brand-dark: #280e36;
          --brand-light: #f6effa;
          --gold: #b88e4a;
          --gold-soft: #e2cb9d;
          --ink: #271830;
          --muted: #705e7a;
          --border: rgba(74, 35, 90, 0.13);
          --line: #e9dff2;
          --surface: #ffffff;
          --shadow: 0 12px 34px rgba(40, 14, 54, 0.08);
        }

        html,
        body {
          margin: 0 !important;
          padding: 0 !important;
          background: #faf7fc !important;
          min-height: 100% !important;
          overflow-x: hidden !important;
          -webkit-font-smoothing: antialiased;
        }

        /* =========================================
           STATIC COUTURE ARCH DECORATION (Zero Scroll-Repaint Glitch)
           ========================================= */

        .couture-arch-bg {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 520px;
          overflow: hidden;
          pointer-events: none;
          z-index: 0;
        }

        .bg-couture-svg {
          width: 100%;
          height: 100%;
          display: block;
        }

        @keyframes cardAppear {
          from {
            opacity: 0;
            transform: translateY(14px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* =========================================
           2.2-SECOND FAIRY MOON & COUTURE GOWN INTRO OVERLAY
           ========================================= */

        .moon-intro-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background: radial-gradient(
            circle at 50% 42%,
            #3a194d 0%,
            #1d0929 58%,
            #0d0414 100%
          );
          opacity: 1;
          transition: opacity 0.4s ease, transform 0.4s ease;
        }

        .moon-intro-overlay::before {
          content: "";
          position: absolute;
          inset: 0;
          background-image: radial-gradient(
            rgba(236, 208, 155, 0.13) 1px,
            transparent 1px
          );
          background-size: 28px 28px;
          pointer-events: none;
        }

        .moon-intro-overlay.fading {
          opacity: 0;
          transform: scale(1.04);
          pointer-events: none;
        }

        .moon-intro-glow {
          position: absolute;
          width: 350px;
          height: 350px;
          border-radius: 50%;
          background: radial-gradient(
            circle,
            rgba(226, 203, 157, 0.3) 0%,
            rgba(146, 92, 186, 0.22) 52%,
            transparent 74%
          );
          transform: scale(0.88);
          transition: transform 0.75s ease;
        }

        .moon-intro-overlay.glowing .moon-intro-glow {
          transform: scale(1.38);
        }

        .moon-intro-card {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 20px 16px;
        }

        .moon-3d-stage {
          position: relative;
          width: 244px;
          height: 184px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 14px;
        }

        .moon-halo {
          position: absolute;
          left: 50%;
          top: 50%;
          border-radius: 50%;
          transform: translate(-50%, -50%) scale(0.4);
          opacity: 0;
          pointer-events: none;
        }

        .ring-1 {
          width: 88px;
          height: 88px;
          border: 2px solid rgba(236, 208, 155, 0.84);
        }

        .ring-2 {
          width: 68px;
          height: 68px;
          border: 1.5px solid rgba(243, 229, 255, 0.72);
        }

        .moon-intro-overlay.glowing .ring-1 {
          animation: moonHaloPulse 1.1s ease-out forwards;
        }

        .moon-intro-overlay.glowing .ring-2 {
          animation: moonHaloPulse 0.92s ease-out 0.14s forwards;
        }

        @keyframes moonHaloPulse {
          0% {
            opacity: 0.9;
            transform: translate(-50%, -50%) scale(0.5);
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(2.85);
          }
        }

        .moon-svg-model {
          position: relative;
          z-index: 2;
          transform: translateY(18px) scale(0.88);
          opacity: 0;
          filter: drop-shadow(0 16px 26px rgba(0, 0, 0, 0.6));
          transition:
            transform 0.62s cubic-bezier(0.22, 1.24, 0.36, 1),
            opacity 0.45s ease;
        }

        .moon-intro-overlay.glowing .moon-svg-model {
          transform: translateY(0) scale(1);
          opacity: 1;
        }

        .lace-thread-draw {
          stroke-dasharray: 220;
          stroke-dashoffset: 220;
        }

        .moon-intro-overlay.glowing .lace-thread-draw {
          animation: laceDraw 1.05s ease-out forwards;
        }

        @keyframes laceDraw {
          to {
            stroke-dashoffset: 0;
          }
        }

        .moon-sparkle {
          transform-box: fill-box;
          transform-origin: center;
          opacity: 0;
        }

        .moon-intro-overlay.glowing .moon-sparkle {
          animation: moonTwinkle 1.15s ease-in-out infinite alternate;
        }

        .moon-intro-overlay.glowing .sp-2 {
          animation-delay: 0.22s;
        }

        .moon-intro-overlay.glowing .sp-3 {
          animation-delay: 0.4s;
        }

        @keyframes moonTwinkle {
          0% {
            opacity: 0.25;
            transform: scale(0.7) rotate(0deg);
          }
          100% {
            opacity: 1;
            transform: scale(1.18) rotate(22deg);
          }
        }

        .moon-intro-meta {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        }

        .moon-intro-brand {
          font-family: "Playfair Display", Georgia, serif;
          font-size: 23px;
          font-weight: 800;
          color: #fffdf9;
          margin: 0;
          letter-spacing: 0.2px;
          text-shadow: 0 4px 16px rgba(0, 0, 0, 0.5);
        }

        .moon-intro-pill {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 6px 14px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(236, 208, 155, 0.46);
          font-size: 9.5px;
          font-weight: 700;
          letter-spacing: 1.3px;
          color: #f8e9ca;
        }

        .moon-pill-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #ecd09b;
          box-shadow: 0 0 10px #ecd09b;
        }

        /* =========================================
           MAIN LAYOUT + DIRECT PAGE BACKGROUND (Zero WebView Layer Eviction)
           ========================================= */

        .soft-luxury-viewport {
          position: relative;
          min-height: 100vh;
          min-height: 100dvh;
          background:
            radial-gradient(ellipse at 12% 6%, #efe2fa 0%, transparent 45%),
            radial-gradient(ellipse at 92% 30%, #f9efe0 0%, transparent 42%),
            radial-gradient(rgba(74, 35, 90, 0.055) 1px, transparent 1px),
            linear-gradient(165deg, #fcfaff 0%, #ffffff 50%, #f3ecf8 100%);
          background-size: 100% 100%, 100% 100%, 26px 26px, 100% 100%;
          padding: 10px 16px 24px;
          box-sizing: border-box;
          font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont,
            "Segoe UI", Roboto, sans-serif;
          color: var(--ink);
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .main-content-flow {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 410px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .brand-medallion-badge {
          margin-top: 2px;
          margin-bottom: 2px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .logo-circle-container {
          position: relative;
          width: 94px;
          height: 94px;
          border-radius: 50%;
          background: linear-gradient(145deg, #693580, #4a235a 55%, #280e36);
          overflow: hidden;
          display: grid;
          place-items: center;
          margin: 8px 0 16px;
          animation: floatLogo 3.5s ease-in-out infinite;
          border: 1.5px solid #e2cb9d;
          box-shadow:
            0 0 0 5px #ffffff,
            0 0 0 6.5px #c59d5f,
            0 12px 26px rgba(40, 14, 54, 0.22),
            inset 0 2px 4px rgba(255, 250, 240, 0.32);
          transition: transform 0.2s ease;
        }

        .logo-circle-container:active {
          transform: scale(0.96);
        }

        .logo-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 50%;
          display: block;
          user-select: none;
          -webkit-user-drag: none;
        }

        .logo-monogram {
          font-family: "Playfair Display", Georgia, serif;
          font-size: 32px;
          font-weight: 800;
          letter-spacing: 1px;
          color: #fff6e2;
        }

        @keyframes floatLogo {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-6px);
          }
        }

        .brand-main-title {
          font-family: "Playfair Display", Georgia, serif;
          font-size: 24px;
          line-height: 1.18;
          font-weight: 800;
          color: var(--brand-dark);
          margin: 0 0 3px;
          letter-spacing: 0.1px;
        }

        .brand-serif-subtitle {
          font-family: "Playfair Display", Georgia, serif;
          font-style: italic;
          font-size: 12px;
          font-weight: 600;
          color: var(--gold);
          margin: 0 0 3px;
        }

        .royal-shahi-divider {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 76%;
          margin: 2px auto 3px;
          gap: 10px;
        }

        .divider-line {
          flex: 1;
          height: 1px;
          background: linear-gradient(90deg, transparent, #d9bc86, transparent);
        }

        .divider-crest {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: var(--brand);
          animation: crestPulse 3s ease-in-out infinite;
        }

        @keyframes crestPulse {
          0%,
          100% {
            transform: scale(1);
            opacity: 0.85;
          }
          50% {
            transform: scale(1.1);
            opacity: 1;
          }
        }

        .stars-cluster {
          display: flex;
          gap: 4px;
          color: #c59d5f;
          font-size: 13.5px;
          line-height: 1;
          margin: 0 0 8px;
          filter: drop-shadow(0 2px 3px rgba(184, 142, 74, 0.28));
        }

        /* =========================================
           PREMIUM 3D COUTURE KEYWORD PILLS (Compact & Scroll-Safe)
           ========================================= */

        .floating-pills-cloud {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          align-items: center;
          gap: 4.5px 5px;
          margin: 0 auto 8px;
          padding: 0 2px;
          box-sizing: border-box;
          width: 100%;
        }

        .embossed-pill {
          appearance: none;
          -webkit-appearance: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 3px;
          border-radius: 999px;
          padding: 3.5px 8px;
          font-family: inherit;
          font-size: 9.2px;
          font-weight: 600;
          line-height: 1.2;
          letter-spacing: 0.1px;
          white-space: nowrap;

          background: linear-gradient(
            180deg,
            #ffffff 0%,
            #fcf9ff 52%,
            #f3eaf8 100%
          );
          color: #3d1c4c;
          border: 1px solid #dfd0ea;

          cursor: pointer;

          box-shadow:
            0 2px 0 #dcd0e6,
            0 4px 8px rgba(40, 14, 54, 0.08),
            inset 0 1px 0 rgba(255, 255, 255, 1);

          transition:
            transform 0.14s ease,
            box-shadow 0.14s ease,
            background 0.16s ease,
            color 0.16s ease,
            border-color 0.16s ease;
        }

        .embossed-pill:hover {
          transform: translateY(-1px);
          color: #280e36;
          border-color: #c59d5f;
          box-shadow:
            0 3px 0 #d5c1a0,
            0 6px 12px rgba(40, 14, 54, 0.11),
            inset 0 1px 0 rgba(255, 255, 255, 1);
        }

        .embossed-pill:active {
          transform: translateY(1.5px);
          box-shadow:
            0 0.5px 0 #d1c2de,
            0 1px 3px rgba(40, 14, 54, 0.1);
        }

        .embossed-pill.active {
          background: linear-gradient(
            180deg,
            #68347d 0%,
            #4a235a 50%,
            #321340 100%
          );
          color: #fffdf9;
          font-weight: 600;
          border: 1px solid #c59d5f;
          box-shadow:
            0 2px 0 #210a2b,
            0 5px 11px rgba(74, 35, 90, 0.28),
            inset 0 1px 0 rgba(255, 255, 255, 0.24);
        }

        .pill-check {
          color: #f0d7a3;
          font-weight: 700;
          font-size: 10px;
          line-height: 1;
        }

        .embossed-pill.active:active {
          transform: translateY(1.5px);
          box-shadow:
            0 0.5px 0 #210a2b,
            0 2px 4px rgba(74, 35, 90, 0.24);
        }

        /* =========================================
           LANGUAGE SELECTOR (100% Scroll-Safe 3D Velvet Amethyst Dock)
           ========================================= */

        .capsule-lang-dock {
          display: inline-flex;
          align-items: center;
          background: linear-gradient(180deg, #ffffff 0%, #f1e8f7 100%);
          border-radius: 999px;
          padding: 3.5px;
          gap: 3px;
          margin: 0 auto 8px;
          border: 1px solid #dfd0ea;
          box-shadow:
            0 4px 10px rgba(40, 14, 54, 0.08),
            inset 0 1px 1px rgba(255, 255, 255, 0.98);
        }

        .capsule-lang-btn {
          appearance: none;
          -webkit-appearance: none;
          padding: 5.5px 16px;
          border-radius: 999px;
          border: 1px solid transparent;
          background: transparent;
          font-family: inherit;
          font-size: 9.5px;
          font-weight: 700;
          letter-spacing: 0.7px;
          color: var(--muted);
          cursor: pointer;

          transition:
            transform 0.14s ease,
            background 0.18s ease,
            box-shadow 0.18s ease,
            color 0.18s ease;
        }

        .capsule-lang-btn.active {
          background: linear-gradient(
            180deg,
            #68347d 0%,
            #4a235a 50%,
            #321340 100%
          );
          color: #fff6e2;
          border-color: #260d33;
          box-shadow:
            0 2px 0 #1c0826,
            0 4px 9px rgba(74, 35, 90, 0.3),
            inset 0 1px 0 rgba(255, 255, 255, 0.24);
        }

        .capsule-lang-btn:active {
          transform: translateY(1px);
        }

        /* =========================================
           SECTION BOXES (Crisp Pearl-White Cards + Amethyst|Gold Couture Trim)
           ========================================= */

        .signature-review-box,
        .quick-actions-card,
        .cafe-gallery-section,
        .embedded-map-card {
          position: relative;
          background: var(--surface);
          border: 1px solid var(--border);
          box-shadow: var(--shadow), inset 0 1px 0 #ffffff;
          animation: cardAppear 0.6s ease both;
        }

        .signature-review-box::before,
        .quick-actions-card::before,
        .cafe-gallery-section::before,
        .embedded-map-card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 18%;
          width: 64%;
          height: 2.5px;
          background: linear-gradient(
            90deg,
            transparent,
            #4a235a,
            #c59d5f,
            #4a235a,
            transparent
          );
        }

        /* =========================================
           REVIEW CARD + WAITING LOADER
           ========================================= */

        .signature-review-box {
          width: 100%;
          border-radius: 23px;
          padding: 16px;
          box-sizing: border-box;
          margin-bottom: 16px;
          text-align: left;
          color: var(--ink);
          overflow: hidden;
        }

        .box-top-ribbon {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 9px;
        }

        .label-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1px;
          color: var(--brand-dark);
          text-transform: uppercase;
        }

        .dot-ping {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--gold);
          box-shadow: 0 0 0 3px #f8efdf;
        }

        .top-rewrite-btn {
          appearance: none;
          -webkit-appearance: none;
          display: inline-flex;
          align-items: center;

          padding: 6px 12px;
          border-radius: 999px;

          background: linear-gradient(
            180deg,
            #ffffff 0%,
            #f8f2fc 58%,
            #eee3f6 100%
          );
          border: 1px solid #dccce8;
          color: var(--brand);

          font-family: inherit;
          font-size: 10.5px;
          font-weight: 600;

          cursor: pointer;

          box-shadow:
            0 2px 0 #d9c8e6,
            0 4px 8px rgba(40, 14, 54, 0.08),
            inset 0 1px 0 rgba(255, 255, 255, 0.98);

          transition:
            transform 0.14s ease,
            box-shadow 0.14s ease;
        }

        .top-rewrite-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow:
            0 3px 0 #d2bedf,
            0 6px 11px rgba(40, 14, 54, 0.12),
            inset 0 1px 0 rgba(255, 255, 255, 0.98);
        }

        .top-rewrite-btn:active:not(:disabled) {
          transform: translateY(1.5px);
        }

        .top-rewrite-btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .review-display-zone {
          min-height: 120px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px 14px;
          background: #fcfaff;
          border: 1px solid #ebe1f4;
          border-radius: 14px;
        }

        .ai-loader-stage {
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 13px;
          padding: 6px 2px;
        }

        .ai-loader-lines {
          position: relative;
          width: 100%;
          max-width: 290px;
          display: flex;
          flex-direction: column;
          gap: 9px;
        }

        .ai-skel-line {
          display: block;
          height: 8px;
          border-radius: 999px;
          background: linear-gradient(
            90deg,
            rgba(74, 35, 90, 0.08) 0%,
            rgba(197, 157, 95, 0.36) 48%,
            rgba(74, 35, 90, 0.08) 100%
          );
          background-size: 220% 100%;
          animation: aiLineSweep 1.5s ease-in-out infinite;
        }

        .ai-skel-line.line-1 {
          width: 96%;
          animation-delay: 0s;
        }
        .ai-skel-line.line-2 {
          width: 84%;
          animation-delay: 0.18s;
        }
        .ai-skel-line.line-3 {
          width: 62%;
          animation-delay: 0.36s;
        }

        .ai-writing-nib {
          position: absolute;
          top: -6px;
          left: 0;
          color: var(--brand);
          filter: drop-shadow(0 3px 6px rgba(74, 35, 90, 0.26));
          animation: aiNibWrite 2.2s ease-in-out infinite;
          pointer-events: none;
        }

        .ai-loader-status {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 12px;
          border-radius: 999px;
          background: var(--brand-light);
          border: 1px solid var(--line);
        }

        .ai-spark-pulse {
          display: inline-flex;
          color: var(--gold);
          animation: aiSparkSpin 1.8s ease-in-out infinite;
        }

        .ai-status-text {
          font-family: "Plus Jakarta Sans", sans-serif;
          font-size: 11px;
          font-weight: 600;
          color: var(--brand);
          letter-spacing: 0.2px;
        }

        .ai-typing-dots {
          display: inline-flex;
          align-items: center;
          gap: 3px;
          margin-left: 1px;
        }

        .ai-typing-dots span {
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: var(--gold);
          animation: aiDotBounce 1.1s ease-in-out infinite;
        }

        .ai-typing-dots span:nth-child(2) {
          animation-delay: 0.18s;
        }
        .ai-typing-dots span:nth-child(3) {
          animation-delay: 0.36s;
        }

        @keyframes aiLineSweep {
          0% {
            background-position: 100% 0;
          }
          100% {
            background-position: -120% 0;
          }
        }

        @keyframes aiNibWrite {
          0% {
            transform: translate3d(18px, 0px, 0) rotate(-6deg);
            opacity: 0.85;
          }
          32% {
            transform: translate3d(210px, 2px, 0) rotate(6deg);
            opacity: 1;
          }
          38% {
            transform: translate3d(28px, 16px, 0) rotate(-6deg);
            opacity: 0.9;
          }
          68% {
            transform: translate3d(195px, 18px, 0) rotate(5deg);
            opacity: 1;
          }
          74% {
            transform: translate3d(34px, 32px, 0) rotate(-6deg);
            opacity: 0.9;
          }
          95% {
            transform: translate3d(150px, 33px, 0) rotate(4deg);
            opacity: 1;
          }
          100% {
            transform: translate3d(18px, 0px, 0) rotate(-6deg);
            opacity: 0.85;
          }
        }

        @keyframes aiSparkSpin {
          0%,
          100% {
            transform: scale(0.88) rotate(0deg);
            opacity: 0.7;
          }
          50% {
            transform: scale(1.16) rotate(45deg);
            opacity: 1;
          }
        }

        @keyframes aiDotBounce {
          0%,
          80%,
          100% {
            transform: translateY(0);
            opacity: 0.35;
          }
          40% {
            transform: translateY(-3.5px);
            opacity: 1;
          }
        }

        .review-body-text {
          font-family: Georgia, "Times New Roman", serif;
          font-size: 14.5px;
          font-weight: 400;
          line-height: 1.66;
          color: var(--ink);
          margin: 0;
          width: 100%;
          white-space: pre-wrap;
        }

        .review-placeholder {
          font-family: Georgia, "Times New Roman", serif;
          font-size: 13.5px;
          font-style: italic;
          color: #9684a1;
          margin: 0;
        }

        .review-error {
          font-size: 12px;
          color: #a61c3c;
          margin: 0;
        }

        .typewriter-cursor {
          display: inline-block;
          width: 2px;
          height: 13px;
          background: var(--gold);
          margin-left: 3px;
          vertical-align: middle;
          animation: blink 0.7s infinite;
        }

        @keyframes blink {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0;
          }
        }

        .card-ornament-center {
          text-align: center;
          color: var(--gold-soft);
          font-size: 7px;
          margin: 6px 0 9px;
        }

        /* =========================================
           MAIN COPY BUTTON (Royal Velvet Amethyst + Champagne Shine 3D)
           ========================================= */

        .full-luxury-copy-btn {
          position: relative;
          overflow: hidden;

          width: 100%;
          min-height: 50px;
          border-radius: 15px;

          background: linear-gradient(
            180deg,
            #693580 0%,
            #4a235a 52%,
            #321340 100%
          );
          border: 1px solid #260d33;
          color: #fffdf8;
          text-shadow: 0 1px 2px rgba(24, 5, 34, 0.42);

          font-family: inherit;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.25px;
          cursor: pointer;

          box-shadow:
            0 9px 18px rgba(74, 35, 90, 0.28),
            0 3px 6px rgba(40, 14, 54, 0.16),
            inset 0 1.5px 1.5px rgba(255, 250, 240, 0.34),
            inset 0 -2.5px 4px rgba(20, 4, 28, 0.38);

          transition:
            transform 0.16s ease,
            background 0.2s ease,
            box-shadow 0.16s ease,
            opacity 0.18s ease;
        }

        .full-luxury-copy-btn::before {
          content: "";
          position: absolute;
          top: 1px;
          left: 10px;
          right: 10px;
          height: 45%;
          border-radius: 14px 14px 40% 40%;
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.24),
            rgba(255, 255, 255, 0)
          );
          pointer-events: none;
        }

        .full-luxury-copy-btn::after {
          content: "";
          position: absolute;
          top: 0;
          bottom: 0;
          left: 0;
          width: 44%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(248, 233, 202, 0.32),
            transparent
          );
          animation: btnShine 3.8s infinite;
        }

        @keyframes btnShine {
          0%,
          55% {
            transform: translate3d(-150%, 0, 0) skewX(-20deg);
          }
          100% {
            transform: translate3d(350%, 0, 0) skewX(-20deg);
          }
        }

        .full-luxury-copy-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow:
            0 12px 22px rgba(74, 35, 90, 0.34),
            0 4px 8px rgba(40, 14, 54, 0.18),
            inset 0 1.5px 1.5px rgba(255, 250, 240, 0.4);
        }

        .full-luxury-copy-btn:active:not(:disabled) {
          transform: translateY(2px) scale(0.99);
          box-shadow:
            0 2px 5px rgba(74, 35, 90, 0.24),
            inset 0 3px 6px rgba(20, 4, 28, 0.34);
        }

        .full-luxury-copy-btn.copied {
          background: linear-gradient(
            180deg,
            #d9b36c 0%,
            #bd9146 52%,
            #966e2a 100%
          );
          border-color: #825e21;
        }

        .full-luxury-copy-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          box-shadow: none;
        }

        .full-luxury-copy-btn:disabled::after {
          display: none;
        }

        .card-disclaimer-note {
          font-size: 9.5px;
          color: var(--muted);
          line-height: 1.5;
          text-align: center;
          margin: 7px 0 0;
        }

        /* =========================================
           QUICK ACTIONS CARD (SCULPTED 3D LAVENDER-PEARL & AMETHYST BUTTONS)
           ========================================= */

        .quick-actions-card {
          width: 100%;
          border-radius: 23px;
          padding: 18px 10px;
          box-sizing: border-box;
          margin-bottom: 16px;
          overflow: hidden;
        }

        .soft-action-grid {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 15px;
          width: 100%;
        }

        .action-row-upper,
        .action-row-lower {
          display: flex;
          flex-wrap: nowrap;
          justify-content: center;
          align-items: flex-start;
          gap: 6px;
          width: 100%;
        }

        .action-row-lower:empty {
          display: none;
        }

        .soft-circle-action {
          flex: 1 1 0;
          max-width: 88px;
          min-width: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
          gap: 7px;

          text-decoration: none !important;
          color: var(--brand);

          background: transparent;
          border: none;
          font-family: inherit;

          cursor: pointer;
          padding: 2px 2px 4px;

          -webkit-tap-highlight-color: transparent;

          transition: transform 0.18s ease, color 0.18s ease;
        }

        .soft-circle-action:hover {
          transform: translateY(-3px);
        }

        .soft-circle-action:active {
          transform: translateY(2px) scale(0.96);
        }

        .soft-circle-action:focus-visible {
          outline: 3px solid #e2cb9d;
          outline-offset: 3px;
          border-radius: 14px;
        }

        .icon-disc {
          position: relative;
          overflow: hidden;

          width: 52px;
          height: 52px;
          border-radius: 50%;

          background: linear-gradient(
            145deg,
            #ffffff 0%,
            #f8f2fc 52%,
            #ebdff5 100%
          );
          color: #4a235a;

          display: grid;
          place-items: center;

          border: 1px solid #dccae9;

          box-shadow:
            0 8px 15px rgba(40, 14, 54, 0.12),
            0 2.5px 5px rgba(40, 14, 54, 0.07),
            inset 0 2px 3px rgba(255, 255, 255, 0.99),
            inset 0 -3px 4px rgba(74, 35, 90, 0.13);

          transition:
            transform 0.16s ease,
            box-shadow 0.16s ease,
            background 0.2s ease,
            border-color 0.2s ease,
            color 0.2s ease;
        }

        .icon-disc::before {
          content: "";
          position: absolute;
          top: 3px;
          left: 8px;
          right: 8px;
          height: 36%;
          border-radius: 50%;
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.94),
            rgba(255, 255, 255, 0)
          );
          pointer-events: none;
        }

        .icon-disc svg {
          position: relative;
          z-index: 1;
          width: 22px;
          height: 22px;
          stroke: currentColor;
          stroke-width: 1.85;
          transition: transform 0.18s ease;
        }

        .soft-circle-action:hover .icon-disc {
          transform: translateY(-2px);
          background: linear-gradient(
            145deg,
            #693580 0%,
            #4a235a 55%,
            #321340 100%
          );
          border-color: #260d33;
          color: #fff6e2;
          box-shadow:
            0 11px 20px rgba(74, 35, 90, 0.28),
            0 4px 7px rgba(40, 14, 54, 0.15),
            inset 0 2px 3px rgba(255, 250, 240, 0.32);
        }

        .soft-circle-action:hover .icon-disc::before {
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.24),
            rgba(255, 255, 255, 0)
          );
        }

        .soft-circle-action:hover .icon-disc svg {
          transform: scale(1.06);
        }

        .soft-circle-action:active .icon-disc {
          transform: translateY(2.5px) scale(0.96);
        }

        .icon-tag {
          font-size: 9.5px;
          font-weight: 600;
          color: var(--ink);
          line-height: 1.3;
          white-space: nowrap;
        }

        /* =========================================
           GALLERY
           ========================================= */

        .cafe-gallery-section {
          width: 100%;
          box-sizing: border-box;
          padding: 18px 14px 14px;
          margin: 0 0 16px;
          border-radius: 23px;
          overflow: hidden;
        }

        .gallery-heading {
          text-align: center;
          margin: 0 0 13px;
        }

        .gallery-eyebrow {
          display: inline-block;
          color: var(--gold);
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 2px;
          text-transform: uppercase;
          margin-bottom: 5px;
        }

        .gallery-title {
          font-family: "Playfair Display", Georgia, serif;
          color: var(--brand-dark);
          font-size: 21px;
          font-weight: 800;
          line-height: 1.2;
          margin: 0 0 5px;
        }

        .gallery-subtitle {
          color: var(--muted);
          font-family: "Playfair Display", Georgia, serif;
          font-style: italic;
          font-size: 11.5px;
          line-height: 1.45;
          margin: 0;
        }

        .gallery-slider {
          position: relative;
          width: 100%;
          overflow: hidden;
          border-radius: 16px;
          background: #f5effa;

          touch-action: pan-y;
          user-select: none;
          -webkit-user-select: none;
        }

        .gallery-track {
          display: flex;
          width: 100%;

          transition: transform 650ms cubic-bezier(0.22, 1, 0.36, 1);

          will-change: transform;
        }

        .gallery-slide {
          flex: 0 0 100%;
          width: 100%;
          min-width: 100%;
          box-sizing: border-box;
        }

        .gallery-image-frame {
          position: relative;
          width: 100%;
          aspect-ratio: 4 / 3;
          min-height: 210px;
          max-height: 290px;

          overflow: hidden;
          border-radius: 16px;

          background: linear-gradient(145deg, #f8f2fc, #ffffff);

          border: 1px solid var(--border);
        }

        .gallery-real-img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: contain;
          padding: 7px;
          box-sizing: border-box;
          user-select: none;
          -webkit-user-drag: none;
        }

        .gallery-placeholder-frame {
          display: grid;
          place-items: center;
        }

        .gallery-placeholder-inner {
          width: calc(100% - 28px);
          height: calc(100% - 28px);
          box-sizing: border-box;

          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 7px;

          border: 2px dashed #d8c3e6;
          border-radius: 13px;
          padding: 12px;
          text-align: center;
        }

        .gallery-placeholder-icon {
          width: 52px;
          height: 52px;
          border-radius: 50%;
          display: grid;
          place-items: center;

          color: var(--brand);
          background: #ffffff;
          border: 1px solid #e9dff2;

          box-shadow: 0 6px 11px rgba(40, 14, 54, 0.08);

          animation: placeholderPulse 2.4s ease-in-out infinite;
        }

        @keyframes placeholderPulse {
          0%,
          100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.08);
          }
        }

        .gallery-placeholder-title {
          font-family: "Playfair Display", Georgia, serif;
          font-size: 15px;
          font-weight: 700;
          color: var(--brand-dark);
          margin: 0;
        }

        .gallery-placeholder-hint {
          font-size: 10px;
          color: #887694;
          margin: 0;
          line-height: 1.45;
        }

        .gallery-arrow {
          position: absolute;
          z-index: 2;
          top: 50%;
          transform: translateY(-50%);

          width: 34px;
          height: 34px;
          border-radius: 50%;

          display: grid;
          place-items: center;

          background: linear-gradient(180deg, #ffffff 0%, #f6effa 100%);
          color: var(--brand-dark);
          border: 1px solid rgba(255, 255, 255, 0.94);

          box-shadow:
            0 5px 12px rgba(40, 14, 54, 0.14),
            inset 0 1.5px 2px rgba(255, 255, 255, 0.98);

          cursor: pointer;

          transition:
            background 0.18s ease,
            transform 0.18s ease,
            box-shadow 0.18s ease;

          -webkit-tap-highlight-color: transparent;
        }

        .gallery-arrow-left {
          left: 9px;
        }

        .gallery-arrow-right {
          right: 9px;
        }

        .gallery-arrow:hover {
          background: var(--brand);
          color: #fff6e2;
        }

        .gallery-arrow:active {
          transform: translateY(-50%) scale(0.91);
        }

        .gallery-bottom-controls {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-top: 13px;
          min-height: 12px;
        }

        .gallery-dots {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 5px;
        }

        .gallery-dot {
          appearance: none;
          -webkit-appearance: none;

          width: 7px;
          height: 7px;
          min-width: 7px;

          padding: 0;
          border: 0;
          border-radius: 20px;

          background: #dfd0ea;
          cursor: pointer;

          transition:
            width 350ms ease,
            background 250ms ease;
        }

        .gallery-dot.active {
          width: 22px;
          background: var(--brand);
        }

        .gallery-counter {
          color: var(--muted);
          font-size: 10px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
        }

        .gallery-counter-divider {
          color: #c59d5f;
          padding: 0 2px;
        }

        /* =========================================
           MAP CARD
           ========================================= */

        .embedded-map-card {
          width: 100%;
          border-radius: 23px;
          padding: 16px;
          box-sizing: border-box;
          margin-bottom: 14px;
          text-align: left;
          overflow: hidden;
        }

        .map-card-header-link {
          text-decoration: none;
        }

        .map-card-header {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;

          font-family: "Playfair Display", Georgia, serif;
          font-size: 12.5px;
          font-weight: 700;
          color: var(--brand-dark);

          margin-bottom: 10px;
        }

        .map-iframe-container {
          width: 100%;
          border-radius: 14px;
          overflow: hidden;
          border: 1px solid var(--border);
          margin-bottom: 10px;
        }

        .map-directions-link {
          position: relative;
          overflow: hidden;
          font-size: 11px;
          font-weight: 700;
          color: var(--brand);
          background: linear-gradient(180deg, #ffffff 0%, #f6effa 100%);
          border: 1px solid #dccce8;
          border-radius: 12px;
          padding: 11px;
          text-decoration: none;
          display: block;
          text-align: center;
          box-shadow:
            0 5px 10px rgba(40, 14, 54, 0.08),
            inset 0 1.5px 1.5px rgba(255, 255, 255, 0.98);
          transition:
            transform 0.16s ease,
            box-shadow 0.16s ease;
        }

        .map-directions-link:hover {
          transform: translateY(-1.5px);
          box-shadow:
            0 7px 14px rgba(40, 14, 54, 0.12),
            inset 0 1.5px 1.5px rgba(255, 255, 255, 0.98);
        }

        .map-directions-link:active {
          transform: translateY(1.5px);
        }

        .address-highlight-box {
          background: #f8f2fc;
          border-radius: 13px;
          padding: 12px;
          margin-bottom: 10px;
          border: 1px solid #ece1f5;
        }

        .agency-clean-address {
          font-size: 11px;
          color: var(--ink);
          margin: 0;
          line-height: 1.6;
          text-align: center;
        }

        /* =========================================
           MINI FOOTER
           ========================================= */

        .mini-footer {
          width: 100%;
          display: flex;
          justify-content: center;
          margin-top: 2px;
        }

        .mini-footer-pill {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 4px;

          padding: 6px 12px;

          border: 1px solid var(--border);
          border-radius: 999px;
          background: #ffffff;

          font-size: 9px;
          color: var(--muted);
          line-height: 1.4;
        }

        .mini-footer-pill strong {
          color: var(--brand-dark);
          font-weight: 800;
        }

        .mini-footer-dot {
          color: var(--gold);
        }

        .mini-footer-pill a {
          color: var(--brand);
          font-weight: 800;
          text-decoration: none;
        }

        /* =========================================
           RESPONSIVE + ACCESSIBILITY
           ========================================= */

        @media (max-width: 360px) {
          .soft-luxury-viewport {
            padding: 10px 11px 24px;
          }

          .cafe-gallery-section {
            padding: 14px 10px 12px;
          }

          .gallery-title {
            font-size: 19px;
          }

          .gallery-image-frame {
            min-height: 190px;
          }

          .gallery-arrow {
            width: 30px;
            height: 30px;
          }

          .icon-disc {
            width: 44px;
            height: 44px;
          }

          .icon-tag {
            font-size: 9px;
          }

          .action-row-upper,
          .action-row-lower {
            gap: 4px;
          }
        }

        button,
        a {
          -webkit-tap-highlight-color: transparent;
        }

        button:focus-visible,
        a:focus-visible {
          outline: 3px solid #e2cb9d;
          outline-offset: 3px;
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            scroll-behavior: auto !important;
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>
    </main>
  );
}
