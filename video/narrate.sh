#!/bin/bash
# Add narration to rendered episodes without re-rendering the picture.
# Usage: video/narrate.sh [ep ...]      (default: all nine, all four languages)
# Needs video/out/<ep>-<lang>.silent.mp4 and .cues.json from render.mjs.
set -e
cd "$(dirname "$0")"
name() { case $1 in rent1) echo renting101-ep1;; rent2) echo renting101-ep2;; rent3) echo renting101-ep3;; *) echo money101-$1;; esac; }
EPS=${@:-aid credit paycheck taxes banking budget rent1 rent2 rent3}
for ep in $EPS; do for lang in en es ko zh; do
  python3 voice.py $ep $lang
  python3 audio.py out/$ep-$lang.cues.json out/$ep-$lang.wav
  ffmpeg -y -v error -i out/$ep-$lang.silent.mp4 -i out/$ep-$lang.wav -c:v copy \
    -af loudnorm=I=-16:TP=-1.5:LRA=11 -ar 44100 -c:a aac -b:a 128k -shortest -movflags +faststart \
    ../assets/videos/$(name $ep)-2027-$lang.mp4
done; done
node site-data.mjs   # refresh captions + transcripts from vo/timing
