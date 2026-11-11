"""The score for the 30 s Nornas film, written to its cuts.

  python3 score.py out/score.wav

It writes a MIDI file from the notes below, plays it through FluidSynth with the FluidR3 GM
soundfont (sampled piano, harp, strings, choir), adds sound design made here (whooshes, a riser,
two low hits, a soft pulse, typing ticks), and mixes the two. Needs numpy, fluidsynth and
/usr/share/sounds/sf2/FluidR3_GM.sf2 (Debian/Ubuntu: fluidsynth, fluid-soundfont-gm).

The film's moments, in seconds (keep these in step with film.html):
  0      the hook            3.3   the problem        8.75  Nornas arrives
  10.6   Calendar            14.8  Your Split         19.0  Home
  23.2   the last arch opens 23.95 the dawn sky       27.15 the logo
"""
import math, struct, subprocess, sys, wave
import numpy as np

SR, LEN = 48000, 30.0
SF2 = "/usr/share/sounds/sf2/FluidR3_GM.sf2"
out = sys.argv[1] if len(sys.argv) > 1 else "score.wav"
# the moments the picture changes inside the product section; the vertical film cuts at 10.6,16.9,20.05
CUTS = [float(x) for x in sys.argv[2].split(",")] if len(sys.argv) > 2 else [10.6, 14.8, 19.0]
BEAT = 0.525                       # from Calendar on: 8 beats to a screen
N = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
def n(name):                       # "F#4" -> 66
    p = N[name[0]] + (1 if "#" in name else 0) - (1 if "b" in name[1:] else 0)
    return 12 * (int(name[-1]) + 1) + p

# ---------------------------------------------------------------- the notes
PIANO, STR, HARP, BASS, TREM, CHOIR, PAD = range(7)
PROGRAM = {PIANO: 0, STR: 49, HARP: 46, BASS: 43, TREM: 44, CHOIR: 52, PAD: 89}
VOLUME = {PIANO: 112, STR: 84, HARP: 92, BASS: 96, TREM: 70, CHOIR: 78, PAD: 80}
REVERB = {PIANO: 96, STR: 110, HARP: 100, BASS: 60, TREM: 110, CHOIR: 120, PAD: 110}
PAN = {PIANO: 60, STR: 70, HARP: 76, BASS: 64, TREM: 50, CHOIR: 64, PAD: 58}
ev = []                            # (time, channel, note, velocity, length)
def play(ch, t, names, vel, length, spread=0.0):
    for i, name in enumerate(names.split()):
        ev.append((t + i * spread, ch, n(name), vel, length))

# 1. the hook: one warm chord opening, four piano notes going up
play(PAD, 0.0, "D3 A3 F#4", 54, 3.6)
play(BASS, 0.0, "D2", 60, 3.4)
play(STR, 0.4, "A3 D4 F#4", 40, 3.0)
for t, note, v in [(0.25, "A4", 58), (0.85, "D5", 62), (1.45, "F#5", 66), (2.25, "E5", 56)]:
    play(PIANO, t, note, v, 2.2)

# 2. the problem: the same notes turned back and down, the harmony darkens and will not settle
play(PAD, 3.3, "B2 F#3 D4", 56, 2.0); play(BASS, 3.3, "B1", 66, 1.9); play(STR, 3.4, "F#3 B3 D4", 46, 1.8)
play(PAD, 5.1, "G2 D3 Bb3", 58, 1.7); play(BASS, 5.1, "G1", 66, 1.6); play(STR, 5.1, "D3 G3 Bb3", 48, 1.6)
play(PAD, 6.7, "A2 E3 G3 D4", 60, 2.1); play(BASS, 6.7, "A1", 70, 2.0)
for t, note, v in [(3.65, "E5", 54), (4.3, "F#5", 50), (4.95, "D5", 52), (5.75, "Bb4", 56), (6.6, "A4", 50), (7.3, "C#5", 46)]:
    play(PIANO, t, note, v, 1.8)
play(PIANO, 3.35, "B1", 60, 3.0)
play(TREM, 6.7, "A3 E4 G4", 34, 2.0); play(TREM, 7.5, "C#5", 44, 1.2)          # the tangle tightens

# 3. Nornas arrives: the chord resolves, the four notes come back an octave up
play(PIANO, 8.75, "D2 D3", 76, 3.5); play(PIANO, 8.75, "A3 D4 F#4 A4", 70, 3.0, 0.018)
play(STR, 8.7, "D3 A3 D4 F#4 A4", 70, 2.3); play(BASS, 8.75, "D2", 84, 2.0); play(PAD, 8.75, "D3 A3 F#4", 62, 2.0)
for t, note, v in [(9.0, "A5", 66), (9.4, "D6", 70), (9.8, "F#6", 74), (10.2, "E6", 64)]:
    play(PIANO, t, note, v, 1.6)

