import * as THREE from 'three';
import { createGlowDiscTexture, createSignTexture, createWoodPlankTexture } from './textures';

export interface NightLightRegistry {
  emissiveMaterials: Array<{ mat: THREE.MeshStandardMaterial; maxIntensity: number }>;
  pointLights: Array<{ light: THREE.PointLight; maxIntensity: number }>;
  glowHalos: Array<{ mat: THREE.MeshBasicMaterial; maxOpacity: number }>;
}

export interface AnimatedActor {
  update: (time: number, dt: number) => void;
}

const WOOD_DARK = 0x613b20;
const WOOD_MID = 0x946138;
const WOOD_LIGHT = 0xc38f59;
const CREAM = 0xf4eee2;
const STONE_CREAM = 0xede7d9;
const STONE_TRIM = 0xcfc7b6;
const THATCH = 0xd7ad56;
const THATCH_DARK = 0xb3893c;
const ROOF_RED = 0xd44b3c;
const ROOF_TERRACOTTA = 0xb55736;
const ROOF_BLUE = 0x2679c2;
const METAL_ROOF = 0x9fb2c2;
const BAMBOO = 0xb4ab5c;
const BAMBOO_DARK = 0x80793c;

let sharedGlowTex: THREE.CanvasTexture | null = null;
function getGlowTex(): THREE.CanvasTexture {
  if (!sharedGlowTex) {
    sharedGlowTex = createGlowDiscTexture();
  }
  return sharedGlowTex;
}

function stdMat(
  color: number,
  roughness = 0.84,
  metalness = 0.04,
  flatShading = true
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, flatShading });
}

function makeGlowingWindowMat(
  registry: NightLightRegistry,
  color = 0xffcf70,
  maxIntensity = 2.8
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color: 0xdff2ff,
    emissive: color,
    emissiveIntensity: 0,
    roughness: 0.22,
    metalness: 0.08,
  });
  registry.emissiveMaterials.push({ mat, maxIntensity });
  return mat;
}

function makeLanternBulbMat(
  registry: NightLightRegistry,
  maxIntensity = 3.8
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    emissive: 0xffba42,
    emissiveIntensity: 0.08,
    roughness: 0.18,
    metalness: 0.0,
  });
  registry.emissiveMaterials.push({ mat, maxIntensity });
  return mat;
}

/** Soft warm golden pool on the ground for dramatic magical night illumination on ANY GPU/WebGL */
function addGroundGlowPool(
  parent: THREE.Object3D,
  registry: NightLightRegistry,
  x: number,
  z: number,
  radius: number,
  maxOpacity = 0.58,
  color = 0xffc861
) {
  const mat = new THREE.MeshBasicMaterial({
    map: getGlowTex(),
    color,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const disc = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), mat);
  disc.rotation.x = -Math.PI / 2;
  disc.position.set(x, 0.09, z);
  parent.add(disc);
  registry.glowHalos.push({ mat, maxOpacity });
}

function shadowOn(obj: THREE.Object3D, cast = true, receive = true) {
  obj.traverse((child) => {
    if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

function addCuteFlowerPot(parent: THREE.Object3D, x: number, y: number, z: number, flowerColor: number) {
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.28, 6), stdMat(0xc26a42, 0.85));
  pot.position.set(x, y + 0.14, z);
  parent.add(pot);
  const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), stdMat(0x3fa142, 0.82));
  bush.position.set(x, y + 0.36, z);
  parent.add(bush);
  const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), stdMat(flowerColor, 0.65));
  bloom.position.set(x, y + 0.52, z);
  parent.add(bloom);
}

function addClassicStoneArch(
  parent: THREE.Group,
  width = 5.6,
  height = 4.9,
  thickness = 0.72
): THREE.Group {
  const archGroup = new THREE.Group();
  const stoneMat = stdMat(STONE_CREAM, 0.76, 0.04);
  const trimMat = stdMat(STONE_TRIM, 0.82, 0.04);
  const accentMat = stdMat(0x33475b, 0.82, 0.08);

  const pillarH = height * 0.56;
  const xOff = width * 0.42;

  for (const side of [-1, 1]) {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.38, 1.25), trimMat);
    plinth.position.set(side * xOff, 0.19, 0);
    archGroup.add(plinth);

    const col = new THREE.Mesh(new THREE.BoxGeometry(0.9, pillarH, 0.9), stoneMat);
    col.position.set(side * xOff, 0.38 + pillarH / 2, 0);
    archGroup.add(col);

    // Carved medallion inlay on front & back
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.78, 0.98), trimMat);
    panel.position.set(side * xOff, pillarH * 0.56 + 0.38, 0);
    archGroup.add(panel);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.28, 1.16), trimMat);
    cap.position.set(side * xOff, 0.38 + pillarH + 0.14, 0);
    archGroup.add(cap);
  }

  const radius = xOff;
  const archMesh = new THREE.Mesh(
    new THREE.TorusGeometry(radius, thickness * 0.48, 8, 20, Math.PI),
    stoneMat
  );
  archMesh.position.set(0, 0.38 + pillarH + 0.18, 0);
  archGroup.add(archMesh);

  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(radius - 0.34, 0.09, 6, 20, Math.PI),
    accentMat
  );
  innerRing.position.set(0, 0.38 + pillarH + 0.18, 0);
  archGroup.add(innerRing);

  const keystone = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.84, 0.9), trimMat);
  keystone.position.set(0, 0.38 + pillarH + radius + 0.22, 0);
  archGroup.add(keystone);

  parent.add(archGroup);
  return archGroup;
}

