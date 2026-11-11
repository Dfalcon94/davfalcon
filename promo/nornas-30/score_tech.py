"""An electronic score for the 30 s Nornas film, synthesised here: no samples, only numpy.

  python3 score_tech.py out/score-tech.wav [cut1,cut2]

114.3 bpm, a bar every 2.1 s starting at 0.1 s. The film is cut to this grid:
  0.1    the hook: full pace from the first frame        3.25  the problem: the beat stops
  8.5    Nornas arrives: the beat returns                10.6  the product: the whole groove
  16.9, 20.05  the picture changes (pass other cuts as the second argument)
  23.2   the last arch opens: one hit, the drums fall away, the chord opens out
  27.4   the logo: the last chord
"""
import math, sys, wave
import numpy as np

SR, LEN = 48000, 30.0
out = sys.argv[1] if len(sys.argv) > 1 else "score-tech.wav"
CUTS = [float(x) for x in sys.argv[2].split(",")] if len(sys.argv) > 2 else [16.9, 20.05]
B, T0 = 0.525, 0.1                                    # one beat, and where beat one falls
S = B / 4                                             # a sixteenth
bar = lambda k: T0 + k * 4 * B
STOP, ARRIVE, GROOVE, SKY, LOGO = 3.25, bar(4), bar(5), bar(11), bar(13)
N = int(LEN * SR)
rng = np.random.default_rng(11)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)

# ---------------------------------------------------------------- tools
def filt(x, fc, kind="lp", order=4):                  # zero-phase Butterworth shape, done in the spectrum
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); r = (f / fc) ** (2 * order)
    g = 1 / np.sqrt(1 + r) if kind == "lp" else np.sqrt(r / (1 + r))
    return np.fft.irfft(X * g, len(x))
def saw(f, n, phase=0.0): return 2 * ((f * np.arange(n) / SR + phase) % 1.0) - 1
def sq(f, n, phase=0.0): return np.sign(np.sin(2 * np.pi * (f * np.arange(n) / SR + phase)))
def sine(f, n): return np.sin(2 * np.pi * f * np.arange(n) / SR)
def decay(n, tau): return np.exp(-np.arange(n) / (tau * SR))
def edges(x, a=0.004, r=0.01):                        # no clicks at either end
    n = len(x); e = np.ones(n); ia, ir = min(n, int(a * SR)), min(n, int(r * SR))
    e[:ia] = np.linspace(0, 1, ia); e[n - ir:] *= np.linspace(1, 0, ir); return x * e
class Bus:
    def __init__(self): self.b = np.zeros((N, 2))
    def add(self, sig, t, gain=1.0, pan=0.5):
        a = int(round(t * SR))
        if a < 0: sig = sig[-a:]; a = 0
        e = min(N, a + len(sig))
        if e <= a: return
        s = sig[: e - a] * gain; self.b[a:e, 0] += s * math.cos(pan * math.pi / 2); self.b[a:e, 1] += s * math.sin(pan * math.pi / 2)
def reverb(x, seconds=1.8, tone=5000):
    n = int(seconds * SR); y = np.zeros_like(x)
    for c in range(2):
        ir = filt(rng.standard_normal(n) * np.exp(-np.arange(n) / (seconds * SR / 5.5)), tone); m = N + n
        y[:, c] = np.fft.irfft(np.fft.rfft(x[:, c], m) * np.fft.rfft(ir, m), m)[:N]
    return y / (np.abs(y).max() + 1e-9)
def echo(x, time, feedback=0.38, taps=5):             # each repeat on the other side
    y = np.zeros_like(x); d = int(time * SR)
    for k in range(1, taps + 1):
        g = feedback ** k; sh = d * k
        if sh >= N: break
        y[sh:, k % 2] += x[: N - sh, 0] * g * 0.5 + x[: N - sh, 1] * g * 0.5
    return y
def swept_noise(dur, f0, f1, shape, width=0.55):      # noise whose band moves from f0 to f1
    n = int(dur * SR); x = rng.standard_normal(n); p = np.linspace(0, 1, n); fc = np.log(f0) + (np.log(f1) - np.log(f0)) * p
    X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR); y = np.zeros(n)
    for c in np.geomspace(120, 14000, 14):
        band = np.fft.irfft(X * np.exp(-((np.log(np.maximum(f, 1)) - np.log(c)) / 0.25) ** 2), n)
        y += band * np.exp(-((np.log(c) - fc) / width) ** 2)
    return y / (np.abs(y).max() + 1e-9) * shape(p)

