import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import FlipText from './components/FlipText.jsx';

const BASE = import.meta.env.BASE_URL;
const MODEL_URL = `${BASE}models/f1-car.glb`;

function computeVisibleBox(root) {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3();
  const temp = new THREE.Box3();
  root.traverse((obj) => {
    if (obj.isMesh && obj.visible && obj.geometry) {
      temp.setFromObject(obj);
      if (!temp.isEmpty()) box.union(temp);
    }
  });
  return box;
}

function stripStudioBackdrop(root) {
  root.updateMatrixWorld(true);
  const meshes = [];
  root.traverse((obj) => {
    if (obj.isMesh && obj.geometry) {
      const box = new THREE.Box3().setFromObject(obj);
      const size = box.getSize(new THREE.Vector3());
      const span = Math.max(size.x, size.y, size.z);
      if (Number.isFinite(span) && span > 0) {
        meshes.push({ obj, size, span, name: (obj.name || '').toLowerCase() });
      }
    }
  });
  if (meshes.length <= 1) return;

  const maxSpan = Math.max(...meshes.map((m) => m.span));
  const sortedSpans = meshes.map((m) => m.span).sort((a, b) => a - b);
  const p95 = sortedSpans[Math.floor(sortedSpans.length * 0.95)] || maxSpan;

  const toRemove = [];
  for (const m of meshes) {
    // Only strip explicit studio backdrops/planes (never the car's own "floor" or main body/chassis)
    const isExplicitStudio = /backdrop|studio|cyc|cyclorama|infinity|bg_plane|shadow_catcher/.test(m.name);
    const isGiantPlane =
      meshes.length > 4 &&
      m.span >= maxSpan * 0.9 &&
      m.span > p95 * 2.2;
    if (isExplicitStudio || isGiantPlane) {
      toRemove.push(m.obj);
    }
  }
  for (const obj of toRemove) {
    obj.parent?.remove(obj);
  }
}

function applyCleanFallbackMaterials(root) {
  root.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    obj.castShadow = true;
    obj.receiveShadow = true;

    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    const name = (obj.name || '').toLowerCase();

    for (const mat of mats) {
      // Prevent thin single-sided bodywork shells from looking hollow
      mat.side = THREE.DoubleSide;
      mat.envMapIntensity = 1.25;
      if (!mat.map) {
        if (/tyre|tire|wheel|rubber|rim/.test(name)) {
          mat.color.setHex(0x16171c);
          mat.roughness = 0.85;
          mat.metalness = 0.15;
        } else if (/wing|accent|red|brake|caliper/.test(name)) {
          mat.color.setHex(0xe11d48);
          mat.roughness = 0.35;
          mat.metalness = 0.35;
        } else if (/glass|visor|screen/.test(name)) {
          mat.color.setHex(0x0b1220);
          mat.roughness = 0.08;
          mat.metalness = 0.9;
        } else {
          mat.color.setHex(0x14203e);
          mat.roughness = 0.32;
          mat.metalness = 0.52;
        }
        mat.needsUpdate = true;
      }
    }
  });
}

function normalizeCarModel(scene, targetLength = 5.4) {
  stripStudioBackdrop(scene);
  applyCleanFallbackMaterials(scene);

  const box = computeVisibleBox(scene);
  if (box.isEmpty()) return scene;

  const size = box.getSize(new THREE.Vector3());
  const maxHoriz = Math.max(size.x, size.z) || 1;
  const scale = targetLength / maxHoriz;
  scene.scale.setScalar(scale);

  // Point nose along +X into oncoming wind
  if (size.z > size.x) {
    scene.rotation.y = Math.PI / 2;
  }

  const scaledBox = computeVisibleBox(scene);
  const scaledCenter = scaledBox.getCenter(new THREE.Vector3());
  scene.position.x -= scaledCenter.x;
  scene.position.z -= scaledCenter.z;
  scene.position.y -= scaledBox.min.y;

  return scene;
}

function buildFallbackCar() {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x162244, roughness: 0.35, metalness: 0.45 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.35, metalness: 0.3 });
  const tyreMat = new THREE.MeshStandardMaterial({ color: 0x141418, roughness: 0.9 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.48, 1.3), bodyMat);
  chassis.position.set(0, 0.56, 0);
  g.add(chassis);

  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.24, 0.52), redMat);
  nose.position.set(2.05, 0.42, 0);
  g.add(nose);

  const fw = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 1.95), redMat);
  fw.position.set(2.55, 0.24, 0);
  g.add(fw);

  const rw = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 1.2), redMat);
  rw.position.set(-2.3, 1.05, 0);
  g.add(rw);

  const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.34, 24);
  wheelGeo.rotateX(Math.PI / 2);
  [
    [1.65, 0.36, 0.88],
    [1.65, 0.36, -0.88],
    [-1.6, 0.36, 0.92],
    [-1.6, 0.36, -0.92],
  ].forEach(([x, y, z]) => {
    const w = new THREE.Mesh(wheelGeo, tyreMat);
    w.position.set(x, y, z);
    g.add(w);
  });

  return g;
}

function createFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0e1015';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(225,29,72,0.22)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 256); ctx.lineTo(512, 256); ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 4);
  return tex;
}

export default function WindTunnel({ setup, onChangeSetup, onChallengeSolved }) {
  const mountRef = useRef(null);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);

  const [drsOpen, setDrsOpen] = useState(false);
  const [carAhead, setCarAhead] = useState(false);
  const [cornerMode, setCornerMode] = useState('straight');
  const [modelStatus, setModelStatus] = useState('Loading f1-car.glb…');

  const wingAngle = setup?.wingAngle ?? 10;
  const rideHeight = setup?.rideHeight ?? 25;

  const metrics = useMemo(() => {
    const cornerYaw = cornerMode === 'straight' ? 0 : 1;
    const baseDownforce = 260 + wingAngle * 6.4 + (60 - rideHeight) * 3.8;
    const drsFactor = drsOpen ? 0.72 : 1.0;
    const dirtyFactor = carAhead ? 0.74 : 1.0;
    const cornerLoss = cornerYaw ? 0.94 : 1.0;
    const downforce = Math.round(baseDownforce * drsFactor * dirtyFactor * cornerLoss);

    const baseTopSpeed = 362 - wingAngle * 0.48 - (60 - rideHeight) * 0.14;
    const topSpeed = Math.round(baseTopSpeed + (drsOpen ? 16 : 0) - (cornerYaw ? 42 : 0));

    let stability = 'Stable';
    if (rideHeight < 18) stability = 'Porpoising';
    else if (rideHeight < 24 || (carAhead && wingAngle < 25)) stability = 'Sensitive';

    const lateralG = cornerYaw ? ((downforce / 680) * 3.6 + 1.4).toFixed(1) : '0.0';
    return { downforce, topSpeed, stability, lateralG };
  }, [wingAngle, rideHeight, drsOpen, carAhead, cornerMode]);

  const liveRef = useRef({ wingAngle, rideHeight, drsOpen, carAhead, cornerMode, metrics });
  useEffect(() => {
    liveRef.current = { wingAngle, rideHeight, drsOpen, carAhead, cornerMode, metrics };
    if (onChallengeSolved && metrics.topSpeed >= 355 && metrics.downforce >= 380) {
      onChallengeSolved('aeroBalance');
    }
  }, [wingAngle, rideHeight, drsOpen, carAhead, cornerMode, metrics, onChallengeSolved]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 480;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0c10);
    scene.fog = new THREE.FogExp2(0x0b0c10, 0.042);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(6.4, 2.9, 6.8);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 3.2;
    controls.maxDistance = 18;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.target.set(0, 0.6, 0);
    controlsRef.current = controls;

    scene.add(new THREE.HemisphereLight(0xdbeafe, 0x18181b, 0.95));

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(6, 10, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe11d48, 1.5);
    rimLight.position.set(-7, 4, -5);
    scene.add(rimLight);

    const floorTex = createFloorTexture();
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 22),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.72, metalness: 0.18 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const mainCarGroup = new THREE.Group();
    const aheadCarGroup = new THREE.Group();
    aheadCarGroup.position.set(7.6, 0, 0);
    aheadCarGroup.visible = false;
    scene.add(mainCarGroup, aheadCarGroup);

    const fallbackMain = buildFallbackCar();
    mainCarGroup.add(fallbackMain);

    let disposed = false;
    new GLTFLoader().load(
      MODEL_URL,
      (gltf) => {
        if (disposed) return;
        const normalized = normalizeCarModel(gltf.scene, 5.4);
        mainCarGroup.remove(fallbackMain);
        mainCarGroup.add(normalized);
        aheadCarGroup.add(normalized.clone(true));
        setModelStatus('Real 3D F1 car loaded (cenkerturhan)');
      },
      undefined,
      () => {
        if (disposed) return;
        aheadCarGroup.add(buildFallbackCar());
        setModelStatus('Fallback 3D car (check public/models/f1-car.glb)');
      }
    );

    const LINE_COUNT = 22;
    const SEGMENTS = 42;
    const lines = [];
    for (let i = 0; i < LINE_COUNT; i += 1) {
      const zSpread = ((i % 11) - 5) * 0.34;
      const yBase = i < 11 ? 0.32 + Math.abs(zSpread) * 0.16 : 0.88 + (i % 5) * 0.18;
      const positions = new Float32Array(SEGMENTS * 3);
      const colors = new Float32Array(SEGMENTS * 3);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      const line = new THREE.Line(
        geo,
        new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.72 })
      );
      scene.add(line);
      lines.push({ geo, positions, colors, zSpread, yBase, phase: i * 0.55 });
    }

    const SPARK_COUNT = 90;
    const sparkPos = new Float32Array(SPARK_COUNT * 3);
    const sparkVel = new Float32Array(SPARK_COUNT * 3);
    for (let i = 0; i < SPARK_COUNT; i += 1) {
      sparkPos[i * 3] = -0.5 - Math.random() * 4.5;
      sparkPos[i * 3 + 1] = 0.04 + Math.random() * 0.2;
      sparkPos[i * 3 + 2] = (Math.random() - 0.5) * 1.4;
      sparkVel[i * 3] = -4 - Math.random() * 6;
      sparkVel[i * 3 + 1] = 0.6 + Math.random() * 1.8;
      sparkVel[i * 3 + 2] = (Math.random() - 0.5) * 0.8;
    }
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
    const sparks = new THREE.Points(
      sparkGeo,
      new THREE.PointsMaterial({
        color: 0xffa500,
        size: 0.09,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    sparks.visible = false;
    scene.add(sparks);

    const colFast = new THREE.Color(0x38bdf8);
    const colMid = new THREE.Color(0xf59e0b);
    const colSlow = new THREE.Color(0xe11d48);
    const tmpCol = new THREE.Color();

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;
      const st = liveRef.current;

      floorTex.offset.x += (st.metrics.topSpeed / 360) * dt * 2.1;
      aheadCarGroup.visible = st.carAhead;

      const targetYaw = st.cornerMode === 'left' ? 0.26 : st.cornerMode === 'right' ? -0.26 : 0;
      mainCarGroup.rotation.y += (targetYaw - mainCarGroup.rotation.y) * Math.min(1, dt * 5);
      aheadCarGroup.rotation.y = mainCarGroup.rotation.y * 0.85;

      const squat = Math.min(0.09, Math.max(0, (st.metrics.downforce - 240) / 5000));
      const bounce = st.rideHeight < 18 ? Math.sin(t * 28) * 0.025 : 0;
      mainCarGroup.position.y = Math.max(-0.04, -squat + bounce);

      const wingFactor = st.wingAngle / 100;
      const yawSign = st.cornerMode === 'left' ? 1 : st.cornerMode === 'right' ? -1 : 0;
      const dirtyAmp = st.carAhead ? 0.22 : 0.015;

      for (const l of lines) {
        const pos = l.positions;
        const col = l.colors;
        for (let s = 0; s < SEGMENTS; s += 1) {
          const u = s / (SEGMENTS - 1);
          const x = 6.2 - u * 13.4;
          const overCar = Math.exp(-((x - 0.1) ** 2) / 5.2);
          const behindWing = x < -2.2 ? Math.min(1, (-2.2 - x) / 3.8) : 0;

          let y = l.yBase + overCar * (0.48 + wingFactor * 0.32);
          y += st.drsOpen && x < -1.8 ? -behindWing * 0.28 : behindWing * wingFactor * 0.44;
          y = Math.max(0.08, y + Math.sin(t * 9.5 + u * 12 + l.phase) * dirtyAmp * (0.35 + behindWing * 0.9));

          const z =
            l.zSpread +
            yawSign * (x < 2 ? (2 - x) * 0.16 : 0) +
            Math.cos(t * 7 + u * 10 + l.phase) * dirtyAmp * 0.55;

          pos[s * 3] = x;
          pos[s * 3 + 1] = y;
          pos[s * 3 + 2] = z;

          if (st.carAhead && behindWing > 0.15) {
            tmpCol.copy(colMid).lerp(colSlow, Math.min(1, behindWing + wingFactor * 0.3));
          } else {
            const slowness = Math.min(1, behindWing * (st.drsOpen ? 0.35 : 0.85) * (0.5 + wingFactor));
            tmpCol.copy(colFast).lerp(slowness > 0.5 ? colSlow : colMid, slowness);
          }
          col[s * 3] = tmpCol.r;
          col[s * 3 + 1] = tmpCol.g;
          col[s * 3 + 2] = tmpCol.b;
        }
        l.geo.attributes.position.needsUpdate = true;
        l.geo.attributes.color.needsUpdate = true;
      }

      const showSparks = st.rideHeight < 18;
      sparks.visible = showSparks;
      if (showSparks) {
        const p = sparkGeo.attributes.position.array;
        for (let i = 0; i < SPARK_COUNT; i += 1) {
          p[i * 3] += sparkVel[i * 3] * dt;
          p[i * 3 + 1] += sparkVel[i * 3 + 1] * dt;
          p[i * 3 + 2] += sparkVel[i * 3 + 2] * dt;
          sparkVel[i * 3 + 1] -= 4.2 * dt;
          if (p[i * 3] < -5.8 || p[i * 3 + 1] < 0) {
            p[i * 3] = 0.6 - Math.random() * 1.4;
            p[i * 3 + 1] = 0.04;
            p[i * 3 + 2] = (Math.random() - 0.5) * 1.25;
            sparkVel[i * 3] = -5 - Math.random() * 7;
            sparkVel[i * 3 + 1] = 0.6 + Math.random() * 1.9;
            sparkVel[i * 3 + 2] = (Math.random() - 0.5) * 0.9;
          }
        }
        sparkGeo.attributes.position.needsUpdate = true;
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      envTex.dispose();
      pmrem.dispose();
      floorTex.dispose();
      renderer.dispose();
    };
  }, []);

  const zoomCamera = (factor) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const dir = cam.position.clone().sub(ctrl.target).multiplyScalar(factor);
    const len = Math.max(ctrl.minDistance, Math.min(ctrl.maxDistance, dir.length()));
    cam.position.copy(ctrl.target).add(dir.setLength(len));
    ctrl.update();
  };

  const resetCamera = () => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    cam.position.set(6.4, 2.9, 6.8);
    ctrl.target.set(0, 0.6, 0);
    ctrl.update();
  };

  return (
    <section id="wind-tunnel" className="section-wrap">
      <h2 className="section-title">3D Wind Tunnel</h2>
      <p className="section-sub">
        Tune wing angle, ride height, DRS, dirty air from a real car ahead, and corner yaw on the live F1 model.
      </p>

      <div className="tunnel-card">
        <div className="tunnel-3d-shell">
          <div ref={mountRef} className="tunnel-3d-canvas" />
          <div className="tunnel-3d-bar">
            <span className="tunnel-3d-hint">Drag to rotate — {modelStatus}</span>
            <div className="seg-group">
              <button type="button" className="seg-btn" onClick={() => zoomCamera(0.82)}>Zoom in</button>
              <button type="button" className="seg-btn" onClick={() => zoomCamera(1.22)}>Zoom out</button>
              <button type="button" className="seg-btn" onClick={resetCamera}>Reset</button>
            </div>
          </div>
        </div>

        <div className="telemetry-grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
          <div className="telemetry-cell">
            <div className="telemetry-label">Downforce</div>
            <div className="telemetry-value tabular">{metrics.downforce} kg</div>
          </div>
          <div className="telemetry-cell">
            <div className="telemetry-label">Top speed</div>
            <div className="telemetry-value tabular is-green">{metrics.topSpeed} km/h</div>
          </div>
          <div className="telemetry-cell">
            <div className="telemetry-label">Corner load</div>
            <div className="telemetry-value tabular is-blue">{metrics.lateralG} G</div>
          </div>
          <div className="telemetry-cell">
            <div className="telemetry-label">Floor stability</div>
            <div className={`telemetry-value ${metrics.stability === 'Porpoising' ? 'is-red' : 'is-blue'}`}>
              {metrics.stability}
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
            min="0"
            max="100"
            value={wingAngle}
            onChange={(e) => onChangeSetup?.({ wingAngle: Number(e.target.value) })}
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
            min="5"
            max="60"
            value={rideHeight}
            onChange={(e) => onChangeSetup?.({ rideHeight: Number(e.target.value) })}
            className="atelier-slider"
          />
        </label>

        <button
          type="button"
          className={`btn-glow btn-drs${drsOpen ? ' is-open' : ''}`}
          onClick={() => setDrsOpen((v) => !v)}
        >
          <span className="btn-face-clip">
            <FlipText>{drsOpen ? 'Close DRS flap' : 'Open DRS flap'}</FlipText>
          </span>
        </button>

        <button
          type="button"
          className={`btn-glow btn-drs${carAhead ? ' is-dirty' : ''}`}
          onClick={() => setCarAhead((v) => !v)}
        >
          <span className="btn-face-clip">
            <FlipText>{carAhead ? 'Remove car ahead' : 'Add car ahead'}</FlipText>
          </span>
        </button>
      </div>

      <div style={{ marginTop: '1rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.85rem' }}>
        <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>Corner airflow:</span>
        <div className="seg-group" role="tablist" aria-label="Corner airflow direction">
          {[
            { id: 'straight', label: 'Straight' },
            { id: 'left', label: 'Left corner' },
            { id: 'right', label: 'Right corner' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={cornerMode === m.id}
              onClick={() => setCornerMode(m.id)}
              className={`seg-btn${cornerMode === m.id ? ' is-active' : ''}`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}