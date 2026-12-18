// SPDX-License-Identifier: MIT
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export interface DispersionFluidCanvasProps {
  className?: string;
  scrollProgress?: number;
}

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform vec2 uRes;
  uniform float uScroll;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.04 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 aspect = vec2(uRes.x / max(uRes.y, 1.0), 1.0);
    vec2 p = (vUv - 0.5) * aspect;
    vec2 m = (uPointer - 0.5) * aspect;
    float dist = length(p - m);

    float t = uTime * 0.22 + uScroll * 1.4;
    vec2 q = vec2(fbm(p * 2.2 + t), fbm(p * 2.2 + vec2(5.2, 1.3) - t * 0.7));
    float ripple = exp(-dist * 3.8) * 0.35;
    float f = fbm(p * 2.4 + 2.6 * q + ripple);

    // Optical spectral palette: mineral obsidian + glacier blue + warm amber caustics
    vec3 base = vec3(0.045, 0.060, 0.092);
    vec3 cyan = vec3(0.22, 0.74, 0.96);
    vec3 amber = vec3(0.95, 0.66, 0.36);
    vec3 bone = vec3(0.93, 0.95, 0.98);

    float ridge = smoothstep(0.32, 0.78, f);
    float spec = pow(clamp(fbm(p * 3.4 + q * 3.1), 0.0, 1.0), 2.8);
    vec3 col = mix(base, cyan * 0.55, ridge);
    col = mix(col, amber * 0.85, smoothstep(0.55, 0.95, q.x) * 0.45);
    col += bone * spec * (0.45 + ripple * 1.2);

    gl_FragColor = vec4(col, 1.0);
  }
`;

/**
 * Full-bleed GLSL optical fluid dispersion shader reacting to pointer & scroll.
 * License: MIT (Antigravity Creative Studio Original)
 */
export const DispersionFluidCanvas: React.FC<DispersionFluidCanvasProps> = ({
  className = '',
  scrollProgress = 0,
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
      renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    const w = host.clientWidth || 1280;
    const h = host.clientHeight || 720;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(w, h);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const uniforms = {
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uRes: { value: new THREE.Vector2(w, h) },
      uScroll: { value: 0 },
    };
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
    scene.add(quad);

    const targetPtr = new THREE.Vector2(0.5, 0.5);
    const onMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      targetPtr.set(
        (e.clientX - rect.left) / Math.max(rect.width, 1),
        1 - (e.clientY - rect.top) / Math.max(rect.height, 1)
      );
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const onResize = () => {
      if (!host) return;
      const nw = host.clientWidth || 1280;
      const nh = host.clientHeight || 720;
      renderer.setSize(nw, nh);
      uniforms.uRes.value.set(nw, nh);
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    const tick = () => {
      if (!reduced) uniforms.uTime.value += 0.016;
      uniforms.uPointer.value.lerp(targetPtr, 0.08);
      uniforms.uScroll.value += (scrollRef.current - uniforms.uScroll.value) * 0.08;
      renderer.render(scene, camera);
      if (!reduced) raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      mat.dispose();
      quad.geometry.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={hostRef} className={className} style={{ width: '100%', height: '100%' }} />;
};
