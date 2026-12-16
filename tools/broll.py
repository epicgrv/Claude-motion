# B-roll cutaway layer: graded product shots laid over the edited talking timeline.
# The voice track underneath is untouched, so cutaways never cause audio dips.
import os, subprocess
import autozoom as AZ

D = '/tmp/claude-0/s/720087374437/scratchpad/drv/raw/'
_dur = {}


def src_dur(src):
    if src not in _dur:
        _dur[src] = float(subprocess.check_output(
            ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', D + src + '.MP4']))
    return _dur[src]


def inject(fc, cmd, clips, lut, outdir):
    """clips: [(t0, t1, src, v_in, fy, z0, z1[, fade])] in timeline seconds; fade = soft dissolve in/out (s).
    Renders each cutaway, adds it as an input and overlays it on [vc] -> [vb]."""
    jobs, files = [], []
    for k, (t0, t1, src, vi, fy, z0, z1, *_) in enumerate(clips):
        d = t1 - t0 + 0.04          # one spare frame so no base frame flashes at the cut
        vi = max(0.0, min(vi, src_dur(src) - d - 0.05))
        f = os.path.join(outdir, f'b{k}_{src}_{vi:.2f}_{d:.2f}.mov')
        files.append(f)
        if not os.path.exists(f):
            vf = AZ.make_vf([(0, z0), (d, z1)], fy, None, lut)
            jobs.append((f, ['ffmpeg', '-nostdin', '-v', 'error', '-y', '-threads', '2', '-ss', f'{vi:.3f}',
                             '-i', D + src + '.MP4', '-t', f'{d:.3f}', '-an', '-vf', vf,
                             '-c:v', 'prores_ks', '-profile:v', '3', f]))
    AZ.render_all(jobs, workers=3)
    base = cmd.count('-i')
    cur = 'vc'
    for k, ((t0, t1, *rest), f) in enumerate(zip(clips, files)):
        cmd += ['-i', f]
        fd = rest[5] if len(rest) > 5 else 0
        fin, fout = fd if isinstance(fd, tuple) else (fd, fd)
        fade = "format=yuva422p10le," if (fin or fout) else ""
        if fin:
            fade += f"fade=t=in:st=0:d={fin}:alpha=1,"
        if fout:
            fade += f"fade=t=out:st={t1 - t0 - fout:.3f}:d={fout}:alpha=1,"
        fc.insert(-2, f"[{base + k}:v]{fade}setpts=PTS-STARTPTS+{t0:.3f}/TB[bi{k}]")
        fc.insert(-2, f"[{cur}][bi{k}]overlay=eof_action=pass:repeatlast=0:"
                      f"enable='between(t,{t0:.3f},{(t1 - 0.001) if fout else (t1 + 0.019):.3f})'[bo{k}]")
        cur = f'bo{k}'
    fc[-2] = fc[-2].replace('[vc][lt]', f'[{cur}][lt]')
    return fc, cmd
