import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (v, a, b) => { const t = clamp((v-a)/(b-a), 0, 1); return t*t*(3-2*t); };

export function createFarmScene(canvas) {
  if (!canvas) return null;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({canvas,alpha:true,antialias:window.devicePixelRatio<=1.25,powerPreference:'low-power',failIfMajorPerformanceCaveat:true});
  } catch (error) {
    canvas.closest('.experience-scene')?.classList.add('is-fallback');
    return null;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34,1,.1,60);
  camera.position.set(10.5,8.1,12.5);
  const hemi = new THREE.HemisphereLight(0xdde9c8,0x2a3022,2); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffedcf,2.7); key.position.set(-4,9,7); scene.add(key);
  const rim = new THREE.DirectionalLight(0xc6df70,1.35); rim.position.set(5,5,-7); scene.add(rim);
  const world = new THREE.Group(); scene.add(world);

  const makeMat = (color, roughness=1) => new THREE.MeshStandardMaterial({color,roughness});
  const makeBox = (w,h,d,mat,y) => { const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.y=y;world.add(m);return m; };
  makeBox(9.1,.46,6.45,makeMat(0x654832),-.48);
  makeBox(9.1,.22,6.45,makeMat(0x513d2c),-.82);
  makeBox(9.1,.34,6.45,makeMat(0x382f25),-1.1);

  const field = new THREE.Mesh(new THREE.PlaneGeometry(9,6.35),makeMat(0x587548,.94));
  field.rotation.x=-Math.PI/2;field.position.y=-.245;world.add(field);
  const furrowMat = new THREE.LineBasicMaterial({color:0xb2ca7d,transparent:true,opacity:.35});
  for(let row=0;row<7;row++){
    const z=-2.55+row*.85;
    const points=[new THREE.Vector3(-4.25,-.225,z),new THREE.Vector3(-2.2,-.215,z+.03),new THREE.Vector3(0,-.22,z-.02),new THREE.Vector3(2.2,-.215,z+.02),new THREE.Vector3(4.25,-.225,z)];
    const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(new THREE.CatmullRomCurve3(points).getPoints(36)),furrowMat);world.add(line);
  }

  const stemGeom=new THREE.CylinderGeometry(.018,.034,.62,6), leafGeom=new THREE.SphereGeometry(.17,8,6);
  const stems=new THREE.InstancedMesh(stemGeom,makeMat(0x8daa64,.82),28);
  const leaves=new THREE.InstancedMesh(leafGeom,new THREE.MeshStandardMaterial({color:0xb6cc7b,roughness:.8,side:THREE.DoubleSide}),56);
  const dummy=new THREE.Object3D();let si=0,li=0;
  for(let row=0;row<4;row++)for(let col=0;col<7;col++){
    const x=-3.6+col*1.05+(row%2)*.18,z=-1.95+row*1.22,h=.45+((row+col)%3)*.045;
    dummy.position.set(x,-.21+h/2,z);dummy.scale.set(1,h/.62,1);dummy.rotation.set(0,(col%2)*.25,0);dummy.updateMatrix();stems.setMatrixAt(si++,dummy.matrix);
    for(let side=0;side<2;side++){dummy.position.set(x+(side?.13:-.13),-.02+h*.76,z);dummy.scale.set(1.05,.42,.6);dummy.rotation.set(0,side?-.42:.42,side?.52:-.52);dummy.updateMatrix();leaves.setMatrixAt(li++,dummy.matrix);}
  }
  stems.instanceMatrix.needsUpdate=true;leaves.instanceMatrix.needsUpdate=true;world.add(stems,leaves);

  const sensor=new THREE.Group();
  const metal=makeMat(0xd9dfd0,.28);metal.metalness=.72;
  const rod=new THREE.Mesh(new THREE.CylinderGeometry(.055,.075,1.75,14),metal);rod.position.y=-.28;sensor.add(rod);
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.18,16),metal);cap.position.y=.63;sensor.add(cap);
  const accent=new THREE.MeshBasicMaterial({color:0xc6df70,transparent:true,opacity:.82});
  const pulse=new THREE.Mesh(new THREE.TorusGeometry(.38,.025,8,48),accent);pulse.rotation.x=-Math.PI/2;pulse.position.y=-.02;sensor.add(pulse);
  const halo=new THREE.Mesh(new THREE.TorusGeometry(.65,.012,6,64),new THREE.MeshBasicMaterial({color:0xc6df70,transparent:true,opacity:.16}));halo.rotation.x=-Math.PI/2;halo.position.y=-.03;sensor.add(halo);
  sensor.position.set(-1.8,.96,.25);world.add(sensor);

  const satellite=new THREE.Group();
  const scan=new THREE.Mesh(new THREE.RingGeometry(1.65,2,72),new THREE.MeshBasicMaterial({color:0xd9e7ae,transparent:true,opacity:.56,side:THREE.DoubleSide}));scan.rotation.x=-Math.PI/2;scan.position.set(.5,.06,-.2);satellite.add(scan);
  const scanLine=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-4.3,.08,-1),new THREE.Vector3(4.3,.08,-1)]),new THREE.LineBasicMaterial({color:0xd7e9b6,transparent:true,opacity:.8}));satellite.add(scanLine);satellite.position.y=.04;world.add(satellite);

  const weather=new THREE.Group(), cloudMat=new THREE.MeshStandardMaterial({color:0xdde8d2,roughness:.9,transparent:true,opacity:.9});
  [[-.48,0,0,.42],[0,.16,0,.54],[.48,.02,.02,.4],[.16,-.12,.05,.44]].forEach(p=>{const m=new THREE.Mesh(new THREE.SphereGeometry(p[3],16,12),cloudMat);m.position.set(p[0],p[1],p[2]);m.scale.set(1.2,.68,.72);weather.add(m);});
  const rainMat=new THREE.MeshBasicMaterial({color:0xa7d3d3,transparent:true,opacity:.72});
  for(let i=0;i<7;i++){const drop=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.32,5),rainMat);drop.position.set(-.65+(i%4)*.42,-.6-Math.floor(i/4)*.08,-.05);drop.rotation.z=-.12;weather.add(drop);}
  weather.position.set(2.6,3,-1.8);weather.scale.setScalar(.82);world.add(weather);

  const ai=new THREE.Group();
  const core=new THREE.Mesh(new THREE.IcosahedronGeometry(.42,2),new THREE.MeshStandardMaterial({color:0xc6df70,emissive:0x536a25,emissiveIntensity:.75,roughness:.28,metalness:.16}));ai.add(core);
  ai.add(new THREE.Mesh(new THREE.SphereGeometry(.72,24,18),new THREE.MeshBasicMaterial({color:0xc6df70,transparent:true,opacity:.16})));
  const orbitA=new THREE.Mesh(new THREE.TorusGeometry(.8,.014,6,72),accent);orbitA.rotation.x=Math.PI/2.8;ai.add(orbitA);
  const orbitB=new THREE.Mesh(new THREE.TorusGeometry(1.05,.009,6,72),accent);orbitB.rotation.y=Math.PI/2.4;ai.add(orbitB);
  ai.position.set(3.2,1.75,1.45);world.add(ai);

  const connectors=[];
  const addConnector=pts=>{const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0xc6df70,transparent:true,opacity:0}));world.add(line);connectors.push(line);};
  addConnector([new THREE.Vector3(-1.8,.35,.25),new THREE.Vector3(-.3,1,.4),new THREE.Vector3(3.2,1.75,1.45)]);
  addConnector([new THREE.Vector3(.5,.25,-.2),new THREE.Vector3(1.6,1.15,.3),new THREE.Vector3(3.2,1.75,1.45)]);
  addConnector([new THREE.Vector3(2.6,2.7,-1.8),new THREE.Vector3(3,2.2,-.1),new THREE.Vector3(3.2,1.75,1.45)]);

  let progress=0;
  const draw=()=>{
    if(!canvas.isConnected)return;
    const a=smooth(progress,.02,.22),b=smooth(progress,.24,.49),c=smooth(progress,.49,.73),d=smooth(progress,.72,.98);
    sensor.position.y=.96-a*.9;pulse.scale.setScalar(.86+a*.34);halo.scale.setScalar(.85+a*.55);pulse.material.opacity=.2+a*.68;
    satellite.visible=progress>.18;satellite.scale.setScalar(.7+b*.34);scanLine.position.x=-2.7+b*5.4;
    weather.visible=progress>.43;weather.position.y=3.2-c*1.2;weather.position.x=2.3-c*.75;
    ai.visible=progress>.67;ai.scale.setScalar(.55+d*.45);ai.rotation.y=progress*.9;core.rotation.x=progress*.65;orbitA.rotation.z=progress*.48;
    connectors.forEach(line=>line.material.opacity=d*.68);
    camera.position.set(10.5-progress*1.65,8.1-progress*.75,12.5+progress*.5);camera.lookAt(.1+progress*.4,0,0);
    world.rotation.y=-.12+progress*.2;renderer.render(scene,camera);
  };
  const resize=()=>{const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,window.innerWidth<760?1:1.35));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();draw();};
  const setProgress=value=>{progress=clamp(value,0,1);draw();};
  const lost=event=>{event.preventDefault();canvas.closest('.experience-scene')?.classList.add('is-fallback');};
  canvas.addEventListener('webglcontextlost',lost,false);window.addEventListener('resize',resize,{passive:true});resize();setProgress(0);
  return {setProgress,resize,destroy(){window.removeEventListener('resize',resize);canvas.removeEventListener('webglcontextlost',lost);renderer.dispose();scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose());});}};
}
