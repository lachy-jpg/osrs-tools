import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const GRADE = { uniforms: { tDiffuse: { value: null }, t: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform float t; varying vec2 u; void main(){ vec3 c = clamp(texture2D(tDiffuse, u).rgb, 0.0, 1.0); c = mix(c, c * c * (3.0 - 2.0 * c), 0.22); vec2 q = (u - 0.5) * vec2(1.0, 0.92); c *= 1.0 - smoothstep(0.32, 0.78, length(q)) * 0.5; c += (fract(sin(dot(gl_FragCoord.xy + t, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.022; gl_FragColor = vec4(c, 1.0); }' };
const B = window.BR, $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = $('hall'), info = $('hallInfo'), sel = $('hallJump');
const BAY = 4.6, load = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
let lampL, act = null, grade, torches = [], motes, shaft, started = false, sig = '', vox, R, scene, camera, composer, bloom, key, gold, stone, wood, bays = [], focus = 0, x = 0, vx = 0, drag = null, hover = null, t = 0;

const owned = (b) => b.items.filter((i) => B.has(B.st.got, i.key)).length;
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx; }
function bricks() {
  let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#0b0e10'; g.fillRect(0, 0, w, h); const rows = 8, bh = h / rows, bw = w / 4;
    for (let j = 0; j < rows; j++) for (let i = -1; i < 5; i++) { g.fillStyle = `hsl(205 ${5 + r() * 5}% ${17 + r() * 5}%)`; if (i === -1) g.fillStyle = 'hsl(205 7% 19%)'; if (i === 4 || (j % 2 && i === 3)) g.fillStyle = 'hsl(205 7% 19%)'; g.beginPath(); g.roundRect(i * bw + (j % 2 ? bw / 2 : 0) + 3, j * bh + 3, bw - 6, bh - 6, 7); g.fill(); }
    for (let k = 0; k < 2600; k++) { g.fillStyle = r() > 0.5 ? 'rgba(255,240,220,.045)' : 'rgba(0,0,0,.13)'; const q = 1 + r() * 7; g.beginPath(); g.ellipse(r() * w, r() * h, q, q * (0.4 + r() * 0.6), r() * 3, 0, 7); g.fill(); }
  });
}
// a wiki sprite turned into a chunky 3D object: one little block per pixel, hidden faces left out
function voxels(img, size) {
  const w = img.width, h = img.height, c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, w, h).data;
  const on = (a, b) => a >= 0 && b >= 0 && a < w && b < h && d[(b * w + a) * 4 + 3] > 110, u = size / Math.max(w, h), z = u * 2.2;
  const P = [], N = [], K = [], col = new THREE.Color();
  const quad = (a, b, c2, e, n) => { for (const p of [a, b, c2, a, c2, e]) { P.push(...p); N.push(...n); K.push(col.r, col.g, col.b); } };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (!on(i, j)) continue; const o = (j * w + i) * 4; col.setRGB(d[o] / 255, d[o + 1] / 255, d[o + 2] / 255, THREE.SRGBColorSpace);
    const l = (i - w / 2) * u, r = l + u, tp = (h / 2 - j) * u, bt = tp - u;
    quad([l, bt, z], [r, bt, z], [r, tp, z], [l, tp, z], [0, 0, 1]); quad([r, bt, -z], [l, bt, -z], [l, tp, -z], [r, tp, -z], [0, 0, -1]);
    if (!on(i - 1, j)) quad([l, bt, -z], [l, bt, z], [l, tp, z], [l, tp, -z], [-1, 0, 0]);
    if (!on(i + 1, j)) quad([r, bt, z], [r, bt, -z], [r, tp, -z], [r, tp, z], [1, 0, 0]);
    if (!on(i, j - 1)) quad([l, tp, z], [r, tp, z], [r, tp, -z], [l, tp, -z], [0, 1, 0]);
    if (!on(i, j + 1)) quad([l, bt, -z], [r, bt, -z], [r, bt, z], [l, bt, z], [0, -1, 0]);
  }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); return G;
}
function shade(img, css, max) { const k = max ? Math.min(1, max / Math.max(img.width, img.height)) : 1; return canvasTex(Math.ceil(img.width * k), Math.ceil(img.height * k), (g, w, h) => { g.drawImage(img, 0, 0, w, h); if (css) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = css; g.fillRect(0, 0, w, h); } }); }
// a missing item: dark shape with a thin pale edge, so it reads as an empty spot and not a hole
function ghost(im) {
  const cut = (css) => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = css; g.fillRect(0, 0, c.width, c.height); return c; };
  const edge = cut('#9a8a70'), body = cut('#2b2622'), tx = canvasTex(im.width + 2, im.height + 2, (g) => { for (const [a, b] of [[0, 1], [2, 1], [1, 0], [1, 2]]) g.drawImage(edge, a, b); g.drawImage(body, 1, 1); }); tx.magFilter = THREE.NearestFilter; return tx;
}
const add = (g, geo, mat, px, py, pz) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.castShadow = m.receiveShadow = true; g.add(m); return m; };

