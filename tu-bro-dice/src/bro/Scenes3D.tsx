import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {useVideoConfig} from 'remotion';
import {Ball, Bottle, Box, Croqueta, Cyl, Fish, Person, PhoneObj, Plant, Room, Sign} from './Toys';

type V3 = [number, number, number];
export type SceneProps = {t: number; p: number; dur: number};

const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

const CamRig: React.FC<{from: V3; to: V3; look: V3; lookTo?: V3; fov: number; p: number; t: number; shake: number}> = ({
  from,
  to,
  look,
  lookTo,
  fov,
  p,
  t,
  shake,
}) => {
  const {camera} = useThree();
  const k = ease(clamp(p));
  const pos = lerp3(from, to, k);
  const lk = lookTo ? lerp3(look, lookTo, k) : look;
  const sx = Math.sin(t * 13.1) * shake + Math.sin(t * 7.3) * shake * 0.6;
  const sy = Math.cos(t * 11.7) * shake;
  camera.position.set(pos[0] + sx, pos[1] + sy, pos[2]);
  camera.lookAt(lk[0], lk[1], lk[2]);
  (camera as any).fov = fov;
  camera.updateProjectionMatrix();
  return null;
};

export const Stage: React.FC<{
  bg: string;
  from: V3;
  to: V3;
  look: V3;
  lookTo?: V3;
  fov?: number;
  shake?: number;
  amb?: number;
  sun?: number;
  sp: SceneProps;
  children: React.ReactNode;
}> = ({bg, from, to, look, lookTo, fov = 40, shake = 0.02, amb = 1.4, sun = 2.2, sp, children}) => {
  const {width, height} = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} linear={false} gl={{antialias: true}} style={{background: bg}}>
      <color attach="background" args={[bg]} />
      <ambientLight intensity={amb} />
      <hemisphereLight args={['#ffffff', '#555566', 0.6]} />
      <directionalLight position={[4, 8, 6]} intensity={sun} />
      <CamRig from={from} to={to} look={look} lookTo={lookTo} fov={fov} p={sp.p} t={sp.t} shake={shake} />
      {children}
    </ThreeCanvas>
  );
};

const txt = (ctx: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, color: string, weight = '900') => {
  ctx.font = `italic ${weight} ${size}px Inter, Arial`;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
};

// 1. Sales de la ducha
export const ShowerScene: React.FC<SceneProps> = (sp) => {
  const {t, p} = sp;
  return (
    <Stage sp={sp} bg="#bfe6f2" from={[0.6, 2.2, 6.5]} to={[-0.2, 2.0, 4.4]} look={[0, 1.6, 0]}>
      <Room wall="#cfeef5" floor="#9fc7d4" />
      {/* tiles */}
      {Array.from({length: 6}).map((_, i) => (
        <Box key={i} p={[-6 + i * 2.4, 3, -3.94]} s={[0.05, 6, 0.02]} c="#a8d6e2" />
      ))}
      <Box p={[-2, 0.1, -2]} s={[2.4, 0.2, 2.4]} c="#ffffff" />
      <Box p={[-0.8, 2.4, -1.4]} s={[0.05, 3.8, 1.6]} c="#ffd166" />
      <Cyl p={[-2, 3.8, -2]} rt={0.2} rb={0.3} h={0.2} c="#aaaaaa" />
      {Array.from({length: 9}).map((_, i) => {
        const y = ((t * 0.8 + i * 0.37) % 3) + 0.5;
        return <Ball key={i} p={[-2 + Math.sin(i * 2.1) * 0.9, y, -1.8 + Math.cos(i) * 0.6]} r={0.35 + (i % 3) * 0.1} c="#ffffff" seg={8} />;
      })}
      <Person who="you" towel expr="neutral" t={t} p={[-1 + ease(clamp(p * 1.3)) * 1.1, 0, 0]} ry={0.25} />
    </Stage>
  );
};

