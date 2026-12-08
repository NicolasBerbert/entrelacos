// "Ponha a sua mesa": monta o desenho, soma os preços e prepara a mensagem do WhatsApp.
import { JOGOS, GUARDANAPOS, PORTAS, PRECOS, zap } from './dados.js';

const $ = (s) => document.querySelector(s);
const reais = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const plural = (n, um, mais) => `${n} ${n === 1 ? um : mais}`;

// desenhos dos porta-guardanapos, centrados em (0,0)
const petalas = (n, r, l, w, cor, giro = 0) => Array.from({ length: n }, (_, i) => `<path transform="rotate(${giro + (i * 360) / n}) translate(0 ${-r})" d="M0 0C${-w} ${-l * .35} ${-w * .7} ${-l * .9} 0 ${-l}C${w * .7} ${-l * .9} ${w} ${-l * .35} 0 0Z" fill="${cor}" stroke="#B98A34" stroke-opacity=".28"/>`).join('');
const PORTA = {
  corda: Array.from({ length: 4 }, (_, i) => `<g transform="translate(0 ${i * 17 - 26})"><rect x="-31" y="-9" width="62" height="18" rx="9" fill="#E7D9B4"/>${Array.from({ length: 7 }, (_, j) => `<path d="M${-27 + j * 9} 8q4-10 9-16" stroke="#B49F6B" stroke-width="2" fill="none"/>`).join('')}</g>`).join(''),
  madeira: `<rect x="-36" y="-24" width="72" height="48" rx="7" fill="#9A6232"/><rect x="-36" y="-24" width="72" height="11" rx="5" fill="#B67A45"/>${[-8, 1, 10, 18].map((y, i) => `<path d="M-34 ${y}q${20 + i * 5} ${i % 2 ? 5 : -5} 68 ${i % 2 ? -2 : 2}" stroke="#6E4120" stroke-opacity=".55" fill="none" stroke-width="1.6"/>`).join('')}`,
  trancado: `<rect x="-38" y="-22" width="76" height="44" rx="20" fill="#D9C48C"/>${Array.from({ length: 6 }, (_, j) => `<path d="M${-34 + j * 12} 18C${-30 + j * 12} -4 ${-22 + j * 12} 2 ${-18 + j * 12} -18M${-34 + j * 12} -18C${-30 + j * 12} 4 ${-22 + j * 12} -2 ${-18 + j * 12} 18" stroke="#9E8548" stroke-width="3.4" fill="none" stroke-linecap="round"/>`).join('')}`,
  flor: `<g><path d="M30 18C70 4 92 22 96 44C70 52 44 44 30 18Z" fill="#6F8455"/>${petalas(8, 8, 74, 26, '#FBEFC9')}${petalas(7, 4, 50, 20, '#F7DD9A', 22)}${petalas(9, 2, 26, 9, '#E9A93F', 10)}</g>`,
  sem: '',
};
// laço do guardanapo, centrado em (0,0)
const ALCA = 'M-12-6C-60-92-168-116-196-74C-214-34-206 44-184 72C-150 98-62 52-12 12Z';
const PONTA = 'M-10 8C-34 62-84 124-122 196L-70 198L-38 226C-26 154-4 84 10 12Z';
const meio = (t) => `<path d="${PONTA}" fill="url(#g-${t})"/><path d="${PONTA}" fill="url(#luz-ponta)"/><path d="M-18 30C-44 90-70 140-92 190" class="dobra"/><path d="${ALCA}" fill="url(#g-${t})"/><path d="${ALCA}" fill="url(#luz-alca)"/><path d="M-14-2C-70-44-130-58-186-46M-14 4C-76-8-130 4-194 22M-40 18C-90 34-130 50-170 62" class="dobra"/>`;
const padrao = (id, t, s) => `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${s}" height="${s}"><image href="./tecidos/${t}.webp" width="${s}" height="${s}"/></pattern>`;
const jogo = (t) => `<g class="jogo"><rect x="64" y="86" width="868" height="604" rx="8" fill="#000" opacity=".22"/><rect x="60" y="76" width="868" height="604" rx="8" fill="url(#j-${t})"/><rect x="60" y="76" width="868" height="604" rx="8" fill="url(#luz-jogo)"/><rect x="90" y="106" width="808" height="544" rx="3" class="ponto"/></g>`;

