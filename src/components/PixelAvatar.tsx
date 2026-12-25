import React, { useEffect, useState } from 'react';
import { FAMILY_CHARACTERS } from '../config/family';
import { getTintedAvatarUrl } from '../lib/kimonoTint';

interface PixelAvatarProps {
  name: string;
  avatarUrl?: string;
  characterId?: string;
  color?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'hero';
  /** Tamaño exacto en píxeles (usado por auto-fit en pantallas TV para maximizar avatares) */
  pixelSize?: number;
  variant?: 'card' | 'slant' | 'hero';
  /** Si es true (por defecto), recolorea selectivamente el kimono/cinta rojo al color elegido */
  tintKimono?: boolean;
  crown?: boolean;
  ko?: boolean;
  impostorBadge?: boolean;
  readyBadge?: boolean;
  bounce?: boolean;
  aura?: boolean;
}

// CSS handles fluid sizing (.avatar-size-*) in arcade.css so avatars scale with viewport height & width

interface AnimeHeroStyle {
  bg1: string;
  bg2: string;
  aura: string;
  skin: string;
  skinShade: string;
  hair: string;
  hairHi: string;
  outfit: string;
  accent: string;
  hairType: 'spiky' | 'flowing' | 'bun' | 'short' | 'slick' | 'bob';
  glasses?: boolean;
  scarf?: boolean;
  santaHat?: boolean;
  mustache?: boolean;
  expression: 'smirk' | 'fierce' | 'cheer' | 'cool';
}

const ANIME_PRESETS: AnimeHeroStyle[] = [
  { bg1: '#3a0a24', bg2: '#0c0818', aura: '#ff2e63', skin: '#f9d2b4', skinShade: '#e3ac88', hair: '#4a1d12', hairHi: '#8a3e28', outfit: '#ff2e63', accent: '#ffcc33', hairType: 'flowing', santaHat: true, expression: 'fierce' },
  { bg1: '#072a45', bg2: '#050b18', aura: '#00d9ff', skin: '#f2c6a4', skinShade: '#d89f78', hair: '#1c2436', hairHi: '#42567d', outfit: '#00a8e8', accent: '#ff9900', hairType: 'spiky', glasses: true, mustache: true, expression: 'cool' },
  { bg1: '#3d2605', bg2: '#0d0914', aura: '#ffb703', skin: '#f7d2ba', skinShade: '#ddb093', hair: '#e2e8f0', hairHi: '#ffffff', outfit: '#ffb703', accent: '#ff2a55', hairType: 'bun', glasses: true, scarf: true, expression: 'cheer' },
  { bg1: '#07332a', bg2: '#050b16', aura: '#00f5a0', skin: '#efc3a0', skinShade: '#d49d76', hair: '#cbd5e1', hairHi: '#f8fafc', outfit: '#00c885', accent: '#ffcc33', hairType: 'slick', mustache: true, scarf: true, expression: 'smirk' },
  { bg1: '#270d47', bg2: '#070717', aura: '#9d4edd', skin: '#f6cca9', skinShade: '#dca47e', hair: '#181826', hairHi: '#5a4391', outfit: '#7b2cbf', accent: '#00d9ff', hairType: 'spiky', expression: 'fierce' },
  { bg1: '#421709', bg2: '#0c0714', aura: '#ff6b35', skin: '#fbd5b8', skinShade: '#e3ae88', hair: '#c85a17', hairHi: '#ff9b42', outfit: '#ff5100', accent: '#ffe66d', hairType: 'flowing', expression: 'smirk' },
  { bg1: '#053338', bg2: '#050b18', aura: '#00f5d4', skin: '#f0c09d', skinShade: '#d49a74', hair: '#3b281c', hairHi: '#75533e', outfit: '#00bbf9', accent: '#ff2e63', hairType: 'short', mustache: true, expression: 'cheer' },
  { bg1: '#45082e', bg2: '#0b0717', aura: '#f72585', skin: '#f9d2b5', skinShade: '#dfa985', hair: '#6b1433', hairHi: '#c9386b', outfit: '#d90429', accent: '#ffcc33', hairType: 'bob', glasses: true, expression: 'cool' },
  { bg1: '#3b2f06', bg2: '#080b18', aura: '#ffd60a', skin: '#f4c7a4', skinShade: '#d9a07a', hair: '#211c1a', hairHi: '#594e48', outfit: '#ff9f1c', accent: '#00d9ff', hairType: 'spiky', santaHat: true, expression: 'smirk' },
  { bg1: '#2e0b42', bg2: '#080717', aura: '#b5179e', skin: '#fbd8bc', skinShade: '#e3b28e', hair: '#3d1d14', hairHi: '#854634', outfit: '#b5179e', accent: '#00f5d4', hairType: 'flowing', scarf: true, expression: 'cheer' },
  { bg1: '#07224a', bg2: '#040917', aura: '#3a86ff', skin: '#f1c4a0', skinShade: '#d69d76', hair: '#4a3321', hairHi: '#876246', outfit: '#2563eb', accent: '#ffcc33', hairType: 'slick', glasses: true, expression: 'cool' },
  { bg1: '#421605', bg2: '#0a0817', aura: '#fb5607', skin: '#f8d0b2', skinShade: '#dea883', hair: '#1d1b24', hairHi: '#4a455c', outfit: '#fb5607', accent: '#00f5a0', hairType: 'bob', expression: 'fierce' },
];

