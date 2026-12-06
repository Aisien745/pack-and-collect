"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AddonSlug,
  OPTIONAL_ADDONS,
  PACKAGES,
  PackageSlug,
  calculateCart,
} from "../lib/packages";
import {
  CAMPUS_HUBS,
  TIME_WINDOWS,
  findZoneByPostcode,
} from "../lib/zones";
import {
  BenefitCircularIllustration,
  BenefitDeliveryIllustration,
  PackCollectLogo,
  StepLivingIllustration,
  StepOnlineIllustration,
  StepReturnIllustration,
  StepVanIllustration,
} from "./BrandIllustrations";
import "./storefront.css";

const KIT_DISPLAY_ORDER: PackageSlug[] = [
  "bedroom",
  "kitchen",
  "bathroom",
  "cleaning",
];

const KIT_META: Record<
  PackageSlug,
  {
    badge: string;
    btnClass: string;
    cta: string;
    photoUrl: string;
  }
> = {
  bedroom: {
    badge: "01",
    btnClass: "kit-btn-bedroom",
    cta: "Rent Bedroom Kit",
    photoUrl:
      "https://tryjuice.ai/api/photos/1447dc7f-ed3f-40b2-b6ca-bc2df9cabd48/8.jpg",
  },
  kitchen: {
    badge: "02",
    btnClass: "kit-btn-kitchen",
    cta: "Rent Kitchen Kit",
    photoUrl:
      "https://tryjuice.ai/api/photos/1447dc7f-ed3f-40b2-b6ca-bc2df9cabd48/9.jpg",
  },
  bathroom: {
    badge: "03",
    btnClass: "kit-btn-bathroom",
    cta: "Rent Bathroom Kit",
    photoUrl:
      "https://tryjuice.ai/api/photos/1447dc7f-ed3f-40b2-b6ca-bc2df9cabd48/10.jpg",
  },
  cleaning: {
    badge: "04",
    btnClass: "kit-btn-cleaning",
    cta: "Rent Cleaning Kit",
    photoUrl:
      "https://tryjuice.ai/api/photos/1447dc7f-ed3f-40b2-b6ca-bc2df9cabd48/11.jpg",
  },
};

const FAQ_ITEMS = [
  {
    question: "What is included in a rental kit?",
    answer:
      "Each kit covers a complete room setup: Bedroom includes duvet, pillow, 2 fitted sheets, duvet cover, pillowcases, waterproof mattress protector, LED table lamp, laundry basket, and hangers. Kitchen includes 40+ cookware, tableware, cutlery, knives, and storage items. Bathroom includes 4 towels, bath mat, dispenser set, toilet brush, and bin. Cleaning includes mop, broom, dustpan, bucket, bin, microfiber cloths, plus brand-new sealed cleaning liquids and bin bags you keep.",
  },
  {
    question: "How does delivery and pickup work?",
    answer:
      "We deliver directly to your Brussels kot, flat, or student residence on your zone's scheduled delivery day (or free anytime at our VUB Etterbeek, ULB Solbosch, and EPHEC Woluwe Campus Hubs). Before you leave Brussels at the end of your semester, book a 2-hour pickup window and we collect your packed crate from your door.",
  },
  {
    question: "What happens if an item is damaged?",
    answer:
      "Normal semester wear and tear is completely covered. If a specific item is lost or broken beyond reuse, we only deduct the transparent replacement cost of that single item from your refundable security deposit rather than holding the full deposit.",
  },
  {
    question: "Can I extend my rental beyond one semester?",
    answer:
      "Yes. If you are staying in Brussels for the full academic year or extending your internship, notify us at least 14 days before your scheduled pickup date to roll your kit over to the next semester at a discounted continuation rate.",
  },
  {
    question: "Which payment methods do you accept?",
    answer:
      "We accept Bancontact, Visa, Mastercard, Apple Pay, Google Pay, and SEPA instant bank transfers at checkout. Orders of €50 or more—and all Campus Hub pickups—qualify for €0 delivery and end-of-semester collection.",
  },
  {
    question: "How are items cleaned between rentals?",
    answer:
      "All duvets, pillows, sheets, and towels are industrially laundered at 60°C+ with hypoallergenic, EU Ecolabel-certified detergents. Hard kitchen, bathroom, and cleaning equipment undergoes high-temperature sanitization and a multi-point QR quality inspection before sealing.",
  },
];

function ArrowRightIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