// Burofax
export const BurofaxScene: React.FC<SceneProps> = (sp) => {
  const {t} = sp;
  const y = Math.max(1.5, 5 - t * t * 9);
  return (
    <Stage sp={sp} bg="#3b1a1a" from={[0, 2.1, 4.2]} to={[0, 1.9, 3.0]} look={[0, 1.6, 0]} shake={y <= 1.51 ? 0.05 : 0.015} amb={1.0}>
      <Box p={[0, -0.05, 0]} s={[12, 0.1, 12]} c="#5a2a2a" />
      <Person who="you" towel expr="shock" sweat t={t} pose="armsUp" />
      <group position={[0.55, y, 1.0]} rotation={[y > 1.51 ? -0.9 : -0.15, 0, 0.18]}>
        <Box s={[1.3, 0.85, 0.04]} c="#fdfbf3" />
        <Sign
          id="burofax"
          p={[0, 0, 0.03]}
          w={1.2}
          h={0.4}
          draw={(ctx, W, H) => {
            ctx.strokeStyle = '#d62828';
            ctx.lineWidth = 12;
            ctx.strokeRect(8, 8, W - 16, H - 16);
            txt(ctx, 'BUROFAX', W / 2, H / 2 + 4, 110, '#d62828');
          }}
        />
      </group>
    </Stage>
  );
};

// Centralita en rebajas
export const CentralitaScene: React.FC<SceneProps> = (sp) => {
  const {t} = sp;
  return (
    <Stage sp={sp} bg="#f4e3c3" from={[2.8, 2.6, 5.2]} to={[-1.2, 2.3, 4.6]} look={[0, 1.8, 0]}>
      <Room wall="#f0dcb8" floor="#8f7a5a" />
      <Sign
        id="rebajas"
        p={[0, 3.0, -3.9]}
        w={3.6}
        h={1.2}
        glow
        draw={(ctx, W, H) => {
          ctx.fillStyle = '#ffd400';
          ctx.fillRect(0, 0, W, H);
          txt(ctx, 'REBAJAS -70%', W / 2, H / 2 + 4, 92, '#d62828');
        }}
      />
      <Box p={[0, 0.85, 0.7]} s={[3.6, 0.12, 1.2]} c="#7a5236" />
      <Box p={[-1.6, 0.4, 0.7]} s={[0.12, 0.8, 1.1]} c="#6a4530" />
      <Box p={[1.6, 0.4, 0.7]} s={[0.12, 0.8, 1.1]} c="#6a4530" />
      {Array.from({length: 7}).map((_, i) => {
        const jump = Math.abs(Math.sin(t * 22 + i * 1.7)) * 0.08;
        return (
          <group key={i} position={[-1.5 + i * 0.5, 0.98 + jump, 1.0]} rotation={[0, 0, Math.sin(t * 30 + i) * 0.15]}>
            <Box s={[0.36, 0.14, 0.28]} c={i % 2 ? '#222' : '#d62828'} />
            <Box p={[0, 0.12, 0]} s={[0.4, 0.08, 0.1]} c="#333" />
          </group>
        );
      })}
      <Person who="bro" pose="typing" expr="worried" sweat t={t} p={[0, 0, -0.2]} />
      <mesh position={[0, 2.3, -0.2]} rotation={[0, 0, 0]}>
        <torusGeometry args={[0.6, 0.04, 4, 16, Math.PI]} />
        <meshLambertMaterial color="#222" flatShading />
      </mesh>
      <Ball p={[0.33, 1.6, 0.35]} r={0.05} c="#222" seg={6} />
    </Stage>
  );
};

