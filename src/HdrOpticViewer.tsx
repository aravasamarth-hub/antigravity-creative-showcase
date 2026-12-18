// SPDX-License-Identifier: MIT
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export interface HdrOpticViewerProps {
  glbUrl?: string;
  accentHex?: string;
  exposure?: number;
  scrollProgress?: number;
  className?: string;
}

/**
 * Photorealistic Three.js WebGL viewer with PMREM studio environment lighting,
 * ACESFilmicToneMapping, damped pointer orbit, and GLB/fallback procedural lens assembly.
 * License: MIT (Antigravity Creative Studio Original)
 */
export const HdrOpticViewer: React.FC<HdrOpticViewerProps> = ({
  glbUrl,
  accentHex = '#b67b3a',
  exposure = 1.08,
  scrollProgress = 0,
  className = '',
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef(scrollProgress);
  scrollRef.current = scrollProgress;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(host.clientWidth || 640, host.clientHeight || 480);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = exposure;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(36, (host.clientWidth || 640) / (host.clientHeight || 480), 0.1, 50);
    camera.position.set(2.8, 1.8, 3.2);
    camera.lookAt(0, 0.4, 0);

    const key = new THREE.DirectionalLight('#fff5ea', 2.2);
    key.position.set(4, 6, 4);
    scene.add(key);

    const rim = new THREE.DirectionalLight('#cde4ff', 1.4);
    rim.position.set(-4, 3, -3);
    scene.add(rim);

    const group = new THREE.Group();
    scene.add(group);

    // Fallback architectural optical assembly if GLB not provided or still loading
    const buildFallbackOptic = () => {
      const graphite = new THREE.MeshStandardMaterial({ color: '#24262b', metalness: 0.88, roughness: 0.28 });
      const brass = new THREE.MeshStandardMaterial({ color: accentHex, metalness: 0.94, roughness: 0.2 });
      const sapphire = new THREE.MeshPhysicalMaterial({
        color: '#e8f4ff',
        metalness: 0.0,
        roughness: 0.04,
        transmission: 0.9,
        ior: 1.52,
        thickness: 0.6,
        clearcoat: 1.0,
      });
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.96, 0.24, 64), graphite);
      base.position.y = 0.12;
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.09, 64), brass);
      ring.position.y = 0.34;
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.9, 0.72, 64), graphite);
      barrel.position.y = 0.76;
      const glass = new THREE.Mesh(new THREE.SphereGeometry(0.74, 48, 32), sapphire);
      glass.scale.set(1, 0.28, 1);
      glass.position.y = 1.08;
      group.add(base, ring, barrel, glass);
    };

    if (glbUrl) {
      const loader = new GLTFLoader();
      loader.load(
        glbUrl,
        (gltf) => {
          group.clear();
          const model = gltf.scene;
          // Remove studio floor plane if present so subject floats cleanly
          model.traverse((obj) => {
            if (obj.name === 'Studio_ConcreteStage') obj.visible = false;
          });
          group.add(model);
        },
        undefined,
        () => buildFallbackOptic()
      );
    } else {
      buildFallbackOptic();
    }

    let pointerX = 0;
    let pointerY = 0;
    const onMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
    };
    host.addEventListener('pointermove', onMove, { passive: true });

    const onResize = () => {
      if (!host) return;
      const w = host.clientWidth || 640;
      const h = host.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let t = 0;
    const renderLoop = () => {
      if (!reduced) {
        t += 0.008;
        const targetRotY = t * 0.45 + pointerX * 0.42 + scrollRef.current * Math.PI * 1.1;
        const targetRotX = pointerY * 0.14;
        group.rotation.y += (targetRotY - group.rotation.y) * 0.06;
        group.rotation.x += (targetRotX - group.rotation.x) * 0.06;
      }
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(renderLoop);
    };
    renderLoop();

    return () => {
      cancelAnimationFrame(rafId);
      host.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      pmrem.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, [glbUrl, accentHex, exposure]);

  return <div ref={hostRef} className={className} style={{ width: '100%', height: '100%' }} />;
};