function getPresetIndex(characterId?: string, name?: string): number {
  const found = FAMILY_CHARACTERS.find((c) => c.id === characterId);
  if (found) return found.pixelPreset % ANIME_PRESETS.length;
  const seed = (characterId || name || 'x')
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return seed % ANIME_PRESETS.length;
}

const AnimeFallbackSvg: React.FC<{ presetIndex: number; uid: string; overrideColor?: string }> = ({
  presetIndex,
  uid,
  overrideColor,
}) => {
  const s = ANIME_PRESETS[presetIndex % ANIME_PRESETS.length];
  const outfitColor = overrideColor || s.outfit;
  const gradId = `bg_${uid}_${presetIndex}`;

  return (
    <svg viewBox="0 0 200 210" width="100%" height="100%" style={{ display: 'block' }}>
      <defs>
        <radialGradient id={gradId} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor={outfitColor} stopOpacity="0.45" />
          <stop offset="100%" stopColor={outfitColor} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="105" r="92" fill={`url(#${gradId})`} />
      <path d="M32 205 L52 155 Q100 138 148 155 L168 205 Z" fill={outfitColor} stroke="#050814" strokeWidth="4.5" />
      <polygon points="72,150 100,185 128,150 142,158 100,202 58,158" fill="#1d6f42" stroke="#050814" strokeWidth="3.5" />
      <path d="M84 128 L84 158 Q100 168 116 158 L116 128 Z" fill={s.skinShade} stroke="#050814" strokeWidth="3.5" />
      <path d="M58 76 Q58 44 100 44 Q142 44 142 76 L138 110 Q132 136 100 146 Q68 136 62 110 Z" fill={s.skin} stroke="#050814" strokeWidth="4" />
      <path d="M48 70 Q100 54 152 70 L150 84 Q100 70 50 84 Z" fill={outfitColor} stroke="#050814" strokeWidth="3.5" />
      <path d="M68 90 L89 94 L87 105 L70 103 Z" fill="#ffffff" stroke="#050814" strokeWidth="2.8" />
      <circle cx="80" cy="98" r="4.8" fill="#2c1d14" />
      <path d="M132 90 L111 94 L113 105 L130 103 Z" fill="#ffffff" stroke="#050814" strokeWidth="2.8" />
      <circle cx="120" cy="98" r="4.8" fill="#2c1d14" />
      <path d="M86 124 Q100 132 114 122" stroke="#050814" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      <path d="M46 72 Q46 28 100 24 Q154 28 154 72 L140 54 Q100 44 60 54 Z" fill={s.hair} stroke="#050814" strokeWidth="4" />
    </svg>
  );
};

