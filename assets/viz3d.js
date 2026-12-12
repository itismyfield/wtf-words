import * as THREE from "./vendor/three.module.js";

const W = 400, H = 240;
let renderer = null;

function shared() {
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(W, H, false);
  }
  return renderer;
}

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const lerp = (a, b, x) => a + (b - a) * x;

function kit(canvas) {
  const cs = getComputedStyle(canvas);
  const v = (n, f) => cs.getPropertyValue(n).trim() || f;
  const col = { bg: v("--v-bg", "#1f272e"), bg2: v("--v-bg2", "#273039"), line: v("--v-line", "#4a5763"), ink: v("--v-ink", "#e6edf2"), ink2: v("--v-ink2", "#a9b8c4"), acc: v("--v-acc", "#dba57f") };
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(col.bg);
  const camera = new THREE.PerspectiveCamera(35, W / H, 0.1, 100);
  camera.position.set(4, 3, 6);
  camera.lookAt(0, 0, 0);
  const add = (o, parent) => { (parent || scene).add(o); return o; };
  const paint = (name, opacity) => {
    const s = col[name] || name, m = /rgba?\(([^)]+)\)/.exec(s);
    const parts = m ? m[1].split(",").map(Number) : null;
    const color = parts ? new THREE.Color(parts[0] / 255, parts[1] / 255, parts[2] / 255) : new THREE.Color(s);
    const a = (parts && parts.length > 3 ? parts[3] : 1) * (opacity == null ? 1 : opacity);
    return { color, transparent: a < 1, opacity: a };
  };
  const solid = (geom, color, opacity, parent) => add(new THREE.Mesh(geom, new THREE.MeshBasicMaterial(paint(color, opacity))), parent);
  const edges = (geom, color, parent) => add(new THREE.LineSegments(new THREE.EdgesGeometry(geom), new THREE.LineBasicMaterial(paint(color || "line"))), parent);
  const box = (w, h, d, fill, line, parent) => {
    const g = add(new THREE.Group(), parent), geom = new THREE.BoxGeometry(w, h, d);
    if (fill) solid(geom, fill, 1, g);
    edges(geom, line || "ink2", g);
    return g;
  };
  const grid = (size, n, parent) => {
    const g = new THREE.GridHelper(size, n);
    Object.assign(g.material, paint("line"), { vertexColors: false });
    return add(g, parent);
  };
  return { THREE, scene, camera, col, paint, add, solid, edges, box, grid, clamp, seg, ease, lerp };
}

export const P3 = {};

P3.zfight = (k, p) => {
  const fix = !!p.fix;
  k.camera.near = fix ? 0.1 : 0.001;
  k.camera.far = fix ? 60 : 5000;
  k.camera.updateProjectionMatrix();
  k.grid(8, 16);
  const ground = k.solid(new k.THREE.PlaneGeometry(6, 6, 1, 1), "bg2");
  ground.rotation.x = -Math.PI / 2;
  const mat = new k.THREE.MeshBasicMaterial(k.paint("acc"));
  if (fix) { mat.polygonOffset = true; mat.polygonOffsetFactor = -1; mat.polygonOffsetUnits = -4; }
  const decal = k.add(new k.THREE.Mesh(new k.THREE.PlaneGeometry(2.4, 2.4, 7, 7), mat));
  decal.rotation.x = -Math.PI / 2;
  decal.rotation.z = 0.35;
  decal.position.y = 0.0004;
  k.box(0.8, 0.8, 0.8, "bg", "ink2").position.set(-1.9, 0.4, -1.4);
  return (t) => {
    const a = 0.5 + 1.1 * k.ease(t), r = 6;
    k.camera.position.set(Math.sin(a) * r, 2.2 + 0.6 * Math.sin(t * Math.PI), Math.cos(a) * r);
    k.camera.lookAt(0, 0, 0);
  };
};

export function make(canvas, preset, params, side) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = W * dpr; canvas.height = H * dpr;
  const ctx = canvas.getContext("2d");
  const k = kit(canvas);
  const update = P3[preset](k, params, side);
  return (t) => {
    update(t);
    const r = shared();
    r.render(k.scene, k.camera);
    ctx.drawImage(r.domElement, 0, 0, canvas.width, canvas.height);
  };
}