// Se ha muerto alguien
export const MuertoScene: React.FC<SceneProps> = (sp) => {
  const {t, p} = sp;
  const a = 0.6 - p * 1.1;
  return (
    <Stage sp={sp} bg="#120a14" from={[Math.sin(a) * 4.5, 1.6, Math.cos(a) * 4.5]} to={[Math.sin(a - 0.6) * 3.6, 1.8, Math.cos(a - 0.6) * 3.6]} look={[0, 1.5, 0]} amb={0.5} sun={0.9}>
      <pointLight position={[0, 4, 1]} color="#ff3030" intensity={30} />
      <Box p={[0, -0.05, 0]} s={[12, 0.1, 12]} c="#2a1520" />
      <Person who="you" expr="shock" pose="armsUp" sweat t={t} lookUp={0.25} />
      {[-1.4, 1.4].map((x) => (
        <group key={x} position={[x, 0, 0.6]}>
          <Cyl p={[0, 0.4, 0]} rt={0.1} rb={0.1} h={0.8} c="#f3ead0" />
          <Ball p={[0, 0.9 + Math.sin(t * 20 + x) * 0.02, 0]} r={0.08} s={[1, 1.6, 1]} c="#ffb000" e="#ff8800" seg={6} />
        </group>
      ))}
    </Stage>
  );
};

// O peor: se ha enterado
export const EnteradoScene: React.FC<SceneProps> = (sp) => {
  const {t} = sp;
  return (
    <Stage sp={sp} bg="#1a0606" from={[0, 1.9, 5.5]} to={[0, 1.95, 2.6]} look={[0, 1.7, 0]} amb={0.7} sun={1.6} shake={0.01}>
      <pointLight position={[-2, 2, 1]} color="#ff2a2a" intensity={25} />
      <Box p={[0, -0.05, 0]} s={[12, 0.1, 12]} c="#2a0a0a" />
      <Person who="bro" expr="angry" t={t} pose="idle" />
      {t > 0.5 && <Ball p={[0.9, 2.6, 0]} r={0.12} c="#ff2a2a" e="#aa0000" seg={4} />}
      {t > 0.6 && <Ball p={[1.1, 2.75, 0]} r={0.12} c="#ff2a2a" e="#aa0000" seg={4} />}
    </Stage>
  );
};

const Tree: React.FC<{p: V3}> = ({p}) => (
  <group position={p}>
    <Cyl p={[0, 0.25, 0]} rt={0.12} rb={0.14} h={0.5} c="#6a4530" />
    {[0, 1, 2].map((i) => (
      <mesh key={i} position={[0, 0.9 + i * 0.6, 0]}>
        <coneGeometry args={[1.0 - i * 0.25, 1.0, 8]} />
        <meshLambertMaterial color="#1f7a3a" flatShading />
      </mesh>
    ))}
    {Array.from({length: 10}).map((_, i) => (
      <Ball key={i} p={[Math.cos(i * 2.4) * (0.75 - (i % 3) * 0.2), 0.7 + (i % 3) * 0.6, Math.sin(i * 2.4) * (0.75 - (i % 3) * 0.2)]} r={0.08} c={['#d62828', '#ffd400', '#3a7bd5'][i % 3]} e="#331100" seg={6} />
    ))}
    <mesh position={[0, 2.6, 0]}>
      <octahedronGeometry args={[0.18]} />
      <meshBasicMaterial color="#ffd400" />
    </mesh>
  </group>
);

// Audio de 4 minutos, como tu abuela en Nochebuena
export const AbuelaScene: React.FC<SceneProps> = (sp) => {
  const {t} = sp;
  return (
    <Stage sp={sp} bg="#2b1d3a" from={[-2.5, 2.2, 5]} to={[1.5, 2.0, 4.2]} look={[0, 1.5, 0]} amb={1.1}>
      <Room wall="#5a3550" floor="#7a5236" />
      <Tree p={[-2, 0, -1.6]} />
      <Box p={[2.5, 0.5, -1.5]} s={[0.7, 0.7, 0.7]} c="#d62828" />
      <Box p={[2.5, 0.5, -1.5]} s={[0.15, 0.72, 0.72]} c="#ffd400" />
      <Box p={[1.8, 0.3, -1.2]} s={[0.5, 0.5, 0.5]} c="#3a7bd5" />
      <Person who="you" santa expr="shock" pose="phoneFront" t={t} p={[Math.sin(t * 2.5) * 0.8, 0, 0]} ry={Math.cos(t * 2.5) * 0.6} handProp={<PhoneObj r={[Math.PI / 2, 0, 0]} p={[0, -0.05, 0]} s={0.9} />} />
    </Stage>
  );
};

