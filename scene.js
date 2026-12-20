import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function makeMaterial(color, roughness = 0.82, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.03, ...extra });
}

function addBox(parent, geometry, material, position, rotation = null) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  if (rotation) mesh.rotation.set(...rotation);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addBranch(parent, start, end, radius, material, radialSegments = 5) {
  const a = new THREE.Vector3(...start);
  const b = new THREE.Vector3(...end);
  const direction = new THREE.Vector3().subVectors(b, a);
  const length = direction.length();
  if (length < 0.001) return;
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.58, radius, length, radialSegments),
    material
  );
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  mesh.castShadow = true;
  parent.add(mesh);
}

function addPlant(parent, x, z, topY, scale = 1, rootMaterial) {
  const green = makeMaterial("#547d3d", 0.78);
  const leafLight = makeMaterial("#9ab85d", 0.73);
  const leafDark = makeMaterial("#376d38", 0.8);
  const stemHeight = 0.48 * scale;
  addBranch(parent, [x, topY, z], [x + 0.015, topY + stemHeight, z], 0.025 * scale, green, 6);

  const leafGeo = new THREE.SphereGeometry(1, 8, 6);
  const leaves = [
    [-0.18, 0.19, 0.01, -0.5],
    [0.17, 0.29, 0.03, 0.48],
    [-0.15, 0.39, -0.03, 0.7],
    [0.12, 0.46, -0.02, -0.55]
  ];
  leaves.forEach(([dx, dy, dz, rz], i) => {
    const leaf = new THREE.Mesh(leafGeo, i % 2 ? leafDark : leafLight);
    leaf.position.set(x + dx * scale, topY + dy * scale, z + dz * scale);
    leaf.scale.set(0.075 * scale, 0.23 * scale, 0.035 * scale);
    leaf.rotation.z = rz;
    leaf.rotation.x = (i % 2 ? 0.35 : -0.3);
    leaf.castShadow = true;
    parent.add(leaf);
  });

  // Visible branching roots under the topsoil make the cutaway read as 3D.
  const rootStart = [x, topY - 0.02, z];
  const roots = [
    [x - 0.22 * scale, topY - 0.34 * scale, z + 0.05],
    [x + 0.18 * scale, topY - 0.40 * scale, z - 0.11],
    [x - 0.08 * scale, topY - 0.63 * scale, z - 0.14],
    [x + 0.11 * scale, topY - 0.78 * scale, z + 0.17]
  ];
  roots.forEach((end, i) => {
    addBranch(parent, rootStart, end, 0.013 * scale, rootMaterial, 5);
    if (i < 3) {
      addBranch(parent, end, [end[0] + (i - 1) * 0.13, end[1] - 0.18 * scale, end[2] + 0.09], 0.007 * scale, rootMaterial, 4);
    }
  });
}

function addSoilSlab(parent, width = 6.5, depth = 4.45, topY = 0.82) {
  const layers = [
    { center: topY - 0.22, color: "#59412b" },
    { center: topY - 0.67, color: "#765034" },
    { center: topY - 1.12, color: "#a06e43" },
    { center: topY - 1.57, color: "#c08c59" }
  ];
  layers.forEach(layer => {
    addBox(parent, new THREE.BoxGeometry(width, 0.455, depth), makeMaterial(layer.color), [0, layer.center, 0]);
  });

  // Thin strata lines on the exposed front face.
  const frontZ = depth / 2 + 0.009;
  [topY - 0.445, topY - 0.895, topY - 1.345].forEach((y, index) => {
    addBox(parent, new THREE.BoxGeometry(width * 0.995, 0.018, 0.018), makeMaterial(["#8a6745", "#b27d4e", "#d3a16d"][index]), [0, y, frontZ]);
  });

  // Pebbles and organic texture on the front cut face.
  const pebbleMat = [makeMaterial("#b28b62"), makeMaterial("#493a2d"), makeMaterial("#d0a777")];
  for (let i = 0; i < 40; i++) {
    const x = -width / 2 + 0.16 + Math.random() * (width - 0.32);
    const y = topY - 0.15 - Math.random() * 1.63;
    const r = 0.018 + Math.random() * 0.035;
    const pebble = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), pebbleMat[i % pebbleMat.length]);
    pebble.position.set(x, y, frontZ + 0.015);
    pebble.rotation.set(Math.random(), Math.random(), Math.random());
    parent.add(pebble);
  }

  // Surface layer.
  addBox(parent, new THREE.BoxGeometry(width + 0.04, 0.09, depth + 0.04), makeMaterial("#344b2e"), [0, topY + 0.015, 0]);
  const furrowMat = makeMaterial("#61794a");
  for (let i = -2; i <= 2; i++) {
    addBox(parent, new THREE.BoxGeometry(width - 0.42, 0.016, 0.035), furrowMat, [0, topY + 0.067, i * 0.72]);
  }
}