let party = null;   // the boss being celebrated starts out un-gilded
function fill(bay) { return bay.built || (bay.built = fillBay(bay)); }
async function fillBay(bay) {
  const { b, g } = bay, n = b.items.length, have = owned(b), green = have === n && party !== b;
  const metal = green ? gold : stone;
  bay.metals = [add(g, new THREE.BoxGeometry(2.7, 0.16, 1.5), metal, 0, 0.08, 1.05), add(g, new THREE.BoxGeometry(2.3, 0.5, 1.2), metal, 0, 0.41, 1.05), add(g, new THREE.BoxGeometry(2.5, 0.1, 1.35), metal, 0, 0.7, 1.05)];
  // plaque
  const plaque = (green) => canvasTex(640, 120, (c, w, h) => { c.fillStyle = green ? '#2a1c06' : '#101815'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d9a441'; c.lineWidth = 5; c.strokeRect(7, 7, w - 14, h - 14); c.textAlign = 'center'; c.fillStyle = '#f3d48a'; let fs = 44; do { c.font = `400 ${fs}px "Alfa Slab One", Rockwell, Georgia, serif`; fs -= 2; } while (c.measureText(b.n).width > w - 60); c.fillText(b.n, w / 2, 60); c.font = '600 28px "Barlow Condensed", "Arial Narrow", Arial'; c.fillStyle = green ? '#7fe0a0' : '#b9c7c0'; c.fillText(green ? `GREENLOGGED  ${have}/${n}` : `${have} / ${n}`, w / 2, 98); }), pl = plaque(green);
  const pm = new THREE.Mesh(new THREE.PlaneGeometry(2.13, 0.4), new THREE.MeshStandardMaterial({ map: pl, emissiveMap: pl, emissive: 0xffffff, emissiveIntensity: 0.45, roughness: 0.6 })); pm.position.set(0, 0.41, 1.66); g.add(pm); bay.plaque = pm; bay.newPlaque = plaque;
  // the boss, always in full colour (a touch brighter once greenlogged); only missing items are silhouettes
  const bi = await load(B.BIMG[b.n]);
  if (bi) { const ar = bi.width / bi.height, bh = Math.min(1.78, 2.7 / ar, Math.sqrt(2.25 / ar)), k = bh / bi.height, tx = shade(bi); const m = new THREE.Mesh(new THREE.PlaneGeometry(bi.width * k, bi.height * k), new THREE.MeshBasicMaterial({ map: tx, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide })); m.position.set(0, 0.77 + bi.height * k / 2, 1.05); g.add(m); bay.boss = m; bay.bi = bi; bay.by = m.position.y; if (green) m.material.color.setScalar(1.25); m.userData.boss = bay; }
  // shelves
  let cols = 1, cell = 0; for (let c = 1; c <= n; c++) { const s = Math.min(3.7 / c, 2.15 / Math.ceil(n / c), 0.9); if (s > cell - 1e-6) { cell = s; cols = c; } }
  const rows = Math.ceil(n / cols), y0 = 2.62 + (2.15 - rows * cell) * 0.3;
  for (let r = 0; r < rows; r++) add(g, new THREE.BoxGeometry(3.9, 0.07, 0.5), wood, 0, y0 + r * cell - 0.035, 0.25);
  const list = b.items.slice().sort((p, q) => B.has(B.st.got, q.key) - B.has(B.st.got, p.key) || q.base - p.base);
  await Promise.all(list.map(async (i, k) => {
    const r = Math.floor(k / cols), inRow = Math.min(cols, n - r * cols), got = B.has(B.st.got, i.key), im = await load(window.BR_ICONS[i.n]); if (!im) return;
    const s = cell * 0.74, hh = s * im.height / Math.max(im.width, im.height), px = ((k % cols) - (inRow - 1) / 2) * cell, py = y0 + (rows - 1 - r) * cell + hh / 2 + 0.02;
    const q = s / Math.max(im.width, im.height), m = got ? new THREE.Mesh(voxels(im, s), bay.vox) : new THREE.Mesh(new THREE.PlaneGeometry(q * (im.width + 2), q * (im.height + 2)), new THREE.MeshBasicMaterial({ map: ghost(im), transparent: true, alphaTest: 0.3 }));
    m.position.set(px, py, 0.3); m.castShadow = got; g.add(m);
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(cell * 0.96, cell * 0.96), hitMat); hit.position.set(px, y0 + (rows - 1 - r) * cell + cell / 2, 0.42); g.add(hit);
    const o = { m, i, b, got, s: 1, ph: k * 0.7 }; hit.userData.o = o; bay.items.push(o); bay.hits.push(hit);
  }));
  bay.green = green;
}
function gild(bay) {
  const b = bay.b; bay.metals.forEach((m) => { m.material = gold; }); bay.green = true;
  const tx = bay.newPlaque(true), pm = bay.plaque.material; pm.map.dispose(); pm.map = pm.emissiveMap = tx; pm.needsUpdate = true;
  if (bay.boss) { bay.boss.material.map.dispose(); bay.boss.material.map = shade(bay.bi); bay.boss.material.color.setScalar(1.25); bay.boss.material.needsUpdate = true; }
}

// ---------------------------------------------------------------- the greenlog moment
const NC = 110; let coins = null, coinT = 0, flash = 0, hop = { y: 0, v: 0, m: null, base: 0 }, dim = 1, dimT = 1, running = false;
const cp = new Float32Array(NC * 3), cv = new Float32Array(NC * 3), cr = new Float32Array(NC * 2), CM = new THREE.Matrix4(), CQ = new THREE.Quaternion(), CE = new THREE.Euler(), CP = new THREE.Vector3(), CS = new THREE.Vector3(1, 1, 1);
function rain(cx) {
  if (!coins) { coins = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.075, 0.075, 0.022, 14), gold, NC); coins.castShadow = true; coins.frustumCulled = false; scene.add(coins); }
  for (let i = 0; i < NC; i++) { cp[i * 3] = cx + (i % 2 ? 1 : -1) * (0.95 + Math.random() * 1.2); cp[i * 3 + 1] = 4.4 + Math.random() * 6; cp[i * 3 + 2] = 1 + Math.random() * 2.4; cv[i * 3] = (Math.random() - 0.5) * 0.5; cv[i * 3 + 1] = -1; cv[i * 3 + 2] = Math.random() * 0.4; cr[i * 2] = Math.random() * 6; cr[i * 2 + 1] = 4 + Math.random() * 7; }
  coinT = 7; coins.visible = true;
}
function stepParty(dt) {
  dim += (dimT - dim) * Math.min(1, dt * 4); key.intensity = 125 * dim; flash *= Math.exp(-dt * 2.6); bloom.strength = 0.35 + flash * 0.4; lampL.position.x = focus * BAY; lampL.intensity += ((bays[focus] && bays[focus].green ? 5 : 0) - lampL.intensity) * Math.min(1, dt * 5);
  if (hop.m) { hop.v += (-120 * hop.y - 9 * hop.v) * dt; hop.y += hop.v * dt; hop.m.position.y = hop.base + Math.max(0, hop.y); }
  if (coinT <= 0) return;
  coinT -= dt; const fade = Math.min(1, Math.max(0, coinT)); CS.setScalar(Math.max(0.001, fade));
  for (let i = 0; i < NC; i++) {
    const o = i * 3; cv[o + 1] -= 9 * dt; cp[o] += cv[o] * dt; cp[o + 1] += cv[o + 1] * dt; cp[o + 2] += cv[o + 2] * dt;
    if (cp[o + 1] < 0.02) { cp[o + 1] = 0.02; if (cv[o + 1] < -1) { cv[o + 1] *= -0.32; cv[o] += (Math.random() - 0.5) * 0.9; } else { cv[o] = cv[o + 1] = cv[o + 2] = 0; cr[i * 2 + 1] = 0; cr[i * 2] = 0; } }
    cr[i * 2] += cr[i * 2 + 1] * dt; CQ.setFromEuler(CE.set(cr[i * 2], i, cr[i * 2] * 0.6)); coins.setMatrixAt(i, CM.compose(CP.set(cp[o], cp[o + 1], cp[o + 2]), CQ, CS));
  }
  coins.instanceMatrix.needsUpdate = true; if (coinT <= 0) coins.visible = false;
}
const nap = (ms) => new Promise((r) => setTimeout(r, calm ? Math.min(ms, 60) : ms)), note = (f, d, v) => window.BR3D && window.BR3D.blip(f, d, v, 'triangle');
const isDone = (b) => owned(b) === b.items.length;
// walking on, changing tab or changing a tick ends the moment early
function endParty() { if (act) act.end(); }
B.leave = endParty;
async function celebrate(list, from) {
  list = list.filter(isDone); if (running || !list.length) return; running = true;
  const me = act = { stop: false }, over = new Promise((r) => { me.end = () => { me.stop = true; $('glNote').hidden = true; coinT = Math.min(coinT, 0.6); r(); }; });
  const pause = (ms) => Promise.race([nap(ms), over]), back = { y: window.scrollY, el: document.activeElement };
  let bay = null; const b = list[0], more = list.slice(1);
  try {
    party = b;
    if (B.tab().id !== 'tab-trophies') { B.tab('tab-trophies'); canvas.scrollIntoView({ block: 'nearest' }); }
    await ready; refresh(true);
    const k = bays.findIndex((o) => o.b === b); bay = bays[k]; if (!bay) return;
    if (bay.built) { await bay.built; if (bays[k] !== bay) return; strip(bay); }                      // hang it again, un-gilded
    go(k); await fill(bay); party = null;
    dimT = 0.3; await pause(900);
    const gap = Math.min(170, 1700 / bay.items.length);
    for (let i = 0; i < bay.items.length && !me.stop; i++) { bay.items[i].s = 1.75; note(392 * Math.pow(2, i / 12 * Math.min(1, 14 / bay.items.length)), 0.14, 0.04); await pause(gap); }
    await pause(320); if (me.stop) return;
    gild(bay); dimT = 1; if (!calm) { flash = 1; rain(bay.g.position.x); if (bay.boss) hop = { y: 0, v: 5.2, m: bay.boss, base: bay.by }; }
    [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => note(f, 0.4, 0.05), i * 90));
    $('glName').textContent = b.n; $('glMore').textContent = more.length ? 'and ' + more.slice(0, 2).map((o) => o.n).join(', ') + (more.length > 2 ? ' and ' + (more.length - 2) + ' more' : '') : '';
    $('glBack').hidden = !from; $('glBack').onclick = () => { endParty(); B.tab(from); window.scrollTo(0, back.y); if (back.el && back.el.isConnected) back.el.focus({ preventScroll: true }); };
    const n = $('glNote'); n.hidden = true; void n.offsetWidth; n.hidden = false; say();
    await Promise.race([new Promise((r) => setTimeout(r, 6500)), over]);
  } finally { party = null; act = null; dimT = 1; running = false; $('glNote').hidden = true; if (bay && bay.metals && !bay.green && bays.includes(bay) && isDone(b)) gild(bay); }
}
function strip(bay) {
  scene.remove(bay.g); bay.g.traverse((m) => { if (m.geometry) m.geometry.dispose(); if (m.material && ![gold, stone, wood, vox, hitMat].includes(m.material)) { if (m.material.map) m.material.map.dispose(); m.material.dispose(); } });
  const g = new THREE.Group(); g.position.copy(bay.g.position); scene.add(g); if (hop.m === bay.boss) hop.m = null; Object.assign(bay, { g, items: [], hits: [], boss: null, built: null }); hover = null;
}
// a short pause first, so the tick or the card's "Got it" is seen
const queue = [];
B.onGreen = (list) => { queue.push(...list); const from = B.tab().id; setTimeout(function run() { if (running) { setTimeout(run, 800); return; } const q = queue.splice(0); if (q.length) celebrate(q, from === 'tab-trophies' ? null : from).catch(() => {}); }, 900); };
const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });

