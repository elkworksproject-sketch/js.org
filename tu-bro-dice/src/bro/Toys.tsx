import React, {useMemo} from 'react';
import * as THREE from 'three';

// ---------- helpers ----------
export const C = {
  skinYou: '#f2c9a5',
  skinBro: '#9a6440',
  skinTio: '#e8b896',
  hairBro: '#111111',
  hoodie: '#d62828',
  pants: '#7d7f86',
  pjA: '#2f5fb3',
  pjB: '#cfe0ff',
  black: '#111111',
};

const texCache = new Map<string, THREE.Texture>();
export const canvasTex = (
  key: string,
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
  repeat?: [number, number]
) => {
  const k = key + w + 'x' + h;
  if (texCache.has(k)) return texCache.get(k)!;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d')!;
  draw(ctx);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  texCache.set(k, t);
  return t;
};

export const stripes = () =>
  canvasTex(
    'pj',
    64,
    64,
    (ctx) => {
      ctx.fillStyle = C.pjB;
      ctx.fillRect(0, 0, 64, 64);
      ctx.fillStyle = C.pjA;
      ctx.fillRect(0, 0, 22, 64);
      ctx.fillRect(40, 0, 8, 64);
    },
    [4, 1]
  );

export const Mat: React.FC<{color?: string; map?: THREE.Texture; emissive?: string; opacity?: number}> = ({
  color = '#fff',
  map,
  emissive,
  opacity,
}) => (
  <meshLambertMaterial
    color={map ? '#ffffff' : color}
    map={map}
    flatShading
    emissive={emissive ?? '#000000'}
    transparent={opacity !== undefined}
    opacity={opacity ?? 1}
  />
);

type V3 = [number, number, number];

export const Box: React.FC<{p?: V3; s?: V3; r?: V3; c?: string; map?: THREE.Texture; e?: string}> = ({
  p = [0, 0, 0],
  s = [1, 1, 1],
  r = [0, 0, 0],
  c = '#fff',
  map,
  e,
}) => (
  <mesh position={p} rotation={r}>
    <boxGeometry args={s} />
    <Mat color={c} map={map} emissive={e} />
  </mesh>
);

export const Ball: React.FC<{p?: V3; r?: number; c?: string; s?: V3; seg?: number; e?: string}> = ({
  p = [0, 0, 0],
  r = 0.5,
  c = '#fff',
  s = [1, 1, 1],
  seg = 12,
  e,
}) => (
  <mesh position={p} scale={s}>
    <sphereGeometry args={[r, seg, Math.max(6, Math.round(seg * 0.7))]} />
    <Mat color={c} emissive={e} />
  </mesh>
);

export const Cyl: React.FC<{p?: V3; r?: V3; rt?: number; rb?: number; h?: number; c?: string; seg?: number; map?: THREE.Texture}> = ({
  p = [0, 0, 0],
  r = [0, 0, 0],
  rt = 0.5,
  rb = 0.5,
  h = 1,
  c = '#fff',
  seg = 10,
  map,
}) => (
  <mesh position={p} rotation={r}>
    <cylinderGeometry args={[rt, rb, h, seg]} />
    <Mat color={c} map={map} />
  </mesh>
);

// A flat textured sign (text drawn with canvas)
export const Sign: React.FC<{
  p?: V3;
  r?: V3;
  w: number;
  h: number;
  id: string;
  draw: (ctx: CanvasRenderingContext2D, W: number, H: number) => void;
  glow?: boolean;
}> = ({p = [0, 0, 0], r = [0, 0, 0], w, h, id, draw, glow}) => {
  const W = 512;
  const H = Math.round((512 * h) / w);
  const tex = canvasTex('sign-' + id, W, H, (ctx) => draw(ctx, W, H));
  return (
    <mesh position={p} rotation={r}>
      <planeGeometry args={[w, h]} />
      {glow ? <meshBasicMaterial map={tex} toneMapped={false} /> : <meshLambertMaterial map={tex} />}
    </mesh>
  );
};