// Lo confiesas todo
export const ConfiesaScene: React.FC<SceneProps> = (sp) => {
  const {t} = sp;
  return (
    <Stage sp={sp} bg="#0d0d14" from={[0, 0.9, 4.6]} to={[0.4, 1.2, 3.1]} look={[0, 1.6, 0]} amb={0.35} sun={0.4}>
      <spotLight position={[0, 6, 1]} angle={0.35} penumbra={0.5} intensity={120} color="#fff3d0" />
      <Box p={[0, -0.05, 0]} s={[12, 0.1, 12]} c="#333344" />
      <Person who="you" expr="worried" pose="pray" sweat t={t} p={[0, -0.25, 0]} />
    </Stage>
  );
};

const LivingRoom: React.FC<{tvDraw: (ctx: CanvasRenderingContext2D, W: number, H: number) => void; tvId: string; t: number; expr: any}> = ({tvDraw, tvId, t, expr}) => (
  <>
    <Room wall="#d9c7e8" floor="#8a6a4a" />
    <Box p={[0, 0.5, -3.5]} s={[3, 1, 0.8]} c="#4a3426" />
    <Box p={[0, 2.1, -3.6]} s={[3.6, 2.1, 0.15]} c="#111" />
    <Sign id={tvId} p={[0, 2.1, -3.51]} w={3.4} h={1.9} glow draw={tvDraw} />
    {/* sofa */}
    <Box p={[0, 0.4, 1.4]} s={[3, 0.5, 1.2]} c="#3a6ea5" />
    <Box p={[0, 1.0, 2.0]} s={[3, 1.0, 0.3]} c="#2f5f90" />
    <Person who="you" sitting expr={expr} pose="idle" t={t} p={[0, 0.2, 1.4]} ry={Math.PI} />
  </>
);

export const NetflixAScene: React.FC<SceneProps> = (sp) => (
  <Stage sp={sp} bg="#d9c7e8" from={[2.5, 3.2, 6.5]} to={[1.4, 2.9, 5.0]} look={[0, 2.0, -3]}>
    <group rotation={[0, Math.PI, 0]} position={[0, 0, 0]}>
      <group rotation={[0, Math.PI, 0]}>
        <LivingRoom
          t={sp.t}
          expr="neutral"
          tvId="profiles"
          tvDraw={(ctx, W, H) => {
            ctx.fillStyle = '#141414';
            ctx.fillRect(0, 0, W, H);
            txt(ctx, '¿Quién está viendo?', W / 2, 50, 40, '#fff', '700');
            const cols = ['#d62828', '#3a7bd5', '#2a9d8f'];
            ['BRO', 'Niños', 'Invitado'].forEach((n, i) => {
              const x = W / 2 + (i - 1) * 150;
              ctx.fillStyle = cols[i];
              ctx.fillRect(x - 55, 100, 110, 110);
              if (i === 0) {
                ctx.strokeStyle = '#fff';
                ctx.lineWidth = 8;
                ctx.strokeRect(x - 59, 96, 118, 118);
              }
              txt(ctx, n, x, 245, 30, '#ddd', '700');
            });
          }}
        />
      </group>
    </group>
  </Stage>
);

export const NetflixBScene: React.FC<SceneProps> = (sp) => (
  <Stage sp={sp} bg="#d9c7e8" from={[0.3, 2.7, 3.4]} to={[0.1, 2.4, 2.0]} look={[0, 2.1, -3.6]} fov={45}>
    <LivingRoom
      t={sp.t}
      expr="happy"
      tvId="turca"
      tvDraw={(ctx, W, H) => {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, '#ff7aa8');
        g.addColorStop(1, '#7a1040');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
        // two lovers
        ctx.fillStyle = '#f2c9a5';
        ctx.beginPath();
        ctx.arc(W / 2 - 70, 140, 45, 0, 7);
        ctx.arc(W / 2 + 70, 140, 45, 0, 7);
        ctx.fill();
        ctx.fillStyle = '#111';
        ctx.fillRect(W / 2 - 95, 155, 50, 10);
        ctx.fillStyle = '#ff1744';
        txt(ctx, '♥', W / 2, 95, 80, '#ff1744');
        txt(ctx, 'AMOR EN ESTAMBUL', W / 2, 230, 40, '#fff');
        txt(ctx, 'Capítulo 214', W / 2, 268, 24, '#ffe', '600');
      }}
    />
  </Stage>
);

