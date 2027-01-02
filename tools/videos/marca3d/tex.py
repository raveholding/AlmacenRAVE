from PIL import Image,ImageDraw,ImageFont
for n in('w4','aF0','z5','aS1'):
    im=Image.open(f'/tmp/v2/s/{n}.jpg').convert('RGB');w,h=im.size;H=int(w*1.42/.66);im=im.crop((0,0,w,min(h,H)));im.resize((660,1420)).save(f'{n}.png')
im=Image.new('RGB',(620,1150),(246,244,238));d=ImageDraw.Draw(im);F=lambda s,b=1:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono%s.ttf'%('-Bold' if b else ''),s)
d.text((310,70),'TICKET',fill=(25,25,28),font=F(64),anchor='mm');y=150
for a,b in(('Yerba 1 kg','5.200'),('Azúcar','1.500'),('Café','5.900'),('Galletas','2.100'),('Jabón','1.300'),('Aceite','3.900')):
    d.text((40,y),a,fill=(50,50,55),font=F(36,0));d.text((580,y),b,fill=(50,50,55),font=F(36,0),anchor='ra');y+=72
d.line((40,y+10,580,y+10),fill=(60,60,60),width=5);d.text((40,y+40),'TOTAL',fill=(20,20,22),font=F(56));d.text((580,y+40),'$19.900',fill=(20,20,22),font=F(56),anchor='ra')
import random;random.seed(4);x=70
while x<550:w=random.choice((4,7,11));d.rectangle((x,y+180,x+w,y+330),fill=(20,20,22));x+=w+random.choice((5,8,12))
im.save('ticket.png')
