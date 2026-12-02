import * as THREE from "three";
import { choreography, cutGeometry } from "./choreo";

/*
  Real-time 3D hairdressing shears.
  Modelled pointing +X with the pivot screw at the origin. Each half (blade,
  pivot boss, shank, finger ring) is a rigid group rotated about Z, so the
  blades genuinely open and close.

  Rendering notes (all chosen to keep the steel crisp, not pixelated):
  - blades are lofted surfaces with a real cross-section (rounded spine to a
    sharp edge) and smooth normals, instead of extruded flat cut-outs;
  - reflections come from a 512px studio cube with soft-edged softboxes, so
    there are no hard stair-stepped highlight bands;
  - the shadow is a blurred silhouette of the shears, not a shadow map.
*/

const TOTAL_LEN = 5.15; // model units, ring edge → blade tip
const VISUAL_CENTER = { x: 0.545, y: -0.28 }; // bbox centre of the closed shears
const smooth01 = (t) => t * t * (3 - 2 * t);

// ---------- materials ----------
function steel({ color = 0xeef0f3, roughness = 0.2, clearcoat = 0.5, env = 1.3 } = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    metalness: 1,
    roughness,
    clearcoat,
    clearcoatRoughness: 0.1,
    envMapIntensity: env,
  });
}

// ---------- studio environment (reflections) ----------
// A white rectangle whose edges fade out, so lights reflect with soft falloff.
function softboxTexture() {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / (size - 1);
      const v = y / (size - 1);
      const ex = Math.min(1, Math.min(u, 1 - u) / 0.24);
      const ey = Math.min(1, Math.min(v, 1 - v) / 0.24);
      const i = (y * size + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
      img.data[i + 3] = Math.round(smooth01(ex) * smooth01(ey) * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  return new THREE.CanvasTexture(c);
}

function buildEnvironment(renderer) {
  const env = new THREE.Scene();
  env.add(
    new THREE.Mesh(
      new THREE.BoxGeometry(24, 16, 24),
      new THREE.MeshBasicMaterial({ color: 0x8c8892, side: THREE.BackSide })
    )
  );
  const soft = softboxTexture();
  const panel = (w, h, color, intensity, pos, rot) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color),
      map: soft,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    mat.color.multiplyScalar(intensity);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(...pos);
    m.rotation.set(...rot);
    env.add(m);
  };

  panel(17, 6, 0xffffff, 6, [0, 7.9, 0], [Math.PI / 2, 0, 0]); // overhead softbox
  panel(6.5, 12, 0xff8fbb, 3.4, [-11.9, 0.5, 1.5], [0, Math.PI / 2, 0]); // pink wall light
  panel(6.5, 12, 0x84b4f5, 3.4, [11.9, 0.5, -1.5], [0, -Math.PI / 2, 0]); // blue wall light
  panel(15, 3.4, 0xffffff, 4.5, [0, 2.2, -11.9], [0, 0, 0]); // back strip
  // big front sweep behind the camera: the blades mirror this, so it carries
  // a soft base plus brighter and darker bands for a polished-steel gradient
  panel(26, 18, 0xfdf8f6, 1.2, [0, 0, 11.95], [0, Math.PI, 0]);
  panel(26, 3, 0xffffff, 5.5, [0, 3.4, 11.9], [0, Math.PI, 0]);
  panel(26, 3.4, 0x2c2830, 1, [0, 0.8, 11.88], [0, Math.PI, 0]);
  panel(26, 2, 0xffffff, 3.2, [0, -2.6, 11.9], [0, Math.PI, 0]);
  panel(26, 2.4, 0x47414c, 1, [0, -4.5, 11.88], [0, Math.PI, 0]);
  panel(15, 7, 0xffffff, 4, [0, 6.2, 8.5], [0.62, 0, 0]); // top-front key softbox
  panel(22, 10, 0xf3ece6, 1.4, [0, -7.9, 0], [-Math.PI / 2, 0, 0]); // ivory floor bounce

  // capture at 512px per face (PMREM's own fromScene is fixed at 256)
  const cubeRT = new THREE.WebGLCubeRenderTarget(512, { type: THREE.HalfFloatType });
  const cubeCam = new THREE.CubeCamera(0.1, 100, cubeRT);
  cubeCam.update(renderer, env);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = pmrem.fromCubemap(cubeRT.texture).texture;

  pmrem.dispose();
  cubeRT.dispose();
  soft.dispose();
  env.traverse((o) => {
    if (o.isMesh) {
      o.geometry.dispose();
      o.material.dispose();
    }
  });
  return tex;
}

