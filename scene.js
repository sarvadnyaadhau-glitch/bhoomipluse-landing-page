import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const textureLoader = new THREE.TextureLoader();
textureLoader.setCrossOrigin("anonymous");

const SOIL_TEXTURES = {
  color: "https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/dirt/dirt_diff_2k.jpg",
  normal: "https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/dirt/dirt_nor_gl_2k.jpg",
  roughness: "https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/dirt/dirt_rough_2k.jpg"
};

function createRoundedBoxGeometry(width, height, depth, radius) {
  const r = Math.min(radius, width * 0.24, height * 0.24);
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2 + r, -height / 2);
  shape.lineTo(width / 2 - r, -height / 2);
  shape.quadraticCurveTo(width / 2, -height / 2, width / 2, -height / 2 + r);
  shape.lineTo(width / 2, height / 2 - r);
  shape.quadraticCurveTo(width / 2, height / 2, width / 2 - r, height / 2);
  shape.lineTo(-width / 2 + r, height / 2);
  shape.quadraticCurveTo(-width / 2, height / 2, -width / 2, height / 2 - r);
  shape.lineTo(-width / 2, -height / 2 + r);
  shape.quadraticCurveTo(-width / 2, -height / 2, -width / 2 + r, -height / 2);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.02, depth - r * 0.5),
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: r * 0.18,
    bevelThickness: r * 0.18,
    curveSegments: 8
  });
  geometry.translate(0, 0, -depth / 2);
  geometry.computeVertexNormals();
  return geometry;
}

function createRoundedBoxGeometry(width,height,depth,radius){
 const r=Math.min(radius,width*.24,height*.24);
 const shape=new THREE.Shape();
 shape.moveTo(-width/2+r,-height/2);shape.lineTo(width/2-r,-height/2);
 shape.quadraticCurveTo(width/2,-height/2,width/2,-height/2+r);
 shape.lineTo(width/2,height/2-r);shape.quadraticCurveTo(width/2,height/2,width/2-r,height/2);
 shape.lineTo(-width/2+r,height/2);shape.quadraticCurveTo(-width/2,height/2,-width/2,height/2-r);
 shape.lineTo(-width/2,-height/2+r);shape.quadraticCurveTo(-width/2,-height/2,-width/2+r,-height/2);
 const geometry=new THREE.ExtrudeGeometry(shape,{depth:Math.max(.02,depth-r*.5),bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:r*.18,bevelThickness:r*.18,curveSegments:8});
 geometry.translate(0,0,-depth/2);geometry.computeVertexNormals();return geometry;
}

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

function addBranch(parent, start, end, radius, material, radialSegments = 6) {
  const a = new THREE.Vector3(...start);
  const b = new THREE.Vector3(...end);
  const direction = new THREE.Vector3().subVectors(b, a);
  const length = direction.length();
  if (length < 0.001) return;
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.62, radius, length, radialSegments),
    material
  );
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

function createLeafGeometry() {
  const positions = [];
  const indices = [];
  const rows = 12;
  const cols = 6;
  for (let row = 0; row <= rows; row++) {
    const t = row / rows;
    const width = Math.pow(Math.sin(Math.PI * t), 0.72) * 0.105;
    const bend = 0.055 * t * t;
    for (let col = 0; col <= cols; col++) {
      const u = (col / cols) * 2 - 1;
      positions.push(
        u * width,
        t * 0.36,
        bend + (1 - u * u) * 0.025 * Math.sin(Math.PI * t)
      );
    }
  }
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const a = row * (cols + 1) + col;
      const b = a + cols + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
const leafGeometry = createLeafGeometry();

function addPlant(parent, x, z, topY, scale = 1, rootMaterial, rootFaceZ = null) {
  const stem = makeMaterial("#355d34", 0.78);
  const leafA = makeMaterial("#719747", 0.76, { side: THREE.DoubleSide });
  const leafB = makeMaterial("#a2bd63", 0.74, { side: THREE.DoubleSide });
  addBranch(parent, [x, topY, z], [x + 0.012, topY + 0.49 * scale, z], 0.022 * scale, stem, 7);

  const leafAngles = [-0.72, 0.75, -0.5, 0.62, -0.23, 0.22];
  leafAngles.forEach((angle, i) => {
    const leaf = new THREE.Mesh(leafGeometry, i % 2 ? leafA : leafB);
    leaf.position.set(x, topY + (0.05 + (i % 3) * 0.115) * scale, z);
    leaf.rotation.z = angle;
    leaf.rotation.x = (i % 2 ? 0.32 : -0.35) + (i > 3 ? 0.22 : 0);
    leaf.scale.setScalar(scale * (i < 2 ? 1 : 0.84));
    leaf.castShadow = true;
    parent.add(leaf);
  });

  // Only selected front-row crops expose roots on the cut face.
  // This keeps the root network visible instead of hiding it inside the soil block.
  if (rootFaceZ !== null) {
    const rootStart = [x, topY - 0.025, rootFaceZ];
    const roots = [
      [x - 0.24 * scale, topY - 0.32 * scale, rootFaceZ + 0.014],
      [x + 0.20 * scale, topY - 0.39 * scale, rootFaceZ + 0.018],
      [x - 0.08 * scale, topY - 0.66 * scale, rootFaceZ + 0.022],
      [x + 0.12 * scale, topY - 0.78 * scale, rootFaceZ + 0.01]
    ];
    roots.forEach((end, i) => {
      addBranch(parent, rootStart, end, 0.014 * scale, rootMaterial, 6);
      if (i < 3) {
        addBranch(parent, end, [end[0] + (i - 1) * 0.14, end[1] - 0.18 * scale, rootFaceZ + 0.03], 0.0075 * scale, rootMaterial, 5);
      }
    });
  }
}

function makeSoilMaterial(color, roughness = 0.96) {
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness: 0,
    bumpScale: 0.045
  });
  material.userData.soilMaterial = true;
  return material;
}

