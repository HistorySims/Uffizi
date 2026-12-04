import numpy as np, soundfile as sf, sys
sr = 44100
def load(p):
    y, s = sf.read(p); assert s == sr, (p, s); return y if y.ndim == 2 else np.stack([y, y], 1)
lead = sum(load("sep/htdemucs_6s/%s.wav" % n) for n in ("guitar", "other", "piano", "vocals"))
import scipy.signal as ss
b_, a_ = ss.butter(2, 65 / (sr / 2), "high"); lead = ss.filtfilt(b_, a_, lead, axis=0)   # no leftover rumble under the new bass
parts = {p: load(p + ".wav") for p in ("bass", "drums", "rhodes")}
n = max(len(lead), *(len(v) for v in parts.values())) + sr
def pad(a): return np.vstack([a, np.zeros((n - len(a), 2))])
lead = pad(lead); parts = {k: pad(v) for k, v in parts.items()}
def rms(a, t0=30, t1=150): s = a[int(t0 * sr):int(t1 * sr)]; return 20 * np.log10(np.sqrt((s ** 2).mean()) + 1e-12)
target = {"bass": float(sys.argv[1]), "drums": float(sys.argv[2]), "rhodes": float(sys.argv[3])}   # dB relative to the guitar
gl = rms(lead); print("guitar %.1f dB" % gl)
band = np.zeros_like(lead)
for k, v in parts.items():
    g = 10 ** ((gl + target[k] - rms(v)) / 20); band += v * g; print("%-6s set to %+.1f dB under the guitar (gain %.2f)" % (k, -target[k], g))
mix = lead + band
t0, t1 = 10.30, 181.2
mix = mix[int(t0 * sr):int(t1 * sr)]
f_in = int(0.15 * sr); mix[:f_in] *= np.linspace(0, 1, f_in)[:, None]
fo0 = int((178.6 - t0) * sr); L = len(mix) - fo0; mix[fo0:] *= np.cos(np.linspace(0, np.pi / 2, L))[:, None] ** 2
print("peak %.2f" % np.abs(mix).max())
sf.write("mix.wav", mix / max(1, np.abs(mix).max() / 0.95), sr)