function say() {
  const o = hover, b = bays[focus] && bays[focus].b; if (!b) return;
  if (o) { const q = B.st.rp && B.st.rp.qty[o.i.key]; info.innerHTML = '<b>' + B.esc(o.i.n) + '</b> <span>' + B.esc(o.b.n) + ' · ' + B.esc(B.rateLabel(o.i)) + ' · ' + (o.got ? (q ? 'you have ×' + q.toLocaleString() : 'owned') : 'still missing') + '</span>'; }
  else { const n = b.items.length, h = owned(b); info.innerHTML = '<b>' + B.esc(b.n) + '</b> <span>' + (h === n ? 'Greenlogged' : h + ' of ' + n + ', ' + (n - h) + ' to go') + '</span>'; }
}
function go(k) { if (k) moved = true; focus = Math.max(0, Math.min(bays.length - 1, k)); sel.value = String(focus); hover = null; for (let j = focus - 2; j <= focus + 2; j++) if (bays[j]) fill(bays[j]); say(); }

// (re)hang every display from the current ticks; bosses move along as they get closer to done
function hang() {
  for (const o of bays) { scene.remove(o.g); o.g.traverse((m) => { if (m.geometry) m.geometry.dispose(); if (m.material && ![gold, stone, wood, vox, hitMat].includes(m.material)) { if (m.material.map) m.material.map.dispose(); m.material.dispose(); } }); }
  bays = B.BOSSES.map((b) => ({ b, r: owned(b) / b.items.length, h: owned(b) })).sort((p, q) => q.r - p.r || q.h - p.h || p.b.n.localeCompare(q.b.n)).map((o, k) => { const g = new THREE.Group(); g.position.x = k * BAY; scene.add(g); return { b: o.b, g, vox, items: [], hits: [] }; });
  sel.innerHTML = bays.map((o, k) => '<option value="' + k + '">' + B.esc(o.b.n) + ' (' + owned(o.b) + '/' + o.b.items.length + ')</option>').join('');
  const all = B.BOSSES.reduce((a, b) => a + b.items.length, 0), got = B.BOSSES.reduce((a, b) => a + owned(b), 0), gr = B.BOSSES.filter((b) => owned(b) === b.items.length).length;
  $('hallSum').textContent = gr + ' greenlogged · ' + got + ' of ' + all + ' items on the shelves · closest to done first. Drag or use the arrows to walk the hall, and tap an item for its details. Tap a greenlogged boss to replay its moment.';
  sig = B.st.got.slice().sort().join();
}
function refresh(own) {
  if (own !== true && running && sig !== B.st.got.slice().sort().join()) endParty();
  if (!started || !canvas.clientWidth || sig === B.st.got.slice().sort().join()) return;
  const at = bays[focus] && moved ? bays[focus].b : null; hang(); go(at ? bays.findIndex((o) => o.b === at) : 0); x = focus * BAY; vx = 0;
}
let moved = false, ready = null;
B.onChange(refresh);

