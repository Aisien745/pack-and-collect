"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { useRouter } from "next/navigation";
import {
  PACKAGES,
  PackageSlug,
  StarterPackage,
  calculateCart,
} from "../lib/packages";
import {
  CAMPUS_HUBS,
  TIME_WINDOWS,
  findZoneByPostcode,
} from "../lib/zones";
import "./storefront.css";

/* ------------------------------------------------------------------ */
/* Images                                                              */
/* The design's photos are hosted by Juice. To make the site           */
/* independent of Juice, download them into /public/images (keeping   */
/* the same file names) and change IMG_BASE to "/images".              */
/* ------------------------------------------------------------------ */
const IMG_BASE =
  "https://tryjuice.ai/api/photos/1447dc7f-ed3f-40b2-b6ca-bc2df9cabd48";
const img = (file: string) => `${IMG_BASE}/${file}`;

/* Design-only details per kit. Prices, deposits and items come from lib/packages.ts */
const KIT_ORDER: PackageSlug[] = ["bedroom", "kitchen", "bathroom", "cleaning"];

const KIT_DESIGN: Record<
  PackageSlug,
  { short: string; color: string; image: string; alt: string; inside: string }
> = {
  bedroom: {
    short: "Bedroom Kit",
    color: "var(--kit-bedroom)",
    image: img("8.jpg"),
    alt: "Rumpled white bedding, a pale yellow cushion and a small table lamp beside a bright window",
    inside:
      "Duvet, duvet cover, pillow, pillowcases, 2 fitted sheets, mattress protector, desk lamp with LED bulb, hangers, laundry basket.",
  },
  kitchen: {
    short: "Kitchen Kit",
    color: "var(--kit-kitchen)",
    image: img("9.jpg"),
    alt: "Overhead view of white plates, bowls, mugs and stainless pots on a warm wooden table",
    inside:
      "Saucepan, frying pan, cooking pot, plates, bowls, glasses, mugs, 17-piece cutlery set, kitchen knives, cutting board, utensils, food containers.",
  },
  bathroom: {
    short: "Bathroom Kit",
    color: "var(--kit-bathroom)",
    image: img("10.jpg"),
    alt: "Folded white and sage towels stacked on a bright vanity with a small potted plant",
    inside:
      "Large bath towels, hand towels, bath mat, soap dispenser, toothbrush holder, toilet brush, bin, organizer.",
  },
  cleaning: {
    short: "Cleaning Kit",
    color: "var(--kit-cleaning)",
    image: img("11.jpg"),
    alt: "A white bucket, spray bottles and microfiber cloths against a pale mint wall",
    inside:
      "Reusable mop, broom, dustpan, bucket, microfiber cloths, brushes, bin, plus brand-new cleaning liquids and bin bags you keep.",
  },
};

const ORDERED_KITS: StarterPackage[] = KIT_ORDER.map(
  (slug) => PACKAGES.find((p) => p.slug === slug)!
);

/* Bundle numbers are derived from calculateCart so the page never drifts from the pricing logic */
const ALL_SLUGS = KIT_ORDER;
const BUNDLE = calculateCart(ALL_SLUGS, "campus_hub");
const BUNDLE_FULL_PRICE = BUNDLE.rentalSubtotal + BUNDLE.consumableSubtotal; // €215
const BUNDLE_PRICE = BUNDLE_FULL_PRICE - BUNDLE.bundleDiscount; // €189
const BUNDLE_DEPOSIT = BUNDLE.depositTotal; // €60
const BUNDLE_DEPOSIT_FULL = BUNDLE.depositTotal + BUNDLE.depositSavings; // €95

const eur = (n: number) =>
  Number.isInteger(n) ? `€${n}` : `€${n.toFixed(2)}`;