// ---------- geometry ----------
/*
  A lofted blade: along its length the outline follows a spine curve and a
  cutting-edge curve; across it the section is a teardrop, thick and rounded
  at the spine and tapering to a sharp edge. Indexed, so normals are smooth.
*/
function bladeGeometry(sign) {
  const X = [-0.22, 0.95, 2.2, 3.08];
  const spine = new THREE.CubicBezierCurve(
    new THREE.Vector2(X[0], 0.13),
    new THREE.Vector2(X[1], 0.25),
    new THREE.Vector2(X[2], 0.165),
    new THREE.Vector2(X[3], 0.006)
  );
  const edge = new THREE.CubicBezierCurve(
    new THREE.Vector2(X[0], -0.075),
    new THREE.Vector2(X[1], -0.092),
    new THREE.Vector2(X[2], -0.062),
    new THREE.Vector2(X[3], 0.006)
  );
  const S = 180; // segments along the blade
  const N = 48; // points around the section
  const pos = new Float32Array(((S + 1) * N + 1) * 3);
  const a = new THREE.Vector2();
  const b = new THREE.Vector2();

  for (let i = 0; i <= S; i++) {
    const u = i / S;
    spine.getPoint(u, a);
    edge.getPoint(u, b);
    const mid = (a.y + b.y) / 2;
    const half = Math.max((a.y - b.y) / 2, 0);
    const tSpine = THREE.MathUtils.lerp(0.074, 0.016, Math.pow(u, 0.85)) * (1 - Math.pow(u, 10));
    for (let k = 0; k < N; k++) {
      const th = (k / N) * Math.PI * 2;
      const c = Math.cos(th); // +1 spine … -1 cutting edge
      const thick = tSpine * Math.pow((c + 1) / 2, 0.55);
      const o = (i * N + k) * 3;
      pos[o] = a.x;
      pos[o + 1] = (mid + half * c) * sign;
      pos[o + 2] = 0.5 * thick * Math.sin(th);
    }
  }
  // heel cap centre
  spine.getPoint(0, a);
  edge.getPoint(0, b);
  const capIndex = (S + 1) * N;
  pos[capIndex * 3] = a.x;
  pos[capIndex * 3 + 1] = ((a.y + b.y) / 2) * sign;
  pos[capIndex * 3 + 2] = 0;

  const idx = [];
  for (let i = 0; i < S; i++) {
    for (let k = 0; k < N; k++) {
      const k1 = (k + 1) % N;
      const p0 = i * N + k;
      const p1 = (i + 1) * N + k;
      const p2 = (i + 1) * N + k1;
      const p3 = i * N + k1;
      idx.push(p0, p3, p1, p1, p3, p2);
    }
  }
  for (let k = 0; k < N; k++) idx.push((k + 1) % N, k, capIndex);

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();

  // make sure normals face outward: the spine at mid-length must point away
  const probe = Math.floor(S / 2) * N;
  if (g.attributes.normal.getY(probe) * sign < 0) {
    for (let t = 0; t < idx.length; t += 3) {
      const tmp = idx[t + 1];
      idx[t + 1] = idx[t + 2];
      idx[t + 2] = tmp;
    }
    g.setIndex(idx);
    g.computeVertexNormals();
  }
  return g;
}

