import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  DC_INNER_NUMS,
  DC_OUTER_NUMS,
  SPIN2WIN_SLICES,
  TC_INNER_NUMS,
  TC_MID_NUMS,
  TC_OUTER_NUMS,
} from '../utils/gameLogic';
import { soundEngine } from '../utils/sound';
import { useLandscapeContext } from './LandscapeShell';
import {
  createContactShadowTexture,
  createDoubleChanceRingTexture,
  createMahoganyTexture,
  createSpin2WinFaceTexture,
  createTripleChanceRingTexture,
  drawCenterMedallionCanvas,
} from '../three/casinoTextures';

export interface Wheel3DProps {
  mode: 'SPIN_2_WIN' | 'DOUBLE_CHANCE' | 'TRIPLE_CHANCE';
  isSpinning: boolean;
  spinNonce: number;
  winningNumber?: number;
  winningAndar?: number;
  winningBahar?: number;
  winningTriple?: [number, number, number];
  className?: string;
}

const _dummy = new THREE.Object3D();
const _targetCamPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3(0, 0, 0);

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function easeRouletteStop(t: number): number {
  const u = Math.min(1, Math.max(0, t));
  if (u < 0.08) {
    const k = u / 0.08;
    return 0.055 * (k * k);
  }
  const rem = (u - 0.08) / 0.92;
  const decel = 1 - Math.pow(1 - rem, 4.15);
  return 0.055 + 0.945 * decel;
}

/**
 * Heroic Front-Facing 3D WebGL Casino Wheel matching Screenshot 3 (Spin 2 Win chrome/rainbow)
 * and Screenshot 1 (Double Chance oak-wood/blue/yellow dual rings) with genuine 3D metallic
 * depth, clearcoat specular glints, shadows, and spring-loaded pointer deflection.
 */
