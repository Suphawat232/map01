import * as THREE from 'three';
import type { AnimatedActor } from './buildStructures';
import { createDirtPathTexture, createNumberTagTexture, createSoilTexture, createWaterTexture } from './textures';

function stdMat(
  color: number,
  roughness = 0.84,
  metalness = 0.04,
  flatShading = true
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, flatShading });
}

function shadowOn(obj: THREE.Object3D, cast = true, receive = true) {
  obj.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

export function buildBigTree(): THREE.Group {
  const group = new THREE.Group();
  const bark = stdMat(0x8e603d, 0.92, 0.02);

  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const root = new THREE.Mesh(new THREE.ConeGeometry(0.56, 1.9, 5), bark);
    root.position.set(Math.cos(ang) * 0.9, 0.45, Math.sin(ang) * 0.9);
    root.rotation.z = -Math.cos(ang) * 0.72;
    root.rotation.x = Math.sin(ang) * 0.72;
    group.add(root);
  }

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 1.22, 4.4, 7), bark);
  trunk.position.set(0, 2.1, 0);
  group.add(trunk);

  [0.2, 1.8, 3.5, 5.0].forEach((ang, i) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.44, 2.7, 5), bark);
    b.position.set(Math.cos(ang) * 1.2, 3.9 + (i % 2) * 0.4, Math.sin(ang) * 1.2);
    b.rotation.z = -Math.cos(ang) * 0.68;
    b.rotation.x = Math.sin(ang) * 0.68;
    group.add(b);
  });

  const greens = [0x47a445, 0x5cc053, 0x3b8f3b, 0x73ce5f, 0x8cdb6b];
  const puffs: Array<[number, number, number, number]> = [
    [0, 6.1, 0, 2.65],
    [-2.55, 5.05, 0.95, 1.95],
    [2.6, 5.15, 0.85, 2.0],
    [-1.65, 5.2, -1.95, 1.9],
    [1.85, 5.3, -1.85, 1.95],
    [-3.25, 4.6, -0.6, 1.6],
    [3.35, 4.6, -0.5, 1.65],
    [0.2, 7.2, -0.4, 1.92],
    [-1.35, 6.5, 1.15, 1.7],
    [1.45, 6.6, 1.05, 1.75],
  ];
  puffs.forEach(([x, y, z, r], i) => {
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), stdMat(greens[i % greens.length], 0.8, 0.02));
    puff.scale.set(1.12, 0.78, 1.08);
    puff.position.set(x, y, z);
    puff.rotation.set(i * 0.5, i * 1.1, 0);
    group.add(puff);
  });

  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.8, 4), stdMat(0x5eb344, 0.85));
    tuft.position.set(Math.cos(ang) * 1.72, 0.32, Math.sin(ang) * 1.58);
    group.add(tuft);
  }

  shadowOn(group);
  return group;
}

export function buildMangoTree(): THREE.Group {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.58, 3.1, 6), stdMat(0x7c5333, 0.92));
  trunk.position.set(0, 1.55, 0);
  group.add(trunk);

  const greens = [0x3b8e36, 0x52ab44, 0x6ac252];
  [
    [0, 4.0, 0, 1.9],
    [-1.25, 3.5, 0.52, 1.3],
    [1.25, 3.6, 0.42, 1.3],
    [0, 3.6, -1.15, 1.3],
    [0.1, 5.1, 0.1, 1.3],
  ].forEach(([x, y, z, r], i) => {
    const p = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), stdMat(greens[i % greens.length], 0.82));
    p.position.set(x, y, z);
    group.add(p);
  });

  const mangoMat = stdMat(0xf59e0b, 0.48, 0.04);
  for (let i = 0; i < 9; i++) {
    const ang = (i / 9) * Math.PI * 2;
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.2, 4, 5), mangoMat);
    m.position.set(Math.cos(ang) * 1.5, 3.0 + (i % 2) * 0.48, Math.sin(ang) * 1.5);
    m.rotation.z = 0.22;
    group.add(m);
  }

  shadowOn(group);
  return group;
}

