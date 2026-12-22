import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  buildBananaCluster,
  buildBigTree,
  buildCanalAndBridge,
  buildChrysanthemumBed,
  buildFishPond,
  buildFrogPond,
  buildHerbBed,
  buildMangoTree,
  buildRaisedVegBed,
  buildSoursopTree,
  buildTamarindHedge,
  buildTerracedPlantingPlot,
  buildWindingDirtPath,
} from './buildNature';
import {
  buildBambooFrame,
  buildChickenCoop,
  buildCompostHut,
  buildCoralVineArch,
  buildEntranceArch,
  buildGreenhouse,
  buildGuestHouse,
  buildMicrobialBank,
  buildMushroomFarm,
  buildPavilion,
  buildPigPen,
  buildRestroom,
  buildStreetLamp,
  buildWelcomeSign,
  buildWoodenFence,
  type AnimatedActor,
  type NightLightRegistry,
} from './buildStructures';
import { MAP_LOCATIONS, OVERVIEW_CAMERA, type MapLocation } from './locations';
import { createSkyDome } from './skyShader';
import { createGrassTexture } from './textures';

export type LabelMode = 'all' | 'important' | 'off';

export interface SceneController {
  setTimeOfDay: (hour: number) => void;
  focusLocation: (id: string | null) => void;
  resetView: () => void;
  setTopDownView: () => void;
  registerLabelEl: (id: string, el: HTMLButtonElement | null) => void;
  setLabelMode: (mode: LabelMode) => void;
  setAutoRotate: (enabled: boolean) => void;
  dispose: () => void;
}

export interface SceneCallbacks {
  onSelectLocation: (loc: MapLocation | null) => void;
}

const _v3 = new THREE.Vector3();
const _sunDir = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

// Sky gradient palettes
const _zenithDay = new THREE.Color(0x3a9ee8);
const _midDay = new THREE.Color(0x88cdf6);
const _horizonDay = new THREE.Color(0xe6f6ff);

const _zenithSunset = new THREE.Color(0x3f477d);
const _midSunset = new THREE.Color(0xde7a63);
const _horizonSunset = new THREE.Color(0xffca8a);

const _zenithNight = new THREE.Color(0x091326);
const _midNight = new THREE.Color(0x132445);
const _horizonNight = new THREE.Color(0x233863);

const _tmpZ = new THREE.Color();
const _tmpM = new THREE.Color();
const _tmpH = new THREE.Color();
const _sunDay = new THREE.Color(0xfff6d8);
const _sunSunset = new THREE.Color(0xff9a52);
const _moonNight = new THREE.Color(0xa6c8ff);
const _sunCol = new THREE.Color();

