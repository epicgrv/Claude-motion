#!/usr/bin/env python3
"""TruSense end slide: blur + darken the last moment, fade the white logo in, hold.
usage: endcard.py <in> <out> [blur_start] [hold] [trim_start]
blur_start defaults to 0.45s before the input ends; hold (seconds added) defaults to 2.3.
"""
import os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
LOGO = os.path.join(HERE, '..', 'assets', 'trusense_logo_white.png')
BED = os.environ.get('BED', '/tmp/claude-0/s/720087374437/scratchpad/bgm/bed.wav')

src, out = sys.argv[1], sys.argv[2]
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src],
                           capture_output=True, text=True).stdout)
ss = float(sys.argv[5]) if len(sys.argv) > 5 else 0.0
dur -= ss
b0 = float(sys.argv[3]) if len(sys.argv) > 3 and sys.argv[3] != '-' else dur - 0.45
hold = float(sys.argv[4]) if len(sys.argv) > 4 else 2.3
total = dur + hold
pad = total - b0                     # music swell length
fc = (f"[0:v]tpad=stop_mode=clone:stop_duration={hold},split[a][b];"
      f"[b]gblur=sigma=28,eq=brightness=-0.17:saturation=0.9,format=yuva420p,"
      f"fade=t=in:st={b0:.3f}:d=0.6:alpha=1[bl];[a][bl]overlay=format=auto[v1];"
      f"[1:v]scale=620:-1,format=rgba,fade=t=in:st={b0 + 0.3:.3f}:d=0.5:alpha=1[lg];"
      f"[v1][lg]overlay=(W-w)/2:(H-h)/2:shortest=1,format=yuv420p[v];"
      f"[0:a]afade=t=in:d=0.03,afade=t=out:st={b0 + 0.25:.3f}:d=0.5,apad[va];"
      f"[2:a]loudnorm=I=-29:TP=-8,aresample=48000,aformat=channel_layouts=stereo,"
      f"afade=t=in:d=0.5,afade=t=out:st={pad - 0.8:.3f}:d=0.8,"
      f"adelay={int(b0 * 1000)}|{int(b0 * 1000)}[m];"
      f"[va][m]amix=inputs=2:duration=first:normalize=0,atrim=0:{total:.3f},alimiter=limit=0.89[au]")
fps = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=r_frame_rate',
                      '-of', 'csv=p=0', src], capture_output=True, text=True).stdout.strip()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{ss:.3f}', '-i', src,
                '-loop', '1', '-framerate', fps, '-t', f'{total:.3f}', '-i', LOGO,
                '-ss', '31.5', '-t', f'{pad + 0.1:.3f}', '-i', BED,
                '-filter_complex', fc, '-map', '[v]', '-map', '[au]', '-t', f'{total:.3f}',
                '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
                '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-r', fps,
                '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', out], check=True)
print(out, round(total, 2))
