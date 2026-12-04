# A bossa nova band (acoustic bass, brushes, Rhodes) under the guitar of an "Isn't She Lovely" cover.
# Times are seconds on the original recording's own timeline; the chords come from its bass line.
import json, math, random, sys, mido
random.seed(11)
J = json.load(open("chords.json"))
K = 0.49999                      # one beat (the recording is locked to 120 bpm)
D0 = float(sys.argv[1]) if len(sys.argv) > 1 else 0.530   # the first downbeat
SW = 0.56                        # where an off-beat eighth falls inside a beat (0.5 = straight)
TPB = 960
# the bars: the intro (under the quiet guitar), the body (from the original bass), the vamp, and the final chord
CB0 = J["bars"][0][0]               # the chord chart's own bar times (measured from the bass line)
roots = {int(round((b[0] - CB0) / (4 * K))): b[1] for b in J["bars"] if b[1]}
def bar_t(n): return D0 + n * 4 * K
first = 5                         # bar 5 starts at 10.5 s
# the song's 16-bar form, from where the guitar kicks in (18.5 s); it matches the original bass line bar for bar
FORM = ["Bb", "A", "D", "G", "C", "C", "F", "A", "D", "G", "C", "F", "D", "G", "C", "F"]
kick_in = first + 4
chart = []
for n in range(first, 200):
    t = bar_t(n)
    if n < kick_in: chart.append((n, ["D", "G", "C", "F"][n - first])); continue
    r = FORM[(n - kick_in) % 16]; chart.append((n, r))
    if t > 176 and r == "F": break           # end on the F that closes the form, after the guitar's last phrase
QUAL = {"D":"m11", "G":"13(no3)", "C":"9sus4", "F":"6/9", "Bb":"6/9", "A":"7b9(no3)"}
# Rhodes voicings (rootless, around middle C) and bass roots
# open voicings that leave out whichever note the guitar bends (C/C# on A, E/Eb on D, B/Bb on G, A/Ab on Bb)
VOICE = {"D":[53,57,60,67], "G":[53,57,62,64], "C":[53,55,58,62], "F":[57,60,62,67], "Bb":[62,65,67,72], "A":[55,58,64,67]}
import os
VARIANT = os.environ.get("VARIANT", "new")
if VARIANT == "old": VOICE = {"D":[53,57,60,64], "G":[53,57,59,64], "C":[53,55,58,62], "F":[57,62,67,72], "Bb":[62,65,69,72], "A":[55,58,61,64]}
if VARIANT == "wrong": VOICE = {k:[p + 1 for p in v] for k, v in VOICE.items()}
PC = {"C":0,"Db":1,"D":2,"Eb":3,"E":4,"F":5,"Gb":6,"G":7,"Ab":8,"A":9,"Bb":10,"B":11}
def bass_root(r):
    p = PC[r]; n = 36 + p           # C2..B2
    return n if n <= 43 else n - 12  # keep it low: A1 (33) .. G2 (43)
def fifth(r): rt = bass_root(r); return rt + 7 if rt + 7 <= 45 else rt - 5
print(" ".join("%s%s" % (r, QUAL[r]) for _, r in chart))
ev = {"bass": [], "rhodes": [], "drums": []}     # (time s, dur s, note, vel)
def at(n, beat): # time of a position in bar n, with off-beat eighths delayed (swing)
    whole = int(beat); frac = beat - whole
    if abs(frac - 0.5) < 1e-6: frac = SW
    return bar_t(n) + (whole + frac) * K