// ---------- the dolls ----------
export type Who = 'you' | 'bro' | 'tio' | 'inmate';
export type Expr = 'neutral' | 'shock' | 'worried' | 'happy' | 'angry' | 'relief' | 'guilty';
export type Pose = 'idle' | 'phoneEar' | 'phoneFront' | 'pray' | 'armsUp' | 'typing' | 'pour' | 'hold' | 'smoke' | 'facepalm';

const ARMS: Record<Pose, {l: V3; r: V3}> = {
  idle: {l: [0, 0, -0.12], r: [0, 0, 0.12]},
  phoneEar: {l: [0, 0, -0.12], r: [0.3, 0, 2.9]},
  phoneFront: {l: [-1.1, 0, 0.35], r: [-1.1, 0, -0.35]},
  pray: {l: [-1.25, 0, 0.55], r: [-1.25, 0, -0.55]},
  armsUp: {l: [0, 0, -2.6], r: [0, 0, 2.6]},
  typing: {l: [-0.9, 0, 0.2], r: [-1.3, 0, -0.25]},
  pour: {l: [0, 0, -0.12], r: [-1.3, 0, 0.2]},
  hold: {l: [-1.0, 0, 0.3], r: [-1.0, 0, -0.3]},
  smoke: {l: [0, 0, -0.12], r: [-2.2, 0, -0.5]},
  facepalm: {l: [0, 0, -0.12], r: [-2.5, 0, -0.6]},
};

const Arm: React.FC<{side: 1 | -1; rot: V3; sleeve: string; sleeveMap?: THREE.Texture; skin: string; children?: React.ReactNode}> = ({
  side,
  rot,
  sleeve,
  sleeveMap,
  skin,
  children,
}) => (
  <group position={[0.46 * side, 1.25, 0]} rotation={rot}>
    <Cyl p={[0, -0.3, 0]} rt={0.11} rb={0.1} h={0.62} c={sleeve} map={sleeveMap} seg={8} />
    <Ball p={[0, -0.66, 0]} r={0.13} c={skin} seg={8} />
    <group position={[0, -0.72, 0]}>{children}</group>
  </group>
);

