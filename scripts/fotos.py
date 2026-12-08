"""Recorta e trata as fotos do Instagram para o site. Tudo sai em 4:5 (ou 1:1 para o prato)."""
from PIL import Image
import numpy as np, os
R=os.path.join(os.path.dirname(__file__),'..'); O=R+'/identidade/fotos/originais/'; D=R+'/public/fotos/'; os.makedirs(D,exist_ok=True)
def trata(im):
    a=np.asarray(im.convert('RGB')).astype(float)/255
    hi=np.array([np.percentile(a[...,c],97) for c in range(3)]); wb=np.array([1,.985,.955])*hi.max()/hi; a=np.clip(a*(1+(wb-1)*.75),0,1)**.82
    a=.03+a*.97; g=a.mean(2,keepdims=True); a=(g+(a-g)*.97)*.96+np.array([245,235,226])/255*.04
    return Image.fromarray((np.clip(a,0,1)*255).astype('uint8'))
def sai(n,im):
    im.save(D+n+'.webp',quality=84,method=6); print(n,im.size)
C={ # nome: arquivo, x, y, largura (altura = largura*1.25)
 'xadrez-rosa':('story-02-xadrez-rosa-b',0,330,720),'folhagem-marinho':('story-04-folhagem-marinho-b',100,420,556),
 'poa':('story-08-poa-laco-b',0,268,640),'trancado':('story-10-trama-preto-b',56,372,576),
 'salvia':('story-11-salvia',180,390,530),'folhagem-fendi':('story-12-folhagem-fendi-a',40,270,640),'vichy':('story-14-vichy-azul',44,425,640),
 'cru-preto':('story-15-cru-preto',0,390,640),'folhagem-marinho-2':('story-03-folhagem-marinho-a',60,480,600),'listras-2':('story-06-listras-fendi-b',0,360,640),
 'poa-2':('story-07-poa-laco-a',0,200,700)}
for n,(f,x,y,w) in C.items():
    im=Image.open(O+f+'.jpg').crop((x,y,x+w,y+int(w*1.25))); sai(n,trata(im))
# a versão do post já veio clara e maior
sai('listras',Image.open(O+'post-amor-servido-1.jpg').crop((0,340,800,1340)))
# a flor ocupa duas páginas do carrossel: emenda
a,b=Image.open(O+'post-kit-xadrez-3.jpg').convert('RGB'),Image.open(O+'post-kit-xadrez-4.jpg').convert('RGB')
A=np.asarray(a).astype(int); fundo=A[40,40]; l=next(x for x in range(1070,800,-1) if abs(A[640,x]-fundo).sum()<40)+6
Bx=np.asarray(b).astype(int); rr=next(x for x in range(300,800) if abs(Bx[640,x:x+6]-fundo).sum()<240)-6
j=Image.new('RGB',((1080-l)+rr,1016)); j.paste(a.crop((l,137,1080,1153)),(0,0)); j.paste(b.crop((0,137,rr,1153)),(1080-l,0))
w=j.width-24; h=int(w*1.25); y=(1016-h)//2; sai('xadrez-rosa-2',j.crop((12,y,12+w,y+h)))
sai('prato',trata(Image.open(O+'story-14-vichy-azul.jpg').crop((62,540,638,1116))))
