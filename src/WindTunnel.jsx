import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import FlipText from './components/FlipText.jsx';

const BASE = import.meta.env.BASE_URL;

const SCENE_COLORS = {
  bg: 0x0e0e13,
  floor: 0x16171d,
  gridMain: 0x32343f,
  gridSub: 0x1f212a,
  bodyDark: 0x15161b,
  bodyPaint: 0xf4f4f5,
  accent: 0xe11d48,
  activeOk: 0x34d399,
  dirtyAir: 0xf97316,
  cleanAir: 0x38bdf8,
  cleanAirHigh: 0xe4e4e7,
  rubber: 0x141418,
  rim: 0x6c707c,
  helmet: 0xf59e0b,
  compoundSoft: 0xe11d48,
  compoundMedium: 0xf59e0b,
  compoundHard: 0xf4f4f5,
};

const WHEEL_R_FRONT = 0.36;
const WHEEL_R_REAR = 0.38;

function compoundColor(comp) {
  if (comp === 'soft') return SCENE_COLORS.compoundSoft;
  if (comp === 'hard') return SCENE_COLORS.compoundHard;
  return SCENE_COLORS.compoundMedium;
}

function buildProceduralF1Car() {
  const root = new THREE.Group();
  const wheels = [];
  const sidewallMats = [];

  const paintMat = new THREE.MeshStandardMaterial({
    color: SCENE_COLORS.bodyPaint,
    metalness: 0.35,
    roughness: 0.28,
  });
  const carbonMat = new THREE.MeshStandardMaterial({
    color: SCENE_COLORS.bodyDark,
    metalness: 0.25,
    roughness: 0.55,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: SCENE_COLORS.accent,
    metalness: 0.3,
    roughness: 0.32,
  });
  const wingFlapMat = new THREE.MeshStandardMaterial({
    color: SCENE_COLORS.accent,
    metalness: 0.25,
    roughness: 0.3,
  });
  const rubberMat = new THREE.MeshStandardMaterial({
    color: SCENE_COLORS.rubber,
    metalness: 0.05,
    roughness: 0.88,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: SCENE_COLORS.rim,
    metalness: 0.72,
    roughness: 0.26,
  });
  const helmetMat = new THREE.MeshStandardMaterial({
    color: SCENE_COLORS.helmet,
    metalness: 0.35,
    roughness: 0.18,
  });

  // Wheels stay planted strictly with bottom at y = 0
  const makeWheel = (x, z, r, w) => {
    const wg = new THREE.Group();
    wg.position.set(x, r, z);

    const tyreGeo = new THREE.CylinderGeometry(r, r, w, 32);
    tyreGeo.rotateX(Math.PI / 2);
    const tyre = new THREE.Mesh(tyreGeo, rubberMat);
    tyre.castShadow = true;
    wg.add(tyre);

    const rimGeo = new THREE.CylinderGeometry(r * 0.56, r * 0.56, w + 0.014, 24);
    rimGeo.rotateX(Math.PI / 2);
    wg.add(new THREE.Mesh(rimGeo, rimMat));

    const sideMat = new THREE.MeshStandardMaterial({
      color: SCENE_COLORS.compoundMedium,
      emissive: 0x000000,
      roughness: 0.4,
    });
    sidewallMats.push(sideMat);

    [-1, 1].forEach((side) => {
      const ringGeo = new THREE.RingGeometry(r * 0.68, r * 0.76, 32);
      const ring = new THREE.Mesh(ringGeo, sideMat);
      ring.position.z = side * (w / 2 + 0.008);
      if (side < 0) ring.rotation.y = Math.PI;
      wg.add(ring);
    });

    root.add(wg);
    wheels.push(wg);
  };

  makeWheel(1.7, 0.88, WHEEL_R_FRONT, 0.34);
  makeWheel(1.7, -0.88, WHEEL_R_FRONT, 0.34);
  makeWheel(-1.7, 0.86, WHEEL_R_REAR, 0.42);
  makeWheel(-1.7, -0.86, WHEEL_R_REAR, 0.42);

  // Only the chassis group moves vertically for Ride Height
  const chassis = new THREE.Group();
  root.add(chassis);

  // Underfloor carbon plank & diffuser
  const floor = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.05, 1.48), carbonMat);
  floor.position.set(-0.08, 0.025, 0);
  floor.castShadow = true;
  floor.receiveShadow = true;
  chassis.add(floor);

  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.14, 1.0), carbonMat);
  diffuser.position.set(-1.92, 0.1, 0);
  diffuser.rotation.z = -0.26;
  chassis.add(diffuser);

  // Monocoque central tub
  const tub = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.38, 0.56), paintMat);
  tub.position.set(0.25, 0.25, 0);
  tub.castShadow = true;
  chassis.add(tub);

  // Tapered nose cone
  const noseGeo = new THREE.ConeGeometry(0.32, 1.9, 6);
  noseGeo.rotateZ(-Math.PI / 2);
  noseGeo.scale(1, 0.62, 1.15);
  const nose = new THREE.Mesh(noseGeo, paintMat);
  nose.position.set(1.88, 0.24, 0);
  nose.castShadow = true;
  chassis.add(nose);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.03, 0.14), accentMat);
  stripe.position.set(1.45, 0.4, 0);
  chassis.add(stripe);

  // Sidepods & intakes
  [-0.5, 0.5].forEach((z) => {
    const pod = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.3, 0.44), paintMat);
    pod.position.set(-0.22, 0.24, z);
    pod.castShadow = true;
    chassis.add(pod);

    const intake = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.34), carbonMat);
    intake.position.set(0.7, 0.24, z);
    chassis.add(intake);
  });

  // Engine cover & shark fin
  const cover = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.46, 0.38), paintMat);
  cover.position.set(-0.98, 0.44, 0);
  cover.rotation.z = 0.16;
  cover.castShadow = true;
  chassis.add(cover);

  const airbox = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.22), accentMat);
  airbox.position.set(-0.22, 0.66, 0);
  chassis.add(airbox);

  const fin = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.36, 0.04), accentMat);
  fin.position.set(-1.35, 0.64, 0);
  chassis.add(fin);

  // Cockpit, helmet, and titanium Halo
  const cockpit = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 0.4), carbonMat);
  cockpit.position.set(0.22, 0.42, 0);
  chassis.add(cockpit);

  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.145, 20, 20), helmetMat);
  helmet.position.set(0.08, 0.56, 0);
  helmet.castShadow = true;
  chassis.add(helmet);

  const haloGeo = new THREE.TorusGeometry(0.24, 0.028, 12, 24, Math.PI);
  haloGeo.rotateX(Math.PI / 2);
  haloGeo.rotateZ(Math.PI / 2);
  const halo = new THREE.Mesh(haloGeo, carbonMat);
  halo.position.set(0.2, 0.58, 0);
  chassis.add(halo);

  const haloPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.28, 12), carbonMat);
  haloPillar.position.set(0.47, 0.48, 0);
  haloPillar.rotation.z = -0.35;
  chassis.add(haloPillar);

  // Suspension wishbone arms
  [-1, 1].forEach((s) => {
    const fArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.035, 1.38), carbonMat);
    fArm.position.set(1.66, 0.26, s * 0.16);
    chassis.add(fArm);
    const rArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 1.34), carbonMat);
    rArm.position.set(-1.66, 0.28, s * 0.14);
    chassis.add(rArm);
  });

  // Front Wing Assembly + Pivoting Flap
  const fwMain = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.035, 1.9), carbonMat);
  fwMain.position.set(2.58, 0.06, 0);
  fwMain.castShadow = true;
  chassis.add(fwMain);

  const frontFlapPivot = new THREE.Group();
  frontFlapPivot.position.set(2.68, 0.09, 0);
  const fwFlap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.028, 1.84), wingFlapMat);
  fwFlap.position.set(-0.12, 0, 0);
  frontFlapPivot.add(fwFlap);
  chassis.add(frontFlapPivot);

  [-0.95, 0.95].forEach((z) => {
    const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.26, 0.04), accentMat);
    endplate.position.set(2.54, 0.16, z);
    chassis.add(endplate);
  });

  // Rear Wing Assembly + Pivoting Upper Flap
  [-0.5, 0.5].forEach((z) => {
    const rEndplate = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.62, 0.04), carbonMat);
    rEndplate.position.set(-2.3, 0.68, z);
    chassis.add(rEndplate);
  });
  const rwMain = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, 0.98), carbonMat);
  rwMain.position.set(-2.22, 0.72, 0);
  chassis.add(rwMain);

  const rearFlapPivot = new THREE.Group();
  rearFlapPivot.position.set(-2.14, 0.86, 0);
  const rwFlap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.038, 0.96), wingFlapMat);
  rwFlap.position.set(-0.16, 0, 0);
  rearFlapPivot.add(rwFlap);
  chassis.add(rearFlapPivot);

  const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.44, 0.06), carbonMat);
  pylon.position.set(-2.12, 0.5, 0);
  chassis.add(pylon);

  return { root, chassis, wheels, frontFlapPivot, rearFlapPivot, wingFlapMat, sidewallMats };
}