/* ------------------------------------------------------------------ */
/* Small shared pieces                                                 */
/* ------------------------------------------------------------------ */
function LogoMark({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M22 11A22 22 0 0 1 48 17" stroke="#1f7a5c" strokeWidth="5" strokeLinecap="round" />
      <path d="M44 10L50 18L41 20" stroke="#1f7a5c" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M53 28A22 22 0 0 1 38 52" stroke="#1f7a5c" strokeWidth="5" strokeLinecap="round" />
      <path d="M45 53L36 53L39 45" stroke="#1f7a5c" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M24 51A22 22 0 0 1 13 24" stroke="#1f7a5c" strokeWidth="5" strokeLinecap="round" />
      <path d="M8 29L13 21L18 28" stroke="#1f7a5c" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="32" cy="32" r="16" fill="#ffffff" />
      <text x="32" y="31" textAnchor="middle" fill="#1f7a5c" fontFamily="var(--font-jakarta), Plus Jakarta Sans, sans-serif" fontSize="8.5" fontWeight="700" letterSpacing="0.2">
        Pack &amp;
      </text>
      <text x="32" y="39" textAnchor="middle" fill="#1f7a5c" fontFamily="var(--font-jakarta), Plus Jakarta Sans, sans-serif" fontSize="8.5" fontWeight="700" letterSpacing="0.2">
        Collect
      </text>
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="5 12.5 10 17.5 19 7" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  );
}

/** Adds `is-visible` once the element scrolls into view (drives the design's reveal animations). */
function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.16 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, visible };
}

/* ------------------------------------------------------------------ */
/* FAQ content                                                         */
/* ------------------------------------------------------------------ */
const ZONE_POSTCODES = "1000, 1030, 1040, 1050, 1060, 1070, 1080, 1140, 1150, 1160, 1190 and 1200";

