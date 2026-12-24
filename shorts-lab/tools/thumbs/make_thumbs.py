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

def heat(x, y, n=3, col="#FF6B6B", s=1):
    return ''.join(f'<path d="M{x+i*34*s},{y} c-16,-22 16,-40 0,-62 c-12,-18 10,-30 4,-46" fill="none" stroke="{col}" stroke-width="{9*s}" stroke-linecap="round"/>' for i in range(n))
def drop(x, y, s=1, col="#74C0FC"):
    return f'<path d="M{x},{y} q{-22*s},{40*s} 0,{62*s} q{22*s},{-22*s} 0,{-62*s} z" fill="{col}" stroke="{INK}" stroke-width="5"/>'
# 27 Dec fridge
T['fr'] = dict(bg1="#0E2236", bg2="#1C4466", glow="#FF8A5B", l1="IT NEVER", l2="MAKES COLD", size=100, art=f"""
<rect x="0" y="640" width="1280" height="80" fill="#0A1826"/>
<g filter="url(#sh)"><rect x="720" y="40" width="330" height="600" rx="30" fill="#F1F3F5" stroke="{INK}" stroke-width="10"/></g>
<line x1="720" y1="250" x2="1050" y2="250" stroke="{INK}" stroke-width="8"/>
<rect x="1000" y="110" width="16" height="100" rx="8" fill="#ADB5BD" stroke="{INK}" stroke-width="5"/>
<rect x="1000" y="300" width="16" height="140" rx="8" fill="#ADB5BD" stroke="{INK}" stroke-width="5"/>
<g stroke="#E8590C" stroke-width="10" fill="none"><path d="M1070,120 h50 v40 h-50 v40 h50 v40 h-50 v40 h50 v40 h-50 v40 h50"/></g>
{heat(1100, 150, 3, "#FF6B6B", 1.1)}
<g fill="#A5D8FF" stroke="{INK}" stroke-width="4"><path d="M640,300 l14,-26 14,26 -14,26z"/><path d="M600,420 l10,-18 10,18 -10,18z"/></g>
""")
# 28 Dec soap
T['sp'] = dict(bg1="#123329", bg2="#1E5A48", glow="#8CE99A", l1="IT WASHES", l2="THEM AWAY", size=104, art=f"""<g transform="translate(60 60)">
<g filter="url(#sh)" transform="rotate(-8 900 420)"><rect x="700" y="330" width="420" height="220" rx="80" fill="#FFC9E3" stroke="{INK}" stroke-width="10"/></g>
<g transform="rotate(-8 900 420)"><rect x="740" y="350" width="340" height="60" rx="30" fill="#FFFFFF" opacity="0.45"/></g>
<g fill="#E7F5FF" stroke="{INK}" stroke-width="5" opacity="0.95"><circle cx="760" cy="250" r="56"/><circle cx="880" cy="190" r="40"/><circle cx="990" cy="260" r="62"/><circle cx="1110" cy="200" r="34"/><circle cx="660" cy="350" r="30"/></g>
<g fill="#FFFFFF" opacity="0.8"><circle cx="742" cy="232" r="12"/><circle cx="970" cy="240" r="14"/></g>
<g stroke="{INK}" stroke-width="5"><circle cx="600" cy="560" r="34" fill="#94D82D"/><circle cx="1150" cy="470" r="28" fill="#94D82D"/></g>
<g stroke="{INK}" stroke-width="5" stroke-linecap="round"><path d="M578,530 l-14,-14 M622,530 l14,-14 M600,524 v-18 M1132,446 l-12,-12 M1168,446 l12,-12"/></g>
<g fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round"><path d="M560,600 q-40,20 -80,10 M1190,510 q30,30 60,30"/></g></g>
""")
# 29 Dec air conditioner
T['ac'] = dict(bg1="#0F2A3D", bg2="#1D4E6E", glow="#74C0FC", l1="IT MAKES", l2="WATER", art=f"""<g transform="translate(560 90) scale(0.86) translate(-560 -90) translate(110 0)">
<g filter="url(#sh)"><rect x="560" y="90" width="640" height="230" rx="40" fill="#F8F9FA" stroke="{INK}" stroke-width="10"/></g>
<g stroke="#ADB5BD" stroke-width="8" stroke-linecap="round"><path d="M600,250 H1160 M600,276 H1160"/></g>
<circle cx="1140" cy="140" r="12" fill="#51CF66" stroke="{INK}" stroke-width="4"/>
<g fill="none" stroke="#A5D8FF" stroke-width="10" stroke-linecap="round" opacity="0.9"><path d="M640,350 q30,40 0,80 M760,350 q30,40 0,80 M880,350 q30,40 0,80"/></g>
<rect x="1080" y="320" width="30" height="80" fill="#868E96" stroke="{INK}" stroke-width="6"/>
{drop(1095, 420, 1.0)}{drop(1095, 520, 1.3)}
<path d="M1010,640 q85,-30 170,0 q-85,30 -170,0z" fill="#74C0FC" stroke="{INK}" stroke-width="5" opacity="0.9"/></g>
""")
# 30 Dec kitchen appliances list
T['kl'] = dict(bg1="#2B1D3A", bg2="#4C2F5E", glow="#FFD43B", l1="ONE TRICK", l2="EACH", art=f"""
<rect x="0" y="600" width="1280" height="120" fill="#20152B"/>
<g filter="url(#sh)">
<rect x="560" y="400" width="260" height="200" rx="40" fill="#FF8787" stroke="{INK}" stroke-width="9"/>
<rect x="610" y="370" width="60" height="40" rx="8" fill="#E9C27D" stroke="{INK}" stroke-width="6"/><rect x="700" y="370" width="60" height="40" rx="8" fill="#E9C27D" stroke="{INK}" stroke-width="6"/>
<path d="M880,600 L900,300 Q960,260 1020,300 L1040,600 Z" fill="#E7F5FF" stroke="{INK}" stroke-width="9"/>
<rect x="870" y="560" width="180" height="60" rx="14" fill="#495057" stroke="{INK}" stroke-width="8"/>
<path d="M1080,600 Q1060,420 1150,410 Q1240,420 1220,600 Z" fill="#4DABF7" stroke="{INK}" stroke-width="9"/>
<path d="M1220,470 q50,10 30,70" fill="none" stroke="{INK}" stroke-width="12"/>
</g>
<path d="M960,320 q20,90 -10,200" fill="none" stroke="#748FFC" stroke-width="8"/>
<g stroke="#FFD43B" stroke-width="9" stroke-linecap="round"><path d="M640,350 v-40 M690,340 v-50 M740,350 v-40"/></g>
{steam(1150, 400, 0.8)}
""")
# 31 Dec non-stick pan
T['ns'] = dict(bg1="#2A1A10", bg2="#5C3317", glow="#FFA94D", l1="HOW DOES", l2="IT STICK?", art=f"""<g transform="translate(40 40)">
<g filter="url(#sh)"><ellipse cx="860" cy="420" rx="320" ry="130" fill="#343A40" stroke="{INK}" stroke-width="10"/></g>
<ellipse cx="860" cy="410" rx="280" ry="104" fill="#212529"/>
<ellipse cx="820" cy="380" rx="160" ry="40" fill="#495057" opacity="0.6"/>
<path d="M1170,400 L1270,350 L1280,380 L1180,440 Z" fill="#212529" stroke="{INK}" stroke-width="9"/>
<g transform="translate(60 0)"><path d="M720,420 q-30,-60 50,-70 q90,-10 110,40 q20,50 -60,60 q-80,10 -100,-30 z" fill="#FFFFFF" stroke="{INK}" stroke-width="7"/>
<circle cx="800" cy="395" r="34" fill="#FFC107" stroke="{INK}" stroke-width="6"/></g>
<g stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" opacity="0.8"><path d="M690,470 h-60 M700,440 h-90"/></g>
<g fill="none" stroke="#FFD43B" stroke-width="9" stroke-linecap="round"><path d="M590,560 q-20,30 -60,30"/></g></g>
""")

