# How audio/isnt-she-lovely-quartet.mp3 was made: python3 this file (needs mido), then
#   fluidsynth -ni -g 0.6 -r 44100 -R 1 -C 0 -F quartet.wav FluidR3_GM.sf2 quartet.mid
# then ffmpeg: fade out over the last 4.5 s and level to -23.5 LUFS.
# A gentle string quartet over the chord loop C#m7 - F#7 - Bmaj7 - G#7 (the progression under "Isn't She Lovely").
# The melody is new. Bars are 4 beats; times are in beats.
import random, mido
random.seed(4)
TPB = 480; BPM = 66
# inner voices (violin 2, viola) and cello, per chord
CH = {"C#m7":dict(v2=71, va=64, vc=49), "F#7":dict(v2=70, va=64, vc=42), "Bmaj7":dict(v2=70, va=63, vc=47), "G#7":dict(v2=72, va=63, vc=44)}
LOOP = ["C#m7", "F#7", "Bmaj7", "G#7"]
q, h, dh, w, e = 1, 2, 3, 4, 0.5
A  = [[(76,q),(80,h),(83,q)], [(82,dh),(80,q)], [(78,h),(75,q),(78,q)], [(78,h),(75,q),(72,q)]]
A2 = [[(73,h),(76,q),(80,q)], [(85,h),(82,h)], [(83,q),(82,q),(78,h)], [(75,dh),(72,q)]]
B  = [[(80,q),(83,e),(85,e),(88,h)], [(85,h),(82,q),(80,q)], [(78,q),(82,q),(87,h)], [(84,q),(87,q),(90,q),(87,q)]]
B2 = [[(88,dh),(85,q)], [(82,h),(80,q),(78,q)], [(78,h),(75,h)], [(72,h),(75,q),(80,q)]]
FORM = [("intro",None),("pad",A),("pad",A2),("pulse",B),("pulse",B2),("walk",A),("walk",A2),("end",None)]
tracks = {n:[] for n in ("v1","v2","va","vc")}   # (start beat, dur, note, vel)
def note(t, s, d, n, v): tracks[t].append((s, d, n, v))
bar = 0
for kind, mel in FORM:
    bars = 2 if kind == "end" else 4
    for i in range(bars):
        c = CH["C#m7" if kind == "end" else LOOP[i]]; s0 = bar * 4
        soft = kind in ("intro", "end")
        if kind == "pulse":   # inner voices breathe in quarter notes
            for b in range(4):
                note("v2", s0 + b, 0.95, c["v2"], 44 + (6 if b % 2 == 0 else 0))
                note("va", s0 + b, 0.95, c["va"], 42 + (6 if b % 2 == 0 else 0))
        else:
            note("v2", s0, 4.05, c["v2"], 38 if soft else 46); note("va", s0, 4.05, c["va"], 36 if soft else 44)
        if kind == "walk":    # the cello walks: root, fifth, octave, approach
            r = c["vc"]; nxt = CH[LOOP[(i + 1) % 4]]["vc"]
            for b, n in enumerate([r, r + 7, r + 12, nxt + (1 if nxt < r else -1)]): note("vc", s0 + b, 0.98, n, 54)
        else:
            note("vc", s0, 4.05, c["vc"], 40 if soft else 52)
        if mel:
            t = s0
            for n, d in mel[i]: note("v1", t, d * 1.02, n, 58 + random.randint(-5, 5) + (6 if d >= 2 else 0)); t += d
        if kind == "end" and i == 0: note("v1", s0, 7.5, 80, 50)
        bar += 1
mid = mido.MidiFile(ticks_per_beat=TPB)
PROG = {"v1":40, "v2":40, "va":41, "vc":42}; PAN = {"v1":40, "v2":56, "va":76, "vc":92}
total_beats = bar * 4
for ch, (name, evs) in enumerate(tracks.items()):
    tr = mido.MidiTrack(); mid.tracks.append(tr)
    if ch == 0: tr.append(mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(BPM), time=0))
    tr += [mido.Message("program_change", channel=ch, program=PROG[name], time=0), mido.Message("control_change", channel=ch, control=10, value=PAN[name], time=0),
           mido.Message("control_change", channel=ch, control=91, value=70, time=0), mido.Message("control_change", channel=ch, control=93, value=0, time=0)]
    raw = []
    for s, d, n, v in evs:
        j = random.uniform(-0.02, 0.02)
        raw.append((int((s + j) * TPB), 1, n, v)); raw.append((int((s + d) * TPB), 0, n, 0))
    # expression: each bar swells and settles; the whole piece fades in and out
    for b in range(bar):
        for k, val in enumerate([88, 100, 108, 96]):
            fade = min(1, (b + 0.5) / 2, (bar - b) / 1.5)
            raw.append((int((b * 4 + k) * TPB), 2, 11, int(val * (0.55 + 0.45 * fade))))
    raw.sort(key=lambda x: (x[0], x[1]))
    last = 0
    for t, kind, a, b in raw:
        dt = max(0, t - last); last = max(last, t)
        if kind == 2: tr.append(mido.Message("control_change", channel=ch, control=a, value=b, time=dt))
        else: tr.append(mido.Message("note_on", channel=ch, note=a, velocity=b if kind else 0, time=dt))
mid.save("quartet.mid"); print("bars", bar, "seconds %.1f" % (total_beats * 60 / BPM))