const FAQS: { q: string; a: string }[] = [
  {
    q: "What is included in a rental kit?",
    a: "Each kit card above lists what's inside. Everything is reusable and returned at the end of your stay, except the Cleaning Kit's consumables (washing-up liquid, multi-purpose cleaner, toilet cleaner, bin bags and sponges), which are brand-new and yours to keep. If you notice you're missing something after you move in, you can add another kit within 48 hours of delivery with no extra delivery fee.",
  },
  {
    q: "How does delivery and pickup work?",
    a: `Our Bpost cargo-bike partner delivers in a 2-hour window you choose (10:00–12:00, 14:00–16:00 or 16:00–18:00), on the delivery days for your area. We currently cover postcodes ${ZONE_POSTCODES}. You can also collect your kit for free from our VUB, ULB or EPHEC campus hubs. Before you leave Brussels, you book a pickup slot from your booking page and hand back the bag.`,
  },
  {
    q: "What does delivery cost?",
    a: "Delivery and end-of-semester collection are free for orders of €50 or more, and always free if you pick up at a campus hub. Smaller doorstep orders pay a flat €8.",
  },
  {
    q: "How does the deposit work?",
    a: `Each kit has a refundable deposit (${ORDERED_KITS.map((k) => `${eur(k.depositEur)} ${KIT_DESIGN[k.slug].short}`).join(", ")}). With the Complete Bundle it's capped at ${eur(BUNDLE_DEPOSIT)} instead of ${eur(BUNDLE_DEPOSIT_FULL)}. We inspect your kit when it comes back and refund the deposit within 48 hours of scanning your QR bag tag. Missing or damaged items are deducted from the deposit.`,
  },
  {
    q: "Can I pay in instalments?",
    a: "Yes. At checkout you can pay everything upfront, or split it into two equal payments: 50% when you book and 50% when your kit is delivered.",
  },
  {
    q: "How are items cleaned between rentals?",
    a: "Textiles go through industrial laundering at 60°C+ with eco-certified detergents, and hard goods such as cookware are heat-sanitized. Everything is then packed into QR-tracked reusable bags, ready for the next student.",
  },
];

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
export default function Storefront() {
  const router = useRouter();

  // Builder state
  const [selected, setSelected] = useState<PackageSlug[]>([]);
  const [method, setMethod] = useState<"doorstep" | "campus_hub">("doorstep");
  const [postcode, setPostcode] = useState("");
  const [day, setDay] = useState<string>("");
  const [windowId, setWindowId] = useState<string>(TIME_WINDOWS[0].id);
  const [hubId, setHubId] = useState<string>(CAMPUS_HUBS[0].id);

  // FAQ state
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Reveal targets
  const steps = useReveal<HTMLDivElement>();
  const kits = useReveal<HTMLDivElement>();
  const bundle = useReveal<HTMLDivElement>();

  // Closing-band parallax
  const parallaxFrame = useRef<HTMLDivElement>(null);
  const parallaxImg = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const frame = parallaxFrame.current;
    const image = parallaxImg.current;
    if (!frame || !image) return;

    let ticking = false;
    const update = () => {
      ticking = false;
      const rect = frame.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      if (rect.bottom < 0 || rect.top > vh) return;
      const progress = (vh - rect.top) / (vh + rect.height);
      const offset = (progress - 0.5) * -44;
      image.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Derived
  const cleanPostcode = postcode.trim();
  const zone = cleanPostcode.length === 4 ? findZoneByPostcode(cleanPostcode) : null;
  const cart = useMemo(() => calculateCart(selected, method), [selected, method]);
  const merchandise = cart.rentalSubtotal + cart.consumableSubtotal - cart.bundleDiscount;
  const missingForBundle = ALL_SLUGS.filter((s) => !selected.includes(s));

  // Reset day when zone changes
  const zoneId = zone?.id;
  useEffect(() => {
    setDay("");
  }, [zoneId]);

  const deliveryReady =
    method === "campus_hub" || (zone !== null && day !== "" && windowId !== "");
  const canContinue = selected.length > 0 && deliveryReady;

  const scrollToBuilder = () => {
    document.getElementById("builder")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const toggleKit = (slug: PackageSlug) =>
    setSelected((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );

  const addKitAndGo = (slug: PackageSlug) => {
    setSelected((prev) => (prev.includes(slug) ? prev : [...prev, slug]));
    scrollToBuilder();
  };

  const chooseBundle = () => {
    setSelected([...ALL_SLUGS]);
    scrollToBuilder();
  };

  const goToCheckout = () => {
    if (!canContinue) return;
    const params = new URLSearchParams({
      items: KIT_ORDER.filter((s) => selected.includes(s)).join(","),
      method,
    });
    if (method === "doorstep") {
      params.set("postcode", cleanPostcode);
      params.set("day", day);
      params.set("window", windowId);
    } else {
      params.set("hub", hubId);
    }
    router.push(`/checkout?${params.toString()}`);
  };

  const bedroom = ORDERED_KITS[0];

  return (
    <div className="pc js-motion">
      {/* Navigation */}
      <header className="site-header">
        <nav className="nav-inner" aria-label="Primary">
          <a href="#" className="brand" aria-label="Pack & Collect home">
            <LogoMark />
            <span className="brand-wordmark">Pack &amp; Collect</span>
          </a>

          <ul className="nav-links">
            <li><a href="#pricing">Kits &amp; Pricing</a></li>
            <li><a href="#how-it-works">How it Works</a></li>
            <li><a href="#bundle">Bundle</a></li>
            <li><a href="#faqs">FAQs</a></li>
          </ul>

          <a href="#builder" className="btn btn-dark">
            Build Your Kit
            <ArrowIcon />
          </a>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className="hero">
          <div className="container">
            <div className="hero-grid">
              <div className="hero-copy">
                <h1 className="hero-headline">
                  {["Move Into Brussels", "Ready—Rent Your", "Student Essentials,", "Return When You", "Leave."].map(
                    (line, i) => (
                      <span className="hero-line-mask" key={line}>
                        <span className="hero-line" style={{ "--line-index": i } as CSSProperties}>
                          {line}
                        </span>
                      </span>
                    )
                  )}
                </h1>
                <p className="hero-sub">
                  Skip expensive shopping trips and end-of-semester waste. Rent sanitized Kitchen, Bedroom,
                  Bathroom, and Cleaning kits delivered straight to your Brussels flat or student residence.
                </p>
                <div className="hero-actions">
                  <a href="#builder" className="btn btn-dark">
                    Build Your Starter Kit
                    <ArrowIcon />
                  </a>
                  <a href="#how-it-works" className="btn btn-outline">How It Works</a>
                </div>
              </div>

              <div className="hero-visual">
                <div className="hero-photo-frame">
                  <img
                    src={img("0.jpg")}
                    alt="A young student unpacking cream linens and a soft yellow blanket from a mint-green reusable delivery crate on a sunlit wooden floor in Brussels"
                    width={616}
                    height={576}
                    fetchPriority="high"
                  />
                </div>

                <div
                  className="floating-kit-card"
                  aria-label={`Featured Bedroom Kit at ${eur(bedroom.priceEur)} per semester`}
                >
                  <div className="floating-kit-left">
                    <LogoMark size={38} />
                    <div>
                      <div className="floating-kit-name">Bedroom Kit</div>
                      <div className="floating-kit-meta">4–6 month semesters</div>
                    </div>
                  </div>
                  <div className="floating-kit-price">
                    <div className="floating-kit-amount">{eur(bedroom.priceEur)}</div>
                    <div className="floating-kit-unit">per semester</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Why Pack & Collect */}
        <section className="why-section">
          <div className="container">
            <div className="why-header">
              <h2 className="section-heading">Why choose Pack &amp; Collect?</h2>
              <p className="why-statement">
                Everything you need from day one for {eur(BUNDLE_PRICE)}/semester, with zero IKEA trips or heavy carrying.
              </p>
            </div>

            <div className="benefits-grid">
              <article className="benefit-card">
                <img className="benefit-illus" src={img("1.webp")} alt="" width={126} height={108} />
                <h3 className="benefit-title">Save Money &amp; Time</h3>
                <p className="benefit-copy">
                  Skip expensive shopping trips and moving-day chaos with ready-to-use essentials.
                </p>
              </article>
              <article className="benefit-card">
                <img className="benefit-illus" src={img("2.jpg")} alt="" width={126} height={108} />
                <h3 className="benefit-title">Doorstep Delivery &amp; Pickup</h3>
                <p className="benefit-copy">
                  Delivered to your accommodation on arrival and collected when you leave.
                </p>
              </article>
              <article className="benefit-card">
                <img className="benefit-illus" src={img("3.jpg")} alt="" width={126} height={108} />
                <h3 className="benefit-title">100% Circular &amp; Zero Waste</h3>
                <p className="benefit-copy">
                  Professionally sanitized and reused across semesters, supporting UN SDG 11 &amp; SDG 12.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="how-section" id="how-it-works">
          <div className="container">
            <div className="how-header">
              <h2 className="section-heading">How it works</h2>
              <a href="#builder" className="btn btn-dark">
                Build Your Kit
                <ArrowIcon />
              </a>
            </div>
          </div>

          <div className="steps-bleed">
            <div ref={steps.ref} className={`steps-track${steps.visible ? " is-visible" : ""}`}>
              {[
                {
                  title: "Choose Your Kits Online",
                  copy: "Select individual semester packages (4–6 months) or the Complete Bundle before arriving.",
                  file: "4.jpg",
                },
                {
                  title: "Delivered to Your Door",
                  copy: "Pick your delivery slot in Brussels; pay upfront or split into two instalments.",
                  file: "5.jpg",
                },
                {
                  title: "Live Stress-Free",
                  copy: "Use clean, ready-to-go cookware, bedding, and essentials all semester.",
                  file: "6.jpg",
                },
                {
                  title: "Easy Return & Deposit Refund",
                  copy: "Book pickup before departure and get your deposit back within 48 hours of return.",
                  file: "7.jpg",
                },
              ].map((step, i) => (
                <article className="step-item" style={{ "--step-index": i } as CSSProperties} key={step.title}>
                  <span className={`step-disc step-disc-0${i + 1}`}>0{i + 1}</span>
                  <h3 className="step-title">{step.title}</h3>
                  <p className="step-copy">{step.copy}</p>
                  <img className="step-illus" src={img(step.file)} alt="" width={230} height={150} />
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Kits & pricing */}
        <section className="pricing-section" id="pricing">
          <div className="container">
            <div className="pricing-header">
              <h2 className="section-heading">Semester Rental Packages</h2>
              <p className="pricing-sub">
                Every kit is professionally sanitized. Free delivery and collection on orders from €50, or pick up free at a campus hub.
              </p>
            </div>

            <div ref={kits.ref} className={`kits-grid${kits.visible ? " is-visible" : ""}`}>
              {ORDERED_KITS.map((kit, i) => {
                const d = KIT_DESIGN[kit.slug];
                const isSelected = selected.includes(kit.slug);
                return (
                  <article
                    className={`kit-card${isSelected ? " is-selected" : ""}`}
                    style={{ "--card-index": i } as CSSProperties}
                    key={kit.slug}
                  >
                    <div className="kit-photo-wrap">
                      <img src={d.image} alt={d.alt} width={348} height={138} loading="lazy" />
                      <span className="kit-badge">0{i + 1}</span>
                      {isSelected && (
                        <span className="kit-added-tag">
                          <CheckIcon /> Added
                        </span>
                      )}
                    </div>
                    <h3 className="kit-name">{d.short}</h3>
                    <div className="kit-price-row">
                      <span className="kit-price">{eur(kit.rentalPriceEur)}</span>
                      <span className="kit-unit">per semester</span>
                    </div>
                    {kit.consumablePriceEur > 0 && (
                      <div className="kit-consumables">+ {eur(kit.consumablePriceEur)} new consumables</div>
                    )}
                    <p className="kit-deposit">
                      + <strong>{eur(kit.depositEur)}</strong> refundable deposit
                    </p>
                    <button
                      type="button"
                      onClick={() => addKitAndGo(kit.slug)}
                      className={`kit-btn kit-btn-${kit.slug}${isSelected ? " is-selected" : ""}`}
                    >
                      <span className="kit-btn-fill" aria-hidden="true" />
                      <span className="kit-btn-label">
                        {isSelected ? `${d.short} added` : `Rent ${d.short}`}
                      </span>
                      <ArrowIcon />
                    </button>
                    <div className="kit-inside-label">What&apos;s Inside</div>
                    <ul className="kit-list">
                      <li>{d.inside}</li>
                    </ul>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Complete bundle */}
        <section className="bundle-section" id="bundle">
          <div className="container">
            <div ref={bundle.ref} className={`bundle-card${bundle.visible ? " is-visible" : ""}`}>
              <div className="bundle-gradient" aria-hidden="true" />
              <div className="bundle-content">
                <h2 className="bundle-title">Complete 4-Kit Student Bundle</h2>
                <p className="bundle-copy">
                  One delivery and one end-of-semester return. Includes Bedroom, Kitchen, Bathroom, and
                  Cleaning essentials for your whole stay.
                </p>
                <div className="bundle-price-row">
                  <span className="bundle-price">{eur(BUNDLE_PRICE)}</span>
                  <span className="bundle-was">{eur(BUNDLE_FULL_PRICE)}</span>
                  <span className="bundle-note">
                    per semester · {eur(BUNDLE_DEPOSIT)} deposit instead of {eur(BUNDLE_DEPOSIT_FULL)} · free delivery
                  </span>
                </div>
                <div className="bundle-actions">
                  <button type="button" className="btn btn-dark" onClick={chooseBundle}>
                    Choose the Complete Bundle
                    <ArrowIcon />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Kit builder */}
        <section className="builder-section" id="builder">
          <div className="container">
            <div className="builder-header">
              <h2 className="section-heading">Build Your Kit</h2>
              <p className="pricing-sub">Pick your kits and delivery slot. You&apos;ll add your details on the next step.</p>
            </div>

            <div className="builder-grid">
              <div className="builder-panel">
                {/* Step 1: kits */}
                <div className="builder-step">
                  <div className="builder-step-head">
                    <span className="step-disc step-disc-02">1</span>
                    <h3 className="builder-step-title">Choose your kits</h3>
                  </div>
                  <div className="kit-toggle-grid">
                    {ORDERED_KITS.map((kit, i) => {
                      const d = KIT_DESIGN[kit.slug];
                      const isSelected = selected.includes(kit.slug);
                      return (
                        <button
                          type="button"
                          key={kit.slug}
                          className={`kit-toggle${isSelected ? " is-selected" : ""}`}
                          aria-pressed={isSelected}
                          onClick={() => toggleKit(kit.slug)}
                        >
                          <span className="kit-swatch" style={{ backgroundColor: d.color }}>0{i + 1}</span>
                          <span>
                            <span className="kit-toggle-name">{d.short}</span>
                            <span className="kit-toggle-meta">
                              {eur(kit.priceEur)} · {eur(kit.depositEur)} deposit
                            </span>
                          </span>
                          <span className="kit-check">{isSelected && <CheckIcon />}</span>
                        </button>
                      );
                    })}
                  </div>
                  {selected.length > 0 && missingForBundle.length > 0 && (
                    <div className="bundle-nudge">
                      {missingForBundle.length === 1
                        ? `Add the ${KIT_DESIGN[missingForBundle[0]].short} to unlock the Complete Bundle: all four kits for ${eur(BUNDLE_PRICE)} with a ${eur(BUNDLE_DEPOSIT)} deposit. `
                        : `All four kits together cost ${eur(BUNDLE_PRICE)} instead of ${eur(BUNDLE_FULL_PRICE)}. `}
                      <button type="button" onClick={() => setSelected([...ALL_SLUGS])}>
                        Switch to the bundle
                      </button>
                    </div>
                  )}
                </div>

                {/* Step 2: delivery */}
                <div className="builder-step">
                  <div className="builder-step-head">
                    <span className="step-disc step-disc-03">2</span>
                    <h3 className="builder-step-title">Delivery or pickup</h3>
                  </div>

                  <div className="segmented" role="group" aria-label="Delivery method">
                    <button
                      type="button"
                      className={method === "doorstep" ? "is-active" : ""}
                      aria-pressed={method === "doorstep"}
                      onClick={() => setMethod("doorstep")}
                    >
                      Doorstep delivery
                    </button>
                    <button
                      type="button"
                      className={method === "campus_hub" ? "is-active" : ""}
                      aria-pressed={method === "campus_hub"}
                      onClick={() => setMethod("campus_hub")}
                    >
                      Campus hub pickup (free)
                    </button>
                  </div>

                  {method === "doorstep" ? (
                    <>
                      <label className="field-label" htmlFor="pc-postcode">Brussels postcode</label>
                      <input
                        id="pc-postcode"
                        className="field-input"
                        inputMode="numeric"
                        maxLength={4}
                        placeholder="e.g. 1050"
                        value={postcode}
                        onChange={(e) => setPostcode(e.target.value.replace(/\D/g, ""))}
                      />

                      {cleanPostcode.length === 4 && zone && (
                        <div className="zone-result">
                          <PinIcon />
                          <span>
                            <strong>{zone.name}</strong>
                            <br />
                            Near {zone.campuses}. Deliveries on {zone.deliveryDays.join(" & ")}.
                          </span>
                        </div>
                      )}
                      {cleanPostcode.length === 4 && !zone && (
                        <div className="zone-result is-error">
                          <PinIcon />
                          <span>
                            We don&apos;t deliver to {cleanPostcode} yet. Choose free campus hub pickup instead.
                          </span>
                        </div>
                      )}

                      {zone && (
                        <>
                          <span className="field-label">Delivery day</span>
                          <div className="chip-row" role="group" aria-label="Delivery day">
                            {zone.deliveryDays.map((d) => (
                              <button
                                type="button"
                                key={d}
                                className={`chip${day === d ? " is-active" : ""}`}
                                aria-pressed={day === d}
                                onClick={() => setDay(d)}
                              >
                                {d}
                              </button>
                            ))}
                          </div>

                          <span className="field-label">2-hour window</span>
                          <div className="chip-row" role="group" aria-label="Delivery window">
                            {TIME_WINDOWS.map((w) => (
                              <button
                                type="button"
                                key={w.id}
                                className={`chip${windowId === w.id ? " is-active" : ""}`}
                                aria-pressed={windowId === w.id}
                                onClick={() => setWindowId(w.id)}
                              >
                                {w.label}
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </>
                  ) : (
                    <>
                      <label className="field-label" htmlFor="pc-hub">Campus hub</label>
                      <select
                        id="pc-hub"
                        className="field-select"
                        value={hubId}
                        onChange={(e) => setHubId(e.target.value)}
                      >
                        {CAMPUS_HUBS.map((h) => (
                          <option key={h.id} value={h.id}>{h.name}</option>
                        ))}
                      </select>
                      <p className="builder-hint">
                        Open {CAMPUS_HUBS.find((h) => h.id === hubId)?.hours}.
                      </p>
                    </>
                  )}
                </div>
              </div>

              {/* Summary */}
              <aside className="summary-card" aria-live="polite">
                <h3 className="summary-title">Your semester kit</h3>

                {selected.length === 0 ? (
                  <p className="summary-empty">No kits yet. Choose at least one to see your total.</p>
                ) : (
                  <>
                    <ul className="summary-lines">
                      {ORDERED_KITS.filter((k) => selected.includes(k.slug)).map((k) => (
                        <li className="summary-line" key={k.slug}>
                          <span>{KIT_DESIGN[k.slug].short}</span>
                          <span>{eur(k.priceEur)}</span>
                        </li>
                      ))}
                      {cart.isCompleteBundle && (
                        <li className="summary-line is-saving">
                          <span>Complete Bundle saving</span>
                          <span>−{eur(cart.bundleDiscount)}</span>
                        </li>
                      )}
                      <li><hr className="summary-divider" /></li>
                      <li className="summary-line">
                        <span>Delivery &amp; collection</span>
                        <span>{cart.deliveryFee === 0 ? "Free" : eur(cart.deliveryFee)}</span>
                      </li>
                      <li className="summary-line">
                        <span>Refundable deposit</span>
                        <span>{eur(cart.depositTotal)}</span>
                      </li>
                    </ul>

                    <div className="summary-total">
                      <span className="summary-total-label">Total today</span>
                      <span className="summary-total-amount">{eur(cart.totalDueToday)}</span>
                    </div>
                    <p className="summary-fine">
                      {eur(merchandise + cart.deliveryFee)} rental + {eur(cart.depositTotal)} deposit, refunded within 48h of return.
                      {method === "doorstep" && cart.deliveryFee > 0 &&
                        ` Add ${eur(50 - merchandise)} more for free delivery.`}
                      {" "}Or pay in two instalments at checkout.
                    </p>
                  </>
                )}

                <button
                  type="button"
                  className="btn btn-dark summary-cta"
                  disabled={!canContinue}
                  onClick={goToCheckout}
                >
                  Continue to checkout
                  <ArrowIcon />
                </button>
                {selected.length > 0 && !deliveryReady && (
                  <p className="summary-fine">
                    {zone ? "Pick a delivery day to continue." : "Enter a Brussels postcode or choose campus pickup."}
                  </p>
                )}
              </aside>
            </div>
          </div>
        </section>

        {/* Circular quality */}
        <section className="circular-section">
          <div className="container">
            <div className="circular-panel">
              <div>
                <h2 className="section-heading">Circular Quality &amp; Campus Trust</h2>
                <p className="circular-copy">
                  Every rental follows industrial textile laundering, heat sanitization for hard goods, and
                  QR-tracked reusable bags. Pack &amp; Collect partners with Brussels universities and student
                  welcome networks.
                </p>
                <div className="circular-actions">
                  <a href="#pricing" className="btn btn-dark">
                    See Pricing
                    <ArrowIcon />
                  </a>
                  <a href="#faqs" className="btn btn-outline-muted">Read the FAQs</a>
                </div>
              </div>

              <div className="circular-list">
                {[
                  {
                    file: "13.webp",
                    title: "Doorstep Logistics",
                    copy: "Cargo-bike delivery in 2-hour windows and end-of-semester collection across Brussels.",
                  },
                  {
                    file: "14.webp",
                    title: "Hygiene Certified",
                    copy: "Washed at 60°C+ with eco-certified detergents before every semester.",
                  },
                  {
                    file: "15.webp",
                    title: "Secure Deposits",
                    copy: "Refunded within 48 hours of your QR-tagged bag being scanned on return.",
                  },
                ].map((row) => (
                  <div className="circular-row" key={row.title}>
                    <img className="circular-illus" src={img(row.file)} alt="" width={104} height={88} />
                    <div>
                      <h3 className="circular-row-title">{row.title}</h3>
                      <p className="circular-row-copy">{row.copy}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="faq-section" id="faqs">
          <div className="container">
            <div className="faq-card">
              <div>
                <LogoMark size={68} />
                <h2 className="faq-heading">Frequently Asked Questions</h2>
                <div className="faq-actions">
                  <a href="#builder" className="btn btn-dark">
                    Build Your Kit
                    <ArrowIcon />
                  </a>
                  <a href="#pricing" className="btn btn-outline-muted">See Pricing</a>
                </div>
              </div>

              <div className="faq-list" role="region" aria-label="Frequently Asked Questions">
                {FAQS.map((faq, i) => {
                  const isOpen = openFaq === i;
                  return (
                    <div className={`faq-item${isOpen ? " is-open" : ""}`} key={faq.q}>
                      <button
                        className="faq-trigger"
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`faq-answer-${i}`}
                        onClick={() => setOpenFaq(isOpen ? null : i)}
                      >
                        <span>{faq.q}</span>
                        <span className="faq-plus" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" width="18" height="18">
                            <line x1="12" y1="5" x2="12" y2="19" />
                            <line x1="5" y1="12" x2="19" y2="12" />
                          </svg>
                        </span>
                      </button>
                      <div className="faq-answer-wrap" id={`faq-answer-${i}`}>
                        <div className="faq-answer-inner">
                          <p className="faq-answer">{faq.a}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Closing band & footer */}
        <section className="closing-band" id="closing">
          <div className="container">
            <div className="closing-grid">
              <div>
                <h2 className="closing-headline">
                  Start Your Circular
                  <br />
                  Brussels Move-In
                </h2>
                <p className="closing-copy">
                  Build your semester kit in minutes and focus on settling into campus life instead of hauling
                  heavy boxes.
                </p>
                <div className="closing-actions">
                  <a href="#builder" className="btn btn-white">
                    Build Your Kit
                    <ArrowIcon />
                  </a>
                  <a href="#pricing" className="btn btn-outline-white">See Pricing</a>
                </div>
              </div>

              <div className="closing-photo-frame" ref={parallaxFrame}>
                <img
                  ref={parallaxImg}
                  src={img("12.jpg")}
                  alt="A smiling student in a cream knit sweater lifting a mint delivery box among stacked coral, lavender and yellow boxes beside a potted plant"
                  width={540}
                  height={470}
                  loading="lazy"
                />
              </div>
            </div>

            <footer className="footer-wrap">
              <div className="footer-card">
                <div>
                  <a href="#" className="footer-brand">
                    <LogoMark />
                    <span>Pack &amp; Collect</span>
                  </a>
                  <p className="footer-tagline">Circular student essentials for Brussels.</p>
                  <p className="footer-copy">© {new Date().getFullYear()} Pack &amp; Collect. All rights reserved.</p>
                </div>

                <ul className="footer-links">
                  <li><a href="#pricing">Kits &amp; Pricing</a></li>
                  <li><a href="#how-it-works">How it Works</a></li>
                  <li><a href="#builder">Build Your Kit</a></li>
                  <li><a href="#faqs">FAQs</a></li>
                </ul>
              </div>
            </footer>
          </div>
        </section>
      </main>
    </div>
  );
}