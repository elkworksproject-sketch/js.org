"""Synthesize SFX + background music and mix with the voice -> public/bro2_mix.wav"""
import numpy as np, subprocess, wave, sys

SR = 44100
END = 50.8
rng = np.random.default_rng(7)

def load(path):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)

def tt(d): return np.arange(int(d * SR)) / SR
def env(x, a=0.005, r=0.05):
    n = len(x); e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return x * e
def tone(f, d, wave_='sine'):
    t = tt(d); ph = 2 * np.pi * np.cumsum(np.broadcast_to(f, t.shape)) / SR if np.ndim(f) else 2 * np.pi * f * t
    if wave_ == 'sine': return np.sin(ph)
    if wave_ == 'square': return np.sign(np.sin(ph)) * 0.6
    if wave_ == 'tri': return 2 / np.pi * np.arcsin(np.sin(ph))
def lowpass(x, k=0.1):
    y = np.zeros_like(x); acc = 0.0
    for i in range(len(x)):
        acc += k * (x[i] - acc); y[i] = acc
    return y
def noise(d): return rng.uniform(-1, 1, int(d * SR))

# ---- sound library ----
def notif():  # two-tone pop
    a = env(tone(988, 0.09) * np.exp(-tt(0.09) * 25), 0.002, 0.02)
    b = env(tone(1319, 0.16) * np.exp(-tt(0.16) * 18), 0.002, 0.04)
    return np.concatenate([a, np.zeros(int(0.03 * SR)), b]) * 0.6
def vibra(n=2):
    out = []
    for _ in range(n):
        t = tt(0.35); x = np.sign(np.sin(2 * np.pi * 150 * t)) * (0.5 + 0.5 * np.sin(2 * np.pi * 30 * t))
        out += [env(lowpass(x, 0.15), 0.01, 0.03) * 0.7, np.zeros(int(0.15 * SR))]
    return np.concatenate(out)
def ringback(d=1.2):  # Spanish 425 Hz calling tone
    return env(tone(425, d), 0.01, 0.05) * 0.35
def busy(n=4):
    out = []
    for _ in range(n): out += [env(tone(425, 0.2), 0.005, 0.01) * 0.4, np.zeros(int(0.2 * SR))]
    return np.concatenate(out)
def phone_ring(d=2.3):
    t = tt(d); trill = (np.sin(2 * np.pi * 20 * t) > 0)
    gate = ((t % 0.8) < 0.5)
    return env((tone(1200, d, 'square') * 0.5 + tone(1500, d, 'square') * 0.5) * trill * gate, 0.005, 0.1) * 0.18
def boom(f0=110, d=0.7):
    t = tt(d); f = f0 * np.exp(-t * 3)
    return env(tone(f, d) * np.exp(-t * 4) + lowpass(noise(d), 0.05) * np.exp(-t * 8) * 0.5, 0.002, 0.1) * 0.9
def thud(): return boom(70, 0.35) * 0.9
def whoosh(d=0.35):
    t = tt(d); n = noise(d); k = np.sin(np.pi * t / d) ** 2
    return lowpass(n, 0.25) * k * 0.5
def beep_low():
    return np.concatenate([env(tone(880, 0.12), 0.003, 0.02), np.zeros(int(0.06 * SR)), env(tone(660, 0.18), 0.003, 0.04)]) * 0.35
def rec_beep(): return env(tone(1500, 0.08) * np.exp(-tt(0.08) * 20), 0.002, 0.02) * 0.4
def ding(f=1760): return env(tone(f, 0.5) * np.exp(-tt(0.5) * 7) + tone(f * 2.01, 0.5) * np.exp(-tt(0.5) * 10) * 0.3, 0.002, 0.05) * 0.4
def cash():
    return np.concatenate([ding(2093), ding(2637)[: int(0.4 * SR)]]) * 0.8
def piuu():
    d = 0.6; t = tt(d); f = 700 * np.exp(-t * 2.2)
    return env(tone(f, d, 'tri') * 0.45, 0.005, 0.1)
def glug():
    out = []
    for i in range(5):
        d = 0.09; t = tt(d); f = 300 + 400 * t / d + i * 30
        out += [env(tone(f, d) * 0.4, 0.003, 0.02), np.zeros(int(0.03 * SR))]
    return np.concatenate(out)
def tick(): return env(tone(2400, 0.03) * np.exp(-tt(0.03) * 60), 0.001, 0.005) * 0.5
def typing(d=2.5):
    x = np.zeros(int(d * SR)); t = 0.05
    while t < d - 0.05:
        k = int(t * SR); c = lowpass(noise(0.02), 0.5) * np.exp(-tt(0.02) * 200) * 0.5
        x[k:k + len(c)] += c; t += 0.32 + rng.uniform(0, 0.25)
    return x
def puf():
    d = 0.45; t = tt(d)
    return lowpass(noise(d), 0.08) * np.exp(-t * 9) * 1.4 + tone(90, d) * np.exp(-t * 12) * 0.5
