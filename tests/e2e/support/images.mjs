// Image helpers for exported files (PNG pixels, SVG geometry, PDF structure).

import zlib from 'node:zlib';
import { PNG } from 'pngjs';

export const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

export function isPng(buf) {
  return Buffer.isBuffer(buf) && buf.subarray(0, 8).equals(PNG_SIGNATURE);
}

export function readPng(buf) {
  return PNG.sync.read(buf);
}

export function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
}

export function colorDistance(a, b) {
  return Math.sqrt((a.r - b.r) ** 2 + (a.g - b.g) ** 2 + (a.b - b.b) ** 2);
}

/**
 * Summarise a decoded PNG: the most common opaque colour (background), the most common
 * colour that clearly differs from it (ink), and how many pixels are fully transparent.
 */
export function colorStats(png) {
  const counts = new Map();
  let transparent = 0;
  const { data } = png;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) {
      transparent++;
      continue;
    }
    if (data[i + 3] < 250) continue; // skip anti-aliased edges
    const key = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2];
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const toRgb = (k) => ({ r: (k >> 16) & 255, g: (k >> 8) & 255, b: k & 255 });
  const background = sorted.length ? toRgb(sorted[0][0]) : null;
  const inkEntry = sorted.find(([k]) => background && colorDistance(toRgb(k), background) > 60);
  return {
    background,
    ink: inkEntry ? toRgb(inkEntry[0]) : null,
    transparentRatio: transparent / (png.width * png.height),
  };
}

/** Alpha of a single pixel (x, y). */
export function alphaAt(png, x, y) {
  return png.data[(png.width * y + x) * 4 + 3];
}

/** Width/height of an SVG document from its viewBox (falls back to width/height attributes). */
export function svgSize(svgText) {
  const vb = svgText.match(/viewBox\s*=\s*"([\d.\-\s,]+)"/i);
  if (vb) {
    const [, , w, h] = vb[1].trim().split(/[\s,]+/).map(Number);
    if (w > 0 && h > 0) return { width: w, height: h };
  }
  const w = svgText.match(/<svg[^>]*\swidth\s*=\s*"([\d.]+)/i);
  const h = svgText.match(/<svg[^>]*\sheight\s*=\s*"([\d.]+)/i);
  return w && h ? { width: Number(w[1]), height: Number(h[1]) } : null;
}

/** Very small PDF sanity parser: header, EOF marker and page count. */
export function pdfInfo(buf) {
  const text = buf.toString('latin1');
  return {
    isPdf: text.startsWith('%PDF-'),
    hasEof: /%%EOF\s*$/.test(text),
    pageCount: (text.match(/\/Type\s*\/Page(?!s)\b/g) || []).length,
    imageCount: (text.match(/\/Subtype\s*\/Image\b/g) || []).length,
  };
}

/** Undoes PNG row filters; a PDF stream with Predictor 10-15 uses the same ones. */
function unfilterRows(raw, rowBytes, height, bpp) {
  const out = Buffer.alloc(rowBytes * height);
  for (let y = 0; y < height; y++) {
    const type = raw[y * (rowBytes + 1)];
    if (type > 4) throw new Error(`Bad row filter ${type} in a PDF image`);
    for (let x = 0; x < rowBytes; x++) {
      const at = y * rowBytes + x;
      const left = x >= bpp ? out[at - bpp] : 0;
      const up = y ? out[at - rowBytes] : 0;
      const corner = y && x >= bpp ? out[at - rowBytes - bpp] : 0;
      let guess = 0;
      if (type === 1) guess = left;
      else if (type === 2) guess = up;
      else if (type === 3) guess = (left + up) >> 1;
      else if (type === 4) {
        const p = left + up - corner;
        const [dl, du, dc] = [Math.abs(p - left), Math.abs(p - up), Math.abs(p - corner)];
        guess = dl <= du && dl <= dc ? left : du <= dc ? up : corner;
      }
      out[at] = raw[y * (rowBytes + 1) + 1 + x] + guess;
    }
  }
  return out;
}

/** The pictures stored in a PDF made by jsPDF, in the order they were added, as RGBA PNG objects. */
export function pdfImages(buf) {
  const text = buf.toString('latin1');
  const objects = new Map();
  for (const m of text.matchAll(/(?:^|\n)(\d+) 0 obj\n<<([\s\S]*?)>>\nstream\n/g)) {
    if (!/\/Subtype \/Image\b/.test(m[2])) continue;
    const num = (key) => Number(m[2].match(new RegExp(`/${key} (\\d+)`))?.[1]);
    const [width, height] = [num('Width'), num('Height')];
    const space = m[2].match(/\/ColorSpace \/(\w+)/)?.[1];
    const channels = { DeviceGray: 1, DeviceRGB: 3 }[space];
    if (!channels || num('BitsPerComponent') !== 8 || num('Predictor') < 10) throw new Error(`Unexpected PDF image: ${m[2]}`);
    const start = m.index + m[0].length;
    const raw = zlib.inflateSync(buf.subarray(start, start + num('Length')));
    if (raw.length !== (width * channels + 1) * height) throw new Error('PDF image has the wrong number of bytes');
    objects.set(Number(m[1]), { width, height, channels, mask: num('SMask'), samples: unfilterRows(raw, width * channels, height, channels) });
  }
  const masks = new Set([...objects.values()].map((o) => o.mask).filter(Boolean));
  return [...objects].filter(([id]) => !masks.has(id)).map(([, o]) => {
    const png = new PNG({ width: o.width, height: o.height });
    const alpha = o.mask ? objects.get(o.mask).samples : null;
    for (let i = 0; i < o.width * o.height; i++) {
      for (let k = 0; k < 3; k++) png.data[i * 4 + k] = o.samples[i * o.channels + (o.channels === 3 ? k : 0)];
      png.data[i * 4 + 3] = alpha ? alpha[i] : 255;
    }
    return png;
  });
}

export function aspect(w, h) {
  return w / h;
}

/** Relative difference between two numbers (0.02 = 2 %). */
export function relDiff(a, b) {
  return Math.abs(a - b) / Math.max(Math.abs(b), 1e-9);
}

/** DPI from a PNG's pHYs chunk (null if the file has none). */
export function pngDpi(buf) {
  let o = 8;
  while (o + 12 <= buf.length) {
    const len = buf.readUInt32BE(o);
    const type = buf.toString('ascii', o + 4, o + 8);
    if (type === 'pHYs') {
      const ppuX = buf.readUInt32BE(o + 8), ppuY = buf.readUInt32BE(o + 12), unit = buf[o + 16];
      return unit === 1 ? { x: ppuX * 0.0254, y: ppuY * 0.0254 } : null;
    }
    if (type === 'IEND') break;
    o += 12 + len;
  }
  return null;
}