function addSoilSlab(parent, width = 6.5, depth = 4.45, topY = 0.82, soilMaterials = []) {
  const layers = [
    { center: topY - 0.22, color: "#745239" },
    { center: topY - 0.67, color: "#80583a" },
    { center: topY - 1.12, color: "#986b45" },
    { center: topY - 1.57, color: "#b78350" }
  ];
  layers.forEach((layer, index) => {
    const material = makeSoilMaterial(layer.color);
    soilMaterials.push(material);
    addBox(parent, new THREE.BoxGeometry(width, 0.455, depth), material, [0, layer.center, 0]);
  });

  const frontZ = depth / 2 + 0.009;
  [topY - 0.445, topY - 0.895, topY - 1.345].forEach((y, index) => {
    addBox(parent, new THREE.BoxGeometry(width * 0.995, 0.018, 0.018), makeMaterial(["#8d6948", "#ab7c50", "#c89968"][index]), [0, y, frontZ]);
  });

  const pebbleMaterials = [makeMaterial("#b28b62"), makeMaterial("#493a2d"), makeMaterial("#d0a777")];
  for (let i = 0; i < 55; i++) {
    const x = -width / 2 + 0.16 + Math.random() * (width - 0.32);
    const y = topY - 0.15 - Math.random() * 1.63;
    const r = 0.016 + Math.random() * 0.036;
    const pebble = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), pebbleMaterials[i % pebbleMaterials.length]);
    pebble.position.set(x, y, frontZ + 0.016);
    pebble.rotation.set(Math.random(), Math.random(), Math.random());
    parent.add(pebble);
  }

  // A subdivided topsoil plane catches the PBR soil maps and soft shadows.
  const surfaceGeometry = new THREE.PlaneGeometry(width + 0.04, depth + 0.04, 38, 26);
  const vertices = surfaceGeometry.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    const y = vertices.getY(i);
    const undulation = Math.sin(x * 2.3) * 0.012 + Math.cos(y * 2.8) * 0.009 + Math.sin((x + y) * 4.5) * 0.004;
    vertices.setZ(i, undulation);
  }
  surfaceGeometry.computeVertexNormals();
  const topMaterial = makeSoilMaterial("#536e3a", 0.92);
  soilMaterials.push(topMaterial);
  const surface = new THREE.Mesh(surfaceGeometry, topMaterial);
  surface.rotation.x = -Math.PI / 2;
  surface.position.y = topY + 0.07;
  surface.receiveShadow = true;
  parent.add(surface);

  const furrowMat = makeMaterial("#728a4d", 0.97);
  for (let i = -2; i <= 2; i++) {
    addBox(parent, new THREE.BoxGeometry(width - 0.55, 0.012, 0.028), furrowMat, [0, topY + 0.078, i * 0.72]);
  }
}

