"""Desenha, fio a fio, os tecidos das peças do ateliê como texturas que se repetem sem emenda.
Uso: python scripts/tecidos.py   (precisa de pillow e numpy)"""
import numpy as np, os, math
from PIL import Image, ImageDraw, ImageFilter
N=768; P=6; T=N//P           # tamanho do ladrilho, passo do fio, fios por ladrilho
OUT=os.path.join(os.path.dirname(__file__),'..','public','tecidos'); os.makedirs(OUT,exist_ok=True)
rng=np.random.default_rng(7)
hx=lambda h: np.array([int(h[i:i+2],16) for i in (1,3,5)],float)/255
yy,xx=np.mgrid[0:N,0:N]; ix,iy=xx//P,yy//P; fx,fy=(xx%P+.5)/P,(yy%P+.5)/P
over=(ix+iy)%2==0            # trama simples: urdume por cima ou por baixo

def ruido(escala):
    k=max(2,N//escala); a=rng.standard_normal((k,k)); a=np.pad(a,((0,k),(0,k)),mode='wrap')
    im=Image.fromarray(a.astype('float32')).resize((2*N,2*N),Image.BICUBIC); b=np.asarray(im)[:N,:N].copy()
    # mistura as bordas para o ladrilho fechar
    w=np.clip(np.arange(N)/48,0,1); w=np.minimum(w,w[::-1]); wx,wy=np.meshgrid(w,w); return b*wx*wy/ (b.std()+1e-6)
def trama(cor, irregular=.05, relevo=.20, felpa=.03, estampa=False):
    """Aplica o relevo da trama sobre um mapa de cor (N,N,3)."""
    quad=np.empty_like(cor)
    c=cor[(iy*P+P//2)%N,(ix*P+P//2)%N]; k=.12 if estampa else .45; quad=cor*(1-k)+c*k
    ug=1+rng.normal(0,irregular,T)[ix]; vg=1+rng.normal(0,irregular,T)[iy]
    s=np.where(over,np.sin(fx*math.pi),np.sin(fy*math.pi))**.6
    l=np.where(over,np.sin(fy*math.pi),np.sin(fx*math.pi))**.35
    luz=(1-relevo)+relevo*1.25*s*l
    luz*=np.where(over,ug,vg)*np.where(over,1.02,.97)
    luz*=1+rng.normal(0,felpa,(N,N))
    return np.clip(quad*luz[...,None],0,1)
def liso(h): return np.ones((N,N,3))*hx(h)
def salva(nome,a,q=74):
    Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).save(f'{OUT}/{nome}.webp',quality=q,method=6)
def camada(desenha,ss=2,desfoque=0):
    """Máscara desenhada com repetição nas bordas."""
    M=N*ss; im=Image.new('L',(M,M),0); d=ImageDraw.Draw(im); desenha(d,ss,M)
    im=im.resize((N,N),Image.LANCZOS)
    if desfoque: im=im.filter(ImageFilter.GaussianBlur(desfoque))
    return np.asarray(im)/255.
def volta(f):
    def g(d,ss,M):
        for ox in (-M,0,M):
            for oy in (-M,0,M): f(d,ss,ox,oy)
    return g
def mistura(a,b,m): return a*(1-m[...,None])+b*m[...,None]
def folha(x,y,ang,L,W,n=9):
    pts=[]; ca,sa=math.cos(ang),math.sin(ang)
    for s in (1,-1):
        rg=range(n+1) if s==1 else range(n,-1,-1)
        for i in rg:
            t=i/n; w=math.sin(math.pi*t**.75)*W*s; pts.append((x+ca*t*L-sa*w,y+sa*t*L+ca*w))
    return pts

# --- lisos
for n,h,ir in [('salvia','#B4BA9C',.035),('fendi','#857864',.04),('azul','#BFCCE4',.03),('preto','#211F20',.06),('algodao','#FFF6E6',.018),('linho','#DAC9B6',.045),('cru','#E0D7C8',.05)]:
    a=liso(h)
    if n in('linho','cru'):
        v=rng.normal(0,.02,(T,T)); v=np.repeat(v,1,0); a=a+(np.where(over,v[iy//3,ix],v[iy,ix//3]))[...,None]
    salva(n,trama(a,ir))
# --- vichy azul (fios tingidos)
b=T//16; u=((ix//b)%2==0); w=((iy//b)%2==0); A,B=hx('#F4F2EC'),hx('#7C98C4')
cor=np.where(over[...,None],np.where(u[...,None],B,A),np.where(w[...,None],B,A)); m=(u.astype(float)+w)/2
cor=cor*.35+(A*(1-m[...,None])+(B*m[...,None]))*.65; salva('vichy-azul',trama(cor,.02,.16))
# --- listras
s=((xx//12)%2==0); cor=np.where(s[...,None],hx('#5C5850'),hx('#F2EDE2')); salva('listras',trama(cor,.02,.16))
# --- xadrez rosa e mostarda (estampa com cara de pincel)
def faixa(c,ini,larg,per,jit):
    d=((c-ini+jit)%per); return np.clip((larg-d)/2.2,0,1)*np.clip(d/2.2,0,1)
per=N//3; j1,j2,j3,j4=[ruido(26)*1.9 for _ in range(4)]; g=1+ruido(5)*.035
cor=liso('#FBF6EC')
def cruza(cor,h,a,b,f):
    m=np.maximum(a,b)*f+a*b*.16; return cor*(1-(1-hx(h))*np.clip(m*g,0,1.1)[...,None])
cor=cruza(cor,'#D9BD74',faixa(xx,14,62,per,j1),faixa(yy,14,62,per,j2),.86)
cor=cruza(cor,'#EBA3BB',faixa(xx,142,58,per,j3),faixa(yy,142,58,per,j4),.82)
salva('xadrez-rosa',trama(cor,.02,.15,estampa=True),76)
# --- poás
def pontos(per,r):
    def f(d,ss,ox,oy):
        for i in range(0,N//per):
            for k in range(0,N//(per//2)):
                x=(i+.5*(k%2))*per; y=k*per/2; d.ellipse([ox+(x-r)*ss,oy+(y-r)*ss,ox+(x+r)*ss,oy+(y+r)*ss],fill=255)
    return f
salva('poa-fendi',trama(mistura(liso('#7D7465'),liso('#F3EEE3'),camada(volta(pontos(48,5.6)))),.035,estampa=True))
salva('poa-salvia',trama(mistura(liso('#AFB89B'),liso('#F2F3E8'),camada(volta(pontos(32,3.6)))),.035,estampa=True))
# --- trançado verde acinzentado
q=N//64; cx,cy=xx//q,yy//q; hz=((cx//2+cy//2)%2==0); lx,ly=xx%(2*q),yy%(2*q)
e=np.where(hz,np.abs((ly%q)-q/2)/(q/2),np.abs((lx%q)-q/2)/(q/2)); cp=np.where(hz,np.minimum(lx,2*q-lx),np.minimum(ly,2*q-ly))
claro=np.clip((.8-e)*5,0,1)*np.clip((cp-.8)/1.4,0,1); salva('trancado',trama(mistura(liso('#4B5245'),liso('#DADCCB'),claro),.03,.14))
# --- folhagem marinho (bambu)
def bambu(seed,qtd):
    r=np.random.default_rng(seed); G=[(r.uniform(0,N),r.uniform(0,N),r.uniform(0,6.28)) for _ in range(qtd)]; L=[]
    for x,y,a in G:
        for k in range(r.integers(3,6)): L.append((x,y,a+r.uniform(-.75,.75),r.uniform(46,104),r.uniform(3.4,6.2)))
    def f(d,ss,ox,oy):
        for x,y,a,l,w in L: d.polygon([(ox+px*ss,oy+py*ss) for px,py in folha(x,y,a,l,w)],fill=255)
    return f
c=liso('#171B2C'); c=mistura(c,liso('#2B334A'),camada(volta(bambu(3,110)))); c=mistura(c,liso('#4A546E'),camada(volta(bambu(11,80)))*.75); salva('folhagem-marinho',trama(c,.05,estampa=True))
# --- folhagem fendi (ramos claros)
def ramos(d,ss,ox,oy):
    q=N//12
    for c0 in range(12):
        pts=[]
        for k in range(0,N+1,6):
            pts.append((c0*q+q/2+math.sin(k/N*2*math.pi*6+c0*math.pi)*q*.30,k))
        d.line([(ox+x*ss,oy+y*ss) for x,y in pts],fill=255,width=int(3.4*ss),joint='curve')
        for n in range(24):
            k=(n+.5)*N/24; ph=k/N*2*math.pi*6+c0*math.pi; x=c0*q+q/2+math.sin(ph)*q*.30; sd=1 if n%2 else -1
            for da,l,w in ((.35,30,7.5),(-.6,24,6.5),(1.2,18,5)):
                a=(0 if sd>0 else math.pi)+sd*da; d.polygon([(ox+px*ss,oy+py*ss) for px,py in folha(x,k,a,l,w)],fill=255)
            bx,by=x-sd*11,k+8; d.ellipse([ox+(bx-3)*ss,oy+(by-3)*ss,ox+(bx+3)*ss,oy+(by+3)*ss],fill=255)
salva('folhagem-fendi',trama(mistura(liso('#746B5D'),liso('#F0EADD'),camada(volta(ramos))),.03,.16,estampa=True))
