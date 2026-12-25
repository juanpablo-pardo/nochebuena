import { RefObject, useEffect, useState } from 'react';

export interface AutoFitOptions {
  /** Espacio vertical extra por cada personaje (nombre sobresaliente, pill de puntos, pistas, etc.) */
  extraHeight?: number;
  minSize?: number;
  maxSize?: number;
  gapX?: number;
  gapY?: number;
}

export interface AutoFitResult {
  avatarSize: number;
  cols: number;
  nameFontSize: number;
  nameMarginTop: number;
  rowMaxWidth: number;
  gapX: number;
  gapY: number;
}

/**
 * Calcula dinámicamente el tamaño MÁXIMO posible de los avatares para que
 * TODOS los personajes quepan en el contenedor visible sin recortarse,
 * independientemente de la resolución, zoom/DPI o número de jugadores.
 */
export function useAutoFitGrid(
  containerRef: RefObject<HTMLElement | null>,
  itemCount: number,
  options: AutoFitOptions = {}
): AutoFitResult {
  const {
    extraHeight = 28,
    minSize = 64,
    maxSize = 320,
    gapX = 18,
    gapY = 12,
  } = options;

  const [box, setBox] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      setBox((prev) =>
        Math.abs(prev.w - w) > 2 || Math.abs(prev.h - h) > 2 ? { w, h } : prev
      );
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [containerRef, itemCount]);

  const count = Math.max(1, itemCount);

  if (box.w <= 20 || box.h <= 20) {
    const fallback = count <= 4 ? 220 : count <= 9 ? 165 : count <= 14 ? 130 : 105;
    const cols = count <= 4 ? count : Math.ceil(count / (count <= 10 ? 2 : 3));
    return {
      avatarSize: fallback,
      cols,
      nameFontSize: Math.max(18, Math.min(54, Math.round(fallback * 0.21))),
      nameMarginTop: -Math.round(fallback * 0.17),
      rowMaxWidth: cols * (fallback + gapX) + 12,
      gapX,
      gapY,
    };
  }

  // Margen interior de seguridad para sombras 3D y rebotes
  const usableW = Math.max(120, box.w - 16);
  const usableH = Math.max(100, box.h - 16);

  let bestSize = minSize;
  let bestCols = count;

  for (let rows = 1; rows <= count; rows++) {
    const cols = Math.ceil(count / rows);
    const maxW = (usableW - (cols - 1) * gapX) / cols;
    const maxH = (usableH - (rows - 1) * gapY) / rows - extraHeight;
    const candidate = Math.floor(Math.min(maxW, maxH));
    if (candidate > bestSize) {
      bestSize = candidate;
      bestCols = cols;
    }
  }

  const avatarSize = Math.max(minSize, Math.min(maxSize, bestSize));
  const nameFontSize = Math.max(16, Math.min(56, Math.round(avatarSize * 0.21)));
  const nameMarginTop = -Math.round(avatarSize * 0.17);
  // Limita el ancho de fila a bestCols para que las filas queden equilibradas (ej. 5+4 en vez de 8+1)
  const rowMaxWidth = Math.min(usableW, bestCols * (avatarSize + gapX) + 16);

  return {
    avatarSize,
    cols: bestCols,
    nameFontSize,
    nameMarginTop,
    rowMaxWidth,
    gapX,
    gapY,
  };
}
