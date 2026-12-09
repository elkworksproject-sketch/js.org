import React from 'react';
import {interpolate} from 'remotion';

export type Msg = {
  from: 'bro' | 'you';
  text?: string;
  time: string;
  at?: number; // seconds into shot when it appears
  dot?: boolean; // circle the final dot
  dotAt?: number;
  audio?: string; // duration label of an audio bubble
  checksBlueAt?: number;
};

export type Screen =
  | {kind: 'lock'; calls: number; callsAt?: number; banner?: {title: string; text: string; at: number}; clock: string}
  | {kind: 'chat'; msgs: Msg[]; status?: string; typingAt?: number; recording?: {from: number; to: number}}
  | {kind: 'battery'; clock: string}
  | {kind: 'call'; status: string; red?: boolean};

const W = 1080;
const H = 1920;
const PW = 720;
const PH = 1440;
const PL = (W - PW) / 2;
const PT = 110;

const font = 'Inter, "DejaVu Sans", Arial, sans-serif';

const Avatar: React.FC<{size: number}> = ({size}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size,
      background: '#9a6440',
      position: 'relative',
      overflow: 'hidden',
      flexShrink: 0,
      border: '3px solid rgba(255,255,255,0.6)',
    }}
  >
    {/* curly hair */}
    {Array.from({length: 7}).map((_, i) => (
      <div
        key={i}
        style={{
          position: 'absolute',
          width: size * 0.34,
          height: size * 0.34,
          borderRadius: size,
          background: '#111',
          left: size * (0.02 + i * 0.12),
          top: size * (i % 2 ? 0.0 : 0.06) - size * 0.08,
        }}
      />
    ))}
    <div style={{position: 'absolute', width: size * 0.09, height: size * 0.09, borderRadius: size, background: '#111', left: size * 0.32, top: size * 0.46}} />
    <div style={{position: 'absolute', width: size * 0.09, height: size * 0.09, borderRadius: size, background: '#111', left: size * 0.59, top: size * 0.46}} />
    <div style={{position: 'absolute', width: size * 0.5, height: size * 0.3, background: '#d62828', left: size * 0.25, top: size * 0.82, borderRadius: size * 0.1}} />
  </div>
);

const RedCircle: React.FC<{k: number}> = ({k}) => {
  const len = 260;
  return (
    <svg width={110} height={110} viewBox="0 0 110 110" style={{position: 'absolute', left: -42, top: -46, overflow: 'visible'}}>
      <ellipse
        cx={55}
        cy={58}
        rx={40}
        ry={36}
        fill="none"
        stroke="#e01515"
        strokeWidth={9}
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - k)}
        transform="rotate(-80 55 58)"
      />
    </svg>
  );
};

const Checks: React.FC<{blue: boolean}> = ({blue}) => (
  <span style={{color: blue ? '#34b7f1' : '#8a9a9a', fontWeight: 900, marginLeft: 8, letterSpacing: -10, fontSize: 30}}>✓✓</span>
);