export function buildSoursopTree(): THREE.Group {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.45, 2.7, 6), stdMat(0x6e4a2f, 0.92));
  trunk.position.set(0, 1.35, 0);
  group.add(trunk);

  const greens = [0x2c7e37, 0x419b47, 0x56b454];
  [
    [0, 3.5, 0, 1.5],
    [-0.95, 3.1, 0.42, 1.05],
    [0.95, 3.2, -0.32, 1.05],
    [0, 4.55, 0, 1.05],
  ].forEach(([x, y, z, r], i) => {
    const p = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), stdMat(greens[i % greens.length], 0.82));
    p.position.set(x, y, z);
    group.add(p);
  });

  const fruitMat = stdMat(0x65a30d, 0.68, 0.02);
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2 + 0.3;
    const f = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), fruitMat);
    f.scale.set(0.85, 1.28, 0.85);
    f.position.set(Math.cos(ang) * 1.2, 2.6 + (i % 2) * 0.38, Math.sin(ang) * 1.2);
    group.add(f);
  }

  shadowOn(group);
  return group;
}

export function buildBananaCluster(): { group: THREE.Group; actor: AnimatedActor } {
  const group = new THREE.Group();
  const stemMat = stdMat(0x7fb047, 0.84);
  const leafMat = stdMat(0x45a83a, 0.68);
  const bananaMat = stdMat(0xfacc15, 0.56);

  const leafGroups: THREE.Object3D[] = [];
  [
    [0, 0, 1.08],
    [-1.45, 0.72, 0.92],
    [1.35, 0.52, 0.96],
    [0.2, -1.25, 0.84],
  ].forEach(([ox, oz, sc], idx) => {
    const plant = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.25, 3.05, 6), stemMat);
    stem.position.set(0, 1.52, 0);
    plant.add(stem);

    const crown = new THREE.Group();
    crown.position.set(0, 2.95, 0);
    for (let l = 0; l < 6; l++) {
      const ang = (l / 6) * Math.PI * 2 + idx * 0.4;
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.06, 2.2), leafMat);
      leaf.position.set(Math.cos(ang) * 0.88, (l % 2) * 0.18, Math.sin(ang) * 0.88);
      leaf.rotation.y = -ang + Math.PI / 2;
      leaf.rotation.x = 0.42;
      crown.add(leaf);
    }
    plant.add(crown);
    leafGroups.push(crown);

    if (idx < 2) {
      const bunch = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.52, 4, 6), bananaMat);
      bunch.position.set(0.32, 2.28, 0.25);
      bunch.rotation.z = 0.16;
      plant.add(bunch);
      const heart = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.32, 5), stdMat(0x9f1239, 0.72));
      heart.rotation.x = Math.PI;
      heart.position.set(0.38, 1.72, 0.25);
      plant.add(heart);
    }

    plant.position.set(ox, 0, oz);
    plant.scale.setScalar(sc);
    group.add(plant);
  });

  shadowOn(group);
  return {
    group,
    actor: {
      update: (time) => {
        leafGroups.forEach((cg, i) => {
          cg.rotation.z = Math.sin(time * 1.1 + i * 1.4) * 0.045;
          cg.rotation.x = Math.cos(time * 0.9 + i * 1.1) * 0.03;
        });
      },
    },
  };
}

export function buildTamarindHedge(): THREE.Group {
  const group = new THREE.Group();
  const greens = [0x3d8835, 0x52a343, 0x67b84f];
  const trunkMat = stdMat(0x70492b, 0.9);

  for (let i = 0; i < 9; i++) {
    const x = -8.0 + i * 2.0;
    const z = (i % 2) * 0.38;
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 1.05, 5), trunkMat);
    t.position.set(x, 0.525, z);
    group.add(t);

    const h = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.95 + (i % 3) * 0.18, 0),
      stdMat(greens[i % greens.length], 0.84)
    );
    h.scale.set(1.18, 1.12 + (i % 2) * 0.24, 0.92);
    h.position.set(x, 1.3 + (i % 2) * 0.22, z);
    group.add(h);
  }
  shadowOn(group);
  return group;
}