# ---------------------------------------------------------------- the drums
def kick(g=1.0, long=False):
    n = int((0.5 if long else 0.32) * SR); t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(46 + 110 * np.exp(-t / 0.028)) / SR
    return edges((np.sin(ph) * np.exp(-t / (0.22 if long else 0.13)) + 0.25 * filt(rng.standard_normal(n), 3000, "hp") * np.exp(-t / 0.004)) * g, 0.0005)
def hat(open_=False):
    n = int((0.22 if open_ else 0.05) * SR); return filt(rng.standard_normal(n), 7500, "hp") * decay(n, 0.07 if open_ else 0.014)
def clap():
    n = int(0.28 * SR); t = np.arange(n) / SR; x = filt(filt(rng.standard_normal(n), 900, "hp"), 4200)
    e = sum(np.exp(-np.maximum(0, t - d) / 0.008) * (t >= d) for d in (0, 0.011, 0.023)) * 0.6 + np.exp(-t / 0.07) * (t >= 0.03)
    return x * e
def snare():
    n = int(0.16 * SR); t = np.arange(n) / SR
    return (0.5 * np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.03) + filt(rng.standard_normal(n), 1500, "hp") * np.exp(-t / 0.05))

drums, bass, pads, plucks, lead, fx = Bus(), Bus(), Bus(), Bus(), Bus(), Bus()
kicks = []
def groove(t0, t1, claps=True, level=1.0, hats=True):
    k = 0; t = t0
    while t < t1 - 1e-6:
        beat = k % 4
        drums.add(kick(), t, 0.95 * level); kicks.append(t)
        if claps and beat in (1, 3): drums.add(clap(), t, 0.30 * level, 0.52)
        if hats:
            for s in range(4):
                if t + s * S < t1: drums.add(hat(s == 2), t + s * S, (0.20 if s == 2 else 0.085) * level, 0.62 if s % 2 else 0.4)
        k += 1; t = t0 + k * B

# ---------------------------------------------------------------- the notes
CH = {  # bass, pad, arp
    "D":  (38, [50, 57, 62, 66], [62, 66, 69, 74, 78, 74, 69, 66]),
    "Bm": (35, [47, 54, 59, 62], [59, 62, 66, 71, 74, 71, 66, 62]),
    "G":  (31, [43, 50, 55, 59], [55, 59, 62, 67, 71, 67, 62, 59]),
    "A":  (33, [45, 52, 57, 61], [57, 61, 64, 69, 73, 69, 64, 61]),
    "Em": (28, [40, 47, 52, 55], [52, 55, 59, 64, 67, 64, 59, 55]),
}
def pluck(m, bright, length=0.2):
    n = int(length * SR); f = hz(m); x = 0.6 * saw(f, n) + 0.4 * sq(f * 1.003, n, 0.3); e = decay(n, length / 3.2)
    return edges((filt(x, 600) + (filt(x, bright) - filt(x, 600)) * decay(n, 0.045)) * e, 0.002, 0.02)
def pad(notes, dur, bright=1700):
    n = int(dur * SR); x = np.zeros(n)
    for m in notes:
        for d, ph in ((-0.08, 0.1), (0.0, 0.5), (0.09, 0.8)): x += saw(hz(m + d), n, ph)
    return edges(filt(x / (3 * len(notes)), bright), 0.12, 0.25)
def bassnote(m, length=0.16):
    n = int(length * SR); f = hz(m); return edges((sine(f, n) + 0.35 * filt(saw(f, n), 420)) * decay(n, length * 1.4), 0.003, 0.02)
def voice(m, length):
    n = int(length * SR); t = np.arange(n) / SR; f = hz(m) * (1 + 0.004 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / 0.25))
    ph = 2 * np.pi * np.cumsum(f) / SR
    return edges((np.sin(ph) + 0.3 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)) * np.exp(-t / (length * 0.9)), 0.012, 0.08)

def arp(chord, t0, bars_, bright0, bright1, level=1.0, octave=0, until=None):
    fig = CH[chord][2]
    for i in range(int(round(bars_ * 16))):
        t = t0 + i * S
        if until and t >= until: break
        b = bright0 + (bright1 - bright0) * i / max(1, bars_ * 16 - 1)
        plucks.add(pluck(fig[i % 8] + 12 * octave, b), t, (0.30 if i % 4 == 0 else 0.20 if i % 2 == 0 else 0.15) * level, 0.3 + 0.4 * (i % 2))
def bassline(chord, t0, beats, level=1.0, until=None):
    m = CH[chord][0]
    for b in range(beats):
        for s, g in ((2, 0.55), (3, 0.34)):
            t = t0 + b * B + s * S
            if until and t >= until: return
            bass.add(bassnote(m + (12 if s == 3 else 0)), t, g * level)