export function buildEntranceArch(
  maxAnisotropy: number,
  registry: NightLightRegistry
): THREE.Group {
  const group = new THREE.Group();
  const woodMat = stdMat(WOOD_MID, 0.86, 0.04);
  const darkWoodMat = stdMat(WOOD_DARK, 0.88, 0.04);

  // Classic stone arch tucked just behind wooden portal (exact silhouette of attached image!)
  const stoneArch = addClassicStoneArch(group, 5.2, 4.9, 0.68);
  stoneArch.position.set(0, 0, -0.85);

  // Grand wooden entrance portal posts
  for (const side of [-1, 1]) {
    const stoneBase = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.44, 6), stdMat(0x9ca3af, 0.9));
    stoneBase.position.set(side * 3.25, 0.22, 0.65);
    group.add(stoneBase);

    const post = new THREE.Mesh(new THREE.BoxGeometry(0.52, 6.2, 0.52), woodMat);
    post.position.set(side * 3.25, 3.3, 0.65);
    group.add(post);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.54, 0.5, 4), darkWoodMat);
    cap.rotation.y = Math.PI / 4;
    cap.position.set(side * 3.25, 6.62, 0.65);
    group.add(cap);

    // Side flower pots welcoming guests
    addCuteFlowerPot(group, side * 4.2, 0, 1.35, side > 0 ? 0xfbbf24 : 0xf472b6);

    // Warm hanging lanterns on both posts
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.09, 0.09), darkWoodMat);
    arm.position.set(side * 2.75, 4.3, 0.82);
    group.add(arm);

    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.32), makeLanternBulbMat(registry, 4.0));
    bulb.position.set(side * 2.5, 3.96, 0.82);
    group.add(bulb);

    const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.2, 4), stdMat(0x3a2e25, 0.6, 0.4));
    lCap.rotation.y = Math.PI / 4;
    lCap.position.set(side * 2.5, 4.26, 0.82);
    group.add(lCap);
  }

  // Portal crossbeam & carved Thai plaque
  const beam = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.44, 0.58), darkWoodMat);
  beam.position.set(0, 5.65, 0.65);
  group.add(beam);

  const signTex = createSignTexture(
    'ศูนย์การเรียนรู้เศรษฐกิจพอเพียง',
    'ฐานเรียนรู้ชีววิถีเพื่อความยั่งยืน',
    { bg: '#5a3519', border: '#facc15', text: '#fef9c3', subText: '#fde68a', width: 768, height: 176, fontSize: 42, subFontSize: 25 },
    maxAnisotropy
  );
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    roughness: 0.6,
    metalness: 0.08,
    emissive: 0xffe4a0,
    emissiveMap: signTex,
    emissiveIntensity: 0.06,
  });
  registry.emissiveMaterials.push({ mat: signMat, maxIntensity: 1.05 });

  const board = new THREE.Mesh(
    new THREE.BoxGeometry(7.1, 1.56, 0.22),
    [darkWoodMat, darkWoodMat, darkWoodMat, darkWoodMat, signMat, signMat]
  );
  board.position.set(0, 6.42, 0.78);
  group.add(board);

  // Cute mini gabled roof cap protecting the signboard
  const rLeft = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.14, 0.65), stdMat(ROOF_TERRACOTTA, 0.74));
  rLeft.position.set(0, 7.36, 0.54);
  rLeft.rotation.x = -0.35;
  group.add(rLeft);
  const rRight = rLeft.clone();
  rRight.position.z = 1.02;
  rRight.rotation.x = 0.35;
  group.add(rRight);

  // Vertical plaque on right post (from attached image)
  const vTex = createSignTexture(
    'ชีววิถี',
    'ยินดีต้อนรับ',
    { bg: '#dfd1b8', border: '#785032', text: '#422006', subText: '#57361d', width: 256, height: 512, fontSize: 58, subFontSize: 32 },
    maxAnisotropy
  );
  const vBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 2.0, 0.08),
    [darkWoodMat, darkWoodMat, darkWoodMat, darkWoodMat, new THREE.MeshStandardMaterial({ map: vTex, roughness: 0.72 }), darkWoodMat]
  );
  vBoard.position.set(3.25, 2.15, 0.96);
  group.add(vBoard);

  // Night lighting & warm ground halo
  const gateLight = new THREE.PointLight(0xffb85c, 0, 18, 1.5);
  gateLight.position.set(0, 4.6, 2.0);
  group.add(gateLight);
  registry.pointLights.push({ light: gateLight, maxIntensity: 6.5 });
  addGroundGlowPool(group, registry, 0, 1.4, 7.2, 0.62);

  shadowOn(group);
  return group;
}

export function buildWoodenFence(): THREE.Group {
  const group = new THREE.Group();
  const postMat = stdMat(WOOD_MID, 0.88, 0.03);
  const railMat = stdMat(WOOD_LIGHT, 0.86, 0.03);
  const capMat = stdMat(WOOD_DARK, 0.9);

  function addSegment(x1: number, z1: number, x2: number, z2: number, h = 1.42) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);
    const count = Math.max(2, Math.floor(len / 3.0) + 1);
    const seg = new THREE.Group();

    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, h + 0.14, 0.24), postMat);
      post.position.set(0, (h + 0.14) / 2, t * len);
      seg.add(post);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.32), capMat);
      cap.position.set(0, h + 0.16, t * len);
      seg.add(cap);
    }

    for (const ry of [0.48, 1.05]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.15, len), railMat);
      rail.position.set(0, ry, len / 2);
      seg.add(rail);
    }
    seg.position.set(x1, 0, z1);
    seg.rotation.y = angle;
    group.add(seg);
  }

  addSegment(-36, 21.8, -4.6, 21.8, 1.44);
  addSegment(4.6, 21.8, 36, 21.8, 1.44);
  addSegment(-36, 21.8, -36, -24, 1.28);
  addSegment(36, 21.8, 36, -24, 1.28);
  addSegment(-36, -24, 36, -24, 1.28);

  shadowOn(group);
  return group;
}

