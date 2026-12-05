"use client";

import Image from "next/image";
import QRCode from "qrcode";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  ExternalLink,
  Link2,
  Loader2,
  QrCode,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/Badge";

const NOOP_SUBSCRIBE = () => () => {};

function useClientOrigin(): string {
  return useSyncExternalStore(
    NOOP_SUBSCRIBE,
    () => window.location.origin,
    () => ""
  );
}

function loadCanvasImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load QR image."));
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawWrappedCenteredText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number
): number {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return startY;
  }

  const lines: string[] = [];
  let currentLine = words[0];

  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${currentLine} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      currentLine = candidate;
    } else {
      lines.push(currentLine);
      currentLine = words[i];
      if (lines.length === maxLines - 1) {
        const remaining = words.slice(i + 1);
        if (remaining.length > 0) {
          currentLine = `${currentLine} ${remaining.join(" ")}`;
        }
        break;
      }
    }
  }
  lines.push(currentLine);

  const visibleLines = lines.slice(0, maxLines);
  visibleLines.forEach((line, index) => {
    let fitted = line;
    while (
      fitted.length > 3 &&
      ctx.measureText(fitted).width > maxWidth
    ) {
      fitted = `${fitted.slice(0, -4)}...`;
    }
    ctx.fillText(fitted, centerX, startY + index * lineHeight);
  });

  return startY + visibleLines.length * lineHeight;
}

interface LeadCaptureLinkPanelProps {
  slug: string | null;
  businessName: string | null;
}

