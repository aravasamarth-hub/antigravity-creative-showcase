// SPDX-License-Identifier: MIT
import React, { useEffect, useRef } from 'react';

export interface WaterCausticShaderPlaneProps {
  baseColor?: string;
  highlightColor?: string;
  speed?: number;
  paused?: boolean;
}

function hexToRgbNorm(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean, 16) || 0;
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export const WaterCausticShaderPlane: React.FC<WaterCausticShaderPlaneProps> = ({
  baseColor = '#d8c3b3',
  highlightColor = '#fff4ea',
  speed = 1,
  paused = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl');
    if (!gl) return;

    const vs = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;
    const fs = `
      precision mediump float;
      varying vec2 vUv;
      uniform float uTime;
      uniform vec3 uBase;
      uniform vec3 uHi;
      void main(){
        vec2 uv = vUv * 4.2;
        float w1 = sin(uv.x * 2.1 + uTime * 1.1 + cos(uv.y * 1.8 - uTime * 0.6));
        float w2 = cos(uv.y * 2.6 - uTime * 0.9 + sin(uv.x * 1.5 + uTime * 0.4));
        float c = pow(clamp((w1 * w2) * 0.5 + 0.5, 0.0, 1.0), 2.4);
        vec3 col = mix(uBase, uHi, c * 0.72);
        gl_FragColor = vec4(col, 1.0);
      }`;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uBase = gl.getUniformLocation(prog, 'uBase');
    const uHi = gl.getUniformLocation(prog, 'uHi');

    let raf = 0;
    const t0 = performance.now();
    const render = () => {
      const t = paused ? 0.8 : ((performance.now() - t0) / 1000) * speed;
      gl.uniform1f(uTime, t);
      gl.uniform3fv(uBase, hexToRgbNorm(baseColor));
      gl.uniform3fv(uHi, hexToRgbNorm(highlightColor));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!paused) raf = requestAnimationFrame(render);
    };
    render();
    return () => cancelAnimationFrame(raf);
  }, [baseColor, highlightColor, speed, paused]);

  return (
    <canvas
      ref={canvasRef}
      width={560}
      height={220}
      style={{ width: '100%', height: 220, borderRadius: 12, display: 'block', border: '1px solid rgba(0,0,0,0.08)' }}
    />
  );
};