export function buildCoralVineArch(registry: NightLightRegistry): THREE.Group {
  const group = new THREE.Group();
  addClassicStoneArch(group, 5.6, 5.0, 0.7);

  const vineMat = stdMat(0x2e8537, 0.82, 0.02);
  const pinks = [0xff5fa8, 0xff85c0, 0xf03e89, 0xffaad4, 0xff70a6];

  // Rich cascading garlands of bright pink coral vine blossoms (พวงชมพู)
  for (let i = 0; i < 42; i++) {
    const t = i / 41;
    let x = 0;
    let y = 0;
    const z = ((i % 3) - 1) * 0.36;
    if (t < 0.24) {
      x = -2.35 + (i % 2) * 0.2;
      y = 0.9 + (t / 0.24) * 2.5;
    } else if (t > 0.76) {
      x = 2.35 - (i % 2) * 0.2;
      y = 0.9 + ((1 - t) / 0.24) * 2.5;
    } else {
      const ang = ((t - 0.24) / 0.52) * Math.PI;
      x = -Math.cos(ang) * 2.42;
      y = 3.25 + Math.sin(ang) * 2.35;
    }

    const leaf = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.32 + (i % 3) * 0.06, 0),
      vineMat
    );
    leaf.position.set(x, y, z);
    group.add(leaf);

    const blossom = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.18 + (i % 4) * 0.04, 0),
      stdMat(pinks[i % pinks.length], 0.62, 0.02)
    );
    blossom.position.set(
      x + Math.sin(i * 1.7) * 0.28,
      y + 0.16,
      z + (i % 2 === 0 ? 0.38 : -0.38)
    );
    group.add(blossom);
  }

  for (const side of [-1, 1]) {
    addCuteFlowerPot(group, side * 3.1, 0, 0.65, 0xff69b4);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.28), makeLanternBulbMat(registry, 3.2));
    bulb.position.set(side * 2.52, 2.35, 0.58);
    group.add(bulb);
  }

  const archLight = new THREE.PointLight(0xffb3df, 0, 14, 1.6);
  archLight.position.set(0, 4.0, 1.0);
  group.add(archLight);
  registry.pointLights.push({ light: archLight, maxIntensity: 4.5 });
  addGroundGlowPool(group, registry, 0, 0.5, 5.2, 0.5, 0xffc2e3);

  shadowOn(group);
  return group;
}

export function buildPavilion(
  maxAnisotropy: number,
  registry: NightLightRegistry
): THREE.Group {
  const group = new THREE.Group();
  const woodMat = stdMat(WOOD_DARK, 0.86, 0.04);
  const deckTex = createWoodPlankTexture(maxAnisotropy);
  const deckMat = new THREE.MeshStandardMaterial({ map: deckTex, roughness: 0.82 });
  const thatchMat = stdMat(THATCH, 0.92, 0.01);
  const thatchDarkMat = stdMat(THATCH_DARK, 0.92, 0.01);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.42, 4.4), deckMat);
  deck.position.set(0, 0.21, 0);
  group.add(deck);

  const step = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.22, 0.58), deckMat);
  step.position.set(0, 0.11, 2.42);
  group.add(step);

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.15, 6), woodMat);
      post.position.set(sx * 1.98, 1.98, sz * 1.78);
      group.add(post);
    }
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 3.55), woodMat);
    rail.position.set(sx * 1.98, 1.2, 0);
    group.add(rail);

    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.14, 2.95), stdMat(WOOD_LIGHT, 0.8));
    bench.position.set(sx * 1.54, 0.78, 0);
    group.add(bench);
  }
  const backRail = new THREE.Mesh(new THREE.BoxGeometry(3.96, 0.1, 0.12), woodMat);
  backRail.position.set(0, 1.2, -1.78);
  group.add(backRail);

  // Cute wooden tea table with ceramic teapot & cups!
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 1.05), stdMat(WOOD_LIGHT, 0.76));
  tableTop.position.set(0, 0.9, 0);
  group.add(tableTop);
  const tableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.5, 6), woodMat);
  tableLeg.position.set(0, 0.62, 0);
  group.add(tableLeg);
  const teapot = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), stdMat(0xe0f2fe, 0.35, 0.1));
  teapot.position.set(-0.2, 1.08, 0);
  group.add(teapot);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.1, 6), stdMat(0xfef3c7, 0.4));
  cup.position.set(0.24, 1.0, 0.15);
  group.add(cup);

  // Iconic two-tier thatched roof matching the attached image
  const roofRim = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.18, 4.5), thatchDarkMat);
  roofRim.position.set(0, 3.3, 0);
  group.add(roofRim);

  const roof1 = new THREE.Mesh(new THREE.ConeGeometry(4.1, 1.55, 4), thatchMat);
  roof1.rotation.y = Math.PI / 4;
  roof1.position.set(0, 3.98, 0);
  group.add(roof1);

  const neck = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.6, 1.9), woodMat);
  neck.position.set(0, 4.65, 0);
  group.add(neck);

  const roof2 = new THREE.Mesh(new THREE.ConeGeometry(2.45, 1.2, 4), thatchDarkMat);
  roof2.rotation.y = Math.PI / 4;
  roof2.position.set(0, 5.4, 0);
  group.add(roof2);

  addCuteFlowerPot(group, -2.1, 0.42, 1.85, 0xf59e0b);
  addCuteFlowerPot(group, 2.1, 0.42, 1.85, 0xec4899);

  // Warm lantern & ground glow pool
  const bulb = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 0), makeLanternBulbMat(registry, 4.2));
  bulb.position.set(0, 2.75, 0);
  group.add(bulb);
  const pLight = new THREE.PointLight(0xffb74d, 0, 16, 1.45);
  pLight.position.set(0, 2.6, 0.2);
  group.add(pLight);
  registry.pointLights.push({ light: pLight, maxIntensity: 7.2 });
  addGroundGlowPool(group, registry, 0, 0.3, 5.8, 0.6);

  shadowOn(group);
  return group;
}

