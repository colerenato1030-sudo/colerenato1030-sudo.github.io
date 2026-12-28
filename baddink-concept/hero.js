import * as T from 'three';

const $ = s => document.querySelector(s);
/* Logo art from the Baddink favicon */
const MARK = 'M652.583 7149.82H635.467L634.897 7149.41V7132.13L635.141 7131.89L652.42 7131.72L655.191 7132.54L657.555 7134.41L659.185 7137.51V7144.03L658.207 7146.31L656.495 7148.19L654.539 7149.33L652.583 7149.82ZM653.235 7129.11H635.304L634.897 7128.71V7111.59L635.304 7111.18H653.072L656.169 7112.49L657.881 7114.2L659.185 7116.81L659.348 7122.51L658.859 7124.47L657.555 7126.59L655.68 7128.14L653.235 7129.11ZM668.395 7149.82H662.364L661.793 7149.25V7135.88L663.342 7134.82L665.298 7132.54L667.091 7131.89H684.859L685.104 7132.62L684.777 7134.9L683.799 7138.16L682.169 7141.26L679.561 7144.52L676.872 7146.72L673.937 7148.35L671.655 7149.16L668.395 7149.82ZM684.696 7129.11H666.602L665.298 7128.63L663.342 7126.34L662.038 7125.69L661.793 7125.28V7111.75L662.364 7111.18L669.536 7111.35L673.937 7112.65L677.361 7114.61L680.865 7117.95L683.147 7121.37L684.614 7125.28L685.104 7128.54L684.696 7129.11Z';
$('#mark').setAttribute('d', MARK);

const ROSE = '#dd6d8e', LIME = '#d9f24b', BLUSH = '#ffe6ed';
const still = new URLSearchParams(location.search).has('still');
const play = new URLSearchParams(location.search).has('play');
const calm = (still && !play) || matchMedia('(prefers-reduced-motion: reduce)').matches;

const renderer = new T.WebGLRenderer({ canvas: $('#gl'), alpha: true, antialias: true, preserveDrawingBuffer: still });
renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = .92;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.VSMShadowMap;
const scene = new T.Scene(), camera = new T.PerspectiveCamera(24, 1, .1, 100);
camera.position.z = 26;
await Promise.all(['700 80px Karantina', '600 40px Barlow'].map(f => document.fonts.load(f).catch(() => 0)));

/* Studio softboxes for reflections */
{
  const env = new T.Scene(); env.background = new T.Color(0x4a1c2c);
  const box = (x, y, z, w, h, c, i) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  };
  box(-5, 8, 5, 8, 4, 0xffffff, 7); box(9, 2, 4, 2, 10, 0xffffff, 6); box(-9, -1, 3, 1.5, 9, 0xffb9cd, 5); box(0, -8, 3, 12, 6, 0xdd6d8e, 1.6); box(2, 3, 11, 7, 1, 0xffffff, 2);
  scene.environment = new T.PMREMGenerator(renderer).fromScene(env, .04).texture;
}
const sun = new T.DirectionalLight(0xffffff, 2.6);
sun.position.set(7, 11, 13); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 9; sun.shadow.blurSamples = 20; sun.shadow.bias = -.0006;
Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 50 });
scene.add(sun, new T.HemisphereLight(0xfff2f6, 0xa83f60, .7));
const wall = new T.Mesh(new T.PlaneGeometry(60, 40), new T.ShadowMaterial({ color: 0x5c0f2c, opacity: .34 }));
wall.position.z = -1.5; wall.receiveShadow = true; scene.add(wall);