// A tube whose radius tapers from r0 (start) to r1 (end), like a forged shank.
function tubeGeometry(points, r0, r1 = r0, flatten = 0.62) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0)));
  const segs = 96;
  const radial = 36;
  const g = new THREE.TubeGeometry(curve, segs, 1, radial, false);
  const pos = g.attributes.position;
  const c = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    curve.getPointAt(t, c);
    const r = r0 + (r1 - r0) * t;
    for (let j = 0; j <= radial; j++) {
      const k = i * (radial + 1) + j;
      v.fromBufferAttribute(pos, k).sub(c).multiplyScalar(r).add(c);
      pos.setXYZ(k, v.x, v.y, v.z);
    }
  }
  g.computeVertexNormals();
  g.scale(1, 1, flatten);
  return g;
}

function ringGeometry(R, r, sx, sy, flatten = 0.62) {
  const g = new THREE.TorusGeometry(R, r, 44, 180);
  g.scale(sx, sy, flatten);
  return g;
}

function buildModel() {
  const model = new THREE.Group();
  const halfA = new THREE.Group(); // front half: finger ring (lower) + tang
  const halfB = new THREE.Group(); // back half: thumb ring (upper)
  halfA.position.z = 0.034;
  halfB.position.z = -0.034;
  model.add(halfA, halfB);

  const bladeMat = steel({ color: 0xf3f5f8, roughness: 0.16, clearcoat: 0.8, env: 1.45 });
  const bodyMat = steel({ color: 0xe9ecef, roughness: 0.24, clearcoat: 0.5, env: 1.3 });
  const screwMat = steel({ color: 0xf0c6b8, roughness: 0.26, clearcoat: 0.6, env: 1.4 }); // rose gold
  const collarMat = steel({ color: 0xf0f2f5, roughness: 0.16, clearcoat: 0.8, env: 1.45 });

  const add = (group, geo, mat, pos = [0, 0, 0], rotZ = 0) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.rotation.z = rotZ;
    group.add(mesh);
    return mesh;
  };
  const boss = () => new THREE.SphereGeometry(0.22, 72, 36).scale(1, 1, 0.2);

  // half A — blade above its cutting edge, ring below-left, finger-rest tang
  add(halfA, bladeGeometry(1), bladeMat);
  add(halfA, boss(), bodyMat);
  add(halfA, tubeGeometry([[0.02, -0.03], [-0.42, -0.14], [-0.86, -0.32], [-1.2, -0.47]], 0.12, 0.082), bodyMat);
  add(halfA, ringGeometry(0.36, 0.08, 1.1, 0.92), bodyMat, [-1.562, -0.63, 0], Math.atan2(-0.404, -0.915));
  add(
    halfA,
    tubeGeometry([[-1.737, -0.933], [-1.86, -1.08], [-1.95, -1.26], [-1.9, -1.42], [-1.79, -1.48]], 0.066, 0.05),
    bodyMat
  );
  add(halfA, new THREE.SphereGeometry(0.064, 40, 24).scale(1, 1, 0.62), bodyMat, [-1.79, -1.48, 0]);

  // half B — mirrored blade, thumb ring above-left
  add(halfB, bladeGeometry(-1), bladeMat);
  add(halfB, boss(), bodyMat);
  add(halfB, tubeGeometry([[0.02, 0.03], [-0.38, 0.13], [-0.74, 0.3], [-1.0, 0.44]], 0.118, 0.08), bodyMat);
  add(halfB, ringGeometry(0.33, 0.078, 1.08, 0.92), bodyMat, [-1.313, 0.609, 0], Math.atan2(0.474, -0.88));

  // tension screw (does not rotate)
  const dome = new THREE.SphereGeometry(0.15, 72, 36, 0, Math.PI * 2, 0, Math.PI / 2);
  dome.rotateX(Math.PI / 2);
  dome.scale(1, 1, 0.45);
  add(model, dome, screwMat, [0, 0, 0.07]);
  add(model, new THREE.TorusGeometry(0.158, 0.02, 24, 120), collarMat, [0, 0, 0.07]);
  const nut = new THREE.CylinderGeometry(0.13, 0.13, 0.05, 72);
  nut.rotateX(Math.PI / 2);
  add(model, nut, bodyMat, [0, 0, -0.085]);

  return { model, halfA, halfB, materials: [bladeMat, bodyMat, screwMat, collarMat] };
}

