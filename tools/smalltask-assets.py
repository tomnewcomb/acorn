"""Decode !SmallTask's BASIC, icon and Wimp window-template geometry.
Run python tools/smalltask-assets.py (Pillow required). Originals are read only.
SVGs reconstruct window chrome; coordinates and labels come from Templates.
"""
from pathlib import Path
import importlib.util
import json
import struct
import html
ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('archive_games',Path(__file__).with_name('archive-games.py'))
a=importlib.util.module_from_spec(spec);spec.loader.exec_module(a)
root=ROOT/'programs/smalltask'
(root/'sprites').mkdir(exist_ok=True)
a.write_json(root/'sprites.json',a.sprites(root/'originals/!Sprites,ff9',root/'sprites',a.PALETTE16))
text=a.decode_basic((root/'originals/!RunImage,ffb').read_bytes())
(root/'RunImage.txt').write_text(text)
a.write_json(root/'sources.json',[dict(name='!RunImage,ffb',url='RunImage.txt',lines=len(text.splitlines()))])
(root/'Help.txt').write_text((root/'originals/!Help').read_bytes().decode('latin1'))
b=(root/'originals/Templates,fec').read_bytes()
assert struct.unpack_from('<i',b)[0]==-1
windows=[]
def string(data,offset):
 return data[offset:].split(b'\r')[0].split(b'\0')[0].decode('latin1')
def icon(data,offset):
 box=struct.unpack_from('<4i',data,offset);flags=struct.unpack_from('<I',data,offset+16)[0]
 label=string(data,struct.unpack_from('<I',data,offset+20)[0]) if flags&(1<<8) else string(data,offset+20)
 return dict(box=list(box),flags=flags,text=label)
for entry in range(16,len(b),24):
 offset,length,kind=struct.unpack_from('<3I',b,entry)
 if not offset:break
 assert kind==1
 data=b[offset:offset+length];assert len(data)==length
 name=string(b,entry+12);x0,y0,x1,y1=struct.unpack_from('<4i',data)
 count=struct.unpack_from('<I',data,84)[0]
 titleflags=struct.unpack_from('<I',data,56)[0]
 title=string(data,struct.unpack_from('<I',data,72)[0]) if titleflags&(1<<8) else string(data,72)
 icons=[dict(number=i,**icon(data,88+i*32)) for i in range(count)]
 win=dict(name=name,title=title,visible=[x0,y0,x1,y1],extent=list(struct.unpack_from('<4i',data,40)),flags=struct.unpack_from('<I',data,28)[0],icons=icons)
 windows.append(win)
 w,h=x1-x0,y1-y0
 parts=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -38 {w+8} {h+42}" role="img" aria-label="{html.escape(title)} — geometry recovered from the original template">',f'<rect x="0" y="-34" width="{w}" height="34" fill="#b8b8b8" stroke="#555"/><rect width="{w}" height="{h}" fill="#ddd" stroke="#555"/>',f'<text x="{w/2}" y="-10" text-anchor="middle" font-family="Arial,sans-serif" font-size="20" fill="#111">{html.escape(title)}</text>']
 for item in icons:
  ix0,iy0,ix1,iy1=item['box'];f=item['flags'];label=item['text'];ww,hh=ix1-ix0,iy1-iy0;yy=-iy1
  if f&2 and not f&1:
   # Sprite-only arrow widgets: their names are stored as direct icon data.
   if label in ('left','right'):
    middle=ix0+ww/2;sign=-1 if label=='left' else 1
    points=f'{middle+sign*9},{yy+hh/2} {middle-sign*6},{yy+hh/2-9} {middle-sign*6},{yy+hh/2+9}'
    parts.append(f'<rect x="{ix0}" y="{yy}" width="{ww}" height="{hh}" fill="#bbb" stroke="#666"/><polygon points="{points}" fill="#222"/>');continue
  if f&4:parts.append(f'<rect x="{ix0}" y="{yy}" width="{ww}" height="{hh}" fill="{("#fff" if f&(1<<8) else "#bbb")}" stroke="#777"/>')
  if label:
   # Long button text is wrapped within the bounds, rather than made wider.
   words=label.split();lines=[''];limit=max(5,int(ww/10))
   for word in words:
    if lines[-1] and len(lines[-1])+len(word)+1>limit:lines.append(word)
    else:lines[-1]+=(' ' if lines[-1] else '')+word
   for i,line in enumerate(lines):
    ty=yy+hh/2+(i-(len(lines)-1)/2)*23+7
    parts.append(f'<text x="{ix0+ww/2}" y="{ty}" text-anchor="middle" font-family="Arial,sans-serif" font-size="20" fill="#111">{html.escape(line)}</text>')
 parts.append('</svg>')
 (root/('template-'+name.lower()+'.svg')).write_text(''.join(parts)+'\n')
a.write_json(root/'templates.json',windows)
if (root/'exhibit.json').exists():
 d=json.loads((root/'exhibit.json').read_text());d['sprites']=json.loads((root/'sprites.json').read_text());a.write_json(root/'exhibit.json',d)
print(len(text.splitlines()),'source lines;',len(windows),'templates;',sum(len(w['icons']) for w in windows),'icons')