export function buildChickenCoop(registry: NightLightRegistry): {
  group: THREE.Group;
  actor: AnimatedActor;
} {
  const group = new THREE.Group();
  const wallMat = stdMat(CREAM, 0.84, 0.03);
  const woodMat = stdMat(WOOD_MID, 0.86, 0.03);
  const roofMat = stdMat(ROOF_RED, 0.58, 0.14);

  // Raised corner stilts
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const stilt = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.15, 0.22), woodMat);
      stilt.position.set(sx * 1.45, 0.575, sz * 1.05);
      group.add(stilt);
    }
  }

  const body = new THREE.Mesh(new THREE.BoxGeometry(3.25, 1.7, 2.35), wallMat);
  body.position.set(0, 1.98, 0);
  group.add(body);

  // Vertical slat trim
  for (const x of [-1.25, -0.42, 0.42, 1.25]) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.74, 2.42), stdMat(0xd4cbb8, 0.86));
    slat.position.set(x, 1.98, 0);
    group.add(slat);
  }

  // Red gabled roof with overhanging eaves
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-2.05, 0);
  roofShape.lineTo(0, 1.32);
  roofShape.lineTo(2.05, 0);
  roofShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 2.9, bevelEnabled: false });
  roofGeo.translate(0, 0, -1.45);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.set(0, 2.76, 0);
  group.add(roof);

  // Cozy side nesting box
  const nest = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.72, 1.2), stdMat(WOOD_LIGHT, 0.85));
  nest.position.set(-1.82, 1.62, 0);
  group.add(nest);
  const nestLid = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.1, 1.32), roofMat);
  nestLid.position.set(-1.85, 2.02, 0);
  nestLid.rotation.z = 0.25;
  group.add(nestLid);

  const door = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.88, 0.08), stdMat(0x2a241f, 0.9));
  door.position.set(0, 1.58, 1.18);
  group.add(door);

  const win = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.5, 0.08), makeGlowingWindowMat(registry, 0xffd07a, 2.4));
  win.position.set(0.95, 2.02, 1.18);
  group.add(win);

  // Slanted ramp with cute wooden rungs
  const ramp = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 1.9), woodMat);
  ramp.position.set(0, 0.62, 1.98);
  ramp.rotation.x = 0.62;
  group.add(ramp);

  // Run fence enclosure
  const runPosts: Array<[number, number]> = [
    [-2.3, 1.4], [-2.3, 3.45], [0, 3.45], [2.3, 3.45], [2.3, 1.4],
  ];
  for (const [px, pz] of runPosts) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 1.0, 5), woodMat);
    p.position.set(px, 0.5, pz);
    group.add(p);
  }
  const rFront = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.09, 0.06), stdMat(WOOD_LIGHT, 0.85));
  rFront.position.set(0, 0.74, 3.45);
  group.add(rFront);
  const rSide = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 2.05), stdMat(WOOD_LIGHT, 0.85));
  rSide.position.set(-2.3, 0.74, 2.42);
  group.add(rSide);
  const rSide2 = rSide.clone();
  rSide2.position.x = 2.3;
  group.add(rSide2);

  // Straw patch inside run
  const straw = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.5, 0.06, 8), stdMat(0xe5c171, 0.94));
  straw.position.set(0, 0.03, 2.4);
  group.add(straw);

  // Cute pecking hens + tiny golden chick!
  const chickens: Array<{ root: THREE.Group; phase: number }> = [];
  const specs = [
    { x: -1.15, z: 2.35, color: 0xffffff, scale: 1.02 },
    { x: 1.1, z: 2.55, color: 0xf4c795, scale: 0.98 },
    { x: 0.35, z: 2.95, color: 0xfef08a, scale: 0.62 }, // baby chick!
  ];

  specs.forEach((s, idx) => {
    const c = new THREE.Group();
    const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 0), stdMat(s.color, 0.84));
    b.scale.set(1, 0.88, 1.25);
    b.position.set(0, 0.34, 0);
    c.add(b);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), stdMat(s.color, 0.84));
    head.position.set(0, 0.58, 0.2);
    c.add(head);
    const comb = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.14), stdMat(0xdc2626, 0.72));
    comb.position.set(0, 0.73, 0.2);
    c.add(comb);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 4), stdMat(0xf59e0b, 0.72));
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.56, 0.35);
    c.add(beak);
    c.position.set(s.x, 0, s.z);
    c.scale.setScalar(s.scale);
    group.add(c);
    chickens.push({ root: c, phase: idx * 2.1 });
  });

  addGroundGlowPool(group, registry, 1.0, 1.8, 3.8, 0.42);
  shadowOn(group);
  return {
    group,
    actor: {
      update: (time) => {
        for (const ch of chickens) {
          ch.root.position.y = Math.abs(Math.sin(time * 2.8 + ch.phase)) * 0.09;
          ch.root.rotation.y = Math.sin(time * 0.8 + ch.phase) * 1.4;
          ch.root.rotation.x = Math.max(0, Math.sin(time * 3.8 + ch.phase)) * 0.28;
        }
      },
    },
  };
}

