import math, numpy as np
from PIL import Image, ImageDraw, ImageFont
OUT="/mnt/project-files/youtube-pipeline/branding/alternatif/"
import os; os.makedirs(OUT, exist_ok=True)
SER="/home/user/fonts/DMSerif.ttf"; SG="/home/user/fonts/SpaceGrotesk.ttf"; IN="/usr/share/fonts/opentype/inter/"
def sg(size, w="Bold"):
    f=ImageFont.truetype(SG,size); f.set_variation_by_name(w); return f
def inter(w,size): return ImageFont.truetype(IN+f"Inter-{w}.otf",size)
def hexc(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16) for i in (0,2,4))

def save(im, name, size): im.resize(size, Image.LANCZOS).save(OUT+name)

# ===== A: Editorial (cream, bell curve with median line) =====
CREAM=hexc("f4efe6"); INK=hexc("14213d"); RED=hexc("e4572e"); FAINT=hexc("e3dccf")
def bell(d, cx, base, w, h, lw, fill=None):
    pts=[(cx+x*w/2, base-h*math.exp(-(x*2.2)**2)) for x in np.linspace(-1,1,200)]
    if fill: d.polygon(pts+[(cx+w/2,base),(cx-w/2,base)], fill=fill)
    d.line(pts, fill=INK, width=lw, joint="curve")
    d.line([(cx-w/2-lw, base),(cx+w/2+lw, base)], fill=INK, width=lw)
    d.line([(cx, base),(cx, base-h-lw*1.5)], fill=RED, width=lw)
    r=lw*1.3; d.ellipse([cx-r, base-h-lw*1.5-r, cx+r, base-h-lw*1.5+r], fill=RED)
S=4; N=800*S
im=Image.new("RGB",(N,N),CREAM); d=ImageDraw.Draw(im)
bell(d, N/2, N*0.66, N*0.66, N*0.36, 18*S, fill=hexc("e9e1d2"))
save(im,"A-editorial-profile-800.png",(800,800))
S=2; W,H=2560*S,1440*S
im=Image.new("RGB",(W,H),CREAM); d=ImageDraw.Draw(im)
for x in range(0,W,60*S): d.line([(x,0),(x,H)],fill=FAINT,width=S)
for y in range(0,H,60*S): d.line([(0,y),(W,y)],fill=FAINT,width=S)
t=ImageFont.truetype(SER,170*S); tw=d.textlength("Median World",font=t)
mk=230*S; gap=50*S; x0=(W-(mk+gap+tw))/2; cy=H/2-30*S
bell(d, x0+mk/2, cy+60*S, mk, 140*S, 9*S, fill=hexc("e9e1d2"))
d.text((x0+mk+gap, cy+10*S), "Median World", font=t, fill=INK, anchor="lm")
sub=inter("SemiBold",34*S)
txt="THE WORLD ECONOMY, TOLD THROUGH PUBLIC DATA"
# letter-spaced
sp=6*S; widths=[d.textlength(c,font=sub) for c in txt]; total=sum(widths)+sp*(len(txt)-1)
x=W/2-total/2
for c,wc in zip(txt,widths): d.text((x, cy+150*S), c, font=sub, fill=RED, anchor="lm"); x+=wc+sp
save(im,"A-editorial-banner-2560x1440.png",(2560,1440))

# ===== B: Globe + bars (navy, median bar yellow) =====
NAVY=hexc("0b1220"); NAVY2=hexc("16233f"); CY=hexc("4cc9f0"); YE=hexc("ffd166"); RING=hexc("2c3d63")
def vgrad(W,H,c1,c2):
    t=np.linspace(0,1,H)[:,None,None]; a=np.array(c1)[None,None,:]; b=np.array(c2)[None,None,:]
    return Image.fromarray(np.broadcast_to(a*(1-t)+b*t,(H,W,3)).astype(np.uint8))
