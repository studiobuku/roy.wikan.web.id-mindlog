import type { DevLogConfig } from '../types/note';
import { generateHarmonizedHeroPalette } from './heroThemes';
import { extractLogoMonogram } from './logoThemes';
import { resolveLogoVariant, THEME_PALETTES, type ResolvedLogoVariant } from './palettes';

export interface GeneratedFaviconResult {
  dataUrl: string;
  base64: string;
  blob: Blob;
  sizeBytes: number;
  monogram: string;
  variant: ResolvedLogoVariant;
  signature: string;
}

const faviconCache = new Map<string, GeneratedFaviconResult>();
let lastAppliedFaviconHref = '';
let lastSyncedDevFaviconBase64 = '';

function uint8ArrayToBase64(bytes: Uint8Array): string {
  let bin = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    bin += String.fromCharCode(...slice);
  }
  return btoa(bin);
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function resolveCanvasFontFamily(
  logoFont: DevLogConfig['site']['logoFont'],
  variant: ResolvedLogoVariant
): string {
  if (logoFont === 'mono' || variant === 'auto-terminal' || variant === 'terminal-badge') {
    return '"JetBrains Mono", "IBM Plex Mono", ui-monospace, monospace';
  }
  if (
    logoFont === 'fraunces' ||
    logoFont === 'playfair' ||
    variant === 'editorial-split-rule' ||
    variant === 'auto-editorial' ||
    variant === 'editorial-minimalist'
  ) {
    return '"Playfair Display", Georgia, serif';
  }
  if (logoFont === 'condensed' || variant === 'boxed-stamp') {
    return '"Barlow Condensed", "Oswald", system-ui, sans-serif';
  }
  return '"Plus Jakarta Sans", "Outfit", system-ui, -apple-system, sans-serif';
}

