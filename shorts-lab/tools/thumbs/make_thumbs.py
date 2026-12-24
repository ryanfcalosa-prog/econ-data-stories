# Molipedia new-style thumbnails (1280x720): big recognisable object on the right,
# 2-line text on the left, bottom-right corner kept clear for the duration badge.
# usage: python3 make_thumbs.py OUTDIR [key ...]
import sys, os, subprocess
FONT = "file:///home/user/repo/shorts-lab/molikit/fonts/Poppins-Black.ttf"
INK = "#1B1F26"
def frame(bg1, bg2, glow, art, l1, l2, c1="#FFD60A", c2="#FFFFFF", size=118):
    return f'''<html><head><style>@font-face{{font-family:P;src:url({FONT})}}body{{margin:0}}text{{font-family:P}}</style></head><body>
<svg width="1280" height="720" viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{bg1}"/><stop offset="1" stop-color="{bg2}"/></linearGradient>
<radialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="{glow}" stop-opacity="0.45"/><stop offset="1" stop-color="{glow}" stop-opacity="0"/></radialGradient>
<linearGradient id="steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8E99A6"/><stop offset="0.35" stop-color="#F1F4F7"/><stop offset="0.6" stop-color="#C3CBD4"/><stop offset="1" stop-color="#6F7A87"/></linearGradient>
<linearGradient id="vert" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.5"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>
<filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="16" stdDeviation="16" flood-color="#000" flood-opacity="0.5"/></filter></defs>
<rect width="1280" height="720" fill="url(#bg)"/><circle cx="880" cy="340" r="440" fill="url(#glow)"/>
{art}
<text x="40" y="280" font-size="{size}" fill="{c1}" stroke="#000" stroke-width="12" paint-order="stroke" letter-spacing="-2">{l1}</text>
<text x="40" y="{280 + int(size*1.06)}" font-size="{size}" fill="{c2}" stroke="#000" stroke-width="12" paint-order="stroke" letter-spacing="-2">{l2}</text>
</svg></body></html>'''

def steam(x, y, s=1, op=0.85):
    return f'<g fill="none" stroke="#FFFFFF" stroke-width="{10*s}" stroke-linecap="round" opacity="{op}" transform="translate({x} {y}) scale({s})"><path d="M0,0 c-22,-30 22,-55 0,-88 c-17,-25 12,-42 5,-62"/><path d="M46,-10 c20,-26 -20,-48 0,-76"/><path d="M-46,-8 c-16,-22 16,-40 0,-62"/></g>'

T = {}
# 25 Dec pressure cooker
T['pc'] = dict(bg1="#2B1A12", bg2="#5A2A14", glow="#FF8A3D", l1="HOTTER THAN", l2="BOILING", size=96, art=f'''
<rect x="0" y="610" width="1280" height="110" fill="#24150F"/>
<g transform="translate(25 -10)">
<g filter="url(#sh)"><path d="M640,330 H1120 V560 Q1120,600 1080,600 H680 Q640,600 640,560 Z" fill="url(#steel)" stroke="{INK}" stroke-width="10"/></g>
<rect x="640" y="380" width="480" height="20" fill="#000" opacity="0.12"/>
<rect x="1120" y="400" width="120" height="34" rx="16" fill="#212529" stroke="{INK}" stroke-width="7"/>
<path d="M620,330 Q880,236 1140,330 Z" fill="url(#steel)" stroke="{INK}" stroke-width="10"/>
<rect x="610" y="316" width="540" height="30" rx="14" fill="#ADB5BD" stroke="{INK}" stroke-width="8"/>
<rect x="520" y="300" width="130" height="36" rx="16" fill="#212529" stroke="{INK}" stroke-width="7"/>
<rect x="852" y="228" width="56" height="44" rx="10" fill="#495057" stroke="{INK}" stroke-width="7"/>
<circle cx="1010" cy="276" r="46" fill="#F8F9FA" stroke="{INK}" stroke-width="8"/>
<path d="M974,292 A40,40 0 0 1 1046,292" fill="none" stroke="#FF6B6B" stroke-width="10"/>
<line x1="1010" y1="276" x2="1040" y2="250" stroke="#E03131" stroke-width="7" stroke-linecap="round"/>
<circle cx="1010" cy="276" r="7" fill="{INK}"/>
{steam(880, 220, 1.25)}
<g fill="#4DABF7" stroke="{INK}" stroke-width="4">{''.join(f'<path d="M{692+i*46},640 q18,-78 34,0 z"/>' for i in range(9))}</g>
<rect x="660" y="626" width="440" height="22" rx="8" fill="#343A40" stroke="{INK}" stroke-width="5"/>
<g fill="#FFD8A8" opacity="0.9"><circle cx="760" cy="470" r="14"/><circle cx="820" cy="520" r="10"/><circle cx="960" cy="480" r="12"/><circle cx="1040" cy="530" r="9"/></g>
</g>''')
# 26 Dec super glue
T['gl'] = dict(bg1="#13203A", bg2="#24446B", glow="#74C0FC", l1="JUST ADD", l2="WATER", art=f'''
<g transform="rotate(-28 880 360)">
<g filter="url(#sh)"><path d="M700,300 H1040 Q1080,300 1080,340 V420 Q1080,460 1040,460 H700 Z" fill="#F8F9FA" stroke="{INK}" stroke-width="10"/></g>
<rect x="760" y="300" width="210" height="160" fill="#E03131"/><text x="865" y="400" font-size="58" fill="#FFFFFF" text-anchor="middle" font-family="P">GLUE</text>
<path d="M1080,330 L1080,430" stroke="{INK}" stroke-width="10"/>
<path d="M700,300 L640,350 L640,410 L700,460 Z" fill="#DEE2E6" stroke="{INK}" stroke-width="10"/>
<path d="M640,365 L520,372 L520,388 L640,395 Z" fill="#CED4DA" stroke="{INK}" stroke-width="8"/>
</g>
<path d="M552,548 q-20,36 0,56 q20,-20 0,-56 z" fill="#FFF3BF" stroke="{INK}" stroke-width="6"/>
<g stroke="{INK}" stroke-width="5">
<path d="M400,560 q-26,46 0,72 q26,-26 0,-72 z" fill="#74C0FC"/>
<path d="M640,560 q-20,36 0,56 q20,-20 0,-56 z" fill="#74C0FC"/>
<path d="M1010,600 q-18,32 0,50 q18,-18 0,-50 z" fill="#74C0FC"/>
</g>
<g stroke="#FFF3BF" stroke-width="10" stroke-linecap="round" fill="none"><path d="M470,640 l40,-20 l40,20 l40,-20"/></g>
<g fill="#FFD43B" stroke="{INK}" stroke-width="4"><circle cx="470" cy="640" r="12"/><circle cx="510" cy="620" r="12"/><circle cx="550" cy="640" r="12"/><circle cx="590" cy="620" r="12"/></g>
''')

def main(out, keys):
    os.makedirs(out, exist_ok=True)
    for k in keys:
        src = os.path.join(out, f'{k}-thumb-source.html'); open(src, 'w').write(frame(**T[k]))
    js = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shot.js')
    subprocess.run(['node', js, out] + keys, check=True)
if __name__ == '__main__':
    out = sys.argv[1]; keys = sys.argv[2:] or list(T)
    main(out, keys)
