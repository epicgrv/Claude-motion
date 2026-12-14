# Finishing passes for the TruSense reels.
#   music <in> <out> <bed>                       : lay a quiet music bed under the voice (video stream copied)
#   part  <in> <out> <start> <end> <badge_at|-> : cut one Q&A video out of the master and add the founder badge
import subprocess, sys

SC = '/tmp/claude-0/s/720087374437/scratchpad/'
LT = SC + 'r1/lt.png'
ENC = ['-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
       '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv']


def dur(f):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                                          '-of', 'csv=p=0', f]))


def music(src, out, bed, level=-29):
    d = dur(src)
    fc = (f"[1:a]atrim=0:{d:.3f},asetpts=N/SR/TB,loudnorm=I={level}:TP=-8:LRA=7,aresample=48000,"
          f"aformat=channel_layouts=stereo,afade=t=in:d=0.8,afade=t=out:st={d - 1.6:.3f}:d=1.6[m];"
          f"[0:a][m]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.89[a]")
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-i', bed, '-filter_complex', fc,
                    '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k',
                    '-movflags', '+faststart', out], check=True)


def part(src, out, t0, t1, badge_at):
    t0, t1 = float(t0), float(t1)
    cmd = ['ffmpeg', '-v', 'error', '-y', '-ss', f'{t0:.3f}', '-t', f'{t1 - t0:.3f}', '-i', src]
    if badge_at == '-':
        fc = "[0:v]null[v]"
    else:
        b = float(badge_at)
        cmd += ['-loop', '1', '-framerate', '50', '-i', LT]
        fc = (f"[1:v]format=rgba,fade=t=in:st={b:.2f}:d=0.4:alpha=1,fade=t=out:st={b + 4.2:.2f}:d=0.4:alpha=1[lt];"
              f"[0:v][lt]overlay=x=0:y='-230+if(lt(t,{b:.2f}),24,if(lt(t,{b + 0.4:.2f}),24*(1-(t-{b:.2f})/0.4),0))'"
              f":eval=frame:shortest=1:format=auto[v]")
    fc += f";[0:a]afade=t=in:d=0.02,afade=t=out:st={t1 - t0 - 0.05:.3f}:d=0.05[a]"
    subprocess.run(cmd + ['-filter_complex', fc, '-map', '[v]', '-map', '[a]', *ENC,
                          '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', out], check=True)


if __name__ == '__main__':
    {'music': music, 'part': part}[sys.argv[1]](*sys.argv[2:])