const Bubble: React.FC<{m: Msg; t: number}> = ({m, t}) => {
  const at = m.at ?? -1;
  if (t < at) return null;
  const k = interpolate(t - at, [0, 0.18], [0, 1], {extrapolateRight: 'clamp'});
  const mine = m.from === 'you';
  const text = m.text ?? '';
  const dotK = m.dot && m.dotAt !== undefined ? interpolate(t - m.dotAt, [0, 0.35], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
  return (
    <div
      style={{
        alignSelf: mine ? 'flex-end' : 'flex-start',
        maxWidth: '80%',
        background: mine ? '#d9fdd3' : '#ffffff',
        borderRadius: 22,
        borderTopLeftRadius: mine ? 22 : 4,
        borderTopRightRadius: mine ? 4 : 22,
        padding: '16px 22px 12px',
        margin: '10px 18px',
        boxShadow: '0 2px 2px rgba(0,0,0,0.15)',
        transform: `scale(${0.6 + 0.4 * k})`,
        transformOrigin: mine ? 'right top' : 'left top',
        opacity: k,
        fontFamily: font,
      }}
    >
      {m.audio ? (
        <div style={{display: 'flex', alignItems: 'center', gap: 16, width: 470}}>
          <div style={{width: 0, height: 0, borderLeft: '30px solid #5f6b6b', borderTop: '18px solid transparent', borderBottom: '18px solid transparent'}} />
          <div style={{flex: 1, display: 'flex', alignItems: 'center', gap: 4, height: 50}}>
            {Array.from({length: 34}).map((_, i) => (
              <div key={i} style={{width: 6, borderRadius: 3, height: 8 + Math.abs(Math.sin(i * 1.7)) * 34, background: '#7a8a8a'}} />
            ))}
          </div>
          <Avatar size={70} />
        </div>
      ) : (
        <span style={{fontSize: 46, color: '#111', lineHeight: 1.25}}>
          {m.dot ? (
            <>
              {text.slice(0, -1)}
              <span style={{position: 'relative', display: 'inline-block'}}>
                .
                {dotK > 0 && <RedCircle k={dotK} />}
              </span>
            </>
          ) : (
            text
          )}
        </span>
      )}
      <div style={{textAlign: 'right', fontSize: 24, color: '#6b7b7b', marginTop: 4}}>
        {m.audio ? `${m.audio}   ` : ''}
        {m.time}
        {mine && <Checks blue={m.checksBlueAt !== undefined && t >= m.checksBlueAt} />}
      </div>
    </div>
  );
};

const StatusBar: React.FC<{clock: string; dark?: boolean; battery?: number}> = ({clock, dark, battery = 3}) => (
  <div style={{height: 60, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 40px', color: dark ? '#fff' : '#fff', fontSize: 30, fontWeight: 700, fontFamily: font}}>
    <span>{clock}</span>
    <span style={{display: 'flex', alignItems: 'center', gap: 8}}>
      <span style={{color: battery < 10 ? '#ff4040' : '#fff'}}>{battery}%</span>
      <span style={{width: 50, height: 24, border: '3px solid #fff', borderRadius: 6, position: 'relative', display: 'inline-block'}}>
        <span style={{position: 'absolute', left: 2, top: 2, bottom: 2, width: `${Math.max(6, battery)}%`, background: battery < 10 ? '#ff3030' : '#fff', borderRadius: 2}} />
      </span>
    </span>
  </div>
);

const ChatScreen: React.FC<{s: Extract<Screen, {kind: 'chat'}>; t: number}> = ({s, t}) => {
  const typing = s.typingAt !== undefined && t >= s.typingAt;
  const status = typing ? 'escribiendo...' : s.status ?? 'en línea';
  return (
    <div style={{position: 'absolute', inset: 0, background: '#efe7dd', display: 'flex', flexDirection: 'column'}}>
      <div style={{background: '#008069'}}>
        <StatusBar clock="8:03" />
        <div style={{height: 130, display: 'flex', alignItems: 'center', gap: 20, padding: '0 26px', color: '#fff', fontFamily: font}}>
          <span style={{fontSize: 50}}>←</span>
          <Avatar size={86} />
          <div>
            <div style={{fontSize: 44, fontWeight: 800}}>Bro</div>
            <div style={{fontSize: 28, opacity: 0.9, fontStyle: typing ? 'italic' : 'normal'}}>{status}</div>
          </div>
        </div>
      </div>
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          paddingTop: 20,
          backgroundImage: 'radial-gradient(rgba(0,0,0,0.05) 2px, transparent 2px)',
          backgroundSize: '40px 40px',
        }}
      >
        {s.msgs.map((m, i) => (
          <Bubble key={i} m={m} t={t} />
        ))}
        {typing && (
          <div style={{alignSelf: 'flex-start', background: '#fff', borderRadius: 22, padding: '20px 26px', margin: '10px 18px', display: 'flex', gap: 10}}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{width: 16, height: 16, borderRadius: 8, background: '#888', opacity: 0.4 + 0.6 * Math.abs(Math.sin(t * 6 - i))}} />
            ))}
          </div>
        )}
      </div>
      <div style={{height: 120, background: '#f0f0f0', display: 'flex', alignItems: 'center', padding: '0 20px', gap: 16}}>
        {s.recording && t >= s.recording.from ? (
          <>
            <div style={{width: 26, height: 26, borderRadius: 13, background: '#e01515', opacity: Math.sin(t * 10) > 0 ? 1 : 0.3}} />
            <div style={{flex: 1, fontSize: 40, fontFamily: font, color: '#333', fontVariantNumeric: 'tabular-nums'}}>
              {(() => {
                const sec = Math.min(242, Math.floor(Math.pow((t - s.recording!.from) / (s.recording!.to - s.recording!.from), 2) * 242));
                return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
              })()}
              <span style={{color: '#999', fontSize: 30}}>   ‹ Desliza para cancelar</span>
            </div>
          </>
        ) : (
          <div style={{flex: 1, height: 80, background: '#fff', borderRadius: 40, fontSize: 34, color: '#999', display: 'flex', alignItems: 'center', paddingLeft: 30, fontFamily: font}}>Mensaje</div>
        )}
        <div style={{width: 90, height: 90, borderRadius: 45, background: '#008069', color: '#fff', fontSize: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: s.recording && t >= s.recording.from ? 'scale(1.35)' : 'none'}}><div style={{width: 26, height: 44, borderRadius: 13, background: '#fff'}} /></div>
      </div>
    </div>
  );
};