export function buildChrysanthemumBed(): { group: THREE.Group; actor: AnimatedActor } {
  const group = new THREE.Group();
  const leafMat = stdMat(0x3f9634, 0.85);
  const yellowMat = stdMat(0xfacc15, 0.62);
  const whiteMat = stdMat(0xfefce8, 0.62);
  const woodMat = stdMat(0x946138, 0.88);

  const patches: Array<[number, number]> = [
    [0, 0],
    [-1.6, 0.85],
    [1.35, -1.05],
    [-7.4, -3.2],
  ];

  patches.forEach(([px, pz], idx) => {
    const bed = new THREE.Group();
    const border = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.3, 1.85), woodMat);
    border.position.set(0, 0.15, 0);
    bed.add(border);

    const soil = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.32, 1.6), stdMat(0x5b3b23, 0.95));
    soil.position.set(0, 0.17, 0);
    bed.add(soil);

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        const fx = -0.84 + c * 0.56;
        const fz = -0.45 + r * 0.45;
        const tuft = new THREE.Mesh(new THREE.DodecahedronGeometry(0.19, 0), leafMat);
        tuft.position.set(fx, 0.4, fz);
        bed.add(tuft);
        const bloom = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.13, 0),
          (r + c + idx) % 3 === 0 ? whiteMat : yellowMat
        );
        bloom.position.set(fx, 0.58, fz);
        bed.add(bloom);
      }
    }
    bed.position.set(px, 0, pz);
    bed.rotation.y = (idx - 1) * 0.15;
    group.add(bed);
  });

  // Animated daytime butterflies fluttering around the flowers!
  const butterflies: Array<{ root: THREE.Group; lWing: THREE.Mesh; rWing: THREE.Mesh; phase: number; cx: number; cz: number }> = [];
  const bfColors = [0xfde047, 0xf472b6, 0x38bdf8, 0xfb923c];
  for (let i = 0; i < 4; i++) {
    const bf = new THREE.Group();
    const wMat = stdMat(bfColors[i], 0.5, 0.0, false);
    wMat.side = THREE.DoubleSide;
    const lWing = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.18), wMat);
    lWing.position.x = -0.12;
    const rWing = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.18), wMat);
    rWing.position.x = 0.12;
    bf.add(lWing, rWing);
    const cx = i < 3 ? 0 : -7.2;
    const cz = i < 3 ? 0 : -3.0;
    bf.position.set(cx, 1.4, cz);
    group.add(bf);
    butterflies.push({ root: bf, lWing, rWing, phase: i * 1.6, cx, cz });
  }

  shadowOn(group);
  return {
    group,
    actor: {
      update: (time) => {
        for (const b of butterflies) {
          const a = time * 0.9 + b.phase;
          b.root.position.set(
            b.cx + Math.cos(a) * 1.6,
            1.25 + Math.sin(time * 2.2 + b.phase) * 0.35,
            b.cz + Math.sin(a * 1.4) * 1.2
          );
          b.root.rotation.y = a;
          const flap = Math.sin(time * 16 + b.phase) * 0.9;
          b.lWing.rotation.y = flap;
          b.rWing.rotation.y = -flap;
        }
      },
    },
  };
}

export function buildHerbBed(): THREE.Group {
  const group = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.38, 2.3), stdMat(0x946138, 0.86));
  frame.position.set(0, 0.19, 0);
  group.add(frame);

  const soil = new THREE.Mesh(new THREE.BoxGeometry(3.18, 0.4, 1.98), stdMat(0x4f341e, 0.96));
  soil.position.set(0, 0.2, 0);
  group.add(soil);

  const shrubGreens = [0x15803d, 0x16a34a, 0x22c55e];
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 4; c++) {
      const bush = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.34 + ((r + c) % 2) * 0.08, 0),
        stdMat(shrubGreens[(r + c) % shrubGreens.length], 0.8)
      );
      bush.position.set(-1.08 + c * 0.72, 0.58, -0.46 + r * 0.92);
      group.add(bush);
    }
  }
  shadowOn(group);
  return group;
}