function addSensor(parent, x, z, topY) {
  const steel = makeMaterial("#bdc5bd", 0.29, { metalness: 0.58 });
  const dark = makeMaterial("#1e3027", 0.4, { metalness: 0.18 });
  const lime = makeMaterial("#d1e77e", 0.34, { emissive: "#8fae39", emissiveIntensity: 0.14 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.068, 1.02, 16), steel);
  shaft.position.set(x, topY - 0.14, z);
  shaft.castShadow = true;
  parent.add(shaft);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.12, 20), dark);
  collar.position.set(x, topY + 0.4, z);
  parent.add(collar);

  const head = addBox(parent, new THREE.BoxGeometry(0.34, 0.36, 0.27), steel, [x, topY + 0.62, z]);
  head.rotation.y = -0.12;

  const display = addBox(parent, new THREE.BoxGeometry(0.205, 0.125, 0.018), dark, [x, topY + 0.65, z + 0.141]);
  display.rotation.y = -0.12;
  const status = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), lime);
  status.position.set(x + 0.105, topY + 0.55, z + 0.145);
  parent.add(status);

  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.055, 20), lime);
  top.position.set(x, topY + 0.83, z);
  parent.add(top);

  // Probe tips are deliberately visible beneath the cutaway surface.
  [-0.35, -0.68].forEach(y => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.012, 7, 16), dark);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(x, topY + y, z);
    parent.add(ring);
  });
}

function addOrbitingSatellite(parent) {
  const orbitMat = new THREE.MeshBasicMaterial({ color: "#d8e99c", transparent: true, opacity: 0.55 });
  const orbit = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.012, 6, 90), orbitMat);
  orbit.position.set(1.25, 2.18, -0.2);
  orbit.rotation.set(1.08, 0.2, -0.38);
  parent.add(orbit);

  const satellite = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.22), makeMaterial("#d5d9cc", 0.35, { metalness: 0.5 }));
  satellite.add(body);
  const panelMat = makeMaterial("#344d69", 0.42, { metalness: 0.35 });
  const panelA = addBox(satellite, new THREE.BoxGeometry(0.48, 0.025, 0.21), panelMat, [-0.34, 0, 0]);
  const panelB = addBox(satellite, new THREE.BoxGeometry(0.48, 0.025, 0.21), panelMat, [0.34, 0, 0]);
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 6), makeMaterial("#e5e9dc", 0.3, { metalness: 0.6 }));
  antenna.position.y = 0.16;
  satellite.add(antenna);
  satellite.position.set(1.25, 2.18, -0.2);
  satellite.rotation.set(0.5, 0.5, -0.45);
  parent.add(satellite);
  return { orbit, satellite };
}