function start() {
  started = true;
  R = new THREE.WebGLRenderer({ canvas, antialias: false }); R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping;
  scene = new THREE.Scene(); scene.background = new THREE.Color('#080d0b'); scene.fog = new THREE.Fog('#080d0b', 9, 19); camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
  composer = new EffectComposer(R, new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: 4 })); composer.addPass(new RenderPass(scene, camera)); bloom = new UnrealBloomPass(new THREE.Vector2(2, 2), 0.35, 0.5, 1.0); composer.addPass(bloom); composer.addPass(new OutputPass()); grade = new ShaderPass(GRADE); composer.addPass(grade);
  const pm = new THREE.PMREMGenerator(R), env = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  gold = new THREE.MeshStandardMaterial({ color: '#eba92c', metalness: 1, roughness: 0.2, envMap: env, envMapIntensity: 0.85 });
  stone = new THREE.MeshStandardMaterial({ color: '#565b60', roughness: 0.9 }); { let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, wt = canvasTex(512, 64, (g, w, h) => { g.fillStyle = '#6a4425'; g.fillRect(0, 0, w, h); for (let k = 0; k < 60; k++) { g.strokeStyle = `rgba(${r() > 0.6 ? '150,100,55' : '28,14,5'},${0.12 + r() * 0.25})`; g.lineWidth = 0.6 + r() * 2; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 9, w * 0.7, y + (r() - 0.5) * 9, w, y); g.stroke(); } }); wood = new THREE.MeshStandardMaterial({ map: wt, bumpMap: wt, bumpScale: 1.5, roughness: 0.6 }); }
  vox = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.05, envMap: env, envMapIntensity: 0.3 });
  scene.add(new THREE.HemisphereLight(0xa9c0b5, 0x1a1510, 0.9)); key = new THREE.SpotLight(0xffe6c0, 125, 20, 0.5, 0.7, 1.6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.03; scene.add(key, key.target);
  lampL = new THREE.PointLight(0xffd27a, 0, 5, 1.6); lampL.position.set(0, 1.9, 2.5); scene.add(lampL);   // one lamp that follows you
  hang();
  const W = bays.length * BAY + 24, bt = bricks(); bt.wrapS = bt.wrapT = THREE.RepeatWrapping; bt.repeat.set(W / 4, 1.6);
  const wall = add(scene, new THREE.PlaneGeometry(W, 6.4), new THREE.MeshStandardMaterial({ map: bt, bumpMap: bt, bumpScale: 5, roughness: 0.9 }), (bays.length - 1) * BAY / 2, 3.2, 0); wall.castShadow = false;
  const fl = add(scene, new THREE.PlaneGeometry(W, 14), new THREE.MeshStandardMaterial({ color: '#1e2225', roughness: 0.5 }), (bays.length - 1) * BAY / 2, 0, 7); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
  // floor tiles
  const tile = canvasTex(256, 256, (g, w, h) => { let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; g.fillStyle = '#0e1012'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#30353a' : '#3a3f44'; g.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); } for (let k = 0; k < 900; k++) { g.fillStyle = r() > 0.5 ? 'rgba(255,245,230,.04)' : 'rgba(0,0,0,.12)'; g.fillRect(r() * w, r() * h, 1 + r() * 9, 1 + r() * 4); } });
  tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(W / 2.2, 14 / 2.2); fl.material.map = fl.material.bumpMap = tile; fl.material.bumpScale = 2; fl.material.color.set('#ffffff'); fl.material.roughness = 0.42; fl.material.envMap = env; fl.material.envMapIntensity = 0.18;
  // two torches that light the pillars either side of you, dust in the air, and a shaft of light
  const soft = canvasTex(64, 64, (g) => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#fff'); q.addColorStop(0.35, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });
  const iron = new THREE.MeshStandardMaterial({ color: '#23262a', roughness: 0.5, metalness: 0.7, envMap: env }), fire = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 1.5, 0.4), toneMapped: false }), core = new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3, 1.5), toneMapped: false });
  const n = bays.length + 1, cupI = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.13, 0.06, 0.2, 10), iron, n), armI = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 8), iron, n), fl1 = new THREE.InstancedMesh(new THREE.ConeGeometry(0.095, 0.34, 9), fire, n), fl2 = new THREE.InstancedMesh(new THREE.ConeGeometry(0.05, 0.2, 8), core, n), MM = new THREE.Matrix4();
  for (let k = 0; k < n; k++) { const px = (k - 0.5) * BAY; cupI.setMatrixAt(k, MM.makeTranslation(px, 3.35, 0.86)); armI.setMatrixAt(k, MM.makeTranslation(px, 3.02, 0.84)); fl1.setMatrixAt(k, MM.makeTranslation(px, 3.6, 0.86)); fl2.setMatrixAt(k, MM.makeTranslation(px, 3.54, 0.92)); }
  for (const q of [cupI, armI, fl1, fl2]) { q.frustumCulled = false; scene.add(q); }
  for (const s of [-0.5, 0.5]) { const L = new THREE.PointLight(0xff9a45, 14, 5.5, 1.7), gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: 0xff8a35, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false })); gl.scale.setScalar(1.7); scene.add(L, gl); torches.push({ s, L, gl }); }
  const mp = new Float32Array(90 * 3).map((_, i) => i % 3 === 0 ? (Math.random() - 0.5) * 8 : i % 3 === 1 ? Math.random() * 5 : 0.6 + Math.random() * 3.4), mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(mp, 3)); motes = new THREE.Points(mg, new THREE.PointsMaterial({ map: soft, size: 0.05, color: 0xffdfae, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false })); motes.frustumCulled = false; scene.add(motes);
  shaft = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 6), new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (g, w, h) => { const im = g.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const y = j / h, half = 0.16 + y * 0.34, x = Math.abs(i / w - 0.5) / half, a = Math.max(0, 1 - x) ** 1.4 * (1 - y) ** 1.1 * Math.min(1, y * 8), o = (j * w + i) * 4; im.data[o] = 255; im.data[o + 1] = 226; im.data[o + 2] = 176; im.data[o + 3] = a * 255; } g.putImageData(im, 0, 0); }), transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(shaft);
  const pil = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 5.4, 0.7), stone, bays.length + 1), cap = new THREE.InstancedMesh(new THREE.BoxGeometry(0.54, 0.18, 0.9), stone, (bays.length + 1) * 2), M = new THREE.Matrix4();
  for (let k = 0; k <= bays.length; k++) { const px = (k - 0.5) * BAY; pil.setMatrixAt(k, M.makeTranslation(px, 2.7, 0.35)); cap.setMatrixAt(k * 2, M.makeTranslation(px, 0.09, 0.4)); cap.setMatrixAt(k * 2 + 1, M.makeTranslation(px, 5.4, 0.4)); }
  pil.castShadow = pil.receiveShadow = cap.receiveShadow = true; pil.frustumCulled = cap.frustumCulled = false; scene.add(pil, cap);
  new ResizeObserver(resize).observe(canvas); resize();
  const go0 = () => go(party ? Math.max(0, bays.findIndex((o) => o.b === party)) : 0); ready = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('40px "Alfa Slab One"'), document.fonts.load('600 28px "Barlow Condensed"')]).then(go0, go0) : go0();
  requestAnimationFrame(frame);
}
let camZ = 9;
function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; R.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); const tv = 2 * Math.tan(THREE.MathUtils.degToRad(17)); camZ = Math.max(5.35 / tv + 1.2, 4.7 / (tv * camera.aspect) + 0.6); }
// if this computer can't keep up, draw fewer pixels: down in steps, judged over about 2 seconds of steady drawing
const pace = { n: 0, sum: 0, pr: Math.min(devicePixelRatio || 1, 2) };
function keepUp(raw, apply) { if (raw > 0.25 || document.hidden) { pace.n = pace.sum = 0; return; } pace.n++; pace.sum += raw; if (pace.sum < 2 || pace.n < 12) return; const avg = pace.sum / pace.n; pace.n = pace.sum = 0; if (avg > 0.04 && pace.pr > 1) { pace.pr = Math.max(1, pace.pr * 0.75); apply(pace.pr); } }
const clock = new THREE.Clock(), ray = new THREE.Raycaster(), ndc = new THREE.Vector2(9, 9);
function frame() {
  requestAnimationFrame(frame); if (!canvas.clientWidth) return; const raw = clock.getDelta(), dt = Math.min(0.033, raw); t += dt;
  keepUp(raw, (pr) => { R.setPixelRatio(pr); composer.setPixelRatio(pr); resize(); });
  const goal = drag ? drag.x0 - (drag.x - drag.sx) / canvas.clientWidth * 8 : focus * BAY;
  if (calm) x = goal; else { vx += (-60 * (x - goal) - 15 * vx) * dt; x += vx * dt; }
  camera.position.set(x + (calm ? 0 : Math.max(-1, Math.min(1, ndc.x)) * 0.25 * (Math.abs(ndc.x) > 1 ? 0 : 1)), 2.7, camZ); camera.lookAt(x, 2.36, 0);
  key.position.set(x - 1.4, 7.4, 5.6); key.target.position.set(x, 2.1, 0.4);
  for (const b of bays) for (const o of b.items) { o.s += ((o === hover ? 1.28 : 1) - o.s) * Math.min(1, dt * 12); o.m.scale.setScalar(o.s); if (o.got && !calm) o.m.rotation.y = o === hover ? o.m.rotation.y + dt * 2.6 : Math.sin(t * 0.9 + o.ph) * 0.5; }
  const near = Math.round(x / BAY); for (const o of torches) { const f = calm ? 1 : 0.88 + Math.sin(t * 11 + o.s * 7) * 0.07 + Math.sin(t * 23.7 + o.s) * 0.05, px = (near + o.s) * BAY; o.L.position.set(px, 3.7, 1.25); o.L.intensity = 12 * f * (0.45 + dim * 0.55); o.gl.position.set(px, 3.6, 1.0); o.gl.material.opacity = 0.36 * f; }
  shaft.position.set(x, 3.0, 1.5); shaft.material.opacity = 0.16 * dim; motes.position.x = x; if (!calm) { const p = motes.geometry.attributes.position.array; for (let i = 0; i < 90; i++) { p[i * 3 + 1] += (0.05 + (i % 5) * 0.012) * dt; p[i * 3] += Math.sin(t * 0.5 + i) * 0.06 * dt; if (p[i * 3 + 1] > 5) p[i * 3 + 1] = 0; } motes.geometry.attributes.position.needsUpdate = true; grade.uniforms.t.value = (t * 60) % 1000; }
  stepParty(dt);
  composer.render();
}
function pick(e) { ndc.set(e.offsetX / canvas.clientWidth * 2 - 1, 1 - e.offsetY / canvas.clientHeight * 2); ray.setFromCamera(ndc, camera); const hs = bays.slice(Math.max(0, focus - 1), focus + 2).flatMap((b) => b.hits), r = ray.intersectObjects(hs)[0], o = r ? r.object.userData.o : null; if (o !== hover) { hover = o; say(); } }
canvas.addEventListener('pointerdown', (e) => { drag = { sx: e.clientX, x: e.clientX, x0: focus * BAY }; canvas.setPointerCapture(e.pointerId); pick(e); });
canvas.addEventListener('pointermove', (e) => { if (drag) drag.x = e.clientX; if (!drag || Math.abs(drag.x - drag.sx) < 6) pick(e); });
const up = () => { if (!drag) return; const d = drag.sx - drag.x, bay = bays[focus];
  if (Math.abs(d) < 6 && !hover && bay && bay.boss && owned(bay.b) === bay.b.items.length && ray.intersectObjects([bay.boss, ...bay.metals]).length) { drag = null; celebrate([bay.b], null).catch(() => {}); return; }
  const at = Math.round((drag.x0 + d / canvas.clientWidth * 8) / BAY), from = focus; drag = null; if (Math.abs(d) > 40) walk(at === from ? from + Math.sign(d) : at); };
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('pointerleave', () => { ndc.set(9, 9); if (hover) { hover = null; say(); } });
const walk = (k) => { endParty(); go(k); };
$('hallPrev').addEventListener('click', () => walk(focus - 1)); $('hallNext').addEventListener('click', () => walk(focus + 1)); sel.addEventListener('change', () => walk(+sel.value));
canvas.addEventListener('keydown', (e) => {
  const bay = bays[focus]; if (!bay) return;
  if (e.key === 'ArrowRight') walk(focus + 1); else if (e.key === 'ArrowLeft') walk(focus - 1);
  else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { const l = bay.items; if (l.length) { hover = l[(l.indexOf(hover) + (e.key === 'ArrowDown' ? 1 : l.length - (hover ? 1 : 0))) % l.length]; say(); } }
  else if (e.key === 'Enter' && isDone(bay.b)) celebrate([bay.b], null).catch(() => {}); else return;
  e.preventDefault();
});
window.BRT = { show() { if (!started) start(); else { resize(); refresh(true); } }, go };
if (!$('panel-trophies').hidden) window.BRT.show();