export function buildRaisedVegBed(
  maxAnisotropy: number,
  opts: { width?: number; depth?: number; style?: 'lettuce' | 'trellis' | 'em'; tagText?: string }
): THREE.Group {
  const group = new THREE.Group();
  const w = opts.width ?? 4.0;
  const d = opts.depth ?? 3.0;

  const woodMat = stdMat(0xab713b, 0.84);
  const soilMat = new THREE.MeshStandardMaterial({
    map: createSoilTexture(maxAnisotropy),
    roughness: 0.96,
  });

  const frame = new THREE.Mesh(new THREE.BoxGeometry(w, 0.54, d), woodMat);
  frame.position.set(0, 0.27, 0);
  group.add(frame);

  const soil = new THREE.Mesh(new THREE.BoxGeometry(w - 0.34, 0.58, d - 0.34), soilMat);
  soil.position.set(0, 0.29, 0);
  group.add(soil);

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.66, 0.24), stdMat(0x7c4d25, 0.88));
      p.position.set(sx * (w / 2 - 0.05), 0.33, sz * (d / 2 - 0.05));
      group.add(p);
    }
  }

  if (opts.style === 'em') {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 6; c++) {
        const px = -w * 0.36 + c * ((w * 0.72) / 5);
        const pz = -d * 0.34 + r * ((d * 0.68) / 3);
        if (r === 0 || r === 2) {
          const plant = new THREE.Mesh(new THREE.DodecahedronGeometry(0.23, 0), stdMat(0x2e8b3a, 0.8));
          plant.scale.set(1, 1.25, 1);
          plant.position.set(px, 0.74, pz);
          group.add(plant);
        } else {
          const top = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 5), stdMat(0x4ea83b, 0.82));
          top.rotation.x = Math.PI;
          top.position.set(px, 0.78, pz);
          group.add(top);
          const root = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.03, 0.16, 5), stdMat(0xf97316, 0.72));
          root.position.set(px, 0.64, pz);
          group.add(root);
        }
      }
    }
  } else if (opts.style === 'trellis') {
    const bambooMat = stdMat(0xb4ab5c, 0.8);
    for (const tx of [-w * 0.3, 0, w * 0.3]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 1.68, 5), bambooMat);
      pole.position.set(tx, 1.24, -d * 0.25);
      group.add(pole);
    }
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, w * 0.72, 5), bambooMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 1.85, -d * 0.25);
    group.add(bar);

    for (let i = 0; i < 6; i++) {
      const vine = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3, 0), stdMat(0x2f853b, 0.82));
      vine.position.set(-w * 0.32 + i * ((w * 0.64) / 5), 1.08 + (i % 2) * 0.4, -d * 0.22);
      group.add(vine);
    }
    for (let c = 0; c < 4; c++) {
      const cab = new THREE.Mesh(new THREE.IcosahedronGeometry(0.29, 0), stdMat(0x65c452, 0.78));
      cab.position.set(-w * 0.3 + c * (w * 0.2), 0.78, d * 0.16);
      group.add(cab);
    }
  } else {
    const greens = [0x84cc16, 0x4ade80, 0x22c55e, 0x65a30d];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        const px = -w * 0.32 + c * ((w * 0.64) / 3);
        const pz = -d * 0.28 + r * ((d * 0.56) / 2);
        const head = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.28 + ((r + c) % 2) * 0.06, 0),
          stdMat(greens[(r + c) % greens.length], 0.78)
        );
        head.position.set(px, 0.78, pz);
        group.add(head);
      }
    }
  }

  if (opts.tagText) {
    const tagTex = createNumberTagTexture(opts.tagText, maxAnisotropy);
    const tag = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.48, 0.08),
      new THREE.MeshStandardMaterial({ map: tagTex, roughness: 0.58 })
    );
    tag.position.set(-w / 2 + 0.36, 0.44, d / 2 + 0.06);
    tag.rotation.z = 0.08;
    group.add(tag);
  }

  shadowOn(group);
  return group;
}

