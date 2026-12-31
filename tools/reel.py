"""Optional offline rebuild. Requires Pillow, imageio-ffmpeg and Arial Bold & Georgia Bold."""
from math import cos, sin, pi, exp
from pathlib import Path
import random
from PIL import Image, ImageDraw, ImageFont
from imageio_ffmpeg import write_frames

W, H = 960, 540
media = Path(__file__).resolve().parents[1] / "media"
title = ImageFont.truetype("georgiab.ttf", 84)
label = ImageFont.truetype("arialbd.ttf", 26)
small = ImageFont.truetype("arialbd.ttf", 21)
gold = "#ffdc82"
random.seed(33)
pieces = [(random.randrange(W), random.randrange(H), random.random()*6, random.randrange(50,165)) for _ in range(130)]

def star(draw, x, y, radius, turn):
    pts = []
    for i in range(10):
        a = pi*i/5
        r = radius * (0.48 if i%2 else 1)
        pts.append((x+sin(a)*r*turn, y-cos(a)*r))
    draw.polygon([(u,v+5) for u,v in pts], "#a56023")
    for i in range(10):
        draw.polygon([pts[i-1],pts[i],(x,y)], ["#ffe8a3","#f3af3d","#ffdc82","#fff7d2"][i%4])
    draw.line(pts+[pts[0]],"#fff5c6",2)

def render(file, heading, base, accent):
    video = write_frames(str(media / file), (W,H), fps=30, codec="libx264",
                         macro_block_size=1, output_params=["-movflags","+faststart","-crf","19"])
    video.send(None)
    backdrop = Image.new("RGB",(W,H),base)
    d = ImageDraw.Draw(backdrop)
    for i in range(150,0,-1):
        col = tuple(round(a+(b-a)*(1-i/150)**2) for a,b in zip(base,accent))
        d.ellipse((480-5*i,240-3*i,480+5*i,240+3*i),col)
    for frame in range(180):
        t = frame/30
        im = backdrop.copy()
        d = ImageDraw.Draw(im,"RGBA")
        for i in (-1,1):
            x = 480+i*328
            mid = 480+i*(90+180*cos(1.7*t))
            for k in range(8):
                r = 190-k*19
                d.polygon([(x-16,0),(x+16,0),(mid+r,540),(mid-r,540)],(255,243,206,5))
        for x,y,phase,speed in pieces:
            u = x + sin(phase+t*2)*32
            v = (y+t*speed) % (H+18)-9
            r = 4*cos(phase+5*t)
            d.polygon([(u-r,v-4),(u+r,v-2),(u+r+2,v+5),(u-r+2,v+3)],(255,218,138,150 if abs(u-480)>300 else 54))
        d.rounded_rectangle((22,20,938,518),radius=24,outline=(255,230,165,162),width=2)
        d.text((480,83),"F A T H O M    /    "+heading,gold,label,anchor="mm")
        for i in range(5):
            dt = t-.28*i
            if dt<0:
                continue
            pop = 1-exp(-5*dt)*cos(9*dt)
            star(d, 480+(i-2)*123,197+8*abs(i-2)+sin(t*3+i)*4, (64-7*abs(i-2))*pop, abs(cos(pi*min(1,dt*1.5))))
        fade = min(1,max(0,(t-1.4)*2))
        d.text((480,326+22*(1-fade)),"Perfect Dive",(255,250,234,int(255*fade)),title,anchor="mm")
        d.line((346,402,614,402),gold,2)
        d.text((480,448),"5   /   5     •     ALL PORTRAITS WON",gold,small,anchor="mm")
        video.send(im.tobytes())
    video.close()

render("runway.mp4","RUNWAY",(18,12,48),(158,47,100))
render("cinema.mp4","CINEMA",(2,16,39),(4,115,139))