def chord(name, t, dur, level=1.0, bright=1700): pads.add(pad(CH[name][1], dur + 0.2, bright), t - 0.03, 0.42 * level)
def whoosh(t, dur=0.8, gain=0.20, pan=0.5): fx.add(swept_noise(dur, 500, 6000, lambda p: np.sin(np.pi * p) ** 2), t - dur * 0.55, gain, pan)
def boom(t, gain=0.6, dur=1.6):
    n = int(dur * SR); tt = np.arange(n) / SR; fx.add(np.sin(2 * np.pi * np.cumsum(38 + 50 * np.exp(-tt / 0.07)) / SR) * np.exp(-tt / 0.45), t, gain)
    fx.add(filt(rng.standard_normal(n), 2500, "hp") * np.exp(-tt / 0.35) * np.minimum(1, tt * 300), t, gain * 0.22)
def roll(t0, t1, gain=0.26):                          # a snare roll that tightens and swells into t1
    t = t0; step = S
    while t < t1 - 0.02:
        p = (t - t0) / (t1 - t0); drums.add(snare(), t, gain * (0.25 + 0.75 * p ** 1.5)); step = S if p < 0.5 else S / 2; t += step

# 1. the hook: the whole machine from the first beat, the filter opening as it goes
groove(T0, STOP, claps=False)
arp("D", bar(0), 1, 900, 2600); arp("Bm", bar(1), 0.5, 2600, 4200, until=STOP)
bassline("D", bar(0), 4); bassline("Bm", bar(1), 2, until=STOP)
chord("D", bar(0), 2.1, 0.8); chord("Bm", bar(1), STOP - bar(1), 0.8)
whoosh(0.45, 1.0, 0.16, 0.4)

# 2. the problem: the beat stops and the pitch falls away; what is left is low, wide and unsettled
n = int(1.3 * SR); tt = np.arange(n) / SR
fx.add(np.sin(2 * np.pi * np.cumsum(220 * np.exp(-tt / 0.32) + 30) / SR) * np.exp(-tt / 0.5), STOP, 0.34)
fx.add(swept_noise(1.5, 5000, 250, lambda p: (1 - p) ** 1.5), STOP, 0.22, 0.6); boom(STOP, 0.45, 1.4)
chord("Bm", STOP, bar(3) - STOP, 0.5, 750); chord("Em", bar(3), 2.1, 0.55, 900)
pads.add(pad([59, 61, 66], bar(3) - STOP + 0.3, 1200), STOP, 0.10)          # a second, close to the chord: it does not sit well
n = int((ARRIVE - STOP) * SR); bass.add(edges(sine(hz(23), n) * 0.6 + sine(hz(35), n) * 0.3, 0.4, 0.3), STOP, 0.16)
t = STOP + 2 * B
while t < ARRIVE - 2.2: drums.add(filt(kick(long=True), 160), t, 0.55); t += 2 * B          # a heartbeat, muffled
for i in range(34):                                   # ticks, off the grid
    t = STOP + 0.5 + rng.random() * (ARRIVE - STOP - 2.3); drums.add(hat(), int(t / (S / 2)) * (S / 2), 0.05 + 0.05 * rng.random(), rng.random())
fx.add(swept_noise(2.0, 220, 8000, lambda p: p ** 2.4), ARRIVE - 2.0, 0.30); roll(ARRIVE - 4 * B, ARRIVE, 0.22)

# 3. Nornas arrives: one hit and the beat is back, brighter; the four notes of the theme
boom(ARRIVE, 0.6); whoosh(ARRIVE + 0.3, 1.1, 0.18)
groove(ARRIVE, GROOVE, claps=False); drums.add(clap(), ARRIVE + 3 * B, 0.30)
arp("D", ARRIVE, 1, 3000, 5200, 1.1); bassline("D", ARRIVE, 4); chord("D", ARRIVE, 2.1, 1.0, 2400)
for i, m in enumerate([81, 86, 90, 88]): lead.add(voice(m, 0.7), ARRIVE + B * (0.5, 1.25, 2.0, 3.0)[i], 0.30, 0.45 + 0.03 * i)