export function buildTerracedPlantingPlot(maxAnisotropy: number): THREE.Group {
  const group = new THREE.Group();
  const soilMat = new THREE.MeshStandardMaterial({
    map: createSoilTexture(maxAnisotropy),
    roughness: 0.96,
  });

  const mound = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 7.0, 1.4, 12), soilMat);
  mound.scale.set(1.25, 1, 0.88);
  mound.position.set(0, 0.58, 0);
  group.add(mound);

  const cabbageMat = stdMat(0x88d166, 0.76);
  const cabbageOuter = stdMat(0x52a346, 0.82);
  for (let i = 0; i < 4; i++) {
    const cx = -3.7 + (i % 2) * 1.95;
    const cz = -1.6 + Math.floor(i / 2) * 1.95;
    const cab = new THREE.Group();
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.75, 0), cabbageMat);
    cab.add(core);
    for (let p = 0; p < 5; p++) {
      const ang = (p / 5) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46, 0), cabbageOuter);
      leaf.scale.set(1.2, 0.45, 0.8);
      leaf.position.set(Math.cos(ang) * 0.64, -0.15, Math.sin(ang) * 0.64);
      cab.add(leaf);
    }
    cab.position.set(cx, 1.62, cz);
    group.add(cab);
  }

  const leekMat = stdMat(0x4ea358, 0.78);
  for (let i = 0; i < 7; i++) {
    const stalk = new THREE.Mesh(new THREE.ConeGeometry(0.25, 2.9 + (i % 3) * 0.42, 5), leekMat);
    stalk.position.set(-0.3 + (i - 3) * 0.42, 2.15, -1.8 + (i % 2) * 1.4);
    stalk.rotation.z = ((i % 3) - 1) * 0.14;
    group.add(stalk);
  }

  const leafShades = [0x84cc16, 0x4ade80, 0x65a30d, 0xa3e635];
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 3; c++) {
      const leaf = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.48, 0),
        stdMat(leafShades[(r + c) % leafShades.length], 0.8)
      );
      leaf.scale.set(1.0, 1.22, 1.0);
      leaf.position.set(2.25 + c * 1.4, 1.48, -2.55 + r * 1.28);
      group.add(leaf);
    }
  }

  shadowOn(group);
  return group;
}

export function buildFishPond(
  maxAnisotropy: number,
  radiusX = 3.8,
  radiusZ = 2.6,
  withDeck = false
): { group: THREE.Group; actor: AnimatedActor } {
  const group = new THREE.Group();

  const bank = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.07, 0.28, 14), stdMat(0xd0be90, 0.9));
  bank.scale.set(radiusX + 0.38, 1, radiusZ + 0.38);
  bank.position.set(0, 0.06, 0);
  group.add(bank);

  const waterTex = createWaterTexture(maxAnisotropy);
  const waterMat = new THREE.MeshPhysicalMaterial({
    map: waterTex,
    color: 0x3ec5ff,
    roughness: 0.12,
    metalness: 0.08,
    clearcoat: 0.9,
    transparent: true,
    opacity: 0.92,
  });
  const water = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.16, 14), waterMat);
  water.scale.set(radiusX, 1, radiusZ);
  water.position.set(0, 0.14, 0);
  group.add(water);

  // Subtle white shoreline foam ring
  const foam = new THREE.Mesh(
    new THREE.TorusGeometry(1, 0.025, 5, 22),
    new THREE.MeshBasicMaterial({ color: 0xe6f8ff, transparent: true, opacity: 0.65 })
  );
  foam.rotation.x = Math.PI / 2;
  foam.scale.set(radiusX * 0.97, radiusZ * 0.97, 1);
  foam.position.set(0, 0.23, 0);
  group.add(foam);

  const rockMat = stdMat(0x8e9aa2, 0.88);
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2 + 0.15;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32 + (i % 3) * 0.14, 0), rockMat);
    rock.scale.set(1.22, 0.72, 1.0);
    rock.position.set(Math.cos(ang) * (radiusX + 0.15), 0.24, Math.sin(ang) * (radiusZ + 0.15));
    group.add(rock);
  }

  const padMat = stdMat(0x2ea84b, 0.76);
  for (let i = 0; i < 4; i++) {
    const ang = i * 1.6 + 0.5;
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.05, 8, 1, false, 0.25, Math.PI * 1.8), padMat);
    pad.position.set(Math.cos(ang) * (radiusX * 0.45), 0.25, Math.sin(ang) * (radiusZ * 0.45));
    group.add(pad);
  }

  if (withDeck) {
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.2, 1.45), stdMat(0x946138, 0.84));
    deck.position.set(-radiusX * 0.72, 0.38, 0);
    group.add(deck);
    for (const sz of [-0.55, 0.55]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.78, 5), stdMat(0x613b20, 0.9));
      p.position.set(-radiusX * 0.92, 0.22, sz);
      group.add(p);
    }
  }

  const fishes: Array<{ mesh: THREE.Group; radius: number; speed: number; phase: number }> = [];
  const fishColors = [0xf97316, 0xffffff, 0xf59e0b, 0xef4444];
  for (let i = 0; i < 4; i++) {
    const fish = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.54, 5), stdMat(fishColors[i], 0.42));
    body.rotation.x = Math.PI / 2;
    fish.add(body);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.22, 4), stdMat(fishColors[i], 0.42));
    tail.rotation.x = -Math.PI / 2;
    tail.position.z = -0.34;
    fish.add(tail);
    fish.position.y = 0.23;
    group.add(fish);
    fishes.push({ mesh: fish, radius: 0.45 + (i % 2) * 0.2, speed: 0.52 + i * 0.12, phase: i * 1.57 });
  }

  shadowOn(group, false, true);
  return {
    group,
    actor: {
      update: (time) => {
        waterTex.offset.x = (time * 0.03) % 1;
        waterTex.offset.y = (time * 0.018) % 1;
        for (const f of fishes) {
          const a = time * f.speed + f.phase;
          const x = Math.cos(a) * radiusX * f.radius;
          const z = Math.sin(a) * radiusZ * f.radius;
          f.mesh.position.set(x, 0.23, z);
          f.mesh.rotation.y = Math.atan2(-Math.sin(a) * radiusX, Math.cos(a) * radiusZ);
        }
      },
    },
  };
}

