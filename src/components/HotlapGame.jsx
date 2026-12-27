import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import FlipText from './FlipText.jsx';

const BASE = import.meta.env.BASE_URL;
const MODEL_URL = `${BASE}models/f1-car.glb`;

const TRACKS = {
  spa: {
    id: 'spa',
    short: 'Spa',
    name: 'Spa-Francorchamps',
    subtitle: 'Eau Rouge, Kemmel Straight, Pouhon, and Bus Stop.',
    halfW: 8.5,
    barrierOffset: 2.1,
    kerbColors: ['#c8102e', '#f2c200'],
    skyStops: ['#09111f', '#1a2f4d', '#3d516b', '#8b6e5f', '#c28b63'],
    fogColor: 0x1b2b40,
    fogDensity: 0.0042,
    groundColor: '#142618',
    groundAccentA: 'rgba(32, 62, 36, 0.38)',
    groundAccentB: 'rgba(10, 20, 12, 0.5)',
    envType: 'forest',
    points: [
      [-110, 0.0, 95],   // Start / Finish straight
      [-155, 0.0, 95],   // Braking for La Source
      [-176, 0.2, 82],   // Turn 1: La Source
      [-152, -0.6, 56],  // Run down to Eau Rouge
      [-112, -1.8, 36],  // Eau Rouge compression
      [-88, 2.2, 20],    // Raidillon climb
      [-62, 7.4, 2],     // Crest of Raidillon
      [-20, 8.2, -32],   // Kemmel Straight
      [35, 8.0, -76],    // End of Kemmel Straight
      [78, 7.6, -96],    // Les Combes entry
      [104, 7.2, -88],   // Les Combes right
      [122, 6.4, -104],  // Malmedy left
      [148, 5.2, -96],   // Run to Bruxelles
      [162, 3.0, -68],   // Bruxelles / Rivage
      [136, 1.8, -42],   // Exit toward No-Name
      [118, 1.2, -12],   // Turn 10 left
      [148, 0.8, 24],    // Pouhon entry
      [144, 0.4, 58],    // Pouhon double-left apex
      [106, 0.6, 74],    // Fagnes approach
      [82, 0.8, 56],     // Campus / Fagnes
      [54, 0.5, 76],     // Stavelot entry
      [22, 0.2, 104],    // Stavelot exit
      [-26, 0.1, 120],   // Blanchimont
      [-68, 0.0, 114],   // Bus Stop braking
      [-82, 0.0, 98],    // Bus Stop chicane
      [-92, 0.0, 95],    // Exit onto Start / Finish
    ],
  },
  china: {
    id: 'china',
    short: 'China',
    name: 'Shanghai International Circuit',
    subtitle: 'Snail-shell Turns 1-3, long back straight, and Turn 14 hairpin.',
    halfW: 9.0,
    barrierOffset: 2.3,
    kerbColors: ['#d90429', '#f4f4f5'],
    skyStops: ['#08101c', '#12283d', '#24465e', '#486d80', '#7ea1ad'],
    fogColor: 0x16293a,
    fogDensity: 0.0038,
    groundColor: '#1a2321',
    groundAccentA: 'rgba(42, 64, 56, 0.35)',
    groundAccentB: 'rgba(14, 22, 20, 0.48)',
    envType: 'modern',
    points: [
      [-60, 0.0, 86],    // Start / Finish straight
      [-135, 0.0, 86],   // Braking into Turn 1
      [-172, 0.3, 66],   // Turn 1 tightening right
      [-168, 0.6, 36],   // Turn 2 snail curve
      [-140, 0.4, 28],   // Turn 2 inner apex
      [-118, 0.2, 46],   // Turn 3 exit
      [-124, 0.0, 62],   // Turn 4 left
      [-92, 0.0, 56],    // Run to Turn 6
      [-58, 0.2, 32],    // Turn 6 hairpin approach
      [-40, 0.4, 4],     // Turn 6 right hairpin
      [-68, 0.2, -26],   // Turn 7 fast left
      [-32, 0.0, -56],   // Turn 8 sweeping right
      [24, 0.0, -68],    // Turn 9-10 left
      [62, 0.2, -92],    // Approach to Turn 11-12
      [112, 0.4, -104],  // Turn 12-13 banked right
      [148, 0.3, -82],   // Exit onto long back straight
      [130, 0.1, -34],   // Back straight
      [104, 0.0, 20],    // Back straight
      [78, 0.0, 74],     // Turn 14 braking zone
      [62, 0.0, 102],    // Turn 14 hairpin
      [28, 0.0, 92],     // Turn 15 exit
      [-10, 0.0, 86],    // Turn 16 onto Start / Finish
    ],
  },
  monaco: {
    id: 'monaco',
    short: 'Monaco',
    name: 'Circuit de Monaco',
    subtitle: 'Sainte Devote, Casino, Fairmont Hairpin, Tunnel, and Rascasse.',
    halfW: 6.4,
    barrierOffset: 1.15,
    kerbColors: ['#dc2626', '#ffffff'],
    skyStops: ['#0d1b36', '#1e4278', '#4276a8', '#8ab4d4', '#d8cbb8'],
    fogColor: 0x2b4b6e,
    fogDensity: 0.0036,
    groundColor: '#252932',
    groundAccentA: 'rgba(65, 72, 86, 0.34)',
    groundAccentB: 'rgba(22, 26, 34, 0.46)',
    envType: 'street',
    points: [
      [-86, 0.0, 78],    // Start / Finish straight
      [-126, 0.2, 62],   // Sainte Devote entry
      [-136, 1.4, 34],   // Turn 1: Sainte Devote climb
      [-118, 4.4, 0],    // Beau Rivage hill
      [-92, 6.2, -32],   // Massenet left
      [-62, 6.0, -56],   // Casino Square right
      [-28, 4.2, -46],   // Mirabeau Haute
      [-18, 2.8, -68],   // Mirabeau descent
      [-2, 1.6, -78],    // Fairmont Hairpin entry
      [24, 1.2, -62],    // Fairmont Hairpin exit
      [14, 0.8, -34],    // Portier
      [42, 0.4, -18],    // Tunnel entry
      [96, 0.2, -4],     // Tunnel fast right
      [126, 0.0, 26],    // Nouvelle Chicane braking
      [108, 0.0, 48],    // Tabac left
      [74, 0.0, 62],     // Swimming Pool entry
      [52, 0.0, 50],     // Swimming Pool chicane
      [24, 0.0, 68],     // Exit toward Rascasse
      [-6, 0.0, 86],     // La Rascasse hairpin
      [-34, 0.0, 92],    // Anthony Noghes
      [-58, 0.0, 86],    // Final corner onto straight
    ],
  },
};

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
    const isExplicitStudio = /backdrop|studio|cyc|cyclorama|infinity|bg_plane|shadow_catcher/.test(m.name);
    const isGiantPlane = meshes.length > 4 && m.span >= maxSpan * 0.9 && m.span > p95 * 2.2;
    if (isExplicitStudio || isGiantPlane) toRemove.push(m.obj);
  }
  for (const obj of toRemove) obj.parent?.remove(obj);
}