export const Wheel3DCanvas: React.FC<Wheel3DProps> = ({
  mode,
  isSpinning,
  spinNonce,
  winningNumber = 4,
  winningAndar = 9,
  winningBahar = 2,
  winningTriple = [7, 9, 9],
  className = 'w-full h-full',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFallback, setWebglFallback] = useState(false);
  const { isRotated90 } = useLandscapeContext();
  const isRotatedRef = useRef(isRotated90);
  isRotatedRef.current = isRotated90;

  const spinStateRef = useRef({
    active: false,
    elapsed: 0,
    duration: mode === 'SPIN_2_WIN' ? 3.65 : 3.9,
    startOuterY: 0,
    targetOuterY: 0,
    startMidY: 0,
    targetMidY: 0,
    startInnerY: 0,
    targetInnerY: 0,
    lastPegIdx: -1,
    celebrating: 0,
    flapperAngle: 0,
    flapperVel: 0,
    userYawOffset: 0,
    isDragging: false,
    lastPointerX: 0,
  });

  const displayUpdateRef = useRef<((val: string, sub: string, gold: boolean) => void) | null>(null);
  const prevNonceRef = useRef(spinNonce);
  const [tc1, tc2, tc3] = winningTriple;

  useEffect(() => {
    const s = spinStateRef.current;

    if (spinNonce === prevNonceRef.current) {
      if (mode === 'SPIN_2_WIN') {
        const idx = Math.max(0, SPIN2WIN_SLICES.findIndex((sl) => sl.num === winningNumber));
        const angle = (idx * Math.PI * 2) / 10;
        s.startOuterY = angle;
        s.targetOuterY = angle;
        displayUpdateRef.current?.(String(winningNumber), '', false);
      } else if (mode === 'DOUBLE_CHANCE') {
        const oIdx = Math.max(0, DC_OUTER_NUMS.indexOf(winningAndar));
        const iIdx = Math.max(0, DC_INNER_NUMS.indexOf(winningBahar));
        s.startOuterY = (oIdx * Math.PI * 2) / 10;
        s.targetOuterY = s.startOuterY;
        s.startInnerY = (iIdx * Math.PI * 2) / 10;
        s.targetInnerY = s.startInnerY;
        displayUpdateRef.current?.(`${winningAndar}${winningBahar}`, '', false);
      } else {
        const oIdx = Math.max(0, TC_OUTER_NUMS.indexOf(tc1));
        const mIdx = Math.max(0, TC_MID_NUMS.indexOf(tc2));
        const iIdx = Math.max(0, TC_INNER_NUMS.indexOf(tc3));
        s.startOuterY = (oIdx * Math.PI * 2) / 10;
        s.targetOuterY = s.startOuterY;
        s.startMidY = (mIdx * Math.PI * 2) / 10;
        s.targetMidY = s.startMidY;
        s.startInnerY = (iIdx * Math.PI * 2) / 10;
        s.targetInnerY = s.startInnerY;
        displayUpdateRef.current?.(`${tc1}${tc2}${tc3}`, '', false);
      }
      return;
    }

    prevNonceRef.current = spinNonce;
    const twoPi = Math.PI * 2;
    s.active = true;
    s.elapsed = 0;
    s.duration = mode === 'SPIN_2_WIN' ? 3.65 : 3.9;
    s.celebrating = 0;

    if (mode === 'SPIN_2_WIN') {
      const idx = Math.max(0, SPIN2WIN_SLICES.findIndex((sl) => sl.num === winningNumber));
      const desiredMod = (idx * twoPi) / 10;
      const curMod = ((s.targetOuterY % twoPi) + twoPi) % twoPi;
      const delta = (desiredMod - curMod + twoPi) % twoPi;
      s.startOuterY = s.targetOuterY;
      s.targetOuterY = s.startOuterY + twoPi * 7 + delta;
      displayUpdateRef.current?.('?', '', false);
    } else if (mode === 'DOUBLE_CHANCE') {
      const oIdx = Math.max(0, DC_OUTER_NUMS.indexOf(winningAndar));
      const iIdx = Math.max(0, DC_INNER_NUMS.indexOf(winningBahar));

      const oDesired = (oIdx * twoPi) / 10;
      const oCurMod = ((s.targetOuterY % twoPi) + twoPi) % twoPi;
      const oDelta = (oDesired - oCurMod + twoPi) % twoPi;
      s.startOuterY = s.targetOuterY;
      s.targetOuterY = s.startOuterY + twoPi * 6 + oDelta;

      const iDesired = (iIdx * twoPi) / 10;
      const iCurMod = ((s.targetInnerY % twoPi) + twoPi) % twoPi;
      const iBackDelta = (iCurMod - iDesired + twoPi) % twoPi;
      s.startInnerY = s.targetInnerY;
      s.targetInnerY = s.startInnerY - twoPi * 7 - iBackDelta;
      displayUpdateRef.current?.('--', '', false);
    } else {
      const oIdx = Math.max(0, TC_OUTER_NUMS.indexOf(tc1));
      const mIdx = Math.max(0, TC_MID_NUMS.indexOf(tc2));
      const iIdx = Math.max(0, TC_INNER_NUMS.indexOf(tc3));

      const oDesired = (oIdx * twoPi) / 10;
      const oCurMod = ((s.targetOuterY % twoPi) + twoPi) % twoPi;
      s.startOuterY = s.targetOuterY;
      s.targetOuterY = s.startOuterY + twoPi * 6 + ((oDesired - oCurMod + twoPi) % twoPi);

      const mDesired = (mIdx * twoPi) / 10;
      const mCurMod = ((s.targetMidY % twoPi) + twoPi) % twoPi;
      s.startMidY = s.targetMidY;
      s.targetMidY = s.startMidY - twoPi * 7 - ((mCurMod - mDesired + twoPi) % twoPi);

      const iDesired = (iIdx * twoPi) / 10;
      const iCurMod = ((s.targetInnerY % twoPi) + twoPi) % twoPi;
      s.startInnerY = s.targetInnerY;
      s.targetInnerY = s.startInnerY + twoPi * 8 + ((iDesired - iCurMod + twoPi) % twoPi);
      displayUpdateRef.current?.('---', '', false);
    }
  }, [mode, spinNonce, winningNumber, winningAndar, winningBahar, tc1, tc2, tc3]);

  useEffect(() => {
    if (!isSpinning) {
      if (mode === 'SPIN_2_WIN') {
        displayUpdateRef.current?.(String(winningNumber), '', true);
      } else if (mode === 'DOUBLE_CHANCE') {
        displayUpdateRef.current?.(`${winningAndar}${winningBahar}`, '', true);
      } else {
        displayUpdateRef.current?.(`${tc1}${tc2}${tc3}`, '', true);
      }
    }
  }, [isSpinning, mode, winningNumber, winningAndar, winningBahar, tc1, tc2, tc3]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    const isSoftwareGl = detectSoftwareWebGL();

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFallback(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const scene = new THREE.Scene();
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    // Front-facing heroic 3D perspective (fills the frame circularly like screenshots while preserving crisp 3D depth!)
    const camera = new THREE.PerspectiveCamera(
      36,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      100
    );
    camera.position.set(0, 9.7, 1.45);
    camera.lookAt(_lookTarget);

    // Bright Vibrant Casino Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x3a2010, 1.25);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffaf0, 2.25);
    keyLight.position.set(2.8, 10.5, 3.6);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 22;
      keyLight.shadow.camera.left = -4.2;
      keyLight.shadow.camera.right = 4.2;
      keyLight.shadow.camera.top = 4.2;
      keyLight.shadow.camera.bottom = -4.2;
      keyLight.shadow.bias = -0.0004;
      keyLight.shadow.normalBias = 0.025;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(
      mode === 'SPIN_2_WIN' ? 0x00d9ff : 0xffb703,
      1.65
    );
    rimLight.position.set(-4, 5.5, -4);
    scene.add(rimLight);

    const pointerSpot = new THREE.PointLight(0xffe066, 2.4, 13, 1.4);
    pointerSpot.position.set(0, 2.9, -2.5);
    scene.add(pointerSpot);

    // Materials
    const woodTex = createMahoganyTexture(maxAnisotropy);
    const shadowTex = createContactShadowTexture();

    const goldMetalMat = new THREE.MeshPhysicalMaterial({
      color: 0xffd000,
      emissive: 0x5c3600,
      emissiveIntensity: 0.25,
      metalness: 0.9,
      roughness: 0.14,
      clearcoat: 0.8,
      envMapIntensity: 1.35,
    });

    const chromeMetalMat = new THREE.MeshPhysicalMaterial({
      color: 0xf0f9ff,
      metalness: 0.92,
      roughness: 0.09,
      clearcoat: 0.95,
      envMapIntensity: 1.45,
    });

    const blueChromeMat = new THREE.MeshPhysicalMaterial({
      color: 0x00c8ff,
      emissive: 0x0077ff,
      emissiveIntensity: 0.55,
      metalness: 0.55,
      roughness: 0.12,
      clearcoat: 1.0,
      envMapIntensity: 1.3,
    });

    const oakWoodMat = new THREE.MeshPhysicalMaterial({
      map: woodTex,
      emissive: 0x2b1202,
      emissiveIntensity: 0.2,
      roughness: 0.28,
      metalness: 0.06,
      clearcoat: 0.8,
      envMapIntensity: 0.8,
    });

    const darkMat = new THREE.MeshStandardMaterial({
      color: 0x0b1120,
      roughness: 0.45,
      metalness: 0.3,
    });

    const rubyMat = new THREE.MeshPhysicalMaterial({
      color: 0xff1a1a,
      emissive: 0x8f0000,
      emissiveIntensity: 0.45,
      metalness: 0.1,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    });

    const wheelAssembly = new THREE.Group();
    scene.add(wheelAssembly);

    // Soft grounded shadow behind wheel
    const contactPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 7.2),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.65,
      })
    );
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.position.y = -0.32;
    wheelAssembly.add(contactPlane);

    const disposableTextures: THREE.Texture[] = [woodTex, shadowTex];
    const disposableGeos: THREE.BufferGeometry[] = [];
    const disposableMats: THREE.Material[] = [
      goldMetalMat,
      chromeMetalMat,
      blueChromeMat,
      oakWoodMat,
      darkMat,
      rubyMat,
    ];

    // Animated glowing 3D casino chase bulbs embedded around the bezel
    const bulbCount = 20;
    const bulbGeo = new THREE.SphereGeometry(0.068, 12, 12);
    disposableGeos.push(bulbGeo);
    const bulbPalette =
      mode === 'SPIN_2_WIN'
        ? [0xfff000, 0x00f0ff, 0xff2ec4, 0x00ff66]
        : [0xffe84d, 0xff9f1c];
    const bulbMats = bulbPalette.map(
      (hex) =>
        new THREE.MeshStandardMaterial({
          color: hex,
          emissive: hex,
          emissiveIntensity: 1.4,
          roughness: 0.15,
          metalness: 0.1,
          toneMapped: false,
        })
    );
    disposableMats.push(...bulbMats);
    const bulbMeshes: THREE.Mesh[] = [];

    // Outer Housing: Brilliant Chrome-Cyan Layered Bezel for Spin 2 Win (Screenshot 3), Rich Oak Wood Bowl for Double Chance (Screenshot 1)
    if (mode === 'SPIN_2_WIN') {
      const baseHousingGeo = new THREE.CylinderGeometry(3.04, 3.12, 0.38, 64);
      const outerChromeGeo = new THREE.TorusGeometry(2.94, 0.145, 22, 72);
      const accentBlueGeo = new THREE.TorusGeometry(2.74, 0.08, 16, 72);
      disposableGeos.push(baseHousingGeo, outerChromeGeo, accentBlueGeo);

      const baseHousing = new THREE.Mesh(baseHousingGeo, chromeMetalMat);
      baseHousing.position.y = -0.05;
      baseHousing.castShadow = true;
      baseHousing.receiveShadow = true;
      wheelAssembly.add(baseHousing);

      const outerChrome = new THREE.Mesh(outerChromeGeo, chromeMetalMat);
      outerChrome.rotation.x = Math.PI / 2;
      outerChrome.position.y = 0.22;
      outerChrome.castShadow = true;
      wheelAssembly.add(outerChrome);

      const accentBlue = new THREE.Mesh(accentBlueGeo, blueChromeMat);
      accentBlue.rotation.x = Math.PI / 2;
      accentBlue.position.y = 0.24;
      wheelAssembly.add(accentBlue);

      for (let i = 0; i < bulbCount; i++) {
        const a = (i * Math.PI * 2) / bulbCount;
        const m = bulbMats[i % bulbMats.length].clone();
        disposableMats.push(m);
        const bulb = new THREE.Mesh(bulbGeo, m);
        bulb.position.set(Math.sin(a) * 2.94, 0.35, -Math.cos(a) * 2.94);
        wheelAssembly.add(bulb);
        bulbMeshes.push(bulb);
      }
    } else {
      // Double Chance Rich Honey-Oak Wood Rim (Screenshot 1)
      const bowlProfile = [
        new THREE.Vector2(0.0, -0.32),
        new THREE.Vector2(2.92, -0.32),
        new THREE.Vector2(3.15, 0.05),
        new THREE.Vector2(3.12, 0.32),
        new THREE.Vector2(2.76, 0.36),
        new THREE.Vector2(2.58, 0.16),
        new THREE.Vector2(0.0, 0.16),
      ];
      const bowlGeo = new THREE.LatheGeometry(bowlProfile, 64);
      const innerGoldTrim = new THREE.TorusGeometry(2.6, 0.06, 14, 64);
      disposableGeos.push(bowlGeo, innerGoldTrim);

      const bowlMesh = new THREE.Mesh(bowlGeo, oakWoodMat);
      bowlMesh.castShadow = true;
      bowlMesh.receiveShadow = true;
      wheelAssembly.add(bowlMesh);

      const goldTrim = new THREE.Mesh(innerGoldTrim, goldMetalMat);
      goldTrim.rotation.x = Math.PI / 2;
      goldTrim.position.y = 0.25;
      wheelAssembly.add(goldTrim);

      for (let i = 0; i < bulbCount; i++) {
        const a = (i * Math.PI * 2) / bulbCount;
        const m = bulbMats[i % bulbMats.length].clone();
        disposableMats.push(m);
        const bulb = new THREE.Mesh(bulbGeo, m);
        bulb.scale.setScalar(0.8);
        bulb.position.set(Math.sin(a) * 2.94, 0.36, -Math.cos(a) * 2.94);
        wheelAssembly.add(bulb);
        bulbMeshes.push(bulb);
      }
    }

    // Rotating Rotor Group(s)
    const outerRotorGroup = new THREE.Group();
    outerRotorGroup.position.y = 0.14;
    wheelAssembly.add(outerRotorGroup);

    const midRotorGroup = new THREE.Group();
    midRotorGroup.position.y = 0.2;
    wheelAssembly.add(midRotorGroup);

    const innerRotorGroup = new THREE.Group();
    innerRotorGroup.position.y = mode === 'TRIPLE_CHANCE' ? 0.26 : 0.22;
    wheelAssembly.add(innerRotorGroup);

    if (mode === 'SPIN_2_WIN') {
      const faceTex = createSpin2WinFaceTexture(maxAnisotropy);
      disposableTextures.push(faceTex);

      // Self-illuminated backlit candy-enamel PBR material (100% vivid hot colors, zero grey haze!)
      const faceMat = new THREE.MeshPhysicalMaterial({
        map: faceTex,
        emissive: 0xffffff,
        emissiveMap: faceTex,
        emissiveIntensity: 0.62,
        roughness: 0.3,
        metalness: 0.0,
        clearcoat: 0.5,
        clearcoatRoughness: 0.14,
        envMapIntensity: 0.18,
        toneMapped: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      disposableMats.push(faceMat);

      const rotorGeo = new THREE.CylinderGeometry(2.64, 2.66, 0.22, 64);
      const faceDiskGeo = new THREE.CircleGeometry(2.635, 64);
      faceDiskGeo.rotateX(-Math.PI / 2);
      disposableGeos.push(rotorGeo, faceDiskGeo);

      const rotorMesh = new THREE.Mesh(rotorGeo, [chromeMetalMat, darkMat, darkMat]);
      rotorMesh.receiveShadow = true;
      outerRotorGroup.add(rotorMesh);

      const faceDisk = new THREE.Mesh(faceDiskGeo, faceMat);
      faceDisk.position.y = 0.114;
      faceDisk.receiveShadow = true;
      outerRotorGroup.add(faceDisk);

      // 10 Glossy Golden-Chrome Rim Pegs for physical flapper hits
      const pegGeo = new THREE.CylinderGeometry(0.045, 0.055, 0.17, 12);
      disposableGeos.push(pegGeo);
      const pegsInst = new THREE.InstancedMesh(pegGeo, goldMetalMat, 10);
      for (let i = 0; i < 10; i++) {
        const angle = (i * Math.PI * 2) / 10 + Math.PI / 10;
        _dummy.position.set(Math.sin(angle) * 2.58, 0.18, -Math.cos(angle) * 2.58);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        pegsInst.setMatrixAt(i, _dummy.matrix);
      }
      pegsInst.computeBoundingSphere();
      outerRotorGroup.add(pegsInst);
    } else if (mode === 'DOUBLE_CHANCE') {
      // DOUBLE CHANCE: Hot Electric-Blue ANDAR Ring + Sunburst-Yellow BAHAR Ring
      const outerTex = createDoubleChanceRingTexture('OUTER_ANDAR', maxAnisotropy);
      const innerTex = createDoubleChanceRingTexture('INNER_BAHAR', maxAnisotropy);
      disposableTextures.push(outerTex, innerTex);

      const outerFaceMat = new THREE.MeshPhysicalMaterial({
        map: outerTex,
        emissive: 0xffffff,
        emissiveMap: outerTex,
        emissiveIntensity: 0.58,
        roughness: 0.3,
        metalness: 0.0,
        clearcoat: 0.48,
        envMapIntensity: 0.2,
        toneMapped: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      const innerFaceMat = new THREE.MeshPhysicalMaterial({
        map: innerTex,
        emissive: 0xffffff,
        emissiveMap: innerTex,
        emissiveIntensity: 0.58,
        roughness: 0.3,
        metalness: 0.0,
        clearcoat: 0.48,
        envMapIntensity: 0.2,
        toneMapped: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      disposableMats.push(outerFaceMat, innerFaceMat);

      const outerDiscGeo = new THREE.CylinderGeometry(2.58, 2.6, 0.2, 64);
      const outerFaceGeo = new THREE.CircleGeometry(2.575, 64);
      outerFaceGeo.rotateX(-Math.PI / 2);

      const innerDiscGeo = new THREE.CylinderGeometry(1.88, 1.91, 0.2, 64);
      const innerFaceGeo = new THREE.CircleGeometry(1.875, 64);
      innerFaceGeo.rotateX(-Math.PI / 2);
      disposableGeos.push(outerDiscGeo, outerFaceGeo, innerDiscGeo, innerFaceGeo);

      outerRotorGroup.add(new THREE.Mesh(outerDiscGeo, [goldMetalMat, darkMat, darkMat]));
      const outerFace = new THREE.Mesh(outerFaceGeo, outerFaceMat);
      outerFace.position.y = 0.104;
      outerRotorGroup.add(outerFace);

      innerRotorGroup.add(new THREE.Mesh(innerDiscGeo, [goldMetalMat, darkMat, darkMat]));
      const innerFace = new THREE.Mesh(innerFaceGeo, innerFaceMat);
      innerFace.position.y = 0.104;
      innerRotorGroup.add(innerFace);

      const midRingGeo = new THREE.TorusGeometry(1.89, 0.048, 14, 64);
      disposableGeos.push(midRingGeo);
      const midRing = new THREE.Mesh(midRingGeo, goldMetalMat);
      midRing.rotation.x = Math.PI / 2;
      midRing.position.y = 0.11;
      innerRotorGroup.add(midRing);
    } else {
      // TRIPLE CHANCE (Photo 2): 3 Independent Concentric 3D Rings (Outer Red, Mid Emerald-Green, Inner Lavender)
      const outerTex = createTripleChanceRingTexture('OUTER_RED', maxAnisotropy);
      const midTex = createTripleChanceRingTexture('MID_GREEN', maxAnisotropy);
      const innerTex = createTripleChanceRingTexture('INNER_LAVENDER', maxAnisotropy);
      disposableTextures.push(outerTex, midTex, innerTex);

      const makeFaceMat = (tex: THREE.CanvasTexture) =>
        new THREE.MeshPhysicalMaterial({
          map: tex,
          emissive: 0xffffff,
          emissiveMap: tex,
          emissiveIntensity: 0.6,
          roughness: 0.28,
          metalness: 0.0,
          clearcoat: 0.5,
          envMapIntensity: 0.2,
          toneMapped: false,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        });

      const outerFaceMat = makeFaceMat(outerTex);
      const midFaceMat = makeFaceMat(midTex);
      const innerFaceMat = makeFaceMat(innerTex);
      disposableMats.push(outerFaceMat, midFaceMat, innerFaceMat);

      const outerDiscGeo = new THREE.CylinderGeometry(2.6, 2.62, 0.18, 64);
      const outerFaceGeo = new THREE.CircleGeometry(2.595, 64);
      outerFaceGeo.rotateX(-Math.PI / 2);

      const midDiscGeo = new THREE.CylinderGeometry(2.04, 2.06, 0.18, 64);
      const midFaceGeo = new THREE.CircleGeometry(2.035, 64);
      midFaceGeo.rotateX(-Math.PI / 2);

      const innerDiscGeo = new THREE.CylinderGeometry(1.5, 1.52, 0.18, 64);
      const innerFaceGeo = new THREE.CircleGeometry(1.495, 64);
      innerFaceGeo.rotateX(-Math.PI / 2);
      disposableGeos.push(
        outerDiscGeo,
        outerFaceGeo,
        midDiscGeo,
        midFaceGeo,
        innerDiscGeo,
        innerFaceGeo
      );

      outerRotorGroup.add(new THREE.Mesh(outerDiscGeo, [goldMetalMat, darkMat, darkMat]));
      const outerFace = new THREE.Mesh(outerFaceGeo, outerFaceMat);
      outerFace.position.y = 0.095;
      outerRotorGroup.add(outerFace);

      midRotorGroup.add(new THREE.Mesh(midDiscGeo, [goldMetalMat, darkMat, darkMat]));
      const midFace = new THREE.Mesh(midFaceGeo, midFaceMat);
      midFace.position.y = 0.095;
      midRotorGroup.add(midFace);

      innerRotorGroup.add(new THREE.Mesh(innerDiscGeo, [goldMetalMat, darkMat, darkMat]));
      const innerFace = new THREE.Mesh(innerFaceGeo, innerFaceMat);
      innerFace.position.y = 0.095;
      innerRotorGroup.add(innerFace);

      const ringSep1 = new THREE.TorusGeometry(2.05, 0.04, 14, 64);
      const ringSep2 = new THREE.TorusGeometry(1.51, 0.04, 14, 64);
      disposableGeos.push(ringSep1, ringSep2);
      const sepMesh1 = new THREE.Mesh(ringSep1, goldMetalMat);
      sepMesh1.rotation.x = Math.PI / 2;
      sepMesh1.position.y = 0.1;
      midRotorGroup.add(sepMesh1);
      const sepMesh2 = new THREE.Mesh(ringSep2, goldMetalMat);
      sepMesh2.rotation.x = Math.PI / 2;
      sepMesh2.position.y = 0.1;
      innerRotorGroup.add(sepMesh2);
    }

    // Center Raised Gold Rim & Fiery Glossy Crimson Result Medallion
    const turretGroup = new THREE.Group();
    turretGroup.position.y = mode === 'TRIPLE_CHANCE' ? 0.36 : mode === 'DOUBLE_CHANCE' ? 0.34 : 0.28;
    wheelAssembly.add(turretGroup);

    const orbRadius = mode === 'SPIN_2_WIN' ? 1.28 : mode === 'DOUBLE_CHANCE' ? 1.02 : 0.94;
    const turretRingGeo = new THREE.TorusGeometry(orbRadius + 0.05, 0.105, 20, 48);
    const turretBaseGeo = new THREE.CylinderGeometry(orbRadius, orbRadius + 0.12, 0.28, 48);
    disposableGeos.push(turretRingGeo, turretBaseGeo);

    const turretBase = new THREE.Mesh(turretBaseGeo, goldMetalMat);
    turretBase.castShadow = true;
    turretGroup.add(turretBase);

    const turretRing = new THREE.Mesh(turretRingGeo, goldMetalMat);
    turretRing.rotation.x = Math.PI / 2;
    turretRing.position.y = 0.12;
    turretGroup.add(turretRing);

    const medallionCanvas = document.createElement('canvas');
    medallionCanvas.width = 512;
    medallionCanvas.height = 512;
    drawCenterMedallionCanvas(
      medallionCanvas,
      mode === 'SPIN_2_WIN'
        ? String(winningNumber)
        : mode === 'DOUBLE_CHANCE'
        ? `${winningAndar}${winningBahar}`
        : `${tc1}${tc2}${tc3}`,
      '',
      false
    );
    const medallionTex = new THREE.CanvasTexture(medallionCanvas);
    medallionTex.colorSpace = THREE.SRGBColorSpace;
    medallionTex.anisotropy = maxAnisotropy;
    disposableTextures.push(medallionTex);

    const medallionMat = new THREE.MeshPhysicalMaterial({
      map: medallionTex,
      emissive: 0xffffff,
      emissiveMap: medallionTex,
      emissiveIntensity: 0.65,
      roughness: 0.14,
      metalness: 0.0,
      clearcoat: 0.9,
      clearcoatRoughness: 0.05,
      envMapIntensity: 0.22,
      toneMapped: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    disposableMats.push(medallionMat);

    const medallionCapGeo = new THREE.CylinderGeometry(orbRadius - 0.03, orbRadius, 0.12, 48);
    const medallionFaceGeo = new THREE.CircleGeometry(orbRadius - 0.035, 48);
    medallionFaceGeo.rotateX(-Math.PI / 2);
    disposableGeos.push(medallionCapGeo, medallionFaceGeo);

    const medallionCap = new THREE.Mesh(medallionCapGeo, [rubyMat, rubyMat, darkMat]);
    medallionCap.position.y = 0.14;
    turretGroup.add(medallionCap);

    const medallionFace = new THREE.Mesh(medallionFaceGeo, medallionMat);
    medallionFace.position.y = 0.205;
    turretGroup.add(medallionFace);

    displayUpdateRef.current = (val: string, sub: string, gold: boolean) => {
      drawCenterMedallionCanvas(medallionCanvas, val, sub, gold);
      medallionTex.needsUpdate = true;
    };

    // 12 o'clock Pointer Assembly
    const pointerMount = new THREE.Group();
    pointerMount.position.set(0, 0.44, -2.98);
    wheelAssembly.add(pointerMount);

    const flapperPivot = new THREE.Group();
    flapperPivot.position.set(0, 0.05, 0.06);
    pointerMount.add(flapperPivot);

    if (mode === 'SPIN_2_WIN') {
      // Exact Screenshot 3: Bright glossy electric sky-blue downward arrow overlapping 12 o'clock
      const arrowShape = new THREE.Shape();
      arrowShape.moveTo(-0.22, -0.35);
      arrowShape.lineTo(0.22, -0.35);
      arrowShape.lineTo(0.22, 0.22);
      arrowShape.lineTo(0.42, 0.22);
      arrowShape.lineTo(0, 0.85);
      arrowShape.lineTo(-0.42, 0.22);
      arrowShape.lineTo(-0.22, 0.22);
      arrowShape.closePath();

      const arrowGeo = new THREE.ExtrudeGeometry(arrowShape, {
        depth: 0.14,
        bevelEnabled: true,
        bevelThickness: 0.035,
        bevelSize: 0.03,
        bevelSegments: 2,
      });
      arrowGeo.rotateX(Math.PI / 2);
      disposableGeos.push(arrowGeo);

      const arrowMesh = new THREE.Mesh(arrowGeo, blueChromeMat);
      arrowMesh.castShadow = true;
      flapperPivot.add(arrowMesh);
    } else if (mode === 'TRIPLE_CHANCE') {
      // Exact Photo 2: Ornate royal gold crown + bright glowing golden V-window spanning all 3 concentric rings
      const crownGeo = new THREE.CylinderGeometry(0.32, 0.4, 0.24, 24);
      const jewelGeo = new THREE.OctahedronGeometry(0.22, 1);
      disposableGeos.push(crownGeo, jewelGeo);

      const crownMesh = new THREE.Mesh(crownGeo, goldMetalMat);
      crownMesh.castShadow = true;
      pointerMount.add(crownMesh);

      const rubyJewelMat = new THREE.MeshPhysicalMaterial({
        color: 0xff1e3c,
        emissive: 0xdc2626,
        emissiveIntensity: 0.95,
        roughness: 0.08,
        clearcoat: 1.0,
        toneMapped: false,
      });
      disposableMats.push(rubyJewelMat);
      const jewel = new THREE.Mesh(jewelGeo, rubyJewelMat);
      jewel.position.y = 0.2;
      pointerMount.add(jewel);

      const goldWindowMat = new THREE.MeshPhysicalMaterial({
        color: 0xfef08a,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.85,
        metalness: 0.25,
        roughness: 0.14,
        toneMapped: false,
      });
      disposableMats.push(goldWindowMat);

      const barGeo = new THREE.BoxGeometry(0.085, 0.1, 1.88);
      disposableGeos.push(barGeo);
      const leftBar = new THREE.Mesh(barGeo, goldWindowMat);
      leftBar.position.set(-0.46, 0.02, 1.12);
      leftBar.rotation.y = 0.24;
      const rightBar = new THREE.Mesh(barGeo, goldWindowMat);
      rightBar.position.set(0.46, 0.02, 1.12);
      rightBar.rotation.y = -0.24;
      flapperPivot.add(leftBar, rightBar);
    } else {
      // Exact Screenshot 1: Ornate gold crown with bright glowing purple jewel & vivid neon green V-window pointer
      const crownGeo = new THREE.CylinderGeometry(0.32, 0.38, 0.24, 24);
      const jewelGeo = new THREE.OctahedronGeometry(0.21, 1);
      disposableGeos.push(crownGeo, jewelGeo);

      const crownMesh = new THREE.Mesh(crownGeo, goldMetalMat);
      crownMesh.castShadow = true;
      pointerMount.add(crownMesh);

      const jewelMat = new THREE.MeshPhysicalMaterial({
        color: 0xc026d3,
        emissive: 0x9333ea,
        emissiveIntensity: 0.95,
        roughness: 0.08,
        clearcoat: 1.0,
        toneMapped: false,
      });
      disposableMats.push(jewelMat);
      const jewel = new THREE.Mesh(jewelGeo, jewelMat);
      jewel.position.y = 0.2;
      pointerMount.add(jewel);

      // Bright glowing neon green V-window frame spanning both Andar and Bahar winning slices
      const greenMat = new THREE.MeshPhysicalMaterial({
        color: 0x00ff44,
        emissive: 0x00c832,
        emissiveIntensity: 0.75,
        metalness: 0.2,
        roughness: 0.16,
        toneMapped: false,
      });
      disposableMats.push(greenMat);

      const barGeo = new THREE.BoxGeometry(0.095, 0.1, 1.72);
      disposableGeos.push(barGeo);
      const leftBar = new THREE.Mesh(barGeo, greenMat);
      leftBar.position.set(-0.46, 0.02, 1.02);
      leftBar.rotation.y = 0.26;
      const rightBar = new THREE.Mesh(barGeo, greenMat);
      rightBar.position.set(0.46, 0.02, 1.02);
      rightBar.rotation.y = -0.26;
      flapperPivot.add(leftBar, rightBar);
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    handleResize();
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    const canvasEl = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      spinStateRef.current.isDragging = true;
      spinStateRef.current.lastPointerX = isRotatedRef.current ? e.clientY : e.clientX;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!spinStateRef.current.isDragging) return;
      const coord = isRotatedRef.current ? e.clientY : e.clientX;
      const dx = coord - spinStateRef.current.lastPointerX;
      spinStateRef.current.lastPointerX = coord;
      spinStateRef.current.userYawOffset = THREE.MathUtils.clamp(
        spinStateRef.current.userYawOffset + dx * 0.005,
        -0.45,
        0.45
      );
    };
    const onPointerUp = () => {
      spinStateRef.current.isDragging = false;
    };
    const onContextLost = (e: Event) => e.preventDefault();
    canvasEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    canvasEl.addEventListener('webglcontextlost', onContextLost);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 8);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 75);
        }
      };
      frameId = window.setTimeout(poll, 8);
    }

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();
      const s = spinStateRef.current;

      if (s.active) {
        s.elapsed += dt;
        const progress = Math.min(1, s.elapsed / s.duration);
        const eased = easeRouletteStop(progress);

        const curOuter = THREE.MathUtils.lerp(s.startOuterY, s.targetOuterY, eased);
        outerRotorGroup.rotation.y = curOuter;

        if (mode === 'DOUBLE_CHANCE') {
          innerRotorGroup.rotation.y = THREE.MathUtils.lerp(s.startInnerY, s.targetInnerY, eased);
        } else if (mode === 'TRIPLE_CHANCE') {
          midRotorGroup.rotation.y = THREE.MathUtils.lerp(s.startMidY, s.targetMidY, eased);
          innerRotorGroup.rotation.y = THREE.MathUtils.lerp(s.startInnerY, s.targetInnerY, eased);
        }

        const pegIndex = Math.floor((curOuter + Math.PI / 10) / (Math.PI / 5));
        if (pegIndex !== s.lastPegIdx) {
          s.lastPegIdx = pegIndex;
          s.flapperVel = 13.5;
          soundEngine.playWheelTick(Math.round((1 - progress) * 240));
        }

        if (progress >= 1) {
          s.active = false;
          s.celebrating = 2.2;
        }
      } else {
        outerRotorGroup.rotation.y = s.targetOuterY;
        if (mode === 'DOUBLE_CHANCE') {
          innerRotorGroup.rotation.y = s.targetInnerY;
        } else if (mode === 'TRIPLE_CHANCE') {
          midRotorGroup.rotation.y = s.targetMidY;
          innerRotorGroup.rotation.y = s.targetInnerY;
        }
      }

      // Spring-loaded pointer deflection
      const springForce = -120 * s.flapperAngle - 15 * s.flapperVel;
      s.flapperVel += springForce * dt;
      s.flapperAngle = THREE.MathUtils.clamp(s.flapperAngle + s.flapperVel * dt, -0.25, 0.35);
      if (mode === 'SPIN_2_WIN') {
        flapperPivot.rotation.y = s.flapperAngle;
      }

      if (!s.isDragging) {
        s.userYawOffset = THREE.MathUtils.damp(s.userYawOffset, 0, 2.8, dt);
      }
      if (s.celebrating > 0) {
        s.celebrating = Math.max(0, s.celebrating - dt);
      }

      // Heroic front-facing camera with subtle 3D zoom during spin & win reveal
      const isWin = s.celebrating > 0;
      const targetY = s.active ? 9.45 : isWin ? 9.1 : 9.75;
      const targetZ = s.active ? 1.85 : isWin ? 1.55 : 1.45;
      const yaw = s.userYawOffset;

      _targetCamPos.set(Math.sin(yaw) * 3.8, targetY, targetZ + (1 - Math.cos(yaw)) * 1.4);
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, 4.5, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, 4.5, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, 4.5, dt);
      camera.lookAt(_lookTarget);

      pointerSpot.intensity = THREE.MathUtils.damp(pointerSpot.intensity, isWin ? 4.8 : 2.4, 5, dt);

      // Animated casino rim chase lights (steady shimmer at idle, fast hot chase when spinning, bright strobe on win)
      const chaseSpeed = s.active ? 16 : isWin ? 20 : 4.2;
      for (let i = 0; i < bulbMeshes.length; i++) {
        const mat = bulbMeshes[i].material as THREE.MeshStandardMaterial;
        const wave = 0.5 + 0.5 * Math.sin(t * chaseSpeed - i * 0.65);
        mat.emissiveIntensity = isWin ? 1.1 + wave * 1.4 : s.active ? 0.8 + wave * 1.3 : 0.7 + wave * 0.85;
      }

      const scaleTarget = isWin ? 1.05 + Math.sin(t * 11) * 0.025 : 1.0;
      const sCur = THREE.MathUtils.damp(turretGroup.scale.x, scaleTarget, 8, dt);
      turretGroup.scale.set(sCur, 1, sCur);

      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      ro.disconnect();
      canvasEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      canvasEl.removeEventListener('webglcontextlost', onContextLost);

      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      disposableTextures.forEach((tx) => tx.dispose());
      envRT.dispose();
      renderer.dispose();
    };
  }, [mode]);

  if (webglFallback) {
    return (
      <div className={`${className} flex items-center justify-center rounded-full bg-red-800 border-4 border-amber-400`}>
        <span className="font-arcade text-5xl font-black text-white">
          {mode === 'SPIN_2_WIN'
            ? winningNumber
            : mode === 'DOUBLE_CHANCE'
            ? `${winningAndar}${winningBahar}`
            : `${tc1}${tc2}${tc3}`}
        </span>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`${className} relative cursor-grab active:cursor-grabbing touch-none`}
      aria-label={
        mode === 'SPIN_2_WIN'
          ? `3D Spin 2 Win wheel showing ${winningNumber}`
          : mode === 'DOUBLE_CHANCE'
          ? `3D Double Chance dual wheel showing Jodi ${winningAndar}${winningBahar}`
          : `3D Triple Chance 3-ring wheel showing ${tc1}${tc2}${tc3}`
      }
    />
  );
};