export function buildPigPen(): { group: THREE.Group; actor: AnimatedActor } {
  const group = new THREE.Group();
  const woodMat = stdMat(WOOD_MID, 0.9, 0.02);
  const railMat = stdMat(WOOD_LIGHT, 0.88, 0.02);

  const pad = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.14, 3.7), stdMat(0xc79e69, 0.95));
  pad.position.set(0, 0.07, 0);
  group.add(pad);

  // Mud wallow corner patch
  const mud = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.08, 8), stdMat(0x7c5738, 0.65));
  mud.position.set(1.15, 0.13, 0.7);
  group.add(mud);

  for (const px of [-2.5, -0.83, 0.83, 2.5]) {
    for (const pz of [-1.85, 1.85]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.19, 1.18, 0.19), woodMat);
      p.position.set(px, 0.59, pz);
      group.add(p);
    }
  }
  for (const ry of [0.44, 0.88]) {
    const r1 = new THREE.Mesh(new THREE.BoxGeometry(5.08, 0.11, 0.08), railMat);
    r1.position.set(0, ry, -1.85);
    group.add(r1);
    const r2 = r1.clone();
    r2.position.z = 1.85;
    group.add(r2);
    const r3 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 3.7), railMat);
    r3.position.set(-2.5, ry, 0);
    group.add(r3);
    const r4 = r3.clone();
    r4.position.x = 2.5;
    group.add(r4);
  }

  // Feeding trough filled with golden corn feed
  const trough = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.36, 0.58), stdMat(WOOD_DARK, 0.9));
  trough.position.set(1.25, 0.25, -1.1);
  group.add(trough);
  const feed = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.1, 0.38), stdMat(0xfacc15, 0.85));
  feed.position.set(1.25, 0.42, -1.1);
  group.add(feed);

  // Shaded straw corner shelter
  const shade = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.15, 1.9), stdMat(THATCH, 0.92));
  shade.position.set(-1.35, 1.78, -0.92);
  shade.rotation.x = 0.16;
  group.add(shade);
  for (const sx of [-2.25, -0.45]) {
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.75, 5), woodMat);
    sp.position.set(sx, 0.875, -1.65);
    group.add(sp);
  }

  const pigs: Array<{ root: THREE.Group; phase: number }> = [];
  const skin = stdMat(0xffabc2, 0.68, 0.02);
  const snoutMat = stdMat(0xff80a4, 0.65, 0.02);
  const eyeMat = stdMat(0x1f2937, 0.35);

  [
    { x: -0.75, z: 0.45, scale: 1.12, rot: 0.4 },
    { x: 0.95, z: 0.6, scale: 0.82, rot: -1.15 },
    { x: -1.15, z: -0.55, scale: 0.72, rot: 1.9 },
  ].forEach((cfg, i) => {
    const p = new THREE.Group();
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.7, 1.32), skin);
    torso.position.set(0, 0.68, 0);
    p.add(torso);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.62, 0.58), skin);
    head.position.set(0, 0.82, 0.8);
    p.add(head);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.25, 0.16), snoutMat);
    snout.position.set(0, 0.74, 1.14);
    p.add(snout);
    // Cute curly tail
    const tail = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.04, 5, 8), snoutMat);
    tail.position.set(0, 0.78, -0.72);
    p.add(tail);

    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.19, 0.08), snoutMat);
      ear.position.set(sx * 0.29, 1.14, 0.75);
      ear.rotation.z = sx * -0.45;
      p.add(ear);
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 0.06), eyeMat);
      eye.position.set(sx * 0.18, 0.92, 1.1);
      p.add(eye);
    }
    for (const sx of [-0.28, 0.28]) {
      for (const sz of [-0.42, 0.42]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.36, 0.18), skin);
        leg.position.set(sx, 0.18, sz);
        p.add(leg);
      }
    }
    p.position.set(cfg.x, 0.14, cfg.z);
    p.rotation.y = cfg.rot;
    p.scale.setScalar(cfg.scale);
    group.add(p);
    pigs.push({ root: p, phase: i * 1.9 });
  });

  shadowOn(group);
  return {
    group,
    actor: {
      update: (time) => {
        for (const pg of pigs) {
          pg.root.position.y = 0.14 + Math.abs(Math.sin(time * 1.6 + pg.phase)) * 0.05;
          pg.root.rotation.z = Math.sin(time * 2.2 + pg.phase) * 0.04;
        }
      },
    },
  };
}

export function buildGreenhouse(registry: NightLightRegistry): THREE.Group {
  const group = new THREE.Group();
  const frameMat = stdMat(0xf8fafc, 0.38, 0.35);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xd8fcef,
    transparent: true,
    opacity: 0.46,
    roughness: 0.14,
    metalness: 0.06,
    clearcoat: 0.95,
    depthWrite: false,
  });

  const curb = new THREE.Mesh(new THREE.BoxGeometry(4.55, 0.34, 3.7), stdMat(0xcbd5e1, 0.85));
  curb.position.set(0, 0.17, 0);
  group.add(curb);

  // Interior seedling benches glowing inside at night
  for (const side of [-1, 1]) {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.72, 2.8), stdMat(WOOD_MID, 0.86));
    bench.position.set(side * 1.14, 0.64, 0);
    group.add(bench);

    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 2; c++) {
        const plant = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.19 + (r % 2) * 0.04, 0),
          stdMat(c === 0 ? 0x16a34a : 0x4ade80, 0.76)
        );
        plant.position.set(side * 1.14 + (c - 0.5) * 0.45, 1.14, -1.0 + r * 0.5);
        group.add(plant);
      }
    }
  }

  const domeGeo = new THREE.CylinderGeometry(2.12, 2.12, 3.5, 16, 1, false, 0, Math.PI);
  domeGeo.rotateZ(Math.PI / 2);
  domeGeo.rotateY(Math.PI / 2);
  const dome = new THREE.Mesh(domeGeo, glassMat);
  dome.position.set(0, 1.38, 0);
  dome.renderOrder = 2;
  group.add(dome);

  const sideWalls = new THREE.Mesh(new THREE.BoxGeometry(4.24, 1.12, 3.48), glassMat);
  sideWalls.position.set(0, 0.86, 0);
  sideWalls.renderOrder = 2;
  group.add(sideWalls);

  for (const rz of [-1.72, -0.57, 0.57, 1.72]) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(2.13, 0.075, 6, 16, Math.PI), frameMat);
    rib.position.set(0, 1.38, rz);
    group.add(rib);
  }
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 3.55), frameMat);
  ridge.position.set(0, 3.5, 0);
  group.add(ridge);

  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.96, 0.14), frameMat);
  doorFrame.position.set(0, 1.18, 1.76);
  group.add(doorFrame);

  // Cute watering can parked outside the greenhouse
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.34, 7), stdMat(0x0ea5e9, 0.4, 0.2));
  can.position.set(1.8, 0.17, 2.15);
  group.add(can);

  const glowBulb = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.14, 0.24), makeLanternBulbMat(registry, 3.8));
  glowBulb.position.set(0, 2.9, 0);
  group.add(glowBulb);
  const pLight = new THREE.PointLight(0xffe08a, 0, 14, 1.45);
  pLight.position.set(0, 2.4, 0.4);
  group.add(pLight);
  registry.pointLights.push({ light: pLight, maxIntensity: 6.0 });
  addGroundGlowPool(group, registry, 0, 0.6, 5.4, 0.58);

  shadowOn(group);
  return group;
}

