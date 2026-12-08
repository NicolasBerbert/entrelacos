import { defineConfig } from 'vite';
import { MESAS, zap } from './src/dados.js';

// Monta no HTML as toalhas da coleção e os links de WhatsApp, para o site já chegar pronto ao navegador.
const foto = ([f, w, h], nome, classe) =>
  `<img class="remendo ${classe}" src="./fotos/${f}.webp" width="${w}" height="${h}" loading="lazy" decoding="async" alt="Mesa posta ${nome}">`;
const toalha = (m) => `
<article class="toalha" id="mesa-${m.id}" style="--cor:${m.cor};--escala:${m.escala}px" data-tecido="${m.tecido}">
  <div class="pano">
    <div class="dentro">
      <div class="fotos ${m.fotos[1] ? 'duas' : ''}">${foto(m.fotos[0], m.nome, 'um')}${m.fotos[1] ? foto(m.fotos[1], m.nome, 'dois') : ''}</div>
      <div class="etiqueta"><h3>${m.nome}</h3><p>${m.pecas}</p><a class="bt" target="_blank" rel="noopener" href="${zap(`Olá! Vim pelo site e gostei da mesa ${m.nome}. Ela está disponível?`)}">Quero esta mesa</a></div>
    </div>
    <svg class="bainha" aria-hidden="true"><path/></svg>
  </div>
</article>`;
const html = {
  name: 'html-entrelacos',
  transformIndexHtml: { order: 'pre', handler: (h) => h
    .replace('<!--TOALHAS-->', MESAS.map(toalha).join(''))
    .replace('<!--AMOSTRAS-->', MESAS.map((m) => `<a href="#mesa-${m.id}" data-tecido="${m.tecido}" style="--cor:${m.cor}" aria-label="${m.nome}" title="${m.nome}"></a>`).join(''))
    .replace(/href="zap:([^"]*)"/g, (_, t) => `href="${zap(t)}" target="_blank" rel="noopener"`) },
};
export default defineConfig({ base: './', plugins: [html], build: { assetsInlineLimit: 0 } });
