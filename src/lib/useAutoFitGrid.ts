import { RefObject, useEffect, useRef, useState } from 'react';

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
  cellWidth: number;
  cols: number;
  rows: number;
  nameFontSize: number;
  nameMarginTop: number;
  rowMaxWidth: number;
  gapX: number;
  gapY: number;
}

/**
 * Calcula dinámicamente el tamaño MÁXIMO posible de los avatares y el reparto
 * exacto en filas/columnas para que TODOS los personajes quepan sin recortarse
 * y sin saltos de fila inesperados, sea cual sea la resolución o número de jugadores.
 */
export function useAutoFitGrid(
  containerRef: RefObject<HTMLElement | null>,
  itemCount: number,
  options: AutoFitOptions = {}
): AutoFitResult {
  const {
    extraHeight = 36,
    minSize = 56,
    maxSize = 340,
    gapX = 14,
    gapY = 10,
  } = options;

  const [box, setBox] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const observedElRef = useRef<HTMLElement | null>(null);
  const roRef = useRef<ResizeObserver | null>(null);

  // Reengancha automáticamente el ResizeObserver si el contenedor se desmonta y vuelve a montar
  // (por ejemplo al cambiar de fase o volver del juego a la lobby con el mismo número de jugadores).
  useEffect(() => {
    const el = containerRef.current;
    if (el === observedElRef.current) {
      if (el) {
        const w = el.clientWidth;
        const h = el.clientHeight;
        if (w > 20 && h > 20) {
          setBox((prev) =>
            Math.abs(prev.w - w) > 2 || Math.abs(prev.h - h) > 2 ? { w, h } : prev
          );
        }
      }
      return;
    }

    if (roRef.current) {
      roRef.current.disconnect();
      roRef.current = null;
    }
    observedElRef.current = el;

    if (!el) return;

    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w > 20 && h > 20) {
        setBox((prev) =>
          Math.abs(prev.w - w) > 2 || Math.abs(prev.h - h) > 2 ? { w, h } : prev
        );
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    roRef.current = ro;
  });

  useEffect(() => {
    const onResize = () => {
      const el = observedElRef.current;
      if (!el) return;
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w > 20 && h > 20) {
        setBox((prev) =>
          Math.abs(prev.w - w) > 2 || Math.abs(prev.h - h) > 2 ? { w, h } : prev
        );
      }
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      if (roRef.current) {
        roRef.current.disconnect();
        roRef.current = null;
      }
      observedElRef.current = null;
    };
  }, []);

  const count = Math.max(1, itemCount);

  if (box.w <= 20 || box.h <= 20) {
    const fallback = count <= 4 ? 220 : count <= 9 ? 170 : count <= 14 ? 125 : 96;
    const rows = count <= 4 ? 1 : count <= 10 ? 2 : 3;
    const cols = Math.ceil(count / rows);
    const cellWidth = fallback + 6;
    return {
      avatarSize: fallback,
      cellWidth,
      cols,
      rows,
      nameFontSize: Math.max(16, Math.min(54, Math.round(fallback * 0.2))),
      nameMarginTop: -Math.round(fallback * 0.16),
      rowMaxWidth: cols * cellWidth + (cols - 1) * gapX + 4,
      gapX,
      gapY,
    };
  }

  // Margen mínimo real para maximizar el tamaño de los avatares sin recortar
  const usableW = Math.max(120, box.w - 4);
  const usableH = Math.max(100, box.h - 4);
  const cellPadX = 4; // holgura horizontal para texto 3D inclinado

  let bestSize = 0;
  let bestCols = count;
  let bestRows = 1;

  for (let rows = 1; rows <= count; rows++) {
    const cols = Math.ceil(count / rows);
    const maxCellW = (usableW - (cols - 1) * gapX) / cols;
    const maxAvatarFromW = maxCellW - cellPadX;

    // Altura real de cada celda = avatarSize * 1.02 + extraHeight
    const maxCellH = (usableH - (rows - 1) * gapY) / rows;
    const maxAvatarFromH = (maxCellH - extraHeight) / 1.02;

    const candidate = Math.floor(Math.min(maxAvatarFromW, maxAvatarFromH));
    if (candidate > bestSize) {
      bestSize = candidate;
      bestCols = cols;
      bestRows = rows;
    }
  }

  const safeFloor = Math.min(minSize, Math.max(40, bestSize));
  const avatarSize = Math.max(safeFloor, Math.min(maxSize, bestSize));
  const cellWidth = Math.floor(
    Math.min(avatarSize + cellPadX, (usableW - (bestCols - 1) * gapX) / bestCols)
  );
  const nameFontSize = Math.max(15, Math.min(56, Math.round(avatarSize * 0.2)));
  const nameMarginTop = -Math.round(avatarSize * 0.16);

  // Ancho exacto para bestCols celdas: garantiza que NUNCA salte a bestRows + 1 filas
  const rowMaxWidth = bestCols * cellWidth + (bestCols - 1) * gapX + 2;

  return {
    avatarSize,
    cellWidth,
    cols: bestCols,
    rows: bestRows,
    nameFontSize,
    nameMarginTop,
    rowMaxWidth,
    gapX,
    gapY,
  };
}
