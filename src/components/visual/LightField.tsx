'use client';

import React from 'react';

/**
 * Warm light falling through a high window: soft golden rays from the top
 * left and dust motes drifting in them. Three.js, one canvas, one draw for
 * the rays and one for the motes.
 *
 * Budget rules (it runs on church members' phones):
 * - pixel ratio capped at 1.5, motes halved under 640px wide
 * - stops drawing when scrolled out of view or when the tab is hidden
 * - prefers-reduced-motion: draws a single still frame
 * - no WebGL: the CSS gradient on the wrapper stays as the picture
 */
export function LightField({ className = '' }: { className?: string }) {
  const hostRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let cleanup = () => {};

    import('three').then((THREE) => {
      if (disposed || !host) return;

      let renderer: import('three').WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
      } catch {
        return; // CSS fallback stays visible
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setClearColor(0x000000, 0);
      const canvas = renderer.domElement;
      canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
      canvas.setAttribute('aria-hidden', 'true');
      host.appendChild(canvas);

      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 10);
      camera.position.z = 1;

      // Rays: a full-screen quad shaded procedurally.
      const rayUniforms = {
        uTime: { value: 0 },
        uAspect: { value: 1 },
      };
      const rays = new THREE.Mesh(
        new THREE.PlaneGeometry(2, 2),
        new THREE.ShaderMaterial({
          uniforms: rayUniforms,
          transparent: true,
          depthWrite: false,
          vertexShader: /* glsl */ `
            varying vec2 vUv;
            void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
          `,
          fragmentShader: /* glsl */ `
            precision mediump float;
            varying vec2 vUv;
            uniform float uTime;
            uniform float uAspect;
            float hash(float n) { return fract(sin(n) * 43758.5453); }
            float noise(float x) { float i = floor(x); float f = fract(x); return mix(hash(i), hash(i + 1.0), smoothstep(0.0, 1.0, f)); }
            void main() {
              float asp = min(uAspect, 1.8);
              vec2 p = vec2(vUv.x * asp, vUv.y);
              vec2 src = vec2(-0.15 * asp, 1.25);
              vec2 d = p - src;
              float ang = atan(d.x, -d.y);
              float dist = length(d);
              float t = uTime * 0.06;
              float beams = noise(ang * 14.0 + t) * 0.6 + noise(ang * 31.0 - t * 1.7) * 0.4;
              beams = pow(beams, 2.2);
              float fall = smoothstep(1.9, 0.1, dist);
              float glow = smoothstep(0.9, 0.0, dist) * 0.35;
              float a = clamp(beams * fall * 0.55 + glow, 0.0, 1.0);
              vec3 gold = vec3(0.95, 0.80, 0.50);
              gl_FragColor = vec4(gold, a * 0.75);
            }
          `,
        })
      );
      scene.add(rays);

      // Motes.
      const small = host.clientWidth < 640;
      const COUNT = small ? 70 : 140;
      const positions = new Float32Array(COUNT * 3);
      const seeds = new Float32Array(COUNT);
      for (let i = 0; i < COUNT; i++) {
        positions[i * 3] = Math.random() * 2 - 1;
        positions[i * 3 + 1] = Math.random() * 2 - 1;
        positions[i * 3 + 2] = 0;
        seeds[i] = Math.random();
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
      const moteUniforms = { uTime: { value: 0 }, uScale: { value: renderer.getPixelRatio() } };
      const motes = new THREE.Points(
        geo,
        new THREE.ShaderMaterial({
          uniforms: moteUniforms,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          vertexShader: /* glsl */ `
            attribute float aSeed;
            uniform float uTime;
            uniform float uScale;
            varying float vAlpha;
            void main() {
              vec3 p = position;
              float t = uTime * (0.012 + aSeed * 0.018);
              p.y = mod(p.y + 1.0 + t, 2.0) - 1.0;
              p.x += sin(uTime * 0.25 + aSeed * 40.0) * 0.03;
              // brighter inside the light, near the top left
              float lit = smoothstep(1.6, 0.0, length(vec2(p.x + 1.1, p.y - 1.2)));
              vAlpha = (0.25 + aSeed * 0.55) * (0.35 + lit) * smoothstep(1.0, 0.75, abs(p.y));
              gl_PointSize = (1.5 + aSeed * 3.5) * uScale;
              gl_Position = vec4(p.xy, 0.0, 1.0);
            }
          `,
          fragmentShader: /* glsl */ `
            precision mediump float;
            varying float vAlpha;
            void main() {
              float d = length(gl_PointCoord - 0.5);
              float a = smoothstep(0.5, 0.0, d) * vAlpha;
              gl_FragColor = vec4(1.0, 0.88, 0.62, a);
            }
          `,
        })
      );
      scene.add(motes);

      const resize = () => {
        const w = host.clientWidth || 1;
        const h = host.clientHeight || 1;
        renderer.setSize(w, h, false);
        rayUniforms.uAspect.value = w / h;
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(host);

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let visible = true;
      let raf = 0;
      const start = performance.now();

      const draw = () => {
        const t = (performance.now() - start) / 1000 + 20;
        rayUniforms.uTime.value = t;
        moteUniforms.uTime.value = t;
        renderer.render(scene, camera);
      };
      const loop = () => {
        raf = 0;
        if (!visible || document.hidden) return;
        draw();
        raf = requestAnimationFrame(loop);
      };
      const wake = () => {
        if (!reduced && !raf && visible && !document.hidden) raf = requestAnimationFrame(loop);
      };

      const io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        wake();
      });
      io.observe(host);
      document.addEventListener('visibilitychange', wake);

      draw();
      wake();
      host.dataset.ready = 'true';

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        document.removeEventListener('visibilitychange', wake);
        geo.dispose();
        (motes.material as import('three').Material).dispose();
        rays.geometry.dispose();
        (rays.material as import('three').Material).dispose();
        renderer.dispose();
        canvas.remove();
      };
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      style={{
        background:
          'radial-gradient(120% 90% at 0% 0%, rgba(230,190,90,0.28) 0%, rgba(230,190,90,0.08) 40%, transparent 70%)',
      }}
    />
  );
}