function addSoilTextures(materials, root, onUpdate = () => {}) {
  const diffuse = textureLoader.load(SOIL_TEXTURES.color, texture => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2.8, 1.8);
    materials.forEach(material => {
      material.map = texture;
      material.needsUpdate = true;
    });
    onUpdate();
  }, undefined, () => root.classList.add("texture-fallback"));

  const normal = textureLoader.load(SOIL_TEXTURES.normal, texture => {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2.8, 1.8);
    materials.forEach(material => {
      material.normalMap = texture;
      material.normalScale = new THREE.Vector2(0.46, 0.46);
      material.needsUpdate = true;
    });
    onUpdate();
  }, undefined, () => root.classList.add("texture-fallback"));

  const roughness = textureLoader.load(SOIL_TEXTURES.roughness, texture => {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2.8, 1.8);
    materials.forEach(material => {
      material.roughnessMap = texture;
      material.needsUpdate = true;
    });
    onUpdate();
  }, undefined, () => root.classList.add("texture-fallback"));

  return [diffuse, normal, roughness];
}

function createSensorScreen() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#14251c";
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = "#d2e887";
  ctx.font = "700 36px Arial";
  ctx.fillText("SENSOTECH", 28, 60);
  ctx.fillStyle = "#9eb38c";
  ctx.font = "20px Arial";
  ctx.fillText("SOIL INTELLIGENCE", 30, 93);
  ctx.strokeStyle = "#587250";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(28, 120);
  ctx.lineTo(484, 120);
  ctx.stroke();
  ctx.fillStyle = "#edf2df";
  ctx.font = "22px Arial";
  ctx.fillText("GROUND SENSOR", 30, 160);
  ctx.fillStyle = "#c4dd76";
  ctx.fillRect(30, 184, 180, 9);
  ctx.fillStyle = "#50654a";
  ctx.fillRect(218, 184, 265, 9);
  ctx.fillStyle = "#9fb293";
  ctx.font = "17px Arial";
  ctx.fillText("CONCEPT DEVICE · NOT LIVE DATA", 30, 226);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function addSensor(parent, x, topY, cutFaceZ) {
  // The model is offset just in front of the exposed cut plane so the probe remains visible.
  const z = cutFaceZ + 0.075;
  const steel = makeMaterial("#c6cec4", 0.28, { metalness: 0.62 });
  const dark = makeMaterial("#1b2d22", 0.32, { metalness: 0.22 });
  const lime = makeMaterial("#d5e98a", 0.28, { emissive: "#8fae39", emissiveIntensity: 0.18 });
  const accent = makeMaterial("#536b4a", 0.48, { metalness: 0.2 });

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.075, 1.22, 24), steel);
  shaft.position.set(x, topY - 0.18, z);
  shaft.castShadow = true;
  parent.add(shaft);

  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.078, 0.2, 20), steel);
  tip.position.set(x, topY - 0.86, z);
  tip.rotation.x = Math.PI;
  parent.add(tip);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.12, 28), dark);
  collar.position.set(x, topY + 0.41, z);
  parent.add(collar);

  const head = new THREE.Mesh(createRoundedBoxGeometry(0.52, 0.58, 0.38, 0.055), steel);
  head.position.set(x, topY + 0.79, z);
  head.rotation.y = -0.13;
  head.castShadow = true;
  parent.add(head);

  const face = new THREE.Mesh(createRoundedBoxGeometry(0.34, 0.23, 0.025, 0.014), dark);
  face.position.set(x, topY + 0.82, z + 0.2);
  face.rotation.y = -0.13;
  parent.add(face);

  const screenTexture = createSensorScreen();
  const display = new THREE.Mesh(new THREE.PlaneGeometry(0.29, 0.145), new THREE.MeshBasicMaterial({ map: screenTexture }));
  display.position.set(x, topY + 0.85, z + 0.215);
  display.rotation.y = -0.13;
  parent.add(display);

  // Front screws and a soft status ring make the housing read as a designed instrument.
  const screwMaterial = makeMaterial("#75847c", 0.25, { metalness: 0.75 });
  [[-0.19,0.21],[0.19,0.21],[-0.19,-0.21],[0.19,-0.21]].forEach(([dx,dy]) => {
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.025,0.025,0.012,12),screwMaterial);
    screw.rotation.x = Math.PI / 2;
    screw.position.set(x + dx, topY + 0.79 + dy, z + 0.205);
    parent.add(screw);
  });

  const status = new THREE.Mesh(new THREE.SphereGeometry(0.035, 14, 10), lime);
  status.position.set(x + 0.18, topY + 0.56, z + 0.18);
  parent.add(status);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.065, 24), lime);
  top.position.set(x, topY + 1.095, z);
  parent.add(top);

  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.23, 8), accent);
  antenna.position.set(x - 0.15, topY + 1.18, z);
  parent.add(antenna);

  // A small cable exits the side of the enclosure and runs down to the buried probe.
  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(x + 0.22, topY + 0.7, z),
    new THREE.Vector3(x + 0.42, topY + 0.52, z + 0.05),
    new THREE.Vector3(x + 0.37, topY + 0.18, z + 0.11),
    new THREE.Vector3(x + 0.18, topY - 0.16, z + 0.13)
  ]);
  const cable = new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 32, 0.018, 7, false), dark);
  parent.add(cable);

  [-0.37, -0.64].forEach(y => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.014, 8, 20), dark);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(x, topY + y, z);
    parent.add(ring);
  });
}

