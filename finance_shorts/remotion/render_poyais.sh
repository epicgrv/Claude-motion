#!/bin/bash
# full-res render in chunks (resumable): out/poyais/chunk_XX.mp4
cd "$(dirname "$0")"; mkdir -p out/poyais
TOTAL=$1; STEP=300; i=0
for ((a=0; a<TOTAL; a+=STEP)); do
  b=$((a+STEP-1)); [ $b -ge $TOTAL ] && b=$((TOTAL-1))
  f=$(printf "out/poyais/chunk_%02d.mp4" $i)
  if [ ! -f "$f" ]; then PROPS='{"post":{"captions":false}}' node media.mjs src/index.tsx PoyaisShort "$f.tmp.mp4" $a $b 1 2 >> out/poyais/render.log 2>&1 && mv "$f.tmp.mp4" "$f"; fi
  echo "chunk $i $a-$b $(date +%T)" >> out/poyais/progress.log
  i=$((i+1))
done
echo ALLDONE >> out/poyais/progress.log
