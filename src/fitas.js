// Abertura: duas fitas de tecido passam por cima e por baixo das letras de ENTRE / LAÇOS.
// Um único canvas WebGL. As letras ficam em z = 0; cada fita sobe e desce entre uma letra e outra,
// e o teste de profundidade resolve sozinho quem passa na frente de quem.

const CAFE = '#59463A';
const N = 300; // pontos por fita
const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = (v) => { v = limita(v); return v * v * (3 - 2 * v); };

const VS = `#version 300 es
in vec3 p; in vec2 uv; in vec3 n; uniform vec2 tela; out vec2 vUv; out vec3 vN;
void main(){ vUv=uv; vN=n; gl_Position=vec4(p.x/tela.x*2.-1.,1.-p.y/tela.y*2.,-p.z/3000.,1.); }`;

const FS_FITA = `#version 300 es
precision highp float; in vec2 vUv; in vec3 vN; out vec4 cor;
uniform sampler2D tex; uniform float larg, cabeca, cauda; uniform int modo;
void main(){
  float v=vUv.y, d=vUv.x, m=1.-abs(v*2.-1.);
  if(d>cabeca-larg*.45*m || d<cauda+larg*.45*m) discard;           // pontas em V
  if(modo==1){ float a=.30*smoothstep(0.,.75,m); cor=vec4(vec3(.16,.11,.08)*a,a); return; }
  vec3 c=texture(tex,vec2(d,v*larg)/(larg*2.1)).rgb;
  float b=min(v,1.-v)*larg;                                         // distância até a borda, em px
  float pe=smoothstep(1.3,.6,abs(b-larg*.11))*step(fract(d/(larg*.15)),.6);
  c=mix(c,vec3(.35,.27,.23),pe*.62);
  vec3 n=normalize(vN); float verso=n.z<0.?1.:0.; n*=n.z<0.?-1.:1.;
  float l=dot(n,normalize(vec3(-.35,-.55,.75)));
  c*=(.60+.52*l)*(1.-.16*verso);
  c+=.10*pow(max(l,0.),12.);
  cor=vec4(c,1.);
}`;

const FS_LETRA = `#version 300 es
precision highp float; in vec2 vUv; in vec3 vN; out vec4 cor; uniform sampler2D tex;
void main(){ cor=texture(tex,vUv); if(cor.a<.02) discard; }`;

function programa(gl, vs, fs) {
  const pr = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    gl.attachShader(pr, sh);
  }
  ['p', 'uv', 'n'].forEach((a, i) => gl.bindAttribLocation(pr, i, a));
  gl.linkProgram(pr);
  const u = {};
  for (let i = 0; i < gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); i++) { const x = gl.getActiveUniform(pr, i).name; u[x] = gl.getUniformLocation(pr, x); }
  return { pr, u };
}
const imagem = (src) => new Promise((ok, ruim) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ruim; i.src = src; });

// A fita cede devagar quando o ponteiro passa e volta como pano, não como corda de violão.
// Tudo é medido em tempo real: o movimento é igual em telas de 60 ou de 165 quadros por segundo.
export function balanca(f, mouse, seg) {
  const { o, v, pts } = f;
  if (!pts.length) return;
  const s = Math.min(seg, .034) * 60, R2 = 2 * (f.w * 1.9) ** 2, freio = Math.pow(.925, s), empurra = limita(mouse.vy / 60, -12, 12) * .03;
  for (let i = 1; i < N; i++) {
    const dx = pts[i][0] - mouse.x, dy = pts[i][1] - mouse.y;
    const g = Math.abs(empurra) > .0005 ? Math.exp(-(dx * dx + dy * dy) / R2) : 0;
    v[i] = (v[i] + ((o[i - 1] + o[i + 1] - 2 * o[i]) * .045 - o[i] * .0022 + g * empurra) * s) * freio;
  }
  for (let i = 1; i < N; i++) o[i] += v[i] * s;
}

