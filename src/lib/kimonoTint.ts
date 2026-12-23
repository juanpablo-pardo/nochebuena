/**
 * Motor de cambio de color selectivo para kimonos y cintas rojas en PNG transparente.
 * Usa crecimiento de regiones por histéresis (semillas carmesí estrictas + BFS acotado
 * + relleno de brillos interiores + suavizado de borde) para teñir el 100% del kimono
 * y la cinta sin tocar jamás la piel, el pelo, las vendas blancas ni las hojas verdes.
 */

export interface OutfitColorOption {
  id: string;
  name: string;
  hex: string;
  /** Si es true, conserva el rojo original sin reprocesar */
  isOriginal?: boolean;
  /** Modo de recoloreado: tono normal, negro ninja o blanco maestro */
  mode: 'hue' | 'black' | 'white';
  /** Tono destino en grados HSL (0-360) */
  targetHue: number;
  /** Multiplicador de saturación */
  satMult?: number;
  /** Ajuste de luminosidad */
  lightShift?: number;
}

export const OUTFIT_COLORS: OutfitColorOption[] = [
  { id: 'rojo', name: 'Rojo Clásico', hex: '#ff2a55', isOriginal: true, mode: 'hue', targetHue: 0 },
  { id: 'azul', name: 'Azul Rayo', hex: '#00b4ff', mode: 'hue', targetHue: 205, satMult: 1.05, lightShift: 0.02 },
  { id: 'naranja', name: 'Naranja Goku', hex: '#ff7300', mode: 'hue', targetHue: 27, satMult: 1.12, lightShift: 0.04 },
  { id: 'verde', name: 'Verde Esmeralda', hex: '#00d97e', mode: 'hue', targetHue: 148, satMult: 0.96, lightShift: -0.02 },
  { id: 'morado', name: 'Morado Sombra', hex: '#a855f7', mode: 'hue', targetHue: 274, satMult: 0.95, lightShift: 0.02 },
  { id: 'dorado', name: 'Dorado Saiyajin', hex: '#ffcc00', mode: 'hue', targetHue: 45, satMult: 1.15, lightShift: 0.08 },
  { id: 'rosa', name: 'Rosa Neón', hex: '#ff3ec9', mode: 'hue', targetHue: 320, satMult: 1.02, lightShift: 0.03 },
  { id: 'negro', name: 'Negro Ninja', hex: '#3e475e', mode: 'black', targetHue: 222, satMult: 0.16, lightShift: -0.26 },
  { id: 'blanco', name: 'Blanco Maestro', hex: '#e6f2ff', mode: 'white', targetHue: 210, satMult: 0.08, lightShift: 0.36 },
];

export function findOutfitByHex(hex?: string): OutfitColorOption {
  if (!hex) return OUTFIT_COLORS[0];
  const clean = hex.trim().toLowerCase();
  return OUTFIT_COLORS.find((o) => o.hex.toLowerCase() === clean) || OUTFIT_COLORS[0];
}

// Caché en memoria: `${encodedSrc}|${outfitId}` -> objectURL / dataURL
const tintedCache = new Map<string, string>();
const inFlightCache = new Map<string, Promise<string>>();

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hn = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = l - c / 2;
  let r1 = 0;
  let g1 = 0;
  let b1 = 0;
  if (hn < 60) [r1, g1, b1] = [c, x, 0];
  else if (hn < 120) [r1, g1, b1] = [x, c, 0];
  else if (hn < 180) [r1, g1, b1] = [0, c, x];
  else if (hn < 240) [r1, g1, b1] = [0, x, c];
  else if (hn < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];

  return [
    Math.round(Math.max(0, Math.min(255, (r1 + m) * 255))),
    Math.round(Math.max(0, Math.min(255, (g1 + m) * 255))),
    Math.round(Math.max(0, Math.min(255, (b1 + m) * 255))),
  ];
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = src;
  });
}

/**
 * Devuelve una URL lista para <img src=... /> con el kimono y cinta recoloreados.
 */
