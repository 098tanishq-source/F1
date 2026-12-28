import { useEffect, useState } from 'react';

const cutoutCache = new Map();

function stripWhiteBackdrop(img, { rotateHorizontal = false, crop = false, maxDim = 900 } = {}) {
  const natW = img.naturalWidth || 1;
  const natH = img.naturalHeight || 1;
  const scale = Math.min(1, maxDim / Math.max(natW, natH));
  const w = Math.max(1, Math.round(natW * scale));
  const h = Math.max(1, Math.round(natH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  ctx.drawImage(img, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;

  // Sample border pixels to confirm a light studio background
  const samples = [];
  const stepX = Math.max(1, Math.floor(w / 24));
  const stepY = Math.max(1, Math.floor(h / 24));
  for (let x = 0; x < w; x += stepX) {
    const t = x * 4;
    const b = ((h - 1) * w + x) * 4;
    samples.push([data[t], data[t + 1], data[t + 2]], [data[b], data[b + 1], data[b + 2]]);
  }
  for (let y = 0; y < h; y += stepY) {
    const l = y * w * 4;
    const r = (y * w + (w - 1)) * 4;
    samples.push([data[l], data[l + 1], data[l + 2]], [data[r], data[r + 1], data[r + 2]]);
  }

  const med = (c) => {
    const v = samples.map((s) => s[c]).sort((a, b) => a - b);
    return v[Math.floor(v.length / 2)];
  };
  const mr = med(0), mg = med(1), mb = med(2);
  const bgLum = 0.299 * mr + 0.587 * mg + 0.114 * mb;
  if (bgLum < 200) return null;

  const total = w * h;
  const visited = new Uint8Array(total);
  const bg = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isBg = (p) => {
    const i = p * 4;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const distSq = (r - mr) ** 2 + (g - mg) ** 2 + (b - mb) ** 2;
    const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
    const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
    const sat = maxC - minC;
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    return (distSq <= 1600 && sat <= 24) || (lum >= 224 && sat <= 16);
  };

  const seed = (x, y) => {
    const p = y * w + x;
    if (!visited[p]) {
      visited[p] = 1;
      if (isBg(p)) { bg[p] = 1; queue[tail++] = p; }
    }
  };
  for (let x = 0; x < w; x += 1) { seed(x, 0); seed(x, h - 1); }
  for (let y = 0; y < h; y += 1) { seed(0, y); seed(w - 1, y); }

  while (head < tail) {
    const p = queue[head++];
    const x = p % w;
    const y = (p - x) / w;
    if (x > 0 && !visited[p - 1]) { visited[p - 1] = 1; if (isBg(p - 1)) { bg[p - 1] = 1; queue[tail++] = p - 1; } }
    if (x < w - 1 && !visited[p + 1]) { visited[p + 1] = 1; if (isBg(p + 1)) { bg[p + 1] = 1; queue[tail++] = p + 1; } }
    if (y > 0 && !visited[p - w]) { visited[p - w] = 1; if (isBg(p - w)) { bg[p - w] = 1; queue[tail++] = p - w; } }
    if (y < h - 1 && !visited[p + w]) { visited[p + w] = 1; if (isBg(p + w)) { bg[p + w] = 1; queue[tail++] = p + w; } }
  }

  let minX = w, maxX = -1, minY = h, maxY = -1;
  for (let y = 0; y < h; y += 1) {
    const row = y * w;
    for (let x = 0; x < w; x += 1) {
      const p = row + x;
      if (bg[p]) {
        data[p * 4 + 3] = 0;
      } else if (crop) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  // Soften 1px anti-aliased white border halo
  for (let y = 1; y < h - 1; y += 1) {
    for (let x = 1; x < w - 1; x += 1) {
      const p = y * w + x;
      if (bg[p]) continue;
      const adj = bg[p - 1] + bg[p + 1] + bg[p - w] + bg[p + w];
      if (!adj) continue;
      const i = p * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const sat = Math.max(r, g, b) - Math.min(r, g, b);
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (lum > 205 && sat < 26) data[i + 3] = 48;
      else if (lum > 170 && sat < 24 && adj >= 2) {
        data[i + 3] = 136;
        data[i] = Math.round(r * 0.72);
        data[i + 1] = Math.round(g * 0.72);
        data[i + 2] = Math.round(b * 0.72);
      }
    }
  }
  ctx.putImageData(imageData, 0, 0);

  if (!crop && !rotateHorizontal) return canvas.toDataURL('image/png');
  if (maxX <= minX || maxY <= minY) return null;

  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;
  const pad = 12;
  const out = document.createElement('canvas');

  if (rotateHorizontal && ch > cw) {
    out.width = ch + pad * 2;
    out.height = cw + pad * 2;
    const octx = out.getContext('2d');
    if (!octx) return null;
    octx.translate(out.width / 2, out.height / 2);
    octx.rotate(Math.PI / 2);
    octx.drawImage(canvas, minX, minY, cw, ch, -cw / 2, -ch / 2, cw, ch);
  } else {
    out.width = cw + pad * 2;
    out.height = ch + pad * 2;
    const octx = out.getContext('2d');
    if (!octx) return null;
    octx.drawImage(canvas, minX, minY, cw, ch, pad, pad, cw, ch);
  }

  return out.toDataURL('image/png');
}

export function useSmartCutout(candidates, options = {}) {
  const { rotateHorizontal = false, crop = false, maxDim = 900 } = options;
  const list = Array.isArray(candidates) ? candidates.filter(Boolean) : [candidates].filter(Boolean);
  const key = `${list.join('|')}|r:${rotateHorizontal}|c:${crop}|m:${maxDim}`;

  const [src, setSrc] = useState(() => cutoutCache.get(key) || '');

  useEffect(() => {
    if (cutoutCache.has(key)) {
      setSrc(cutoutCache.get(key));
      return undefined;
    }

    let active = true;
    const tryLoad = (url) =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          let result = url;
          if (!url.toLowerCase().endsWith('.png')) {
            try {
              const cleaned = stripWhiteBackdrop(img, { rotateHorizontal, crop, maxDim });
              if (cleaned) result = cleaned;
            } catch (err) {
              console.warn('Cutout canvas failed for', url, err);
            }
          }
          resolve(result);
        };
        img.onerror = () => reject(new Error(`Failed to load ${url}`));
        img.src = url;
      });

    (async () => {
      for (const url of list) {
        try {
          const resolved = await tryLoad(url);
          cutoutCache.set(key, resolved);
          if (active) {
            setSrc(resolved);
            return;
          }
        } catch {
          // Try next fallback candidate
        }
      }
    })();

    return () => { active = false; };
  }, [key]);

  return src;
}