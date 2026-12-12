import * as THREE from 'three';
import {
  DC_INNER_NUMS,
  DC_OUTER_NUMS,
  SPIN2WIN_SLICES,
  TC_INNER_NUMS,
  TC_MID_NUMS,
  TC_OUTER_NUMS,
} from '../utils/gameLogic';

/**
 * Ultra-vibrant, hot glossy rainbow Spin 2 Win 10-slice wheel texture (1024x1024 HD).
 * Slice 0 (number 4, electric purple) sits dead-center at 12 o'clock (-Math.PI/2).
 */
export function createSpin2WinFaceTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const cx = size / 2;
  const cy = size / 2;
  const outerR = size * 0.49;
  const innerR = size * 0.22;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, size, size);

  const sliceCount = SPIN2WIN_SLICES.length;
  const step = (Math.PI * 2) / sliceCount;

  SPIN2WIN_SLICES.forEach((slice, idx) => {
    const centerAngle = -Math.PI / 2 + idx * step;
    const startAngle = centerAngle - step / 2;
    const endAngle = centerAngle + step / 2;

    // Hot backlit candy-gloss radial gradient (bright glowing core -> pure vivid body -> crisp rich rim)
    const grad = ctx.createRadialGradient(cx, cy, innerR * 0.9, cx, cy, outerR);
    grad.addColorStop(0, shadeHex(slice.color, 26));
    grad.addColorStop(0.32, shadeHex(slice.color, 10));
    grad.addColorStop(0.75, slice.color);
    grad.addColorStop(0.95, shadeHex(slice.color, -10));
    grad.addColorStop(1, shadeHex(slice.color, -22));

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outerR, startAngle, endAngle);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Subtle inner glossy highlight streak along each wedge center
    const glossGrad = ctx.createRadialGradient(
      cx + Math.cos(centerAngle) * (size * 0.34),
      cy + Math.sin(centerAngle) * (size * 0.34),
      10,
      cx + Math.cos(centerAngle) * (size * 0.34),
      cy + Math.sin(centerAngle) * (size * 0.34),
      size * 0.14
    );
    glossGrad.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
    glossGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outerR - 6, startAngle, endAngle);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = glossGrad;
    ctx.fillRect(0, 0, size, size);
    ctx.restore();

    // Crisp black divider spoke with subtle bright hairline highlight
    ctx.strokeStyle = '#070a12';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(startAngle) * innerR, cy + Math.sin(startAngle) * innerR);
    ctx.lineTo(cx + Math.cos(startAngle) * outerR, cy + Math.sin(startAngle) * outerR);
    ctx.stroke();

    // Bold black casino digit with subtle crisp light halo for razor-sharp contrast
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(centerAngle + Math.PI / 2);

    const textY = -size * 0.375;
    ctx.font = '900 128px "Plus Jakarta Sans", "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.strokeText(String(slice.num), 0, textY);

    ctx.fillStyle = '#05070e';
    ctx.fillText(String(slice.num), 0, textY);
    ctx.restore();
  });

  // Outer glossy black + bright cyan-white trim ring
  ctx.strokeStyle = '#070a12';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR - 4, 0, Math.PI * 2);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Ultra-vibrant Double Chance Outer Electric Sky-Blue ANDAR Ring & Sunburst Gold-Yellow BAHAR Ring.
 */