# the product: a harp figure in eighths, two chords to a screen, one long piano note over each
T0 = 10.6
CHORDS = [  # (bass, harp figure, strings, pad)
    ("D2", "D3 A3 D4 F#4 A4 F#4 D4 A3", "A3 D4 F#4", "D3 A3 F#4"),
    ("B1", "B2 F#3 B3 D4 F#4 D4 B3 F#3", "F#3 B3 D4", "B2 F#3 D4"),
    ("G1", "G2 D3 G3 B3 D4 B3 G3 D3", "G3 B3 D4", "G2 D3 B3"),
    ("A1", "A2 E3 A3 C#4 E4 C#4 A3 E3", "E3 A3 C#4", "A2 E3 C#4"),
    ("B1", "B2 F#3 B3 D4 F#4 D4 B3 F#3", "F#3 B3 D4 F#4", "B2 F#3 D4"),
    ("G1", "G2 D3 G3 B3 D4 G4 B4 D5", "G3 B3 D4 G4", "G2 D3 B3"),
]
for i, (bass, fig, strs, pad) in enumerate(CHORDS):
    t = T0 + i * 4 * BEAT
    lift = 6 if i == 5 else 0
    play(BASS, t, bass, 72, 4 * BEAT - 0.05); play(STR, t, strs, 50 + i * 3, 4 * BEAT + 0.2); play(PAD, t, pad, 56, 4 * BEAT + 0.1)
    for k, note in enumerate(fig.split()):
        play(HARP, t + k * BEAT / 2, note, (62 if k % 2 == 0 else 50) + i * 2 + lift * k // 2, 1.2)
for t, note, v in [(T0, "F#5", 70), (T0 + 4 * BEAT, "A5", 64), (T0 + 8 * BEAT, "B5", 72), (T0 + 12 * BEAT, "A5", 66),
                   (T0 + 16 * BEAT, "D6", 74), (T0 + 20 * BEAT, "E6", 72), (T0 + 22 * BEAT, "F#6", 70)]:
    play(PIANO, t, note, v, 2.6)
play(TREM, T0 + 20 * BEAT, "D4 G4 B4", 30, 2.0); play(TREM, 22.4, "A4 C#5 E5", 46, 1.5)   # leaning toward the arch

# 4. the payoff: the sky. One wide chord, strings and voices, then the four notes, slower, coming to rest
play(PIANO, 23.95, "D2 A2", 78, 5.5); play(PIANO, 23.95, "D4 F#4 A4 E5", 70, 5.0, 0.02)
play(STR, 23.9, "D3 A3 D4 F#4 A4 D5", 78, 3.5); play(CHOIR, 23.95, "A3 D4 F#4 A4", 62, 3.4); play(BASS, 23.95, "D2", 90, 3.3); play(PAD, 23.95, "D3 A3 F#4", 66, 3.4)
for t, note, v in [(24.7, "A5", 62), (25.35, "D6", 66), (26.0, "F#6", 70), (26.65, "E6", 60)]:
    play(PIANO, t, note, v, 2.4)
play(STR, 27.15, "G3 B3 D4 G4", 62, 1.3); play(BASS, 27.15, "G1", 74, 1.2); play(CHOIR, 27.15, "B3 D4 G4", 50, 1.3); play(PAD, 27.15, "G2 D3 B3", 60, 1.3)
play(PIANO, 27.15, "G2 D4 G4 B4", 64, 1.6, 0.02)
play(STR, 28.4, "D3 A3 D4 F#4 A4", 60, 1.9); play(BASS, 28.4, "D2", 76, 1.9); play(CHOIR, 28.4, "A3 D4 F#4", 48, 1.9); play(PAD, 28.4, "D3 A3 F#4", 60, 1.9)
play(PIANO, 28.4, "D2 D3 A3 D4 F#4 D5", 68, 2.0, 0.03)

# ---------------------------------------------------------------- MIDI out, FluidSynth in
def vlq(v):
    b = [v & 0x7F]; v >>= 7
    while v: b.append((v & 0x7F) | 0x80); v >>= 7
    return bytes(reversed(b))
TPQ = 480                                             # at 60 bpm, 480 ticks is one second
msgs = []
for ch in PROGRAM:
    msgs += [(0, bytes([0xC0 | ch, PROGRAM[ch]])), (0, bytes([0xB0 | ch, 7, VOLUME[ch]])), (0, bytes([0xB0 | ch, 91, REVERB[ch]])), (0, bytes([0xB0 | ch, 10, PAN[ch]]))]
for t, ch, note, vel, length in ev:
    msgs.append((int(round(t * TPQ)), bytes([0x90 | ch, note, max(1, min(127, vel))])))
    msgs.append((int(round((t + length) * TPQ)), bytes([0x80 | ch, note, 0])))
msgs.sort(key=lambda m: (m[0], m[1][0] & 0xF0 == 0x90))
track = bytes([0, 0xFF, 0x51, 3, 0x0F, 0x42, 0x40]); last = 0
for tick, data in msgs:
    track += vlq(tick - last) + data; last = tick
track += vlq(int((LEN + 3) * TPQ) - last) + bytes([0xFF, 0x2F, 0])
mid = out.replace(".wav", ".mid")
open(mid, "wb").write(b"MThd" + struct.pack(">IHHH", 6, 0, 1, TPQ) + b"MTrk" + struct.pack(">I", len(track)) + track)
raw = out.replace(".wav", ".instruments.wav")
subprocess.run(["fluidsynth", "-ni", "-q", "-F", raw, "-r", str(SR), "-g", "0.8", "-o", "synth.reverb.room-size=0.86", "-o", "synth.reverb.damp=0.25",
                "-o", "synth.reverb.level=0.85", "-o", "synth.reverb.width=1.0", "-o", "synth.chorus.active=0", SF2, mid], check=True)
w = wave.open(raw); music = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64).reshape(-1, 2) / 32768.0; w.close()
total = int(LEN * SR)
music = np.vstack([music, np.zeros((max(0, total - len(music)), 2))])[:total]