const LockScreen: React.FC<{s: Extract<Screen, {kind: 'lock'}>; t: number}> = ({s, t}) => {
  const n = s.callsAt !== undefined ? Math.min(s.calls, Math.max(1, Math.floor((t - s.callsAt) * 14) + 1)) : s.calls;
  const bk = s.banner ? interpolate(t - s.banner.at, [0, 0.2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
  return (
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(160deg,#2b3a67,#6a3d6b 60%,#d06a5a)', fontFamily: font}}>
      <StatusBar clock={s.clock} />
      <div style={{textAlign: 'center', color: '#fff', fontSize: 190, fontWeight: 300, marginTop: 50}}>{s.clock}</div>
      <div style={{textAlign: 'center', color: '#fff', fontSize: 36, marginTop: -10}}>martes, 9 de diciembre</div>
      <div style={{position: 'absolute', left: 30, right: 30, top: 400}}>
        <div style={{textAlign: 'center', marginBottom: 26}}>
          <span style={{background: '#e01515', color: '#fff', fontWeight: 900, fontSize: 60, padding: '8px 34px', borderRadius: 50, fontStyle: 'italic'}}>{n} llamadas perdidas</span>
        </div>
        {Array.from({length: Math.min(n, 5)}).map((_, i) => (
          <div key={i} style={{background: 'rgba(255,255,255,0.85)', borderRadius: 28, padding: '18px 24px', marginBottom: 12, display: 'flex', gap: 18, alignItems: 'center', transform: `scale(${1 - i * 0.03})`}}>
            <div style={{width: 64, height: 64, borderRadius: 16, background: '#e01515', color: '#fff', fontSize: 38, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>✆</div>
            <div style={{flex: 1}}>
              <div style={{fontSize: 30, fontWeight: 800, color: '#111'}}>Llamada perdida</div>
              <div style={{fontSize: 30, color: '#333'}}>Bro {i === 0 ? `(${n})` : ''}</div>
            </div>
            <div style={{fontSize: 24, color: '#666'}}>ahora</div>
          </div>
        ))}
      </div>
      {s.banner && bk > 0 && (
        <div style={{position: 'absolute', left: 24, right: 24, top: 70 - (1 - bk) * 200, background: '#fff', borderRadius: 30, padding: '22px 26px', display: 'flex', gap: 20, alignItems: 'center', boxShadow: '0 10px 30px rgba(0,0,0,0.4)'}}>
          <div style={{width: 72, height: 72, borderRadius: 18, background: '#25d366', color: '#fff', fontSize: 44, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>✆</div>
          <div>
            <div style={{fontSize: 30, fontWeight: 800}}>{s.banner.title}</div>
            <div style={{fontSize: 36}}>{s.banner.text}</div>
          </div>
        </div>
      )}
    </div>
  );
};

const BatteryScreen: React.FC<{t: number}> = ({t}) => (
  <div style={{position: 'absolute', inset: 0, background: '#101010', fontFamily: font, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
    <StatusBar clock="8:03" />
    <div style={{marginTop: 280, width: 360, height: 640, border: '18px solid #fff', borderRadius: 50, position: 'relative'}}>
      <div style={{position: 'absolute', top: -60, left: 110, width: 104, height: 40, background: '#fff', borderRadius: 10}} />
      <div style={{position: 'absolute', left: 16, right: 16, bottom: 16, height: 26, background: '#ff2a2a', borderRadius: 8, opacity: Math.sin(t * 12) > -0.3 ? 1 : 0.2}} />
    </div>
    <div style={{color: '#ff2a2a', fontSize: 170, fontWeight: 900, fontStyle: 'italic', marginTop: 30}}>3%</div>
    <div style={{color: '#fff', fontSize: 40}}>Batería baja</div>
  </div>
);

const CallScreen: React.FC<{s: Extract<Screen, {kind: 'call'}>; t: number}> = ({s, t}) => (
  <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#0d3b33,#06201c)', fontFamily: font, display: 'flex', flexDirection: 'column', alignItems: 'center', color: '#fff'}}>
    <StatusBar clock="8:04" battery={3} />
    <div style={{marginTop: 160, transform: `scale(${1 + (s.red ? 0 : Math.abs(Math.sin(t * 3)) * 0.06)})`}}>
      <Avatar size={300} />
    </div>
    <div style={{fontSize: 90, fontWeight: 800, marginTop: 40}}>Bro</div>
    <div style={{fontSize: 52, marginTop: 10, color: s.red ? '#ff4545' : '#cfe', fontWeight: s.red ? 900 : 400, fontStyle: s.red ? 'italic' : 'normal'}}>
      {s.status}
      {!s.red && '.'.repeat(1 + (Math.floor(t * 3) % 3))}
    </div>
    <div style={{position: 'absolute', bottom: 140, width: 170, height: 170, borderRadius: 85, background: '#e01515', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, transform: 'rotate(135deg)'}}>✆</div>
  </div>
);

const Hand: React.FC<{side: 'l' | 'r'; layer: 'back' | 'front'}> = ({side, layer}) => {
  const l = side === 'l';
  const x = (v: number, w: number) => (l ? v : W - v - w);
  if (layer === 'front') {
    // thumb resting on the screen edge
    return (
      <div style={{position: 'absolute', left: x(PL - 60, 170), top: PT + PH * 0.6, width: 170, height: 84, borderRadius: 44, background: '#f2c9a5', transform: `rotate(${l ? -32 : 32}deg)`, boxShadow: 'inset -6px -8px 0 rgba(0,0,0,0.08), 0 6px 10px rgba(0,0,0,0.25)'}} />
    );
  }
  return (
    <>
      <div style={{position: 'absolute', left: x(PL - 260, 300), top: PT + PH * 0.78, width: 300, height: 520, borderRadius: 70, background: 'repeating-linear-gradient(90deg,#2f5fb3 0 34px,#cfe0ff 34px 64px)', transform: `rotate(${l ? 18 : -18}deg)`}} />
      <div style={{position: 'absolute', left: x(PL - 220, 270), top: PT + PH * 0.55, width: 270, height: 480, borderRadius: '120px 120px 100px 100px', background: '#f2c9a5', boxShadow: 'inset -14px -14px 0 rgba(0,0,0,0.08)'}} />
    </>
  );
};

export const PhoneShot: React.FC<{screen: Screen; t: number; dur: number; bg?: string; zoomTo?: number; focusY?: number}> = ({screen, t, dur, bg = '#3a4a5e', zoomTo = 1.12, focusY = 0.5}) => {
  const p = Math.min(1, t / dur);
  const z = 1 + (zoomTo - 1) * (p * p * (3 - 2 * p));
  const sx = Math.sin(t * 2.3) * 6 + Math.sin(t * 5.1) * 3;
  const sy = Math.cos(t * 1.9) * 6;
  const rot = Math.sin(t * 1.4) * 1.2;
  return (
    <div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 40%, ${bg}, #0b0e14)`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${sx}px,${sy}px) scale(${z}) rotate(${rot}deg)`, transformOrigin: `50% ${focusY * 100}%`}}>
        <Hand side="l" layer="back" />
        <Hand side="r" layer="back" />
        <div style={{position: 'absolute', left: PL, top: PT, width: PW, height: PH, background: '#111', borderRadius: 90, padding: 22, boxSizing: 'border-box', boxShadow: '0 40px 80px rgba(0,0,0,0.6)'}}>
          <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 70, overflow: 'hidden'}}>
            {screen.kind === 'chat' && <ChatScreen s={screen} t={t} />}
            {screen.kind === 'lock' && <LockScreen s={screen} t={t} />}
            {screen.kind === 'battery' && <BatteryScreen t={t} />}
            {screen.kind === 'call' && <CallScreen s={screen} t={t} />}
            <div style={{position: 'absolute', top: 18, left: '50%', marginLeft: -60, width: 120, height: 34, borderRadius: 20, background: '#000'}} />
          </div>
        </div>
        <Hand side="l" layer="front" />
        <Hand side="r" layer="front" />
      </div>
    </div>
  );
};