/* ---------- Paddle: 1 unit is about 2 inches ---------- */
const W = 3.95, H = 5.5, NECK = .37;
function outline(inset = 0) {
  const w = W / 2 - inset, t = H - inset, b = inset, r = 1.05 - inset * .7, n = NECK + .1 - inset * .4, s = new T.Shape();
  s.moveTo(-n, b - .12 + inset);
  s.bezierCurveTo(-n, b + .3, -w * .72, b + .16, -w * .86, b + .72);
  s.quadraticCurveTo(-w, b + 1.05, -w, b + 1.7);
  s.lineTo(-w, t - r); s.bezierCurveTo(-w, t - r * .4, -w + r * .4, t, -w + r, t);
  s.lineTo(w - r, t); s.bezierCurveTo(w - r * .4, t, w, t - r * .4, w, t - r);
  s.lineTo(w, b + 1.7); s.quadraticCurveTo(w, b + 1.05, w * .86, b + .72);
  s.bezierCurveTo(w * .72, b + .16, n, b + .3, n, b - .12 + inset);
  s.closePath(); return s;
}
const art = (back = false) => {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1426;
  const g = c.getContext('2d'), X = c.width, Y = c.height;
  g.fillStyle = '#121113'; g.fillRect(0, 0, X, Y);
  // Bands borrowed from the Arc jersey
  g.save(); if (back) { g.translate(X, 0); g.scale(-1, 1); }
  ['#4a1427', '#7e2a48', '#b9506f', ROSE, '#f0a0b8', BLUSH].forEach((col, i) => {
    const o = 400 - i * 66; g.fillStyle = col; g.beginPath();
    g.moveTo(X, Y - o * 2.35); g.bezierCurveTo(X - o * .95, Y - o * 2.2, X - o * 1.25, Y - o * 1.2, X - o * 1.3, Y); g.lineTo(X, Y); g.fill();
  });
  g.restore();
  // Carbon weave and grit
  g.globalAlpha = .05; g.fillStyle = '#fff';
  for (let y = 0; y < Y; y += 8) for (let x = (y / 8 % 2) * 8; x < X; x += 16) g.fillRect(x, y, 8, 8);
  g.globalAlpha = 1;
  // Pinstripes over the bands, dots in the far corner, a keyline round the face
  g.save(); if (back) { g.translate(X, 0); g.scale(-1, 1); }
  g.strokeStyle = 'rgba(255,230,237,.75)'; g.lineWidth = 3;
  for (let i = 0; i < 6; i++) { const o = 433 - i * 66; g.beginPath(); g.moveTo(X, Y - o * 2.35); g.bezierCurveTo(X - o * .95, Y - o * 2.2, X - o * 1.25, Y - o * 1.2, X - o * 1.3, Y); g.stroke(); }
  g.fillStyle = ROSE;
  for (let y = 0; y < 15; y++) for (let x = 0; x < 15; x++) { const r = 8.5 - (x + y) * .62; if (r > .8) { g.beginPath(); g.arc(92 + x * 27 + (y % 2) * 13, 92 + y * 25, r, 0, 7); g.fill(); } }
  g.restore();
  g.strokeStyle = 'rgba(240,160,184,.6)'; g.lineWidth = 4; g.beginPath(); g.roundRect(52, 52, X - 104, Y - 60, 210); g.stroke();
  // Logo
  g.save(); g.translate(X / 2, 520); g.scale(7.6, 7.6); g.translate(-660, -7130.5);
  g.fillStyle = '#fff'; g.fill(new Path2D(MARK)); g.fillStyle = LIME; g.beginPath(); g.arc(660.571, 7130.48, 3.765, 0, 7); g.fill(); g.restore();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '700 104px Karantina, Impact, sans-serif'; g.fillText('BAD·DINK', X / 2, 782);
  g.fillStyle = LIME; g.font = '600 32px Barlow, sans-serif'; g.fillText('Come dink around', X / 2, 838);
  g.save(); g.translate(122, 1010); g.rotate(-Math.PI / 2); g.textAlign = 'left'; g.font = '600 34px Barlow, sans-serif'; g.fillStyle = '#f0a0b8'; g.fillText('Mimbalot, Iligan City', 0, 0); g.restore();
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16; return t;
};
const paddle = new T.Group(), body = new T.Group(), D = .24;
const layers = [];   // [mesh, how far it slides out when the paddle comes apart]
const white = new T.MeshPhysicalMaterial({ color: 0xfdf6f8, roughness: .32, clearcoat: .8, clearcoatRoughness: .25 });
{
  const ring = outline(); ring.holes.push(new T.Path(outline(.13).getPoints(24)));
  const edge = new T.Mesh(new T.ExtrudeGeometry(ring, { depth: D, bevelEnabled: true, bevelSize: .05, bevelThickness: .06, bevelSegments: 5, curveSegments: 28 }).translate(0, 0, -D / 2), white);
  const core = new T.Mesh(new T.ExtrudeGeometry(outline(.1), { depth: D, bevelEnabled: false, curveSegments: 28 }).translate(0, 0, -D / 2), new T.MeshStandardMaterial({ color: 0x121113, roughness: .7 }));
  body.add(edge, core); layers.push([edge, .75], [core, -.35]);
  for (const s of [1, -1]) {
    const g = new T.ShapeGeometry(outline(.1), 28), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / W + .5, p.getY(i) / H);
    const f = new T.Mesh(g, new T.MeshPhysicalMaterial({ map: art(s < 0), roughness: .5, clearcoat: .3, clearcoatRoughness: .5, envMapIntensity: .45 }));
    f.position.z = s * (D / 2 + .004); if (s < 0) f.rotation.y = Math.PI; body.add(f); layers.push([f, s > 0 ? 2.1 : -1.6]);
  }
  // Wrapped grip: a spiral ridge pressed into an oval handle
  const L = 2.75, grip = new T.CylinderGeometry(1, 1, L, 72, 220, true), p = grip.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), turn = ((y * 2.5 + a / (Math.PI * 2)) % 1 + 1) % 1;
    const r = 1 - .085 * Math.pow(Math.abs(turn * 2 - 1), 7) + .012 * Math.sin(turn * Math.PI), sq = 1 / Math.pow(Math.pow(Math.abs(Math.cos(a)), 2.7) + Math.pow(Math.abs(Math.sin(a)), 2.7), 1 / 2.7);
    p.setXYZ(i, Math.cos(a) * r * sq * .42, y - L / 2 - .02, Math.sin(a) * r * sq * .32);
  }
  grip.computeVertexNormals();
  body.add(new T.Mesh(grip, new T.MeshStandardMaterial({ color: 0xfbeef2, roughness: .72, envMapIntensity: .7 })));
  const band = (y, h, k, mat) => { const m = new T.Mesh(new T.CylinderGeometry(1, 1, h, 60), mat); m.scale.set(.42 * k, 1, .32 * k); m.position.y = y; body.add(m); };
  const lime = new T.MeshPhysicalMaterial({ color: LIME, roughness: .4, clearcoat: .5 });
  band(-.1, .26, 1.09, lime); band(-L - .08, .2, 1.16, lime);
}

