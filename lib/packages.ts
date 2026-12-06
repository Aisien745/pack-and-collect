export type PackageSlug = "kitchen" | "bedroom" | "bathroom" | "cleaning";
export type AddonSlug = "shower_curtain" | "dishwasher_tabs";

export interface StarterPackage {
  slug: PackageSlug;
  name: string;
  tagline: string;
  categoryLabel: string;
  /** Total customer price for one semester (rentalPriceEur + consumablePriceEur) */
  priceEur: number;
  /** Reusable equipment rental portion */
  rentalPriceEur: number;
  /** Brand-new consumable portion kept by the student */
  consumablePriceEur: number;
  /** Refundable security deposit returned upon kit inspection */
  depositEur: number;
  /** Internal IKEA/Action unit purchase cost (EUR) for margin tracking */
  purchaseCostEur: number;
  /** True only if the entire package is single-use consumables */
  isConsumable: boolean;
  imageUrl: string;
  items: string[];
  consumableItems?: string[];
}

export interface PackageAddon {
  slug: AddonSlug;
  name: string;
  description: string;
  priceEur: number;
  depositEur: number;
  purchaseCostEur: number;
  isConsumable: boolean;
  recommendedWith: PackageSlug;
}

export const PACKAGES: StarterPackage[] = [
  {
    slug: "kitchen",
    name: "Kitchen Package",
    tagline: "40+ pieces to cook, prep, and host from day one.",
    categoryLabel: "Kitchen essentials",
    priceEur: 69,
    rentalPriceEur: 69,
    consumablePriceEur: 0,
    depositEur: 30,
    purchaseCostEur: 79.06,
    isConsumable: false,
    imageUrl:
      "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=800&q=80",
    items: [
      "1x Large cooking pot with lid (5 L) & 1x saucepan with lid (2 L)",
      "1x Frying pan (24 cm)",
      "5x Dinner plates, 2x small plates & 2x bowls",
      "5x Drinking glasses & 2x mugs",
      "17-piece stainless steel cutlery set (5 forks, 5 knives, 5 spoons, 2 teaspoons)",
      "2x Kitchen knives & 1x cutting board",
      "1x Spatula, 1x wooden spoon, 1x ladle & 1x colander",
      "1x Mixing bowl & 3x food storage containers",
      "1x Can opener & 1x bottle opener / corkscrew",
    ],
  },
  {
    slug: "bedroom",
    name: "Bedroom Package",
    tagline: "Fresh bedding, waterproof protection, and desk lighting.",
    categoryLabel: "Bedding essentials",
    priceEur: 79,
    rentalPriceEur: 79,
    consumablePriceEur: 0,
    depositEur: 35,
    purchaseCostEur: 78.92,
    isConsumable: false,
    imageUrl:
      "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80",
    items: [
      "1x All-season duvet (150×200 cm) & 1x pillow",
      "1x Duvet cover & 2x pillowcases",
      "2x Fitted sheets (90×200 cm) for easy laundry rotation",
      "1x Waterproof mattress protector (90×200 cm)",
      "1x Desk / bedside table lamp + E14 LED bulb",
      "1x Laundry basket (38 L) & 5x clothes hangers",
    ],
  },
  {
    slug: "bathroom",
    name: "Bathroom Package",
    tagline: "Complete bath textiles and countertop hardware.",
    categoryLabel: "Bathroom essentials",
    priceEur: 35,
    rentalPriceEur: 35,
    consumablePriceEur: 0,
    depositEur: 15,
    purchaseCostEur: 28.95,
    isConsumable: false,
    imageUrl:
      "https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=800&q=80",
    items: [
      "2x Large bath towels (70×140 cm) & 2x hand towels (50×100 cm)",
      "1x Bath mat",
      "1x Soap dispenser, 1x toothbrush holder & 1x bathroom organizer",
      "1x Toilet brush with holder & 1x bathroom bin (10 L)",
    ],
  },
  {
    slug: "cleaning",
    name: "Cleaning Package",
    tagline: "Full floor-to-surface hardware plus brand-new cleaning supplies.",
    categoryLabel: "Cleaning hardware & supplies",
    priceEur: 32,
    rentalPriceEur: 24,
    consumablePriceEur: 8,
    depositEur: 15,
    purchaseCostEur: 20.83,
    isConsumable: false,
    imageUrl:
      "https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=800&q=80",
    items: [
      "1x Broom with handle & 1x dustpan and brush set",
      "1x Mop & 1x cleaning bucket (10 L)",
      "1x Rubbish bin (15 L)",
      "1x Scrubbing brush, 1x washing-up brush & 1x pair of cleaning gloves",
      "3x Microfiber cloths",
    ],
    consumableItems: [
      "1x Washing-up liquid (500 ml) — new & sealed",
      "1x Multi-purpose cleaner (1 L) — new & sealed",
      "1x Toilet cleaner (750 ml) — new & sealed",
      "1x Roll of rubbish bags (20-pack) & 2x fresh sponges",
    ],
  },
];