function addSatellite(parent) {
  const satellite = new THREE.Group();
  const metal = makeMaterial("#d9dfd2", 0.28, { metalness: 0.72 });
  const panel = makeMaterial("#233e58", 0.32, { metalness: 0.42 });
  const frame = makeMaterial("#a5b1a4", 0.32, { metalness: 0.66 });
  const body = new THREE.Mesh(createRoundedBoxGeometry(0.34, 0.28, 0.31, 0.035), metal);
  satellite.add(body);

  const panelGeometry = new THREE.BoxGeometry(0.72, 0.025, 0.43);
  [-0.58, 0.58].forEach(offset => {
    const solar = new THREE.Mesh(panelGeometry, panel);
    solar.position.x = offset;
    satellite.add(solar);
    for (let i = -2; i <= 2; i++) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.01, 0.41), frame);
      line.position.set(offset + i * 0.12, 0.018, 0);
      satellite.add(line);
    }
    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.034, 0.018), frame);
    edge.position.set(offset, 0.005, 0.21);
    satellite.add(edge);
  });

  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.008,0.008,0.35,8),metal);
  antenna.position.set(0,0.28,0);
  satellite.add(antenna);
  const dish = new THREE.Mesh(new THREE.SphereGeometry(0.11,16,10,0,Math.PI*2,0,Math.PI/2),makeMaterial("#d5ddcf",0.25,{metalness:0.45}));
  dish.position.set(0.16,-0.14,0.13);
  dish.rotation.x = Math.PI;
  satellite.add(dish);

  satellite.position.set(1.15, 2.32, -0.45);
  satellite.rotation.set(0.52, 0.45, -0.42);
  parent.add(satellite);

  return satellite;
}

function addTrees(parent) {
  const trunk = makeMaterial("#65452c", 0.95);
  const crownMats = ["#365d36","#476f3e","#5b7d45"].map(color => makeMaterial(color,0.9));
  const positions = [[-3.1,-1.65],[-3.2,1.35],[3.05,-1.65],[3.15,1.4],[-2.6,2.0],[2.65,2.0]];
  positions.forEach(([x,z],i) => {
    addBranch(parent,[x,0.85,z],[x,1.35,z],0.075,trunk,7);
    for (let j=0;j<3;j++) {
      const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34 + (j%2)*0.08,2),crownMats[(i+j)%3]);
      crown.position.set(x + (j-1)*0.13,1.5 + j*0.11,z + (j%2)*0.11);
      crown.scale.set(1,1.12,0.95);
      crown.castShadow=true;
      parent.add(crown);
    }
  });
}

function addAtmosphere(scene) {
  const glow = new THREE.PointLight("#d0e78a", 1.25, 18);
  glow.position.set(-3, 4, -2);
  scene.add(glow);
  const warm = new THREE.DirectionalLight("#fff0d5", 3.3);
  warm.position.set(-4, 8, 6);
  warm.castShadow = true;
  warm.shadow.mapSize.set(1024,1024);
  warm.shadow.camera.left=-8; warm.shadow.camera.right=8;
  warm.shadow.camera.top=8; warm.shadow.camera.bottom=-8;
  scene.add(warm);
  scene.add(new THREE.HemisphereLight("#f5f4e3","#61402c",2.0));
  const fill = new THREE.DirectionalLight("#c9dfa7",1.15);
  fill.position.set(6,4,-5);
  scene.add(fill);
}