# 1 Jan falling cat
T['ct'] = dict(bg1="#16213E", bg2="#2C3E73", glow="#FFD43B", l1="ALWAYS", l2="FEET FIRST?", size=100, art=f"""<g transform="translate(90 20)">
<g fill="none" stroke="#FFD43B" stroke-width="10" stroke-linecap="round"><path d="M700,150 A240,240 0 0 1 1120,220"/><path d="M1100,180 l24,42 -46,10"/></g>
<g transform="rotate(-18 900 380)" filter="url(#sh)">
<path d="M1060,330 q90,-60 70,-170" fill="none" stroke="#F08C00" stroke-width="34" stroke-linecap="round"/>
<path d="M1120,175 q12,-30 -10,-40" fill="none" stroke="#5C3A1A" stroke-width="34" stroke-linecap="round"/>
<ellipse cx="900" cy="380" rx="190" ry="105" fill="#FFA94D" stroke="{INK}" stroke-width="9"/>
<path d="M800,330 q40,-30 60,0 M900,320 q30,-28 55,0" fill="none" stroke="#C2410C" stroke-width="12" stroke-linecap="round"/>
<g fill="#FFA94D" stroke="{INK}" stroke-width="8"><rect x="770" y="450" width="44" height="110" rx="22"/><rect x="850" y="460" width="44" height="105" rx="22"/><rect x="940" y="460" width="44" height="105" rx="22"/><rect x="1010" y="450" width="44" height="110" rx="22"/></g>
<g fill="#FFFFFF" stroke="{INK}" stroke-width="6"><ellipse cx="792" cy="562" rx="26" ry="14"/><ellipse cx="872" cy="567" rx="26" ry="14"/><ellipse cx="962" cy="567" rx="26" ry="14"/><ellipse cx="1032" cy="562" rx="26" ry="14"/></g>
<circle cx="700" cy="350" r="92" fill="#FFA94D" stroke="{INK}" stroke-width="9"/>
<path d="M630,290 L640,200 L690,265 Z M730,262 L780,205 L780,295 Z" fill="#FFA94D" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>
<path d="M672,372 q28,22 56,0" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>
<circle cx="665" cy="335" r="14" fill="#FFD43B" stroke="{INK}" stroke-width="5"/><circle cx="730" cy="335" r="14" fill="#FFD43B" stroke="{INK}" stroke-width="5"/>
<path d="M690,370 l8,8 8,-8 z" fill="#F783AC"/>
</g>
</g><rect x="640" y="660" width="520" height="22" rx="11" fill="#495057"/>
""")
# 2 Jan popcorn
T['po'] = dict(bg1="#3A0F1A", bg2="#6B1A2A", glow="#FFD43B", l1="WHY IT", l2="POPS", art=f"""
<g filter="url(#sh)">
<path d="M760,560 L720,320 H1120 L1080,560 Z" fill="#FFFFFF" stroke="{INK}" stroke-width="9"/>
<g fill="#E03131"><path d="M760,320 L790,560 H840 L815,320 Z M880,320 L895,560 H945 L935,320 Z M995,320 L995,560 H1045 L1050,320 Z"/></g>
</g>
<g fill="#FFF9DB" stroke="{INK}" stroke-width="6">{''.join(f'<path d="M{x},{y} c-30,-10 -30,-50 0,-50 c10,-30 50,-30 55,0 c30,0 30,45 0,50 c0,25 -45,30 -55,0z"/>' for x,y in [(760,320),(840,290),(930,300),(1020,290),(1090,325),(880,250),(980,240)])}</g>
<g transform="translate(620 470)"><ellipse cx="0" cy="0" rx="38" ry="48" fill="#FAB005" stroke="{INK}" stroke-width="6"/><path d="M-10,-30 q10,-20 20,0" fill="none" stroke="#FFF3BF" stroke-width="6"/></g>
<g stroke="#FFD43B" stroke-width="8" stroke-linecap="round"><path d="M560,430 l-30,-20 M560,480 h-40 M570,525 l-30,20"/></g>
""")
# 3 Jan glass
T['gs'] = dict(bg1="#0F2B33", bg2="#1C4F5C", glow="#99E9F2", l1="SAND YOU CAN", l2="SEE THROUGH", size=96, art=f"""
<path d="M560,640 Q700,440 840,640 Z" fill="#E9C46A" stroke="{INK}" stroke-width="8"/>
<g fill="#C9A24A">{''.join(f'<circle cx="{620+i*23}" cy="{600-(i%3)*18}" r="5"/>' for i in range(9))}</g>
<g filter="url(#sh)"><rect x="880" y="80" width="300" height="520" rx="12" fill="#C5F6FA" fill-opacity="0.55" stroke="{INK}" stroke-width="10"/></g>
<path d="M910,120 L960,120 L900,300 Z M990,140 L1020,140 L930,420 Z" fill="#FFFFFF" opacity="0.7"/>
<g stroke="#FFE066" stroke-width="12" stroke-linecap="round" opacity="0.95"><path d="M800,210 L1250,260 M800,310 L1250,360 M800,410 L1250,460"/></g>
<path d="M780,600 Q830,560 870,520" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-dasharray="14 12"/>
""")
# 4 Jan smoke alarm
T['sd'] = dict(bg1="#1D1D2B", bg2="#33334D", glow="#FF6B6B", l1="HOW IT", l2="SEES SMOKE", size=108, art=f"""
<g filter="url(#sh)"><ellipse cx="900" cy="150" rx="260" ry="90" fill="#F8F9FA" stroke="{INK}" stroke-width="10"/></g>
<ellipse cx="900" cy="170" rx="200" ry="50" fill="#E9ECEF" stroke="#ADB5BD" stroke-width="6"/>
<g stroke="#ADB5BD" stroke-width="6"><path d="M780,170 h240 M800,190 h200 M800,150 h200"/></g>
<circle cx="1080" cy="140" r="14" fill="#FF3B3B" stroke="{INK}" stroke-width="4"/><circle cx="1080" cy="140" r="34" fill="#FF3B3B" opacity="0.25"/>
<g fill="#ADB5BD" opacity="0.8">{''.join(f'<circle cx="{x}" cy="{y}" r="{r}"/>' for x,y,r in [(820,330,60),(900,300,50),(980,340,70),(870,420,80),(980,450,60),(800,470,55),(930,540,70)])}</g>
<g fill="#868E96" opacity="0.6">{''.join(f'<circle cx="{x}" cy="{y}" r="{r}"/>' for x,y,r in [(860,360,30),(950,400,36),(880,500,30)])}</g>
""")
# 5 Jan washing machine
T['wm'] = dict(bg1="#102A43", bg2="#1F4E79", glow="#74C0FC", l1="NOT JUST", l2="THE SOAP", art=f"""
<g filter="url(#sh)"><rect x="680" y="60" width="460" height="560" rx="36" fill="#F8F9FA" stroke="{INK}" stroke-width="10"/></g>
<rect x="680" y="60" width="460" height="100" rx="36" fill="#DEE2E6" stroke="{INK}" stroke-width="10"/>
<circle cx="1060" cy="110" r="26" fill="#ADB5BD" stroke="{INK}" stroke-width="6"/><rect x="720" y="95" width="120" height="30" rx="8" fill="#212529"/>
<circle cx="910" cy="390" r="180" fill="#ADB5BD" stroke="{INK}" stroke-width="10"/>
<circle cx="910" cy="390" r="148" fill="#4DABF7" stroke="{INK}" stroke-width="8"/>
<path d="M800,360 q40,-60 100,-20 q40,30 0,70 q-60,20 -100,-50z" fill="#FF6B6B" stroke="{INK}" stroke-width="6"/>
<path d="M930,300 q60,-10 70,50 q-30,40 -80,10z" fill="#FFD43B" stroke="{INK}" stroke-width="6"/>
<path d="M880,460 q60,-20 100,20 q-40,40 -100,-20z" fill="#69DB7C" stroke="{INK}" stroke-width="6"/>
<g fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round"><path d="M790,470 A140,140 0 0 1 790,300"/><path d="M780,300 l10,-20 18,16"/></g>
<g fill="#E7F5FF" opacity="0.9"><circle cx="1000" cy="460" r="16"/><circle cx="1030" cy="420" r="10"/></g>
""")
# 6 Jan toilet
T['tl'] = dict(bg1="#0B3142", bg2="#12586E", glow="#99E9F2", l1="THE HIDDEN", l2="SIPHON", size=104, art=f"""<g transform="translate(1180 330) scale(0.9) translate(-1160 -330)">
<g filter="url(#sh)">
<rect x="960" y="60" width="200" height="240" rx="20" fill="#F8F9FA" stroke="{INK}" stroke-width="10"/>
<path d="M700,300 H1160 Q1160,470 990,500 L980,600 H860 L850,500 Q700,470 700,300 Z" fill="#F8F9FA" stroke="{INK}" stroke-width="10"/>
<ellipse cx="900" cy="300" rx="220" ry="40" fill="#E9ECEF" stroke="{INK}" stroke-width="9"/>
</g>
<path d="M760,330 Q900,470 960,380 Q1010,300 1060,420 L1080,560" fill="none" stroke="#1C7ED6" stroke-width="30" stroke-linecap="round" opacity="0.9"/>
<path d="M760,330 Q900,470 960,380 Q1010,300 1060,420 L1080,560" fill="none" stroke="#A5D8FF" stroke-width="10" stroke-linecap="round" stroke-dasharray="20 18"/>
<path d="M820,300 a80,22 0 1 0 160,0 a60,16 0 1 0 -120,0" fill="none" stroke="#4DABF7" stroke-width="8"/>
<rect x="1110" y="90" width="30" height="16" rx="6" fill="#ADB5BD" stroke="{INK}" stroke-width="4"/></g>
""")
# 7 Jan thermos
T['th'] = dict(bg1="#2B1C3D", bg2="#3D2C5C", glow="#FF922B", l1="HOT AND", l2="COLD?", art=f"""
<g filter="url(#sh)"><rect x="800" y="120" width="220" height="500" rx="70" fill="url(#steel)" stroke="{INK}" stroke-width="10"/></g>
<rect x="820" y="80" width="180" height="70" rx="22" fill="#E03131" stroke="{INK}" stroke-width="9"/>
<rect x="800" y="300" width="220" height="60" fill="#1971C2" stroke="{INK}" stroke-width="8"/>
{steam(880, 70, 1.1)}
<g transform="rotate(12 1160 520)"><rect x="1100" y="460" width="110" height="110" rx="18" fill="#D0EBFF" fill-opacity="0.9" stroke="{INK}" stroke-width="8"/><path d="M1120,480 h40" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round"/></g>
<g transform="rotate(-10 640 520)"><rect x="590" y="470" width="100" height="100" rx="18" fill="#D0EBFF" fill-opacity="0.9" stroke="{INK}" stroke-width="8"/></g>
<rect x="560" y="620" width="560" height="20" rx="10" fill="#1A1029"/>
""")

def main(out, keys):
    os.makedirs(out, exist_ok=True)
    for k in keys:
        src = os.path.join(out, f'{k}-thumb-source.html'); open(src, 'w').write(frame(**T[k]))
    js = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shot.js')
    subprocess.run(['node', js, out] + keys, check=True)
if __name__ == '__main__':
    out = sys.argv[1]; keys = sys.argv[2:] or list(T)
    main(out, keys)