function drawFaviconArtwork(
  ctx: CanvasRenderingContext2D,
  size: number,
  site: DevLogConfig['site']
): { monogram: string; variant: ResolvedLogoVariant } {
  const paletteDef = THEME_PALETTES.find((p) => p.id === site.palette) || THEME_PALETTES[0];
  const paletteMode = site.paletteMode === 'dark' ? 'dark' : 'light';
  const harmonized = generateHarmonizedHeroPalette(
    paletteDef.id,
    paletteMode,
    site.heroAccentOverride
  );
  const variant = resolveLogoVariant(paletteDef.id, site.logoStyle || 'auto');
  const rawBrand = (site.logoText || '').trim() || (site.title || '').trim() || 'Mind Log';
  const monogram = extractLogoMonogram(rawBrand);
  const fontStack = resolveCanvasFontFamily(site.logoFont, variant);

  ctx.clearRect(0, 0, size, size);
  const pad = Math.max(1, Math.round(size * 0.04));
  const box = size - pad * 2;
  const radius = Math.round(size * 0.22);

  if (variant === 'auto-terminal' || variant === 'terminal-badge') {
    const bg = paletteDef.darkCanvas || '#090d16';
    drawRoundedRectPath(ctx, pad, pad, box, box, radius);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.lineWidth = Math.max(1.5, size * 0.075);
    ctx.strokeStyle = harmonized.primary;
    ctx.stroke();

    // Top-right small status dot
    ctx.beginPath();
    ctx.arc(size - pad - size * 0.16, pad + size * 0.16, Math.max(1.5, size * 0.065), 0, Math.PI * 2);
    ctx.fillStyle = harmonized.secondary;
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.font = `700 ${Math.round(size * 0.42)}px ${fontStack}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(monogram, size / 2, size / 2 + size * 0.03);
    return { monogram, variant };
  }

  if (variant === 'boxed-stamp') {
    const offset = Math.max(2, Math.round(size * 0.09));
    const stampBox = size - pad * 2 - offset;
    drawRoundedRectPath(ctx, pad + offset, pad + offset, stampBox, stampBox, Math.round(size * 0.12));
    ctx.fillStyle = harmonized.primary;
    ctx.fill();

    drawRoundedRectPath(ctx, pad, pad, stampBox, stampBox, Math.round(size * 0.12));
    ctx.fillStyle = paletteMode === 'dark' ? paletteDef.darkCanvas : '#ffffff';
    ctx.fill();
    ctx.lineWidth = Math.max(1.5, size * 0.07);
    ctx.strokeStyle = paletteMode === 'dark' ? '#f8fafc' : '#0f172a';
    ctx.stroke();

    ctx.fillStyle = paletteMode === 'dark' ? '#f8fafc' : '#0f172a';
    ctx.font = `800 ${Math.round(size * 0.4)}px ${fontStack}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(monogram, pad + stampBox / 2, pad + stampBox / 2 + size * 0.02);
    return { monogram, variant };
  }

  if (variant === 'pill-soft-emblem') {
    drawRoundedRectPath(ctx, pad, pad, box, box, Math.round(size * 0.28));
    ctx.fillStyle = paletteMode === 'dark' ? harmonized.darkSurfaceAccent : '#f8fafc';
    ctx.fill();
    ctx.lineWidth = Math.max(2, size * 0.085);
    ctx.strokeStyle = harmonized.primary;
    ctx.stroke();

    ctx.fillStyle = paletteMode === 'dark' ? '#f8fafc' : harmonized.vividPrimaryDeep;
    ctx.font = `800 ${Math.round(size * 0.42)}px ${fontStack}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(monogram, size / 2, size / 2 + size * 0.02);
    return { monogram, variant };
  }

  if (variant === 'editorial-split-rule' || variant === 'auto-editorial' || variant === 'editorial-minimalist') {
    drawRoundedRectPath(ctx, pad, pad, box, box, Math.round(size * 0.18));
    ctx.fillStyle = paletteMode === 'dark' ? paletteDef.darkCanvas : '#fffdf9';
    ctx.fill();
    ctx.lineWidth = Math.max(1, size * 0.045);
    ctx.strokeStyle = harmonized.subtleBorder;
    ctx.stroke();

    // Top editorial rule
    const barH = Math.max(2, Math.round(size * 0.1));
    ctx.fillStyle = harmonized.primary;
    ctx.fillRect(pad + size * 0.12, pad + size * 0.12, box - size * 0.24, barH);

    // Bottom editorial rule
    ctx.fillStyle = harmonized.secondary;
    ctx.fillRect(pad + size * 0.12, size - pad - size * 0.12 - barH * 0.7, box - size * 0.24, Math.max(1.5, barH * 0.7));

    ctx.fillStyle = paletteMode === 'dark' ? '#f8fafc' : '#0f172a';
    ctx.font = `700 ${Math.round(size * 0.42)}px ${fontStack}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(monogram, size / 2, size / 2 + size * 0.02);
    return { monogram, variant };
  }

  if (variant === 'auto-industrial') {
    drawRoundedRectPath(ctx, pad, pad, box, box, Math.round(size * 0.16));
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, paletteDef.darkCanvas || '#141923');
    grad.addColorStop(1, '#1e293b');
    ctx.fillStyle = grad;
    ctx.fill();

    // Dual-tone left stripe
    const stripeW = Math.max(2.5, Math.round(size * 0.12));
    ctx.fillStyle = harmonized.primary;
    ctx.fillRect(pad + size * 0.08, pad + size * 0.14, stripeW, (box - size * 0.28) / 2);
    ctx.fillStyle = harmonized.secondary;
    ctx.fillRect(
      pad + size * 0.08,
      pad + size * 0.14 + (box - size * 0.28) / 2,
      stripeW,
      (box - size * 0.28) / 2
    );

    ctx.fillStyle = '#f8fafc';
    ctx.font = `800 ${Math.round(size * 0.42)}px ${fontStack}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(monogram, size / 2 + stripeW * 0.35, size / 2 + size * 0.02);
    return { monogram, variant };
  }

  // Default: modern-tech / auto-modern-tech / monogram-emblem / saas-gradient
  drawRoundedRectPath(ctx, pad, pad, box, box, radius);
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, harmonized.vividPrimaryDeep);
  grad.addColorStop(1, harmonized.vividSecondaryDeep);
  ctx.fillStyle = grad;
  ctx.fill();

  // Subtle inner highlight border
  ctx.lineWidth = Math.max(1, size * 0.04);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.stroke();

  if (variant === 'auto-modern-tech' || variant === 'modern-tech') {
    ctx.beginPath();
    ctx.arc(size - pad - size * 0.17, size - pad - size * 0.17, Math.max(1.5, size * 0.075), 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.fill();
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${Math.round(size * 0.45)}px ${fontStack}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(monogram, size / 2, size / 2 + size * 0.03);
  return { monogram, variant };
}

async function canvasToPngBytes(canvas: HTMLCanvasElement): Promise<Uint8Array> {
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => {
      if (b) resolve(b);
      else reject(new Error('Canvas PNG export failed'));
    }, 'image/png');
  });
  const ab = await blob.arrayBuffer();
  return new Uint8Array(ab);
}

/**
 * Packs multiple PNG frames (e.g. 32x32 and 16x16) into a valid multi-icon Windows/Web .ico binary.
 */
export function buildIcoBinaryFromPngFrames(
  frames: Array<{ size: number; pngBytes: Uint8Array }>
): Uint8Array {
  const count = frames.length;
  const headerSize = 6 + count * 16;
  const totalBytes = headerSize + frames.reduce((sum, f) => sum + f.pngBytes.length, 0);
  const out = new Uint8Array(totalBytes);
  const view = new DataView(out.buffer);

  // ICONDIR header
  view.setUint16(0, 0, true); // Reserved
  view.setUint16(2, 1, true); // Type 1 = ICO
  view.setUint16(4, count, true); // Image count

  let offset = headerSize;
  for (let i = 0; i < count; i++) {
    const { size, pngBytes } = frames[i];
    const dirOffset = 6 + i * 16;
    const dimByte = size >= 256 ? 0 : size;

    out[dirOffset + 0] = dimByte; // Width
    out[dirOffset + 1] = dimByte; // Height
    out[dirOffset + 2] = 0; // Color palette
    out[dirOffset + 3] = 0; // Reserved
    view.setUint16(dirOffset + 4, 1, true); // Color planes
    view.setUint16(dirOffset + 6, 32, true); // Bits per pixel
    view.setUint32(dirOffset + 8, pngBytes.length, true); // Image size
    view.setUint32(dirOffset + 12, offset, true); // Offset

    out.set(pngBytes, offset);
    offset += pngBytes.length;
  }

  return out;
}

export function computeFaviconSignature(site: DevLogConfig['site']): string {
  return JSON.stringify({
    lt: (site.logoText || '').trim() || (site.title || '').trim() || 'Mind Log',
    ls: site.logoStyle || 'auto',
    lf: site.logoFont || 'auto',
    p: site.palette || 'professional',
    pm: site.paletteMode || 'light',
    ha: (site.heroAccentOverride || '').trim(),
  });
}

export async function generateDefaultFaviconIco(
  site: DevLogConfig['site']
): Promise<GeneratedFaviconResult> {
  const signature = computeFaviconSignature(site);
  const cached = faviconCache.get(signature);
  if (cached) return cached;

  const sizes = [32, 16];
  const frames: Array<{ size: number; pngBytes: Uint8Array }> = [];
  let monogram = extractLogoMonogram(site.logoText || site.title || 'Mind Log');
  let variant: ResolvedLogoVariant = resolveLogoVariant(site.palette, site.logoStyle || 'auto');

  for (const targetSize of sizes) {
    const hiResCanvas = document.createElement('canvas');
    hiResCanvas.width = 64;
    hiResCanvas.height = 64;
    const hiCtx = hiResCanvas.getContext('2d');
    if (!hiCtx) {
      throw new Error('Canvas 2D is not available');
    }
    const res = drawFaviconArtwork(hiCtx, 64, site);
    monogram = res.monogram;
    variant = res.variant;

    const outCanvas = document.createElement('canvas');
    outCanvas.width = targetSize;
    outCanvas.height = targetSize;
    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) {
      throw new Error('Canvas 2D is not available');
    }
    outCtx.imageSmoothingEnabled = true;
    outCtx.imageSmoothingQuality = 'high';
    outCtx.drawImage(hiResCanvas, 0, 0, targetSize, targetSize);

    const pngBytes = await canvasToPngBytes(outCanvas);
    frames.push({ size: targetSize, pngBytes });
  }

  const icoBytes = buildIcoBinaryFromPngBuffersCompat(frames);
  const base64 = uint8ArrayToBase64(icoBytes);
  const dataUrl = `data:image/x-icon;base64,${base64}`;
  const blob = new Blob([icoBytes.buffer as ArrayBuffer], { type: 'image/x-icon' });

  const result: GeneratedFaviconResult = {
    dataUrl,
    base64,
    blob,
    sizeBytes: icoBytes.byteLength,
    monogram,
    variant,
    signature,
  };

  if (faviconCache.size > 24) {
    const firstKey = faviconCache.keys().next().value;
    if (firstKey) faviconCache.delete(firstKey);
  }
  faviconCache.set(signature, result);
  return result;
}

function buildIcoBinaryFromPngBuffersCompat(
  frames: Array<{ size: number; pngBytes: Uint8Array }>
): Uint8Array {
  return buildIcoBinaryFromPngFrames(frames);
}

/**
 * Validates an uploaded .ico file or converts PNG/JPG/WebP/SVG into a compact multi-size .ico binary.
 */
export async function convertUploadedFileToFaviconIco(
  file: File,
  en = false
): Promise<{ dataUrl: string; base64: string; sizeBytes: number }> {
  const lowerName = (file.name || '').toLowerCase();
  const isIco =
    lowerName.endsWith('.ico') ||
    file.type === 'image/x-icon' ||
    file.type === 'image/vnd.microsoft.icon';

  if (isIco) {
    const MAX_ICO_BYTES = 128 * 1024;
    if (file.size > MAX_ICO_BYTES) {
      throw new Error(
        en
          ? 'The .ico file exceeds 128 KB. Please upload a smaller .ico (16×16 / 32×32 / 48×48).'
          : 'Ukuran file .ico melebihi 128 KB. Gunakan .ico yang lebih ringkas (16×16 / 32×32 / 48×48).'
      );
    }
    const buf = new Uint8Array(await file.arrayBuffer());
    if (
      buf.length < 22 ||
      buf[0] !== 0x00 ||
      buf[1] !== 0x00 ||
      (buf[2] !== 0x01 && buf[2] !== 0x02) ||
      buf[3] !== 0x00
    ) {
      throw new Error(
        en
          ? 'Invalid .ico file header. Please select a valid Windows/Web .ico icon.'
          : 'Header file .ico tidak valid. Pastikan file benar-benar berformat .ico.'
      );
    }
    const base64 = uint8ArrayToBase64(buf);
    return {
      dataUrl: `data:image/x-icon;base64,${base64}`,
      base64,
      sizeBytes: buf.byteLength,
    };
  }

  // Convert PNG / SVG / WebP / JPEG into a real 32x32 + 16x16 .ico file
  if (!file.type.startsWith('image/') && !/\.(png|jpe?g|webp|svg|gif)$/i.test(lowerName)) {
    throw new Error(
      en
        ? 'Unsupported file type. Upload a .ico file (or PNG/SVG/WebP to auto-convert to .ico).'
        : 'Format file tidak didukung. Unggah file .ico (atau PNG/SVG/WebP untuk dikonversi otomatis ke .ico).'
    );
  }

  const bitmap = await createImageBitmap(file);
  const frames: Array<{ size: number; pngBytes: Uint8Array }> = [];
  for (const targetSize of [32, 16]) {
    const canvas = document.createElement('canvas');
    canvas.width = targetSize;
    canvas.height = targetSize;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap.close();
      throw new Error('Canvas 2D is not available');
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const scale = Math.min(targetSize / bitmap.width, targetSize / bitmap.height);
    const drawW = bitmap.width * scale;
    const drawH = bitmap.height * scale;
    const dx = (targetSize - drawW) / 2;
    const dy = (targetSize - drawH) / 2;
    ctx.drawImage(bitmap, dx, dy, drawW, drawH);

    frames.push({ size: targetSize, pngBytes: await canvasToPngBytes(canvas) });
  }
  bitmap.close();

  const icoBytes = buildIcoBinaryFromPngFrames(frames);
  const base64 = uint8ArrayToBase64(icoBytes);
  return {
    dataUrl: `data:image/x-icon;base64,${base64}`,
    base64,
    sizeBytes: icoBytes.byteLength,
  };
}

export async function syncWorkspaceFaviconIco(base64: string): Promise<void> {
  if (typeof window === 'undefined' || !import.meta.env.DEV) return;
  if (!base64 || lastSyncedDevFaviconBase64 === base64) return;
  lastSyncedDevFaviconBase64 = base64;

  const basePrefix = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  try {
    await fetch(`${basePrefix}/__dev/write-favicon-ico`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ base64 }),
    });
  } catch {
    // Ignore dev sync failures
  }
}

export async function syncFaviconInHead(site: DevLogConfig['site']): Promise<void> {
  if (typeof document === 'undefined') return;
  const customHref = (site.faviconUrl || '').trim();
  let href = customHref;
  let devBase64ToWrite = '';

  if (!href) {
    try {
      const generated = await generateDefaultFaviconIco(site);
      href = generated.dataUrl;
      devBase64ToWrite = generated.base64;
    } catch {
      return;
    }
  } else {
    const match = href.match(/^data:image\/(?:x-icon|vnd\.microsoft\.icon);base64,([A-Za-z0-9+/=]+)$/i);
    if (match?.[1]) {
      devBase64ToWrite = match[1];
    }
  }

  if (href && href !== lastAppliedFaviconHref) {
    lastAppliedFaviconHref = href;
    let iconLink = document.querySelector<HTMLLinkElement>('link#mindlog-favicon, link[rel="icon"]');
    if (!iconLink) {
      iconLink = document.createElement('link');
      iconLink.id = 'mindlog-favicon';
      iconLink.rel = 'icon';
      document.head.appendChild(iconLink);
    }
    iconLink.type = href.startsWith('data:image/png') ? 'image/png' : 'image/x-icon';
    iconLink.href = href;

    let shortcutLink = document.querySelector<HTMLLinkElement>('link[rel="shortcut icon"]');
    if (!shortcutLink) {
      shortcutLink = document.createElement('link');
      shortcutLink.rel = 'shortcut icon';
      document.head.appendChild(shortcutLink);
    }
    shortcutLink.type = iconLink.type;
    shortcutLink.href = href;
  }

  if (devBase64ToWrite && import.meta.env.DEV) {
    void syncWorkspaceFaviconIco(devBase64ToWrite);
  }
}
