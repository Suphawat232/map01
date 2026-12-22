import * as THREE from 'three';

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeat?: [number, number]
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createGrassTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 512);
  ctx.fillStyle = '#78c957';
  ctx.fillRect(0, 0, 512, 512);

  // Gentle diagonal sunlit meadow stripes
  ctx.fillStyle = 'rgba(255, 255, 220, 0.05)';
  for (let i = -512; i < 1024; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 32, 0);
    ctx.lineTo(i + 288, 512);
    ctx.lineTo(i + 256, 512);
    ctx.closePath();
    ctx.fill();
  }

  // Soft dappled clover/grass patches
  const shades = ['#6ebf4e', '#84d161', '#65b447', '#8fd669', '#74c254'];
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = shades[i % shades.length];
    const x = (i * 97) % 512;
    const y = (i * 151) % 512;
    const r = 6 + (i % 15);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Delicate tiny daisy specks in meadow
  for (let i = 0; i < 42; i++) {
    const x = (i * 173 + 29) % 512;
    const y = (i * 227 + 61) % 512;
    ctx.fillStyle = i % 3 === 0 ? '#fef9c3' : '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  return finalizeTexture(canvas, maxAnisotropy, [10, 10]);
}

export function createDirtPathTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#d4a36e';
  ctx.fillRect(0, 0, 256, 256);

  // Soft warm sandy borders
  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, '#b58450');
  grad.addColorStop(0.18, '#dca973');
  grad.addColorStop(0.5, '#e6be8c');
  grad.addColorStop(0.82, '#dca973');
  grad.addColorStop(1, '#b58450');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Rounded stepping cobbles
  const tones = ['#c8b59b', '#a8967f', '#dfd0b8', '#b89f82'];
  for (let i = 0; i < 42; i++) {
    ctx.fillStyle = tones[i % tones.length];
    const x = 36 + ((i * 73) % 184);
    const y = (i * 59) % 256;
    ctx.beginPath();
    ctx.ellipse(x, y, 7 + (i % 7), 5 + (i % 5), (i % 5) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Earth speckles
  for (let i = 0; i < 200; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(130, 82, 42, 0.25)' : 'rgba(255, 244, 224, 0.22)';
    ctx.fillRect((i * 89) % 256, (i * 137) % 256, 4, 3);
  }
  return finalizeTexture(canvas, maxAnisotropy, [1, 5]);
}

export function createWaterTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#25a6e8';
  ctx.fillRect(0, 0, 256, 256);

  // Bright turquoise caustic ripples
  ctx.fillStyle = 'rgba(145, 232, 255, 0.36)';
  for (let i = 0; i < 48; i++) {
    const x = (i * 79) % 256;
    const y = (i * 113) % 256;
    ctx.beginPath();
    ctx.ellipse(x, y, 16 + (i % 12), 5 + (i % 4), 0.15, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 26; i++) {
    const x = (i * 101) % 256;
    const y = (i * 67) % 256;
    ctx.beginPath();
    ctx.arc(x, y, 8 + (i % 14), 0.2, 1.9);
    ctx.stroke();
  }
  return finalizeTexture(canvas, maxAnisotropy, [2, 2]);
}

export function createSoilTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#633f24';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 32) {
    ctx.fillStyle = '#4e2f19';
    ctx.fillRect(0, y, 256, 13);
    ctx.fillStyle = '#754e30';
    ctx.fillRect(0, y + 13, 256, 15);
  }
  for (let i = 0; i < 360; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#3f2412' : '#855c3b';
    ctx.fillRect((i * 71) % 256, (i * 107) % 256, 4, 3);
  }
  return finalizeTexture(canvas, maxAnisotropy, [2, 2]);
}

export function createWoodPlankTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#9c6639';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    ctx.fillStyle = y % 64 === 0 ? '#a97244' : '#915c31';
    ctx.fillRect(0, y, 256, 30);
    ctx.fillStyle = '#663c1d';
    ctx.fillRect(0, y + 30, 256, 2);
  }
  return finalizeTexture(canvas, maxAnisotropy, [2, 2]);
}

export function createGlowDiscTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255, 224, 130, 0.92)');
  grad.addColorStop(0.35, 'rgba(255, 190, 80, 0.42)');
  grad.addColorStop(0.7, 'rgba(255, 160, 50, 0.12)');
  grad.addColorStop(1, 'rgba(255, 150, 40, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createSignTexture(
  title: string,
  subtitle: string | undefined,
  opts: {
    bg?: string;
    border?: string;
    text?: string;
    subText?: string;
    width?: number;
    height?: number;
    fontSize?: number;
    subFontSize?: number;
  },
  maxAnisotropy: number
): THREE.CanvasTexture {
  const w = opts.width ?? 512;
  const h = opts.height ?? 160;
  const [canvas, ctx] = createCanvas(w, h);

  ctx.fillStyle = opts.bg ?? '#5a3519';
  ctx.fillRect(0, 0, w, h);

  // Subtle plank grain
  ctx.fillStyle = 'rgba(255, 235, 195, 0.08)';
  for (let y = 0; y < h; y += 16) {
    ctx.fillRect(0, y, w, 6);
  }

  // Rounded inner gold border
  ctx.strokeStyle = opts.border ?? '#facc15';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = opts.text ?? '#fef9c3';
  const mainSize = opts.fontSize ?? (subtitle ? 38 : 48);
  ctx.font = `700 ${mainSize}px "Prompt", "Sarabun", sans-serif`;
  ctx.fillText(title, w / 2, subtitle ? h * 0.4 : h * 0.52);

  if (subtitle) {
    ctx.fillStyle = opts.subText ?? '#fde68a';
    ctx.font = `500 ${opts.subFontSize ?? 24}px "Sarabun", sans-serif`;
    ctx.fillText(subtitle, w / 2, h * 0.72);
  }

  return finalizeTexture(canvas, maxAnisotropy);
}

export function createNumberTagTexture(text: string, maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(128, 128);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#713f12';
  ctx.lineWidth = 12;
  ctx.strokeRect(6, 6, 116, 116);
  ctx.fillStyle = '#422006';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 66px "Prompt", sans-serif';
  ctx.fillText(text, 64, 68);
  return finalizeTexture(canvas, maxAnisotropy);
}
