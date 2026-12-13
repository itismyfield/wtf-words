import * as THREE from "./vendor/three.module.js";

let renderer;
export const P3 = {};

P3.zfight = ({ fix }) => {
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(960, 600, false);
  }
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1.6, fix ? 0.1 : 0.001, fix ? 60 : 5000);
  scene.background = new THREE.Color("#262c29");
  function add(geometry, color, x, y, z) {
    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color }));
    mesh.position.set(x, y, z);
    scene.add(mesh);
    return mesh;
  }
  for (let i = -3; i <= 3; i++)
    for (let j = -3; j <= 3; j++) {
      add(new THREE.BoxGeometry(0.99, 0.2, 0.99), "#575f57", i, -0.1, j);
    }
  for (const x of [-2.7, 2.7])
    for (const z of [-2.7, 2.7]) {
      add(new THREE.BoxGeometry(0.36, 1, 0.36), "#161b19", x, 0.5, z);
      add(new THREE.BoxGeometry(0.37, 0.18, 0.37), "#f6f1df", x, 0.78, z);
    }
  const paint = new THREE.Group();
  for (let i = -1; i <= 1; i++) {
    for (const s of [-1, 1]) {
      const mesh = add(new THREE.PlaneGeometry(1.98, 0.62, 6, 3), "#ff8843", s * 0.84, 0.00005, i * 1.29);
      mesh.rotation.order = "YXZ";
      mesh.rotation.x = -Math.PI / 2;
      mesh.rotation.y = s * -0.51;
      if (fix) Object.assign(mesh.material, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
      paint.add(mesh);
    }
  }
  scene.add(paint);
  return {
    draw(c, t) {
      const a = -0.14 + 0.56 * Math.cos(t * Math.PI * 0.4);
      camera.position.set(Math.sin(a) * 6.4, 4.7, Math.cos(a) * 6.4);
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      c.drawImage(renderer.domElement, 0, 0, 480, 300);
    },
    dispose() {
      scene.traverse((obj) => {
        if (obj.isMesh) {
          obj.geometry.dispose();
          obj.material.dispose();
        }
      });
    }
  };
};