export const OPTIONAL_ADDONS: PackageAddon[] = [
  {
    slug: "shower_curtain",
    name: "Shower Curtain",
    description: "Water-repellent curtain for residences without a glass screen.",
    priceEur: 5,
    depositEur: 0,
    purchaseCostEur: 2.0,
    isConsumable: false,
    recommendedWith: "bathroom",
  },
  {
    slug: "dishwasher_tabs",
    name: "Dishwasher Tablets (40-pack)",
    description: "One semester supply of all-in-one dishwasher tablets.",
    priceEur: 4,
    depositEur: 0,
    purchaseCostEur: 2.34,
    isConsumable: true,
    recommendedWith: "kitchen",
  },
];

export interface CartSummary {
  rentalSubtotal: number;
  consumableSubtotal: number;
  addonsSubtotal: number;
  bundleDiscount: number;
  depositSavings: number;
  deliveryFee: number;
  depositTotal: number;
  totalDueToday: number;
  isCompleteBundle: boolean;
}

const COMPLETE_BUNDLE_PRICE_EUR = 189;
// Same as the sum of the four kit deposits (35 + 30 + 15 + 15), as in the financial plan
const COMPLETE_BUNDLE_DEPOSIT_EUR = 95;

export function calculateCart(
  selectedSlugs: PackageSlug[],
  deliveryMethod: "doorstep" | "campus_hub" = "doorstep",
  selectedAddons: AddonSlug[] = []
): CartSummary {
  const uniqueSlugs = Array.from(new Set(selectedSlugs));
  const selected = PACKAGES.filter((p) => uniqueSlugs.includes(p.slug));
  const addons = OPTIONAL_ADDONS.filter((a) => selectedAddons.includes(a.slug));

  const isCompleteBundle =
    uniqueSlugs.includes("kitchen") &&
    uniqueSlugs.includes("bedroom") &&
    uniqueSlugs.includes("bathroom") &&
    uniqueSlugs.includes("cleaning");

  const rentalSubtotal = selected.reduce((sum, p) => sum + p.rentalPriceEur, 0);
  const consumableSubtotal = selected.reduce(
    (sum, p) => sum + p.consumablePriceEur,
    0
  );
  const addonsSubtotal = addons.reduce((sum, a) => sum + a.priceEur, 0);

  // Complete 4-kit bundle discounts €215 (€207 rental + €8 consumables) down to €189
  const basePackageSubtotal = rentalSubtotal + consumableSubtotal;
  const bundleDiscount = isCompleteBundle
    ? basePackageSubtotal - COMPLETE_BUNDLE_PRICE_EUR
    : 0;

  // Complete 4-kit bundle deposit is €95 (no discount, matches the financial plan)
  const rawDeposit =
    selected.reduce((sum, p) => sum + p.depositEur, 0) +
    addons.reduce((sum, a) => sum + a.depositEur, 0);
  const depositTotal = isCompleteBundle ? COMPLETE_BUNDLE_DEPOSIT_EUR : rawDeposit;
  const depositSavings = rawDeposit - depositTotal;

  const merchandiseTotal = basePackageSubtotal - bundleDiscount + addonsSubtotal;
  // Delivery and end-of-semester collection are included in the rental price
  // (financial plan: no separate delivery revenue), so the fee is always 0.
  void deliveryMethod;
  const deliveryFee = 0;

  const totalDueToday = merchandiseTotal + deliveryFee + depositTotal;

  return {
    rentalSubtotal,
    consumableSubtotal,
    addonsSubtotal,
    bundleDiscount,
    depositSavings,
    deliveryFee,
    depositTotal,
    totalDueToday,
    isCompleteBundle,
  };
}