// ---------- soft drop shadow ----------
/*
  Renders the shears' silhouette from the front into a small texture, blurs it
  with a separable Gaussian, and lays it on the paper behind them, offset as if
  lit from the upper left. Smooth at any size, and it follows every pose.
*/
function createSoftShadow(renderer) {
  const SIZE = 512;
  const rtA = new THREE.WebGLRenderTarget(SIZE, SIZE);
  const rtB = new THREE.WebGLRenderTarget(SIZE, SIZE, { depthBuffer: false });
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 40);
  cam.position.set(0, 0, 10);
  const silhouette = new THREE.MeshBasicMaterial({ color: 0x2e2434 });

  const blur = new THREE.ShaderMaterial({
    uniforms: { tMap: { value: null }, uDir: { value: new THREE.Vector2() } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: `
      uniform sampler2D tMap; uniform vec2 uDir; varying vec2 vUv;
      void main(){
        vec4 s = texture2D(tMap, vUv) * 0.1633;
        s += (texture2D(tMap, vUv + uDir) + texture2D(tMap, vUv - uDir)) * 0.1531;
        s += (texture2D(tMap, vUv + 2.0 * uDir) + texture2D(tMap, vUv - 2.0 * uDir)) * 0.12245;
        s += (texture2D(tMap, vUv + 3.0 * uDir) + texture2D(tMap, vUv - 3.0 * uDir)) * 0.0918;
        s += (texture2D(tMap, vUv + 4.0 * uDir) + texture2D(tMap, vUv - 4.0 * uDir)) * 0.051;
        gl_FragColor = s;
      }`,
    depthTest: false,
    depthWrite: false,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blur);
  quad.frustumCulled = false;
  const quadScene = new THREE.Scene();
  quadScene.add(quad);
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  // The plane sits well behind the shears so the depth test keeps it under
  // them (transparent objects always draw after opaque ones in three.js).
  const PLANE_Z = -3.2;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      map: rtA.texture,
      transparent: true,
      premultipliedAlpha: true,
      opacity: 0.42,
      depthWrite: false,
      toneMapped: false,
    })
  );

  function update(scene, rig, s, camZ) {
    const half = 3.7 * s;
    cam.left = -half;
    cam.right = half;
    cam.top = half;
    cam.bottom = -half;
    cam.updateProjectionMatrix();
    cam.position.set(rig.position.x, rig.position.y, 10);

    mesh.visible = false;
    scene.overrideMaterial = silhouette;
    renderer.setRenderTarget(rtA);
    renderer.clear();
    renderer.render(scene, cam);
    scene.overrideMaterial = null;

    for (const spread of [1.0, 2.0, 2.8]) {
      blur.uniforms.tMap.value = rtA.texture;
      blur.uniforms.uDir.value.set(spread / SIZE, 0);
      renderer.setRenderTarget(rtB);
      renderer.render(quadScene, quadCam);
      blur.uniforms.tMap.value = rtB.texture;
      blur.uniforms.uDir.value.set(0, spread / SIZE);
      renderer.setRenderTarget(rtA);
      renderer.render(quadScene, quadCam);
    }
    renderer.setRenderTarget(null);

    // scale up by the perspective factor so it lands where it would at z = 0
    const k = (camZ - PLANE_Z) / camZ;
    mesh.visible = true;
    mesh.scale.set(half * 2 * k, half * 2 * k, 1);
    mesh.position.set((rig.position.x + 0.24 * s) * k, (rig.position.y - 0.4 * s) * k, PLANE_Z);
  }

  function dispose() {
    rtA.dispose();
    rtB.dispose();
    silhouette.dispose();
    blur.dispose();
    quad.geometry.dispose();
    mesh.geometry.dispose();
    mesh.material.dispose();
  }

  return { mesh, update, dispose };
}