export function buildFrogPond(maxAnisotropy: number): {
  group: THREE.Group;
  actor: AnimatedActor;
} {
  const { group, actor: baseActor } = buildFishPond(maxAnisotropy, 3.4, 2.6, false);

  const giantPad = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.18, 0.08, 10, 1, false, 0.3, Math.PI * 1.8),
    stdMat(0x27ae60, 0.76)
  );
  giantPad.position.set(0.25, 0.26, 0.25);
  group.add(giantPad);

  for (const [lx, lz] of [[-1.3, -0.75], [1.45, -0.55], [-0.8, 1.2]] as const) {
    const lotus = new THREE.Mesh(new THREE.DodecahedronGeometry(0.25, 0), stdMat(0xf472b6, 0.6));
    lotus.position.set(lx, 0.39, lz);
    group.add(lotus);
  }

  for (let i = 0; i < 4; i++) {
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.45, 5), stdMat(0x4d7c0f, 0.85));
    stalk.position.set(-2.7 + i * 0.28, 0.72, -1.55 + (i % 2) * 0.42);
    group.add(stalk);
    const tip = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.22, 4, 5), stdMat(0x78350f, 0.92));
    tip.position.set(-2.7 + i * 0.28, 1.36, -1.55 + (i % 2) * 0.42);
    group.add(tip);
  }

  const frog = new THREE.Group();
  const fGreen = stdMat(0x52b832, 0.65);
  const fBelly = stdMat(0xe5f9b2, 0.72);
  const fSpot = stdMat(0x2f701d, 0.72);

  const fBody = new THREE.Mesh(new THREE.DodecahedronGeometry(0.72, 0), fGreen);
  fBody.scale.set(1.06, 0.74, 1.22);
  fBody.position.set(0, 0.44, 0);
  frog.add(fBody);

  const belly = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.24, 0.72), fBelly);
  belly.position.set(0, 0.26, 0.16);
  frog.add(belly);

  for (const [sx, sz] of [[-0.25, -0.22], [0.24, 0.05], [0, -0.42]] as const) {
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.15, 5, 5), fSpot);
    sp.position.set(sx, 0.8, sz);
    frog.add(sp);
  }

  for (const sx of [-0.34, 0.34]) {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.24, 7, 6), fGreen);
    dome.position.set(sx, 0.88, 0.5);
    frog.add(dome);
    const white = new THREE.Mesh(new THREE.SphereGeometry(0.16, 7, 6), stdMat(0xffffff, 0.32));
    white.position.set(sx, 0.9, 0.62);
    frog.add(white);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.085, 6, 5), stdMat(0x111827, 0.22));
    pupil.position.set(sx, 0.9, 0.73);
    frog.add(pupil);
  }

  // Cute rosy cheeks on the frog!
  for (const sx of [-0.45, 0.45]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.11, 5, 5), stdMat(0xfda4af, 0.65));
    cheek.position.set(sx, 0.58, 0.56);
    frog.add(cheek);
  }

  frog.position.set(0.25, 0.27, 0.25);
  frog.rotation.y = -0.5;
  group.add(frog);

  shadowOn(frog);
  return {
    group,
    actor: {
      update: (time, dt) => {
        baseActor.update(time, dt);
        frog.scale.y = 1 + Math.sin(time * 2.4) * 0.065;
        frog.position.y = 0.27 + Math.max(0, Math.sin(time * 0.95)) * 0.1;
      },
    },
  };
}

