import React, { useEffect, useRef } from 'react';

interface CourtyardWaterCanvasProps {
  paused?: boolean;
}

export const CourtyardWaterCanvas: React.FC<CourtyardWaterCanvasProps> = ({ paused = false }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true });
    if (!gl) return;

    const vs = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = p*0.5+0.5; gl_Position=vec4(p,0.,1.); }`;
    const fs = `
      precision mediump float;
      varying vec2 vUv;
      uniform float uTime;
      uniform vec2 uMouse;
      void main() {
        vec2 uv = vUv;
        float dist = distance(uv, uMouse);
        float ripple = sin(dist * 34.0 - uTime * 3.2) * exp(-dist * 4.5) * 0.16;
        float w1 = sin(uv.x * 16.0 + uTime * 0.9 + cos(uv.y * 12.0 - uTime * 0.7));
        float w2 = cos(uv.y * 22.0 - uTime * 1.1 + sin(uv.x * 11.0 + uTime * 0.5));
        float caustic = pow(clamp((w1 * w2) * 0.5 + 0.5 + ripple, 0.0, 1.0), 3.0);
        vec3 base = vec3(0.76, 0.79, 0.82);
        vec3 sun = vec3(0.99, 0.94, 0.89);
        vec3 col = mix(base, sun, caustic * 0.65);
        float alpha = smoothstep(0.0, 0.35, 1.0 - uv.y) * 0.42;
        gl_FragColor = vec4(col, alpha);
      }
    `;

    const mk = (t: number, s: string) => {
      const sh = gl.createShader(t)!;
      gl.shaderSource(sh, s);
      gl.compileShader(sh);
      return sh;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, mk(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uMouse = gl.getUniformLocation(prog, 'uMouse');

    const onMove = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        mouseRef.current = { x: (e.clientX - r.left) / r.width, y: 1.0 - (e.clientY - r.top) / r.height };
      }
    };
    window.addEventListener('mousemove', onMove, { passive: true });

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const t0 = performance.now();
    const render = () => {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uTime, (paused || reduced) ? 0.6 : (performance.now() - t0) / 1000);
      gl.uniform2f(uMouse, mouseRef.current.x, mouseRef.current.y);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!paused && !reduced) raf = requestAnimationFrame(render);
    };
    render();
    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [paused]);

  return (
    <canvas
      ref={canvasRef}
      width={960}
      height={320}
      aria-hidden
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        width: '100%',
        height: '44%',
        pointerEvents: 'none',
        mixBlendMode: 'soft-light',
        maskImage: 'linear-gradient(to bottom, transparent 0%, black 34%, black 100%)',
        WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 34%, black 100%)',
      }}
    />
  );
};