/** Displays the organization's shareable public /join/[slug] lead capture URL and printable QR poster. */
export function LeadCaptureLinkPanel({
  slug,
  businessName,
}: LeadCaptureLinkPanelProps) {
  const origin = useClientOrigin();
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [isGeneratingQr, setIsGeneratingQr] = useState(false);
  const [isDownloadingQr, setIsDownloadingQr] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const normalizedSlug = typeof slug === "string" ? slug.trim() : "";
  const relativePath = normalizedSlug
    ? `/join/${encodeURIComponent(normalizedSlug)}`
    : null;
  const fullUrl = relativePath
    ? origin
      ? `${origin}${relativePath}`
      : relativePath
    : null;

  async function handleCopyLink() {
    if (!fullUrl) {
      return;
    }

    if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
      setActionError(
        "Clipboard copy is unavailable in this browser. Please select and copy the URL."
      );
      return;
    }

    try {
      await navigator.clipboard.writeText(fullUrl);
      setActionError(null);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 2000);
    } catch {
      setActionError(
        "Unable to copy automatically. Please select and copy the URL."
      );
    }
  }

  async function handleToggleQr() {
    if (showQr) {
      setShowQr(false);
      return;
    }

    if (!fullUrl) {
      return;
    }

    setActionError(null);
    setShowQr(true);
    setIsGeneratingQr(true);

    try {
      const dataUrl = await QRCode.toDataURL(fullUrl, {
        width: 240,
        margin: 2,
        errorCorrectionLevel: "M",
        color: {
          dark: "#0f172a",
          light: "#ffffff",
        },
      });
      setQrDataUrl(dataUrl);
    } catch {
      setActionError("Unable to generate QR preview right now. Please try again.");
      setShowQr(false);
    } finally {
      setIsGeneratingQr(false);
    }
  }

  async function handleDownloadPrintableQr() {
    if (!fullUrl || !normalizedSlug) {
      return;
    }

    setActionError(null);
    setIsDownloadingQr(true);

    try {
      const highResQrUrl = await QRCode.toDataURL(fullUrl, {
        width: 520,
        margin: 2,
        errorCorrectionLevel: "H",
        color: {
          dark: "#0f172a",
          light: "#ffffff",
        },
      });
      const qrImage = await loadCanvasImage(highResQrUrl);

      const canvas = document.createElement("canvas");
      canvas.width = 800;
      canvas.height = 1000;
      const ctx = canvas.getContext("2d");

      if (!ctx) {
        setActionError("Canvas export is unavailable in this browser.");
        return;
      }

      // Crisp printable white card background
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Outer card frame
      drawRoundedRect(ctx, 32, 32, 736, 936, 28);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#cbd5e1";
      ctx.stroke();

      // Top accent bar inside frame
      drawRoundedRect(ctx, 280, 72, 240, 8, 4);
      ctx.fillStyle = "#2563eb";
      ctx.fill();

      // Gym name header
      const displayGymName = businessName?.trim() || "LeadPilot AI";
      ctx.fillStyle = "#0f172a";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.font = "700 40px system-ui, -apple-system, BlinkMacSystemFont, sans-serif";
      const nextY = drawWrappedCenteredText(
        ctx,
        displayGymName,
        400,
        106,
        660,
        48,
        2
      );

      // Subtitle
      ctx.fillStyle = "#1d4ed8";
      ctx.font = "600 24px system-ui, -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText("Scan to Book a Free Trial", 400, nextY + 12);

      // Centered QR code frame
      const qrBoxSize = 516;
      const qrBoxX = (canvas.width - qrBoxSize) / 2;
      const qrBoxY = Math.max(240, nextY + 70);
      drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 24);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#e2e8f0";
      ctx.stroke();

      ctx.drawImage(qrImage, qrBoxX + 18, qrBoxY + 18, 480, 480);

      // Short / full URL caption under QR
      const urlY = qrBoxY + qrBoxSize + 36;
      ctx.fillStyle = "#475569";
      ctx.font = "500 18px ui-monospace, SFMono-Regular, Menlo, monospace";
      drawWrappedCenteredText(ctx, fullUrl, 400, urlY, 680, 26, 2);

      // Footer
      ctx.fillStyle = "#64748b";
      ctx.font = "500 16px system-ui, -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText("Powered by LeadPilot AI", 400, 922);

      const pngDataUrl = canvas.toDataURL("image/png");
      const safeFileSlug =
        normalizedSlug.replace(/[^a-z0-9-_]/gi, "-").toLowerCase() || "gym";

      const link = document.createElement("a");
      link.href = pngDataUrl;
      link.download = `${safeFileSlug}-qr-poster.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      setActionError(
        "Unable to create printable QR poster right now. Please try again."
      );
    } finally {
      setIsDownloadingQr(false);
    }
  }

  return (
    <section className="glass-panel rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/10 text-sky-300">
            <Link2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold tracking-tight text-slate-50">
              Public Lead Capture Link
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Let prospects book a free trial at{" "}
              {businessName ? businessName : "your gym"} directly into this
              dashboard.
            </p>
          </div>
        </div>
        <Badge variant="emerald">Public Form</Badge>
      </div>

      {actionError && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-red-400/35 bg-red-500/10 p-3 text-xs text-red-200"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-red-300"
            aria-hidden="true"
          />
          <span>{actionError}</span>
        </div>
      )}

      {relativePath && fullUrl ? (
        <div className="mt-5 space-y-3">
          <div className="flex flex-col gap-3 rounded-xl border border-slate-800/90 bg-slate-950/65 p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                Your enquiry URL
              </p>
              <p className="mt-0.5 truncate font-mono text-xs text-sky-200 sm:text-sm">
                {fullUrl}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-blue-500"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy Link
                  </>
                )}
              </button>

              <a
                href={relativePath}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900 px-3.5 text-xs font-semibold text-slate-100 transition-colors hover:border-sky-400/50 hover:bg-slate-800"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                Open Form
              </a>

              <button
                type="button"
                aria-expanded={showQr}
                onClick={handleToggleQr}
                className={cn(
                  "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold transition-colors",
                  showQr
                    ? "border-sky-400/50 bg-sky-500/15 text-sky-200"
                    : "border-slate-700/80 bg-slate-900 text-slate-100 hover:border-sky-400/50 hover:bg-slate-800"
                )}
              >
                <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                {showQr ? "Hide QR" : "QR Code"}
              </button>
            </div>
          </div>

          {showQr && (
            <div className="flex flex-col items-center gap-4 rounded-xl border border-slate-800/90 bg-slate-950/75 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col items-center gap-4 sm:flex-row">
                <div className="flex h-48 w-48 shrink-0 items-center justify-center rounded-xl bg-white p-2.5 shadow-lg">
                  {isGeneratingQr || !qrDataUrl ? (
                    <Loader2
                      className="h-6 w-6 animate-spin text-slate-700"
                      aria-label="Generating QR code"
                    />
                  ) : (
                    <Image
                      src={qrDataUrl}
                      alt={`QR code for ${businessName?.trim() || "your gym"} free trial form`}
                      width={180}
                      height={180}
                      unoptimized
                      className="h-full w-full rounded"
                    />
                  )}
                </div>

                <div className="text-center sm:text-left">
                  <p className="text-sm font-semibold text-slate-100">
                    {businessName?.trim() || "Front-Desk QR Poster"}
                  </p>
                  <p className="mt-1 text-xs text-sky-300">
                    Scan to Book a Free Trial
                  </p>
                  <p className="mt-2 max-w-xs break-all font-mono text-[11px] text-slate-400">
                    {fullUrl}
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={isDownloadingQr || isGeneratingQr}
                onClick={handleDownloadPrintableQr}
                className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-4 text-xs font-semibold text-emerald-200 transition-colors hover:border-emerald-400/55 hover:bg-emerald-500/25 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isDownloadingQr ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    Preparing PNG...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download Printable QR
                  </>
                )}
              </button>
            </div>
          )}

          <p className="flex items-center gap-2 text-xs text-slate-400">
            <QrCode
              className="h-3.5 w-3.5 shrink-0 text-sky-300"
              aria-hidden="true"
            />
            <span>
              Share in your Instagram bio or print as a front-desk QR code.
            </span>
          </p>
        </div>
      ) : (
        <div className="mt-5 rounded-xl border border-dashed border-slate-800 bg-slate-950/50 px-4 py-4 text-xs text-slate-400">
          Your workspace does not have a public `slug` assigned yet. Set a
          unique `slug` on this organization in Supabase to activate your{" "}
          <span className="font-mono text-slate-300">/join/[slug]</span> link.
        </div>
      )}
    </section>
  );
}