export async function getTintedAvatarUrl(
  rawUrl: string,
  outfitHex?: string
): Promise<string> {
  if (!rawUrl) return '';
  const encodedSrc = encodeURI(rawUrl);
  const outfit = findOutfitByHex(outfitHex);

  if (outfit.isOriginal) {
    return encodedSrc;
  }

  const cacheKey = `${encodedSrc}|${outfit.id}`;
  const cached = tintedCache.get(cacheKey);
  if (cached) return cached;

  const existingPromise = inFlightCache.get(cacheKey);
  if (existingPromise) return existingPromise;

  const task = (async () => {
    const img = await loadImage(encodedSrc);
    const maxDim = 540;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 540, img.naturalHeight || 540));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return encodedSrc;

    ctx.drawImage(img, 0, 0, w, h);
    const imageData = ctx.getImageData(0, 0, w, h);
    const data = imageData.data;

    const total = w * h;
    const cloth = new Uint8Array(total);
    const mask = new Float32Array(total);
    const queue = new Int32Array(total);
    const depth = new Uint8Array(total);
    let qHead = 0;
    let qTail = 0;

    // 1) Clasificar semillas estrictas de rojo kimono/cinta vs píxeles de tela adyacentes
    for (let p = 0; p < total; p++) {
      const i = p * 4;
      const a = data[i + 3];
      if (a < 14) continue;

      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      if (r <= g + 26 || r <= b + 26) continue;

      const max = r;
      const min = g < b ? g : b;
      const d = max - min;
      if (d <= 0) continue;

      const hsvS = d / max;
      const hue = ((60 * ((g - b) / d)) + 360) % 360;
      const gr = g / max;
      const br = b / max;
      const lum = (max + min) / 510;
      let dist = Math.abs(hue - 2.5);
      if (dist > 180) dist = 360 - dist;

      // Semilla carmesí inequívoca (0% piel, 0% orejas/nudillos/mejillas)
      const isSeed =
        dist <= 10.0 &&
        gr <= 0.38 &&
        hsvS >= 0.63 &&
        r - g >= 96 &&
        lum >= 0.14;

      if (isSeed) {
        cloth[p] = 1;
        mask[p] = 1;
        depth[p] = 0;
        queue[qTail++] = p;
        continue;
      }

      // Brillos bermellón y pliegues burdeos dentro de la tela (rechaza piel y pelo)
      const isLitHighlight =
        (hue <= 18.5 || hue >= 344.0) &&
        gr <= 0.49 &&
        br <= 0.42 &&
        hsvS >= 0.54 &&
        r - g >= 74;

      const isDarkFold =
        (hue <= 13.5 || hue >= 340.0) &&
        max >= 58 &&
        gr <= 0.47 &&
        br <= 0.47 &&
        hsvS >= 0.48 &&
        r - g >= 34;

      if (isLitHighlight || isDarkFold) {
        cloth[p] = 1;
      }
    }

    // 2) Crecimiento de regiones BFS 4-conectado acotado (el contorno negro bloquea cualquier fuga)
    const maxDepth = 24;
    while (qHead < qTail) {
      const cur = queue[qHead++];
      const cd = depth[cur];
      if (cd >= maxDepth) continue;
      const cx = cur % w;
      const cy = (cur - cx) / w;

      if (cx > 0) {
        const nb = cur - 1;
        if (cloth[nb] === 1 && mask[nb] === 0) {
          mask[nb] = 1;
          depth[nb] = cd + 1;
          queue[qTail++] = nb;
        }
      }
      if (cx + 1 < w) {
        const nb = cur + 1;
        if (cloth[nb] === 1 && mask[nb] === 0) {
          mask[nb] = 1;
          depth[nb] = cd + 1;
          queue[qTail++] = nb;
        }
      }
      if (cy > 0) {
        const nb = cur - w;
        if (cloth[nb] === 1 && mask[nb] === 0) {
          mask[nb] = 1;
          depth[nb] = cd + 1;
          queue[qTail++] = nb;
        }
      }
      if (cy + 1 < h) {
        const nb = cur + w;
        if (cloth[nb] === 1 && mask[nb] === 0) {
          mask[nb] = 1;
          depth[nb] = cd + 1;
          queue[qTail++] = nb;
        }
      }
    }

    // 3) Relleno de micro-brillos anaranjados rodeados completamente por tela del kimono
    for (let pass = 0; pass < 2; pass++) {
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const p = y * w + x;
          if (mask[p] > 0.5) continue;
          const neighbors8 =
            mask[p - 1] +
            mask[p + 1] +
            mask[p - w] +
            mask[p + w] +
            mask[p - w - 1] +
            mask[p - w + 1] +
            mask[p + w - 1] +
            mask[p + w + 1];
          if (neighbors8 >= 5) {
            const i = p * 4;
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            if (r > g + 35 && r > b + 35 && g / Math.max(1, r) <= 0.6) {
              mask[p] = 1;
            }
          }
        }
      }
    }

    // 4) Suavizado suave de 1px solo sobre bordes rojizos anti-aliased
    const smoothMask = new Float32Array(total);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const p = y * w + x;
        if (mask[p] > 0.5) {
          smoothMask[p] = 1;
        } else {
          const nSum = mask[p - 1] + mask[p + 1] + mask[p - w] + mask[p + w];
          if (nSum > 0) {
            const i = p * 4;
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            if (r > g + 26 && r > b + 26 && g / Math.max(1, r) <= 0.52) {
              smoothMask[p] = Math.min(1, nSum * 0.42);
            }
          }
        }
      }
    }

    // 5) Aplicar modulación de color conservando sombras y volumen original del kimono
    for (let p = 0; p < total; p++) {
      const weight = smoothMask[p];
      if (weight <= 0.01) continue;

      const i = p * 4;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const d = max - min;
      if (d <= 0) continue;

      const light = (max + min) / 510;
      const sat = light > 0.5 ? d / (510 - max - min) : d / (max + min);
      const hue = ((60 * ((g - b) / d)) + 360) % 360;

      let newH = outfit.targetHue;
      let newS = Math.min(1, sat * (outfit.satMult ?? 1));
      let newL = Math.max(0.05, Math.min(0.95, light + (outfit.lightShift ?? 0)));

      if (outfit.mode === 'hue') {
        const offset = hue > 180 ? hue - 360 : hue;
        newH = (outfit.targetHue + offset * 0.45 + 360) % 360;
      } else if (outfit.mode === 'black') {
        newS = sat * 0.14;
        newL = Math.max(0.07, light * 0.44);
      } else if (outfit.mode === 'white') {
        newS = sat * 0.08;
        newL = Math.min(0.94, 0.56 + light * 0.52);
      }

      const [nr, ng, nb] = hslToRgb(newH, newS, newL);
      data[i] = Math.round(r + (nr - r) * weight);
      data[i + 1] = Math.round(g + (ng - g) * weight);
      data[i + 2] = Math.round(b + (nb - b) * weight);
    }

    ctx.putImageData(imageData, 0, 0);

    const resultUrl = await new Promise<string>((resolve) => {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(URL.createObjectURL(blob));
          } else {
            resolve(canvas.toDataURL('image/png'));
          }
        },
        'image/webp',
        0.92
      );
    });

    tintedCache.set(cacheKey, resultUrl);
    inFlightCache.delete(cacheKey);
    return resultUrl;
  })().catch(() => {
    inFlightCache.delete(cacheKey);
    return encodedSrc;
  });

  inFlightCache.set(cacheKey, task);
  return task;
}
