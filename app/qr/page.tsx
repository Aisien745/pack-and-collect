"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
import { Download, ExternalLink, Copy, Check, ArrowLeft, FileImage } from "lucide-react";

const DEFAULT_LIVE_URL = "https://pack-and-collect.vercel.app";
const GREEN = "#1B5E3A";
const GREEN_DARK = "#15492D";
const SAGE = "#E8F2EE";
const YELLOW = "#F2B84B";
const INK = "#182B22";

const CAMPAIGNS = [
  { id: "", label: "Website" },
  { id: "ephec", label: "EPHEC" },
  { id: "ulb", label: "ULB" },
  { id: "uclouvain", label: "UCLouvain" },
  { id: "esn", label: "ESN" },
  { id: "instagram", label: "Instagram" },
  { id: "tiktok", label: "TikTok" },
  { id: "flyer", label: "Flyer" },
];

function withRef(base: string, ref: string) {
  const clean = base.trim() || DEFAULT_LIVE_URL;
  if (!ref) return clean;
  try {
    const u = new URL(clean);
    u.searchParams.set("ref", ref);
    return u.toString();
  } catch {
    return clean;
  }
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

type Matrix = { size: number; get: (r: number, c: number) => boolean };

function buildMatrix(text: string): Matrix {
  const qr = QRCode.create(text, { errorCorrectionLevel: "H" });
  const size = qr.modules.size;
  return { size, get: (r, c) => !!qr.modules.get(r, c) };
}

const inFinder = (r: number, c: number, n: number) =>
  (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);

const inLogoZone = (r: number, c: number, n: number) => {
  const half = Math.ceil(n * 0.11);
  const mid = n / 2;
  return Math.abs(r + 0.5 - mid) <= half && Math.abs(c + 0.5 - mid) <= half;
};

/** Draws a rounded-dot QR with finder eyes and a centered logo. */
function drawQr(
  ctx: CanvasRenderingContext2D,
  m: Matrix,
  x0: number,
  y0: number,
  px: number,
  logo: HTMLImageElement | null
) {
  const n = m.size;
  const u = px / n;
  ctx.fillStyle = GREEN;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (!m.get(r, c) || inFinder(r, c, n) || inLogoZone(r, c, n)) continue;
      ctx.beginPath();
      ctx.arc(x0 + (c + 0.5) * u, y0 + (r + 0.5) * u, u * 0.44, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const eyes = [
    [0, 0],
    [0, n - 7],
    [n - 7, 0],
  ];
  for (const [r, c] of eyes) {
    const x = x0 + c * u;
    const y = y0 + r * u;
    ctx.fillStyle = GREEN;
    roundRect(ctx, x, y, 7 * u, 7 * u, u * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    roundRect(ctx, x + u, y + u, 5 * u, 5 * u, u * 1.4);
    ctx.fill();
    ctx.fillStyle = YELLOW;
    roundRect(ctx, x + 2 * u, y + 2 * u, 3 * u, 3 * u, u);
    ctx.fill();
  }
  // logo badge
  const zone = Math.ceil(n * 0.11) * 2 * u;
  const cx = x0 + px / 2;
  const cy = y0 + px / 2;
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(cx, cy, zone / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = SAGE;
  ctx.lineWidth = u * 0.4;
  ctx.stroke();
  if (logo) {
    const s = zone * 0.78;
    const ratio = logo.width / logo.height;
    const w = ratio >= 1 ? s : s * ratio;
    const h = ratio >= 1 ? s / ratio : s;
    ctx.drawImage(logo, cx - w / 2, cy - h / 2, w, h);
  }
}

function buildSvg(m: Matrix, logoDataUrl: string) {
  const n = m.size;
  const margin = 3;
  const total = n + margin * 2;
  let dots = "";
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (!m.get(r, c) || inFinder(r, c, n) || inLogoZone(r, c, n)) continue;
      dots += `<circle cx="${c + margin + 0.5}" cy="${r + margin + 0.5}" r="0.44"/>`;
    }
  }
  const eye = (r: number, c: number) => {
    const x = c + margin;
    const y = r + margin;
    return (
      `<rect x="${x}" y="${y}" width="7" height="7" rx="2" fill="${GREEN}"/>` +
      `<rect x="${x + 1}" y="${y + 1}" width="5" height="5" rx="1.4" fill="#fff"/>` +
      `<rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx="1" fill="${YELLOW}"/>`
    );
  };
  const zone = Math.ceil(n * 0.11) * 2;
  const mid = total / 2;
  const s = zone * 0.78;
  const img = logoDataUrl
    ? `<image href="${logoDataUrl}" x="${mid - s / 2}" y="${mid - s / 2}" width="${s}" height="${s}" preserveAspectRatio="xMidYMid meet"/>`
    : "";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="1024" height="1024">` +
    `<rect width="${total}" height="${total}" fill="#fff"/>` +
    `<g fill="${GREEN}">${dots}</g>` +
    eye(0, 0) + eye(0, n - 7) + eye(n - 7, 0) +
    `<circle cx="${mid}" cy="${mid}" r="${zone / 2}" fill="#fff" stroke="${SAGE}" stroke-width="0.4"/>` +
    img +
    `</svg>`
  );
}

function download(href: string, name: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  a.click();
}

export default function QrCodePage() {
  const [baseUrl, setBaseUrl] = useState(DEFAULT_LIVE_URL);
  const [campaign, setCampaign] = useState("");
  const [copied, setCopied] = useState(false);
  const [logo, setLogo] = useState<HTMLImageElement | null>(null);
  const [logoDataUrl, setLogoDataUrl] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const previewCanvas = useRef<HTMLCanvasElement | null>(null);

  const targetUrl = useMemo(() => withRef(baseUrl, campaign), [baseUrl, campaign]);
  const matrix = useMemo(() => {
    try {
      return buildMatrix(targetUrl);
    } catch {
      return null;
    }
  }, [targetUrl]);

  // Use the live domain when opened in production
  useEffect(() => {
    if (typeof window !== "undefined" && !window.location.hostname.includes("localhost")) {
      setBaseUrl(window.location.origin);
    }
  }, []);

  // Load the transparent logo once
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      setLogo(img);
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      c.getContext("2d")?.drawImage(img, 0, 0);
      setLogoDataUrl(c.toDataURL("image/png"));
    };
    img.src = "/logo.png";
  }, []);

  const renderQrCanvas = (size: number, pad: number) => {
    if (!matrix) return null;
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, size, size);
    drawQr(ctx, matrix, pad, pad, size - pad * 2, logo);
    return c;
  };

  // Live preview
  useEffect(() => {
    const c = renderQrCanvas(720, 40);
    if (c) setPreviewUrl(c.toDataURL("image/png"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matrix, logo]);

  const downloadPng = () => {
    const c = renderQrCanvas(1600, 90);
    if (c) download(c.toDataURL("image/png"), `pack-and-collect-qr${campaign ? "-" + campaign : ""}.png`);
  };

  const downloadSvg = () => {
    if (!matrix) return;
    const blob = new Blob([buildSvg(matrix, logoDataUrl)], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    download(url, `pack-and-collect-qr${campaign ? "-" + campaign : ""}.svg`);
    URL.revokeObjectURL(url);
  };

  // Print-ready A5 poster (1240 x 1748 px = 150 dpi)
  const downloadPoster = () => {
    if (!matrix) return;
    const W = 1240;
    const H = 1748;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#F7F5EF";
    ctx.fillRect(0, 0, W, H);
    // header band
    ctx.fillStyle = GREEN;
    ctx.fillRect(0, 0, W, 520);
    ctx.fillStyle = YELLOW;
    ctx.fillRect(0, 520, W, 14);
    if (logo) {
      const lh = 150;
      const lw = (logo.width / logo.height) * lh;
      ctx.fillStyle = "#fff";
      roundRect(ctx, 90, 70, lw + 60, lh + 40, 40);
      ctx.fill();
      ctx.drawImage(logo, 120, 90, lw, lh);
    }
    ctx.fillStyle = "#fff";
    ctx.textAlign = "left";
    ctx.font = "bold 92px Arial, Helvetica, sans-serif";
    ctx.fillText("Moving to Brussels?", 90, 350);
    ctx.font = "56px Arial, Helvetica, sans-serif";
    ctx.fillText("Rent your student essentials.", 90, 430);
    ctx.fillStyle = YELLOW;
    ctx.font = "bold 40px Arial, Helvetica, sans-serif";
    ctx.fillText("Delivered to your door. Collected when you leave.", 90, 490);
    // QR card
    const card = 760;
    const cx = (W - card) / 2;
    const cy = 640;
    ctx.save();
    ctx.shadowColor = "rgba(27,94,58,0.18)";
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = "#fff";
    roundRect(ctx, cx, cy, card, card, 56);
    ctx.fill();
    ctx.restore();
    drawQr(ctx, matrix, cx + 50, cy + 50, card - 100, logo);
    // scan label
    ctx.fillStyle = GREEN;
    roundRect(ctx, W / 2 - 190, cy + card - 28, 380, 70, 35);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.font = "bold 36px Arial, Helvetica, sans-serif";
    ctx.fillText("SCAN TO BOOK", W / 2, cy + card + 20);
    // steps
    ctx.fillStyle = INK;
    ctx.font = "bold 52px Arial, Helvetica, sans-serif";
    ctx.fillText("Rent  ·  Use  ·  Return  ·  Reuse", W / 2, 1520);
    ctx.fillStyle = "#4b5f55";
    ctx.font = "34px Arial, Helvetica, sans-serif";
    ctx.fillText("Kitchen, Bedroom, Bathroom, Cleaning or the Complete Bundle", W / 2, 1585);
    ctx.fillStyle = GREEN;
    ctx.font = "bold 38px Arial, Helvetica, sans-serif";
    ctx.fillText(baseUrl.replace(/^https?:\/\//, "").replace(/\/$/, ""), W / 2, 1670);
    download(c.toDataURL("image/png"), `pack-and-collect-poster-A5${campaign ? "-" + campaign : ""}.png`);
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(targetUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="min-h-screen bg-[#F7F5EF] px-4 py-10 text-[#182B22]">
      <div className="mx-auto max-w-xl">
        <a
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B5E3A] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Storefront
        </a>

        <div className="mt-4 overflow-hidden rounded-3xl border border-[#CBE0D6] bg-white shadow-sm">
          {/* Brand header */}
          <div className="bg-[#1B5E3A] px-6 py-6 text-center sm:px-8">
            <span className="inline-block rounded-full bg-[#F2B84B] px-3 py-1 text-xs font-bold text-[#182B22]">
              Scan to Book
            </span>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white">
              Pack &amp; Collect QR Code
            </h1>
            <p className="mt-1.5 text-sm text-[#CBE0D6]">
              Rent, use, return, reuse. Point your phone camera at the code to open the website.
            </p>
          </div>

          <div className="p-6 sm:p-8">
            {/* QR preview */}
            <div className="flex flex-col items-center rounded-2xl border border-[#CBE0D6] bg-[#E8F2EE] p-6">
              {previewUrl ? (
                <div className="rounded-2xl bg-white p-3 shadow-md ring-1 ring-[#CBE0D6]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="Pack & Collect website QR code"
                    className="h-64 w-64 object-contain"
                  />
                </div>
              ) : (
                <div className="flex h-64 w-64 items-center justify-center text-sm text-slate-400">
                  Generating QR...
                </div>
              )}
              <p className="mt-4 text-sm font-bold text-[#1B5E3A]">
                Rent your student essentials in Brussels
              </p>
              <p className="mt-0.5 text-xs text-slate-600">
                Delivered to your door, collected when you leave
              </p>
            </div>

            {/* Campaign tag */}
            <div className="mt-6">
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-600">
                Where will this code be used?
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {CAMPAIGNS.map((c) => (
                  <button
                    key={c.id || "site"}
                    type="button"
                    onClick={() => setCampaign(c.id)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                      campaign === c.id
                        ? "border-[#1B5E3A] bg-[#1B5E3A] text-white"
                        : "border-[#CBE0D6] bg-white text-[#1B5E3A] hover:bg-[#E8F2EE]"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500">
                Each choice adds a tag such as{" "}
                <code className="rounded bg-slate-100 px-1">?ref=ephec</code> so you can see
                which flyer or partner brings the bookings.
              </p>
            </div>

            {/* URL */}
            <div className="mt-5">
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-600">
                Destination website URL
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  type="url"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder="https://pack-and-collect.vercel.app"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800 focus:border-[#1B5E3A] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={copyLink}
                  title="Copy URL"
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#1B5E3A]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <p className="mt-1.5 break-all text-[11px] text-slate-500">
                The code opens: <span className="font-semibold text-[#1B5E3A]">{targetUrl}</span>
              </p>
            </div>

            {/* Downloads */}
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={downloadPng}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#1B5E3A] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#15492D]"
              >
                <Download className="h-4 w-4" />
                PNG
              </button>
              <button
                type="button"
                onClick={downloadSvg}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#1B5E3A] bg-white px-4 py-3 text-sm font-semibold text-[#1B5E3A] transition hover:bg-[#E8F2EE]"
              >
                <Download className="h-4 w-4" />
                SVG (print)
              </button>
              <button
                type="button"
                onClick={downloadPoster}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#F2B84B] px-4 py-3 text-sm font-semibold text-[#182B22] transition hover:brightness-95"
              >
                <FileImage className="h-4 w-4" />
                A5 flyer
              </button>
            </div>

            <div className="mt-4 text-center">
              <a
                href={targetUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#1B5E3A]"
              >
                Test destination link in new tab
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}