// Gasolinera
export const GasScene: React.FC<SceneProps> = (sp) => {
  const {t} = sp;
  return (
    <Stage sp={sp} bg="#8fd0ff" from={[4.5, 2.4, 6]} to={[1.5, 2.1, 4.6]} look={[0, 1.2, 0]}>
      <Box p={[0, -0.05, 0]} s={[30, 0.1, 30]} c="#8a8a8a" />
      <Box p={[0, 4.2, -0.5]} s={[8, 0.4, 5]} c="#ffffff" />
      <Box p={[0, 3.95, -0.5]} s={[8.05, 0.12, 5.05]} c="#d62828" />
      <Cyl p={[-3, 2, -2]} rt={0.15} rb={0.15} h={4} c="#ddd" />
      <Cyl p={[3, 2, -2]} rt={0.15} rb={0.15} h={4} c="#ddd" />
      <Box p={[-1.6, 0.9, -1]} s={[0.8, 1.8, 0.6]} c="#d62828" />
      <Sign id="gasolina" p={[-1.6, 1.35, -0.69]} w={0.7} h={0.5} glow draw={(ctx, W, H) => {
        ctx.fillStyle = '#111';
        ctx.fillRect(0, 0, W, H);
        txt(ctx, '40,00 €', W / 2, H / 2, 120, '#3cff6e', '800');
      }} />
      {/* car */}
      <group position={[1.6, 0, -0.6]} rotation={[0, -0.2, 0]}>
        <Box p={[0, 0.6, 0]} s={[1.8, 0.6, 3]} c="#ffd400" />
        <Box p={[0, 1.15, -0.2]} s={[1.6, 0.55, 1.6]} c="#ffd400" />
        <Box p={[0, 1.15, 0.62]} s={[1.5, 0.45, 0.02]} c="#9fd8ff" />
        {[[-0.9, 1], [0.9, 1], [-0.9, -1], [0.9, -1]].map(([x, z], i) => (
          <Cyl key={i} p={[x, 0.32, z]} r={[0, 0, Math.PI / 2]} rt={0.32} rb={0.32} h={0.2} c="#222" />
        ))}
      </group>
      <Person who="you" expr="happy" pose="pour" t={t} p={[0, 0, 0.6]} ry={0.6} handProp={<Box s={[0.12, 0.35, 0.12]} c="#222" />} />
      {[0, 1, 2].map((i) => {
        const k = (t * 1.2 + i * 0.33) % 1;
        return (
          <group key={i} position={[-0.8 + k * 0.3, 2.6 + k * 1.2, 0.6]} scale={0.5 + k * 0.3}>
            <Sign id="euro" w={0.5} h={0.5} glow draw={(ctx, W, H) => {
              ctx.fillStyle = '#ffd400';
              ctx.beginPath();
              ctx.arc(W / 2, H / 2, W / 2 - 4, 0, 7);
              ctx.fill();
              txt(ctx, '€', W / 2, H / 2 + 10, 360, '#a07800');
            }} />
          </group>
        );
      })}
    </Stage>
  );
};

