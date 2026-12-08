import { iniciarFitas } from './fitas.js';
import { iniciarPedido } from './pedido.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
document.documentElement.classList.add(parado ? 'parado' : 'vivo');

// tecidos de fundo só carregam quando estão perto da tela
const perto = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  const el = e.target; el.style.setProperty('--tecido', `url(${new URL(`./tecidos/${el.dataset.tecido}.webp`, document.baseURI).href})`); perto.unobserve(el);
}), { rootMargin: '120% 0px' });
$$('[data-tecido]').forEach((el) => perto.observe(el));

// abertura
const inicio = $('.inicio');
iniciarFitas($('#fitas'), { parado, progresso: () => limita((scrollY - innerHeight * .12) / (innerHeight * .78)) })
  .then((f) => { if (f) inicio.classList.add('pronta'); }).catch((e) => console.warn('Fitas indisponíveis:', e.message));

iniciarPedido({ parado });

// coleção: cada mesa é uma toalha que cobre a anterior
const colecao = $('.colecao'), toalhas = $$('.toalha').map((el) => ({ el, pano: $('.pano', el), svg: $('.bainha', el), d: 0, v: 0, curva: false }));
const amostras = $$('.amostras a');
const topoDe = (i) => colecao.offsetTop + i * toalhas[0].el.offsetHeight;
amostras.forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); scrollTo({ top: topoDe(i + 1), behavior: parado ? 'auto' : 'smooth' }); }));

const laco = $('.laco'), zap = $('.zap'), pedido = $('.pedido');
$$('.dizer li').forEach((li) => new IntersectionObserver(([e], o) => { if (e.isIntersecting) { li.classList.add('costura'); o.disconnect(); } }, { rootMargin: '0px 0px -18% 0px' }).observe(li));

let antes = scrollY, vel = 0, ativo = -1;
function quadro() {
  const y = scrollY, vh = innerHeight; vel = vel * .8 + (y - antes) * .2; antes = y;
  zap.classList.toggle('aparece', y > vh * 1.3 && pedido.getBoundingClientRect().top > vh * .6);

  // toalhas
  const c = colecao.getBoundingClientRect();
  if (c.bottom > -vh && c.top < vh * 1.2) {
    const largura = innerWidth; let qual = -1;
    toalhas.forEach((t, i) => { t.y = t.el.getBoundingClientRect().top; });
    toalhas.forEach((t, i) => {
      const seg = toalhas[i + 1], cob = seg ? limita(1 - seg.y / vh) : 0;
      if (t.y < vh * .5) qual = i - 1;
      t.pano.style.visibility = cob >= 1 && c.bottom > vh ? 'hidden' : '';
      t.pano.style.setProperty('--cob', cob.toFixed(3));
      if (parado || i === 0) return;
      const move = t.y > 1 && t.y < vh;
      const alvo = move ? limita(vel * 1.6, -70, 70) : 0;
      t.v = (t.v + (alvo - t.d) * .14) * .74; t.d += t.v;
      if (!move && Math.abs(t.d) < .4) { if (t.curva) { t.pano.style.clipPath = ''; t.svg.style.opacity = 0; t.curva = false; } return; }
      // a borda da toalha cede no meio conforme a velocidade da rolagem
      const d = t.d, a = Math.max(0, d), m = Math.max(0, -d) * 2 - (d > 0 ? d : 0), h = t.pano.offsetHeight;
      t.pano.style.clipPath = `path("M0 ${a.toFixed(1)}Q${largura / 2} ${m.toFixed(1)} ${largura} ${a.toFixed(1)}V${h}H0Z")`;
      t.svg.style.opacity = 1; t.svg.firstElementChild.setAttribute('d', `M0 ${(a + 20).toFixed(1)}Q${largura / 2} ${(m + 20).toFixed(1)} ${largura} ${(a + 20).toFixed(1)}`);
      t.curva = true;
    });
    if (qual !== ativo) { ativo = qual; amostras.forEach((a, i) => a.toggleAttribute('aria-current', i === qual)); }
    colecao.classList.toggle('dentro-dela', c.top < vh * .3 && c.bottom > vh * .7);
  }

  // o laço
  const q = laco.getBoundingClientRect();
  if (q.top < vh && q.bottom > 0) laco.style.setProperty('--l', parado ? 1 : limita((vh * .92 - q.top) / (vh * .72)).toFixed(4));

  requestAnimationFrame(quadro);
}
requestAnimationFrame(quadro);
