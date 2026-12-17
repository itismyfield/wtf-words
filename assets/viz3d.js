import * as THREE from "./vendor/three.module.js";
import { gpOverlay } from "./scenes/game.js";

let renderer;
export const P3 = {};

P3.zfight = ({ fix }) => {
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(960, 600, false);
  }
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, 1.6, fix ? 0.1 : 0.001, fix ? 60 : 5000);
  scene.background = new THREE.Color("#101a27");
  function add(geometry, color, x, y, z) {
    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color }));
    mesh.position.set(x, y, z);
    scene.add(mesh);
    return mesh;
  }
  const floor = add(new THREE.PlaneGeometry(18, 18), "#213448", 0, 0, 0);
  floor.rotation.x = -Math.PI / 2;
  const grid = new THREE.GridHelper(18, 36, "#6383a0", "#44617b");
  grid.position.y = 0.004;
  grid.material.depthWrite = false;
  grid.renderOrder = 1;
  scene.add(grid);
  for (const x of [-2.5, 2.5])
    for (const z of [-2, 2]) {
      const pillar = add(new THREE.BoxGeometry(0.34, 0.78, 0.34), "#102537", x, 0.39, z);
      scene.add(new THREE.BoxHelper(pillar, "#63f6cf"));
      add(new THREE.BoxGeometry(0.35, 0.09, 0.35), "#63f6cf", x, 0.61, z);
    }
  const paint = new THREE.Group();
  for (let i = -1; i <= 1; i++) {
    for (const s of [-1, 1]) {
      const geometry = new THREE.PlaneGeometry(1.74, 0.68, 6, 3);
      const position = geometry.getAttribute("position");
      for (let j = 0; j < position.count; j++) position.setY(j, position.getY(j) - s * 0.56 * position.getX(j));
      const mesh = add(geometry, "#ffad58", s * 0.87, 0.00005, i * 1.29);
      mesh.renderOrder = 2;
      mesh.rotation.x = -Math.PI / 2;
      if (fix) Object.assign(mesh.material, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
      paint.add(mesh);
    }
  }
  scene.add(paint);
  const bounds = new THREE.Box3().setFromObject(paint);
  bounds.expandByVector(new THREE.Vector3(0.09, 0.06, 0.09));
  scene.add(new THREE.Box3Helper(bounds, "#63f6cf"));
  return {
    draw(c, t) {
      const a = -0.14 + 0.56 * Math.cos(t * Math.PI * 0.4);
      camera.position.set(Math.sin(a) * 6.4, 4.7, Math.cos(a) * 6.4);
      camera.lookAt(0, -0.52, 0);
      renderer.render(scene, camera);
      c.drawImage(renderer.domElement, 0, 0, 480, 300);
      gpOverlay("DEPTH", `NEAR ${camera.near}  /  FAR ${camera.far}`, "POLYGON OFFSET", fix ? "-1, -4" : "OFF", !fix);
      return fix ? "깊이 분리" : "깊이 충돌";
    },
    dispose() {
      scene.traverse((obj) => {
        if (obj.isMesh || obj.isLine) {
          obj.geometry.dispose();
          obj.material.dispose();
        }
      });
    }
  };
};