function applyCleanFallbackMaterials(root) {
  root.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    obj.castShadow = true;
    obj.receiveShadow = true;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    const name = (obj.name || '').toLowerCase();
    for (const mat of mats) {
      mat.side = THREE.DoubleSide;
      mat.envMapIntensity = 1.15;
      if (!mat.map) {
        if (/tyre|tire|wheel|rubber|rim/.test(name)) {
          mat.color.setHex(0x14151a); mat.roughness = 0.85; mat.metalness = 0.15;
        } else if (/wing|accent|red|brake|caliper/.test(name)) {
          mat.color.setHex(0xd90429); mat.roughness = 0.32; mat.metalness = 0.38;
        } else {
          mat.color.setHex(0x101c3a); mat.roughness = 0.28; mat.metalness = 0.58;
        }
        mat.needsUpdate = true;
      }
    }
  });
}

function normalizeDriveCar(scene, targetLength = 5.0) {
  stripStudioBackdrop(scene);
  applyCleanFallbackMaterials(scene);
  const box = computeVisibleBox(scene);
  if (box.isEmpty()) return scene;

  const size = box.getSize(new THREE.Vector3());
  const scale = targetLength / (Math.max(size.x, size.z) || 1);
  scene.scale.setScalar(scale);
  if (size.x > size.z) scene.rotation.y = Math.PI / 2;

  const sb = computeVisibleBox(scene);
  const sc = sb.getCenter(new THREE.Vector3());
  scene.position.x -= sc.x;
  scene.position.z -= sc.z;
  scene.position.y -= sb.min.y;
  return scene;
}

function buildFallbackDriveCar() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.52, 4.2),
    new THREE.MeshStandardMaterial({ color: 0x101c3a, roughness: 0.32, metalness: 0.5 })
  );
  body.position.y = 0.52;
  g.add(body);
  const wing = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.12, 0.5),
    new THREE.MeshStandardMaterial({ color: 0xd90429, roughness: 0.35 })
  );
  wing.position.set(0, 0.28, 2.2);
  g.add(wing);
  return g;
}

function buildRibbon(curve, samples, halfW, yOffset = 0, uScale = 1, sideOffset = 0) {
  const positions = [];
  const uvs = [];
  const indices = [];
  const up = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i <= samples; i += 1) {
    const t = i / samples;
    const p = curve.getPointAt(t % 1);
    const tan = curve.getTangentAt(t % 1).normalize();
    const right = new THREE.Vector3().crossVectors(tan, up).normalize();
    const c = p.clone().addScaledVector(right, sideOffset);
    const leftPt = c.clone().addScaledVector(right, -halfW);
    const rightPt = c.clone().addScaledVector(right, halfW);

    positions.push(leftPt.x, leftPt.y + yOffset, leftPt.z);
    positions.push(rightPt.x, rightPt.y + yOffset, rightPt.z);
    uvs.push(0, t * uScale);
    uvs.push(1, t * uScale);

    if (i < samples) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function markSRGB(tex) {
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createKerbTexture(colorA, colorB) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = colorA;
  ctx.fillRect(0, 0, 64, 64);
  ctx.fillStyle = colorB;
  ctx.fillRect(0, 64, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return markSRGB(tex);
}

function createAsphaltTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#181a1f';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.09)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 3);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fillRect(88, 0, 80, 256);
  ctx.fillStyle = '#e5e7eb';
  ctx.fillRect(6, 0, 5, 256);
  ctx.fillRect(245, 0, 5, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return markSRGB(tex);
}

function createGroundTexture(baseColor, accentA, accentB) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? accentA : accentB;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 4, 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(38, 32);
  return markSRGB(tex);
}

function createSkyTexture(stops) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 256;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, stops[0]);
  grad.addColorStop(0.42, stops[1]);
  grad.addColorStop(0.72, stops[2]);
  grad.addColorStop(0.9, stops[3]);
  grad.addColorStop(1.0, stops[4]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 256);
  return markSRGB(new THREE.CanvasTexture(c));
}