export function buildMicrobialBank(
  maxAnisotropy: number,
  registry: NightLightRegistry
): THREE.Group {
  const group = new THREE.Group();
  const wallMat = stdMat(0xf8f8f5, 0.84, 0.04);
  const roofMat = stdMat(METAL_ROOF, 0.42, 0.55);
  const trimMat = stdMat(WOOD_MID, 0.84, 0.04);

  const base = new THREE.Mesh(new THREE.BoxGeometry(4.75, 0.32, 3.6), stdMat(0x94a3b8, 0.86));
  base.position.set(0, 0.16, 0);
  group.add(base);

  const body = new THREE.Mesh(new THREE.BoxGeometry(4.3, 2.55, 3.2), wallMat);
  body.position.set(0, 1.58, 0);
  group.add(body);

  const rShape = new THREE.Shape();
  rShape.moveTo(-2.65, 0);
  rShape.lineTo(0, 1.48);
  rShape.lineTo(2.65, 0);
  rShape.closePath();
  const rGeo = new THREE.ExtrudeGeometry(rShape, { depth: 3.7, bevelEnabled: false });
  rGeo.translate(0, 0, -1.85);
  const roof = new THREE.Mesh(rGeo, roofMat);
  roof.position.set(0, 2.8, 0);
  group.add(roof);

  const door = new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.68, 0.1), trimMat);
  door.position.set(-1.12, 1.15, 1.62);
  group.add(door);

  const winMat = makeGlowingWindowMat(registry, 0xffd27d, 3.0);
  const winFront = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.86, 0.1), winMat);
  winFront.position.set(0.78, 1.76, 1.62);
  group.add(winFront);

  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.92, 1.0, 0.06), stdMat(0x475569, 0.6));
  winFrame.position.set(0.78, 1.76, 1.58);
  group.add(winFrame);

  const winSide = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.86, 1.45), winMat);
  winSide.position.set(2.16, 1.76, 0);
  group.add(winSide);

  const sTex = createSignTexture(
    'ธนาคารจุลินทรีย์',
    undefined,
    { bg: '#15803d', border: '#fef08a', text: '#ffffff', width: 384, height: 96, fontSize: 40 },
    maxAnisotropy
  );
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(2.7, 0.6, 0.1),
    new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.6 })
  );
  sign.position.set(0, 2.75, 1.66);
  group.add(sign);

  // Colorful EM fermentation barrels outside
  for (const [dz, col] of [[0.7, 0x0ea5e9], [-0.2, 0x16a34a], [-1.0, 0xf59e0b]] as const) {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.9, 10), stdMat(col, 0.42, 0.1));
    drum.position.set(2.72, 0.45, dz);
    group.add(drum);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 10), stdMat(0x1e293b, 0.5));
    lid.position.set(2.72, 0.9, dz);
    group.add(lid);
  }

  const pLight = new THREE.PointLight(0xffcb74, 0, 14, 1.5);
  pLight.position.set(0.75, 2.1, 2.8);
  group.add(pLight);
  registry.pointLights.push({ light: pLight, maxIntensity: 5.5 });
  addGroundGlowPool(group, registry, 0.5, 2.1, 5.0, 0.56);

  shadowOn(group);
  return group;
}

export function buildCompostHut(registry: NightLightRegistry): THREE.Group {
  const group = new THREE.Group();
  const woodMat = stdMat(WOOD_DARK, 0.9, 0.03);
  const thatchMat = stdMat(THATCH, 0.94, 0.01);

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.4, 6), woodMat);
      post.position.set(sx * 1.92, 1.2, sz * 1.48);
      group.add(post);
    }
  }

  const bayBack = new THREE.Mesh(new THREE.BoxGeometry(4.05, 1.08, 0.16), stdMat(WOOD_MID, 0.9));
  bayBack.position.set(0, 0.54, -1.48);
  group.add(bayBack);
  for (const bx of [-1.96, 0, 1.96]) {
    const div = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.98, 2.9), stdMat(WOOD_MID, 0.9));
    div.position.set(bx, 0.49, 0);
    group.add(div);
  }

  const mound1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.98, 0), stdMat(0x4b321e, 0.96));
  mound1.scale.set(1.0, 0.66, 1.15);
  mound1.position.set(-0.98, 0.44, 0);
  group.add(mound1);

  const mound2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.92, 0), stdMat(0x6b4f2a, 0.95));
  mound2.scale.set(1.0, 0.58, 1.12);
  mound2.position.set(0.98, 0.4, 0.08);
  group.add(mound2);

  // Cute wheelbarrow parked beside compost bay
  const barrow = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.36, 0.62), stdMat(0x22c55e, 0.55, 0.15));
  barrow.position.set(2.85, 0.42, 0.85);
  barrow.rotation.y = 0.4;
  group.add(barrow);
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 8), stdMat(0x1e293b, 0.7));
  wheel.rotation.x = Math.PI / 2;
  wheel.position.set(3.25, 0.24, 1.0);
  group.add(wheel);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.65, 2.2, 6), thatchMat);
  roof.position.set(0, 3.25, 0);
  group.add(roof);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 6, 6), makeLanternBulbMat(registry, 3.0));
  bulb.position.set(0, 2.18, 1.0);
  group.add(bulb);
  addGroundGlowPool(group, registry, 0, 1.0, 4.0, 0.46);

  shadowOn(group);
  return group;
}