# the product: the whole groove, a chord to a bar, one long note of the theme over each
PROG = ["D", "Bm", "G", "A", "Bm", "G"]
for i, name in enumerate(PROG):
    t = bar(5 + i); last = i == 5
    groove(t, t + (3 * B if last else 4 * B), claps=True)
    arp(name, t, 1, 3600, 5600 if not last else 7500, 1.0, 1 if i >= 4 else 0)
    bassline(name, t, 4); chord(name, t, 2.1, 1.0, 2000 + 250 * i)
    lead.add(voice([78, 81, 83, 81, 86, 88][i], 1.5), t, 0.26, 0.5)
lead.add(voice(90, 0.9), bar(10) + 2 * B, 0.24, 0.55)
for i, c in enumerate(CUTS): whoosh(c, 0.85, 0.20, 0.35 + 0.3 * i)
fx.add(swept_noise(2.1, 240, 10000, lambda p: p ** 2.2), SKY - 2.1, 0.34); roll(SKY - 4 * B, SKY - 0.12, 0.26)

# 4. the payoff: one hit, the drums fall away, the chord opens out; the theme, slower, comes to rest on the last chord
boom(SKY, 0.8, 2.2); fx.add(swept_noise(3.0, 9000, 1500, lambda p: np.exp(-p * 3) * np.minimum(1, p * 80)), SKY, 0.20)
chord("D", SKY, 2.1, 1.15, 3200); chord("G", bar(12), 2.1, 1.1, 3000); chord("D", bar(13), 2.6, 1.15, 3200)
pads.add(pad([74, 76, 81], 4.2, 4000), SKY, 0.10)
arp("D", SKY, 1, 5200, 4200, 0.55, 1); arp("G", bar(12), 1, 4200, 3600, 0.5, 1); arp("D", bar(13), 0.75, 3600, 2200, 0.4, 1)
bass.add(edges(sine(hz(26), int(2.0 * SR)), 0.01, 0.6), SKY, 0.5); bass.add(edges(sine(hz(31), int(2.0 * SR)), 0.05, 0.6), bar(12), 0.45); bass.add(edges(sine(hz(26), int(2.6 * SR)), 0.05, 1.2), bar(13), 0.5)
groove(bar(12), bar(13), claps=False, level=0.55, hats=True)
for t, m in [(SKY + 2 * B, 81), (SKY + 3 * B, 86), (bar(12), 90), (bar(12) + 2 * B, 88)]: lead.add(voice(m, 1.3), t, 0.30, 0.5)
lead.add(voice(86, 2.4), LOGO, 0.32, 0.5); drums.add(kick(long=True), LOGO, 0.7); kicks.append(LOGO); boom(LOGO, 0.35, 1.5)
t = SKY + 0.75
while t < SKY + 1.75:                                 # the line being typed
    m = int(0.012 * SR); fx.add(rng.standard_normal(m) * np.hanning(m), t, 0.045, 0.4 + 0.2 * rng.random()); t += 0.05 + 0.03 * rng.random()

# ---------------------------------------------------------------- the mix
duck = np.ones(N)                                     # everything tonal leans back as each kick lands
for k in kicks:
    a = int(k * SR); n = min(N - a, int(0.4 * SR)); duck[a:a + n] = np.minimum(duck[a:a + n], 1 - 0.62 * np.exp(-np.arange(n) / (0.09 * SR)))
tonal = pads.b * duck[:, None]
mix = (drums.b * 0.9 + bass.b * duck[:, None] * 0.95 + tonal * 1.0 + plucks.b * 0.85 + echo(plucks.b, 3 * S) * 0.5 + lead.b + echo(lead.b, 3 * S, 0.45) * 0.6 + fx.b
       + reverb(tonal * 0.6 + plucks.b * 0.5 + lead.b * 0.9 + fx.b * 0.5 + drums.b * 0.06) * 0.20)
for c in range(2): mix[:, c] = filt(mix[:, c], 28, "hp", 2)
env = np.ones(N); a = int(0.02 * SR); env[:a] = np.linspace(0, 1, a); b = int(1.8 * SR); env[-b:] = np.cos(np.linspace(0, math.pi / 2, b)) ** 2
mix *= env[:, None]
mix = np.tanh(mix * 0.95 / np.percentile(np.abs(mix), 99.9)) ; mix *= 0.89 / np.abs(mix).max()
w = wave.open(out, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes()); w.close()
print(out, "peak %.2f" % np.abs(mix).max())
for a, b, name in [(0, STOP, "hook"), (STOP, ARRIVE, "problem"), (ARRIVE, GROOVE, "arrival"), (GROOVE, SKY, "product"), (SKY, LEN, "payoff")]:
    s = mix[int(a * SR):int(b * SR)]; print("  %-8s %5.1f dB rms" % (name, 20 * math.log10(math.sqrt((s ** 2).mean()) + 1e-9)))