// Él ha dejado de fumar
export const FumarScene: React.FC<SceneProps> = (sp) => {
  const {t} = sp;
  return (
    <Stage sp={sp} bg="#30384a" from={[-2.5, 2.0, 4.5]} to={[-1.0, 2.0, 3.0]} look={[0.3, 1.7, 0]} amb={1.0}>
      <Box p={[0, -0.05, 0]} s={[12, 0.1, 12]} c="#4a5060" />
      <Box p={[1.5, 2, -0.5]} s={[1, 4, 3]} c="#8a7a6a" />
      <Box p={[-2, 2, -2.5]} s={[5, 4, 0.2]} c="#6a5f55" />
      <Person who="bro" expr="guilty" pose="smoke" t={t} p={[0.3, 0, 0]} ry={-0.4}
        handProp={<group rotation={[0, 0, 0]}><Cyl p={[0, -0.05, 0.12]} r={[Math.PI / 2, 0, 0]} rt={0.025} rb={0.025} h={0.3} c="#ffffff" /><Ball p={[0, -0.05, 0.28]} r={0.03} c="#ff5a00" e="#ff3000" seg={5} /></group>}
      />
      {Array.from({length: 7}).map((_, i) => {
        const k = (t * 0.7 + i / 7) % 1;
        return <Ball key={i} p={[0.2 + Math.sin(k * 6 + i) * 0.25, 2.0 + k * 2.2, 0.6]} r={0.12 + k * 0.35} c="#d8d8d8" seg={6} />;
      })}
    </Stage>
  );
};

// La planta
export const PlantaScene: React.FC<SceneProps> = (sp) => {
  const {t, p} = sp;
  return (
    <Stage sp={sp} bg="#cbbfa8" from={[0.5, 1.3, 3.6]} to={[1.6, 1.9, 4.6]} look={[-0.4, 0.9, 0]} amb={1.0}>
      <Room wall="#d8ccb4" floor="#9a8060" />
      <Plant p={[-0.6, 0, 0.3]} dead={0.6 + p * 0.4} />
      {t > 0.4 && <Ball p={[-0.2, 0.06, 0.9]} r={0.16} s={[1, 0.2, 1.6]} c="#9b8a3a" seg={6} />}
      <Person who="you" expr="guilty" pose="idle" t={t} p={[1.0, 0, -0.3]} ry={-0.5} sweat />
    </Stage>
  );
};

export const AquariusScene: React.FC<SceneProps> = (sp) => {
  const {t, p} = sp;
  return (
    <Stage sp={sp} bg="#cbbfa8" from={[3.4, 2.6, 4.2]} to={[2.4, 2.3, 3.4]} look={[-0.2, 1.0, 0]} amb={1.0}>
      <Room wall="#d8ccb4" floor="#9a8060" />
      <Plant p={[-0.6, 0, 0.3]} dead={0.2 + p * 0.5} />
      <Person who="you" expr="happy" pose="pour" t={t} p={[0.5, 0, 0.0]} ry={-1.0}
        handProp={<Bottle p={[0, -0.1, 0.1]} r={[0, 0, -2.0]} />} />
      {/* stream */}
      <Cyl p={[-0.45, 0.95, 0.45]} rt={0.03} rb={0.04} h={0.6} c="#ffe066" />
      {Array.from({length: 4}).map((_, i) => (
        <Ball key={i} p={[-0.55 + Math.sin(t * 10 + i) * 0.1, 0.68, 0.35 + i * 0.05]} r={0.04} c="#ffe066" seg={5} />
      ))}
    </Stage>
  );
};