export function createDoubleChanceRingTexture(
  variant: 'OUTER_ANDAR' | 'INNER_BAHAR',
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 1024;
  const cx = size / 2;
  const cy = size / 2;
  const outerR = size * 0.49;
  const innerR = variant === 'OUTER_ANDAR' ? size * 0.31 : size * 0.2;

  const nums = variant === 'OUTER_ANDAR' ? DC_OUTER_NUMS : DC_INNER_NUMS;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = variant === 'OUTER_ANDAR' ? '#009dff' : '#ffe800';
  ctx.fillRect(0, 0, size, size);

  const step = (Math.PI * 2) / nums.length;

  nums.forEach((num, idx) => {
    const centerAngle = -Math.PI / 2 + idx * step;
    const startAngle = centerAngle - step / 2;
    const endAngle = centerAngle + step / 2;

    const baseColor =
      variant === 'OUTER_ANDAR'
        ? idx % 2 === 0
          ? '#00b4ff'
          : '#0088f0'
        : idx % 2 === 0
        ? '#fff226'
        : '#ffd000';

    const grad = ctx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
    grad.addColorStop(0, shadeHex(baseColor, 18));
    grad.addColorStop(0.55, baseColor);
    grad.addColorStop(1, shadeHex(baseColor, -10));

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outerR, startAngle, endAngle);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Bright gold dividers on outer ring, warm bronze dividers on inner ring
    ctx.strokeStyle = variant === 'OUTER_ANDAR' ? '#fff066' : '#a15c00';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(startAngle) * innerR, cy + Math.sin(startAngle) * innerR);
    ctx.lineTo(cx + Math.cos(startAngle) * outerR, cy + Math.sin(startAngle) * outerR);
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(centerAngle + Math.PI / 2);
    const textY = variant === 'OUTER_ANDAR' ? -size * 0.415 : -size * 0.355;
    ctx.font =
      variant === 'OUTER_ANDAR'
        ? '900 108px "Plus Jakarta Sans", sans-serif'
        : '900 112px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (variant === 'OUTER_ANDAR') {
      ctx.fillStyle = 'rgba(0, 28, 70, 0.45)';
      ctx.fillText(String(num), 3, textY + 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(String(num), 0, textY);
    } else {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.fillText(String(num), 2, textY + 2);
      ctx.fillStyle = '#0f172a';
      ctx.fillText(String(num), 0, textY);
    }
    ctx.restore();
  });

  ctx.strokeStyle = variant === 'OUTER_ANDAR' ? '#ffe600' : '#b45309';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR - 3, 0, Math.PI * 2);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Exact Photo 2 Triple Chance 3-Ring Concentric Wheel Textures:
 * - OUTER_RED (vivid crimson-red ring)
 * - MID_GREEN (vibrant emerald-neon green ring)
 * - INNER_LAVENDER (bright white-lavender ring)
 */
export function createTripleChanceRingTexture(
  variant: 'OUTER_RED' | 'MID_GREEN' | 'INNER_LAVENDER',
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 1024;
  const cx = size / 2;
  const cy = size / 2;
  const outerR = size * 0.49;
  const innerR =
    variant === 'OUTER_RED' ? size * 0.35 : variant === 'MID_GREEN' ? size * 0.28 : size * 0.22;

  const nums =
    variant === 'OUTER_RED'
      ? TC_OUTER_NUMS
      : variant === 'MID_GREEN'
      ? TC_MID_NUMS
      : TC_INNER_NUMS;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const fallbackBg =
    variant === 'OUTER_RED' ? '#e11d48' : variant === 'MID_GREEN' ? '#00e65b' : '#f3e8ff';
  ctx.fillStyle = fallbackBg;
  ctx.fillRect(0, 0, size, size);

  const step = (Math.PI * 2) / nums.length;

  nums.forEach((num, idx) => {
    const centerAngle = -Math.PI / 2 + idx * step;
    const startAngle = centerAngle - step / 2;
    const endAngle = centerAngle + step / 2;

    const baseColor =
      variant === 'OUTER_RED'
        ? idx % 2 === 0
          ? '#f43f5e'
          : '#e11d48'
        : variant === 'MID_GREEN'
        ? idx % 2 === 0
          ? '#22ff7a'
          : '#00d957'
        : idx % 2 === 0
        ? '#ffffff'
        : '#e9d5ff';

    const grad = ctx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
    grad.addColorStop(0, shadeHex(baseColor, 14));
    grad.addColorStop(0.55, baseColor);
    grad.addColorStop(1, shadeHex(baseColor, -10));

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outerR, startAngle, endAngle);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle = variant === 'OUTER_RED' ? '#fde047' : '#0f172a';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(startAngle) * innerR, cy + Math.sin(startAngle) * innerR);
    ctx.lineTo(cx + Math.cos(startAngle) * outerR, cy + Math.sin(startAngle) * outerR);
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(centerAngle + Math.PI / 2);
    const textY =
      variant === 'OUTER_RED'
        ? -size * 0.435
        : variant === 'MID_GREEN'
        ? -size * 0.415
        : -size * 0.375;
    ctx.font =
      variant === 'OUTER_RED'
        ? '900 84px "Plus Jakarta Sans", sans-serif'
        : variant === 'MID_GREEN'
        ? '900 92px "Plus Jakarta Sans", sans-serif'
        : '900 100px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = variant === 'OUTER_RED' ? '#290308' : '#0b1120';
    ctx.fillText(String(num), 0, textY);
    ctx.restore();
  });

  ctx.strokeStyle = variant === 'OUTER_RED' ? '#facc15' : '#0f172a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR - 3, 0, Math.PI * 2);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Hot candy-apple glossy red center orb medallion (matching Screenshot 3 "4", Screenshot 1 "92", Photo 2 "799").
 */