function createBrakeBoardTexture(label) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 96;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0f1014';
  ctx.fillRect(0, 0, 128, 96);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 120, 88);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 48px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 64, 50);
  return markSRGB(new THREE.CanvasTexture(c));
}

function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildTrackEnvironment(scene, curve, samplePts, track) {
  const rand = mulberry32(track.id === 'spa' ? 442026 : track.id === 'china' ? 882026 : 162026);
  const up = new THREE.Vector3(0, 1, 0);
  const dummy = new THREE.Object3D();
  const halfW = track.halfW;
  const barrierDist = halfW + track.barrierOffset;

  // Guardrails & posts matching collision clamp
  const railColor = track.envType === 'street' ? 0xd4d4d8 : 0x9ca3af;
  const railMat = new THREE.MeshStandardMaterial({ color: railColor, roughness: 0.42, metalness: 0.6, side: THREE.DoubleSide });
  scene.add(new THREE.Mesh(buildRibbon(curve, 260, 0.16, 0.92, 1, -barrierDist - 0.35), railMat));
  scene.add(new THREE.Mesh(buildRibbon(curve, 260, 0.16, 0.92, 1, barrierDist + 0.35), railMat));

  const postCount = 140;
  const posts = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.18, 1.45, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.55, metalness: 0.55 }),
    postCount * 2
  );
  let pi = 0;
  for (let i = 0; i < postCount; i += 1) {
    const t = i / postCount;
    const p = curve.getPointAt(t);
    const tan = curve.getTangentAt(t).normalize();
    const right = new THREE.Vector3().crossVectors(tan, up).normalize();
    const yaw = Math.atan2(tan.x, tan.z);

    [-1, 1].forEach((side) => {
      const pos = p.clone().addScaledVector(right, side * (barrierDist + 0.45));
      dummy.position.set(pos.x, pos.y + 0.7, pos.z);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      posts.setMatrixAt(pi++, dummy.matrix);
    });
  }
  scene.add(posts);

  // Scenery per circuit
  if (track.envType === 'forest') {
    const treeCoords = [];
    let attempts = 0;
    while (treeCoords.length < 340 && attempts < 3000) {
      attempts += 1;
      const x = -230 + rand() * 460;
      const z = -170 + rand() * 350;
      let minDist = Infinity;
      let nearY = -2.2;
      for (let i = 0; i < samplePts.length; i += 2) {
        const dx = samplePts[i].x - x;
        const dz = samplePts[i].z - z;
        const dSq = dx * dx + dz * dz;
        if (dSq < minDist) { minDist = dSq; nearY = samplePts[i].y; }
      }
      const dist = Math.sqrt(minDist);
      if (dist < halfW + 9.5 || dist > 145) continue;
      const y = dist < 24 ? nearY - 0.6 : -2.2 + Math.max(0, (nearY + 2.2) * Math.max(0, 1 - (dist - 24) / 48));
      treeCoords.push({ x, y, z, s: 0.85 + rand() * 0.95, rot: rand() * Math.PI * 2 });
    }
    const trunkMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.32, 0.52, 4.2, 6), new THREE.MeshStandardMaterial({ color: 0x332419, roughness: 0.95 }), treeCoords.length);
    const foliageLow = new THREE.InstancedMesh(new THREE.ConeGeometry(3.1, 7.2, 7), new THREE.MeshStandardMaterial({ color: 0x16331e, roughness: 0.92 }), treeCoords.length);
    const foliageTop = new THREE.InstancedMesh(new THREE.ConeGeometry(2.2, 5.8, 7), new THREE.MeshStandardMaterial({ color: 0x1e4429, roughness: 0.9 }), treeCoords.length);
    treeCoords.forEach((tr, i) => {
      dummy.position.set(tr.x, tr.y + 2.1 * tr.s, tr.z);
      dummy.rotation.set(0, tr.rot, 0);
      dummy.scale.setScalar(tr.s);
      dummy.updateMatrix();
      trunkMesh.setMatrixAt(i, dummy.matrix);
      dummy.position.set(tr.x, tr.y + 6.2 * tr.s, tr.z);
      dummy.updateMatrix();
      foliageLow.setMatrixAt(i, dummy.matrix);
      dummy.position.set(tr.x, tr.y + 9.4 * tr.s, tr.z);
      dummy.updateMatrix();
      foliageTop.setMatrixAt(i, dummy.matrix);
    });
    scene.add(trunkMesh, foliageLow, foliageTop);
  } else if (track.envType === 'street') {
    // Harbor water plane on the south side of Monaco
    const sea = new THREE.Mesh(
      new THREE.PlaneGeometry(340, 140),
      new THREE.MeshStandardMaterial({ color: 0x0c3c5c, roughness: 0.22, metalness: 0.48 })
    );
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(55, -1.6, 118);
    scene.add(sea);

    // Street-circuit apartment blocks flanking the track
    const bCoords = [];
    let attempts = 0;
    while (bCoords.length < 75 && attempts < 1400) {
      attempts += 1;
      const x = -195 + rand() * 390;
      const z = -125 + rand() * 210;
      let minDist = Infinity;
      let nearY = -0.5;
      for (let i = 0; i < samplePts.length; i += 2) {
        const dx = samplePts[i].x - x;
        const dz = samplePts[i].z - z;
        const dSq = dx * dx + dz * dz;
        if (dSq < minDist) { minDist = dSq; nearY = samplePts[i].y; }
      }
      const dist = Math.sqrt(minDist);
      if (dist < halfW + 14 || dist > 62) continue;
      if (z > 65 && x > 10) continue; // Keep harbor water clear
      bCoords.push({
        x,
        y: Math.max(-1.0, nearY - 0.5),
        z,
        w: 11 + rand() * 14,
        h: 14 + rand() * 22,
        d: 11 + rand() * 14,
        color: [0xd6ccc2, 0xcbd5e1, 0xe7d8c9, 0x94a3b8][Math.floor(rand() * 4)],
      });
    }
    const bMesh = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshStandardMaterial({ roughness: 0.72, metalness: 0.1 }),
      bCoords.length
    );
    const tmpCol = new THREE.Color();
    bCoords.forEach((b, i) => {
      dummy.position.set(b.x, b.y + b.h / 2, b.z);
      dummy.rotation.set(0, rand() * 0.4, 0);
      dummy.scale.set(b.w, b.h, b.d);
      dummy.updateMatrix();
      bMesh.setMatrixAt(i, dummy.matrix);
      bMesh.setColorAt(i, tmpCol.setHex(b.color));
    });
    scene.add(bMesh);
  } else {
    // Shanghai modern ring arches / light towers & sparse plaza trees
    const archMat = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.35, metalness: 0.55 });
    const startPt = curve.getPointAt(0);
    const startTan = curve.getTangentAt(0).normalize();
    const bridge = new THREE.Group();
    bridge.position.set(startPt.x - 16, startPt.y, startPt.z);
    bridge.rotation.y = Math.atan2(startTan.x, startTan.z);
    const span = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 + 12, 3.6, 5.5), archMat);
    span.position.y = 11.2;
    const legL = new THREE.Mesh(new THREE.BoxGeometry(2.8, 12, 4.5), archMat);
    legL.position.set(-(halfW + 5), 6, 0);
    const legR = new THREE.Mesh(new THREE.BoxGeometry(2.8, 12, 4.5), archMat);
    legR.position.set(halfW + 5, 6, 0);
    bridge.add(span, legL, legR);
    scene.add(bridge);
  }

  // Main covered grandstand + packed multi-color crowd
  const startPt = curve.getPointAt(0);
  const startTan = curve.getTangentAt(0).normalize();
  const startRight = new THREE.Vector3().crossVectors(startTan, up).normalize();
  const startYaw = Math.atan2(startTan.x, startTan.z);

  const stand = new THREE.Group();
  const standPos = startPt.clone().addScaledVector(startRight, halfW + 10.6);
  stand.position.set(standPos.x, startPt.y, standPos.z);
  stand.rotation.y = startYaw;

  const concMat = new THREE.MeshStandardMaterial({ color: 0x20232b, roughness: 0.88 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.42, metalness: 0.32 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xc8102e, roughness: 0.38 });

  for (let tier = 0; tier < 5; tier += 1) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.15, 50), concMat);
    step.position.set(-1.5 + tier * 1.9, 0.6 + tier * 1.15, 0);
    stand.add(step);
  }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(15, 0.65, 52), roofMat);
  roof.position.set(2.4, 10.6, 0);
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.05, 52), trimMat);
  fascia.position.set(-5.0, 10.4, 0);
  stand.add(roof, fascia);

  const crowdColors = [0xd90429, 0xff6b00, 0x1d4ed8, 0x00d2be, 0xfacc15, 0xf4f4f5, 0x374151];
  const crowdSlots = [];
  for (let tier = 0; tier < 5; tier += 1) {
    for (let z = -23; z <= 23; z += 1.55) {
      if (rand() > 0.14) {
        crowdSlots.push({
          x: -1.5 + tier * 1.9 + (rand() - 0.5) * 0.25,
          y: 1.55 + tier * 1.15,
          z: z + (rand() - 0.5) * 0.2,
          color: crowdColors[Math.floor(rand() * crowdColors.length)],
        });
      }
    }
  }
  const specBodies = new THREE.InstancedMesh(new THREE.BoxGeometry(0.55, 0.78, 0.55), new THREE.MeshStandardMaterial({ roughness: 0.8 }), crowdSlots.length);
  const specHeads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.22, 6, 6), new THREE.MeshStandardMaterial({ color: 0xe2b49a, roughness: 0.7 }), crowdSlots.length);
  const tmpColor = new THREE.Color();
  crowdSlots.forEach((s, i) => {
    dummy.position.set(s.x, s.y, s.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    specBodies.setMatrixAt(i, dummy.matrix);
    specBodies.setColorAt(i, tmpColor.setHex(s.color));
    dummy.position.set(s.x, s.y + 0.58, s.z);
    dummy.updateMatrix();
    specHeads.setMatrixAt(i, dummy.matrix);
  });
  stand.add(specBodies, specHeads);
  const standLight = new THREE.PointLight(0xfff1d6, 18, 42, 1.4);
  standLight.position.set(-1.5, 9.2, 0);
  stand.add(standLight);
  scene.add(stand);

  // Pit lane apron, garages & visual pit stop crew
  const pitGroup = new THREE.Group();
  const pitPos = startPt.clone().addScaledVector(startRight, -(halfW + 7.0));
  pitGroup.position.set(pitPos.x, startPt.y, pitPos.z);
  pitGroup.rotation.y = startYaw;

  const apron = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.08, 48), new THREE.MeshStandardMaterial({ color: 0x262933, roughness: 0.9 }));
  apron.position.set(0, 0.04, 0);
  const garageWall = new THREE.Mesh(new THREE.BoxGeometry(6.2, 6.0, 44), new THREE.MeshStandardMaterial({ color: 0x151821, roughness: 0.72, metalness: 0.25 }));
  garageWall.position.set(-6.5, 3.0, 0);
  const garageRoof = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.6, 46), new THREE.MeshStandardMaterial({ color: 0x0f1117, roughness: 0.55, metalness: 0.35 }));
  garageRoof.position.set(-5.4, 6.2, 0);
  pitGroup.add(apron, garageWall, garageRoof);

  [0xd90429, 0x00d2be, 0x1d4ed8, 0xff6b00].forEach((hex, idx) => {
    const zOff = -14 + idx * 9.3;
    const bay = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 3.6), new THREE.MeshBasicMaterial({ color: hex, side: THREE.DoubleSide }));
    bay.rotation.y = Math.PI / 2;
    bay.position.set(-3.35, 2.2, zOff);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 7.6), new THREE.MeshBasicMaterial({ color: hex }));
    stripe.position.set(-1.1, 6.15, zOff);
    pitGroup.add(bay, stripe);
  });

  const crewMat = new THREE.MeshStandardMaterial({ color: 0xd90429, roughness: 0.55 });
  const helmetMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f5, roughness: 0.25, metalness: 0.2 });
  [[1.8, -1.8], [1.8, -0.6], [1.8, 0.6], [1.8, 1.8], [-1.4, -1.8], [-1.4, -0.6], [-1.4, 0.6], [-1.4, 1.8], [0.2, 3.1], [0.2, -3.1], [2.5, 2.3], [-2.0, -2.4]].forEach(([cx, cz]) => {
    const mech = new THREE.Group();
    mech.position.set(cx, 0.08, cz);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.25, 0.42), crewMat);
    torso.position.y = 0.72;
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), helmetMat);
    helm.position.y = 1.56;
    mech.add(torso, helm);
    pitGroup.add(mech);
  });
  const pitLight = new THREE.PointLight(0xffead0, 15, 36, 1.4);
  pitLight.position.set(1.2, 5.4, 0);
  pitGroup.add(pitLight);
  scene.add(pitGroup);

  // Braking marker boards (150, 100, 50)
  ['150', '100', '50'].forEach((label, idx) => {
    const t = 0.025 + idx * 0.014;
    const p = curve.getPointAt(t);
    const tan = curve.getTangentAt(t).normalize();
    const right = new THREE.Vector3().crossVectors(tan, up).normalize();
    const bPos = p.clone().addScaledVector(right, -(halfW + 3.0));
    const board = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 1.6),
      new THREE.MeshBasicMaterial({ map: createBrakeBoardTexture(label), side: THREE.DoubleSide })
    );
    board.position.set(bPos.x, bPos.y + 1.9, bPos.z);
    board.rotation.y = Math.atan2(-tan.x, -tan.z);
    scene.add(board);
  });

  // Trackside floodlight towers
  const lightPoleMat = new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.48, metalness: 0.65 });
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff5dc });
  for (let i = 0; i < 12; i += 1) {
    const t = i / 12;
    const p = curve.getPointAt(t);
    const tan = curve.getTangentAt(t).normalize();
    const right = new THREE.Vector3().crossVectors(tan, up).normalize();
    const side = i % 2 === 0 ? 1 : -1;
    const pos = p.clone().addScaledVector(right, side * (halfW + 6.4));
    const tower = new THREE.Group();
    tower.position.set(pos.x, pos.y, pos.z);
    tower.rotation.y = Math.atan2(-side * right.x, -side * right.z);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.36, 14, 6), lightPoleMat);
    pole.position.y = 7;
    const head = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.85, 0.5), bulbMat);
    head.position.set(0, 14, 0.4);
    tower.add(pole, head);
    if (i % 3 === 0) {
      const lamp = new THREE.PointLight(0xffe9c6, 12, 36, 1.5);
      lamp.position.set(0, 13.5, 1.5);
      tower.add(lamp);
    }
    scene.add(tower);
  }
}