export const Person: React.FC<{
  who: Who;
  expr?: Expr;
  pose?: Pose;
  t?: number;
  p?: V3;
  ry?: number;
  scale?: number;
  sweat?: boolean;
  towel?: boolean;
  santa?: boolean;
  handProp?: React.ReactNode; // in right hand
  leftProp?: React.ReactNode;
  sitting?: boolean;
  lookUp?: number;
}> = ({who, expr = 'neutral', pose = 'idle', t = 0, p = [0, 0, 0], ry = 0, scale = 1, sweat, towel, santa, handProp, leftProp, sitting, lookUp = 0}) => {
  const pj = useMemo(() => stripes(), []);
  const skin = who === 'bro' ? C.skinBro : who === 'tio' ? C.skinTio : C.skinYou;
  const top = who === 'you' ? C.pjB : who === 'bro' ? C.hoodie : who === 'tio' ? '#c9b48a' : '#ff8a1e';
  const topMap = who === 'you' ? pj : undefined;
  const legs = who === 'you' ? C.pjB : who === 'bro' ? C.pants : who === 'tio' ? '#4a4a55' : '#ff8a1e';
  const legMap = who === 'you' ? pj : undefined;
  const bob = Math.sin(t * 6) * 0.02;
  const blink = (t * 1.3) % 3 < 0.08 ? 0.15 : 1;
  const a = ARMS[pose];
  const wob = Math.sin(t * 9) * 0.04;
  const ex = expr;
  const eyeS = ex === 'shock' ? 1.6 : ex === 'happy' || ex === 'relief' ? 1 : 1;
  return (
    <group position={p} rotation={[0, ry, 0]} scale={scale}>
      <group position={[0, bob + (sitting ? -0.45 : 0), 0]}>
        {/* legs */}
        {!sitting ? (
          <>
            <Cyl p={[-0.17, 0.32, 0]} rt={0.14} rb={0.13} h={0.64} c={legs} map={legMap} seg={8} />
            <Cyl p={[0.17, 0.32, 0]} rt={0.14} rb={0.13} h={0.64} c={legs} map={legMap} seg={8} />
          </>
        ) : (
          <>
            <Cyl p={[-0.17, 0.62, 0.3]} r={[Math.PI / 2, 0, 0]} rt={0.14} rb={0.13} h={0.64} c={legs} map={legMap} seg={8} />
            <Cyl p={[0.17, 0.62, 0.3]} r={[Math.PI / 2, 0, 0]} rt={0.14} rb={0.13} h={0.64} c={legs} map={legMap} seg={8} />
          </>
        )}
        {/* torso */}
        <Cyl p={[0, 0.97, 0]} rt={0.36} rb={0.43} h={0.76} c={top} map={topMap} seg={12} />
        {who === 'bro' && <Box p={[0, 0.88, 0.37]} s={[0.4, 0.18, 0.08]} c="#b01e1e" />}
        {/* arms */}
        <Arm side={-1} rot={[a.l[0] + (pose === 'typing' ? wob : 0), a.l[1], a.l[2]]} sleeve={top} sleeveMap={topMap} skin={skin}>
          {leftProp}
        </Arm>
        <Arm side={1} rot={[a.r[0] - (pose === 'typing' ? wob * 3 : 0), a.r[1], a.r[2]]} sleeve={top} sleeveMap={topMap} skin={skin}>
          {handProp}
        </Arm>
        {/* head */}
        <group position={[0, 1.86, 0]} rotation={[-lookUp, 0, ex === 'worried' ? Math.sin(t * 3) * 0.05 : 0]}>
          <Ball r={0.56} c={skin} seg={14} />
          {/* ears */}
          <Ball p={[-0.55, -0.02, 0]} r={0.1} c={skin} seg={6} />
          <Ball p={[0.55, -0.02, 0]} r={0.1} c={skin} seg={6} />
          {/* eyes */}
          <Ball p={[-0.19, 0.06, 0.5]} r={0.06} s={[eyeS, eyeS * blink, 1]} c={C.black} seg={8} />
          <Ball p={[0.19, 0.06, 0.5]} r={0.06} s={[eyeS, eyeS * blink, 1]} c={C.black} seg={8} />
          {/* brows */}
          {(ex === 'worried' || ex === 'guilty') && (
            <>
              <Box p={[-0.2, 0.22, 0.5]} s={[0.17, 0.035, 0.03]} r={[0, 0, 0.35]} c={C.black} />
              <Box p={[0.2, 0.22, 0.5]} s={[0.17, 0.035, 0.03]} r={[0, 0, -0.35]} c={C.black} />
            </>
          )}
          {ex === 'angry' && (
            <>
              <Box p={[-0.2, 0.2, 0.51]} s={[0.2, 0.05, 0.03]} r={[0, 0, -0.45]} c={C.black} />
              <Box p={[0.2, 0.2, 0.51]} s={[0.2, 0.05, 0.03]} r={[0, 0, 0.45]} c={C.black} />
            </>
          )}
          {ex === 'shock' && (
            <>
              <Box p={[-0.2, 0.28, 0.48]} s={[0.15, 0.035, 0.03]} c={C.black} />
              <Box p={[0.2, 0.28, 0.48]} s={[0.15, 0.035, 0.03]} c={C.black} />
            </>
          )}
          {/* mouth */}
          {ex === 'shock' ? (
            <Ball p={[0, -0.2, 0.5]} r={0.09} s={[0.9, 1.2 + Math.sin(t * 20) * 0.1, 0.4]} c="#3a1010" seg={10} />
          ) : ex === 'happy' || ex === 'relief' ? (
            <mesh position={[0, -0.15, 0.51]} rotation={[0, 0, Math.PI]}>
              <torusGeometry args={[0.13, 0.025, 4, 10, Math.PI]} />
              <Mat color={C.black} />
            </mesh>
          ) : ex === 'worried' || ex === 'guilty' ? (
            <mesh position={[0, -0.25, 0.5]}>
              <torusGeometry args={[0.1, 0.022, 4, 10, Math.PI]} />
              <Mat color={C.black} />
            </mesh>
          ) : ex === 'angry' ? (
            <Box p={[0, -0.2, 0.52]} s={[0.22, 0.04, 0.03]} r={[0, 0, 0.1]} c={C.black} />
          ) : (
            <Box p={[0, -0.2, 0.52]} s={[0.16, 0.035, 0.03]} c={C.black} />
          )}
          {ex === 'relief' && <Ball p={[0.3, -0.05, 0.45]} r={0.07} c="#ff9b9b" seg={6} />}
          {ex === 'relief' && <Ball p={[-0.3, -0.05, 0.45]} r={0.07} c="#ff9b9b" seg={6} />}
          {/* sweat */}
          {sweat && (
            <Ball p={[0.42, 0.2 - ((t * 0.6) % 0.4), 0.35]} r={0.07} s={[0.8, 1.3, 0.8]} c="#7fd3ff" e="#1a4d66" seg={6} />
          )}
          {/* hair */}
          {who === 'bro' &&
            Array.from({length: 26}).map((_, i) => {
              const th = (i / 26) * Math.PI * 2 * 3.1;
              const ph = 0.15 + (i % 7) * 0.13;
              return (
                <Ball
                  key={i}
                  p={[Math.cos(th) * Math.sin(ph) * 0.56, Math.cos(ph) * 0.56 + 0.04, Math.sin(th) * Math.sin(ph) * 0.56 - 0.04]}
                  r={0.16}
                  c={C.hairBro}
                  seg={6}
                />
              );
            })}
          {who === 'tio' && (
            <>
              <Ball p={[-0.48, 0.15, -0.1]} r={0.2} c="#cfcfcf" seg={6} />
              <Ball p={[0.48, 0.15, -0.1]} r={0.2} c="#cfcfcf" seg={6} />
              <Ball p={[0, 0.2, -0.45]} r={0.25} c="#cfcfcf" seg={6} />
              <Box p={[0, -0.1, 0.53]} s={[0.3, 0.08, 0.06]} c="#3b2a20" />
              <Box p={[-0.19, 0.06, 0.54]} s={[0.2, 0.15, 0.02]} c="#333" />
              <Box p={[0.19, 0.06, 0.54]} s={[0.2, 0.15, 0.02]} c="#333" />
            </>
          )}
          {towel && (
            <group position={[0, 0.42, -0.05]}>
              <Ball r={0.45} s={[1.15, 0.55, 1.1]} c="#f5f5f0" seg={10} />
              <Ball p={[0.05, 0.2, 0]} r={0.3} s={[1, 0.7, 1]} c="#ececE4" seg={8} />
            </group>
          )}
          {santa && (
            <group position={[0, 0.42, 0]} rotation={[0, 0, -0.25]}>
              <Cyl p={[0, -0.05, 0]} rt={0.5} rb={0.52} h={0.16} c="#ffffff" seg={12} />
              <mesh position={[0, 0.3, 0]}>
                <coneGeometry args={[0.45, 0.65, 10]} />
                <Mat color="#d62828" />
              </mesh>
              <Ball p={[0, 0.66, 0]} r={0.1} c="#fff" seg={6} />
            </group>
          )}
        </group>
      </group>
    </group>
  );
};

