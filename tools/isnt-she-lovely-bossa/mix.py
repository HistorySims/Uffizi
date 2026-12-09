# Mixes the band under the guitar: python3 mix.py -8 -11 -10.5 (bass, drums and Rhodes, in dB under the guitar).
# Softer and warmer since December 2026: the bass goes through a 250 Hz low-pass and comes down 35% (its notes
# already fade in over 30 ms, see band.py), and the guitar loses its 2 kHz edge and gets a soft echo and a little room.
# (The guitar's notes already start softly, with no spike at the start of each one, so its attack is left alone.)
import numpy as np, soundfile as sf, sys
import scipy.signal as ss
sr = 44100
def load(p):
    y, s = sf.read(p); assert s == sr, (p, s); return y if y.ndim == 2 else np.stack([y, y], 1)
def rms(a, t0=30, t1=150): s = a[int(t0 * sr):int(t1 * sr)]; return 20 * np.log10(np.sqrt((s ** 2).mean()) + 1e-12)
def biquad(kind, f0, q, gain_db=0):
    # the formulas a Web Audio BiquadFilterNode uses (the RBJ cookbook)
    w = 2 * np.pi * f0 / sr; c, al, A = np.cos(w), np.sin(w) / (2 * q), 10 ** (gain_db / 40)
    if kind == "lowpass": b, a = [(1 - c) / 2, 1 - c, (1 - c) / 2], [1 + al, -2 * c, 1 - al]
    elif kind == "highpass": b, a = [(1 + c) / 2, -1 - c, (1 + c) / 2], [1 + al, -2 * c, 1 - al]
    elif kind == "highshelf":
        r = 2 * np.sqrt(A) * al
        b = [A * (A + 1 + (A - 1) * c + r), -2 * A * (A - 1 + (A + 1) * c), A * (A + 1 + (A - 1) * c - r)]
        a = [A + 1 - (A - 1) * c + r, 2 * (A - 1 - (A + 1) * c), A + 1 - (A - 1) * c - r]
    else: b, a = [1 + al * A, -2 * c, 1 - al * A], [1 + al / A, -2 * c, 1 - al / A]   # "peaking"
    return np.array(b) / a[0], np.array(a) / a[0]
def run(f, x): return ss.lfilter(f[0], f[1], x, axis=0)
def loudness(x, t0=30, t1=150):
    # how loud it sounds, measured the way loudness meters do it (ITU-R BS.1770 K-weighting, without the gating)
    y = run(biquad("highpass", 38.135, 0.5003), run(biquad("highshelf", 1681.97, 0.7072, 4.0), x[int(t0 * sr):int(t1 * sr)]))
    return 10 * np.log10((y ** 2).mean(0).sum())

def echo(x, wet_db=-14, feedback=0.35, taps=6):
    # a soft dotted-eighth echo that bounces left, right, left..., each repeat darker than the one before
    d = int(round(0.75 * 0.49999 * sr)); y = x.mean(1)
    y = ss.lfilter(*ss.butter(1, [250 / (sr / 2), 3500 / (sr / 2)], "band"), y)
    out = np.zeros_like(x); g = 10 ** (wet_db / 20)
    for t in range(1, taps + 1):
        if t > 1: y = ss.lfilter(*ss.butter(1, 3000 / (sr / 2)), y)
        out[t * d:, (t - 1) % 2] += g * feedback ** (t - 1) * y[:len(x) - t * d]
    return out

def room(x, wet_db=-15, rt=1.8, pre=0.02):
    # a small hall: decaying noise, different on each side, the highs dying away sooner than the lows
    rng = np.random.default_rng(3); n = int(1.3 * rt * sr); t = np.arange(n) / sr; ir = np.zeros((n, 2))
    for lo, hi, r in ((None, 500, rt), (500, 2000, 0.9 * rt), (2000, 5000, 0.65 * rt), (5000, None, 0.4 * rt)):
        if lo is None: f = ss.butter(4, hi / (sr / 2), "low", output="sos")
        elif hi is None: f = ss.butter(4, lo / (sr / 2), "high", output="sos")
        else: f = ss.butter(4, [lo / (sr / 2), hi / (sr / 2)], "band", output="sos")
        ir += ss.sosfilt(f, rng.standard_normal((n, 2)), axis=0) * (10 ** (-3 * t / r))[:, None]
    ir[:int(0.005 * sr)] *= np.linspace(0, 1, int(0.005 * sr))[:, None]
    ir /= np.sqrt((ir ** 2).sum(0)); ir = np.vstack([np.zeros((int(pre * sr), 2)), ir])
    y = ss.lfilter(*ss.butter(2, 200 / (sr / 2), "high"), x.mean(1))
    wet = np.stack([ss.fftconvolve(y, ir[:, c])[:len(x)] for c in (0, 1)], 1)
    return wet * 10 ** (wet_db / 20)

lead = sum(load("sep/htdemucs_6s/%s.wav" % n) for n in ("guitar", "other", "piano", "vocals"))
b_, a_ = ss.butter(2, 65 / (sr / 2), "high"); lead = ss.filtfilt(b_, a_, lead, axis=0)   # no leftover rumble under the new bass
parts = {p: load(p + ".wav") for p in ("bass", "drums", "rhodes")}
n = max(len(lead), *(len(v) for v in parts.values())) + sr
def pad(a): return np.vstack([a, np.zeros((n - len(a), 2))])
lead = pad(lead); parts = {k: pad(v) for k, v in parts.items()}
target = {"bass": float(sys.argv[1]), "drums": float(sys.argv[2]), "rhodes": float(sys.argv[3])}   # dB relative to the guitar
gl = rms(lead); print("guitar %.1f dB" % gl)
# the guitar: 7 dB off its 2 kHz edge (it was as strong there as at 600 Hz), then a soft echo and a little room,
# then back up to the loudness it had, so the drums and Rhodes keep their balance with it
was = loudness(lead)
lead = run(biquad("peaking", 2200, 1.0, -7), lead)
lead = lead + echo(lead) + room(lead)
up = was - loudness(lead); lead *= 10 ** (up / 20); print("guitar brought back up %.1f dB" % up)
band = np.zeros_like(lead)
for k, v in parts.items():
    g = 10 ** ((gl + target[k] - rms(v)) / 20); v = v * g
    if k == "bass": v = 0.65 * run(biquad("lowpass", 250, 0.7071), v)    # through a 250 Hz low-pass, then 35% quieter
    band += v; print("%-6s set to %+.1f dB under the guitar (gain %.2f)" % (k, -target[k], g))
mix = lead + band
t0, t1 = 10.30, 181.2
mix = mix[int(t0 * sr):int(t1 * sr)]
f_in = int(0.15 * sr); mix[:f_in] *= np.linspace(0, 1, f_in)[:, None]
fo0 = int((178.6 - t0) * sr); L = len(mix) - fo0; mix[fo0:] *= np.cos(np.linspace(0, np.pi / 2, L))[:, None] ** 2
print("peak %.2f" % np.abs(mix).max())
sf.write("mix.wav", mix / max(1, np.abs(mix).max() / 0.95), sr)
