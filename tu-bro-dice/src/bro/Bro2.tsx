import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import lines from '../bro2_lines.json';
import {buildChunks, Subtitles, Line} from './Subs';
import {PhoneShot, Screen} from './PhoneUI';
import * as S from './Scenes3D';

export const BRO2_END = 50.8;

type Shot = {from: number; to: number} & (
  | {scene: React.FC<S.SceneProps>}
  | {screen: Screen; bg?: string; zoomTo?: number; focusY?: number; subY?: number}
);

const contesta = {from: 'bro' as const, text: 'Bro. Contesta.', time: '8:02', dot: true};

export const SHOTS: Shot[] = [
  {from: 0, to: 1.26, scene: S.ShowerScene},
  {from: 1.26, to: 2.96, screen: {kind: 'lock', calls: 14, callsAt: 0.05, clock: '8:03'}, bg: '#4a3a6e'},
  {from: 2.96, to: 4.6, screen: {kind: 'lock', calls: 14, clock: '8:03', banner: {title: 'Bro', text: 'Bro. Contesta.', at: 0.9}}, bg: '#4a3a6e', zoomTo: 1.25, focusY: 0.15},
  {from: 4.6, to: 7.08, screen: {kind: 'chat', msgs: [{...contesta, at: 0, dotAt: 6.04 - 4.6}]}, zoomTo: 1.55, focusY: 0.22},
  {from: 7.08, to: 9.04, scene: S.BurofaxScene},
  {from: 9.04, to: 10.48, screen: {kind: 'battery', clock: '8:03'}, bg: '#5a1010', zoomTo: 1.2},
  {from: 10.48, to: 11.94, screen: {kind: 'call', status: 'Llamando'}, zoomTo: 1.1},
  {from: 11.94, to: 12.74, screen: {kind: 'call', status: 'COMUNICANDO', red: true}, bg: '#6a1010', zoomTo: 1.3, focusY: 0.45},
  {from: 12.74, to: 15.18, scene: S.CentralitaScene},
  {from: 15.18, to: 16.42, scene: S.MuertoScene},
  {from: 16.42, to: 18.48, scene: S.EnteradoScene},
  {from: 18.48, to: 20.4, screen: {kind: 'chat', msgs: [contesta], recording: {from: 0.1, to: 1.9}}, zoomTo: 1.3, focusY: 0.9, subY: 260},
  {from: 20.4, to: 22.06, scene: S.AbuelaScene},
  {from: 22.06, to: 23.48, scene: S.ConfiesaScene},
  {from: 23.48, to: 24.98, scene: S.NetflixAScene},
  {from: 24.98, to: 26.94, scene: S.NetflixBScene},
  {from: 26.94, to: 29.3, scene: S.GasScene},
  {from: 29.3, to: 30.82, scene: S.FumarScene},
  {from: 30.82, to: 32.78, scene: S.PlantaScene},
  {from: 32.78, to: 34.24, scene: S.AquariusScene},
  {from: 34.24, to: 35.6, screen: {kind: 'chat', msgs: [contesta, {from: 'you', audio: '4:02', time: '8:05', checksBlueAt: 0.35}]}, zoomTo: 1.4, focusY: 0.3},
  {from: 35.6, to: 36.3, screen: {kind: 'chat', msgs: [contesta, {from: 'you', audio: '4:02', time: '8:05', checksBlueAt: 0}], typingAt: 0}, zoomTo: 1.35, focusY: 0.12},
  {from: 36.3, to: 38.9, scene: S.TioScene},
  {
    from: 38.9,
    to: 41.08,
    screen: {kind: 'chat', msgs: [contesta, {from: 'you', audio: '4:02', time: '8:05', checksBlueAt: 0}, {from: 'bro', text: '¿Croqueta lleva tilde?', time: '8:11', at: 0.6}], typingAt: undefined},
    zoomTo: 1.45,
    focusY: 0.38,
  },
  {from: 41.08, to: 43.7, scene: S.ResenaScene},
  {from: 43.7, to: 44.56, scene: S.RespiraScene},
  {from: 44.56, to: 46.34, scene: S.PezScene},
  {from: 46.34, to: 47.34, scene: S.EntoncesScene},
  {
    from: 47.34,
    to: BRO2_END,
    screen: {
      kind: 'chat',
      msgs: [
        {from: 'bro', text: '¿Croqueta lleva tilde?', time: '8:11'},
        {from: 'you', text: 'No bro jajaja', time: '8:12', checksBlueAt: 0},
        {from: 'bro', text: 'Bro. He escuchado el audio.', time: '8:14', at: 0.05, dot: true, dotAt: 1.65},
      ],
    },
    zoomTo: 1.6,
    focusY: 0.45,
  },
];

const chunks = buildChunks(lines as Line[]);

const ShotView: React.FC<{shot: Shot}> = ({shot}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const dur = shot.to - shot.from;
  if ('scene' in shot) {
    const Sc = shot.scene;
    return <Sc t={t} p={t / dur} dur={dur} />;
  }
  return <PhoneShot screen={shot.screen} t={t} dur={dur} bg={shot.bg} zoomTo={shot.zoomTo} focusY={shot.focusY} />;
};

export const Bro2: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  // quick white flash on each cut
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {SHOTS.map((s, i) => {
        const f0 = Math.round(s.from * fps);
        const f1 = Math.round(s.to * fps);
        return (
          <Sequence key={i} from={f0} durationInFrames={f1 - f0} layout="none">
            <AbsoluteFill>
              <ShotView shot={s} />
            </AbsoluteFill>
          </Sequence>
        );
      })}
      <Subtitles chunks={chunks} t={t} y={(() => {
        const cur = SHOTS.find((s) => t >= s.from && t < s.to);
        return cur && 'subY' in cur && cur.subY ? cur.subY : 1400;
      })()} />
      <Audio src={staticFile('bro2_mix.wav')} />
    </AbsoluteFill>
  );
};