/* Hang tag on the neck */
const tag = new T.Group();
{
  const c = document.createElement('canvas'); c.width = 320; c.height = 460; const g = c.getContext('2d');
  g.fillStyle = LIME; g.fillRect(0, 0, 320, 460); g.fillStyle = '#0a0a0a'; g.textAlign = 'center';
  g.font = '700 190px Karantina, Impact, sans-serif'; g.fillText('PLAY', 160, 250); g.fillText('NICE', 160, 405);
  const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
  const s = new T.Shape(), w = .4, h = 1.15, r = .1;
  s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, -.16); s.lineTo(w - .16, 0); s.lineTo(-w + .16, 0); s.lineTo(-w, -.16); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
  const hole = new T.Path(); hole.absarc(0, -.15, .06, 0, Math.PI * 2, true); s.holes.push(hole);
  const geo = new T.ExtrudeGeometry(s, { depth: .05, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 }), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) geo.attributes.uv.setXY(i, p.getX(i) / (w * 2) + .5, (p.getY(i) + h) / h);
  tag.add(new T.Mesh(geo, new T.MeshPhysicalMaterial({ map, roughness: .45, clearcoat: .4 })));
  const cord = new T.CatmullRomCurve3([[0, -.15, .06], [-.05, .3, .18], [.2, .75, .3], [.62, .95, .12], [.75, .85, -.3], [.4, .6, -.35], [.05, .25, -.12], [0, -.15, 0]].map(v => new T.Vector3(...v)), true);
  tag.add(new T.Mesh(new T.TubeGeometry(cord, 90, .028, 8, true), new T.MeshStandardMaterial({ color: 0x0a0a0a, roughness: .8 })));
  tag.position.set(-.62, -.72, .36); tag.scale.setScalar(1.05);
}
body.add(tag); body.position.y = -1.4; paddle.add(body);
for (const l of layers) l.push(l[0].position.z);

/* ---------- Pickleball: two shells with real holes and rims ---------- */
const ball = new T.Group();
let openHoles;   // 0 = smooth sphere, 1 = finished pickleball
{
  const N = 32, holes = Array.from({ length: N }, (_, i) => { const y = 1 - (i + .5) / N * 2, r = Math.sqrt(1 - y * y), a = i * Math.PI * (3 - Math.sqrt(5)); return new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r); });
  const A = .165, edge = { value: Math.cos(A) }, cut = mat => { mat.onBeforeCompile = s => {
    s.uniforms.holes = { value: holes }; s.uniforms.edge = edge;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDir;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDir=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vDir;uniform float edge;uniform vec3 holes[${N}];`).replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\nvec3 dir=normalize(vDir);for(int i=0;i<${N};i++)if(dot(dir,holes[i])>edge)discard;`);
  }; return mat; };
  const skin = side => cut(new T.MeshPhysicalMaterial({ color: LIME, roughness: .42, clearcoat: .35, clearcoatRoughness: .4, side }));
  ball.add(new T.Mesh(new T.SphereGeometry(1, 96, 64), skin(T.FrontSide)), new T.Mesh(new T.SphereGeometry(.93, 96, 64), skin(T.BackSide)));
  const rim = new T.InstancedMesh(new T.CylinderGeometry(Math.sin(A), Math.sin(A) * .93, .075, 40, 1, true), new T.MeshStandardMaterial({ color: 0xb9d235, roughness: .5, side: T.DoubleSide }), N), o = new T.Object3D(), up = new T.Vector3(0, 1, 0);
  let was = -1;
  openHoles = v => {
    if (v === was) return; was = v; rim.visible = v > .02; edge.value = v > .02 ? Math.cos(A * v) : 2;
    holes.forEach((h, i) => { o.position.copy(h).multiplyScalar(Math.cos(A * v) * .963); o.quaternion.setFromUnitVectors(up, h); o.scale.set(Math.max(v, .001), 1, Math.max(v, .001)); o.updateMatrix(); rim.setMatrixAt(i, o.matrix); });
    rim.instanceMatrix.needsUpdate = true;
  };
  openHoles(1);
  ball.add(rim);
}
scene.add(paddle, ball);