# ---------------------------------------------------------------- sound design
rng = np.random.default_rng(7)
fx = np.zeros((total, 2))
def add(sig, t0, pan=0.5, gain=1.0):
    a = int(t0 * SR)
    if a < 0: sig = sig[-a:]; a = 0
    b = min(total, a + len(sig)); s = sig[: b - a] * gain
    fx[a:b, 0] += s * math.cos(pan * math.pi / 2); fx[a:b, 1] += s * math.sin(pan * math.pi / 2)
def swept(dur, f0, f1, q, shape):                     # noise through a band that moves from f0 to f1
    m = int(dur * SR); x = rng.standard_normal(m); y = np.zeros(m); lo = bp = 0.0
    for i in range(m):
        p = i / m; f = 2 * math.sin(math.pi * (f0 * (f1 / f0) ** p) / SR)
        hi = x[i] - lo - q * bp; bp += f * hi; lo += f * bp; y[i] = bp
    return y * shape(np.linspace(0, 1, m)) / (np.abs(y).max() + 1e-9)
def whoosh(t, dur=0.9, pan=0.5, gain=0.16):           # air passing: rises and falls
    add(swept(dur, 500, 5200, 0.9, lambda p: np.sin(np.pi * p) ** 2), t - dur * 0.55, pan, gain)
def hit(t, gain=0.5, f0=74, f1=40, dur=1.3):          # a low, soft blow
    m = int(dur * SR); p = np.linspace(0, 1, m); ph = 2 * np.pi * np.cumsum(f0 * (f1 / f0) ** p) / SR
    add(np.sin(ph) * np.exp(-p * 5.5) * np.minimum(1, p * 400), t, 0.5, gain)

whoosh(0.55, 1.3, 0.35, 0.10)                         # the threads are drawn in
add(swept(1.6, 2600, 420, 1.0, lambda p: np.sin(np.pi * p) ** 1.5), 3.2, 0.6, 0.10)      # things falling back
add(swept(1.25, 300, 4200, 0.8, lambda p: p ** 2.2), 7.5, 0.5, 0.20)                       # the breath before Nornas
hit(8.75, 0.30); whoosh(8.95, 1.1, 0.5, 0.15)
for i, t in enumerate(CUTS): whoosh(t, 0.85, 0.3 + 0.2 * i, 0.13)            # each new screen
for k in range(24):                                   # a pulse under the product, barely there
    m = int(0.2 * SR); p = np.linspace(0, 1, m)
    add(np.sin(2 * np.pi * 52 * p * 0.2) * np.exp(-p * 9), T0 + k * BEAT, 0.5, 0.20 if k % 4 == 0 else 0.11)
add(swept(2.0, 260, 7000, 0.7, lambda p: p ** 2.6), 21.95, 0.5, 0.26)                      # rising to the last arch
hit(23.95, 0.38, 70, 36, 1.8)
add(swept(2.6, 6500, 1800, 0.9, lambda p: np.exp(-p * 3.2) * np.minimum(1, p * 60)), 23.95, 0.5, 0.12)  # the air of the open sky
t = 23.93                                             # the line being typed
while t < 24.85:
    m = int(0.012 * SR); add(rng.standard_normal(m) * np.exp(-np.linspace(0, 1, m) * 7) * np.hanning(m), t, 0.42 + 0.16 * rng.random(), 0.05)
    t += 0.055 + 0.03 * rng.random()

# ---------------------------------------------------------------- mix
mix = music * 1.0 + fx
env = np.ones(total); a = int(0.06 * SR); env[:a] = np.linspace(0, 1, a); b = int(1.5 * SR); env[-b:] = np.cos(np.linspace(0, math.pi / 2, b)) ** 2
mix *= env[:, None]
mix = np.tanh(mix * 1.15) / 1.15                      # round off any peak
mix *= 0.89 / np.abs(mix).max()
w = wave.open(out, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes()); w.close()
print(out, "peak %.2f" % np.abs(mix).max())
for a, b, name in [(0, 3.3, "hook"), (3.3, 8.7, "problem"), (8.7, 10.6, "arrival"), (10.6, 23.2, "product"), (23.2, 30, "payoff")]:
    seg = mix[int(a * SR):int(b * SR)]; print("  %-8s %5.1f dB rms" % (name, 20 * math.log10(math.sqrt((seg ** 2).mean()) + 1e-9)))