export async function iniciarFitas(canvas, { base = './', parado = false, progresso }) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const [ta, tb, prato] = await Promise.all([imagem(base + 'tecidos/xadrez-rosa.webp'), imagem(base + 'tecidos/vichy-azul.webp'), imagem(base + 'fotos/prato.webp'), document.fonts.load('100px Bellefair', 'ENTRELAÇOS')]);

  const pF = programa(gl, VS, FS_FITA), pL = programa(gl, VS, FS_LETRA);
  const vao = gl.createVertexArray(), buf = gl.createBuffer();
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  [[3, 0], [2, 12], [3, 20]].forEach(([q, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, q, gl.FLOAT, false, 32, o); });
  const textura = (img) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    if (img) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    }
    return t;
  };
  const fitas = [textura(ta), textura(tb)].map((tex) => ({ tex, o: new Float32Array(N + 1), v: new Float32Array(N + 1), pts: [], vert: new Float32Array((N + 1) * 16) }));
  const tLetra = textura();
  const folha = document.createElement('canvas'), cx = folha.getContext('2d');
  const ramo = [...document.querySelectorAll('#so-ramo path')].map((p) => ({ d: new Path2D(p.getAttribute('d')), t: p.getAttribute('transform'), traco: p.getAttribute('fill') === 'none' }));

  let W = 0, H = 0, dpr = 1, L = null;

  function pintaPrato(x, y, R, comFoto, comRamo = true) {
    cx.save(); cx.translate(x, y);
    cx.save(); cx.shadowColor = 'rgba(60,40,28,.34)'; cx.shadowBlur = R * .16 * dpr; cx.shadowOffsetY = R * .07 * dpr;
    cx.fillStyle = '#FFFDFA'; cx.beginPath(); cx.arc(0, 0, R, 0, 7); cx.fill(); cx.restore();
    if (comFoto) {
      const r = R * .80; cx.save(); cx.beginPath(); cx.arc(0, 0, r, 0, 7); cx.clip();
      const z = r * 2 * 1.02; cx.drawImage(prato, -z / 2, -z / 2, z, z); cx.restore();
    }
    cx.strokeStyle = CAFE; cx.lineWidth = Math.min(3.2, Math.max(1.4, R * .026)); cx.beginPath(); cx.arc(0, 0, R, 0, 7); cx.stroke();
    cx.lineWidth = Math.max(.8, R * .010); cx.beginPath(); cx.arc(0, 0, R * (comFoto ? .80 : .70), 0, 7); cx.stroke();
    cx.scale(R / 50, R / 50); cx.fillStyle = cx.strokeStyle = CAFE;
    if (comRamo) for (const p of ramo) {
      cx.save();
      const m = p.t && p.t.match(/-?[\d.]+/g).map(Number);
      if (m) { cx.translate(m[0], m[1]); cx.rotate(m[2] * Math.PI / 180); cx.scale(m[3], m[3]); }
      if (p.traco) { cx.lineWidth = 1.3; cx.stroke(p.d); } else cx.fill(p.d);
      cx.restore();
    }
    cx.restore();
  }

  function desenhaLetras() {
    W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return;
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = folha.width = Math.round(W * dpr); canvas.height = folha.height = Math.round(H * dpr);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
    const retrato = W / H < .85;
    const base = document.querySelector('.inicio-base').offsetHeight, topo = retrato ? 84 : 92;
    const larg = W * (retrato ? .89 : W > 1100 ? .82 : .86), x0 = (W - larg) / 2;
    cx.font = '100px Bellefair';
    const linhas = ['ENTRE', 'LAÇOS'].map((s) => [...s]), RAZ = .42; // raio do prato em relação ao corpo
    const larguras = Object.fromEntries([...'ENTRLAÇS'].map((c) => [c, cx.measureText(c).width])), medida = (c) => (c === 'O' ? RAZ * 200 : larguras[c]);
    const somas = linhas.map((l) => l.reduce((a, c) => a + medida(c), 0));
    const livre = H - topo - base - (retrato ? 0 : 34);
    let fs = larg / (Math.max(...somas) / 100 + (retrato ? .22 : .42));
    if (!retrato) fs = Math.min(fs, livre / 1.86);
    const cap = fs * .655, vao = fs * (retrato ? .34 : .37);
    const bloco = cap * 2 + vao, y0 = retrato ? topo + 14 : topo + Math.max(0, (livre - bloco - fs * .08) / 2);
    cx.font = `${fs}px Bellefair`; cx.fillStyle = CAFE; cx.textBaseline = 'alphabetic';
    L = { cap, x0, x1: x0 + larg, linhas: [], retrato, fs };
    linhas.forEach((l, k) => {
      const y = y0 + cap + k * (cap + vao), esp = (larg - somas[k] * fs / 100) / (l.length - 1);
      let x = x0; const trocas = [];
      l.forEach((c, i) => {
        const w = medida(c) * fs / 100;
        if (c === 'O') { pintaPrato(x + w / 2, y - cap / 2, w / 2, !retrato); }
        else { cx.font = `${fs}px Bellefair`; cx.fillStyle = CAFE; cx.fillText(c, x, y); }
        x += w; if (i < l.length - 1) trocas.push([x + esp / 2, Math.max(esp * .5, fs * .05)]); x += esp;
      });
      L.linhas.push({ y: y - cap / 2, trocas: trocas.sort((a, b) => a[0] - b[0]) });
    });
    if (retrato) {
      const fundo = y0 + bloco + fs * .16, sobra = H - base - fundo, R = Math.min(W * .37, (sobra - 64) / 2);
      if (R > 70) { const yc = fundo + sobra / 2; pintaPrato(W / 2, yc, R, true, false); L.prato = { x: W / 2, y: yc, R }; }
    }
    gl.bindTexture(gl.TEXTURE_2D, tLetra);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, folha);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  }

  // caminho da fita k no instante t
  function tracado(f, k, t) {
    const { cap, x0, x1, linhas, retrato, prato: pr } = L;
    const w = f.w = cap * (retrato ? .27 : .28), Z = w * 1.6, fora = w * 2 + 40;
    const esp = (x) => (k ? W - x : x); // a segunda fita é o espelho da primeira
    const ax = -fora, bx = (k ? W - x0 : x1) + w * .4, y1 = linhas[0].y, y2 = linhas[1].y;
    const ry = (y2 - y1) / 2, rx = Math.min(ry * .8, Math.max(W - x1, w) + w * .5);
    const l1 = bx - ax, l2 = Math.PI * (rx + ry) / 2, l3 = retrato && pr ? bx - (x0 - w * .5) : bx - ax;
    const q0 = esp(x0 - w * .5); // início da descida no celular
    const l4 = retrato && pr ? Math.hypot(W * 1.1, pr.y - y2) * 1.25 : 0;
    const total = l1 + l2 + l3 + l4; f.total = total;
    const lado = (li, x) => { // +1 por cima, -1 por baixo
      let s = (li + k) % 2 ? 1 : -1;
      const ini = s; let z = ini;
      for (const [tx, m] of linhas[li].trocas) { const p = suave((x - tx) / (2 * m) + .5); z = z + (-2 * s * p); s = -s; }
      return z;
    };
    // trança: as duas fitas se cruzam no meio de cada letra e estão afastadas em cada vão,
    // que é onde uma sobe e a outra desce. Por isso nunca se atravessam.
    const onda = (x, li) => {
      const g = linhas[li].trocas, n = g.length; let f;
      if (x <= g[0][0]) f = (x - g[0][0]) / (g[1][0] - g[0][0]);
      else if (x >= g[n - 1][0]) f = n - 1 + (x - g[n - 1][0]) / (g[n - 1][0] - g[n - 2][0]);
      else { let i = 0; while (x > g[i + 1][0]) i++; f = i + (x - g[i][0]) / (g[i + 1][0] - g[i][0]); }
      return Math.cos(f * Math.PI) * (k ? -1 : 1) * (li ? -1 : 1) * w * (.80 + .10 * Math.sin(t * .7 + x * .004)) + Math.sin(x / (W * .19) - t * .6 + li * 2) * cap * .05;
    };
    for (let i = 0; i <= N; i++) {
      const d = (i / N) * total; let x, y, z, th = .34 * Math.sin(d / (w * 5.5) + t * .6 + k * 2.1);
      const fim = (xx) => suave(Math.abs(xx - esp(bx)) / (w * 3.4)); // chega reta na curva
      const borda = (xx) => fim(xx) * suave((W / 2 - Math.abs(xx - W / 2)) / (W * .12) + .4);
      if (d < l1) { x = esp(ax + d); y = y1 + onda(x, 0) * borda(x); z = lado(0, x) * Z; }
      else if (d < l1 + l2) {
        const a = ((d - l1) / l2) * Math.PI, m = (d - l1) / l2;
        x = esp(bx + Math.sin(a) * rx); y = y1 + ry - Math.cos(a) * ry;
        const xi = esp(bx);
        z = (lado(0, xi) * (1 - suave(m)) + lado(1, xi) * suave(m)) * Z; th += Math.PI * suave(m);
      } else if (!l4 || d < l1 + l2 + l3) { x = esp(bx - (d - l1 - l2)); y = y2 + onda(x, 1) * borda(x); z = lado(1, x) * Z; th += Math.PI; }
      else {
        const m = (d - l1 - l2 - l3) / l4, n = 1 - m, yq = y2 + onda(q0, 1) * borda(q0);
        // celular: a fita desce pela lateral e cruza o prato
        const c = k ? [[q0, yq], [W * 1.28, yq + 10], [W * 1.12, pr.y + pr.R * .95], [-W * .25, pr.y + pr.R * .5]] : [[q0, yq], [-W * .28, yq + 10], [-W * .12, pr.y - pr.R * .2], [W * 1.25, pr.y - pr.R * .62]];
        const b = [n * n * n, 3 * m * n * n, 3 * m * m * n, m * m * m];
        x = b.reduce((a, v, j) => a + v * c[j][0], 0); y = b.reduce((a, v, j) => a + v * c[j][1], 0) + Math.sin(d / 60 + t) * 4 * m;
        z = lado(1, q0) * Z * (1 - suave(m * 4)) + (k ? Z : -Z) * suave(m * 4); th += Math.PI;
      }
      f.pts[i] = [x, y + w * .5 * Math.tanh(f.o[i] / (w * .5)), z + k * 2, th, d];
    }
  }

  function malha(f, larg, dx, dy, dz) {
    const V = f.vert, P = f.pts;
    for (let i = 0; i <= N; i++) {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(N, i + 1)], c = P[i];
      let tx = b[0] - a[0], ty = b[1] - a[1], tz = (b[2] - a[2]) * .16; const m = Math.hypot(tx, ty, tz) || 1; tx /= m; ty /= m; tz /= m;
      const pm = Math.hypot(tx, ty) || 1, px = -ty / pm, py = tx / pm, co = Math.cos(c[3]), se = Math.sin(c[3]);
      const sx = px * co, sy = py * co, sz = se; // direção da largura
      let nx = ty * sz - tz * sy, ny = tz * sx - tx * sz, nz = tx * sy - ty * sx;
      for (let s = 0; s < 2; s++) {
        const q = (s - .5) * larg, o = (i * 2 + s) * 8;
        V[o] = c[0] + sx * q + dx; V[o + 1] = c[1] + sy * q + dy; V[o + 2] = c[2] + sz * q * .5 + dz;
        V[o + 3] = c[4]; V[o + 4] = s; V[o + 5] = nx; V[o + 6] = ny; V[o + 7] = nz;
      }
    }
  }

  const quadro4 = new Float32Array(32);
  let abre = parado ? 1 : 0, t0 = performance.now(), antes = t0, visivel = true, rodando = false;
  const mouse = { x: -999, y: -999, dy: 0, vy: 0 };

  function desenha(agora) {
    const t = parado ? 1.4 : (agora - t0) / 1000;
    if (!parado) abre = Math.min(1, abre + (agora - antes) / 2600);
    const seg = Math.max(.001, (agora - antes) / 1000); antes = agora;
    const cab = 1 - Math.pow(1 - abre, 2.6), puxa = parado ? 0 : limita(progresso());
    mouse.vy += (mouse.dy / seg - mouse.vy) * (1 - Math.exp(-seg / .12)); mouse.dy = 0; // px por segundo, suavizado
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.activeTexture(gl.TEXTURE0);
    fitas.forEach((f, k) => { if (!parado) balanca(f, mouse, seg); tracado(f, k, t); });
    const fita = (f, modo) => {
      gl.uniform2f(pF.u.tela, W, H); gl.uniform1i(pF.u.modo, modo); gl.uniform1f(pF.u.larg, f.w);
      gl.uniform1f(pF.u.cabeca, cab * (f.total + f.w)); gl.uniform1f(pF.u.cauda, puxa * 1.05 * (f.total + f.w) - f.w);
      gl.bindTexture(gl.TEXTURE_2D, f.tex); gl.bufferData(gl.ARRAY_BUFFER, f.vert, gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (N + 1) * 2);
    };
    gl.useProgram(pF.pr);
    for (const f of fitas) { malha(f, f.w, 0, 0, 0); fita(f, 0); }
    gl.useProgram(pL.pr); gl.uniform2f(pL.u.tela, W, H); gl.bindTexture(gl.TEXTURE_2D, tLetra);
    [[0, 0], [0, 1], [1, 0], [1, 1]].forEach(([x, y], i) => quadro4.set([x * W, y * H, 0, x, y, 0, 0, 1], i * 8));
    gl.bufferData(gl.ARRAY_BUFFER, quadro4, gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.useProgram(pF.pr); gl.depthMask(false);
    for (const f of fitas) { malha(f, f.w * 1.28, f.w * .07, f.w * .16, -f.w * .55); fita(f, 1); }
  }
  function laco(agora) { if (!visivel) { rodando = false; return; } if (L) desenha(agora); requestAnimationFrame(laco); }
  const liga = () => { if (!rodando && !parado) { rodando = true; antes = performance.now(); requestAnimationFrame(laco); } };

  desenhaLetras();
  let espera;
  new ResizeObserver(() => { clearTimeout(espera); espera = setTimeout(() => { if (canvas.clientWidth !== W || Math.abs(canvas.clientHeight - H) > 1) { desenhaLetras(); if (parado) desenha(0); } }, 80); }).observe(canvas);
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) liga(); }).observe(canvas);
  addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (mouse.x > -900) mouse.dy += y - mouse.y;
    mouse.x = x; mouse.y = y;
  }, { passive: true });
  const refaz = () => { desenhaLetras(); if (parado) desenha(0); };
  document.fonts.ready.then(refaz); new ResizeObserver(refaz).observe(document.querySelector('.inicio-base'));
  if (parado) desenha(0); else liga();
  return true;
}
