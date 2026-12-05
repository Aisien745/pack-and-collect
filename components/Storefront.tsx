"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  MapPin,
  Plus,
  ShoppingBag,
  Truck,
  X,
} from "lucide-react";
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
import { PackCollectLogo } from "./BrandIllustrations";

const KIT_DISPLAY_ORDER: PackageSlug[] = [
  "bedroom",
  "kitchen",
  "bathroom",
  "cleaning",
];

const KIT_THEME: Record<
  PackageSlug,
  {
    badgeNumber: string;
    buttonBg: string;
    buttonLabel: string;
    photoUrl: string;
    photoAlt: string;
  }
> = {
  bedroom: {
    badgeNumber: "01",
    buttonBg: "bg-[#ffe28a] hover:bg-[#f7d674]",
    buttonLabel: "Rent Bedroom Kit",
    photoUrl:
      "https://tryjuice.ai/api/photos/1447dc7f-ed3f-40b2-b6ca-bc2df9cabd48/8.jpg",
    photoAlt:
      "Fresh white bedding, a pale yellow cushion, and a bedside table lamp beside a bright window",
  },
  kitchen: {
    badgeNumber: "02",
    buttonBg: "bg-[#ffa896] hover:bg-[#f69884]",
    buttonLabel: "Rent Kitchen Kit",
    photoUrl:
      "https://tryjuice.ai/api/photos/1447dc7f-ed3f-40b2-b6ca-bc2df9cabd48/9.jpg",
    photoAlt:
      "Overhead view of plates, bowls, mugs, and stainless pots on a warm wooden table",
  },
  bathroom: {
    badgeNumber: "03",
    buttonBg: "bg-[#a0e5f5] hover:bg-[#8cd9eb]",
    buttonLabel: "Rent Bathroom Kit",
    photoUrl:
      "https://tryjuice.ai/api/photos/1447dc7f-ed3f-40b2-b6ca-bc2df9cabd48/10.jpg",
    photoAlt:
      "Folded white and sage towels stacked on a bright vanity with a small potted plant",
  },
  cleaning: {
    badgeNumber: "04",
    buttonBg: "bg-[#d2b8f5] hover:bg-[#c4a6ee]",
    buttonLabel: "Rent Cleaning Kit",
    photoUrl:
      "https://tryjuice.ai/api/photos/1447dc7f-ed3f-40b2-b6ca-bc2df9cabd48/11.jpg",
    photoAlt:
      "White cleaning bucket, spray bottles, and microfiber cloths against a pale mint wall",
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

export default function Storefront() {
  const router = useRouter();

  const [selected, setSelected] = useState<PackageSlug[]>([]);
  const [selectedAddons, setSelectedAddons] = useState<AddonSlug[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [supportSent, setSupportSent] = useState(false);
  const [expandedItemsSlug, setExpandedItemsSlug] =
    useState<PackageSlug | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Delivery scheduling state inside drawer
  const [deliveryMethod, setDeliveryMethod] = useState<
    "doorstep" | "campus_hub"
  >("doorstep");
  const [postcode, setPostcode] = useState("1040");
  const [selectedHub, setSelectedHub] = useState(CAMPUS_HUBS[0].id);
  const [selectedDay, setSelectedDay] = useState("Monday");
  const [selectedWindow, setSelectedWindow] = useState(TIME_WINDOWS[0].id);

  const orderedPackages = KIT_DISPLAY_ORDER.map(
    (slug) => PACKAGES.find((p) => p.slug === slug)!
  );

  const togglePackage = (slug: PackageSlug) => {
    setSelected((prev) => {
      const exists = prev.includes(slug);
      return exists ? prev.filter((s) => s !== slug) : [...prev, slug];
    });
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
    <div className="min-h-screen bg-white text-[#141412] antialiased selection:bg-[#1f7a5c] selection:text-white">
      {/* 1. TOP NAVIGATION */}
      <header className="sticky top-0 z-30 border-b border-[#e5e5e1]/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex min-h-[72px] max-w-[1360px] items-center justify-between gap-6 px-5 sm:px-8">
          <a
            href="#"
            className="inline-flex shrink-0 items-center gap-2.5"
            aria-label="Pack & Collect home"
          >
            <PackCollectLogo className="h-7 w-7" />
            <span className="text-[19px] font-bold tracking-[-0.4px] text-[#141412]">
              Pack &amp; Collect
            </span>
          </a>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 text-[13.5px] font-medium text-[#141412] md:flex"
          >
            <a
              href="#pricing"
              className="inline-flex items-center gap-1.5 py-2 transition-colors hover:text-[#1f7a5c]"
            >
              Kits
              <ChevronDown className="h-3.5 w-3.5 text-[#6b6c66]" />
            </a>
            <a
              href="#how-it-works"
              className="py-2 transition-colors hover:text-[#1f7a5c]"
            >
              How it Works
            </a>
            <a
              href="#bundle"
              className="py-2 transition-colors hover:text-[#1f7a5c]"
            >
              Complete Bundle
            </a>
            <a
              href="#faqs"
              className="py-2 transition-colors hover:text-[#1f7a5c]"
            >
              FAQs
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Open selected starter kit"
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#e5e5e1] bg-[#f5f5f3] text-[#141412] transition hover:border-[#1f7a5c]"
            >
              <ShoppingBag className="h-4 w-4" />
              {selected.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#1f7a5c] text-[11px] font-bold text-white">
                  {selected.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                if (selected.length === 0) {
                  document
                    .getElementById("pricing")
                    ?.scrollIntoView({ behavior: "smooth" });
                } else {
                  setCartOpen(true);
                }
              }}
              className="group inline-flex h-11 items-center gap-2.5 rounded-full bg-[#141412] px-5 text-[13.5px] font-semibold text-white transition-all hover:bg-[#175b45] active:scale-[0.98]"
            >
              <span>
                {selected.length > 0
                  ? `Review Kit (${selected.length})`
                  : "Build Your Kit"}
              </span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* 2. HERO SECTION */}
        <section className="pt-10 pb-20 sm:pt-14 sm:pb-24">
          <div className="mx-auto max-w-[1156px] px-5 sm:px-6 xl:px-0">
            <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,520px)_1fr]">
              <div>
                <h1 className="text-[40px] leading-[1.08] font-semibold tracking-[-1.5px] text-[#141412] sm:text-[56px] lg:text-[62px] lg:tracking-[-1.9px]">
                  Move Into Brussels Ready—Rent Your Student Essentials, Return
                  When You Leave.
                </h1>
                <p className="mt-6 max-w-[420px] text-[15px] leading-[23px] text-[#6b6c66]">
                  Skip expensive shopping trips and end-of-semester waste. Rent
                  sanitized Bedroom, Kitchen, Bathroom, and Cleaning kits
                  delivered straight to your Brussels flat or student residence.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <a
                    href="#pricing"
                    className="group inline-flex h-11 items-center gap-2.5 rounded-full bg-[#141412] px-6 text-[13.5px] font-semibold text-white transition-all hover:bg-[#175b45] active:scale-[0.98]"
                  >
                    <span>Build Your Starter Kit</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </a>
                  <a
                    href="#how-it-works"
                    className="inline-flex h-11 items-center justify-center rounded-full border border-[#141412] px-6 text-[13.5px] font-semibold text-[#141412] transition hover:bg-[#f5f5f3] active:scale-[0.98]"
                  >
                    How It Works
                  </a>
                </div>
              </div>

              {/* Hero Photo + Floating Bedroom Kit Card */}
              <div className="relative w-full max-w-[616px] lg:justify-self-end">
                <div className="h-[400px] w-full overflow-hidden rounded-[26px] bg-[#f5f5f3] sm:h-[540px]">
                  <img
                    src="https://tryjuice.ai/api/photos/1447dc7f-ed3f-40b2-b6ca-bc2df9cabd48/0.jpg"
                    alt="Student unpacking cream linens and a soft yellow blanket from a mint-green reusable delivery crate in a sunlit Brussels room"
                    className="h-full w-full object-cover"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!selected.includes("bedroom")) togglePackage("bedroom");
                    setCartOpen(true);
                  }}
                  aria-label="Quick-add Bedroom Kit at €79 per semester"
                  className="absolute bottom-4 left-4 right-4 flex h-24 items-center justify-between gap-3 rounded-[20px] bg-[#f5f5f3]/95 px-4 py-3.5 text-left shadow-[0_18px_40px_rgba(20,20,18,0.10),0_2px_8px_rgba(20,20,18,0.05)] backdrop-blur-sm transition hover:-translate-y-0.5 sm:right-auto sm:bottom-10 sm:-left-8 sm:w-[296px]"
                >
                  <div className="flex items-center gap-3.5">
                    <PackCollectLogo className="h-9 w-9 shrink-0" />
                    <div>
                      <div className="text-[14px] font-semibold text-[#141412]">
                        Bedroom Kit
                      </div>
                      <div className="mt-0.5 text-[11.5px] text-[#969790]">
                        4–6 month semesters
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="text-[18px] font-bold text-[#141412]">
                      €79
                    </div>
                    <div className="text-[10.5px] text-[#969790]">
                      per semester
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 3. SECTION 1 — WHY PACK & COLLECT */}
        <section className="py-20 sm:py-24">
          <div className="mx-auto max-w-[1156px] px-5 sm:px-6 xl:px-0">
            <div className="text-center">
              <h2 className="text-[32px] leading-[1.14] font-semibold tracking-[-1px] text-[#141412] sm:text-[46px] sm:tracking-[-1.2px]">
                Why choose Pack &amp; Collect?
              </h2>
              <p className="mx-auto mt-4 max-w-[820px] text-[24px] leading-[1.3] font-semibold tracking-[-0.6px] text-[#141412] sm:text-[36px] sm:tracking-[-0.8px]">
                Everything you need from day one for €189/semester with the
                Complete Bundle—zero IKEA trips or heavy carrying.
              </p>
            </div>

            <div className="mt-16 grid gap-10 md:grid-cols-3 md:gap-14">
              <article>
                <img
                  src="https://tryjuice.ai/api/photos/1447dc7f-ed3f-40b2-b6ca-bc2df9cabd48/1.webp"
                  alt="Editorial illustration of a checkout badge with green checkmark"
                  className="h-[108px] w-[126px] object-contain"
                />
                <h3 className="mt-5 text-[18px] font-semibold text-[#141412]">
                  Save Money &amp; Time
                </h3>
                <p className="mt-2.5 text-[13.5px] leading-[20px] text-[#6b6c66]">
                  Skip expensive retail runs and moving-day chaos with ready-to-use
                  essentials that cost far less than buying new.
                </p>
              </article>

              <article>
                <img
                  src="https://tryjuice.ai/api/photos/1447dc7f-ed3f-40b2-b6ca-bc2df9cabd48/2.jpg"
                  alt="Editorial illustration of a student carrying stacked starter boxes"
                  className="h-[108px] w-[126px] object-contain"
                />
                <h3 className="mt-5 text-[18px] font-semibold text-[#141412]">
                  Doorstep Delivery &amp; Pickup
                </h3>
                <p className="mt-2.5 text-[13.5px] leading-[20px] text-[#6b6c66]">
                  Delivered straight to your Brussels residence on arrival—or
                  pick up free at ULB, VUB, or EPHEC campus hubs.
                </p>
              </article>

              <article>
                <img
                  src="https://tryjuice.ai/api/photos/1447dc7f-ed3f-40b2-b6ca-bc2df9cabd48/3.jpg"
                  alt="Editorial illustration of circular recycling arrows around a reusable crate"
                  className="h-[108px] w-[126px] object-contain"
                />
                <h3 className="mt-5 text-[18px] font-semibold text-[#141412]">
                  100% Circular &amp; Zero Waste
                </h3>
                <p className="mt-2.5 text-[13.5px] leading-[20px] text-[#6b6c66]">
                  Professionally sanitized and reused across student cohorts,
                  supporting UN SDG 11 &amp; SDG 12 in Brussels.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* 4. SECTION 2 — HOW IT WORKS */}
        <section id="how-it-works" className="py-16 sm:py-24">
          <div className="mx-auto max-w-[1156px] px-5 sm:px-6 xl:px-0">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <h2 className="text-[32px] leading-[1.14] font-semibold tracking-[-1px] text-[#141412] sm:text-[46px] sm:tracking-[-1.2px]">
                How it works?
              </h2>
              <a
                href="#pricing"
                className="group inline-flex h-11 items-center gap-2.5 rounded-full bg-[#141412] px-6 text-[13.5px] font-semibold text-white transition-all hover:bg-[#175b45]"
              >
                <span>Build Your Kit</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>
            </div>

            <div className="mt-12 grid gap-9 sm:grid-cols-2 lg:grid-cols-4">
              <article className="flex flex-col items-start">
                <span className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-full bg-[#f5f5f3] text-[19px] font-bold text-[#141412]">
                  01
                </span>
                <h3 className="mt-3.5 text-[21px] leading-[27px] font-semibold tracking-[-0.3px] text-[#141412]">
                  Choose Your Kits Online
                </h3>
                <p className="mt-3 text-[13.5px] leading-[20.5px] text-[#6b6c66]">
                  Select individual semester packages (4–6 months) or the
                  Complete Bundle before arriving in Brussels.
                </p>
                <img
                  src="https://tryjuice.ai/api/photos/1447dc7f-ed3f-40b2-b6ca-bc2df9cabd48/4.jpg"
                  alt="Hand holding a smartphone showing online kit booking"
                  className="mt-6 h-[150px] w-[230px] object-contain"
                />
              </article>

              <article className="flex flex-col items-start">
                <span className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-full bg-[#ffe28a] text-[19px] font-bold text-[#141412]">
                  02
                </span>
                <h3 className="mt-3.5 text-[21px] leading-[27px] font-semibold tracking-[-0.3px] text-[#141412]">
                  Delivered to Your Door
                </h3>
                <p className="mt-3 text-[13.5px] leading-[20.5px] text-[#6b6c66]">
                  Enter your Brussels postcode for doorstep delivery or pick a
                  free campus hub pickup slot.
                </p>
                <img
                  src="https://tryjuice.ai/api/photos/1447dc7f-ed3f-40b2-b6ca-bc2df9cabd48/5.jpg"
                  alt="Delivery van with green parcel emblem"
                  className="mt-6 h-[150px] w-[230px] object-contain"
                />
              </article>

              <article className="flex flex-col items-start">
                <span className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-full bg-[#bfe6c8] text-[19px] font-bold text-[#2f6b46]">
                  03
                </span>
                <h3 className="mt-3.5 text-[21px] leading-[27px] font-semibold tracking-[-0.3px] text-[#141412]">
                  Live Stress-Free
                </h3>
                <p className="mt-3 text-[13.5px] leading-[20.5px] text-[#6b6c66]">
                  Unpack clean, ready-to-use cookware, bedding, towels, and
                  cleaning supplies from day one.
                </p>
                <img
                  src="https://tryjuice.ai/api/photos/1447dc7f-ed3f-40b2-b6ca-bc2df9cabd48/6.jpg"
                  alt="Smiling student settling into a room with bedding and kitchenware"
                  className="mt-6 h-[150px] w-[230px] object-contain"
                />
              </article>

              <article className="flex flex-col items-start">
                <span className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-full bg-[#1f7a5c] text-[19px] font-bold text-white">
                  04
                </span>
                <h3 className="mt-3.5 text-[21px] leading-[27px] font-semibold tracking-[-0.3px] text-[#141412]">
                  Easy Return &amp; Deposit Refund
                </h3>
                <p className="mt-3 text-[13.5px] leading-[20.5px] text-[#6b6c66]">
                  Schedule pickup before departure and get your refundable
                  deposit back within 48 hours of inspection.
                </p>
                <img
                  src="https://tryjuice.ai/api/photos/1447dc7f-ed3f-40b2-b6ca-bc2df9cabd48/7.jpg"
                  alt="Hands returning a starter crate beside a euro refund badge"
                  className="mt-6 h-[150px] w-[230px] object-contain"
                />
              </article>
            </div>
          </div>
        </section>

        {/* 5. SECTION 3 — SEMESTER RENTAL PACKAGES */}
        <section id="pricing" className="pt-10 pb-24">
          <div className="mx-auto max-w-[1156px] px-5 sm:px-6 xl:px-0">
            <div className="text-center">
              <h2 className="text-[32px] leading-[1.14] font-semibold tracking-[-1px] text-[#141412] sm:text-[46px] sm:tracking-[-1.2px]">
                Semester Rental Packages
              </h2>
              <p className="mt-3.5 text-[15px] leading-[23px] text-[#6b6c66]">
                All kits include certified hygiene, free delivery over €50, and
                end-of-semester collection.
              </p>
            </div>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {orderedPackages.map((pkg) => {
                const theme = KIT_THEME[pkg.slug];
                const isSelected = selected.includes(pkg.slug);
                const isExpanded = expandedItemsSlug === pkg.slug;
                const totalItemCount =
                  pkg.items.length + (pkg.consumableItems?.length ?? 0);

                return (
                  <article
                    key={pkg.slug}
                    className={`flex flex-col rounded-[16px] border bg-white p-5 shadow-[0_6px_24px_rgba(20,20,18,0.04)] transition-all ${
                      isSelected
                        ? "border-[#1f7a5c] ring-2 ring-[#1f7a5c]/20"
                        : "border-[#e5e5e1] hover:border-[#1f7a5c]"
                    }`}
                  >
                    {/* Card Image + Number Badge */}
                    <div className="relative h-[138px] overflow-hidden rounded-[12px] bg-[#f5f5f3]">
                      <img
                        src={theme.photoUrl}
                        alt={theme.photoAlt}
                        className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                      />
                      <span className="absolute top-2.5 left-2.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-[12px] font-bold text-[#141412] shadow-xs">
                        {theme.badgeNumber}
                      </span>
                      {isSelected && (
                        <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-[#1f7a5c] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                          <Check className="h-3 w-3" /> In Kit
                        </span>
                      )}
                    </div>

                    <h3 className="mt-4 text-[18px] font-semibold text-[#141412]">
                      {pkg.name.replace(" Package", " Kit")}
                    </h3>

                    {/* Pricing */}
                    <div className="mt-3 flex flex-wrap items-baseline gap-1.5">
                      <span className="text-[28px] leading-[32px] font-bold tracking-[-0.6px] text-[#141412]">
                        €{pkg.rentalPriceEur}
                      </span>
                      <span className="text-[12px] text-[#969790]">
                        per semester
                      </span>
                    </div>

                    {pkg.consumablePriceEur > 0 && (
                      <div className="mt-0.5 text-[12px] font-semibold text-[#3b3c38]">
                        + €{pkg.consumablePriceEur} new consumables
                      </div>
                    )}

                    <p className="mt-1 text-[12.5px] text-[#969790]">
                      +{" "}
                      <strong className="font-semibold text-[#141412]">
                        €{pkg.depositEur}
                      </strong>{" "}
                      refundable deposit
                    </p>

                    {/* Pastel Action Pill */}
                    <button
                      type="button"
                      onClick={() => togglePackage(pkg.slug)}
                      className={`group mt-4 flex h-11 w-full items-center justify-between rounded-full px-4 text-[13px] font-semibold text-[#141412] transition active:scale-[0.98] ${
                        isSelected
                          ? "bg-[#141412] text-white hover:bg-[#175b45]"
                          : theme.buttonBg
                      }`}
                    >
                      <span>
                        {isSelected ? "Added to Kit" : theme.buttonLabel}
                      </span>
                      {isSelected ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      )}
                    </button>

                    {/* What's Inside */}
                    <div className="mt-5 flex items-center justify-between">
                      <span className="text-[13px] font-semibold text-[#141412]">
                        What&apos;s Inside
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedItemsSlug(isExpanded ? null : pkg.slug)
                        }
                        className="inline-flex items-center gap-0.5 text-[11.5px] font-semibold text-[#1f7a5c] hover:underline"
                      >
                        {isExpanded ? (
                          <>
                            Collapse <ChevronUp className="h-3.5 w-3.5" />
                          </>
                        ) : (
                          <>
                            All {totalItemCount} items{" "}
                            <ChevronDown className="h-3.5 w-3.5" />
                          </>
                        )}
                      </button>
                    </div>

                    {!isExpanded ? (
                      <p className="mt-2.5 text-[12px] leading-[18px] text-[#6b6c66]">
                        {pkg.tagline}
                      </p>
                    ) : (
                      <div className="mt-2.5 space-y-2.5 text-[12px] leading-[18px] text-[#6b6c66]">
                        <ul className="space-y-1.5">
                          {pkg.items.map((item) => (
                            <li
                              key={item}
                              className="relative pl-3.5 before:absolute before:top-[7px] before:left-0 before:h-1.5 before:w-1.5 before:rounded-full before:bg-[#d3d4cd]"
                            >
                              {item}
                            </li>
                          ))}
                        </ul>
                        {pkg.consumableItems && (
                          <div className="rounded-xl bg-[#faf9f7] p-2.5">
                            <div className="text-[11px] font-semibold text-[#1f7a5c]">
                              New &amp; sealed (yours to keep):
                            </div>
                            <ul className="mt-1 space-y-1">
                              {pkg.consumableItems.map((item) => (
                                <li
                                  key={item}
                                  className="relative pl-3.5 before:absolute before:top-[7px] before:left-0 before:h-1.5 before:w-1.5 before:rounded-full before:bg-[#1f7a5c]"
                                >
                                  {item}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. COMPLETE BUNDLE BANNER */}
        <section id="bundle" className="pb-24">
          <div className="mx-auto max-w-[1156px] px-5 sm:px-6 xl:px-0">
            <div
              className="relative overflow-hidden rounded-[28px] px-6 py-10 sm:px-12 sm:py-12"
              style={{
                background:
                  "linear-gradient(120deg, #d9b8f5 0%, #ffe28a 52%, #a0e5f5 100%)",
              }}
            >
              <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
                <div className="max-w-[560px]">
                  <span className="inline-block rounded-full bg-white/80 px-3 py-1 text-[11.5px] font-semibold text-[#141412]">
                    Save €26 on rental + €35 lower deposit
                  </span>
                  <h2 className="mt-3.5 text-[30px] leading-[1.15] font-semibold tracking-[-0.8px] text-[#141412] sm:text-[38px]">
                    Complete 4-Kit Student Bundle
                  </h2>
                  <p className="mt-3.5 text-[14.5px] leading-[22px] text-[#141412]/90">
                    One consolidated delivery drop + one end-of-semester return.
                    Includes Bedroom, Kitchen, Bathroom, and Cleaning kits
                    (including new cleaning supplies) for your full Brussels
                    stay.
                  </p>
                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={selectCompleteBundle}
                      className="group inline-flex h-11 items-center gap-2.5 rounded-full bg-[#141412] px-6 text-[13.5px] font-semibold text-white transition-all hover:bg-[#175b45] active:scale-[0.98]"
                    >
                      <span>Select Complete Bundle</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>
                </div>

                {/* Bundle Price Summary Card */}
                <div className="shrink-0 rounded-[22px] bg-white/90 p-6 shadow-sm backdrop-blur-xs lg:w-[290px]">
                  <div className="text-[12px] font-semibold tracking-wide text-[#6b6c66] uppercase">
                    All 4 Kits Included
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-[36px] font-bold tracking-[-1px] text-[#141412]">
                      €189
                    </span>
                    <span className="text-[14px] text-[#969790] line-through">
                      €215
                    </span>
                    <span className="text-[12px] text-[#6b6c66]">
                      / semester
                    </span>
                  </div>
                  <p className="mt-1.5 text-[12.5px] text-[#3b3c38]">
                    + <strong>€60</strong> capped refundable deposit{" "}
                    <span className="text-[#6b6c66]">(instead of €95)</span>
                  </p>
                  <div className="mt-4 border-t border-[#e5e5e1] pt-3 text-[12px] font-semibold text-[#1f7a5c]">
                    ✓ Free doorstep delivery &amp; pickup included
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. SECTION 4 — CIRCULAR QUALITY & CAMPUS TRUST */}
        <section className="pt-4 pb-24">
          <div className="mx-auto max-w-[1156px] px-5 sm:px-6 xl:px-0">
            <div className="grid items-center gap-10 rounded-[28px] bg-[#faf9f7] px-6 py-10 sm:px-12 sm:py-14 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
              <div>
                <h2 className="text-[32px] leading-[1.14] font-semibold tracking-[-1px] text-[#141412] sm:text-[44px] sm:tracking-[-1.2px]">
                  Circular Quality &amp; Campus Trust
                </h2>
                <p className="mt-4 text-[14.5px] leading-[23px] text-[#6b6c66]">
                  Every rental follows industrial textile laundering, heat
                  sanitization for hard goods, and QR-tracked reusable crates.
                  Pack &amp; Collect serves student communities across ULB, VUB,
                  EPHEC, Saint-Louis, and Brik residences.
                </p>
                <div className="mt-7 flex flex-wrap gap-3.5">
                  <a
                    href="#pricing"
                    className="group inline-flex h-11 items-center gap-2.5 rounded-full bg-[#141412] px-6 text-[13.5px] font-semibold text-white transition hover:bg-[#175b45]"
                  >
                    <span>See Pricing</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSupportSent(false);
                      setSupportOpen(true);
                    }}
                    className="inline-flex h-11 items-center justify-center rounded-full border border-[#3b3c38] px-6 text-[13.5px] font-semibold text-[#3b3c38] transition hover:bg-[#e5e5e1]"
                  >
                    Contact Support
                  </button>
                </div>
              </div>

              <div className="divide-y divide-[#e5e5e1]">
                <div className="flex items-center gap-4 pb-5">
                  <img
                    src="https://tryjuice.ai/api/photos/1447dc7f-ed3f-40b2-b6ca-bc2df9cabd48/13.webp"
                    alt="Delivery crate with green recycling emblem"
                    className="h-[88px] w-[104px] shrink-0 object-contain"
                  />
                  <div>
                    <h3 className="text-[15px] font-semibold text-[#141412]">
                      Doorstep &amp; Campus Logistics
                    </h3>
                    <p className="mt-1 text-[13px] leading-[19.5px] text-[#6b6c66]">
                      Scheduled arrivals across all Brussels communes or free
                      pickup at VUB, ULB, and EPHEC hubs.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 py-5">
                  <img
                    src="https://tryjuice.ai/api/photos/1447dc7f-ed3f-40b2-b6ca-bc2df9cabd48/14.webp"
                    alt="Washing drum with suds and hygiene checkmark"
                    className="h-[88px] w-[104px] shrink-0 object-contain"
                  />
                  <div>
                    <h3 className="text-[15px] font-semibold text-[#141412]">
                      Hygiene Certified
                    </h3>
                    <p className="mt-1 text-[13px] leading-[19.5px] text-[#6b6c66]">
                      Laundered at 60°C+ with eco-certified detergents and
                      sealed before every semester.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 pt-5">
                  <img
                    src="https://tryjuice.ai/api/photos/1447dc7f-ed3f-40b2-b6ca-bc2df9cabd48/15.webp"
                    alt="Smartphone displaying a green QR pass"
                    className="h-[88px] w-[104px] shrink-0 object-contain"
                  />
                  <div>
                    <h3 className="text-[15px] font-semibold text-[#141412]">
                      Secure Deposits
                    </h3>
                    <p className="mt-1 text-[13px] leading-[19.5px] text-[#6b6c66]">
                      Transparent refundable protection returned within 48 hours
                      of QR crate return inspection.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. SECTION 5 — FAQ */}
        <section id="faqs" className="pt-2 pb-28">
          <div className="mx-auto max-w-[1156px] px-5 sm:px-6 xl:px-0">
            <div className="grid items-start gap-10 rounded-[28px] bg-[#f5f5f3] px-6 py-10 sm:px-12 sm:py-14 lg:grid-cols-[minmax(0,360px)_1fr] lg:gap-14">
              <div>
                <PackCollectLogo className="h-[64px] w-[64px]" />
                <h2 className="mt-7 text-[32px] leading-[1.16] font-semibold tracking-[-0.8px] text-[#1f7a5c] sm:text-[36px]">
                  Frequently Asked Questions
                </h2>
                <div className="mt-6 flex flex-wrap gap-3.5">
                  <a
                    href="#pricing"
                    className="group inline-flex h-11 items-center gap-2.5 rounded-full bg-[#141412] px-6 text-[13.5px] font-semibold text-white transition hover:bg-[#175b45]"
                  >
                    <span>See Pricing</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSupportSent(false);
                      setSupportOpen(true);
                    }}
                    className="inline-flex h-11 items-center justify-center rounded-full border border-[#3b3c38] px-6 text-[13.5px] font-semibold text-[#3b3c38] transition hover:bg-[#e5e5e1]"
                  >
                    Contact Support
                  </button>
                </div>
              </div>

              <div className="divide-y divide-[#e5e5e1]">
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={item.question}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        className="flex w-full items-center justify-between gap-4 rounded-[10px] px-3 py-5 text-left text-[14px] leading-[22px] font-medium text-[#3b3c38] transition hover:bg-[#e5e5e1]/70"
                      >
                        <span>{item.question}</span>
                        <Plus
                          className={`h-4 w-4 shrink-0 text-[#6b6c66] transition-transform duration-200 ${
                            isOpen ? "rotate-45" : ""
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <p className="px-3 pb-5 text-[13.5px] leading-[21px] text-[#6b6c66]">
                          {item.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 9. CLOSING BAND & FOOTER */}
        <section id="closing" className="bg-[#175b45] pt-20 pb-9">
          <div className="mx-auto max-w-[1156px] px-5 sm:px-6 xl:px-0">
            <div className="grid items-center gap-12 pb-20 lg:grid-cols-[minmax(0,440px)_1fr] lg:gap-16">
              <div>
                <h2 className="text-[34px] leading-[1.14] font-semibold tracking-[-1px] text-white sm:text-[44px]">
                  Start Your Circular
                  <br />
                  Brussels Move-In
                </h2>
                <p className="mt-4.5 text-[14.5px] leading-[22.5px] text-white/80">
                  Build your semester kit in minutes and focus on settling into
                  campus life instead of hauling heavy boxes across Brussels.
                </p>
                <div className="mt-7 flex flex-wrap gap-3.5">
                  <button
                    type="button"
                    onClick={() => setCartOpen(true)}
                    className="group inline-flex h-11 items-center gap-2.5 rounded-full bg-white px-6 text-[13.5px] font-semibold text-[#175b45] transition hover:bg-[#f5f5f3]"
                  >
                    <span>Build Your Kit</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                  <a
                    href="#pricing"
                    className="inline-flex h-11 items-center justify-center rounded-full border border-white/40 px-6 text-[13.5px] font-semibold text-white transition hover:border-white/75 hover:bg-white/10"
                  >
                    See Pricing
                  </a>
                </div>
              </div>

              <div className="h-[340px] w-full overflow-hidden rounded-[20px] bg-white/10 sm:h-[460px]">
                <img
                  src="https://tryjuice.ai/api/photos/1447dc7f-ed3f-40b2-b6ca-bc2df9cabd48/12.jpg"
                  alt="Smiling student lifting a mint delivery box among stacked starter kits"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <footer className="pt-4">
              <div className="flex flex-col items-start justify-between gap-8 rounded-[26px] border border-[#d3d4cd] bg-white px-6 py-9 sm:px-14 sm:py-12 md:flex-row">
                <div>
                  <a
                    href="#"
                    className="inline-flex items-center gap-2.5 text-[20px] font-semibold text-[#141412]"
                  >
                    <PackCollectLogo className="h-7 w-7" />
                    <span>Pack &amp; Collect</span>
                  </a>
                  <p className="mt-3.5 text-[13.5px] text-[#6b6c66]">
                    Circular student essentials for Brussels.
                  </p>
                  <p className="mt-6 text-[12.5px] text-[#969790]">
                    © {new Date().getFullYear()} Pack &amp; Collect Brussels. All
                    rights reserved.
                  </p>
                </div>

                <ul className="flex flex-wrap items-center gap-7 text-[13.5px] font-medium text-[#141412]">
                  <li>
                    <a
                      href="#pricing"
                      className="transition hover:text-[#175b45]"
                    >
                      Kits
                    </a>
                  </li>
                  <li>
                    <a
                      href="#how-it-works"
                      className="transition hover:text-[#175b45]"
                    >
                      How it Works
                    </a>
                  </li>
                  <li>
                    <a
                      href="#bundle"
                      className="transition hover:text-[#175b45]"
                    >
                      Complete Bundle
                    </a>
                  </li>
                  <li>
                    <a href="#faqs" className="transition hover:text-[#175b45]">
                      FAQs
                    </a>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        setSupportSent(false);
                        setSupportOpen(true);
                      }}
                      className="transition hover:text-[#175b45]"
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

      {/* 10. SLIDE-OVER KIT BUILDER & BRUSSELS DELIVERY DRAWER */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#141412]/45 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCartOpen(false);
          }}
        >
          <div className="flex h-full w-full max-w-md flex-col bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e5e5e1] pb-4">
              <div>
                <h3 className="text-[18px] font-bold text-[#141412]">
                  Your Starter Kit ({selected.length})
                </h3>
                <p className="text-[12px] text-[#6b6c66]">
                  {cart.isCompleteBundle
                    ? "Complete 4-Kit Bundle discount unlocked"
                    : "Select all 4 kits to unlock €189 bundle pricing"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close kit drawer"
                className="rounded-full p-2 text-[#6b6c66] transition hover:bg-[#f5f5f3] hover:text-[#141412]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex-1 space-y-5 overflow-y-auto pr-1">
              {selected.length === 0 ? (
                <div className="rounded-[20px] bg-[#faf9f7] p-6 text-center">
                  <p className="text-[14px] font-medium text-[#3b3c38]">
                    Your starter crate is currently empty.
                  </p>
                  <p className="mt-1.5 text-[12.5px] text-[#6b6c66]">
                    Add individual room kits or grab the Complete 4-Kit Bundle
                    to save €26.
                  </p>
                  <button
                    type="button"
                    onClick={selectCompleteBundle}
                    className="mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-[#1f7a5c] px-5 text-[13px] font-semibold text-white transition hover:bg-[#175b45]"
                  >
                    Add Complete 4-Kit Bundle (€189)
                  </button>
                </div>
              ) : (
                <>
                  {/* Selected Kits */}
                  <div className="space-y-2.5">
                    {orderedPackages
                      .filter((p) => selected.includes(p.slug))
                      .map((pkg) => (
                        <div
                          key={pkg.slug}
                          className="flex items-center justify-between rounded-[14px] border border-[#e5e5e1] bg-[#faf9f7] px-4 py-3 text-[12.5px]"
                        >
                          <div>
                            <div className="font-semibold text-[#141412]">
                              {pkg.name.replace(" Package", " Kit")}
                            </div>
                            <div className="mt-0.5 text-[#6b6c66]">
                              €{pkg.priceEur.toFixed(2)} + €
                              {pkg.depositEur.toFixed(2)} refundable deposit
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => togglePackage(pkg.slug)}
                            className="font-semibold text-rose-600 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      ))}

                    {!cart.isCompleteBundle && (
                      <button
                        type="button"
                        onClick={selectCompleteBundle}
                        className="w-full rounded-[14px] border border-dashed border-[#1f7a5c] bg-[#1f7a5c]/5 px-4 py-2.5 text-left text-[12px] font-semibold text-[#1f7a5c] transition hover:bg-[#1f7a5c]/10"
                      >
                        + Upgrade to Complete 4-Kit Bundle (€189 + €60 deposit)
                      </button>
                    )}
                  </div>

                  {/* Optional Add-ons */}
                  <div className="space-y-2">
                    <div className="text-[12px] font-semibold text-[#141412]">
                      Optional Semester Add-ons
                    </div>
                    {OPTIONAL_ADDONS.map((addon) => {
                      const active = selectedAddons.includes(addon.slug);
                      return (
                        <button
                          key={addon.slug}
                          type="button"
                          onClick={() => toggleAddon(addon.slug)}
                          className={`flex w-full items-center justify-between rounded-[14px] border px-3.5 py-2.5 text-left text-[12px] transition ${
                            active
                              ? "border-[#1f7a5c] bg-[#1f7a5c]/8"
                              : "border-[#e5e5e1] hover:border-[#d3d4cd]"
                          }`}
                        >
                          <div className="pr-3">
                            <div className="font-semibold text-[#141412]">
                              {addon.name}
                            </div>
                            <div className="text-[11px] text-[#6b6c66]">
                              {addon.description}
                            </div>
                          </div>
                          <span className="shrink-0 font-bold text-[#141412]">
                            {active ? "Added ✓" : `+€${addon.priceEur}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Delivery / Campus Hub Selector */}
                  <div className="rounded-[18px] bg-[#f5f5f3] p-4">
                    <div className="grid grid-cols-2 gap-1.5 rounded-full bg-white p-1 text-[12px]">
                      <button
                        type="button"
                        onClick={() => setDeliveryMethod("doorstep")}
                        className={`flex items-center justify-center gap-1.5 rounded-full py-2 font-semibold transition ${
                          deliveryMethod === "doorstep"
                            ? "bg-[#141412] text-white"
                            : "text-[#6b6c66]"
                        }`}
                      >
                        <Truck className="h-3.5 w-3.5" />
                        Doorstep Delivery
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeliveryMethod("campus_hub")}
                        className={`flex items-center justify-center gap-1.5 rounded-full py-2 font-semibold transition ${
                          deliveryMethod === "campus_hub"
                            ? "bg-[#141412] text-white"
                            : "text-[#6b6c66]"
                        }`}
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        Campus Hub
                      </button>
                    </div>

                    {deliveryMethod === "doorstep" ? (
                      <div className="mt-3.5 space-y-2.5 text-[12px]">
                        <label className="block font-semibold text-[#141412]">
                          Brussels Postal Code
                        </label>
                        <input
                          type="text"
                          maxLength={4}
                          value={postcode}
                          onChange={(e) => {
                            setPostcode(e.target.value);
                            const z = findZoneByPostcode(e.target.value);
                            if (z) setSelectedDay(z.deliveryDays[0]);
                          }}
                          placeholder="e.g. 1040, 1050, 1000, 1200"
                          className="w-full rounded-[12px] border border-[#d3d4cd] bg-white px-3.5 py-2 text-[13px] text-[#141412]"
                        />

                        {matchedZone ? (
                          <>
                            <div className="rounded-[10px] bg-white px-3 py-2 text-[11.5px] text-[#1f7a5c]">
                              <strong>{matchedZone.name}</strong>
                              <div className="text-[#6b6c66]">
                                Near {matchedZone.campuses}
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <select
                                value={selectedDay}
                                onChange={(e) => setSelectedDay(e.target.value)}
                                className="rounded-[12px] border border-[#d3d4cd] bg-white px-2.5 py-2 text-[12px]"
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
                                className="rounded-[12px] border border-[#d3d4cd] bg-white px-2.5 py-2 text-[12px]"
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
                          <p className="text-[11.5px] text-amber-700">
                            Enter a supported Brussels postcode (1000, 1030,
                            1040, 1050, 1060, 1070, 1080, 1140, 1150, 1160,
                            1190, 1200).
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="mt-3.5 space-y-2 text-[12px]">
                        <label className="block font-semibold text-[#141412]">
                          Select Campus Pickup Hub (Always Free)
                        </label>
                        <select
                          value={selectedHub}
                          onChange={(e) => setSelectedHub(e.target.value)}
                          className="w-full rounded-[12px] border border-[#d3d4cd] bg-white px-3 py-2 text-[12px]"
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

            {/* Footer Totals */}
            {selected.length > 0 && (
              <div className="border-t border-[#e5e5e1] pt-4 text-[12.5px]">
                {cart.isCompleteBundle && (
                  <div className="mb-1.5 flex justify-between font-semibold text-[#1f7a5c]">
                    <span>Complete 4-Kit Bundle discount</span>
                    <span>-€{cart.bundleDiscount.toFixed(2)}</span>
                  </div>
                )}
                {cart.depositSavings > 0 && (
                  <div className="mb-1.5 flex justify-between font-semibold text-[#1f7a5c]">
                    <span>Bundle deposit cap savings</span>
                    <span>-€{cart.depositSavings.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#6b6c66]">
                  <span>Delivery &amp; end-of-stay collection</span>
                  <span className="font-semibold text-[#1f7a5c]">
                    {cart.deliveryFee === 0
                      ? "FREE"
                      : `€${cart.deliveryFee.toFixed(2)}`}
                  </span>
                </div>
                <div className="mt-1 flex justify-between text-[#6b6c66]">
                  <span>Refundable security deposit</span>
                  <span>€{cart.depositTotal.toFixed(2)}</span>
                </div>
                <div className="mt-3 flex justify-between border-t border-[#e5e5e1] pt-3 text-[16px] font-bold text-[#141412]">
                  <span>Total due today</span>
                  <span>€{cart.totalDueToday.toFixed(2)}</span>
                </div>

                <button
                  type="button"
                  disabled={deliveryMethod === "doorstep" && !matchedZone}
                  onClick={handleCheckout}
                  className="group mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#141412] text-[13.5px] font-semibold text-white transition hover:bg-[#175b45] disabled:cursor-not-allowed disabled:bg-[#d3d4cd]"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 11. STUDENT SUPPORT MODAL */}
      {supportOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#141412]/45 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSupportOpen(false);
          }}
        >
          <div className="w-full max-w-md rounded-[26px] bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-[20px] font-semibold text-[#141412]">
                  Brussels Student Support
                </h3>
                <p className="mt-1 text-[13px] text-[#6b6c66]">
                  Questions about your kot address, arrival date, or custom
                  items?
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSupportOpen(false)}
                aria-label="Close support dialog"
                className="rounded-full p-1.5 text-[#6b6c66] hover:bg-[#f5f5f3]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {supportSent ? (
              <div className="mt-6 rounded-[18px] bg-[#faf9f7] p-5 text-center">
                <div className="text-[15px] font-semibold text-[#1f7a5c]">
                  Message received!
                </div>
                <p className="mt-1.5 text-[13px] text-[#6b6c66]">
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
                className="mt-5 space-y-3.5 text-[13px]"
              >
                <input
                  type="email"
                  required
                  placeholder="Your university or personal email"
                  className="w-full rounded-[14px] border border-[#d3d4cd] px-4 py-2.5 text-[#141412]"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Tell us your university (ULB, VUB, EPHEC...) and arrival date in Brussels"
                  className="w-full rounded-[14px] border border-[#d3d4cd] px-4 py-2.5 text-[#141412]"
                />
                <button
                  type="submit"
                  className="h-11 w-full rounded-full bg-[#141412] font-semibold text-white transition hover:bg-[#175b45]"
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