// ---------- objects ----------
export const PhoneObj: React.FC<{p?: V3; r?: V3; s?: number; glow?: string}> = ({p = [0, 0, 0], r = [0, 0, 0], s = 1, glow = '#8fe3a6'}) => (
  <group position={p} rotation={r} scale={s}>
    <Box s={[0.22, 0.42, 0.04]} c="#1b1b1f" />
    <Box p={[0, 0, 0.022]} s={[0.19, 0.37, 0.005]} c={glow} e={glow} />
  </group>
);

export const Room: React.FC<{wall?: string; floor?: string; w?: number}> = ({wall = '#e9d8c4', floor = '#b48a62', w = 14}) => (
  <group>
    <Box p={[0, -0.05, 0]} s={[w, 0.1, w]} c={floor} />
    <Box p={[0, 4, -4]} s={[w, 8, 0.1]} c={wall} />
    <Box p={[-w / 2, 4, 0]} s={[0.1, 8, w]} c={wall} />
    <Box p={[w / 2, 4, 0]} s={[0.1, 8, w]} c={wall} />
  </group>
);

export const Plant: React.FC<{p?: V3; dead?: number}> = ({p = [0, 0, 0], dead = 0}) => (
  <group position={p}>
    <Cyl p={[0, 0.3, 0]} rt={0.35} rb={0.25} h={0.6} c="#c0643a" />
    <Cyl p={[0, 0.62, 0]} rt={0.33} rb={0.33} h={0.04} c="#4a2f1e" />
    {[0, 1, 2, 3, 4].map((i) => {
      const ang = (i / 5) * Math.PI * 2;
      const droop = 0.3 + dead * 1.6;
      return (
        <group key={i} position={[0, 0.62, 0]} rotation={[Math.cos(ang) * droop, 0, Math.sin(ang) * droop]}>
          <Cyl p={[0, 0.35, 0]} rt={0.03} rb={0.04} h={0.7} c={dead > 0.5 ? '#7a6a2a' : '#3e8f3e'} seg={5} />
          <Ball p={[0, 0.75, 0]} r={0.16} s={[1, 0.4, 1.6]} c={dead > 0.5 ? '#9b8a3a' : '#4fb04f'} seg={6} />
        </group>
      );
    })}
  </group>
);