export function iniciarPedido({ parado }) {
  const svg = $('#mesa'), estado = { jogo: 'folhagem-marinho', guardanapo: 'azul', porta: 'corda', lugares: 4, trilho: false };
  const TAM = { 'xadrez-rosa': 330, 'folhagem-marinho': 420, salvia: 420, trancado: 420, 'folhagem-fendi': 420, cru: 420 };
  svg.innerHTML = `<defs>
    ${JOGOS.map(([t]) => padrao('j-' + t, t, TAM[t] || 400)).join('')}${GUARDANAPOS.map(([t]) => padrao('g-' + t, t, t === 'vichy-azul' ? 240 : 320)).join('')}${padrao('g-trilho', 'linho', 420)}
    <linearGradient id="luz-jogo" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#2a1c12" stop-opacity=".20"/></linearGradient>
    <linearGradient id="luz-alca" x1="1" x2="0"><stop stop-color="#1d1410" stop-opacity=".42"/><stop offset=".35" stop-color="#1d1410" stop-opacity=".02"/><stop offset=".7" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#1d1410" stop-opacity=".16"/></linearGradient>
    <linearGradient id="luz-ponta" x1=".8" y1="0" x2=".2" y2="1"><stop stop-color="#1d1410" stop-opacity=".40"/><stop offset=".4" stop-color="#1d1410" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient>
    <radialGradient id="louca" cx=".4" cy=".35" r=".75"><stop stop-color="#fff"/><stop offset=".75" stop-color="#FBF6EE"/><stop offset="1" stop-color="#E6DBCB"/></radialGradient>
  </defs>
  <g id="m-trilho"><rect x="-40" y="212" width="1080" height="226" fill="#000" opacity=".2"/><rect x="-40" y="204" width="1080" height="226" fill="url(#g-trilho)"/><path d="M-40 222H1040M-40 412H1040" class="ponto cafe"/></g>
  <g id="m-frente"><use href="#m-lugar" transform="rotate(180 494 320)"/></g>
  <g id="m-lugar"><g transform="translate(0 400)"><g id="m-jogo">${jogo(estado.jogo)}</g>
  <g id="m-louca"><use class="talher" href="#garfo" transform="translate(146 188)"/><use class="talher" href="#faca" transform="translate(796 188)"/>
    <circle cx="500" cy="394" r="236" fill="#000" opacity=".22"/><circle cx="494" cy="380" r="236" fill="url(#louca)"/><circle cx="494" cy="380" r="168" fill="none" stroke="#d9ccbb" stroke-width="5"/><circle cx="494" cy="383" r="166" fill="#fff" fill-opacity=".75"/><circle cx="494" cy="380" r="229" fill="none" stroke="#59463a" stroke-opacity=".35" stroke-width="2"/>
    <g id="m-guarda" transform="translate(494 350) scale(.92)"></g></g></g></g>`;

  const mGuarda = $('#m-guarda'), mJogo = $('#m-jogo');
  function pintaGuarda(troca) {
    const t = estado.guardanapo;
    const no = estado.porta === 'sem' ? `<path d="M-26-30Q0-38 26-30Q34 2 26 34Q0 42-26 34Q-34 2-26-30Z" fill="url(#g-${t})"/><path d="M-26-30Q0-38 26-30Q34 2 26 34Q0 42-26 34Q-34 2-26-30Z" fill="#1d1410" opacity=".12"/>` : `<g transform="scale(1.22)">${PORTA[estado.porta]}</g>`;
    mGuarda.innerHTML = `<g class="${troca && !parado ? 'pousa' : ''}"><g class="sombra" transform="translate(8 14)"><path d="${PONTA}"/><path d="${ALCA}"/><g transform="scale(-1 1)"><path d="${PONTA}"/><path d="${ALCA}"/></g></g>${meio(t)}<g transform="scale(-1 1)">${meio(t)}</g>${no}</g>`;
  }
  function trocaJogo() { // o truque de puxar a toalha sem derrubar o prato
    const velho = mJogo.lastElementChild; mJogo.insertAdjacentHTML('afterbegin', jogo(estado.jogo));
    if (parado) return velho.remove();
    const vai = velho.animate([{ transform: 'none' }, { transform: 'translate(-18px,0) skewX(1deg)', offset: .18 }, { transform: 'translate(1150px,-30px) skewX(-9deg)' }], { duration: 560, easing: 'cubic-bezier(.7,0,.9,.4)' });
    vai.onfinish = vai.oncancel = () => velho.remove();
    $('#m-louca').animate([{ transform: 'none' }, { transform: 'translate(-7px,0) rotate(-.5deg)', offset: .2 }, { transform: 'translate(16px,-3px) rotate(1deg)', offset: .5 }, { transform: 'translate(-6px,0) rotate(-.5deg)', offset: .72 }, { transform: 'none' }], { duration: 820, easing: 'ease-out' });
  }

  const tecido = (t) => `style="background-image:url(./tecidos/${t}.webp)"`;
  const grupo = (chave, titulo, preco, itens, arte) => `<fieldset><legend>${titulo} <small>a partir de ${reais(preco)}</small></legend><div class="ops">${itens.map(([v, n]) => `<label><input type="radio" name="${chave}" value="${v}" ${estado[chave] === v ? 'checked' : ''}>${arte(v)}<span>${n}</span></label>`).join('')}</div></fieldset>`;
  $('#opcoes').innerHTML = grupo('jogo', 'Jogo americano', PRECOS.jogo, JOGOS, (v) => `<i ${tecido(v)}></i>`)
    + grupo('guardanapo', 'Guardanapo', PRECOS.guardanapo, GUARDANAPOS, (v) => `<i ${tecido(v)}></i>`)
    + grupo('porta', 'Porta-guardanapo', PRECOS.porta, PORTAS, (v) => `<i class="claro"><svg viewBox="-60 -60 120 120" aria-hidden="true">${v === 'flor' ? `<g transform="scale(.62)">${PORTA.flor}</g>` : PORTA[v] || '<path d="M-26 26L26-26" stroke="#59463A" stroke-width="3"/>'}</svg></i>`);

  function conta() {
    const n = estado.lugares, nome = (l, v) => l.find((x) => x[0] === v)[1].toLowerCase();
    const temPorta = estado.porta !== 'sem';
    const total = n * (PRECOS.jogo + PRECOS.guardanapo + (temPorta ? PRECOS.porta : 0)) + (estado.trilho ? PRECOS.trilho : 0);
    svg.classList.toggle('com-trilho', estado.trilho); $('#lugares').textContent = n; $('#total').textContent = reais(total);
    $('#aviso').textContent = n >= 4 ? 'A partir de 4 unidades há condições especiais. O valor final sai na conversa.' : 'O valor final sai na conversa.';
    $('#enviar').href = zap(['Olá! Vim pelo site e montei esta mesa:', '',
      `• ${plural(n, 'jogo americano', 'jogos americanos')}: ${nome(JOGOS, estado.jogo)}`,
      `• ${plural(n, 'guardanapo', 'guardanapos')}: ${nome(GUARDANAPOS, estado.guardanapo)}`,
      temPorta && `• ${plural(n, 'porta-guardanapo', 'porta-guardanapos')}: ${nome(PORTAS, estado.porta)}`,
      estado.trilho && '• 1 trilho de mesa', '', 'Podem me passar o valor e a disponibilidade?'].filter((x) => x !== false).join('\n'));
  }
  const form = $('#comanda');
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('change', (e) => {
    const { name, value, id, checked } = e.target;
    if (id === 'trilho') estado.trilho = checked;
    else if (name in estado) { estado[name] = value; if (name === 'jogo') trocaJogo(); else pintaGuarda(true); }
    conta();
  });
  form.addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (b) { estado.lugares = Math.min(30, Math.max(1, estado.lugares + +b.dataset.d)); conta(); } });
  pintaGuarda(false); conta();
}
