"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AddonSlug,
  OPTIONAL_ADDONS,
  PACKAGES,
  PackageSlug,
  calculateCart,
} from "../../lib/packages";
import {
  CAMPUS_HUBS,
  TIME_WINDOWS,
  findZoneByPostcode,
} from "../../lib/zones";
import "./checkout.css";

const BRUSSELS_UNIVERSITIES = [
  "Haute École EPHEC",
  "ULB — Université libre de Bruxelles",
  "VUB — Vrije Universiteit Brussel",
  "UCLouvain Saint-Louis Bruxelles",
  "KU Leuven Campus Brussels",
  "ICHEC Brussels Management School",
  "Other Brussels Institution",
];

function CheckoutContent() {
  const searchParams = useSearchParams();

  const initialItems = (searchParams.get("items") || "bedroom")
    .split(",")
    .filter((s): s is PackageSlug =>
      PACKAGES.some((p) => p.slug === s)
    );

  const initialAddons = (searchParams.get("addons") || "")
    .split(",")
    .filter((s): s is AddonSlug =>
      OPTIONAL_ADDONS.some((a) => a.slug === s)
    );

  const method =
    searchParams.get("method") === "campus_hub" ? "campus_hub" : "doorstep";
  const postcode = searchParams.get("postcode") || "1040";
  const hubId = searchParams.get("hub") || CAMPUS_HUBS[0]?.id || "vub_etterbeek";
  const day = searchParams.get("day") || "Monday";
  const windowId = searchParams.get("window") || TIME_WINDOWS[0]?.id || "10:00-12:00";

  const [selectedItems, setSelectedItems] = useState<PackageSlug[]>(
    initialItems.length > 0 ? initialItems : ["bedroom"]
  );
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [university, setUniversity] = useState(BRUSSELS_UNIVERSITIES[0]);
  const [arrivalDate, setArrivalDate] = useState("2027-02-01");
  const [streetAddress, setStreetAddress] = useState("");
  const [paymentPlan, setPaymentPlan] = useState<"full" | "split">("full");
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  const zone = findZoneByPostcode(postcode);
  const hub = CAMPUS_HUBS.find((h) => h.id === hubId) || CAMPUS_HUBS[0];
  const timeWindow =
    TIME_WINDOWS.find((w) => w.id === windowId)?.label || windowId;

  const cart = calculateCart(selectedItems, method, initialAddons);
  const dueNow =
    paymentPlan === "full"
      ? cart.totalDueToday
      : Number((cart.totalDueToday / 2).toFixed(2));

  const fillDemoStudent = () => {
    setFullName("Clara Lindqvist");
    setEmail("clara.lindqvist@student.ephec.be");
    setUniversity("Haute École EPHEC");
    setArrivalDate("2027-02-01");
    setStreetAddress("Avenue de la Couronne 145, Room 3B");
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    setConfirmedRef(`PC-2027-${randomNum}`);
  };

  if (confirmedRef) {
    const bagCode = confirmedRef.replace("PC-2027-", "BAG-");
    const firstName = fullName.trim().split(/\s+/)[0] || "Student";
    const missingPackages = PACKAGES.filter(
      (p) => !selectedItems.includes(p.slug)
    );

    return (
      <div className="co-shell">
        <div className="co-container">
          <div className="conf-card">
            <span className="conf-status">✓ Slot Locked &amp; Confirmed</span>

            <div className="conf-head-row">
              <div>
                <h1 className="conf-title">Booking {confirmedRef}</h1>
                <p className="conf-welcome">
                  Welcome to Brussels, <strong>{firstName}</strong> ({university}
                  ).
                </p>
              </div>

              <div className="conf-qr-box">
                <svg
                  width="38"
                  height="38"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#141412"
                  strokeWidth="1.8"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" />
                  <path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 19h2v2h-2zM19 14h2v2h-2z" />
                </svg>
                <div>
                  <div className="conf-qr-label">QR Bag Tag</div>
                  <div className="conf-qr-code">{bagCode}</div>
                </div>
              </div>
            </div>

            <div className="conf-meta-grid">
              <div className="conf-meta-item">
                <div className="conf-meta-label">Delivery Location</div>
                <div className="conf-meta-val">
                  {method === "doorstep"
                    ? `${streetAddress}, ${postcode} Brussels`
                    : hub?.name}
                </div>
              </div>

              <div className="conf-meta-item">
                <div className="conf-meta-label">Locked 2-Hour Window</div>
                <div className="conf-meta-val">
                  {day} ({timeWindow})
                </div>
              </div>

              <div className="conf-meta-item">
                <div className="conf-meta-label">Deposit Protected</div>
                <div className="conf-meta-val">
                  €{cart.depositTotal.toFixed(2)} refundable
                </div>
              </div>
            </div>

            <div className="conf-kit-section">
              <h2 className="conf-section-title">Your Packed Starter Kit</h2>
              <ul className="conf-kit-list">
                {PACKAGES.filter((p) => selectedItems.includes(p.slug)).map(
                  (pkg) => (
                    <li key={pkg.slug} className="conf-kit-item">
                      <span>{pkg.name.replace(" Package", " Kit")}</span>
                      <span className="conf-kit-badge">
                        Sanitized &amp; Ready
                      </span>
                    </li>
                  )
                )}
              </ul>
            </div>

            {missingPackages.length > 0 && (
              <div className="conf-addon-window">
                <h3 className="conf-addon-title">
                  48-Hour Post-Arrival Add-On Window
                </h3>
                <p className="conf-addon-copy">
                  Checked your shared flat and need extra gear? Add it with €0
                  delivery fee:
                </p>
                <div className="conf-addon-btns">
                  {missingPackages.map((pkg) => (
                    <button
                      key={pkg.slug}
                      type="button"
                      className="conf-addon-pill"
                      onClick={() =>
                        setSelectedItems((prev) => [...prev, pkg.slug])
                      }
                    >
                      + Add {pkg.name.replace(" Package", " Kit")} (€
                      {pkg.priceEur})
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="conf-actions">
              <Link href="/" className="co-submit-btn" style={{ width: "auto", padding: "0 24px", textDecoration: "none" }}>
                Back to Pack &amp; Collect
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="co-shell">
      <div className="co-container">
        <div className="co-topbar">
          <Link href="/#pricing" className="co-back-link">
            ← Back to Kit Builder
          </Link>

          <button
            type="button"
            className="co-demo-btn"
            onClick={fillDemoStudent}
          >
            Fill Demo Student (Presentation Mode)
          </button>
        </div>

        <span className="co-step-pill">
          Step 2 of 2 — Lock Your Delivery Slot
        </span>

        <div className="co-grid">
          <form className="co-card" onSubmit={handleConfirm}>
            <h1 className="co-card-title">Student &amp; Kot Details</h1>

            <div className="co-fields">
              <div className="co-row-2">
                <div>
                  <label className="co-label" htmlFor="fullName">
                    Full Name *
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Clara Lindqvist"
                    className="co-input"
                  />
                </div>

                <div>
                  <label className="co-label" htmlFor="studentEmail">
                    Student Email *
                  </label>
                  <input
                    id="studentEmail"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@student.university.be"
                    className="co-input"
                  />
                </div>
              </div>

              <div className="co-row-2">
                <div>
                  <label className="co-label" htmlFor="university">
                    Host University in Brussels
                  </label>
                  <select
                    id="university"
                    value={university}
                    onChange={(e) => setUniversity(e.target.value)}
                    className="co-input"
                  >
                    {BRUSSELS_UNIVERSITIES.map((uni) => (
                      <option key={uni} value={uni}>
                        {uni}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="co-label" htmlFor="arrivalDate">
                    Brussels Arrival Date *
                  </label>
                  <input
                    id="arrivalDate"
                    type="date"
                    required
                    value={arrivalDate}
                    onChange={(e) => setArrivalDate(e.target.value)}
                    className="co-input"
                  />
                </div>
              </div>

              {method === "doorstep" && (
                <div>
                  <label className="co-label" htmlFor="streetAddress">
                    Brussels Street Address &amp; Room/Floor *
                  </label>
                  <input
                    id="streetAddress"
                    type="text"
                    required
                    value={streetAddress}
                    onChange={(e) => setStreetAddress(e.target.value)}
                    placeholder="e.g. Avenue de la Couronne 145, Room 3B"
                    className="co-input"
                  />
                </div>
              )}
            </div>

            <div className="co-note-banner">
              {method === "doorstep"
                ? "Our team delivers your reusable boxes to your door (own vehicle, with bpost at peak periods) and collects them from your accommodation at the end of your stay."
                : `Pick up your sanitized starter bag free of charge at ${hub?.name} (${hub?.hours}).`}
            </div>

            <div className="co-pay-section">
              <div className="co-label">Payment Option</div>
              <div className="co-pay-grid">
                <button
                  type="button"
                  onClick={() => setPaymentPlan("full")}
                  className={`co-pay-option ${
                    paymentPlan === "full" ? "is-active" : ""
                  }`}
                >
                  <div className="co-pay-title">Single Upfront Payment</div>
                  <div className="co-pay-sub">
                    Pay €{cart.totalDueToday.toFixed(2)} once (incl. refundable
                    deposit)
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentPlan("split")}
                  className={`co-pay-option ${
                    paymentPlan === "split" ? "is-active" : ""
                  }`}
                >
                  <div className="co-pay-title">2 Instalments (50% / 50%)</div>
                  <div className="co-pay-sub">
                    €{(cart.totalDueToday / 2).toFixed(2)} today + €
                    {(cart.totalDueToday / 2).toFixed(2)} at delivery
                  </div>
                </button>
              </div>
            </div>

            <button type="submit" className="co-submit-btn">
              Confirm Booking &amp; Lock Slot (€{dueNow.toFixed(2)})
            </button>
          </form>

          <aside className="co-card">
            <div className="co-slot-header">
              <h2 className="co-slot-title">Reserved Logistics Slot</h2>
              <span className="co-spots-badge">12 / 15 spots left</span>
            </div>

            <div className="co-slot-box">
              <div className="co-slot-mode">
                {method === "doorstep"
                  ? `Doorstep Delivery (${postcode})`
                  : hub?.name}
              </div>
              <div className="co-slot-zone">
                {method === "doorstep"
                  ? zone?.name || `Brussels Zone (${postcode})`
                  : hub?.hours}
              </div>
              <div className="co-slot-window">
                Window: {day}, {timeWindow}
              </div>
            </div>

            <div className="co-lines">
              {PACKAGES.filter((p) => selectedItems.includes(p.slug)).map(
                (pkg) => (
                  <div key={pkg.slug} className="co-line-row">
                    <div>
                      <span>{pkg.name.replace(" Package", " Kit")}</span>
                      {pkg.consumablePriceEur > 0 && (
                        <span className="co-line-sub">
                          €{pkg.rentalPriceEur} rental + €
                          {pkg.consumablePriceEur} new consumables
                        </span>
                      )}
                    </div>
                    <span>€{pkg.priceEur.toFixed(2)}</span>
                  </div>
                )
              )}

              {OPTIONAL_ADDONS.filter((a) =>
                initialAddons.includes(a.slug)
              ).map((addon) => (
                <div key={addon.slug} className="co-line-row">
                  <span>{addon.name}</span>
                  <span>€{addon.priceEur.toFixed(2)}</span>
                </div>
              ))}

              {cart.isCompleteBundle && (
                <div className="co-line-row is-green">
                  <span>Complete 4-Kit Bundle discount</span>
                  <span>-€{cart.bundleDiscount.toFixed(2)}</span>
                </div>
              )}

              <div className="co-line-row">
                <span>Delivery &amp; semester-end collection</span>
                <span>
                  {cart.deliveryFee === 0
                    ? "FREE"
                    : `€${cart.deliveryFee.toFixed(2)}`}
                </span>
              </div>

              <div className="co-line-row">
                <span>Refundable security deposit</span>
                <span>€{cart.depositTotal.toFixed(2)}</span>
              </div>
            </div>

            <div className="co-total-row">
              <span>Total</span>
              <span>€{cart.totalDueToday.toFixed(2)}</span>
            </div>

            <div className="co-deposit-note">
              Your €{cart.depositTotal.toFixed(2)} deposit is automatically
              refunded after we inspect the returned items at the end of your rental.
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="co-shell">
          <div className="co-container">Loading checkout...</div>
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}