export default function HotlapGame({ setup }) {
  const mountRef = useRef(null);
  const keysRef = useRef({ up: false, down: false, left: false, right: false, brake: false });
  const resetReqRef = useRef(false);
  const activeRef = useRef(false);
  const startLightsRef = useRef([]);

  const [trackId, setTrackId] = useState('spa');
  const [driving, setDriving] = useState(false);
  const [speedKmh, setSpeedKmh] = useState(0);
  const [gear, setGear] = useState(1);
  const [lapTime, setLapTime] = useState(0);
  const [bestLaps, setBestLaps] = useState({ spa: null, china: null, monaco: null });
  const [mapPos, setMapPos] = useState({ x: 30, y: 112 });

  const track = TRACKS[trackId] || TRACKS.spa;
  const wingAngle = setup?.wingAngle ?? 10;
  const compound = setup?.compound ?? 'hard';

  const minimap = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      track.points.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
      true,
      'catmullrom',
      0.5
    );
    const pts = curve.getPoints(160);
    const toMap = (x, z) => ({
      x: ((x + 195) / 380) * 160,
      y: ((z + 125) / 265) * 120,
    });
    const d =
      pts
        .map((p, i) => {
          const m = toMap(p.x, p.z);
          return `${i === 0 ? 'M' : 'L'} ${m.x.toFixed(1)} ${m.y.toFixed(1)}`;
        })
        .join(' ') + ' Z';
    return { d, toMap };
  }, [track]);

  useEffect(() => {
    activeRef.current = driving;
    const color = driving ? 0x10b981 : 0xef4444;
    startLightsRef.current.forEach((mat) => {
      mat.color.setHex(color);
    });
  }, [driving]);

  useEffect(() => {
    setDriving(false);
    setSpeedKmh(0);
    setGear(1);
    setLapTime(0);
    keysRef.current = { up: false, down: false, left: false, right: false, brake: false };
  }, [trackId]);

  useEffect(() => {
    const onDown = (e) => {
      const k = e.key.toLowerCase();
      if (!activeRef.current) return;
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
      if (k === 'w' || k === 'arrowup') keysRef.current.up = true;
      if (k === 's' || k === 'arrowdown') keysRef.current.down = true;
      if (k === 'a' || k === 'arrowleft') keysRef.current.left = true;
      if (k === 'd' || k === 'arrowright') keysRef.current.right = true;
      if (k === ' ') keysRef.current.brake = true;
      if (k === 'r') resetReqRef.current = true;
    };
    const onUp = (e) => {
      const k = e.key.toLowerCase();
      if (k === 'w' || k === 'arrowup') keysRef.current.up = false;
      if (k === 's' || k === 'arrowdown') keysRef.current.down = false;
      if (k === 'a' || k === 'arrowleft') keysRef.current.left = false;
      if (k === 'd' || k === 'arrowright') keysRef.current.right = false;
      if (k === ' ') keysRef.current.brake = false;
    };
    window.addEventListener('keydown', onDown, { passive: false });
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 440;
    const halfW = track.halfW;
    const barrierDist = halfW + track.barrierOffset;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(track.fogColor);
    scene.fog = new THREE.FogExp2(track.fogColor, track.fogDensity);

    const camera = new THREE.PerspectiveCamera(54, width / height, 0.2, 460);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const skyTex = createSkyTexture(track.skyStops);
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(360, 24, 16),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
    );
    scene.add(skyDome);

    scene.add(new THREE.HemisphereLight(0x9cb9e0, 0x111a11, 0.72));
    const sun = new THREE.DirectionalLight(0xffdfb0, 2.1);
    sun.position.set(85, 68, 52);
    scene.add(sun);

    const grassTex = createGroundTexture(track.groundColor, track.groundAccentA, track.groundAccentB);
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(580, 480),
      new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.96 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -2.3;
    scene.add(ground);

    const curve = new THREE.CatmullRomCurve3(
      track.points.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
      true,
      'catmullrom',
      0.5
    );
    const samplePts = curve.getSpacedPoints(320);

    const asphaltTex = createAsphaltTexture();
    const road = new THREE.Mesh(
      buildRibbon(curve, 360, halfW, 0, 90),
      new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.86, side: THREE.DoubleSide })
    );
    scene.add(road);

    const kerbTex = createKerbTexture(track.kerbColors[0], track.kerbColors[1]);
    const kerbMat = new THREE.MeshStandardMaterial({ map: kerbTex, roughness: 0.75, side: THREE.DoubleSide });
    scene.add(new THREE.Mesh(buildRibbon(curve, 360, 0.8, 0.03, 180, -halfW - 0.65), kerbMat));
    scene.add(new THREE.Mesh(buildRibbon(curve, 360, 0.8, 0.03, 180, halfW + 0.65), kerbMat));

    buildTrackEnvironment(scene, curve, samplePts, track);

    const startPt = curve.getPointAt(0);
    const startTan = curve.getTangentAt(0).normalize();
    const startYaw = Math.atan2(startTan.x, startTan.z);
    const gantry = new THREE.Group();
    gantry.position.copy(startPt);
    gantry.rotation.y = startYaw;
    const gMat = new THREE.MeshStandardMaterial({ color: 0xc8102e, roughness: 0.42, metalness: 0.35 });
    const postL = new THREE.Mesh(new THREE.BoxGeometry(0.6, 7.5, 0.6), gMat);
    postL.position.set(-halfW - 0.8, 3.75, 0);
    const postR = new THREE.Mesh(new THREE.BoxGeometry(0.6, 7.5, 0.6), gMat);
    postR.position.set(halfW + 0.8, 3.75, 0);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 + 2.2, 1.1, 0.8), gMat);
    beam.position.set(0, 7.3, 0);
    const line = new THREE.Mesh(
      new THREE.PlaneGeometry(halfW * 2, 1.4),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
    );
    line.rotation.x = -Math.PI / 2;
    line.position.y = 0.05;
    gantry.add(postL, postR, beam, line);

    const lightMats = [];
    for (let i = -2; i <= 2; i += 1) {
      const mat = new THREE.MeshBasicMaterial({
        color: activeRef.current ? 0x10b981 : 0xef4444,
        side: THREE.DoubleSide,
      });
      lightMats.push(mat);
      const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.32, 12), mat);
      lamp.position.set(i * 1.4, 7.25, -0.45);
      gantry.add(lamp);
    }
    startLightsRef.current = lightMats;

    const gantryGlow = new THREE.PointLight(0xfff0d4, 14, 30, 1.4);
    gantryGlow.position.set(0, 6.2, 0);
    gantry.add(gantryGlow);
    scene.add(gantry);

    const carPivot = new THREE.Group();
    const fallback = buildFallbackDriveCar();
    carPivot.add(fallback);
    carPivot.position.copy(startPt);
    carPivot.rotation.y = startYaw;
    scene.add(carPivot);

    const sparkGeo = new THREE.BufferGeometry();
    const sparkArr = new Float32Array(18 * 3);
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkArr, 3));
    const scrapeSparks = new THREE.Points(
      sparkGeo,
      new THREE.PointsMaterial({ color: 0xffb703, size: 0.32, transparent: true, opacity: 0.9 })
    );
    scrapeSparks.visible = false;
    scene.add(scrapeSparks);

    let disposed = false;
    new GLTFLoader().load(
      MODEL_URL,
      (gltf) => {
        if (disposed) return;
        const model = normalizeDriveCar(gltf.scene, 5.0);
        carPivot.remove(fallback);
        carPivot.add(model);
      },
      undefined,
      () => {}
    );

    const state = {
      speed: 0,
      heading: startYaw,
      lapStart: performance.now(),
      crossedHalf: false,
      lastHud: 0,
      sparkTimer: 0,
    };

    const gripMult = compound === 'soft' ? 1.18 : compound === 'medium' ? 1.06 : 0.96;
    const maxSpeed = (track.id === 'monaco' ? 76 : 95) - wingAngle * 0.12;
    const steerRate = (1.65 + wingAngle * 0.008) * gripMult;

    function findNearestTrackPoint(x, z) {
      let bestDistSq = Infinity;
      let bestIdx = 0;
      for (let i = 0; i < samplePts.length; i += 1) {
        const dx = samplePts[i].x - x;
        const dz = samplePts[i].z - z;
        const dSq = dx * dx + dz * dz;
        if (dSq < bestDistSq) { bestDistSq = dSq; bestIdx = i; }
      }
      return { pt: samplePts[bestIdx], dist: Math.sqrt(bestDistSq), t: bestIdx / samplePts.length };
    }

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());

      if (resetReqRef.current) {
        resetReqRef.current = false;
        carPivot.position.copy(startPt);
        state.heading = startYaw;
        state.speed = 0;
        state.crossedHalf = false;
        state.lapStart = performance.now();
      }

      if (activeRef.current) {
        const k = keysRef.current;
        if (k.up) state.speed += 38 * dt;
        else if (k.down) state.speed -= 42 * dt;
        else state.speed *= Math.pow(0.45, dt);

        if (k.brake) state.speed *= Math.pow(0.08, dt);

        state.speed = Math.max(-18, Math.min(maxSpeed, state.speed));

        const speedRatio = Math.min(1, Math.abs(state.speed) / 14);
        const dirSign = state.speed >= 0 ? 1 : -1;
        if (k.left) state.heading += steerRate * speedRatio * dirSign * dt;
        if (k.right) state.heading -= steerRate * speedRatio * dirSign * dt;

        carPivot.position.x += Math.sin(state.heading) * state.speed * dt;
        carPivot.position.z += Math.cos(state.heading) * state.speed * dt;

        const nearest = findNearestTrackPoint(carPivot.position.x, carPivot.position.z);

        if (nearest.dist > halfW + 0.5) {
          state.speed *= Math.pow(0.32, dt);
        }

        if (nearest.dist > barrierDist) {
          const pushX = nearest.pt.x - carPivot.position.x;
          const pushZ = nearest.pt.z - carPivot.position.z;
          const len = Math.hypot(pushX, pushZ) || 1;
          carPivot.position.x = nearest.pt.x - (pushX / len) * (barrierDist - 0.15);
          carPivot.position.z = nearest.pt.z - (pushZ / len) * (barrierDist - 0.15);
          state.speed *= 0.72;
          state.sparkTimer = 0.22;
        }

        carPivot.position.y += (nearest.pt.y - carPivot.position.y) * Math.min(1, dt * 10);
        carPivot.rotation.y = state.heading;

        const targetRoll = (k.left ? 0.04 : k.right ? -0.04 : 0) * speedRatio;
        carPivot.rotation.z += (targetRoll - carPivot.rotation.z) * Math.min(1, dt * 8);

        if (nearest.t > 0.42 && nearest.t < 0.62) state.crossedHalf = true;
        if (state.crossedHalf && nearest.t < 0.04) {
          const finished = (performance.now() - state.lapStart) / 1000;
          setBestLaps((prev) => ({
            ...prev,
            [track.id]: prev[track.id] === null || finished < prev[track.id] ? finished : prev[track.id],
          }));
          state.crossedHalf = false;
          state.lapStart = performance.now();
        }
      }

      if (state.sparkTimer > 0) {
        state.sparkTimer -= dt;
        scrapeSparks.visible = true;
        for (let i = 0; i < 18; i += 1) {
          sparkArr[i * 3] = carPivot.position.x + (Math.random() - 0.5) * 1.8;
          sparkArr[i * 3 + 1] = carPivot.position.y + 0.15 + Math.random() * 0.5;
          sparkArr[i * 3 + 2] = carPivot.position.z + (Math.random() - 0.5) * 1.8;
        }
        sparkGeo.attributes.position.needsUpdate = true;
      } else {
        scrapeSparks.visible = false;
      }

      const backX = carPivot.position.x - Math.sin(state.heading) * 10.6;
      const backZ = carPivot.position.z - Math.cos(state.heading) * 10.6;
      camera.position.lerp(new THREE.Vector3(backX, carPivot.position.y + 4.3, backZ), Math.min(1, dt * 7));
      camera.lookAt(
        carPivot.position.x + Math.sin(state.heading) * 7,
        carPivot.position.y + 1.1,
        carPivot.position.z + Math.cos(state.heading) * 7
      );

      const now = performance.now();
      if (now - state.lastHud > 90) {
        state.lastHud = now;
        const kmh = Math.round(Math.abs(state.speed) * 3.6);
        setSpeedKmh(kmh);
        setGear(Math.max(1, Math.min(8, Math.ceil(kmh / 42))));
        setMapPos(minimap.toMap(carPivot.position.x, carPivot.position.z));
        if (activeRef.current) setLapTime((now - state.lapStart) / 1000);
      }

      renderer.render(scene, camera);
    };

    animate();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 440;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      startLightsRef.current = [];
      skyTex.dispose();
      grassTex.dispose();
      asphaltTex.dispose();
      kerbTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [track, wingAngle, compound, minimap]);

  const setKey = (key, val) => {
    if (val && !activeRef.current) setDriving(true);
    keysRef.current[key] = val;
  };

  const activeBest = bestLaps[track.id];

  return (
    <section id="hotlap" className="hotlap-band">
      <div className="section-wrap">
        <div className="systems-head">
          <div>
            <h2 className="section-title">{track.name} 3D Time Trial</h2>
            <p className="section-sub">
              {track.subtitle} Setup: {wingAngle}% wing, {compound} tyres.
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
            <div className="seg-group" role="tablist" aria-label="Choose circuit">
              {Object.values(TRACKS).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={trackId === t.id}
                  onClick={() => setTrackId(t.id)}
                  className={`seg-btn${trackId === t.id ? ' is-active' : ''}`}
                >
                  {t.short}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="btn-glow btn-light hotlap-start-btn"
              onClick={() => setDriving((d) => !d)}
            >
              <span className="btn-face-clip">
                <FlipText>{driving ? 'Pause drive' : 'Start driving'}</FlipText>
              </span>
            </button>
          </div>
        </div>

        <div className="tunnel-card">
          <div className="tunnel-3d-shell" style={{ aspectRatio: '16 / 7.5' }}>
            <div ref={mountRef} className="tunnel-3d-canvas" />

            <svg
              viewBox="0 0 160 120"
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: 12,
                right: 12,
                width: 152,
                height: 114,
                background: 'rgba(8, 8, 12, 0.72)',
                border: '1px solid rgba(255,255,255,0.16)',
                pointerEvents: 'none',
              }}
            >
              <path d={minimap.d} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="3.2" strokeLinejoin="round" />
              <circle cx={mapPos.x} cy={mapPos.y} r="4.2" fill="#e11d48" stroke="#fff" strokeWidth="1.2" />
            </svg>

            <div className="tunnel-3d-bar">
              <span className="tunnel-3d-hint">
                {driving ? `${track.short} · W/A/S/D or Arrows · Space brake · R reset` : 'Press Start driving (or hold Gas below)'}
              </span>
            </div>
          </div>

          <div className="telemetry-grid hotlap-hud">
            <div className="telemetry-cell">
              <div className="telemetry-label">Speed</div>
              <div className="telemetry-value tabular is-green">{speedKmh} km/h</div>
            </div>
            <div className="telemetry-cell">
              <div className="telemetry-label">Gear</div>
              <div className="telemetry-value tabular">{gear}</div>
            </div>
            <div className="telemetry-cell">
              <div className="telemetry-label">Lap time</div>
              <div className="telemetry-value tabular">{lapTime.toFixed(2)} s</div>
            </div>
            <div className="telemetry-cell">
              <div className="telemetry-label">Best lap</div>
              <div className="telemetry-value tabular is-blue">
                {activeBest !== null ? `${activeBest.toFixed(2)} s` : '--.-- s'}
              </div>
            </div>
          </div>
        </div>

        <div className="touch-pad">
          <button type="button" className="seg-btn" onPointerDown={() => setKey('left', true)} onPointerUp={() => setKey('left', false)} onPointerLeave={() => setKey('left', false)}>
            Steer left
          </button>
          <button type="button" className="seg-btn" onPointerDown={() => setKey('up', true)} onPointerUp={() => setKey('up', false)} onPointerLeave={() => setKey('up', false)}>
            Gas
          </button>
          <button type="button" className="seg-btn" onPointerDown={() => setKey('brake', true)} onPointerUp={() => setKey('brake', false)} onPointerLeave={() => setKey('brake', false)}>
            Brake
          </button>
          <button type="button" className="seg-btn" onPointerDown={() => setKey('right', true)} onPointerUp={() => setKey('right', false)} onPointerLeave={() => setKey('right', false)}>
            Steer right
          </button>
          <button type="button" className="seg-btn" onClick={() => { resetReqRef.current = true; }}>
            Reset
          </button>
        </div>
      </div>
    </section>
  );
}