export default function Storefront() {
  const router = useRouter();

  const [selected, setSelected] = useState<PackageSlug[]>([]);
  const [selectedAddons, setSelectedAddons] = useState<AddonSlug[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [supportSent, setSupportSent] = useState(false);
  const [expandedSlug, setExpandedSlug] = useState<PackageSlug | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const [deliveryMethod, setDeliveryMethod] = useState<
    "doorstep" | "campus_hub"
  >("doorstep");
  const [postcode, setPostcode] = useState("1040");
  const [selectedHub, setSelectedHub] = useState(
    CAMPUS_HUBS?.[0]?.id ?? "vub_etterbeek"
  );
  const [selectedDay, setSelectedDay] = useState("Monday");
  const [selectedWindow, setSelectedWindow] = useState(
    TIME_WINDOWS?.[0]?.id ?? "09:00-12:00"
  );

  const orderedPackages = KIT_DISPLAY_ORDER.map((slug) =>
    PACKAGES.find((p) => p.slug === slug)
  ).filter((p): p is NonNullable<typeof p> => Boolean(p));

  const togglePackage = (slug: PackageSlug) => {
    setSelected((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const toggleAddon = (slug: AddonSlug) => {
    setSelectedAddons((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const selectCompleteBundle = () => {
    setSelected(["bedroom", "kitchen", "bathroom", "cleaning"]);
    setCartOpen(true);
  };

  const cart = calculateCart(selected, deliveryMethod, selectedAddons);
  const matchedZone = findZoneByPostcode(postcode);

  const handleCheckout = () => {
    if (selected.length === 0) return;
    const params = new URLSearchParams({
      items: selected.join(","),
      addons: selectedAddons.join(","),
      method: deliveryMethod,
      postcode: deliveryMethod === "doorstep" ? postcode : "",
      hub: deliveryMethod === "campus_hub" ? selectedHub : "",
      day: selectedDay,
      window: selectedWindow,
    });
    router.push(`/checkout?${params.toString()}`);
  };

  return (
    <div className="pc-page">
      {/* Navigation */}
      <header className="site-header">
        <nav className="nav-inner" aria-label="Primary">
        <a href="#" className="brand brand-logo-pill" aria-label="Pack & Collect home">
            <img
              src="/logo.png"
              alt="Pack & Collect"
              className="brand-logo-img"
            />
          </a>

          <ul className="nav-links">
            <li>
              <a href="#pricing">
                Kits
                <svg
                  className="chevron"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </a>
            </li>
            <li>
              <a href="#how-it-works">How it Works</a>
            </li>
            <li>
              <a href="#bundle">Complete Bundle</a>
            </li>
            <li>
              <a href="#faqs">FAQs</a>
            </li>
          </ul>

          <div className="nav-actions">
            <button
              type="button"
              className="bag-btn"
              onClick={() => setCartOpen(true)}
              aria-label="Open selected starter kit"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              {selected.length > 0 && (
                <span className="bag-count">{selected.length}</span>
              )}
            </button>

            <button
              type="button"
              className="btn btn-dark"
              onClick={() => {
                if (selected.length === 0) {
                  document
                    .getElementById("pricing")
                    ?.scrollIntoView({ behavior: "smooth" });
                } else {
                  setCartOpen(true);
                }
              }}
            >
              {selected.length > 0
                ? `Review Kit (${selected.length})`
                : "Build Your Kit"}
              <ArrowRightIcon />
            </button>
          </div>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className="hero">
          <div className="container">
            <div className="hero-grid">
              <div className="hero-copy">
                <h1 className="hero-headline">
                  <span className="hero-line-mask">
                    <span className="hero-line">Move Into Brussels</span>
                  </span>
                  <span className="hero-line-mask">
                    <span className="hero-line">Ready—Rent Your</span>
                  </span>
                  <span className="hero-line-mask">
                    <span className="hero-line">Student Essentials,</span>
                  </span>
                  <span className="hero-line-mask">
                    <span className="hero-line">Return When You</span>
                  </span>
                  <span className="hero-line-mask">
                    <span className="hero-line">Leave.</span>
                  </span>
                </h1>
                <p className="hero-sub">
                  Skip expensive shopping trips and end-of-semester waste. Rent
                  sanitized Kitchen, Bedroom, Bathroom, and Cleaning kits
                  delivered straight to your Brussels flat or student residence.
                </p>
                <div className="hero-actions">
                  <a href="#pricing" className="btn btn-dark">
                    Build Your Starter Kit
                    <ArrowRightIcon />
                  </a>
                  <a href="#how-it-works" className="btn btn-outline">
                    How It Works
                  </a>
                </div>
              </div>

              <div className="hero-visual">
                <div className="hero-photo-frame">
                  <img
                    src="https://tryjuice.ai/api/photos/1447dc7f-ed3f-40b2-b6ca-bc2df9cabd48/0.jpg"
                    alt="Student unpacking cream linens and a soft yellow blanket from a mint-green reusable delivery crate on a sunlit floor in Brussels"
                    width={616}
                    height={576}
                  />
                </div>

                <button
                  type="button"
                  className="floating-kit-card"
                  onClick={() => {
                    if (!selected.includes("bedroom")) togglePackage("bedroom");
                    setCartOpen(true);
                  }}
                  aria-label="Quick-add Bedroom Kit at €79 per semester"
                >
                  <div className="floating-kit-left">
                    <PackCollectLogo width={38} height={38} />
                    <div>
                      <div className="floating-kit-name">Bedroom Kit</div>
                      <div className="floating-kit-meta">
                        4–6 month semesters
                      </div>
                    </div>
                  </div>
                  <div className="floating-kit-price">
                    <div className="floating-kit-amount">€79</div>
                    <div className="floating-kit-unit">per semester</div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Section 1: Why Pack & Collect */}
        <section className="why-section">
          <div className="container">
            <div className="why-header">
              <h2 className="section-heading">Why choose Pack &amp; Collect?</h2>
              <p className="why-statement">
                Everything you need from day one for €189/semester with the
                Complete Bundle, with zero IKEA trips or heavy carrying.
              </p>
            </div>

            <div className="benefits-grid">
              <article className="benefit-card">
                <img
                  className="benefit-illus"
                  src="https://tryjuice.ai/api/photos/1447dc7f-ed3f-40b2-b6ca-bc2df9cabd48/1.webp"
                  alt="Editorial illustration of a checkout card with a green tick badge"
                  width={126}
                  height={108}
                />
                <h3 className="benefit-title">Save Money &amp; Time</h3>
                <p className="benefit-copy">
                  Skip expensive shopping trips and moving-day chaos with
                  ready-to-use essentials.
                </p>
              </article>

              <article className="benefit-card">
                <BenefitDeliveryIllustration />
                <h3 className="benefit-title">Doorstep Delivery &amp; Pickup</h3>
                <p className="benefit-copy">
                  Delivered to your accommodation on arrival—or free at ULB,
                  VUB, and EPHEC hubs—and collected at checkout.
                </p>
              </article>

              <article className="benefit-card">
                <BenefitCircularIllustration />
                <h3 className="benefit-title">100% Circular &amp; Zero Waste</h3>
                <p className="benefit-copy">
                  Professionally sanitized and reused across semesters,
                  supporting UN SDG 11 &amp; SDG 12.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Section 2: How It Works */}
        <section className="how-section" id="how-it-works">
          <div className="container">
            <div className="how-header">
              <h2 className="section-heading">How it works?</h2>
              <a href="#pricing" className="btn btn-dark">
                Build Your Kit
                <ArrowRightIcon />
              </a>
            </div>
          </div>

          <div className="steps-bleed">
            <div className="steps-track">
              <article className="step-item">
                <span className="step-disc step-disc-01">01</span>
                <h3 className="step-title">Choose Your Kits Online</h3>
                <p className="step-copy">
                  Select individual semester packages (4–6 months) or the
                  Complete Bundle before arriving.
                </p>
                <StepOnlineIllustration />
              </article>

              <article className="step-item">
                <span className="step-disc step-disc-02">02</span>
                <h3 className="step-title">Delivered to Your Door</h3>
                <p className="step-copy">
                  Pick your delivery slot in Brussels by postcode or choose a
                  free Campus Hub pickup.
                </p>
                <StepVanIllustration />
              </article>

              <article className="step-item">
                <span className="step-disc step-disc-03">03</span>
                <h3 className="step-title">Live Stress-Free</h3>
                <p className="step-copy">
                  Use clean, ready-to-go cookware, bedding, and essentials all
                  semester.
                </p>
                <StepLivingIllustration />
              </article>

              <article className="step-item">
                <span className="step-disc step-disc-04">04</span>
                <h3 className="step-title">Easy Return &amp; Deposit Refund</h3>
                <p className="step-copy">
                  Book pickup before departure and get your refundable deposit
                  back after inspection.
                </p>
                <StepReturnIllustration />
              </article>
            </div>
          </div>
        </section>

        {/* Section 3: Semester Rental Packages */}
        <section className="pricing-section" id="pricing">
          <div className="container">
            <div className="pricing-header">
              <h2 className="section-heading">Semester Rental Packages</h2>
              <p className="pricing-sub">
                All kits include professional hygiene, free delivery over €50,
                and end-of-semester collection.
              </p>
            </div>

            <div className="kits-grid">
              {orderedPackages.map((pkg) => {
                const meta = KIT_META[pkg.slug];
                const isSelected = selected.includes(pkg.slug);
                const isExpanded = expandedSlug === pkg.slug;
                const itemCount =
                  pkg.items.length + (pkg.consumableItems?.length ?? 0);

                return (
                  <article
                    key={pkg.slug}
                    className={`kit-card ${isSelected ? "is-selected" : ""}`}
                  >
                    <div className="kit-photo-wrap">
                      <img
                        src={meta.photoUrl}
                        alt={pkg.name}
                        width={348}
                        height={138}
                        onError={(e) => {
                          e.currentTarget.src = pkg.imageUrl;
                        }}
                      />
                      <span className="kit-badge">{meta.badge}</span>
                      {isSelected && (
                        <span className="kit-selected-pill">✓ In Kit</span>
                      )}
                    </div>

                    <h3 className="kit-name">
                      {pkg.name.replace(" Package", " Kit")}
                    </h3>
                    <div className="kit-pricing-meta">
                      <div className="kit-price-row">
                        <span className="kit-price">€{pkg.rentalPriceEur}</span>
                        <span className="kit-unit">per semester</span>
                      </div>

                      {pkg.consumablePriceEur > 0 && (
                        <div className="kit-consumables">
                          + €{pkg.consumablePriceEur} new consumables
                        </div>
                      )}

                      <p className="kit-deposit">
                        + <strong>€{pkg.depositEur}</strong> refundable deposit
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => togglePackage(pkg.slug)}
                      className={`kit-btn ${meta.btnClass} ${
                        isSelected ? "is-active" : ""
                      }`}
                    >
                      <span className="kit-btn-fill" aria-hidden="true" />
                      <span className="kit-btn-label">
                        {isSelected ? "Added to Kit ✓" : meta.cta}
                      </span>
                      <ArrowRightIcon />
                    </button>

                    <div className="kit-inside-head">
                      <span className="kit-inside-label">
                        What&apos;s Inside
                      </span>
                      <button
                        type="button"
                        className="kit-toggle-items"
                        onClick={() =>
                          setExpandedSlug(isExpanded ? null : pkg.slug)
                        }
                      >
                        {isExpanded ? "Hide list" : `All ${itemCount} items`}
                      </button>
                    </div>

                    {!isExpanded ? (
                      <ul className="kit-list">
                        <li>{pkg.tagline}</li>
                      </ul>
                    ) : (
                      <>
                        <ul className="kit-list">
                          {pkg.items.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                        {pkg.consumableItems && (
                          <div className="kit-consumable-box">
                            <div className="kit-consumable-title">
                              New &amp; sealed (yours to keep):
                            </div>
                            <ul className="kit-list" style={{ marginTop: 4 }}>
                              {pkg.consumableItems.map((item) => (
                                <li key={item}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </>
)}
</article>
);
})}
</div>

{selected.length > 0 && (
<div className="selection-bar" role="region" aria-label="Selected starter kit summary">
<div className="selection-bar-info">
<div className="selection-bar-top">
  <span className="selection-bar-badge">
    {selected.length} of 4 kits selected
  </span>
  <span className="selection-bar-perk">
    {cart.isCompleteBundle
      ? "Complete Bundle savings unlocked (-€26)"
      : cart.deliveryFee === 0
      ? "Free Brussels delivery unlocked"
      : `Add ${4 - selected.length} more for €189 Complete Bundle`}
  </span>
</div>
<div className="selection-bar-names">
  {orderedPackages
    .filter((p) => selected.includes(p.slug))
    .map((p) => p.name.replace(" Package", " Kit"))
    .join(" + ")}
</div>
</div>

<div className="selection-bar-right">
<div className="selection-bar-total">
  <span className="selection-bar-amount">
    €{cart.totalDueToday.toFixed(2)}
  </span>
  <span className="selection-bar-sub">
    incl. €{cart.depositTotal.toFixed(2)} refundable deposit
  </span>
</div>

<div className="selection-bar-actions">
  <button
    type="button"
    className="btn btn-outline"
    onClick={() => setCartOpen(true)}
  >
    Delivery &amp; Add-Ons
  </button>
  <button
    type="button"
    className="btn btn-dark"
    onClick={handleCheckout}
  >
    Checkout
    <ArrowRightIcon />
  </button>
</div>
</div>
</div>
)}
</div>
</section>

        {/* Complete Bundle Banner */}
        <section className="bundle-section" id="bundle">
          <div className="container">
            <div className="bundle-card">
              <div className="bundle-gradient" aria-hidden="true" />
              <div className="bundle-content">
                <div>
                  <span className="bundle-pill">
                    Save €26 on rental + €35 lower deposit
                  </span>
                  <h2 className="bundle-title">Complete 4-Kit Student Bundle</h2>
                  <p className="bundle-copy">
                    One consolidated delivery drop + one end-of-semester return.
                    Includes Bedroom, Kitchen, Bathroom, and Cleaning essentials
                    (including new cleaning liquids &amp; bags) for the full
                    academic stay.
                  </p>
                  <div className="bundle-actions">
                    <button
                      type="button"
                      onClick={selectCompleteBundle}
                      className="btn btn-dark"
                    >
                      Select Complete Bundle
                      <ArrowRightIcon />
                    </button>
                  </div>
                </div>

                <div className="bundle-price-box">
                  <div className="bundle-price-eyebrow">
                    All 4 Kits Included
                  </div>
                  <div className="bundle-price-line">
                    <span className="bundle-price-big">€189</span>
                    <span className="bundle-price-strike">€215</span>
                    <span className="kit-unit">/ semester</span>
                  </div>
                  <p className="bundle-price-note">
                    + <strong>€60</strong> capped refundable deposit (vs. €95)
                  </p>
                  <div className="bundle-price-perks">
                    ✓ Free doorstep delivery &amp; pickup included
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Circular Quality & Campus Trust */}
        <section className="circular-section">
          <div className="container">
            <div className="circular-panel">
              <div>
                <h2 className="section-heading">
                  Circular Quality &amp; Campus Trust
                </h2>
                <p className="circular-copy">
                  Every rental follows industrial textile laundering, heat
                  sanitization for hard goods, and QR-tracked reusable boxes.
                  Pack &amp; Collect serves students across ULB, VUB, EPHEC,
                  Saint-Louis, and Brik residences.
                </p>
                <div className="circular-actions">
                  <a href="#pricing" className="btn btn-dark">
                    See Pricing
                    <ArrowRightIcon />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSupportSent(false);
                      setSupportOpen(true);
                    }}
                    className="btn btn-outline-muted"
                  >
                    Contact Support
                  </button>
                </div>
              </div>

              <div className="circular-list">
                <div className="circular-row">
                  <img
                    className="circular-illus"
                    src="https://tryjuice.ai/api/photos/1447dc7f-ed3f-40b2-b6ca-bc2df9cabd48/13.webp"
                    alt="Delivery box with green recycling emblem"
                    width={104}
                    height={88}
                  />
                  <div>
                    <h3 className="circular-row-title">Doorstep Logistics</h3>
                    <p className="circular-row-copy">
                      Scheduled arrivals and end-of-lease collection across
                      Brussels residences or free Campus Hubs.
                    </p>
                  </div>
                </div>

                <div className="circular-row">
                  <img
                    className="circular-illus"
                    src="https://tryjuice.ai/api/photos/1447dc7f-ed3f-40b2-b6ca-bc2df9cabd48/14.webp"
                    alt="Washing drum with suds and hygiene tick badge"
                    width={104}
                    height={88}
                  />
                  <div>
                    <h3 className="circular-row-title">Hygiene Certified</h3>
                    <p className="circular-row-copy">
                      Washed at 60°C+ with eco-certified detergents before every
                      semester.
                    </p>
                  </div>
                </div>

                <div className="circular-row">
                  <img
                    className="circular-illus"
                    src="https://tryjuice.ai/api/photos/1447dc7f-ed3f-40b2-b6ca-bc2df9cabd48/15.webp"
                    alt="Smartphone showing a green QR pass"
                    width={104}
                    height={88}
                  />
                  <div>
                    <h3 className="circular-row-title">Secure Deposits</h3>
                    <p className="circular-row-copy">
                      Transparent refundable protection returned within 48 hours
                      of QR crate inspection.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 5: FAQ */}
        <section className="faq-section" id="faqs">
          <div className="container">
          <div className="faq-card">
              <div>
                <div className="faq-logo-pill">
                  <img
                    src="/logo.png"
                    alt="Pack & Collect"
                    className="faq-logo-img"
                  />
                </div>
                <h2 className="faq-heading">Frequently Asked Questions</h2>
                <div className="faq-actions">
                  <a href="#pricing" className="btn btn-dark">
                    See Pricing
                    <ArrowRightIcon />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSupportSent(false);
                      setSupportOpen(true);
                    }}
                    className="btn btn-outline-muted"
                  >
                    Contact Support
                  </button>
                </div>
              </div>

              <div
                className="faq-list"
                role="region"
                aria-label="Frequently Asked Questions"
              >
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div
                      key={item.question}
                      className={`faq-item ${isOpen ? "is-open" : ""}`}
                    >
                      <button
                        className="faq-trigger"
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      >
                        <span>{item.question}</span>
                        <span className="faq-plus" aria-hidden="true">
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.75"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            width={18}
                            height={18}
                          >
                            <line x1="12" y1="5" x2="12" y2="19" />
                            <line x1="5" y1="12" x2="19" y2="12" />
                          </svg>
                        </span>
                      </button>
                      {isOpen && <p className="faq-answer">{item.answer}</p>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Closing Band & Footer */}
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
                  Build your semester kit in minutes and focus on settling into
                  campus life instead of hauling heavy boxes.
                </p>
                <div className="closing-actions">
                  <button
                    type="button"
                    onClick={() => setCartOpen(true)}
                    className="btn btn-white"
                  >
                    Build Your Kit
                    <ArrowRightIcon />
                  </button>
                  <a href="#pricing" className="btn btn-outline-white">
                    See Pricing
                  </a>
                </div>
              </div>

              <div className="closing-photo-frame">
                <img
                  src="https://tryjuice.ai/api/photos/1447dc7f-ed3f-40b2-b6ca-bc2df9cabd48/12.jpg"
                  alt="Smiling student lifting a mint delivery box among stacked starter boxes"
                  width={540}
                  height={470}
                />
              </div>
            </div>

            <footer className="footer-wrap">
              <div className="footer-card">
                <div>
                <a href="#" className="footer-brand">
                    <img
                      src="/logo.png"
                      alt="Pack & Collect"
                      className="footer-logo-img"
                    />
                  </a>
                  <p className="footer-tagline">
                    Circular student essentials for Brussels.
                  </p>
                  <p className="footer-copy">
                    © 2026 Pack &amp; Collect Brussels. All rights reserved.
                  </p>
                </div>

                <ul className="footer-links">
                  <li>
                    <a href="#pricing">Kits</a>
                  </li>
                  <li>
                    <a href="#how-it-works">How it Works</a>
                  </li>
                  <li>
                    <a href="#bundle">Complete Bundle</a>
                  </li>
                  <li>
                    <a href="#faqs">FAQs</a>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        setSupportSent(false);
                        setSupportOpen(true);
                      }}
                    >
                      Contact
                    </button>
                  </li>
                </ul>
              </div>
            </footer>
          </div>
        </section>
      </main>

      {/* Slide-Over Kit Builder & Brussels Delivery Drawer */}
      {cartOpen && (
        <div
          className="drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCartOpen(false);
          }}
        >
          <div className="drawer-panel">
            <div className="drawer-head">
              <div>
                <h3 className="drawer-title">
                  Your Starter Kit ({selected.length})
                </h3>
                <p className="drawer-sub">
                  {cart.isCompleteBundle
                    ? "Complete 4-Kit Bundle discount unlocked"
                    : "Select all 4 kits to unlock €189 bundle pricing"}
                </p>
              </div>
              <button
                type="button"
                className="icon-close-btn"
                onClick={() => setCartOpen(false)}
                aria-label="Close kit drawer"
              >
                ✕
              </button>
            </div>

            <div className="drawer-body">
              {selected.length === 0 ? (
                <div className="drawer-empty">
                  <p style={{ margin: 0, fontWeight: 600, fontSize: 14 }}>
                    Your starter crate is empty.
                  </p>
                  <p
                    style={{
                      margin: "6px 0 16px",
                      fontSize: 12.5,
                      color: "#6b6c66",
                    }}
                  >
                    Add individual room kits or select the Complete 4-Kit
                    Bundle to save €26.
                  </p>
                  <button
                    type="button"
                    className="btn btn-dark"
                    onClick={selectCompleteBundle}
                  >
                    Add Complete 4-Kit Bundle (€189)
                  </button>
                </div>
              ) : (
                <>
                  {orderedPackages
                    .filter((p) => selected.includes(p.slug))
                    .map((pkg) => (
                      <div key={pkg.slug} className="drawer-item-row">
                        <div>
                          <div style={{ fontWeight: 600 }}>
                            {pkg.name.replace(" Package", " Kit")}
                          </div>
                          <div style={{ color: "#6b6c66", marginTop: 2 }}>
                            €{pkg.priceEur.toFixed(2)} + €
                            {pkg.depositEur.toFixed(2)} refundable deposit
                          </div>
                        </div>
                        <button
                          type="button"
                          className="drawer-remove-btn"
                          onClick={() => togglePackage(pkg.slug)}
                        >
                          Remove
                        </button>
                      </div>
                    ))}

                  {!cart.isCompleteBundle && (
                    <button
                      type="button"
                      className="drawer-upgrade-btn"
                      onClick={selectCompleteBundle}
                    >
                      + Upgrade to Complete 4-Kit Bundle (€189 + €60 deposit)
                    </button>
                  )}

                  <div
                    style={{ display: "flex", flexDirection: "column", gap: 8 }}
                  >
                    <div style={{ fontSize: 12, fontWeight: 600 }}>
                      Optional Semester Add-ons
                    </div>
                    {OPTIONAL_ADDONS.map((addon) => {
                      const active = selectedAddons.includes(addon.slug);
                      return (
                        <button
                          key={addon.slug}
                          type="button"
                          onClick={() => toggleAddon(addon.slug)}
                          className={`addon-btn ${active ? "is-active" : ""}`}
                        >
                          <div>
                            <div style={{ fontWeight: 600 }}>{addon.name}</div>
                            <div style={{ fontSize: 11, color: "#6b6c66" }}>
                              {addon.description}
                            </div>
                          </div>
                          <span style={{ fontWeight: 700, flexShrink: 0 }}>
                            {active ? "Added ✓" : `+€${addon.priceEur}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="logistics-box">
                    <div className="method-tabs">
                      <button
                        type="button"
                        onClick={() => setDeliveryMethod("doorstep")}
                        className={`method-tab ${
                          deliveryMethod === "doorstep" ? "is-active" : ""
                        }`}
                      >
                        Doorstep Delivery
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeliveryMethod("campus_hub")}
                        className={`method-tab ${
                          deliveryMethod === "campus_hub" ? "is-active" : ""
                        }`}
                      >
                        Campus Hub
                      </button>
                    </div>

                    {deliveryMethod === "doorstep" ? (
                      <div
                        style={{
                          marginTop: 12,
                          display: "flex",
                          flexDirection: "column",
                          gap: 8,
                        }}
                      >
                        <label style={{ fontSize: 12, fontWeight: 600 }}>
                          Brussels Postal Code
                        </label>
                        <input
                          type="text"
                          maxLength={4}
                          value={postcode}
                          onChange={(e) => {
                            setPostcode(e.target.value);
                            const z = findZoneByPostcode(e.target.value);
                            if (z?.deliveryDays?.[0]) {
                              setSelectedDay(z.deliveryDays[0]);
                            }
                          }}
                          placeholder="e.g. 1040, 1050, 1000, 1200"
                          className="field-input"
                        />

                        {matchedZone ? (
                          <>
                            <div
                              style={{
                                background: "#ffffff",
                                borderRadius: 10,
                                padding: "8px 10px",
                                fontSize: 11.5,
                                color: "#1f7a5c",
                              }}
                            >
                              <strong>{matchedZone.name}</strong>
                              <div style={{ color: "#6b6c66" }}>
                                Near {matchedZone.campuses}
                              </div>
                            </div>
                            <div
                              style={{
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr",
                                gap: 8,
                              }}
                            >
                              <select
                                value={selectedDay}
                                onChange={(e) => setSelectedDay(e.target.value)}
                                className="field-input"
                              >
                                {matchedZone.deliveryDays.map((d) => (
                                  <option key={d} value={d}>
                                    {d}
                                  </option>
                                ))}
                              </select>
                              <select
                                value={selectedWindow}
                                onChange={(e) =>
                                  setSelectedWindow(e.target.value)
                                }
                                className="field-input"
                              >
                                {TIME_WINDOWS.map((w) => (
                                  <option key={w.id} value={w.id}>
                                    {w.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </>
                        ) : (
                          <p
                            style={{
                              margin: 0,
                              fontSize: 11.5,
                              color: "#b45309",
                            }}
                          >
                            Enter a supported Brussels postcode (1000, 1030,
                            1040, 1050, 1060, 1070, 1080, 1140, 1150, 1160,
                            1190, 1200).
                          </p>
                        )}
                      </div>
                    ) : (
                      <div
                        style={{
                          marginTop: 12,
                          display: "flex",
                          flexDirection: "column",
                          gap: 8,
                        }}
                      >
                        <label style={{ fontSize: 12, fontWeight: 600 }}>
                          Select Campus Pickup Hub (Always Free)
                        </label>
                        <select
                          value={selectedHub}
                          onChange={(e) => setSelectedHub(e.target.value)}
                          className="field-input"
                        >
                          {CAMPUS_HUBS.map((hub) => (
                            <option key={hub.id} value={hub.id}>
                              {hub.name} ({hub.hours})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {selected.length > 0 && (
              <div className="drawer-foot">
                {cart.isCompleteBundle && (
                  <div className="summary-row is-green">
                    <span>Complete 4-Kit Bundle discount</span>
                    <span>-€{cart.bundleDiscount.toFixed(2)}</span>
                  </div>
                )}
                {cart.depositSavings > 0 && (
                  <div className="summary-row is-green">
                    <span>Bundle deposit cap savings</span>
                    <span>-€{cart.depositSavings.toFixed(2)}</span>
                  </div>
                )}
                <div className="summary-row">
                  <span>Delivery &amp; end-of-stay collection</span>
                  <span style={{ color: "#1f7a5c", fontWeight: 600 }}>
                    {cart.deliveryFee === 0
                      ? "FREE"
                      : `€${cart.deliveryFee.toFixed(2)}`}
                  </span>
                </div>
                <div className="summary-row">
                  <span>Refundable security deposit</span>
                  <span>€{cart.depositTotal.toFixed(2)}</span>
                </div>
                <div className="summary-total">
                  <span>Total due today</span>
                  <span>€{cart.totalDueToday.toFixed(2)}</span>
                </div>

                <button
                  type="button"
                  disabled={deliveryMethod === "doorstep" && !matchedZone}
                  onClick={handleCheckout}
                  className="btn btn-dark"
                  style={{ width: "100%", marginTop: 14, height: 48 }}
                >
                  Proceed to Checkout
                  <ArrowRightIcon />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Support Modal */}
      {supportOpen && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSupportOpen(false);
          }}
        >
          <div className="modal-card">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: 12,
              }}
            >
              <div>
                <h3 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>
                  Brussels Student Support
                </h3>
                <p
                  style={{
                    margin: "6px 0 0",
                    fontSize: 13,
                    color: "#6b6c66",
                  }}
                >
                  Questions about your kot address, arrival date, or custom
                  items?
                </p>
              </div>
              <button
                type="button"
                className="icon-close-btn"
                onClick={() => setSupportOpen(false)}
                aria-label="Close support dialog"
              >
                ✕
              </button>
            </div>

            {supportSent ? (
              <div
                style={{
                  marginTop: 20,
                  padding: 18,
                  borderRadius: 18,
                  background: "#faf9f7",
                  textAlign: "center",
                }}
              >
                <div style={{ fontWeight: 600, color: "#1f7a5c" }}>
                  Message received!
                </div>
                <p
                  style={{
                    margin: "6px 0 0",
                    fontSize: 13,
                    color: "#6b6c66",
                  }}
                >
                  Our Brussels logistics team replies within 2 hours during
                  student move-in weeks.
                </p>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSupportSent(true);
                }}
                style={{
                  marginTop: 18,
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                }}
              >
                <input
                  type="email"
                  required
                  placeholder="Your university or personal email"
                  className="field-input"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Tell us your university (ULB, VUB, EPHEC...) and arrival date in Brussels"
                  className="field-input"
                />
                <button
                  type="submit"
                  className="btn btn-dark"
                  style={{ width: "100%" }}
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}