export const PixelAvatar: React.FC<PixelAvatarProps> = ({
  name,
  avatarUrl,
  characterId,
  color = '#ff2a55',
  size = 'md',
  pixelSize,
  variant = 'card',
  tintKimono = true,
  crown,
  ko,
  impostorBadge,
  readyBadge,
  bounce,
  aura = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [resolvedSrc, setResolvedSrc] = useState<string>(() =>
    avatarUrl ? encodeURI(avatarUrl) : ''
  );

  useEffect(() => {
    setImgFailed(false);
    if (!avatarUrl) {
      setResolvedSrc('');
      return;
    }

    const encoded = encodeURI(avatarUrl);
    if (!tintKimono) {
      setResolvedSrc(encoded);
      return;
    }

    let cancelled = false;
    // Mostrar inmediatamente la imagen base mientras el shader de canvas (~15ms) termina
    setResolvedSrc((prev) => prev || encoded);

    void getTintedAvatarUrl(avatarUrl, color).then((tinted) => {
      if (!cancelled && tinted) {
        setResolvedSrc(tinted);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [avatarUrl, color, tintKimono]);

  const sizeClass = pixelSize ? '' : `avatar-size-${size}`;
  const inlineBox = pixelSize ? { width: pixelSize, height: pixelSize } : undefined;
  const presetIndex = getPresetIndex(characterId, name);
  const showImage = Boolean(avatarUrl) && Boolean(resolvedSrc) && !imgFailed;
  const effectiveColor = impostorBadge ? '#ff2a55' : color;

  return (
    <div
      className={`hero-avatar-shell ${sizeClass} ${bounce ? 'anim-float' : ''}`}
      style={
        {
          ...inlineBox,
          '--avatar-color': effectiveColor,
        } as React.CSSProperties
      }
    >
      {/* PERSONAJE RECORTADO SIN CAJA CUADRADA NI GLOW QUE LO TAPE */}
      <div
        className={`cutout-portrait ${sizeClass} ${variant === 'hero' ? 'cutout-hero' : ''}`}
        style={
          {
            ...inlineBox,
            '--avatar-color': effectiveColor,
            filter: ko
              ? 'grayscale(0.95) contrast(1.15) brightness(0.55) drop-shadow(0 6px 10px rgba(0,0,0,0.75))'
              : undefined,
          } as React.CSSProperties
        }
      >
        {showImage ? (
          <img
            src={resolvedSrc}
            alt={name}
            onError={() => setImgFailed(true)}
            loading="lazy"
          />
        ) : (
          <AnimeFallbackSvg
            presetIndex={presetIndex}
            uid={(characterId || name).replace(/\W/g, '')}
            overrideColor={effectiveColor}
          />
        )}
      </div>

      {crown && (
        <div
          style={{
            position: 'absolute',
            top: '-14%',
            left: '50%',
            transform: 'translateX(-50%) rotate(-6deg)',
            fontSize: pixelSize
              ? Math.max(18, Math.round(pixelSize * 0.24))
              : size === 'xs'
                ? 18
                : size === 'sm'
                  ? 22
                  : 'clamp(22px, 4.2vh, 48px)',
            zIndex: 20,
            pointerEvents: 'none',
            filter: 'drop-shadow(0 3px 0 #04070f)',
          }}
        >
          👑
        </div>
      )}

      {ko && (
        <div
          className="ko-badge font-comic"
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffcc33',
            fontSize: pixelSize
              ? Math.max(26, Math.round(pixelSize * 0.34))
              : size === 'xs'
                ? 24
                : 'clamp(30px, 6.2vh, 72px)',
            WebkitTextStroke: '2.5px #04070f',
            textShadow: '5px 5px 0 #ff2a55, 8px 8px 0 #04070f',
            zIndex: 20,
            pointerEvents: 'none',
          }}
        >
          K.O.!!
        </div>
      )}

      {impostorBadge && (
        <div
          className="comic-stamp"
          style={{
            position: 'absolute',
            bottom: -10,
            left: '50%',
            transform: 'translateX(-50%) rotate(-5deg) skewX(-8deg)',
            background: 'linear-gradient(135deg, #ff2a55, #b80028)',
            color: '#ffffff',
            fontSize: pixelSize
              ? Math.max(12, Math.round(pixelSize * 0.13))
              : size === 'xs' || size === 'sm'
                ? 12
                : 'clamp(14px, 2.2vh, 26px)',
            padding: '4px 16px',
            whiteSpace: 'nowrap',
            zIndex: 20,
          }}
        >
          ¡IMPOSTOR!
        </div>
      )}

      {readyBadge && (
        <div
          style={{
            position: 'absolute',
            top: 2,
            right: 2,
            width: 28,
            height: 28,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #52ffbe, #00b876)',
            color: '#032117',
            border: '2.5px solid #ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 900,
            fontSize: 15,
            zIndex: 20,
            boxShadow: '0 0 12px rgba(0,245,160,0.85), 2px 2px 0 #04070f',
          }}
        >
          ✓
        </div>
      )}
    </div>
  );
};