def hum(t, ms): return t + random.uniform(-ms, ms) / 1000
last = chart[-1][0]
for i, (n, r) in enumerate(chart):
    nxt = chart[i + 1][1] if i + 1 < len(chart) else None
    intro = bar_t(n) < 18.4; final = n == last
    lvl = 0.8 if intro else 1.0
    # --- bass: root on 1, fifth on the "and" of 2 and on 3, and the next root pushed onto the "and" of 4
    if final:
        ev["bass"].append((hum(at(n, 0), 3), 4 * K * 1.9, bass_root(r) - 0, int(80 * lvl)))
    else:
        rt, fi = bass_root(r), fifth(r)
        ev["bass"] += [(hum(at(n, 0), 4), 1.35 * K, rt, int(random.randint(84, 92) * lvl)),
                       (hum(at(n, 1.5), 4), 0.42 * K, fi, int(random.randint(66, 74) * lvl)),
                       (hum(at(n, 2), 4), 1.35 * K, fi, int(random.randint(78, 86) * lvl))]
        if nxt: ev["bass"].append((hum(at(n, 3.5), 4), 0.45 * K, bass_root(nxt), int(random.randint(68, 76) * lvl)))
    # --- Rhodes: a two-bar comping figure; every other bar pushes the next chord in early
    V = VOICE[r]
    def chord(t, dur, notes, v):
        for k, p in enumerate(notes): ev["rhodes"].append((hum(t, 5) + k * 0.004, dur, p, max(20, int(v * lvl) + random.randint(-4, 4))))
    if final:
        chord(at(n, 0), 4 * K * 1.9, V + [V[0] + 12], 58)
    elif (n - first) % 2 == 0:
        if i == 0 or (chart[i - 1][0] - first) % 2 == 1: chord(at(n, 0), 1.4 * K, V, 60)   # (unless the previous bar pushed it)
        chord(at(n, 1.5), 0.9 * K, V, 50)
        if nxt: chord(at(n, 3.5), 1.9 * K, VOICE[nxt], 58)                                   # push the next chord
    else:
        chord(at(n, 1.5), 0.9 * K, V, 50)
        chord(at(n, 3), 0.45 * K, V, 44)
    # --- brushes: taps on every eighth, a swirl every two beats, the rim click on the bossa clave, soft kick and hi-hat foot
    if final:
        ev["drums"] += [(at(n, 0), 2.5, 40, 70), (at(n, 0), 3.5, 51, 52), (at(n, 0), 0.4, 35, 36)]
        continue
    for e in range(8):
        beat = e / 2
        ev["drums"].append((hum(at(n, beat), 6), 0.2, 38, int((random.randint(44, 52) if e % 2 == 0 else random.randint(30, 38)) * lvl)))
    ev["drums"] += [(hum(at(n, 0), 3), 1.0, 40, int(48 * lvl)), (hum(at(n, 2), 3), 1.0, 40, int(42 * lvl))]
    clave = [0, 3, 6] if (n - first) % 2 == 0 else [2, 5]      # 3-2 bossa clave, in eighths
    for e in clave: ev["drums"].append((hum(at(n, e / 2), 4), 0.2, 37, int(random.randint(62, 70) * lvl)))
    for beat, v in ((0, 34), (1.5, 22), (2, 30), (3.5, 20)): ev["drums"].append((hum(at(n, beat), 3), 0.3, 35, int(v * lvl)))   # felt more than heard
    for beat in (1, 3): ev["drums"].append((hum(at(n, beat), 3), 0.2, 44, int(38 * lvl)))
def write(name, evs, ch, program, bank=0, pan=64, rev=40, attack=None):
    m = mido.MidiFile(ticks_per_beat=TPB); tr = mido.MidiTrack(); m.tracks.append(tr)
    tr.append(mido.MetaMessage("set_tempo", tempo=int(round(K * 1e6)), time=0))
    if bank is not None: tr.append(mido.Message("control_change", channel=ch, control=0, value=bank, time=0))
    tr += [mido.Message("program_change", channel=ch, program=program, time=0),
           mido.Message("control_change", channel=ch, control=10, value=pan, time=0), mido.Message("control_change", channel=ch, control=91, value=rev, time=0),
           mido.Message("control_change", channel=ch, control=93, value=0, time=0), mido.Message("control_change", channel=ch, control=7, value=110, time=0)]
    if attack:   # a slower fade-in for every note: an NRPN on the volume envelope's attack (SoundFont generator 34)
        tc = 1200 * math.log2(attack) + 12000          # added to the instrument's own attack, which is FluidR3's default 1 ms
        data = 8192 + int(round(tc / 2))               # FluidSynth reads this NRPN in steps of 2 timecents
        tr += [mido.Message("control_change", channel=ch, control=c, value=v, time=0) for c, v in ((99, 120), (98, 34), (38, data & 127), (6, data >> 7))]
    raw = []
    for t, d, p, v in evs:
        raw.append((int(round(t / K * TPB)), 1, p, max(1, min(127, v)))); raw.append((int(round((t + d) / K * TPB)), 0, p, 0))
    raw.sort(key=lambda x: (x[0], x[1])); last = 0
    for tk, on, p, v in raw:
        tr.append(mido.Message("note_on", channel=ch, note=p, velocity=v if on else 0, time=max(0, tk - last))); last = max(last, tk)
    m.save(name + ".mid")
write("bass", ev["bass"], 0, 32, pan=64, rev=20, attack=0.030)   # each pluck fades in over 30 ms instead of 1 ms: no click
write("rhodes", ev["rhodes"], 1, 4, pan=44, rev=55)
write("drums", ev["drums"], 9, 40, bank=None, pan=70, rev=35)   # channel 10 is the drum channel: program 40 there is the Brush kit
print("bars", len(chart), "ends at %.2f s" % (bar_t(last) + 8 * K))