export function buildCanalAndBridge(maxAnisotropy: number): {
  group: THREE.Group;
  actor: AnimatedActor;
} {
  const group = new THREE.Group();

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(5.6, 0.14, 15.6),
    new THREE.Vector3(14.5, 0.14, 15.6),
    new THREE.Vector3(23.2, 0.14, 15.6),
    new THREE.Vector3(26.2, 0.14, 11.4),
    new THREE.Vector3(26.2, 0.14, 4.0),
    new THREE.Vector3(23.4, 0.14, -1.6),
    new THREE.Vector3(14.5, 0.14, -2.0),
    new THREE.Vector3(6.8, 0.14, -2.0),
  ]);

  const waterTex = createWaterTexture(maxAnisotropy);
  waterTex.repeat.set(1, 10);

  const segs = 54;
  const halfW = 1.5;
  const bankHalfW = 1.92;
  const waterVerts: number[] = [];
  const waterUvs: number[] = [];
  const bankVerts: number[] = [];
  const up = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const p = curve.getPoint(t);
    const tangent = curve.getTangent(t).normalize();
    const right = new THREE.Vector3().crossVectors(tangent, up).normalize();

    const wl = p.clone().addScaledVector(right, -halfW);
    const wr = p.clone().addScaledVector(right, halfW);
    waterVerts.push(wl.x, 0.17, wl.z, wr.x, 0.17, wr.z);
    waterUvs.push(0, t, 1, t);

    const bl = p.clone().addScaledVector(right, -bankHalfW);
    const br = p.clone().addScaledVector(right, bankHalfW);
    bankVerts.push(bl.x, 0.08, bl.z, br.x, 0.08, br.z);
  }

  const indices: number[] = [];
  for (let i = 0; i < segs; i++) {
    const a = i * 2;
    indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }

  const waterGeo = new THREE.BufferGeometry();
  waterGeo.setAttribute('position', new THREE.Float32BufferAttribute(waterVerts, 3));
  waterGeo.setAttribute('uv', new THREE.Float32BufferAttribute(waterUvs, 2));
  waterGeo.setIndex(indices);
  waterGeo.computeVertexNormals();

  const waterMesh = new THREE.Mesh(
    waterGeo,
    new THREE.MeshPhysicalMaterial({
      map: waterTex,
      color: 0x1aa4f5,
      roughness: 0.14,
      metalness: 0.08,
      clearcoat: 0.9,
    })
  );
  waterMesh.receiveShadow = true;
  group.add(waterMesh);

  const bankGeo = new THREE.BufferGeometry();
  bankGeo.setAttribute('position', new THREE.Float32BufferAttribute(bankVerts, 3));
  bankGeo.setIndex(indices);
  bankGeo.computeVertexNormals();
  const bankMesh = new THREE.Mesh(bankGeo, stdMat(0xd6c091, 0.94));
  bankMesh.receiveShadow = true;
  group.add(bankMesh);

  // Cute arched red-brown wooden bridge connecting the path across the canal to the 4 veg beds
  const bridge = new THREE.Group();
  const woodMat = stdMat(0x946138, 0.82);
  const railMat = stdMat(0xc48f5a, 0.82);
  for (let i = 0; i < 9; i++) {
    const t = i / 8 - 0.5;
    const archY = 0.25 + Math.cos(t * Math.PI) * 0.72;
    const plank = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.13, 0.54), woodMat);
    plank.position.set(0, archY, t * 4.5);
    plank.rotation.x = Math.sin(t * Math.PI) * 0.4;
    bridge.add(plank);
  }
  for (const sx of [-1.05, 1.05]) {
    for (const tz of [-1.85, 0, 1.85]) {
      const h = tz === 0 ? 1.65 : 1.08;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.15, h, 0.15), woodMat);
      post.position.set(sx, h / 2 + 0.18, tz);
      bridge.add(post);
    }
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 3.9), railMat);
    r.position.set(sx, 1.4, 0);
    bridge.add(r);
  }
  bridge.position.set(13.8, 0, 15.6);
  group.add(bridge);
  shadowOn(bridge);

  // Two golden/orange koi fish cruising through คลองไส้ไก่!
  const canalFish = [0xfbbf24, 0xf97316].map((col, i) => {
    const fg = new THREE.Group();
    const fBody = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.48, 5), stdMat(col, 0.42));
    fBody.rotation.x = Math.PI / 2;
    fg.add(fBody);
    group.add(fg);
    return { fg, offset: i * 0.5 };
  });

  return {
    group,
    actor: {
      update: (time) => {
        waterTex.offset.y = -(time * 0.095) % 1;
        for (const f of canalFish) {
          const ft = (time * 0.055 + f.offset) % 1;
          const pos = curve.getPoint(ft);
          const tan = curve.getTangent(ft);
          f.fg.position.set(pos.x, 0.24, pos.z);
          f.fg.rotation.y = Math.atan2(tan.x, tan.z);
        }
      },
    },
  };
}

