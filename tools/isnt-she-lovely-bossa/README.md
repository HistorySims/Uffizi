# How audio/isnt-she-lovely-bossa.mp3 was made

The guitar is Lele Rambelli's cover of *Isn't She Lovely* (CC BY-NC-SA, Jamendo, via the Internet Archive:
`jamendo-563654`). Its own bass and drums were taken out and a bossa nova band was written underneath.

1. Split the cover into parts: `python3 -m demucs -n htdemucs_6s raw.wav` (guitar, bass, drums, piano, vocals, other).
   Everything except the original bass and drums is kept as "the guitar".
2. The recording is locked to 120 bpm (a beat every 0.49999 s). Bars start at 0.4985 s + 2 s each, which puts the new
   drums where the original drums hit (measured from the start of each hit, within a millisecond).
3. `chords.json` holds the chords read from the original bass line. The song in this cover is in F major and runs
   a 16-bar form from 18.5 s: Bb A D G C C F A | D G C F D G C F.
4. `python3 band.py 0.4985` writes `bass.mid`, `rhodes.mid` and `drums.mid`: acoustic bass in the bossa rhythm with
   each chord pushed onto the "and" of 4, brushes with a rim-click bossa clave and a soft kick, and Rhodes chords in
   open voicings (Dm11, G13, C9sus4, F6/9, Bb6/9, A7b9) that leave out the notes the guitarist bends. The eighths
   lean a little (0.56 instead of 0.5) because the original groove swings.
5. Each part is played with FluidR3_GM (Acoustic Bass, Rhodes EP, the Brush kit):
   `fluidsynth -ni -g 0.5 -r 44100 -R 1 -C 0 -o synth.reverb.room-size=0.45 -o synth.reverb.level=0.7 -F bass.wav FluidR3_GM.sf2 bass.mid`
6. `python3 mix.py -8 -11 -10.5` sets the bass, drums and Rhodes 8, 11 and 10.5 dB under the guitar, trims the start to
   10.3 s (four bars before the guitar kicks in) and fades the final chord. Then ffmpeg: a gentle compressor and
   loudness -23.5 LUFS, like the other tracks.