def globe(d, cx, cy, R, lw):
    d.ellipse([cx-R,cy-R,cx+R,cy+R], outline=RING, width=lw)
    for k in (0.35,0.72):
        d.ellipse([cx-R*k,cy-R,cx+R*k,cy+R], outline=RING, width=max(1,lw//2))
    for k in (-0.5,0,0.5):
        y=cy+R*k; hw=R*math.sqrt(1-k*k); d.line([(cx-hw,y),(cx+hw,y)], fill=RING, width=max(1,lw//2))
    hs=[0.35,0.55,0.75,0.95,1.2]; bw=R*0.2; g=R*0.08; base=cy+R*0.6
    tot=5*bw+4*g; x=cx-tot/2
    for i,h in enumerate(hs):
        col=YE if i==2 else CY
        d.rounded_rectangle([x, base-R*h*0.75, x+bw, base], radius=bw*0.18, fill=col)
        x+=bw+g
S=4; N=800*S
im=vgrad(N,N,NAVY2,NAVY); d=ImageDraw.Draw(im)
globe(d,N/2,N/2,N*0.33,14*S)
save(im,"B-globe-profile-800.png",(800,800))
S=2; W,H=2560*S,1440*S
im=vgrad(W,H,NAVY2,NAVY); d=ImageDraw.Draw(im)
t=sg(160*S,"Bold"); tw=d.textlength("MEDIAN WORLD",font=t)
mk=280*S; gap=60*S; x0=(W-(mk+gap+tw))/2; cy=H/2-25*S
globe(d,x0+mk/2,cy+20*S,mk/2,7*S)
d.text((x0+mk+gap,cy-10*S),"MEDIAN WORLD",font=t,fill=(240,244,250),anchor="lm")
d.text((x0+mk+gap+4*S,cy+95*S),"The world economy, told through public data",font=sg(44*S,"Medium"),fill=CY,anchor="lm")
save(im,"B-globe-banner-2560x1440.png",(2560,1440))

# ===== C: Bold gradient monogram =====
def dgrad(W,H,stops):
    t=(np.linspace(0,1,W)[None,:]*0.75+np.linspace(0,1,H)[:,None]*0.25)
    out=np.zeros((H,W,3))
    cols=[np.array(hexc(c),float) for c in stops]; n=len(cols)-1
    for i in range(n):
        lo,hi=i/n,(i+1)/n; m=((t>=lo)&(t<=hi))[...,None]; u=((t-lo)/(hi-lo))[...,None]
        out=np.where(m, cols[i]*(1-u)+cols[i+1]*u, out)
    return Image.fromarray(out.astype(np.uint8))
STOPS=["06d6a0","3a86ff","7b2ff7"]
S=2; N=800*S
im=dgrad(N,N,STOPS); d=ImageDraw.Draw(im)
t=sg(250*S,"Bold"); d.text((N/2,N/2-50*S),"MW",font=t,fill="white",anchor="mm")
# sparkline under monogram
pts=[(N*0.28,N*0.70),(N*0.38,N*0.67),(N*0.48,N*0.70),(N*0.58,N*0.64),(N*0.66,N*0.66),(N*0.72,N*0.61)]
d.line(pts,fill="white",width=12*S,joint="curve"); p=pts[-1]; r=16*S; d.ellipse([p[0]-r,p[1]-r,p[0]+r,p[1]+r],fill="white")
save(im,"C-gradient-profile-800.png",(800,800))
S=1; W,H=2560,1440
im=dgrad(W,H,STOPS); d=ImageDraw.Draw(im)
import random; random.seed(3)
pts=[]; y=0.58
for i in range(61):
    y+=random.gauss(-0.001,0.008); y=min(max(y,0.38),0.64); pts.append((W*i/60,H*y))
ov=Image.new("RGBA",(W,H),(0,0,0,0)); od=ImageDraw.Draw(ov); od.line(pts,fill=(255,255,255,70),width=8,joint="curve")
im=Image.alpha_composite(im.convert("RGBA"),ov).convert("RGB"); d=ImageDraw.Draw(im)
d.text((W/2,H/2-30),"Median World",font=sg(170,"Bold"),fill="white",anchor="mm")
d.text((W/2,H/2+95),"The world economy, told through public data",font=sg(46,"Medium"),fill=(255,255,255),anchor="mm")
im.save(OUT+"C-gradient-banner-2560x1440.png")

# ===== contact sheet =====
sheet=Image.new("RGB",(1900,3*420+60),(245,245,245)); sd=ImageDraw.Draw(sheet)
lab=inter("Bold",30)
for i,(k,name) in enumerate([("A-editorial","A. Editorial (krem, kurva lonceng)"),("B-globe","B. Globe + batang data (navy)"),("C-gradient","C. Gradien tebal (monogram MW)")]):
    y=20+i*420
    sd.text((20,y),name,font=lab,fill=(20,20,20))
    pr=Image.open(OUT+f"{k}-profile-800.png").resize((320,320)); m=Image.new("L",(320,320),0); ImageDraw.Draw(m).ellipse([0,0,319,319],fill=255)
    sheet.paste(pr,(20,y+50),m)
    b=Image.open(OUT+f"{k}-banner-2560x1440.png"); strip=b.crop((0,(1440-423)//2,2560,(1440+423)//2)).resize((1500,248))
    sheet.paste(strip,(380,y+86))
sheet.save(OUT+"perbandingan-A-B-C.png")