export const Bottle: React.FC<{p?: V3; r?: V3}> = ({p = [0, 0, 0], r = [0, 0, 0]}) => (
  <group position={p} rotation={r}>
    <Cyl p={[0, 0, 0]} rt={0.11} rb={0.11} h={0.55} c="#e9f3ff" />
    <Cyl p={[0, 0.02, 0]} rt={0.115} rb={0.115} h={0.22} c="#f7d21a" />
    <Cyl p={[0, 0.33, 0]} rt={0.05} rb={0.1} h={0.12} c="#e9f3ff" />
    <Cyl p={[0, 0.41, 0]} rt={0.05} rb={0.05} h={0.05} c="#1e5fbf" />
  </group>
);

export const Croqueta: React.FC<{p?: V3; r?: V3}> = ({p = [0, 0, 0], r = [0, 0, 0]}) => (
  <mesh position={p} rotation={[r[0], r[1], Math.PI / 2 + r[2]]}>
    <capsuleGeometry args={[0.08, 0.14, 3, 6]} />
    <Mat color="#c98a3a" />
  </mesh>
);

export const Fish: React.FC<{p?: V3; r?: V3; s?: number}> = ({p = [0, 0, 0], r = [0, 0, 0], s = 1}) => (
  <group position={p} rotation={r} scale={s}>
    <Ball r={0.5} s={[1.4, 0.8, 0.5]} c="#ff8c2a" seg={10} />
    <mesh position={[-0.85, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
      <coneGeometry args={[0.35, 0.5, 4]} />
      <Mat color="#ff6a00" />
    </mesh>
    <Ball p={[0.45, 0.12, 0.22]} r={0.06} c="#111" seg={6} />
    <Ball p={[0.45, 0.12, -0.22]} r={0.06} c="#111" seg={6} />
  </group>
);
