# Builds the "Rahul, Founder | TRUSENSE" lower third (1080x1920 RGBA) and a standalone logo PNG.
# The logo is a recreation of the TruSense wordmark as seen on the product (TV outline + antenna).
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

out_lt, out_logo = sys.argv[1], sys.argv[2]
S = 4  # supersample
F = '/usr/share/fonts/opentype/inter/'
WHITE = (255, 255, 255, 255)


def logo(height):
    """TruSense logo, white on transparent, `height` px tall (final size)."""
    h = height * S
    font = ImageFont.truetype(F + 'Inter-ExtraBold.otf', int(h * 0.62))
    word = 'TRUSENSE'
    # wide, extended letterforms: render then stretch horizontally
    tw = int(font.getlength(word) + len(word) * h * 0.06)
    txt = Image.new('L', (tw, h), 0)
    d = ImageDraw.Draw(txt)
    x = 0
    for ch in word:
        d.text((x, h * 0.5), ch, font=font, fill=255, anchor='lm')
        x += font.getlength(ch) + h * 0.06
    txt = txt.resize((int(tw * 1.32), h), Image.LANCZOS)
    stroke = max(2, int(h * 0.055))
    pad = int(h * 0.12)
    tv_w = int(h * 0.62)          # TV box wraps the "T"
    W = txt.width + pad * 2 + stroke
    img = Image.new('L', (W, int(h * 1.45)), 0)
    top = int(h * 0.45)
    img.paste(txt, (pad + stroke, top), txt)
    d = ImageDraw.Draw(img)
    # TV outline: left side, top and bottom edges around the T, rounded corners
    x0, y0 = stroke // 2 + int(h * 0.02), top + int(h * 0.12)
    x1, y1 = pad + stroke + tv_w, top + int(h * 0.88)
    d.rounded_rectangle([x0, y0, x1, y1], radius=int(h * 0.16), outline=255, width=stroke)
    # open the right side of the box so it flows into the wordmark
    d.rectangle([x1 - stroke - 1, y0 + stroke + int(h * 0.12), x1 + 2, y1 - stroke - int(h * 0.12)], fill=0)
    img.paste(txt, (pad + stroke, top), txt)
    # antenna "V"
    cx = (x0 + x1) // 2 + int(h * 0.04)
    d.line([(cx - int(h * 0.20), top - int(h * 0.30)), (cx, y0)], fill=255, width=stroke)
    d.line([(cx + int(h * 0.20), top - int(h * 0.30)), (cx, y0)], fill=255, width=stroke)
    out = Image.new('RGBA', img.size, WHITE)
    out.putalpha(img)
    return out.resize((img.width // S, img.height // S), Image.LANCZOS)


if len(sys.argv) > 3:   # official logo PNG (white on transparent)
    src = Image.open(sys.argv[3]).convert('RGBA')
    LH = 58
    lg = src.resize((round(src.width * LH / src.height), LH), Image.LANCZOS)
else:
    lg = logo(46)
lg.save(out_logo)

# lower third
W, H = 1080, 1920
lt = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0))
d = ImageDraw.Draw(lt)
name_f = ImageFont.truetype(F + 'Inter-SemiBold.otf', 46 * S)
role_f = ImageFont.truetype(F + 'Inter-Regular.otf', 46 * S)
name, role = 'Rahul,', ' Founder'
nw, rw = name_f.getlength(name), role_f.getlength(role)
gap, div = 34 * S, 3 * S
lgS = lg.resize((lg.width * S, lg.height * S), Image.LANCZOS)
total = nw + rw + gap * 2 + div + lgS.width
cy = 1580 * S
bx0 = (W * S - total) / 2
# soft translucent pill behind for legibility on bright walls
padx, pady = 40 * S, 30 * S
pill = Image.new('RGBA', lt.size, (0, 0, 0, 0))
ImageDraw.Draw(pill).rounded_rectangle(
    [bx0 - padx, cy - lgS.height / 2 - pady, bx0 + total + padx, cy + lgS.height / 2 + pady],
    radius=26 * S, fill=(40, 40, 40, 120))
lt = Image.alpha_composite(lt, pill)
d = ImageDraw.Draw(lt)
x = bx0
d.text((x, cy), name, font=name_f, fill=WHITE, anchor='lm'); x += nw
d.text((x, cy), role, font=role_f, fill=(235, 235, 235, 255), anchor='lm'); x += rw + gap
d.rectangle([x, cy - 30 * S, x + div, cy + 30 * S], fill=(255, 255, 255, 200)); x += div + gap
lt.alpha_composite(lgS, (int(x), int(cy - lgS.height / 2)))
lt.resize((W, H), Image.LANCZOS).save(out_lt)