function disposeObjectTree(obj) {
  obj.traverse((child) => {
    if (child.geometry) child.geometry.dispose();
    if (child.material) {
      if (Array.isArray(child.material)) {
        child.material.forEach((m) => m.dispose());
      } else {
        child.material.dispose();
      }
    }
  });
}

export default function WindTunnel({ setup, onChangeSetup, onChallengeSolved }) {
  const mountRef = useRef(null);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);
  const triggerRenderRef = useRef(null);

  const [straightMode, setStraightMode] = useState(false);
  const [dirtyAir, setDirtyAir] = useState(false);
  const [webglError, setWebglError] = useState(false);
  const [modelSource, setModelSource] = useState('Built-in 3D model');

  const { wingAngle, rideHeight, aeroRule, compound } = setup;
  const isPorpoising = rideHeight < (aeroRule === 'active2026' ? 10 : 14);
  const dragCoeff =
    (straightMode ? (aeroRule === 'active2026' ? 0.24 : 0.3) : 0.62) * wingAngle +
    (aeroRule === 'active2026' ? -6 : 0);
  const topSpeed = Math.round(
    Math.max(285, Math.min(372, 362 - dragCoeff * 0.85 + (straightMode ? 8 : 0) - (dirtyAir ? 4 : 0)))
  );
  const wingDf = (straightMode ? (aeroRule === 'active2026' ? 0.48 : 0.62) : 1.0) * (wingAngle * 6.0);
  const floorDf = (65 - rideHeight) * (aeroRule === 'active2026' ? 6.5 : 8.2);
  const downforce = Math.round((wingDf + floorDf) * (dirtyAir ? (aeroRule === 'active2026' ? 0.86 : 0.76) : 1.0));

  const monzaHit = topSpeed >= 348 && !isPorpoising;
  const monacoHit = downforce >= 860 && !isPorpoising;

  const stateRef = useRef({ wingAngle, rideHeight, aeroRule, straightMode, dirtyAir, isPorpoising, compound });
  useEffect(() => {
    stateRef.current = { wingAngle, rideHeight, aeroRule, straightMode, dirtyAir, isPorpoising, compound };
    if (triggerRenderRef.current) triggerRenderRef.current();
  }, [wingAngle, rideHeight, aeroRule, straightMode, dirtyAir, isPorpoising, compound]);

  useEffect(() => {
    if (monzaHit && onChallengeSolved) onChallengeSolved('monza');
    if (monacoHit && onChallengeSolved) onChallengeSolved('monaco');
  }, [monzaHit, monacoHit, onChallengeSolved]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      setWebglError(true);
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.style.touchAction = 'pan-y';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(SCENE_COLORS.bg);
    scene.fog = new THREE.Fog(SCENE_COLORS.bg, 11, 24);

    const camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 60);
    camera.position.set(4.9, 2.15, 5.2);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.45, 0);
    controls.enableDamping = true;
    controls.enableZoom = false;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.minPolarAngle = 0.12;
    controls.update();
    controlsRef.current = controls;

    // Studio Lighting
    scene.add(new THREE.HemisphereLight(0xf4f4f5, 0x16171d, 0.95));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(5, 7, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(SCENE_COLORS.accent, 1.35);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    // Ground Track Plane locked at y = 0
    const floorMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 36),
      new THREE.MeshStandardMaterial({ color: SCENE_COLORS.floor, roughness: 0.78, metalness: 0.1 })
    );
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = 0;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const grid = new THREE.GridHelper(28, 28, SCENE_COLORS.gridMain, SCENE_COLORS.gridSub);
    grid.position.y = 0.002;
    scene.add(grid);

    const builtInCar = buildProceduralF1Car();
    scene.add(builtInCar.root);

    // Optional real .glb auto-loader (loads only if public/models/f1-car.glb exists)
    let customModel = null;
    let customBaseY = 0;
    let disposed = false;
    let animId = null;
    let inView = true;
    let last = performance.now();

    // 3D Airflow Streamlines flowing front (+X) to rear (-X)
    const STREAM_COUNT = 26;
    const streams = [];
    for (let i = 0; i < STREAM_COUNT; i += 1) {
      const z = ((i % 7) - 3) * 0.34;
      const yBase = 0.25 + Math.floor(i / 7) * 0.34;
      const pts = Array.from({ length: 14 }, (_, j) => new THREE.Vector3(3.6 - j * 0.55, yBase, z));
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({
        color: SCENE_COLORS.cleanAir,
        transparent: true,
        opacity: 0.45,
      });
      const line = new THREE.Line(geo, mat);
      scene.add(line);
      streams.push({ line, geo, yBase, z, offset: i * 0.6 });
    }

    const animate = (now) => {
      if (disposed) {
        animId = null;
        return;
      }

      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = stateRef.current;

      // Grounded ride height: chassis raises strictly above y = 0 while tyres stay at y = 0
      const clearance = 0.055 + ((s.rideHeight - 6) / (55 - 6)) * 0.185;
      const bounce = s.isPorpoising && !prefersReduced ? Math.sin(now * 0.022) * 0.032 : 0;
      const chassisY = Math.max(0.04, clearance + bounce);

      builtInCar.chassis.position.y = chassisY;
      if (customModel) {
        customModel.position.y = customBaseY + (s.isPorpoising && !prefersReduced ? Math.abs(bounce) : 0);
      }

      if (!prefersReduced) {
        const wheelSpin = s.straightMode ? 12.5 : 8.5;
        builtInCar.wheels.forEach((w) => {
          w.rotation.z -= wheelSpin * dt;
        });
        grid.position.x = (grid.position.x - (s.straightMode ? 9.5 : 6.2) * dt) % 1;
      }

      const ringHex = compoundColor(s.compound);
      builtInCar.sidewallMats.forEach((m) => m.color.setHex(ringHex));

      // Negative Z rotation lifts trailing edge up for downforce
      const rearDeg = s.straightMode ? -3 : -(8 + (s.wingAngle / 100) * 26);
      const frontDeg =
        s.aeroRule === 'active2026'
          ? s.straightMode
            ? -2
            : -(6 + (s.wingAngle / 100) * 22)
          : -(8 + (s.wingAngle / 100) * 16);

      builtInCar.rearFlapPivot.rotation.z = THREE.MathUtils.degToRad(rearDeg);
      builtInCar.frontFlapPivot.rotation.z = THREE.MathUtils.degToRad(frontDeg);
      builtInCar.wingFlapMat.color.setHex(s.straightMode ? SCENE_COLORS.activeOk : SCENE_COLORS.accent);

      const flowTime = now * 0.004 * (s.straightMode ? 1.45 : 1.0);
      streams.forEach((st) => {
        const posAttr = st.geo.attributes.position;
        const colorHex = s.dirtyAir
          ? SCENE_COLORS.dirtyAir
          : s.straightMode
            ? SCENE_COLORS.activeOk
            : st.yBase < 0.55
              ? SCENE_COLORS.cleanAir
              : SCENE_COLORS.cleanAirHigh;
        st.line.material.color.setHex(colorHex);
        st.line.material.opacity = s.dirtyAir ? 0.62 : 0.45;

        for (let j = 0; j < posAttr.count; j += 1) {
          const x = 3.8 - j * 0.56 - ((flowTime * 0.3 + st.offset) % 0.56);
          let y = st.yBase;
          const overCar = Math.abs(x) < 2.25 && Math.abs(st.z) < 0.95;
          if (overCar) {
            const bell = Math.cos((x / 2.25) * (Math.PI / 2));
            y += bell * (0.28 + (s.wingAngle / 100) * (s.straightMode ? 0.06 : 0.2));
          }
          if (s.dirtyAir) {
            y += Math.sin(x * 2.4 + flowTime + st.offset) * 0.14;
          }
          posAttr.setXYZ(j, x, Math.max(0.06, y), st.z);
        }
        posAttr.needsUpdate = true;
      });

      controls.update();
      renderer.render(scene, camera);

      if (!prefersReduced && inView && !disposed) {
        animId = requestAnimationFrame(animate);
      } else {
        animId = null;
      }
    };

    const scheduleFrame = () => {
      if (disposed || animId !== null) return;
      if (!inView && !prefersReduced) return;
      last = performance.now();
      animId = requestAnimationFrame(animate);
    };

    triggerRenderRef.current = prefersReduced ? scheduleFrame : null;
    if (prefersReduced) {
      controls.addEventListener('change', scheduleFrame);
    }

    const resize = () => {
      const w = mount.clientWidth || 800;
      const h = mount.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      if (prefersReduced) scheduleFrame();
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView && !prefersReduced && animId === null && !disposed) {
          scheduleFrame();
        }
      },
      { threshold: 0.05 }
    );
    io.observe(mount);

    const modelUrl = `${BASE}models/f1-car.glb`;
    fetch(modelUrl, { method: 'HEAD' })
      .then((res) => {
        const type = res.headers.get('content-type') || '';
        if (!res.ok || type.includes('text/html') || disposed) return;
        const loader = new GLTFLoader();
        loader.load(
          modelUrl,
          (gltf) => {
            if (disposed) {
              disposeObjectTree(gltf.scene);
              return;
            }
            const loaded = gltf.scene;
            const rawBox = new THREE.Box3().setFromObject(loaded);
            const size = new THREE.Vector3();
            rawBox.getSize(size);
            const longest = Math.max(size.x, size.y, size.z, 0.01);
            loaded.scale.setScalar(5.0 / longest);

            const normBox = new THREE.Box3().setFromObject(loaded);
            const center = new THREE.Vector3();
            normBox.getCenter(center);
            loaded.position.x -= center.x;
            loaded.position.z -= center.z;
            loaded.position.y -= normBox.min.y;
            customBaseY = loaded.position.y;

            loaded.traverse((obj) => {
              if (obj.isMesh) {
                obj.castShadow = true;
                obj.receiveShadow = true;
              }
            });

            builtInCar.root.visible = false;
            customModel = loaded;
            scene.add(loaded);
            setModelSource('Custom 3D .glb loaded');
            scheduleFrame();
          },
          undefined,
          () => {
            // Keep built-in procedural car if GLB decoding fails
          }
        );
      })
      .catch(() => {
        // Silent fallback when public/models/f1-car.glb is absent
      });

    // Initial render
    scheduleFrame();

    return () => {
      disposed = true;
      triggerRenderRef.current = null;
      if (animId !== null) cancelAnimationFrame(animId);
      if (prefersReduced) controls.removeEventListener('change', scheduleFrame);
      io.disconnect();
      ro.disconnect();
      controls.dispose();
      disposeObjectTree(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  const zoomCamera = (factor) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const dir = cam.position.clone().sub(ctrl.target);
    const nextLen = Math.max(3.6, Math.min(11.5, dir.length() * factor));
    dir.setLength(nextLen);
    cam.position.copy(ctrl.target).add(dir);
    ctrl.update();
  };

  const resetCamera = () => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    cam.position.set(4.9, 2.15, 5.2);
    ctrl.target.set(0, 0.45, 0);
    ctrl.update();
  };

  return (
    <section id="wind-tunnel" className="section-wrap">
      <div className="systems-head">
        <div>
          <h2 className="section-title">Interactive 3D wind tunnel</h2>
          <p className="section-sub">
            Drag to rotate around the car. Wheels stay locked on the track while ride height raises only the chassis.
          </p>
        </div>

        <div className="seg-group" role="tablist" aria-label="Aerodynamic rule era">
          <button
            type="button"
            role="tab"
            aria-selected={aeroRule === 'drs'}
            onClick={() => onChangeSetup({ aeroRule: 'drs' })}
            className={`seg-btn${aeroRule === 'drs' ? ' is-active' : ''}`}
          >
            DRS (2011–2025)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={aeroRule === 'active2026'}
            onClick={() => onChangeSetup({ aeroRule: 'active2026' })}
            className={`seg-btn${aeroRule === 'active2026' ? ' is-active' : ''}`}
          >
            2026 Active Aero
          </button>
        </div>
      </div>

      <div className="challenge-row">
        <div className={`compare-chip${setup.solved.monza ? ' is-ok' : ''}`}>
          <span className="compare-chip-title">Monza spec {setup.solved.monza ? '— solved' : ''}</span>
          <span className="compare-chip-val">Hit 348+ km/h with a stable floor</span>
        </div>
        <div className={`compare-chip${setup.solved.monaco ? ' is-ok' : ''}`}>
          <span className="compare-chip-title">Monaco spec {setup.solved.monaco ? '— solved' : ''}</span>
          <span className="compare-chip-val">Hit 860+ kg modeled downforce, no porpoising</span>
        </div>
      </div>

      <div className="tunnel-card">
        <div className="tunnel-3d-shell">
          {webglError ? (
            <div className="tunnel-fallback">
              WebGL is unavailable in this browser view. Try opening in Chrome or Brave.
            </div>
          ) : (
            <div ref={mountRef} className="tunnel-3d-canvas" aria-label="3D Formula 1 car wind tunnel" />
          )}

          <div className="tunnel-3d-bar">
            <span className="tunnel-3d-hint">Drag to rotate — {modelSource}</span>
            <div className="seg-group">
              <button type="button" className="seg-btn" onClick={() => zoomCamera(0.84)}>Zoom in</button>
              <button type="button" className="seg-btn" onClick={() => zoomCamera(1.18)}>Zoom out</button>
              <button type="button" className="seg-btn" onClick={resetCamera}>Reset</button>
            </div>
          </div>
        </div>

        <div className="telemetry-grid">
          <div className="telemetry-cell">
            <div className="telemetry-label">Downforce</div>
            <div className="telemetry-value tabular">{downforce} kg</div>
          </div>
          <div className="telemetry-cell">
            <div className="telemetry-label">Top speed</div>
            <div className="telemetry-value tabular is-green">{topSpeed} km/h</div>
          </div>
          <div className="telemetry-cell">
            <div className="telemetry-label">Floor stability</div>
            <div className={`telemetry-value ${isPorpoising ? 'is-red' : 'is-blue'}`}>
              {isPorpoising ? 'Bouncing' : 'Stable'}
            </div>
          </div>
        </div>
      </div>

      <div className="controls-grid controls-grid-4">
        <label className="control-label">
          <div className="control-row">
            <span>Wing angle</span>
            <span className="tabular is-red">{wingAngle}%</span>
          </div>
          <input
            type="range"
            min="10"
            max="100"
            value={wingAngle}
            onChange={(e) => onChangeSetup({ wingAngle: Number(e.target.value) })}
            className="atelier-slider"
          />
        </label>

        <label className="control-label">
          <div className="control-row">
            <span>Ride height</span>
            <span className="tabular is-blue">{rideHeight} mm</span>
          </div>
          <input
            type="range"
            min="6"
            max="55"
            value={rideHeight}
            onChange={(e) => onChangeSetup({ rideHeight: Number(e.target.value) })}
            className="atelier-slider"
          />
        </label>

        <button
          type="button"
          onClick={() => setStraightMode((v) => !v)}
          className={`btn-glow btn-drs${straightMode ? ' is-open' : ''}`}
        >
          <span className="btn-face-clip">
            <FlipText>
              {aeroRule === 'active2026'
                ? straightMode
                  ? 'Straight Mode on'
                  : 'Corner Mode on'
                : straightMode
                  ? 'DRS open'
                  : 'Open DRS flap'}
            </FlipText>
          </span>
        </button>

        <button
          type="button"
          onClick={() => setDirtyAir((v) => !v)}
          className={`btn-glow btn-drs${dirtyAir ? ' is-dirty' : ''}`}
        >
          <span className="btn-face-clip">
            <FlipText>{dirtyAir ? 'Dirty air active' : 'Add car ahead'}</FlipText>
          </span>
        </button>
      </div>
    </section>
  );
}