// Tu tío escribiendo con un dedo
export const TioScene: React.FC<SceneProps> = (sp) => {
  const {t} = sp;
  const poke = Math.max(0, Math.sin(t * 3));
  return (
    <Stage sp={sp} bg="#efe3cf" from={[-2.2, 2.4, 4.2]} to={[0.8, 2.2, 3.0]} look={[0, 1.3, 0]}>
      <Room wall="#e7d6b8" floor="#7a5f42" />
      <Box p={[0, 0.8, 0.9]} s={[2, 0.1, 1.2]} c="#8a5a3a" />
      <Box p={[0, 0.4, 0.9]} s={[0.15, 0.8, 0.15]} c="#6a4530" />
      <group position={[0, 0.9, 0.95]} rotation={[-Math.PI / 2 + 0.3, 0, 0]}>
        <Box s={[0.6, 1.1, 0.06]} c="#1b1b1f" />
        <Box p={[0, 0, 0.035]} s={[0.52, 0.98, 0.01]} c="#ece5dd" e="#333" />
      </group>
      <Person who="tio" sitting expr="neutral" pose="typing" t={t} p={[0, 0.25, -0.2]} lookUp={-0.35}
        handProp={<Cyl p={[0, -0.1 - poke * 0.08, 0]} rt={0.04} rb={0.04} h={0.18} c="#e8b896" />} />
      {/* clock */}
      <group position={[1.8, 3.2, -3.9]}>
        <Cyl r={[Math.PI / 2, 0, 0]} rt={0.6} rb={0.6} h={0.08} c="#fff" seg={16} />
        <group position={[0, 0, 0.06]} rotation={[0, 0, -t * 6]}>
          <Box p={[0, 0.25, 0]} s={[0.05, 0.5, 0.02]} c="#111" />
        </group>
        <group position={[0, 0, 0.06]} rotation={[0, 0, -t * 0.6]}>
          <Box p={[0, 0.18, 0]} s={[0.07, 0.36, 0.02]} c="#111" />
        </group>
      </group>
    </Stage>
  );
};

// Bro escribiendo la reseña
export const ResenaScene: React.FC<SceneProps> = (sp) => {
  const {t} = sp;
  return (
    <Stage sp={sp} bg="#fff1d6" from={[3.5, 2.8, 5.8]} to={[-0.8, 2.6, 5.0]} look={[0, 1.5, 0]}>
      <Room wall="#ffe7b8" floor="#a07850" />
      <Box p={[0, 0.85, 0.9]} s={[2.6, 0.1, 1.3]} c="#ffffff" />
      <Box p={[-1.1, 0.4, 0.9]} s={[0.12, 0.8, 1.2]} c="#ddd" />
      <Box p={[1.1, 0.4, 0.9]} s={[0.12, 0.8, 1.2]} c="#ddd" />
      <Cyl p={[-0.75, 0.93, 1.0]} rt={0.4} rb={0.35} h={0.05} c="#f5f5f5" seg={14} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Croqueta key={i} p={[-0.85 + (i % 3) * 0.12, 1.02 + Math.floor(i / 3) * 0.12, 0.92 + (i % 2) * 0.12]} r={[0, i * 0.7, 0]} />
      ))}
      {/* laptop */}
      <group position={[0.5, 0.92, 1.0]} rotation={[0, -0.3, 0]}>
        <Box s={[0.9, 0.04, 0.6]} c="#cfcfd4" />
        <group position={[0, 0.3, -0.3]} rotation={[-0.2, 0, 0]}>
          <Box s={[0.9, 0.6, 0.03]} c="#cfcfd4" />
          <Sign id="resena" p={[0, 0, 0.02]} w={0.84} h={0.54} glow draw={(ctx, W, H) => {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, W, H);
            txt(ctx, 'RESEÑA', W / 2, 60, 54, '#111');
            txt(ctx, 'Croquetas de tu madre', W / 2, 130, 38, '#333', '700');
            txt(ctx, '★★★★★', W / 2, 220, 80, '#f5b400');
          }} />
        </group>
      </group>
      <Person who="bro" expr="happy" pose="typing" t={t} p={[0.2, 0, 0]} sitting />
      {[0, 1, 2, 3, 4].map((i) => {
        const y = 3.0 + Math.sin(t * 3 + i) * 0.1;
        const show = t > 0.25 + i * 0.12;
        return show ? (
          <mesh key={i} position={[-1.2 + i * 0.6, y, 0]} rotation={[0, t * 2 + i, 0]}>
            <octahedronGeometry args={[0.22]} />
            <meshBasicMaterial color="#ffc400" />
          </mesh>
        ) : null;
      })}
    </Stage>
  );
};