export function buildRestroom(
  maxAnisotropy: number,
  registry: NightLightRegistry
): THREE.Group {
  const group = new THREE.Group();
  const blueWall = stdMat(0x329fe8, 0.6, 0.08);
  const roofMat = stdMat(ROOF_BLUE, 0.52, 0.24);

  const base = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.26, 2.9), stdMat(0xcbd5e1, 0.88));
  base.position.set(0, 0.13, 0);
  group.add(base);

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.05, 2.28), blueWall);
  body.position.set(0, 1.78, 0);
  group.add(body);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.24, 2.75), roofMat);
  roof.position.set(0, 3.4, 0);
  roof.rotation.x = 0.09;
  group.add(roof);

  for (const sx of [-0.65, 0.65]) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.94, 0.08), stdMat(0xf0f9ff, 0.5, 0.08));
    door.position.set(sx, 1.22, 1.15);
    group.add(door);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.065, 6, 6), stdMat(0xfacc15, 0.3, 0.7));
    knob.position.set(sx + 0.3, 1.18, 1.22);
    group.add(knob);
  }

  const tex = createSignTexture(
    'ห้องน้ำ',
    'TOILET',
    { bg: '#e0f2fe', border: '#0369a1', text: '#0c4a6e', subText: '#0369a1', width: 320, height: 128, fontSize: 44, subFontSize: 28 },
    maxAnisotropy
  );
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(1.78, 0.72, 0.08),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 })
  );
  sign.position.set(0, 2.78, 1.18);
  group.add(sign);

  const transom = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.22, 0.08), makeGlowingWindowMat(registry, 0xfff0b3, 2.8));
  transom.position.set(0, 3.22, 1.17);
  group.add(transom);

  addCuteFlowerPot(group, -1.5, 0.26, 1.25, 0x38bdf8);
  addCuteFlowerPot(group, 1.5, 0.26, 1.25, 0xfbbf24);

  const pLight = new THREE.PointLight(0xffeaa3, 0, 12, 1.5);
  pLight.position.set(0, 2.95, 2.3);
  group.add(pLight);
  registry.pointLights.push({ light: pLight, maxIntensity: 4.5 });
  addGroundGlowPool(group, registry, 0, 1.9, 4.4, 0.5);

  shadowOn(group);
  return group;
}

export function buildGuestHouse(
  maxAnisotropy: number,
  registry: NightLightRegistry
): THREE.Group {
  const group = new THREE.Group();
  const wallMat = stdMat(0xfcf2e1, 0.84, 0.03);
  const woodMat = stdMat(WOOD_DARK, 0.88, 0.04);
  const roofMat = stdMat(ROOF_TERRACOTTA, 0.68, 0.08);
  const deckMat = new THREE.MeshStandardMaterial({ map: createWoodPlankTexture(maxAnisotropy), roughness: 0.82 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.52, 4.8), stdMat(0x94a3b8, 0.88));
  base.position.set(0, 0.26, 0);
  group.add(base);

  const porch = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.2, 1.6), deckMat);
  porch.position.set(0, 0.58, 1.62);
  group.add(porch);

  const body = new THREE.Mesh(new THREE.BoxGeometry(5.1, 2.8, 3.1), wallMat);
  body.position.set(0, 1.92, -0.42);
  group.add(body);

  const rShape = new THREE.Shape();
  rShape.moveTo(-3.25, 0);
  rShape.lineTo(0, 1.85);
  rShape.lineTo(3.25, 0);
  rShape.closePath();
  const rGeo = new THREE.ExtrudeGeometry(rShape, { depth: 5.1, bevelEnabled: false });
  rGeo.translate(0, 0, -2.55);
  const roof = new THREE.Mesh(rGeo, roofMat);
  roof.position.set(0, 3.24, 0.05);
  group.add(roof);

  // Cute brick chimney
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.3, 0.65), stdMat(0x9c4a3c, 0.88));
  chimney.position.set(1.55, 4.55, -0.95);
  group.add(chimney);

  for (const sx of [-2.35, 2.35]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.7, 0.22), woodMat);
    post.position.set(sx, 1.92, 2.22);
    group.add(post);
  }

  const door = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.9, 0.1), woodMat);
  door.position.set(0, 1.5, 1.15);
  group.add(door);

  const winMat = makeGlowingWindowMat(registry, 0xffcc6e, 3.4);
  for (const sx of [-1.52, 1.52]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.92, 0.1), winMat);
    win.position.set(sx, 1.9, 1.15);
    group.add(win);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.04, 0.06), woodMat);
    frame.position.set(sx, 1.9, 1.12);
    group.add(frame);
    // Cute flower window boxes
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.22, 0.28), woodMat);
    box.position.set(sx, 1.34, 1.28);
    group.add(box);
    const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), stdMat(sx > 0 ? 0xfbbf24 : 0xf472b6, 0.7));
    fl.position.set(sx, 1.52, 1.3);
    group.add(fl);
  }

  const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.88, 1.28), winMat);
  sideWin.position.set(2.58, 1.9, -0.4);
  group.add(sideWin);

  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.28), makeLanternBulbMat(registry, 4.2));
  bulb.position.set(0, 2.82, 1.95);
  group.add(bulb);

  const pLight = new THREE.PointLight(0xffb857, 0, 18, 1.45);
  pLight.position.set(0, 2.65, 2.8);
  group.add(pLight);
  registry.pointLights.push({ light: pLight, maxIntensity: 7.2 });
  addGroundGlowPool(group, registry, 0, 2.5, 6.2, 0.65);

  shadowOn(group);
  return group;
}

export function buildMushroomFarm(registry: NightLightRegistry): THREE.Group {
  const group = new THREE.Group();
  const woodMat = stdMat(WOOD_DARK, 0.9, 0.03);
  const thatchMat = stdMat(THATCH, 0.94, 0.01);
  const bagMat = stdMat(0xfaf8f2, 0.86, 0.02);
  const capMat = stdMat(0xe8d4b5, 0.74, 0.02);

  const pad = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.2, 3.7), stdMat(0x887053, 0.95));
  pad.position.set(0, 0.1, 0);
  group.add(pad);

  for (const sx of [-2.05, 2.05]) {
    for (const sz of [-1.48, 1.48]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 2.7, 6), woodMat);
      post.position.set(sx, 1.35, sz);
      group.add(post);
    }
  }

  for (const side of [-1, 1]) {
    for (const rowY of [0.68, 1.3, 1.92]) {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.09, 2.55), stdMat(BAMBOO, 0.84));
      shelf.position.set(side * 1.48, rowY, 0);
      group.add(shelf);

      for (let i = 0; i < 5; i++) {
        const bag = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.44, 7), bagMat);
        bag.rotation.z = Math.PI / 2;
        bag.position.set(side * 1.44, rowY + 0.21, -0.96 + i * 0.48);
        group.add(bag);

        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 5), capMat);
        cap.position.set(side * 1.18, rowY + 0.21, -0.96 + i * 0.48);
        group.add(cap);
      }
    }
  }

  const rShape = new THREE.Shape();
  rShape.moveTo(-2.8, 0);
  rShape.lineTo(0, 1.62);
  rShape.lineTo(2.8, 0);
  rShape.closePath();
  const rGeo = new THREE.ExtrudeGeometry(rShape, { depth: 3.9, bevelEnabled: false });
  rGeo.translate(0, 0, -1.95);
  const roof = new THREE.Mesh(rGeo, thatchMat);
  roof.position.set(0, 2.64, 0);
  group.add(roof);

  // Cute giant decorative mushroom mascot beside the mushroom farm!
  const mStem = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.6, 6), stdMat(0xfef3c7, 0.82));
  mStem.position.set(2.65, 0.3, 1.5);
  group.add(mStem);
  const mCap = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.45, 7), stdMat(0xd97706, 0.72));
  mCap.position.set(2.65, 0.75, 1.5);
  group.add(mCap);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 7, 7), makeLanternBulbMat(registry, 3.8));
  bulb.position.set(0, 2.48, 0.2);
  group.add(bulb);
  const pLight = new THREE.PointLight(0xffcb74, 0, 14, 1.5);
  pLight.position.set(0, 2.2, 0.5);
  group.add(pLight);
  registry.pointLights.push({ light: pLight, maxIntensity: 5.8 });
  addGroundGlowPool(group, registry, 0, 0.6, 4.8, 0.54);

  shadowOn(group);
  return group;
}