def splash():
    d = 0.8; t = tt(d)
    return (lowpass(noise(d), 0.35) * np.exp(-t * 5) * 0.8 + tone(300 * np.exp(-t * 4), d) * np.exp(-t * 6) * 0.2)
def shower(d=1.3): return env(lowpass(noise(d), 0.4) * 0.18, 0.05, 0.3)
def apagado():  # power-down sweep
    d = 0.7; t = tt(d); f = 900 * np.exp(-t * 4)
    return env(tone(f, d, 'square') * 0.25, 0.005, 0.15)
def womp():  # sad trombone womp-womp
    out = []
    for f0, d in [(233, 0.35), (220, 0.35), (208, 0.35), (196, 0.9)]:
        t = tt(d); f = f0 * (1 + 0.015 * np.sin(2 * np.pi * 6 * t))
        x = tone(f, d, 'square') * 0.4 + tone(f * 2, d) * 0.2
        out.append(env(lowpass(x, 0.12), 0.02, 0.06))
    return np.concatenate(out) * 0.9
def sparkle():
    return np.concatenate([ding(f)[: int(0.12 * SR)] for f in [1568, 1760, 1976, 2093, 2349]] + [ding(2637)])
def sting():
    d = 1.0; t = tt(d)
    x = sum(tone(f, d, 'tri') for f in [110, 131, 156]) * np.exp(-t * 2) * 0.25
    y = env(x, 0.003, 0.2); b = boom(60, 0.8); y[:len(b)] += b * 0.6; return y

CUES = [
    (0.0, shower()),
    (1.30, vibra(2)), (2.2, vibra(1) * 0.7),
    (3.86, notif()),
    (4.62, notif()),
    (6.04, whoosh(0.25) * 0.6),
    (7.08, whoosh(0.3)), (7.5, thud()),
    (9.06, beep_low()),
    (10.55, ringback(1.2)),
    (11.96, busy(2)),
    (12.76, phone_ring(2.35)),
    (15.18, sting()),
    (16.42, boom(80, 0.9) * 0.8),
    (18.5, rec_beep()),
    (20.4, whoosh(0.3) * 0.7),
    (22.06, sting() * 0.6),
    (23.48, tick()), (25.0, ding(1319) * 0.6),
    (27.6, cash()),
    (29.32, whoosh(0.3) * 0.6),
    (30.84, piuu()),
    (32.9, glug()),
    (34.58, tick()), (34.66, tick()),
    (35.6, typing(0.7)),
    (36.3, typing(2.5)),
    (39.5, notif()),
    (41.4, sparkle()),
    (43.72, puf()),
    (45.75, splash()),
    (46.9, vibra(1)),
    (47.36, notif()),
    (49.0, apagado() * 0.8),
    (49.45, womp()),
]

def music(d):
    # soft lo-fi pad + bass, 92 bpm, I-vi-IV-V in C, very low
    bpm = 92; beat = 60 / bpm; t = np.arange(int(d * SR)) / SR
    chords = [[261.6, 329.6, 392.0], [220.0, 261.6, 329.6], [174.6, 220.0, 261.6], [196.0, 246.9, 293.7]]
    bass = [65.4, 55.0, 87.3, 98.0]
    x = np.zeros_like(t)
    bar = beat * 4
    for i in range(int(d / bar) + 1):
        c = chords[i % 4]; s0 = int(i * bar * SR); n = min(int(bar * SR), len(t) - s0)
        if n <= 0: break
        tl = np.arange(n) / SR
        pad = sum(np.sin(2 * np.pi * f * tl) for f in c) / 3 * (1 - np.exp(-tl * 3)) * np.exp(-tl * 0.3)
        b = np.sin(2 * np.pi * bass[i % 4] * tl) * ((tl % beat) < beat * 0.6) * np.exp(-(tl % beat) * 3)
        x[s0:s0 + n] += pad * 0.5 + b * 0.6
    # hat ticks
    for k in range(int(d / (beat / 2))):
        s0 = int(k * beat / 2 * SR); h = noise(0.03) * np.exp(-tt(0.03) * 150) * 0.15
        x[s0:s0 + len(h)] += h[: len(x) - s0]
    return x

def main():
    voice = load(sys.argv[1])
    N = int(END * SR)
    mix = np.zeros(N)
    mix[: min(N, len(voice))] += voice[:N] * 1.0
    m = music(END)
    m = m / np.max(np.abs(m)) * 0.045  # very low
    # duck music at the end so the womp lands
    m[int(49.4 * SR):] *= np.linspace(1, 0, N - int(49.4 * SR))
    mix += m
    for at, snd in CUES:
        s0 = int(at * SR); n = min(len(snd), N - s0)
        mix[s0:s0 + n] += snd[:n] * 0.55
    mix /= max(1.0, np.max(np.abs(mix)) / 0.95)
    out = (mix * 32767).astype(np.int16)
    with wave.open(sys.argv[2], 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out.tobytes())
    print('ok', len(out) / SR)

main()
