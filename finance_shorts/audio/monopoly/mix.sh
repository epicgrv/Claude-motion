#!/bin/bash
# Balanced mix (voice > sound effects > music), from the audio-mixing rules:
#   voice   ~ -16 LUFS stem (loudest, always clear)
#   effects ~ -25 LUFS stem, lightly ducked under the voice
#   music   ~ -27 LUFS stem, EQ dip at the voice band (2-4 kHz) + ducked under the voice
#   final   -14 LUFS integrated, true peak -1.5 dBTP
# usage: ./mix.sh [music.wav]   ->  mix.wav
set -e
cd "$(dirname "$0")"
LN="loudnorm=I=%s:TP=-3:LRA=20"
ffmpeg -y -loglevel error -i vo_tight.wav -af "aresample=48000,aformat=channel_layouts=stereo,$(printf "$LN" -16)" -ar 48000 _vo.wav
ffmpeg -y -loglevel error -i sfx.wav -af "aresample=48000,$(printf "$LN" -25)" -ar 48000 _sfx.wav
if [ -n "$1" ]; then
  ffmpeg -y -loglevel error -i "$1" -af "aresample=48000,aformat=channel_layouts=stereo,equalizer=f=2800:t=o:w=1.6:g=-5,$(printf "$LN" -27),afade=t=out:st=47.9:d=0.65" -ar 48000 _mus.wav
  ffmpeg -y -loglevel error -i _vo.wav -i _sfx.wav -i _mus.wav -filter_complex \
    "[0]asplit=3[v][k1][k2];[1][k1]sidechaincompress=threshold=0.05:ratio=2:attack=10:release=250[s];[2][k2]sidechaincompress=threshold=0.03:ratio=4:attack=15:release=400[m];[v][s][m]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 mix.wav
else
  ffmpeg -y -loglevel error -i _vo.wav -i _sfx.wav -filter_complex \
    "[0]asplit=2[v][k1];[1][k1]sidechaincompress=threshold=0.05:ratio=2:attack=10:release=250[s];[v][s]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 mix.wav
fi
rm -f _vo.wav _sfx.wav _mus.wav
ffmpeg -i mix.wav -af loudnorm=print_format=summary -f null - 2>&1 | grep -E "Input Integrated|Input True Peak"