// ---------- scene ----------
export function createShearsScene(canvas) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch (e) {
    return null;
  }

  const isMobile = window.matchMedia("(max-width: 767px)").matches;
  const dpr = window.devicePixelRatio || 1;
  // Retina renders at native density; 1x screens are supersampled at 1.5x.
  renderer.setPixelRatio(isMobile ? Math.min(dpr, 2) : Math.min(Math.max(dpr, 1.5), 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping =
    THREE.NeutralToneMapping !== undefined ? THREE.NeutralToneMapping : THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.environment = buildEnvironment(renderer);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 14);

  const rig = new THREE.Group();
  scene.add(rig);
  const { model, halfA, halfB, materials } = buildModel();
  rig.add(model);

  const shadow = createSoftShadow(renderer);
  scene.add(shadow.mesh);

  const key = new THREE.DirectionalLight(0xffffff, 1.2);
  key.position.set(-3.2, 5.5, 11);
  scene.add(key);

  let vw = 1;
  let vh = 1;
  let visW = 1;
  let visH = 1;

  function resize(w, h) {
    vw = w;
    vh = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    visH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    visW = visH * camera.aspect;
  }

  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const onMove = (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener("pointermove", onMove, { passive: true });

  const state = { enter: 0 };
  const L = THREE.MathUtils.lerp;

  function update(p, t) {
    const aspect = vw / vh;
    const c = choreography(p, aspect);
    const { lenNorm } = cutGeometry(aspect);
    mouse.sx += (mouse.x - mouse.sx) * 0.06;
    mouse.sy += (mouse.y - mouse.sy) * 0.06;
    const e = state.enter;
    const idle = c.idle;

    const restLen = aspect < 1 ? visW * 0.84 : Math.min(visW * 0.48, visH * 0.74);
    const cutLen = visW * lenNorm;
    const len = L(restLen, cutLen, c.mix) * c.scaleMul;
    const s = (len / TOTAL_LEN) * (0.62 + 0.38 * e);
    rig.scale.setScalar(s);

    // rest pose is centred on the shears' visual centre; the cut pose on the pivot
    model.position.set(L(-VISUAL_CENTER.x, 0, c.mix), L(-VISUAL_CENTER.y, 0, c.mix), 0);

    rig.position.set(
      (c.x - 0.5) * visW,
      (0.5 - c.y) * visH + Math.sin(t * 0.9) * 0.07 * idle + (1 - e) * visH * 0.12,
      0
    );
    rig.rotation.set(
      c.rotX + (-mouse.sy * 0.22 + Math.sin(t * 0.7) * 0.035) * idle,
      c.rotY + (mouse.sx * 0.32 + Math.sin(t * 0.5) * 0.05) * idle + (1 - e) * -2.6,
      c.rotZ + Math.sin(t * 0.6) * 0.02 * idle + (1 - e) * 1.3
    );

    const open = (c.open + Math.sin(t * 1.4) * 0.016 * idle) * e;
    halfA.rotation.z = open;
    halfB.rotation.z = -open;

    shadow.update(scene, rig, s, camera.position.z);
    renderer.render(scene, camera);
  }

  function dispose() {
    window.removeEventListener("pointermove", onMove);
    scene.traverse((o) => {
      if (o.isMesh && o !== shadow.mesh) o.geometry.dispose();
    });
    materials.forEach((m) => m.dispose());
    shadow.dispose();
    scene.environment && scene.environment.dispose();
    renderer.dispose();
  }

  // Compile shaders off the main thread where the browser supports it, so the
  // preloader keeps animating on slower phones.
  const ready = (renderer.compileAsync ? renderer.compileAsync(scene, camera) : Promise.resolve()).catch(
    () => {}
  );

  return { resize, update, dispose, state, ready, isReady: false };
}