const Bedroom: React.FC = () => (
  <>
    <Room wall="#bcd3ea" floor="#8a6a4a" />
    <Box p={[0, 0.35, 0]} s={[2.2, 0.5, 3.4]} c="#6a4530" />
    <Box p={[0, 0.7, 0]} s={[2.1, 0.25, 3.3]} c="#ffffff" />
    <Box p={[0, 0.86, 0.4]} s={[2.15, 0.1, 2.4]} c="#3a7bd5" />
    <Box p={[0, 0.95, -1.1]} s={[1.2, 0.2, 0.6]} c="#f5f5f5" />
    <Box p={[0, 1.2, -1.7]} s={[2.2, 1.2, 0.15]} c="#6a4530" />
  </>
);

// Respiras
export const RespiraScene: React.FC<SceneProps> = (sp) => {
  const {t} = sp;
  const fall = ease(clamp(t / 0.45));
  return (
    <Stage sp={sp} bg="#bcd3ea" from={[3.2, 2.8, 3.2]} to={[2.6, 3.4, 2.4]} look={[0, 1, -0.3]}>
      <Bedroom />
      <group position={[0, 0.9, 1.25]} rotation={[-fall * Math.PI / 2, 0, 0]}>
        <Person who="you" expr="relief" t={t} pose="armsUp" p={[0, 0, 0]} />
      </group>
      {t > 0.4 && t < 0.8 && <Ball p={[0, 1.4, 0.4]} r={0.2 + (t - 0.4) * 0.8} c="#ffffff" seg={8} />}
    </Stage>
  );
};

// Como un pez devuelto al agua
export const PezScene: React.FC<SceneProps> = (sp) => {
  const {t, p} = sp;
  const x = -1.6 + p * 3;
  const y = 0.2 + Math.sin(clamp(p * 1.15) * Math.PI) * 2.4;
  const ang = Math.cos(clamp(p * 1.15) * Math.PI) * 0.9;
  const splash = p > 0.82;
  return (
    <Stage sp={sp} bg="#9fdcff" from={[0, 2.0, 8]} to={[0.8, 1.6, 6.5]} look={[0, 1.2, 0]}>
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[40, 40, 20, 20]} />
        <meshLambertMaterial color="#1e88e5" flatShading />
      </mesh>
      <Ball p={[6, 6, -10]} r={1.4} c="#ffe066" e="#ffaa00" />
      <Fish p={[x, y, 0]} r={[0, 0, ang]} s={0.9} />
      {splash &&
        Array.from({length: 10}).map((_, i) => {
          const k = (p - 0.82) * 6;
          const a = (i / 10) * Math.PI * 2;
          return <Ball key={i} p={[1.2 + Math.cos(a) * k, 0.1 + Math.sin(k * 2.5) * 0.8, Math.sin(a) * k * 0.5]} r={0.12} c="#e3f6ff" seg={5} />;
        })}
      {[0, 1, 2].map((i) => (
        <Ball key={i} p={[-5 + i * 4 + Math.sin(t + i) * 0.3, 4.5 + i * 0.3, -8]} r={0.9} s={[2, 0.8, 1]} c="#ffffff" />
      ))}
    </Stage>
  );
};

// Y entonces...
export const EntoncesScene: React.FC<SceneProps> = (sp) => {
  const {t} = sp;
  const buzz = t > 0.55 ? Math.sin(t * 80) * 0.04 : 0;
  return (
    <Stage sp={sp} bg="#bcd3ea" from={[1.6, 4.2, 1.6]} to={[0.4, 2.8, 0.9]} look={[0, 1.0, 0.2]} lookTo={[0, 1.0, 0.5]}>
      <Bedroom />
      <group position={[0, 0.9, 1.25]} rotation={[-Math.PI / 2, 0, 0]}>
        <Person who="you" expr={t > 0.55 ? 'shock' : 'relief'} t={t} pose="idle" />
      </group>
      <group position={[0.15 + buzz, 1.55, 0.35]} rotation={[-Math.PI / 2, 0, 0.3]}>
        <PhoneObj s={1.4} glow={t > 0.55 ? '#8fe3a6' : '#222'} />
      </group>
    </Stage>
  );
};