export function buildBambooFrame(): THREE.Group {
  const group = new THREE.Group();
  const bambooMat = stdMat(BAMBOO, 0.76, 0.04);
  const darkMat = stdMat(BAMBOO_DARK, 0.84, 0.04);
  const vineMat = stdMat(0x2f943c, 0.82, 0.02);

  for (let i = 0; i < 4; i++) {
    const z = -2.1 + i * 1.4;
    const arch = new THREE.Mesh(new THREE.TorusGeometry(1.92, 0.09, 6, 14, Math.PI), bambooMat);
    arch.position.set(0, 1.2, z);
    group.add(arch);

    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 1.3, 6), bambooMat);
      leg.position.set(side * 1.92, 0.65, z);
      group.add(leg);
    }
  }

  for (const ang of [0.35, 0.9, 1.57, 2.24, 2.79]) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 4.7, 5), darkMat);
    bar.rotation.x = Math.PI / 2;
    bar.position.set(Math.cos(ang) * 1.95, 1.2 + Math.sin(ang) * 1.95, 0);
    group.add(bar);
  }

  for (let i = 0; i < 24; i++) {
    const ang = 0.25 + ((i * 37) % 100) * 0.0265;
    const z = -2.1 + ((i * 19) % 100) * 0.042;
    const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28 + (i % 3) * 0.07, 0), vineMat);
    leaf.position.set(Math.cos(ang) * 1.98, 1.2 + Math.sin(ang) * 1.98, z);
    group.add(leaf);

    if (i % 4 === 0) {
      const gourd = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.24, 4, 6), stdMat(0x84cc16, 0.6));
      gourd.position.set(Math.cos(ang) * 1.75, 0.9 + Math.sin(ang) * 1.75, z);
      group.add(gourd);
    }
  }

  shadowOn(group);
  return group;
}

export function buildWelcomeSign(
  maxAnisotropy: number,
  registry: NightLightRegistry
): THREE.Group {
  const group = new THREE.Group();
  const woodMat = stdMat(WOOD_DARK, 0.88, 0.04);

  for (const sx of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.3, 6), woodMat);
    post.position.set(sx * 1.0, 1.15, 0);
    group.add(post);
  }

  const tex = createSignTexture(
    'ยินดีต้อนรับ',
    'ศูนย์การเรียนรู้ชีววิถี',
    { bg: '#276738', border: '#fde047', text: '#fef9c3', subText: '#dcfce7', width: 384, height: 176, fontSize: 48, subFontSize: 28 },
    maxAnisotropy
  );
  const sMat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.58,
    emissive: 0xffe49e,
    emissiveMap: tex,
    emissiveIntensity: 0.05,
  });
  registry.emissiveMaterials.push({ mat: sMat, maxIntensity: 0.9 });

  const board = new THREE.Mesh(
    new THREE.BoxGeometry(2.25, 1.08, 0.14),
    [woodMat, woodMat, woodMat, woodMat, sMat, sMat]
  );
  board.position.set(0, 1.6, 0);
  group.add(board);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.12, 0.6), stdMat(ROOF_TERRACOTTA, 0.78));
  roof.position.set(0, 2.22, 0);
  group.add(roof);

  addCuteFlowerPot(group, -0.78, 0, 0.34, 0xfbbf24);
  addCuteFlowerPot(group, 0.78, 0, 0.34, 0xfb7185);
  addGroundGlowPool(group, registry, 0, 0.7, 3.0, 0.42);

  shadowOn(group);
  return group;
}

export function buildStreetLamp(
  registry: NightLightRegistry,
  withPointLight = false
): THREE.Group {
  const group = new THREE.Group();
  const poleMat = stdMat(0x36414a, 0.5, 0.55);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.25, 0.38, 6), poleMat);
  base.position.set(0, 0.19, 0);
  group.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 3.25, 6), poleMat);
  pole.position.set(0, 1.8, 0);
  group.add(pole);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.075, 0.075), poleMat);
  arm.position.set(0.28, 3.3, 0);
  group.add(arm);

  const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), makeLanternBulbMat(registry, 4.6));
  bulb.position.set(0.55, 3.0, 0);
  group.add(bulb);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.2, 6), poleMat);
  cap.position.set(0.55, 3.2, 0);
  group.add(cap);

  // Every lamp casts a warm golden pool on the ground at night!
  addGroundGlowPool(group, registry, 0.55, 0, 4.2, 0.58);

  if (withPointLight) {
    const pLight = new THREE.PointLight(0xffbe5c, 0, 15, 1.5);
    pLight.position.set(0.55, 2.85, 0);
    group.add(pLight);
    registry.pointLights.push({ light: pLight, maxIntensity: 6.5 });
  }

  shadowOn(group, true, false);
  return group;
}
