import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

/**
 * Lámpara "media luna" renderizada como animación ASCII 3D.
 * Se calcula con un z-buffer clásico (estilo donut.c): arco toroidal (la C),
 * esfera central, vástago y base. Gira con el tiempo y con el scroll.
 */

const W = 78;
const H = 40;
const SHADES = " .,:;~=+*#%@";

type Pt = { x: number; y: number; z: number; nx: number; ny: number; nz: number; warm: number };

function buildPoints(): Pt[] {
  const pts: Pt[] = [];

  // --- arco toroidal (la media luna) ---
  const R = 1.55; // radio del arco
  const r = 0.26; // grosor
  const gapStart = -0.55; // apertura de la C (hacia la derecha)
  const gapEnd = 0.55;
  for (let i = 0; i < 260; i++) {
    const th = (i / 260) * Math.PI * 2 - Math.PI;
    if (th > gapStart && th < gapEnd) continue;
    for (let j = 0; j < 26; j++) {
      const ph = (j / 26) * Math.PI * 2;
      const cx = Math.cos(th) * R;
      const cy = Math.sin(th) * R;
      const nx = Math.cos(th) * Math.cos(ph);
      const ny = Math.sin(th) * Math.cos(ph);
      const nz = Math.sin(ph);
      // la cara interior del arco es la que brilla
      const inner = -(nx * Math.cos(th) + ny * Math.sin(th));
      pts.push({
        x: cx + nx * r,
        y: cy + ny * r,
        z: nz * r,
        nx,
        ny,
        nz,
        warm: inner > 0.45 ? 1 : 0,
      });
    }
  }

  // --- esfera central iluminada ---
  const sr = 0.62;
  for (let i = 0; i < 46; i++) {
    const u = (i / 46) * Math.PI;
    for (let j = 0; j < 92; j++) {
      const v = (j / 92) * Math.PI * 2;
      const nx = Math.sin(u) * Math.cos(v);
      const ny = Math.cos(u);
      const nz = Math.sin(u) * Math.sin(v);
      pts.push({
        x: nx * sr,
        y: ny * sr - 0.35,
        z: nz * sr,
        nx,
        ny,
        nz,
        warm: 1,
      });
    }
  }

  // --- vástago ---
  for (let i = 0; i < 30; i++) {
    const y = -1.75 - (i / 30) * 0.75;
    for (let j = 0; j < 22; j++) {
      const v = (j / 22) * Math.PI * 2;
      const nx = Math.cos(v);
      const nz = Math.sin(v);
      pts.push({ x: nx * 0.14, y, z: nz * 0.14, nx, ny: 0, nz, warm: 0 });
    }
  }

  // --- base circular ---
  for (let i = 0; i < 26; i++) {
    const rad = 0.12 + (i / 26) * 0.95;
    for (let j = 0; j < 90; j++) {
      const v = (j / 90) * Math.PI * 2;
      pts.push({
        x: Math.cos(v) * rad,
        y: -2.55,
        z: Math.sin(v) * rad,
        nx: 0,
        ny: 1,
        nz: 0,
        warm: 0,
      });
    }
  }

  return pts;
}

const POINTS = buildPoints();

function render(angle: number, tilt: number) {
  const zbuf = new Float32Array(W * H);
  const chars = new Uint8Array(W * H);
  const warmth = new Uint8Array(W * H);

  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);

  const K1 = 62;
  const camZ = 7;

  // dirección de luz
  const lx = -0.35;
  const ly = 0.75;
  const lz = -0.55;

  for (const p of POINTS) {
    // rotación Y
    let x = p.x * ca + p.z * sa;
    let z = -p.x * sa + p.z * ca;
    let y = p.y;
    let nx = p.nx * ca + p.nz * sa;
    let nz = -p.nx * sa + p.nz * ca;
    let ny = p.ny;
    // inclinación X
    const y2 = y * ct - z * st;
    const z2 = y * st + z * ct;
    const ny2 = ny * ct - nz * st;
    const nz2 = ny * st + nz * ct;
    y = y2;
    z = z2;
    ny = ny2;
    nz = nz2;

    const d = z + camZ;
    if (d <= 0.1) continue;
    const ooz = 1 / d;
    const sx = Math.round(W / 2 + K1 * ooz * x * 2.05);
    const sy = Math.round(H / 2 - K1 * ooz * y);
    if (sx < 0 || sx >= W || sy < 0 || sy >= H) continue;
    const idx = sx + sy * W;
    if (ooz <= zbuf[idx]!) continue;

    let lum = nx * lx + ny * ly + nz * lz;
    lum = (lum + 1) / 2;
    let level = Math.round(lum * 6 + 1);
    if (p.warm) level = Math.min(SHADES.length - 1, level + 5);
    zbuf[idx] = ooz;
    chars[idx] = Math.max(1, Math.min(SHADES.length - 1, level));
    warmth[idx] = p.warm;
  }

  const rows: { text: string; warm: boolean }[][] = [];
  for (let y = 0; y < H; y++) {
    const row: { text: string; warm: boolean }[] = [];
    let cur = "";
    let curWarm = false;
    for (let x = 0; x < W; x++) {
      const i = x + y * W;
      const c = chars[i]!;
      const ch = c ? SHADES[c]! : " ";
      const w = !!warmth[i] && !!c;
      if (w !== curWarm) {
        if (cur) row.push({ text: cur, warm: curWarm });
        cur = "";
        curWarm = w;
      }
      cur += ch;
    }
    if (cur) row.push({ text: cur, warm: curWarm });
    rows.push(row);
  }
  return rows;
}

export default function AsciiLamp({ className }: { className?: string }) {
  const [frame, setFrame] = useState(() => render(0, 0.12));
  const raf = useRef(0);
  const scroll = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      scroll.current = max > 0 ? window.scrollY / max : 0;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    let last = 0;
    const loop = (t: number) => {
      raf.current = requestAnimationFrame(loop);
      if (t - last < 60) return; // ~16 fps, estética de terminal
      last = t;
      const p = scroll.current;
      setFrame(render(t * 0.00035 + p * Math.PI * 2.2, 0.1 + Math.sin(t * 0.0004) * 0.06 + p * 0.35));
    };
    raf.current = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf.current);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <pre
      aria-hidden="true"
      className={cn(
        "select-none whitespace-pre text-center font-mono text-[7px] leading-[7px] text-muted-foreground sm:text-[10px] sm:leading-[10px]",
        className
      )}
    >
      {frame.map((row, i) => (
        <span key={i}>
          {row.map((seg, j) => (
            <span key={j} className={seg.warm ? "text-c1" : undefined}>
              {seg.text}
            </span>
          ))}
          {"\n"}
        </span>
      ))}
    </pre>
  );
}