export function drawCenterMedallionCanvas(
  canvas: HTMLCanvasElement,
  valueText: string,
  _subText: string,
  accentGold = false
) {
  const ctx = canvas.getContext('2d')!;
  const s = canvas.width;
  const cx = s / 2;
  const cy = s / 2;

  // Blazing ruby-crimson candy sphere gradient
  const grad = ctx.createRadialGradient(cx * 0.72, cy * 0.56, s * 0.03, cx, cy, s * 0.5);
  if (accentGold) {
    grad.addColorStop(0, '#ff9e9e');
    grad.addColorStop(0.28, '#ff1f1f');
    grad.addColorStop(0.72, '#d10808');
    grad.addColorStop(1, '#6b0000');
  } else {
    grad.addColorStop(0, '#ff8f8f');
    grad.addColorStop(0.3, '#f71616');
    grad.addColorStop(0.74, '#be0707');
    grad.addColorStop(1, '#5e0000');
  }

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, s, s);

  // Hot glass specular top highlight dome
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx * 0.96, cy * 0.36, s * 0.32, s * 0.16, -0.1, 0, Math.PI * 2);
  const shine = ctx.createLinearGradient(0, cy * 0.16, 0, cy * 0.58);
  shine.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
  shine.addColorStop(0.55, 'rgba(255, 255, 255, 0.22)');
  shine.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = shine;
  ctx.fill();
  ctx.restore();

  // Bottom warm fiery bounce glow
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, s * 0.45, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = 'rgba(255, 160, 60, 0.42)';
  ctx.lineWidth = 18;
  ctx.stroke();
  ctx.restore();

  // Bright gold ring border
  ctx.strokeStyle = '#ffdf2b';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.arc(cx, cy, s * 0.465, 0, Math.PI * 2);
  ctx.stroke();

  // Huge bold white-outlined hot red numeral matching all 3 wheel games
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fontSize = valueText.length >= 3 ? 202 : valueText.length === 2 ? 256 : 330;
  ctx.font = `900 ${fontSize}px "Barlow Condensed", Impact, sans-serif`;

  ctx.fillStyle = 'rgba(40, 0, 0, 0.55)';
  ctx.fillText(valueText, cx + 6, cy + 16);

  ctx.lineWidth = valueText.length >= 3 ? 18 : 24;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#ffffff';
  ctx.strokeText(valueText, cx, cy + 8);

  ctx.fillStyle = valueText.length >= 3 ? '#ffffff' : '#e60909';
  ctx.fillText(valueText, cx, cy + 8);
}

/**
 * Rich warm honey-oak wood texture for Double Chance outer wooden rim (exact Screenshot 1).
 */
export function createMahoganyTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const base = ctx.createLinearGradient(0, 0, 0, h);
  base.addColorStop(0, '#a8601e');
  base.addColorStop(0.5, '#c97a2b');
  base.addColorStop(1, '#753c0e');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 65; i++) {
    const y = (i / 65) * h;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(65, 28, 4, 0.34)' : 'rgba(255, 200, 120, 0.25)';
    ctx.lineWidth = 1.5 + (i % 3);
    ctx.beginPath();
    for (let x = 0; x <= w; x += 24) {
      const wave = Math.sin(x * 0.03 + i * 0.7) * 4;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.25,
    size / 2,
    size / 2,
    size * 0.49
  );
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.7, 'rgba(0, 0, 0, 0.38)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function shadeHex(hex: string, percent: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const r = Math.min(255, Math.max(0, (num >> 16) + amt));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amt));
  const b = Math.min(255, Math.max(0, (num & 0x0000ff) + amt));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}