const _hemiSkyDay = new THREE.Color(0xcff0ff);
const _hemiSkyNight = new THREE.Color(0x273c6a);
const _hemiGroundDay = new THREE.Color(0x69b04a);
const _hemiGroundNight = new THREE.Color(0x15251e);

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export function createSchoolMapScene(
  container: HTMLElement,
  callbacks: SceneCallbacks
): SceneController {
  const isSoftwareGl = detectSoftwareGl();

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setSize(
    container.clientWidth || window.innerWidth,
    container.clientHeight || window.innerHeight
  );
  container.appendChild(renderer.domElement);

  const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

  const scene = new THREE.Scene();
  scene.background = _horizonDay.clone();
  scene.fog = new THREE.FogExp2(0xe6f6ff, 0.0048);

  // Gradient sky dome
  const skyDome = createSkyDome();
  scene.add(skyDome.mesh);

  // Studio PMREM reflections for glossy water, glass greenhouse & metal roofs
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  pmremGenerator.dispose();

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;
  const camera = new THREE.PerspectiveCamera(42, width / height, 0.5, 480);
  camera.position.set(0, 32, 54);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 1.0, 2.0);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.minDistance = 8;
  controls.maxDistance = 115;
  controls.maxPolarAngle = Math.PI * 0.475;
  controls.minPolarAngle = 0.08;
  controls.autoRotateSpeed = 0.48;
  controls.update();

  // Warm/Cool 3-point outdoor lighting rig
  const hemiLight = new THREE.HemisphereLight(0xcff0ff, 0x69b04a, 0.92);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff6d8, 2.1);
  sunLight.position.set(36, 52, 32);
  sunLight.castShadow = !isSoftwareGl;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 5;
  sunLight.shadow.camera.far = 170;
  sunLight.shadow.camera.left = -54;
  sunLight.shadow.camera.right = 54;
  sunLight.shadow.camera.top = 44;
  sunLight.shadow.camera.bottom = -44;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.03;
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight(0xc2e3ff, 0.52);
  rimLight.position.set(-34, 24, -36);
  scene.add(rimLight);

  const nightLights: NightLightRegistry = {
    emissiveMaterials: [],
    pointLights: [],
    glowHalos: [],
  };
  const actors: AnimatedActor[] = [];
  const clickables: THREE.Object3D[] = [];

  // Ground meadow & subtle terraced plateau rim
  const grassTex = createGrassTexture(maxAnisotropy);
  const groundMat = new THREE.MeshStandardMaterial({
    map: grassTex,
    roughness: 0.92,
    metalness: 0.0,
  });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(195, 48), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Softly brighter courtyard turf inside the fence
  const yardMat = new THREE.MeshStandardMaterial({
    color: 0x82cf5e,
    roughness: 0.92,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(72, 46), yardMat);
  yard.rotation.x = -Math.PI / 2;
  yard.position.set(0, 0.02, -1);
  yard.receiveShadow = true;
  scene.add(yard);

  // Rolling emerald countryside hills on the horizon
  const hillColors = [0x61b246, 0x52a13c, 0x73c254, 0x4a9438];
  const hillData: Array<[number, number, number, number, number]> = [
    [-74, -72, 30, 14, 24],
    [-26, -82, 38, 17, 26],
    [32, -80, 34, 15, 26],
    [80, -62, 30, 13, 24],
    [-86, -8, 28, 11, 32],
    [88, 6, 29, 12, 32],
    [-76, 52, 26, 9, 22],
    [76, 56, 26, 10, 22],
  ];
  hillData.forEach(([hx, hz, rx, ry, rz], i) => {
    const hill = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1, 1),
      new THREE.MeshStandardMaterial({
        color: hillColors[i % hillColors.length],
        roughness: 0.9,
        flatShading: true,
      })
    );
    hill.scale.set(rx, ry, rz);
    hill.position.set(hx, ry * 0.24 - 1.6, hz);
    hill.receiveShadow = true;
    scene.add(hill);
  });

  // Instanced background trees around the perimeter
  const bgTreeCount = 54;
  const trunkGeo = new THREE.CylinderGeometry(0.32, 0.46, 2.3, 5);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7c5333, roughness: 0.92, flatShading: true });
  const crownGeo = new THREE.IcosahedronGeometry(2.0, 0);
  const crownMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82, flatShading: true });

  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, bgTreeCount);
  const crownInst = new THREE.InstancedMesh(crownGeo, crownMat, bgTreeCount);
  const dummy = new THREE.Object3D();
  const cTmp = new THREE.Color();
  const bgGreens = [0x4ba344, 0x5eb84f, 0x3b8f39, 0x72c65c];

  for (let i = 0; i < bgTreeCount; i++) {
    const ang = (i / bgTreeCount) * Math.PI * 2 + Math.sin(i * 4.1) * 0.08;
    const isFront = Math.sin(ang) > 0.62 && Math.abs(Math.cos(ang)) < 0.55;
    const dist = (isFront ? 72 : 49) + ((i * 13) % 26);
    const tx = Math.cos(ang) * dist;
    const tz = Math.sin(ang) * (dist * 0.78);
    const sc = 0.88 + ((i * 7) % 10) * 0.07;

    dummy.position.set(tx, 1.15 * sc, tz);
    dummy.scale.set(sc, sc, sc);
    dummy.rotation.set(0, i * 0.7, 0);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, 3.35 * sc, tz);
    dummy.scale.set(sc * 1.05, sc * (0.95 + (i % 3) * 0.16), sc * 1.05);
    dummy.updateMatrix();
    crownInst.setMatrixAt(i, dummy.matrix);
    cTmp.setHex(bgGreens[i % bgGreens.length]);
    crownInst.setColorAt(i, cTmp);
  }
  trunkInst.instanceMatrix.needsUpdate = true;
  crownInst.instanceMatrix.needsUpdate = true;
  if (crownInst.instanceColor) crownInst.instanceColor.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  crownInst.computeBoundingSphere();
  scene.add(trunkInst, crownInst);

  // Winding dirt path & stepping stones
  scene.add(buildWindingDirtPath(maxAnisotropy));

  function addLandmark(id: string, group: THREE.Group, pos: [number, number, number], rotY = 0) {
    group.position.set(pos[0], pos[1], pos[2]);
    group.rotation.y = rotY;
    group.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.userData.locationId = id;
      }
    });
    clickables.push(group);
    scene.add(group);
  }

  // Front (South)
  addLandmark('fence', buildWoodenFence(), [0, 0, 0], 0);
  addLandmark('entrance', buildEntranceArch(maxAnisotropy, nightLights), [0, 0, 20.4], 0);
  addLandmark('welcome_sign', buildWelcomeSign(maxAnisotropy, nightLights), [5.6, 0, 18.0], -0.25);

  // Center Zone
  addLandmark('coral_arch', buildCoralVineArch(nightLights), [-0.8, 0, -7.2], 0);
  const mums = buildChrysanthemumBed();
  addLandmark('chrysanthemum', mums.group, [3.6, 0, 6.8], 0);
  actors.push(mums.actor);
  const coop = buildChickenCoop(nightLights);
  addLandmark('chicken_coop', coop.group, [-23.2, 0, 3.0], 0.45);
  actors.push(coop.actor);

  // Left Zone
  addLandmark('mango_tree', buildMangoTree(), [-30.0, 0, 16.0], 0.3);
  addLandmark('nursery', buildGreenhouse(nightLights), [-22.8, 0, 16.0], 0.1);
  const pigPen = buildPigPen();
  addLandmark('pig_pen', pigPen.group, [-23.0, 0, 9.8], 0.15);
  actors.push(pigPen.actor);
  addLandmark('pavilion', buildPavilion(maxAnisotropy, nightLights), [-12.2, 0, 14.8], 0.15);
  addLandmark('tea_herb', buildHerbBed(), [-13.6, 0, 9.2], -0.1);
  const fishPondL = buildFishPond(maxAnisotropy, 3.8, 2.5, false);
  addLandmark('fish_pond_left', fishPondL.group, [-12.6, 0, 2.0], 0.12);
  actors.push(fishPondL.actor);

  const emGroup = new THREE.Group();
  const em1 = buildRaisedVegBed(maxAnisotropy, { width: 4.15, depth: 3.35, style: 'em', tagText: '18' });
  em1.position.set(-2.5, 0, 0);
  const em2 = buildRaisedVegBed(maxAnisotropy, { width: 4.15, depth: 3.35, style: 'em', tagText: '18' });
  em2.position.set(2.5, 0, 0);
  emGroup.add(em1, em2);
  addLandmark('em_plots', emGroup, [-12.6, 0, -7.2], 0);

  addLandmark('microbial_bank', buildMicrobialBank(maxAnisotropy, nightLights), [-23.0, 0, -3.5], 0.45);
  addLandmark('compost', buildCompostHut(nightLights), [-23.5, 0, -10.5], 0.25);

  const bankTree = buildMangoTree();
  bankTree.scale.setScalar(0.86);
  bankTree.position.set(-19.2, 0, -1.8);
  scene.add(bankTree);

  // Right Zone
  const canal = buildCanalAndBridge(maxAnisotropy);
  addLandmark('canal', canal.group, [0, 0, 0], 0);
  actors.push(canal.actor);

  const vegGroup = new THREE.Group();
  const vegPositions: Array<[number, number, 'lettuce' | 'trellis']> = [
    [-3.1, -2.5, 'lettuce'],
    [3.1, -2.5, 'trellis'],
    [-3.1, 2.5, 'lettuce'],
    [3.1, 2.5, 'trellis'],
  ];
  for (const [vx, vz, st] of vegPositions) {
    const bed = buildRaisedVegBed(maxAnisotropy, { width: 4.25, depth: 3.25, style: st });
    bed.position.set(vx, 0, vz);
    vegGroup.add(bed);
  }
  addLandmark('veg_beds', vegGroup, [13.8, 0, 7.6], 0);

  addLandmark('big_tree', buildBigTree(), [12.6, 0, -2.8], 0);
  addLandmark('planting_plot', buildTerracedPlantingPlot(maxAnisotropy), [17.2, 0, -10.5], -0.06);
  addLandmark('soursop_tree', buildSoursopTree(), [9.8, 0, -10.8], 0.5);
  const bananas = buildBananaCluster();
  addLandmark('banana_grove', bananas.group, [27.5, 0, -10.2], -0.3);
  actors.push(bananas.actor);
  addLandmark('tamarind_fence', buildTamarindHedge(), [19.8, 0, 19.8], 0);

  const fishPondR = buildFishPond(maxAnisotropy, 3.3, 2.5, true);
  addLandmark('fish_pond_right', fishPondR.group, [31.5, 0, 12.2], 0.1);
  actors.push(fishPondR.actor);

  const frogPond = buildFrogPond(maxAnisotropy);
  addLandmark('frog_pond', frogPond.group, [31.5, 0, 4.2], -0.15);
  actors.push(frogPond.actor);

  addLandmark('bamboo_frame', buildBambooFrame(), [31.0, 0, -3.5], 0.1);
  addLandmark('restroom', buildRestroom(maxAnisotropy, nightLights), [28.2, 0, -17.5], -0.35);
  addLandmark('guest_house', buildGuestHouse(maxAnisotropy, nightLights), [19.2, 0, -18.8], 0.08);
  addLandmark('mushroom_farm', buildMushroomFarm(nightLights), [9.8, 0, -18.2], 0.12);

  // Garden street lamps lining pathways & zones
  const lampPlacements: Array<[number, number, number, boolean]> = [
    [-2.8, 13.6, 0.2, true],
    [2.8, 12.0, Math.PI, false],
    [-3.1, 3.0, 0.1, true],
    [2.4, -2.5, Math.PI, false],
    [-6.6, 15.8, Math.PI / 2, false],
    [-18.2, 13.0, 0, true],
    [-18.4, -6.5, 0, false],
    [13.8, 18.2, Math.PI / 2, true],
    [23.2, 18.2, Math.PI / 2, false],
    [27.8, 0.2, Math.PI, false],
    [14.5, -15.4, Math.PI / 2, false],
    [24.0, -15.6, Math.PI / 2, false],
  ];
  for (const [lx, lz, rot, withPoint] of lampPlacements) {
    const lamp = buildStreetLamp(nightLights, withPoint);
    lamp.position.set(lx, 0, lz);
    lamp.rotation.y = rot;
    scene.add(lamp);
  }

  // Fluffy drifting low-poly clouds
  const cloudsGroup = new THREE.Group();
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.94, flatShading: true });
  const clouds: Array<{ g: THREE.Group; speed: number }> = [];
  for (let i = 0; i < 9; i++) {
    const cg = new THREE.Group();
    const parts = 3 + (i % 2);
    for (let p = 0; p < parts; p++) {
      const puff = new THREE.Mesh(
        new THREE.IcosahedronGeometry(2.3 + (p === 1 ? 1.2 : 0), 0),
        cloudMat
      );
      puff.scale.set(1.45, 0.62, 1.0);
      puff.position.set((p - 1) * 2.6, p === 1 ? 0.65 : 0, (p % 2) * 0.6);
      cg.add(puff);
    }
    cg.position.set(-78 + i * 19, 29 + (i % 3) * 5, -48 + (i % 4) * 22);
    cloudsGroup.add(cg);
    clouds.push({ g: cg, speed: 0.68 + (i % 3) * 0.34 });
  }
  scene.add(cloudsGroup);

  // Moon orb (sun is rendered smoothly inside the gradient sky shader!)
  const moonOrb = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.8, 1),
    new THREE.MeshBasicMaterial({ color: 0xeef4ff })
  );
  scene.add(moonOrb);

  // Starfield dome for night mode
  const starCount = 320;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = ((i * 137.5) % 360) * (Math.PI / 180);
    const phi = 0.06 + ((i * 23) % 100) * 0.0044 * Math.PI * 0.85;
    const r = 155;
    starPositions[i * 3] = r * Math.cos(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = r * Math.sin(phi) + 8;
    starPositions[i * 3 + 2] = r * Math.cos(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xfefce8,
    size: 1.6,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  scene.add(new THREE.Points(starGeo, starMat));

  // Magical golden fireflies hovering above ponds, flowers & canal at night
  const fireflyCount = 60;
  const fireflyBase = new Float32Array(fireflyCount * 3);
  const fireflyPos = new Float32Array(fireflyCount * 3);
  const hotspots: Array<[number, number]> = [
    [0, 6], [-12.6, 2], [25.6, 8], [31.5, 4.2], [-12.2, 14.8], [13.8, 7.6], [-0.8, -7.2],
  ];
  for (let i = 0; i < fireflyCount; i++) {
    const [hx, hz] = hotspots[i % hotspots.length];
    const x = hx + (Math.sin(i * 5.7) * 5.5);
    const y = 1.0 + ((i * 11) % 30) * 0.1;
    const z = hz + (Math.cos(i * 4.3) * 5.5);
    fireflyBase[i * 3] = x;
    fireflyBase[i * 3 + 1] = y;
    fireflyBase[i * 3 + 2] = z;
    fireflyPos[i * 3] = x;
    fireflyPos[i * 3 + 1] = y;
    fireflyPos[i * 3 + 2] = z;
  }
  const ffGeo = new THREE.BufferGeometry();
  ffGeo.setAttribute('position', new THREE.BufferAttribute(fireflyPos, 3));
  const ffMat = new THREE.PointsMaterial({
    color: 0xffe46e,
    size: 0.78,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  scene.add(new THREE.Points(ffGeo, ffMat));

  // Day/Night transition controller
  let currentHour = 10.5;
  let nightFactor = 0;

  function applyTimeOfDay(hour: number) {
    currentHour = ((hour % 24) + 24) % 24;
    const sunAngle = ((currentHour - 6) / 12) * Math.PI;
    const sinElev = Math.sin(sunAngle);

    nightFactor = THREE.MathUtils.clamp((0.28 - sinElev) / 0.52, 0, 1);
    const sunsetFactor =
      THREE.MathUtils.clamp(1 - Math.abs(sinElev - 0.12) / 0.36, 0, 1) *
      (1 - nightFactor * 0.42);

    _tmpZ.copy(_zenithDay).lerp(_zenithSunset, sunsetFactor).lerp(_zenithNight, nightFactor);
    _tmpM.copy(_midDay).lerp(_midSunset, sunsetFactor).lerp(_midNight, nightFactor);
    _tmpH.copy(_horizonDay).lerp(_horizonSunset, sunsetFactor).lerp(_horizonNight, nightFactor);

    (scene.background as THREE.Color).copy(_tmpH);
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(_tmpH);
    }

    _sunDir.set(Math.cos(sunAngle) * -0.9, Math.max(-0.2, sinElev), -0.45).normalize();
    _sunCol.copy(_sunDay).lerp(_sunSunset, sunsetFactor);
    skyDome.updateColors(_tmpZ, _tmpM, _tmpH, _sunDir, _sunCol, Math.max(0, 1 - nightFactor * 1.15));

    cloudMat.color
      .setHex(0xffffff)
      .lerp(new THREE.Color(0xffc3a6), sunsetFactor * 0.65)
      .lerp(new THREE.Color(0x283a5c), nightFactor * 0.84);

    const moonAngle = sunAngle + Math.PI;
    moonOrb.position.set(Math.cos(moonAngle) * -105, Math.sin(moonAngle) * 105, -45);
    moonOrb.visible = Math.sin(moonAngle) > -0.12;

    if (nightFactor < 0.72) {
      sunLight.position.set(
        Math.cos(sunAngle) * -58,
        Math.max(12, Math.sin(sunAngle) * 60),
        34
      );
      sunLight.color.copy(_sunCol);
      sunLight.intensity = THREE.MathUtils.lerp(2.2, 0.25, nightFactor);
    } else {
      sunLight.position.set(-32, 46, -26);
      sunLight.color.copy(_moonNight);
      sunLight.intensity = 0.54;
    }

    hemiLight.color.copy(_hemiSkyDay).lerp(_hemiSkyNight, nightFactor);
    hemiLight.groundColor.copy(_hemiGroundDay).lerp(_hemiGroundNight, nightFactor);
    hemiLight.intensity = THREE.MathUtils.lerp(0.95, 0.36, nightFactor);
    rimLight.intensity = THREE.MathUtils.lerp(0.55, 0.22, nightFactor);
    renderer.toneMappingExposure = THREE.MathUtils.lerp(1.08, 0.96, nightFactor);

    const lampStrength = THREE.MathUtils.smoothstep(nightFactor, 0.16, 0.68);
    for (const entry of nightLights.emissiveMaterials) {
      entry.mat.emissiveIntensity = entry.maxIntensity * lampStrength;
    }
    for (const entry of nightLights.pointLights) {
      entry.light.intensity = entry.maxIntensity * lampStrength;
    }
    for (const halo of nightLights.glowHalos) {
      halo.mat.opacity = halo.maxOpacity * lampStrength;
    }

    starMat.opacity = THREE.MathUtils.smoothstep(nightFactor, 0.32, 0.82) * 0.95;
    ffMat.opacity = THREE.MathUtils.smoothstep(nightFactor, 0.25, 0.7) * 0.95;
  }

  applyTimeOfDay(currentHour);

  let isTransitioning = false;
  let labelMode: LabelMode = 'important';
  const labelEls = new Map<string, HTMLButtonElement>();
  let selectedId: string | null = null;

  controls.addEventListener('start', () => {
    isTransitioning = false;
  });

  function flyTo(pos: [number, number, number], target: [number, number, number]) {
    _targetPos.set(pos[0], pos[1], pos[2]);
    _targetLook.set(target[0], target[1], target[2]);
    isTransitioning = true;
  }

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downX = 0;
  let downY = 0;

  function onPointerDown(e: PointerEvent) {
    downX = e.clientX;
    downY = e.clientY;
  }

  function onPointerUp(e: PointerEvent) {
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickables, true);
    if (hits.length > 0) {
      const locId = hits[0].object.userData.locationId as string | undefined;
      if (locId) {
        const found = MAP_LOCATIONS.find((l) => l.id === locId) ?? null;
        if (found) {
          selectedId = found.id;
          flyTo(found.cameraPos, found.cameraTarget);
          callbacks.onSelectLocation(found);
        }
      }
    }
  }

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);

  function onResize() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', onResize);

  function updateLabels() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    for (const loc of MAP_LOCATIONS) {
      const el = labelEls.get(loc.id);
      if (!el) continue;

      const isSelected = selectedId === loc.id;
      const shouldShow =
        labelMode === 'all' ||
        (labelMode === 'important' && (loc.priority === 'high' || isSelected));

      if (!shouldShow) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        continue;
      }

      _v3.set(loc.position[0], loc.position[1] + loc.labelHeight, loc.position[2]);
      const dist = camera.position.distanceTo(_v3);
      _v3.project(camera);

      const inFront = _v3.z < 1 && _v3.z > -1;
      const sx = (_v3.x * 0.5 + 0.5) * w;
      const sy = (-_v3.y * 0.5 + 0.5) * h;
      const onScreen = inFront && sx > -60 && sx < w + 60 && sy > -40 && sy < h + 40;

      if (!onScreen) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        continue;
      }

      const scale = THREE.MathUtils.clamp(1.08 - dist * 0.0042, 0.78, 1.05);
      el.style.transform = `translate(-50%, -100%) translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) scale(${(isSelected ? Math.max(scale, 1.02) : scale).toFixed(3)})`;
      el.style.opacity = isSelected || dist < 68 ? '1' : '0.88';
      el.style.pointerEvents = 'auto';
      el.style.zIndex = isSelected ? '35' : String(Math.max(10, Math.round(30 - dist * 0.2)));
    }
  }

  let disposed = false;
  let frameId = 0;
  let lastTime = performance.now();
  let elapsed = 0;

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    } else {
      frameId = window.setTimeout(cb, 80);
    }
  }

  function tick(now: number) {
    if (disposed) return;
    const dt = Math.min((now - lastTime) / 1000, 0.08);
    lastTime = now;
    elapsed += dt;

    if (isTransitioning) {
      const lambda = 4.6;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, lambda, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, lambda, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, lambda, dt);
      controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, lambda, dt);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, lambda, dt);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, lambda, dt);

      if (
        camera.position.distanceTo(_targetPos) < 0.08 &&
        controls.target.distanceTo(_targetLook) < 0.08
      ) {
        isTransitioning = false;
      }
    }

    for (const actor of actors) {
      actor.update(elapsed, dt);
    }

    for (const c of clouds) {
      c.g.position.x += c.speed * dt;
      if (c.g.position.x > 100) c.g.position.x = -100;
    }

    if (nightFactor > 0.2) {
      const arr = ffGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < fireflyCount; i++) {
        arr.setXYZ(
          i,
          fireflyBase[i * 3] + Math.sin(elapsed * 0.95 + i * 1.3) * 1.2,
          fireflyBase[i * 3 + 1] + Math.sin(elapsed * 1.6 + i * 0.8) * 0.58,
          fireflyBase[i * 3 + 2] + Math.cos(elapsed * 0.72 + i * 1.7) * 1.2
        );
      }
      arr.needsUpdate = true;
    }

    controls.update();
    renderer.render(scene, camera);
    updateLabels();

    if (isSoftwareGl) {
      afterDraw(() => tick(performance.now()));
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }
  frameId = requestAnimationFrame(tick);

  return {
    setTimeOfDay: (hour: number) => applyTimeOfDay(hour),
    focusLocation: (id: string | null) => {
      selectedId = id;
      if (!id) {
        flyTo(OVERVIEW_CAMERA.position, OVERVIEW_CAMERA.target);
        return;
      }
      const loc = MAP_LOCATIONS.find((l) => l.id === id);
      if (loc) flyTo(loc.cameraPos, loc.cameraTarget);
    },
    resetView: () => {
      selectedId = null;
      flyTo([0, 32, 54], [0, 1.0, 2.0]);
    },
    setTopDownView: () => {
      selectedId = null;
      flyTo([0, 74, 14], [0, 0, -1]);
    },
    registerLabelEl: (id: string, el: HTMLButtonElement | null) => {
      if (el) labelEls.set(id, el);
      else labelEls.delete(id);
    },
    setLabelMode: (mode: LabelMode) => {
      labelMode = mode;
    },
    setAutoRotate: (enabled: boolean) => {
      controls.autoRotate = enabled && !isSoftwareGl;
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