function buildScene(root, mode) {
  const canvas = root.querySelector("canvas");
  if (!canvas || !window.WebGLRenderingContext) throw new Error("WebGL is unavailable");

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance"
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.55));
  renderer.setSize(root.clientWidth, root.clientHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, root.clientWidth / root.clientHeight, 0.1, 80);
  const group = new THREE.Group();
  scene.add(group);

  scene.add(new THREE.HemisphereLight("#f4f0da", "#60412c", 2.05));
  const key = new THREE.DirectionalLight("#fff1d1", 3.1);
  key.position.set(-4, 8, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -8;
  key.shadow.camera.right = 8;
  key.shadow.camera.top = 8;
  key.shadow.camera.bottom = -8;
  scene.add(key);
  const fill = new THREE.DirectionalLight("#c7e7a2", 1.15);
  fill.position.set(6, 4, -5);
  scene.add(fill);
  const rim = new THREE.PointLight("#b7d56d", 1.4, 15);
  rim.position.set(0, 3.5, -3);
  scene.add(rim);

  const topY = 0.82;
  addSoilSlab(group, mode === "cutaway" ? 6.2 : 6.5, mode === "cutaway" ? 4.1 : 4.45, topY);

  const rootMat = makeMaterial("#dfc18e", 0.9, { transparent: true, opacity: 0.88 });
  const plantRows = mode === "cutaway" ? [-0.85, 0.35, 1.4] : [-1.45, -0.55, 0.35, 1.25];
  plantRows.forEach((z, row) => {
    const count = mode === "cutaway" ? 5 : 6;
    for (let i = 0; i < count; i++) {
      const x = -2.25 + i * (4.5 / (count - 1)) + (row % 2 ? 0.15 : 0);
      addPlant(group, x, z, topY + 0.08, mode === "cutaway" ? 0.88 : 0.72, rootMat);
    }
  });

  addSensor(group, mode === "cutaway" ? 2.05 : 2.45, mode === "cutaway" ? -1.05 : 0.45, topY);

  const baseMat = makeMaterial("#d3d8c7", 0.6);
  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(7.1, 0.08, 5.0), baseMat);
  pedestal.position.set(0, topY - 1.84, 0);
  group.add(pedestal);

  const satellite = addOrbitingSatellite(group);
  if (mode === "cutaway") {
    satellite.satellite.scale.setScalar(0.82);
    satellite.orbit.scale.setScalar(0.88);
  }

  const ambientParticles = new THREE.Group();
  const dustMat = new THREE.MeshBasicMaterial({ color: "#e6edc8", transparent: true, opacity: 0.7 });
  for (let i = 0; i < 22; i++) {
    const dust = new THREE.Mesh(new THREE.SphereGeometry(0.018 + Math.random() * 0.018, 6, 5), dustMat);
    dust.position.set((Math.random() - 0.5) * 7.5, 1.1 + Math.random() * 2.1, (Math.random() - 0.5) * 5.5);
    ambientParticles.add(dust);
  }
  group.add(ambientParticles);

  const isSmall = root.clientWidth < 600;
  camera.position.set(isSmall ? 8.6 : 7.4, isSmall ? 6.6 : 5.6, isSmall ? 9.9 : 8.7);
  camera.lookAt(0, 0.15, 0);
  group.rotation.y = -0.13;

  let pointerX = 0;
  let pointerY = 0;
  root.addEventListener("pointermove", event => {
    const rect = root.getBoundingClientRect();
    pointerX = clamp(((event.clientX - rect.left) / rect.width - 0.5) * 0.55, -0.28, 0.28);
    pointerY = clamp(((event.clientY - rect.top) / rect.height - 0.5) * 0.28, -0.14, 0.14);
  }, { passive: true });
  root.addEventListener("pointerleave", () => {
    pointerX = 0;
    pointerY = 0;
  }, { passive: true });

  let visible = true;
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      visible = entries.some(entry => entry.isIntersecting);
    }, { threshold: 0.03 });
    observer.observe(root);
  }

  const resize = () => {
    const width = root.clientWidth;
    const height = root.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    camera.position.x = width < 600 ? 8.6 : 7.4;
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(root);

  const clock = new THREE.Clock();
  let frame = 0;
  const render = () => {
    frame = requestAnimationFrame(render);
    if (!visible) return;
    const time = clock.getElapsedTime();
    if (!reducedMotion) {
      group.rotation.y += (pointerX * 0.16 - group.rotation.y + Math.sin(time * 0.18) * 0.035 + 0.13) * 0.012;
      group.rotation.x += (pointerY * 0.05 - group.rotation.x) * 0.012;
      satellite.satellite.position.y = 2.18 + Math.sin(time * 0.72) * 0.07;
      satellite.satellite.rotation.y += 0.0018;
      ambientParticles.position.y = Math.sin(time * 0.4) * 0.045;
    }
    renderer.render(scene, camera);
  };
  render();

  return () => {
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    renderer.dispose();
    scene.traverse(object => {
      if (object.geometry) object.geometry.dispose();
      if (object.material) {
        if (Array.isArray(object.material)) object.material.forEach(material => material.dispose());
        else object.material.dispose();
      }
    });
  };
}

document.querySelectorAll("[data-three-scene]").forEach(root => {
  try {
    buildScene(root, root.dataset.threeScene);
    root.classList.add("scene-ready");
  } catch (error) {
    root.classList.add("scene-fallback");
    const note = root.querySelector(".scene-fallback-note");
    if (note) note.hidden = false;
    console.warn("BHOOMIPLUSE 3D scene could not start:", error);
  }
});