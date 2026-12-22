import * as THREE from 'three';

export interface SkyDomeController {
  mesh: THREE.Mesh;
  updateColors: (
    zenith: THREE.Color,
    mid: THREE.Color,
    horizon: THREE.Color,
    sunDir: THREE.Vector3,
    sunColor: THREE.Color,
    sunStrength: number
  ) => void;
}

export function createSkyDome(): SkyDomeController {
  const geo = new THREE.SphereGeometry(210, 32, 20);
  const uniforms = {
    uZenithColor: { value: new THREE.Color(0x3a9ee8) },
    uMidColor: { value: new THREE.Color(0x88cdf6) },
    uHorizonColor: { value: new THREE.Color(0xe6f6ff) },
    uSunDir: { value: new THREE.Vector3(-0.4, 0.7, -0.5).normalize() },
    uSunColor: { value: new THREE.Color(0xfff4c2) },
    uSunStrength: { value: 1.0 },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uZenithColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uSunStrength;
      varying vec3 vWorldDir;

      void main() {
        float h = clamp(vWorldDir.y, 0.0, 1.0);
        vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.32, h));
        col = mix(col, uZenithColor, smoothstep(0.28, 0.92, h));

        // Soft glowing sun halo
        float sunDot = max(dot(normalize(vWorldDir), normalize(uSunDir)), 0.0);
        float halo = pow(sunDot, 12.0) * 0.32 * uSunStrength;
        float core = pow(sunDot, 220.0) * 1.15 * uSunStrength;
        col += uSunColor * (halo + core);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;

  return {
    mesh,
    updateColors: (zenith, mid, horizon, sunDir, sunColor, sunStrength) => {
      uniforms.uZenithColor.value.copy(zenith);
      uniforms.uMidColor.value.copy(mid);
      uniforms.uHorizonColor.value.copy(horizon);
      uniforms.uSunDir.value.copy(sunDir).normalize();
      uniforms.uSunColor.value.copy(sunColor);
      uniforms.uSunStrength.value = sunStrength;
    },
  };
}