export function buildWindingDirtPath(maxAnisotropy: number): THREE.Group {
  const group = new THREE.Group();
  const pathTex = createDirtPathTexture(maxAnisotropy);
  const pathMat = new THREE.MeshStandardMaterial({
    map: pathTex,
    roughness: 0.94,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.06, 26.8),
    new THREE.Vector3(0, 0.06, 20.5),
    new THREE.Vector3(-0.3, 0.06, 13.5),
    new THREE.Vector3(-1.3, 0.06, 6.8),
    new THREE.Vector3(1.1, 0.06, 0.2),
    new THREE.Vector3(-0.8, 0.06, -7.2),
  ]);

  const segs = 44;
  const halfW = 2.05;
  const verts: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const up = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const p = curve.getPoint(t);
    const tangent = curve.getTangent(t).normalize();
    const right = new THREE.Vector3().crossVectors(tangent, up).normalize();
    const w = halfW * (0.9 + Math.sin(t * Math.PI) * 0.14);

    const l = p.clone().addScaledVector(right, -w);
    const r = p.clone().addScaledVector(right, w);
    verts.push(l.x, 0.06, l.z, r.x, 0.06, r.z);
    uvs.push(0, t, 1, t);

    if (i < segs) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }

    if (i > 4 && i < segs - 1 && i % 2 === 0) {
      for (const side of [-1, 1]) {
        const edge = p.clone().addScaledVector(right, side * (w + 0.34));
        const bush = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.3 + (i % 3) * 0.07, 0),
          stdMat(i % 4 === 0 ? 0x62c246 : 0x45a337, 0.84)
        );
        bush.position.set(edge.x, 0.2, edge.z);
        bush.castShadow = true;
        bush.receiveShadow = true;
        group.add(bush);

        if (i % 4 === 0) {
          const fl = new THREE.Mesh(
            new THREE.DodecahedronGeometry(0.12, 0),
            stdMat(side > 0 ? 0xfacc15 : 0xf472b6, 0.65)
          );
          fl.position.set(edge.x, 0.45, edge.z);
          group.add(fl);
        }
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, pathMat);
  mesh.receiveShadow = true;
  group.add(mesh);

  const stoneMat = stdMat(0xe0d8ca, 0.88);
  const stones: Array<[number, number]> = [
    [-3.2, 15.6], [-5.2, 15.5], [-7.2, 15.3], [-9.2, 15.1],
    [2.6, 17.6], [4.5, 17.2], [7.2, 17.2], [9.6, 17.2], [11.8, 17.2], [13.8, 17.6],
    [-4.2, -3.5], [-7.2, -3.5], [-16.8, -3.5], [-19.4, -3.5],
    [3.5, -14.2], [6.2, -16.2],
  ];
  for (const [sx, sz] of stones) {
    const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.66, 0.09, 6), stoneMat);
    stone.position.set(sx, 0.045, sz);
    stone.rotation.y = (sx + sz) * 0.4;
    stone.receiveShadow = true;
    group.add(stone);
  }

  return group;
}