function buildScene(root, mode) {
  const canvas = root.querySelector("canvas");
  if (!canvas || !window.WebGLRenderingContext) throw new Error("WebGL is unavailable");

  const renderer = new THREE.WebGLRenderer({
    canvas, alpha: true, antialias: true, powerPreference: "high-performance"
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.setSize(root.clientWidth, root.clientHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, root.clientWidth / root.clientHeight, 0.1, 80);
  const group = new THREE.Group();
  scene.add(group);
  addAtmosphere(scene);

  const soilMaterials = [];
  let renderScene=()=>{};
  const width = mode === "cutaway" ? 6.25 : 6.7;
  const depth = mode === "cutaway" ? 4.1 : 4.7;
  const topY = 0.82;
  addSoilSlab(group,width,depth,topY,soilMaterials);
  // PBR maps load after the first render; geometry still has a procedural colour fallback.

  const rootMaterial = makeMaterial("#e1c69c",0.92,{transparent:true,opacity:0.9});
  const rows = mode === "cutaway" ? [-0.9,0.35,depth/2-0.16] : [-1.55,-0.55,0.45,depth/2-0.18];
  const exposedRootFace = depth / 2 + 0.035;
  rows.forEach((z,row)=>{
    const count=mode==="cutaway"?5:7;
    for(let i=0;i<count;i++){
      const x=-2.35+i*(4.7/(count-1))+(row%2?0.12:0);
      const exposeRoots = row === rows.length - 1 && [1,3,5].includes(i);
      addPlant(
        group,x,z,topY+0.085,mode==="cutaway"?0.92:0.78,rootMaterial,
        exposeRoots ? exposedRootFace : null
      );
    }
  });

  addSensor(group,mode==="cutaway"?2.08:2.5,topY,depth/2+0.025);
  if(mode==="farm") addTrees(group);

  const pedestal = new THREE.Mesh(
    new THREE.BoxGeometry(width+0.18,0.085,depth+0.18),
    makeMaterial("#d8ddce",0.7)
  );
  pedestal.position.set(0,topY-1.84,0);
  group.add(pedestal);

  if(mode==="farm"){
    const satellite=addSatellite(group);
    satellite.scale.setScalar(0.78);
  }

  const small=root.clientWidth<600;
  camera.position.set(small?8.8:7.35,small?6.9:5.65,small?10.1:8.55);
  camera.lookAt(0,0.2,0);
  group.rotation.y=-0.13;

  // Rotate only on deliberate drag; no autoplay or ambient particle loop.
  let dragging=false,downX=0,downY=0;
  let baseX=group.rotation.x,baseY=group.rotation.y;
  const stopDrag=()=>{dragging=false;baseX=group.rotation.x;baseY=group.rotation.y;};
  root.addEventListener("pointerdown",event=>{
    if(event.pointerType==="mouse"&&event.button!==0)return;
    dragging=true;downX=event.clientX;downY=event.clientY;
    baseX=group.rotation.x;baseY=group.rotation.y;
    if(root.setPointerCapture)root.setPointerCapture(event.pointerId);
  });
  root.addEventListener("pointermove",event=>{
    if(!dragging)return;
    group.rotation.y=clamp(baseY+(event.clientX-downX)*.006,-.48,.48);
    group.rotation.x=clamp(baseX+(event.clientY-downY)*.0025,-.15,.15);
    renderScene();
  },{passive:true});
  root.addEventListener("pointerup",stopDrag);
  root.addEventListener("pointercancel",stopDrag);

  const resize=()=>{
    const w=root.clientWidth,h=root.clientHeight;
    if(!w||!h)return;
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    camera.position.x=w<600?8.8:7.35;
    camera.position.y=w<600?6.9:5.65;
    renderScene();
  };
  renderScene=()=>renderer.render(scene,camera);
  const ro=new ResizeObserver(resize);
  ro.observe(root);
  renderScene();
  addSoilTextures(soilMaterials,root,renderScene);

  return ()=>{
    io.disconnect();
    ro.disconnect();
    renderer.dispose();
    const disposedTextures=new Set();
    scene.traverse(object=>{
      if(object.geometry)object.geometry.dispose();
      if(object.material){
        const materials=Array.isArray(object.material)?object.material:[object.material];
        materials.forEach(material=>{
          ["map","normalMap","roughnessMap","metalnessMap","aoMap"].forEach(key=>{
            const texture=material[key];
            if(texture&&!disposedTextures.has(texture)){disposedTextures.add(texture);texture.dispose();}
          });
          material.dispose();
        });
      }
    });
  };
}

document.querySelectorAll("[data-three-scene]").forEach(root=>{
  try{
    buildScene(root,root.dataset.threeScene);
    root.classList.add("scene-ready");
  }catch(error){
    root.classList.add("scene-fallback");
    const note=root.querySelector(".scene-fallback-note");
    if(note){
      note.hidden=false;
      note.textContent = "Interactive 3D is unavailable here — showing the field visual instead.";
    }
    console.warn("BHOOMIPLUSE 3D scene could not start:",error);
  }
});