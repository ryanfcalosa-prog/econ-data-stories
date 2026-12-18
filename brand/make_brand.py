import math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
BG=(15,22,38); FG=(232,237,245); MUTED=(122,133,153); GRID=(37,48,74)
CY=(76,201,240); YE=(255,209,102); PK=(247,37,133); GR=(6,214,160); PU=(167,139,250)
F="/usr/share/fonts/opentype/inter/"
def font(w,s): return ImageFont.truetype(F+f"Inter-{w}.otf", s)

def mark(d, cx, cy, size, lw, grid=True):
    """M drawn as a line chart: 5 points, median dot in yellow at the centre valley."""
    h=size; w=size*1.05
    x0=cx-w/2; y0=cy-h/2
    pts=[(x0, y0+h),(x0+w*0.22,y0),(x0+w*0.5,y0+h*0.58),(x0+w*0.78,y0),(x0+w,y0+h)]
    d.line(pts, fill=CY, width=int(lw), joint="curve")
    r=lw/2
    for p in (pts[0],pts[-1],pts[1],pts[3]):
        d.ellipse([p[0]-r,p[1]-r,p[0]+r,p[1]+r], fill=CY)
    p=pts[2]; R=lw*1.15
    d.ellipse([p[0]-R-lw*0.35,p[1]-R-lw*0.35,p[0]+R+lw*0.35,p[1]+R+lw*0.35], fill=BG)
    d.ellipse([p[0]-R,p[1]-R,p[0]+R,p[1]+R], fill=YE)
    return pts

# ---------- profile 800x800 (drawn at 4x) ----------
S=4; N=800*S
im=Image.new("RGB",(N,N),BG); d=ImageDraw.Draw(im)
for i in range(1,8):
    v=int(N*i/8)
    d.line([(v,0),(v,N)],fill=GRID,width=2*S); d.line([(0,v),(N,v)],fill=GRID,width=2*S)
# baseline ("median line") dashed under the mark
mark(d, N/2, N/2-10*S, 330*S, 46*S)
im.resize((800,800),Image.LANCZOS).save("/mnt/project-files/youtube-pipeline/branding/median-world-profile-800.png")

# ---------- banner 2560x1440 (drawn at 2x) ----------
S=2; W,H=2560*S,1440*S
im=Image.new("RGB",(W,H),BG); d=ImageDraw.Draw(im)
step=80*S
for x in range(0,W,step): d.line([(x,0),(x,H)],fill=(22,31,52),width=S)
for y in range(0,H,step): d.line([(0,y),(W,y)],fill=(22,31,52),width=S)
# faint data lines across whole canvas (decoration, fades behind text)
random.seed(7)
deco=Image.new("RGB",(W,H),BG); dd=ImageDraw.Draw(deco)
for col,base,slope in [(CY,0.60,-0.16),(YE,0.56,-0.10),(PK,0.66,-0.12),(GR,0.44,0.02),(PU,0.40,0.05)]:
    pts=[]; y=base
    for i in range(0,41):
        x=W*i/40; y+= random.gauss(slope/40,0.012)
        pts.append((x,H*y))
    dd.line(pts,fill=col,width=5*S,joint="curve")
# fade decoration: dim overall, darker in the centre band where text sits
mask=Image.new("L",(W,H),0); md=ImageDraw.Draw(mask)
for y in range(H):
    pass
import numpy as np
yy=np.linspace(0,1,H)[:,None]; xx=np.linspace(0,1,W)[None,:]
centre=np.exp(-(((xx-0.5)/0.24)**4+((yy-0.5)/0.13)**4))
a=(0.45*(1-0.97*centre)*255).astype(np.uint8)
im=Image.composite(deco,im,Image.fromarray(a,"L"))
d=ImageDraw.Draw(im)
# safe area 1546x423 centred
sx0=(W-1546*S)//2; sy0=(H-423*S)//2
title=font("Bold",150*S); sub=font("Medium",46*S); small=font("SemiBold",30*S)
mk=150*S; gap=56*S
tw=d.textlength("Median World",font=title)
total=mk*1.05+gap+tw
x=(W-total)/2; cy=H/2-50*S
mark(d, x+mk*1.05/2, cy+6*S, mk, 22*S)
d.text((x+mk*1.05+gap, cy), "Median World", font=title, fill=FG, anchor="lm")
t2="The world economy, told through public data"
d.text((W/2, cy+150*S), t2, font=sub, fill=MUTED, anchor="mm")
im.resize((2560,1440),Image.LANCZOS).save("/mnt/project-files/youtube-pipeline/branding/median-world-banner-2560x1440.png")
# preview with safe-area guides (not for upload)
p=im.resize((2560,1440),Image.LANCZOS); pd=ImageDraw.Draw(p)
for (w,h,c) in [(1546,423,(255,0,0)),(2560,423,(255,160,0)),(1855,423,(0,255,0))]:
    pd.rectangle([(2560-w)//2,(1440-h)//2,(2560+w)//2,(1440+h)//2],outline=c,width=4)
p.resize((1280,720)).save("/home/user/brand/banner-guides.png")