/* ---------- Paddle to ball: lime runs up the paddle, then one liquid surface pulls itself round ---------- */
const coat = { value: -9 }, toPaddle = { value: new T.Matrix4() }, limeInk = { value: new T.Color(LIME) };
paddle.traverse(o => { if (!o.isMesh) return; o.material.onBeforeCompile = s => {
  Object.assign(s.uniforms, { coat, toPaddle, limeInk });
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;uniform mat4 toPaddle;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt=(toPaddle*modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;uniform float coat;uniform vec3 limeInk;')
    .replace('#include <color_fragment>', `#include <color_fragment>
      float front=coat+.3*sin(vAt.x*2.1+coat*1.3)+.07*sin(vAt.x*4.3-coat*2.+vAt.z*3.)-vAt.y;
      float wet=smoothstep(-.02,.02,front);diffuseColor.rgb=mix(diffuseColor.rgb,limeInk,wet);`)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.3,wet);');
}; });
/* The surface is a stack of rings. Each ring knows its place on the paddle and its place on the ball */
const RINGS = 132, SEG = 80, blobSkin = new T.MeshPhysicalMaterial({ color: LIME, roughness: .3, clearcoat: .7, clearcoatRoughness: .2 });
const blob = new T.Mesh(new T.BufferGeometry(), blobSkin); blob.frustumCulled = false; scene.add(blob);
const rings = (() => {
  const pts = outline(-.05).getPoints(60).filter(p => p.x >= 0).sort((a, b) => a.y - b.y), LOW = -2.93, TOP = H + .05;
  const wide = y => { let w = 0; for (let i = 1; i < pts.length; i++) if (pts[i - 1].y <= y && pts[i].y >= y) { const d = pts[i].y - pts[i - 1].y; w = Math.max(w, d > 1e-6 ? pts[i - 1].x + (pts[i].x - pts[i - 1].x) * (y - pts[i - 1].y) / d : pts[i].x); } return w; };
  const all = Array.from({ length: RINGS + 1 }, (_, i) => {
    const t = i / RINGS, k = Math.min(1, Math.max(0, (t - .035) / .93)), y = LOW + (TOP - LOW) * k, cap = Math.min(1, Math.min(t, 1 - t) / .035), f = Math.min(1, Math.max(0, (y + .1) / .5)), face = f * f * (3 - 2 * f);
    return { y: y - 1.4, w: (y < .05 ? .43 : Math.max(.43, wide(Math.min(y, TOP - .02)))) * cap, d: (.33 + (.185 - .33) * face) * cap, n: 2.6 + 4.4 * face, sy: -Math.cos(Math.PI * t), sr: Math.sin(Math.PI * t) };
  });
  // Melted version of the outline, with the neck and corners rounded away
  const soft = key => all.map((_, i) => { let v = 0, n = 0; for (let j = -45; j <= 45; j++) { const g = Math.exp(-j * j / 392), q = all[i + j]; n += g; if (q) v += g * q[key]; } return v / n * Math.min(1, Math.sqrt(Math.sin(Math.PI * i / RINGS)) * 1.25); });
  const sw = soft('w'), sd = soft('d'); all.forEach((q, i) => { q.sw = sw[i]; q.sd = sd[i]; });
  return all;
})();
{
  const g = blob.geometry, at = []; g.setAttribute('position', new T.BufferAttribute(new Float32Array((RINGS + 1) * SEG * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array((RINGS + 1) * SEG * 3), 3));
  for (let i = 0; i < RINGS; i++) for (let j = 0; j < SEG; j++) { const a = i * SEG + j, b = i * SEG + (j + 1) % SEG, c = a + SEG, d = b + SEG; at.push(a, c, b, b, c, d); }
  g.setIndex(at);
}
const COS = Array.from({ length: SEG }, (_, j) => Math.cos(j / SEG * Math.PI * 2)), SIN = Array.from({ length: SEG }, (_, j) => Math.sin(j / SEG * Math.PI * 2));
/** a: 0 paddle, 1 ball of radius R. grow: how far the liquid sits outside the paddle. t: clock, for the ripple */
function pour(a, R, grow, t) {
  const pos = blob.geometry.attributes.position, nor = blob.geometry.attributes.normal, P = pos.array;
  const settle = clamp((a - .6) / .4), squash = 1 + .13 * Math.sin(settle * Math.PI * 2) * (1 - settle), live = Math.sin(Math.PI * a);
  let o = 0;
  rings.forEach((r, i) => {
    const far = Math.min(1, r.y * r.y / 19), thaw = ease(clamp(a * 2.6)), w0 = mix(r.w, r.sw, thaw), d0 = mix(r.d, r.sd, thaw), m = ease(clamp(a * 1.18 - .18 * (1 - far))), fat = ease(clamp(a * 1.5)), full = Math.min(1, r.d * 8);   // tips pull in first, thickness fills early
    const y = mix(r.y, r.sy * R, m) * mix(1, squash, m), ripple = 1 + live * .03 * Math.sin(r.y * 1.5 - a * 9 + t * 2.4);
    const w = mix(w0 + grow * full, r.sr * R, m) * ripple / mix(1, Math.sqrt(squash), m), d = mix(d0 + grow * full, r.sr * R, Math.max(m, fat * .8 + m * .2)) * ripple / mix(1, Math.sqrt(squash), m), n = mix(r.n, 2, ease(clamp(a * 1.6)));
    for (let j = 0; j < SEG; j++) { const c = COS[j], s = SIN[j], q = n < 2.001 ? 1 : Math.pow(Math.pow(Math.abs(c), n) + Math.pow(Math.abs(s), n), -1 / n); P[o++] = c * q * w; P[o++] = y; P[o++] = s * q * d; }
  });
  pos.needsUpdate = true; blob.geometry.computeVertexNormals();
  for (let j = 0; j < SEG; j++) { nor.setXYZ(j, 0, -1, 0); nor.setXYZ(RINGS * SEG + j, 0, 1, 0); }
}
/* A few drops fly off the spinning liquid and fall back in */
const DROPS = 8, drops = new T.InstancedMesh(new T.IcosahedronGeometry(1, 4), blobSkin, DROPS);
drops.frustumCulled = false; drops.castShadow = true; scene.add(drops);
let seed = 23; const rnd = (a, b) => { seed = seed * 16807 % 2147483647; return a + (b - a) * seed / 2147483647; };
const bits = Array.from({ length: DROPS }, (_, i) => { const v = i / DROPS * Math.PI * 2 + rnd(-.2, .2); return { from: new T.Vector3(Math.cos(v) * 1.5, Math.sin(v) * 3 + .4, 0), out: new T.Vector3(Math.cos(v) * rnd(1.4, 3), Math.sin(v) * rnd(.8, 1.9), rnd(-.8, 1.4)), size: rnd(.1, .27), lag: rnd(0, .3), turn: rnd(.7, 1.5) }; });
scene.traverse(m => { if (m.isMesh && m !== wall && m !== drops) { m.castShadow = true; m.receiveShadow = m.material !== wall.material; } });

/* ---------- Story. Scroll runs from 0 to END; each stop is a scene ---------- */
const END = 7;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const step = (a, b, v) => ease(clamp((v - a) / (b - a)));
const spring = t => t <= 0 ? 0 : 1 - Math.exp(-5.2 * t) * Math.cos(5 * t);
/** Eased keyframes. Each is [stop, ...values] */
const keys = (s, k) => {
  if (s <= k[0][0]) return k[0].slice(1);
  for (let i = 1; i < k.length; i++) if (s < k[i][0]) { const t = step(k[i - 1][0], k[i][0], s); return k[i].slice(1).map((v, n) => mix(k[i - 1][n + 1], v, t)); }
  return k[k.length - 1].slice(1);
};

const el = Object.fromEntries(['hero', 'courts', 'day', 'night', 'gear', 'jerseys', 'end'].map(n => [n, $('.' + n)]));
const [two, courts] = document.querySelectorAll('.courts h2 span'), h1 = $('h1'), head = $('header'), name = $('.name');
const NAMES = ['Arc', 'Rally', 'Wave', 'Halftone', 'Crest'];
const waves = $('.waves'), tips = [...document.querySelectorAll('.tips span')];
const shirts = [...document.querySelectorAll('.rack img')];

document.documentElement.classList.add('story');   // 3D is running: switch from the plain stacked page to the pinned one

let tall = false, fit = 1, hw = 1, hh = 1, mx = 0, my = 0, paddleKeys, ballKeys;
function size() {
  const st = $('#stage'), w = st.clientWidth, h = st.clientHeight, a = w / h;
  tall = a <= .8; renderer.setPixelRatio(Math.min(devicePixelRatio, tall ? 2 : 1.75)); renderer.setSize(w, h, false);
  camera.aspect = a; camera.updateProjectionMatrix();
  hh = Math.tan(T.MathUtils.degToRad(12)) * 26; hw = hh * a;
  fit = tall ? .69 : Math.min(1.1, a * .62);
  const P = Math.PI * 2, f = fit, side = hw * .5, up = hh * .4, g = tall ? .5 : .92 * f;
  //            stop  x  y  scale  rx  ry  rz  apart
  paddleKeys = [
    [.08, tall ? .4 : .48 * f, tall ? -2.63 : -.28 * f, f * 1.02, -.2, -.42, .36, 0],
    [1.1, 0, tall ? .3 : 0, f * (tall ? .8 : .88), -.05, 0, .16, 0],
    [1.9, 0, tall ? .3 : 0, f * (tall ? .8 : .88), 0, 0, 0, 0],
    [1.91, tall ? 0 : side, -hh * 2, g, -.3, P - 1.6, .3, 0],
    [3.35, tall ? 0 : side, -hh * 2, g, -.3, P - 1.6, .3, 0],
    [3.85, tall ? 0 : side, tall ? up : 0, g, -.24, P - .85, .3, 0],
    [4.15, tall ? 0 : side, tall ? up : 0, g, -.2, P - .98, .26, 1],
    [4.3, tall ? 0 : side, tall ? up : 0, g, -.2, P - 1.02, .26, 1],
    [4.55, tall ? 0 : side, tall ? up : 0, g, -.2, P - .3, .3, 0],
    [4.9, tall ? 0 : side, hh * 2.1, g, -.2, P + 1, .3, 0],
    [6.2, tall ? .3 : side * 1.05, hh * 2.1, g, -.2, P + 2, .9, 0],
    [6.85, tall ? .35 : side * 1.05, tall ? up : .1, tall ? .52 : f * .95, -.18, P * 2 - .45, .36, 0]];
  const b = tall ? .46 : .82 * f, big = tall ? 1.25 : 1.75 * f;
  //          stop  x  y  z  scale
  ballKeys = [
    [.06, tall ? 1.9 : -4.9 * f, tall ? 2.55 : -2.5 * f, 1.4, b],
    [.5, tall ? 3.4 : -hw * 1.3, tall ? 4 : -hh * 1.4, 1.4, b],
    [.51, 0, tall ? .3 : 0, .6, big], [1.95, 0, tall ? .3 : 0, .6, big],
    [2.25, tall ? .5 : side * 1.02, tall ? hh * .36 : -hh * .12, .4, tall ? 1.1 : big * 1.08],
    [2.9, tall ? .75 : side * 1.02, tall ? hh * .44 : hh * .16, .4, tall ? 1.1 : big * 1.08],
    [3.1, tall ? .75 : side * 1.02, tall ? hh * .44 : hh * .16, .4, tall ? 1.1 : big * 1.08],
    [3.45, tall ? 1 : side * 1.1, hh * 1.7, .4, b],
    [4.7, tall ? -1.3 : -hw * .62, hh * 1.7, 1.4, b],
    [4.95, tall ? -1.3 : -hw * .62, 0, 1.4, b],
    [6.1, tall ? 1.3 : hw * .62, 0, 1.4, b],
    [6.4, tall ? 1.5 : hw * .8, hh * 1.5, 1.4, b],
    [6.95, tall ? -1.5 : side * .2, tall ? hh * .55 : -hh * .56, 1.5, b]];
}

const at = new T.Vector3(), next = new T.Vector3(), obj = new T.Object3D(), axis = new T.Vector3(0, 1, 0), dir = new T.Vector3();
/** Where a drop is while the liquid goes from paddle (a = 0) to ball (1): out on an arc, then home */
function fly(b, a, out) {
  const u = clamp((a - b.lag) / .62), home = u * u * (3 - 2 * u), v = b.turn * u, x = b.from.x * (1 - home) + b.out.x * Math.sin(Math.PI * u), y = b.from.y * (1 - home) + b.out.y * Math.sin(Math.PI * u);
  return out.set(x * Math.cos(v) - y * Math.sin(v), x * Math.sin(v) + y * Math.cos(v), b.out.z * Math.sin(Math.PI * u)).multiplyScalar(fit).add(blob.position);
}

function draw(s, t) {
  const live = calm ? 0 : 1, intro = calm ? 9 : t, rise = spring(intro - .35), pop = spring(intro - .75), rest = 1 - step(.05, .5, s), bob = Math.sin(t * 1.1) * .09 * live;

  // Paddle
  let [x, y, k, rx, ry, rz, apart] = keys(s, paddleKeys);
  const a = clamp((s - 1.24) / .4), change = s > .5 && s < 1.91;          // a: 0 paddle, 1 ball
  if (s < 1.91) ry = mix(-.42, Math.PI * 4, step(.08, 1.85, s));         // one unbroken spin from banner to ball
  paddle.position.set(x, y + bob - (1 - rise) * 11 * rest, 0); paddle.scale.setScalar(k);
  paddle.rotation.set(rx - my * .12, ry + mx * .2 + (1 - rise) * 1.6 * rest, rz);
  for (const [m, d, z] of layers) m.position.z = z + d * apart;
  tag.rotation.set(.06, .3, -rz + Math.sin(t * 1.7) * .07 * live + (1 - rise) * .9 * rest);
  tag.scale.setScalar(1.05 * Math.max(.001, change ? 1 - step(1.02, 1.16, s) : 1));
  coat.value = change ? mix(-5, 5, clamp((s - .84) / .36)) : -9; paddle.visible = !(change && a > 0);
  paddle.updateMatrixWorld(); toPaddle.value.copy(paddle.matrixWorld).invert();

  // Ball
  let [bx, by, bz, bk] = keys(s, ballKeys);
  if (change && a < 1) bk = 0;
  openHoles(change ? step(1.62, 1.77, s) : 1);
  if (s < .5) bk *= Math.max(0, pop);
  const hop = clamp((s - 4.95) / 1.15);                                  // one bounce per jersey
  if (s > 4.7 && s < 6.4) { const air = Math.abs(Math.cos(hop * Math.PI * 4)); by = s < 4.95 ? by : mix(-hh * .72, hh * .1, air); if (s < 4.95) by = mix(hh * 1.7, hh * .1, step(4.7, 4.95, s)); if (s > 6.1) by = mix(hh * .1, hh * 1.5, step(6.1, 6.4, s)); }
  ball.position.set(bx, by - bob * 1.4, bz); ball.scale.setScalar(Math.max(.0001, bk)); ball.visible = bk > .001;
  ball.rotation.set(.3 + s * 2.2 + t * .3 * live, .5 + s * 3 + t * .4 * live, s);
  ball.userData.size = keys(s, ballKeys)[3];

  // Liquid
  blob.visible = s > 1.18 && a < 1 && change; drops.visible = blob.visible && a > 0;
  if (blob.visible) {
    blob.position.copy(paddle.position).lerp(ball.position, ease(a)); blob.quaternion.copy(paddle.quaternion); blob.scale.setScalar(k);
    pour(a, ball.userData.size / k, mix(-.05, .07, step(1.18, 1.24, s)), t * live);
    blobSkin.roughness = mix(.3, .42, a); blobSkin.clearcoat = mix(.7, .35, a); blobSkin.clearcoatRoughness = mix(.2, .4, a);
  }
  if (drops.visible) {
    bits.forEach((b, i) => {
      fly(b, a, at); fly(b, a + .01, next); dir.copy(next).sub(at);
      const speed = dir.length(), u = clamp((a - b.lag) / .62), sz = b.size * fit * step(0, .25, u) * (1 - step(.85, 1, u)), st = 1 + Math.min(.7, speed * 4);
      obj.position.copy(at); obj.quaternion.setFromUnitVectors(axis, speed > 1e-5 ? dir.divideScalar(speed) : axis);
      obj.scale.set(sz / Math.sqrt(st), sz * st, sz / Math.sqrt(st)); obj.updateMatrix(); drops.setMatrixAt(i, obj.matrix);
    });
    drops.instanceMatrix.needsUpdate = true;
  }

  // Colour panels wipe over one another
  const wipe = (e, a, b, shape) => { const v = step(a, b, s); e.style.visibility = v > 0 ? 'visible' : 'hidden'; e.style.clipPath = v < 1 ? shape(1 - v) : 'none'; };
  wipe(el.courts, .4, .9, v => `inset(${v * 100}% 0 0 0)`);
  wipe(el.day, 1.88, 2.2, v => `inset(0 0 0 ${v * 100}%)`);
  const px = (bx / hw * .5 + .5) * 100, py = (.5 - by / hh * .5) * 100;
  wipe(el.night, 2.5, 2.95, v => `circle(${(1 - v) * 125}vmax at ${px}% ${py}%)`);
  wipe(el.gear, 3.25, 3.6, v => `inset(${v * 100}% 0 0 0)`);
  wipe(el.jerseys, 4.5, 4.85, v => `inset(0 0 0 ${v * 100}%)`);
  wipe(el.end, 6.2, 6.6, v => `inset(0 0 ${v * 100}% 0)`);
  wall.material.opacity = .34 * (1 - step(2.5, 2.8, s) * (1 - step(3.3, 3.5, s))) * (1 - step(6.25, 6.5, s));

  // Background details
  const P = (e, v) => e.style.setProperty('--p', v.toFixed(4));
  P(el.hero, step(.3, 1.8, intro)); P(el.courts, step(.65, 1.45, s)); P(el.day, step(1.95, 2.4, s)); P(el.night, step(2.6, 3, s)); P(el.end, step(6.35, 6.95, s));
  el.day.style.setProperty('--x', px + '%'); el.day.style.setProperty('--y', py + '%');
  waves.style.transform = `translateX(${(5.5 - s) * 5}%)`;
  // Labels pinned to the pulled-apart paddle
  if (s > 3.9 && s < 4.6) tips.forEach((e, i) => {
    const [m, X, Y] = [[layers[1][0], W / 2, 3], [body, .42, -1.1], [body, .5, -2.83]][i];
    at.set(X, Y, 0); m.localToWorld(at).project(camera);
    const w = renderer.domElement.clientWidth, h = renderer.domElement.clientHeight, x = (at.x * .5 + .5) * w + 8, y = (.5 - at.y * .5) * h;
    e.style.transform = `translate(${x}px,${y - 8}px)`; e.style.setProperty('--w', Math.max(14, w * (tall ? .74 : .87) - x) * step(.45, 1, apart) + 'px');
    e.style.opacity = step(.5, 1, apart);
  }); else tips.forEach(e => e.style.opacity = 0);

  // Lettering
  h1.style.transform = `translateY(${-step(.15, .85, s) * 45}vh)`;
  two.style.transform = `translateX(${(1 - step(.6, 1, s)) * -110}%)`; courts.style.transform = `translateX(${(1 - step(.68, 1.08, s)) * 110}%)`;
  const c = clamp((s - 4.92) / 1.2) * 4;
  shirts.forEach((im, i) => {
    const d = i - (Math.floor(c) + ease(clamp((c % 1 - .15) / .7))), n = Math.abs(d);
    im.style.transform = `translate(-50%,-50%) translate(${d * (tall ? 78 : 88)}%,${n * n * 9}%) rotate(${d * 11}deg) scale(${1 - Math.min(n, 2) * .16})`;
    im.style.zIndex = 10 - Math.round(n * 2); im.style.visibility = n < 2.6 ? 'inherit' : 'hidden';
  });
  const nm = NAMES[Math.round(c)]; if (name.textContent !== nm) name.textContent = nm;
  head.classList.toggle('pale', (s > 2.7 && s < 3.52) || s > 6.23); head.classList.toggle('lime', s > 3.52 && s < 4.72);
  renderer.render(scene, camera);
}
const track = $('#track'), span = () => track.offsetHeight - $('#stage').clientHeight, progress = () => clamp(scrollY / span()) * END;
/* With reduced motion the page cuts between finished scenes instead of animating */
const STOPS = [0, 1.78, 2.25, 3.05, 4.2, 4.92, 5.22, 5.52, 5.82, 6.1, 7];
const where = () => { const s = progress(); return calm ? STOPS.reduce((a, b) => Math.abs(b - s) < Math.abs(a - s) ? b : a) : s; };
addEventListener('resize', size); size();

/* Links jump to a stop in the story rather than to a page position */
const jump = s => scrollTo({ top: s / END * span(), behavior: calm ? 'auto' : 'smooth' });
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); jump(+document.getElementById(a.hash.slice(1)).dataset.s); }));

if (location.hash && !still) { const e = document.getElementById(location.hash.slice(1)); if (e && e.dataset.s) scrollTo(0, e.dataset.s / END * span()); }

if (still) { window.show = (s, t = 9) => draw(s, t); draw(+new URLSearchParams(location.search).get('s') || 0, 9); window.ready = true; }
else {
  let s = where(), last = performance.now(), tx = 0, ty = 0; const t0 = last;
  addEventListener('pointermove', e => { if (calm || e.pointerType === 'touch') return; tx = e.clientX / innerWidth * 2 - 1; ty = 1 - e.clientY / innerHeight * 2; });
  renderer.setAnimationLoop(now => {
    const f = calm ? 1 : 1 - Math.exp(-Math.min(.1, (now - last) / 1000) * 7); last = now;
    s += (where() - s) * f; mx += (tx - mx) * f * .6; my += (ty - my) * f * .6;
    draw(s, (now - t0) / 1000);
  });
}
