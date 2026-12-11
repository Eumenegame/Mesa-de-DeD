// ===== DADOS: rolador 3D (aba "Dados" e botão flutuante) =====
// ▸ COMO FUNCIONA
//   Tudo fica dentro de uma função que se executa sozinha (IIFE), para não misturar nomes com os outros arquivos.
//   1) O SORTEIO vem primeiro: cada dado recebe seu resultado por rnd() (número realmente aleatório do aparelho, sem viés).
//   2) A ANIMAÇÃO vem depois e é só visual: o dado gira em volta de um eixo sorteado e vai desacelerando até parar
//      com a face do resultado virada para você. Assim o dado nunca "mente" sobre o número sorteado.
//   3) Os dados são desenhados em 3D por um motor próprio no canvas (sem biblioteca): sólidos com faces, sombreado, números nas faces.
//   4) O MESMO painel (#dwrap) aparece na aba "Dados" e no botão flutuante: ele é só movido de lugar (dfabSync).
(function () {
  if (typeof TELA !== 'undefined' && TELA) return;   // a tela dos jogadores não tem dados

  // ---------- aleatoriedade justa ----------
  // ▸ rnd(n): inteiro de 1 a n. Usa crypto.getRandomValues e descarta valores que causariam viés ("rejeição").
  const rnd = n => { const a = new Uint32Array(1), lim = Math.floor(4294967296 / n) * n; do { crypto.getRandomValues(a); } while (a[0] >= lim); return a[0] % n + 1; };

  // ---------- matemática 3D mínima ----------
  // ▸ Vetores são listas [x,y,z]; matrizes 3x3 são listas de 9 números (linha por linha).
  const PHI = (1 + Math.sqrt(5)) / 2;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const nrm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const mm = (A, B) => { const R = Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]; return R; };
  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  const rot = (a, t) => { const [x, y, z] = nrm(a), c = Math.cos(t), s = Math.sin(t), q = 1 - c; return [c + x * x * q, x * y * q - z * s, x * z * q + y * s, y * x * q + z * s, c + y * y * q, y * z * q - x * s, z * x * q - y * s, z * y * q + x * s, c + z * z * q]; };

  // ---------- os sólidos ----------
  // ▸ poly(lados) devolve { F: faces, num: número escrito em cada face }. Cada face tem: i (vértices), c (centro), n (normal para fora)
  //   e u (direção "para cima" do número, do centro até um vértice). Os sólidos são calculados uma vez e guardados em POL.
  const POL = {};
  function poly(t) {
    if (POL[t]) return POL[t];
    let V = [], F = [];
    const face = idx => {                                   // cria uma face e garante que a normal aponta para fora
      const P = idx.map(i => V[i]), c = mul(P.reduce(add), 1 / P.length);
      let n = nrm(cross(sub(P[1], P[0]), sub(P[2], P[0])));
      if (dot(n, c) < 0) { n = mul(n, -1); idx = idx.slice().reverse(); }
      F.push({ i: idx, c, n, u: nrm(sub(t == 6 ? mul(add(V[idx[0]], V[idx[1]]), .5) : V[idx[0]], c)) });
    };
    const porNormais = N => N.forEach(n => {               // faces = vértices mais "à frente" em cada direção normal
      n = nrm(n); const m = Math.max(...V.map(v => dot(v, n)));
      const id = V.map((v, i) => i).filter(i => dot(V[i], n) > m - 1e-6);
      const e1 = nrm(sub(V[id[0]], mul(n, dot(V[id[0]], n)))), e2 = cross(n, e1);
      const ang = i => { const p = sub(V[i], mul(n, dot(V[i], n))); return Math.atan2(dot(p, e2), dot(p, e1)); };
      id.sort((a, b) => ang(a) - ang(b)); face(id);
    });
    const esc1 = () => { const R = Math.max(...V.map(v => Math.hypot(...v))); V = V.map(v => mul(v, 1 / R)); };   // raio 1
    const S = [-1, 1];
    if (t == 4) { V = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]]; esc1(); porNormais(V.map(v => mul(v, -1))); }
    else if (t == 6) { S.forEach(a => S.forEach(b => S.forEach(c => V.push([a, b, c])))); esc1(); porNormais([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]); }
    else if (t == 8) { V = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]; esc1(); const N = []; S.forEach(a => S.forEach(b => S.forEach(c => N.push([a, b, c])))); porNormais(N); }
    else if (t == 12) {
      S.forEach(a => S.forEach(b => S.forEach(c => V.push([a, b, c]))));
      S.forEach(a => S.forEach(b => { V.push([0, a / PHI, b * PHI]); V.push([a / PHI, b * PHI, 0]); V.push([a * PHI, 0, b / PHI]); }));
      esc1(); const N = []; S.forEach(a => S.forEach(b => { N.push([a, 0, b * PHI], [a * PHI, b, 0], [0, a * PHI, b]); })); porNormais(N);
    } else if (t == 20) {
      S.forEach(a => S.forEach(b => { V.push([0, a, b * PHI], [a, b * PHI, 0], [b * PHI, 0, a]); })); esc1();
      const d = (i, j) => Math.hypot(...sub(V[i], V[j])), e = d(0, 1) < 1e-9 ? 0 : Math.min(...V.slice(1).map((v, k) => d(0, k + 1)));
      for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++)
        if (Math.abs(d(i, j) - e) < 1e-6 && Math.abs(d(j, k) - e) < 1e-6 && Math.abs(d(i, k) - e) < 1e-6) face([i, j, k]);
    } else {   // d10: trapezoedro pentagonal (10 faces em formato de pipa)
      const a = .12, U = k => [Math.cos(k * 2 * Math.PI / 5), Math.sin(k * 2 * Math.PI / 5), a], L = k => [Math.cos((k + .5) * 2 * Math.PI / 5), Math.sin((k + .5) * 2 * Math.PI / 5), -a];
      const n = cross(sub(U(1), U(0)), sub(L(0), U(0))), h = a + n[0] / n[2];   // altura que deixa cada pipa plana
      V = [[0, 0, h], [0, 0, -h]]; for (let k = 0; k < 5; k++) V.push(U(k)); for (let k = 0; k < 5; k++) V.push(L(k)); esc1();
      for (let k = 0; k < 5; k++) { const k1 = (k + 1) % 5; face([0, 2 + k, 7 + k, 2 + k1]); face([1, 7 + k, 2 + k1, 7 + k1]); }
    }
    // numeração: faces opostas somam (lados + 1), como num dado de verdade (o d4 usa 1 a 4 em ordem)
    const num = Array(F.length).fill(0);
    if (t == 4) F.forEach((f, i) => num[i] = i + 1);
    else for (let k = 1; k <= t / 2; k++) { const i = num.findIndex(x => !x); num[i] = k; const j = F.findIndex((g, q) => !num[q] && dot(g.n, F[i].n) < -.999); num[j] = t + 1 - k; }
    return POL[t] = { F, V, num };
  }
  window.__polyDados = poly;   // usado só nos testes

  // ---------- aparência ----------
  const COR = { marfim: { b: [247, 238, 216], t: '#2a1d12' }, vinho: { b: [150, 44, 44], t: '#f8e9c2' }, obsidiana: { b: [48, 46, 56], t: '#e8c06a' }, esmeralda: { b: [30, 118, 86], t: '#fff2cc' }, safira: { b: [44, 78, 160], t: '#f6edd2' } };
  const TSZ = { 4: .55, 6: .62, 8: .42, 10: .44, 12: .5, 20: .36 };   // tamanho do número em cada dado
  const LUZ = nrm([-.35, .55, .75]);
  const PADRAO = new Set([4, 6, 8, 10, 12, 20]);
  let ST = ld('dnd_dados', { h: [], cor: 'marfim', exp: '' });
  if (ST.exp === '1d20') ST.exp = '';   // versões antigas começavam com 1d20 preenchido; agora o campo começa vazio
  ST.dice = []; ST.nav = false; ST.abre = false; ST.pend = null; let raf = 0;
  const salva = () => sv('dnd_dados', { h: ST.h.slice(0, 40), cor: ST.cor, exp: $('#dexp') ? $('#dexp').value : '' });
  const REDUZ = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- leitura da expressão ----------
  // ▸ parse("2d6+1d8+3 vant") → { terms:[{sg,n,f}], mod, adv }. adv: 1 vantagem, −1 desvantagem. Aceita "vant/adv" e "desv/dis".
  function parse(txt) {
    let s = String(txt).toLowerCase().replace(/,/g, '.'), adv = 0;
    s = s.replace(/\b(vantagem|vant|adv)\b/g, () => { adv = 1; return ''; }).replace(/\b(desvantagem|desv|dis)\b/g, () => { adv = -1; return ''; }).replace(/\s+/g, '');
    if (!s) return { erro: 'Digite algo como 2d6+3.' };
    const re = /([+-]?)(?:(\d*)d(\d+)|(\d+))/y; let i = 0, m; const terms = []; let mod = 0;
    while (i < s.length) {
      re.lastIndex = i; m = re.exec(s);
      if (!m || m[0] === '') return { erro: 'Não entendi "' + s.slice(i) + '". Use o formato 2d6+3.' };
      const sg = m[1] == '-' ? -1 : 1;
      if (m[3]) { const n = m[2] === '' ? 1 : +m[2], f = +m[3]; if (n < 1 || n > 30 || f < 2 || f > 1000) return { erro: 'Use de 1 a 30 dados, com 2 a 1000 faces.' }; terms.push({ sg, n, f }); }
      else mod += sg * (+m[4]);
      i = re.lastIndex;
    }
    if (!terms.length) return { erro: 'Inclua pelo menos um dado (por exemplo, 1d20).' };
    return { terms, mod, adv };
  }
  const canon = p => p.terms.map((t, i) => (t.sg < 0 ? '-' : i ? '+' : '') + t.n + 'd' + t.f).join('') + (p.mod > 0 ? '+' + p.mod : p.mod < 0 ? p.mod : '') + (p.adv > 0 ? ' vant' : p.adv < 0 ? ' desv' : '');

  // ---------- criação dos dados e animação ----------
  // ▸ novo(lados, número, rótulo, descartado): cria um dado já com o resultado decidido e prepara a animação até a face certa.
  function novo(f, num, lab, drop, i) {
    const P = poly(f), fi = P.num.indexOf(num), F = P.F[fi];
    const r = cross(F.u, F.n), Rm = [r[0], r[1], r[2], F.u[0], F.u[1], F.u[2], F.n[0], F.n[1], F.n[2]];   // põe a face virada para a tela
    const fim = mm(rot([1, 0, 0], f == 4 ? -.75 : -.34), mm(rot([0, 1, 0], .3 + (Math.random() - .5) * .2), mm(rot([0, 0, 1], (Math.random() - .5) * .5), Rm)));   // inclinação final: mostra também as faces vizinhas
    return { f, num, lab, drop, fim, eixo: [Math.random() - .5, Math.random() - .5, Math.random() - .5], giro: (3 + Math.random() * 2.5) * 2 * Math.PI,
      t0: performance.now() + i * 90, dur: REDUZ ? 1 : 950 + Math.random() * 500, t: 0, M: fim, hop: 0, crit: null };
  }
  // ▸ rolar(texto, rótulo): lê a expressão, sorteia tudo, cria os dados 3D e inicia a animação. O resultado escrito só aparece quando os dados param.
  function rolar(txt, rotulo) {
    const p = parse(txt);
    if (p.erro) { res(txt && txt.trim() ? p.erro : 'Escolha os dados acima ou digite algo como 2d6+3.', true); return; }
    const dados = [], linhas = []; let total = p.mod, usouAdv = false, ex = 0;
    for (const t of p.terms) {
      const adv = p.adv && !usouAdv && t.f == 20 && t.n == 1 && t.sg > 0, q = adv ? 2 : t.n, v = [];
      for (let k = 0; k < q; k++) v.push(rnd(t.f));
      let manter = v.map(() => true);
      if (adv) { usouAdv = true; const a = p.adv > 0 ? v[0] >= v[1] : v[0] <= v[1]; manter = [a, !a]; }
      v.forEach((x, k) => {
        if (t.f == 100) {                                   // d100 = dois d10: dezenas (00 a 90) e unidades (0 a 9)
          const dz = x == 100 ? 0 : Math.floor(x / 10), un = x == 100 ? 0 : x % 10;
          dados.push(novo(10, dz + 1, n => String((n - 1) * 10).padStart(2, '0'), !manter[k], dados.length), novo(10, un + 1, n => String(n - 1), !manter[k], dados.length + 1));
        } else if (PADRAO.has(t.f)) dados.push(novo(t.f, x, n => String(n), !manter[k], dados.length)); else ex++;
        if (manter[k]) total += t.sg * x;
      });
      linhas.push((t.sg < 0 ? '−' : '') + t.n + 'd' + t.f + ': ' + v.map((x, k) => manter[k] ? x : '(' + x + ')').join(', '));
    }
    if (p.mod) linhas.push('modificador ' + sg(p.mod));
    if (p.adv && !usouAdv) linhas.push('vantagem/desvantagem só vale para um único d20 (1d20)');
    const vis = dados.slice(0, 12);
    const kept = vis.filter(d => d.f == 20 && !d.drop);
    if (kept.length == 1 && p.terms.filter(t => t.f == 20).length == 1) kept[0].crit = kept[0].num == 20 ? 'ok' : kept[0].num == 1 ? 'mau' : null;
    ST.dice = vis;
    ST.pend = { e: canon(p), rot: rotulo || '', tot: total, linhas, crit: kept.length == 1 ? kept[0].crit : null, extra: dados.length > 12 };
    if ($('#dres')) $('#dres').innerHTML = '<span class="s">Rolando…</span>';
    if (!vis.length) { fim(); return; }
    cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
  }
  function tick(ts) {
    let vivo = false;
    ST.dice.forEach(d => {
      if (d.t >= 1) return;
      d.t = Math.max(0, Math.min(1, (ts - d.t0) / d.dur));
      const e = 1 - Math.pow(1 - d.t, 3);
      d.M = mm(d.fim, rot(d.eixo, d.giro * (1 - e)));                                  // gira em volta do eixo e desacelera até a face certa
      d.hop = d.t < 1 ? Math.abs(Math.sin(d.t * Math.PI * 3)) * (1 - d.t) : 0;           // quicadas
      if (d.t < 1) vivo = true;
    });
    desenha();
    if (vivo) raf = requestAnimationFrame(tick); else { raf = 0; fim(); }
  }
  // ▸ fim(): quando todos os dados pararam, escreve o resultado, guarda no histórico e vibra (se o aparelho tiver vibração).
  function fim() {
    const r = ST.pend; if (!r) return; ST.pend = null;
    const cls = r.crit == 'ok' ? ' crit' : r.crit == 'mau' ? ' falha' : '';
    res('<div class="dtot' + cls + '">' + r.tot + '</div><div>' + (r.rot ? '<b>' + esc(r.rot) + '</b> · ' : '') + esc(r.e) + '</div><div class="s">' + r.linhas.map(esc).join(' · ') + '</div>'
      + (r.crit == 'ok' ? '<div class="dtot crit">Crítico! (20 natural)</div>' : r.crit == 'mau' ? '<div class="dtot falha">Falha crítica (1 natural)</div>' : '') + (r.extra ? '<div class="s">Só os 12 primeiros dados aparecem na mesa; o total conta todos.</div>' : ''));
    ST.h.unshift({ t: Date.now(), e: r.e, rot: r.rot, tot: r.tot }); ST.h = ST.h.slice(0, 40); salva(); hist();
    try { navigator.vibrate && navigator.vibrate(18); } catch (x) { }
    desenha();
  }

  // ---------- desenho ----------
  // ▸ desenha(): limpa a mesa e desenha todos os dados. Cada dado: sombra, faces visíveis (da mais afastada para a mais próxima não é
  //   preciso: sólido convexo só mostra faces voltadas para a tela), sombreado pela luz, número da face e, se parado, o valor embaixo.
  function desenha() {
    const cv = $('#dcv'); if (!cv || !cv.clientWidth) return;
    const dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
    if (cv.width != Math.round(W * dpr) || cv.height != Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = x.createRadialGradient(W / 2, H * .45, H * .1, W / 2, H / 2, Math.max(W, H) * .75); g.addColorStop(0, '#2c5a42'); g.addColorStop(1, '#10241a');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    const n = ST.dice.length;
    if (!n) { x.fillStyle = 'rgba(255,240,200,.75)'; x.font = '600 ' + Math.max(14, W / 38) + 'px Cinzel,Georgia,serif'; x.textAlign = 'center'; x.fillText('Escolha os dados e toque em Rolar', W / 2, H / 2); return; }
    const cols = n <= 3 ? n : n <= 8 ? 4 : 6, rows = Math.ceil(n / cols), cw = W / cols, ch = H / rows, s = Math.min(cw, ch) * .29;
    const cor = COR[ST.cor] || COR.marfim;
    ST.dice.forEach((d, i) => {
      const cx = cw * (i % cols + .5), cy = ch * (Math.floor(i / cols) + .46), sc = d.f == 4 ? s * 1.15 : d.f == 20 ? s * 1.05 : s;
      const pre = d.t >= 1, y0 = cy - d.hop * sc * .9;
      x.save(); if (d.drop && pre) x.globalAlpha = .38;
      x.fillStyle = 'rgba(0,0,0,' + (.32 - d.hop * .18) + ')'; x.beginPath(); x.ellipse(cx, cy + sc * .95, sc * (.8 - d.hop * .25), sc * .17, 0, 0, 7); x.fill();   // sombra
      if (pre && d.crit) { const gl = x.createRadialGradient(cx, cy, sc * .4, cx, cy, sc * 1.7); gl.addColorStop(0, d.crit == 'ok' ? 'rgba(255,214,90,.65)' : 'rgba(230,60,60,.55)'); gl.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gl; x.beginPath(); x.arc(cx, cy, sc * 1.7, 0, 7); x.fill(); }
      const P = poly(d.f), T = P.V.map(v => { const p = mv(d.M, v), k = 1 / (1 - .14 * p[2]); return [cx + sc * p[0] * k, y0 - sc * p[1] * k, p[2]]; });
      P.F.forEach((F, fi) => {
        const nn = mv(d.M, F.n); if (nn[2] <= .01) return;
        const b = .42 + .58 * Math.max(0, dot(nn, LUZ));
        x.beginPath(); F.i.forEach((vi, q) => q ? x.lineTo(T[vi][0], T[vi][1]) : x.moveTo(T[vi][0], T[vi][1])); x.closePath();
        x.fillStyle = 'rgb(' + cor.b.map(c => Math.round(c * b)).join(',') + ')'; x.fill();
        x.strokeStyle = 'rgba(0,0,0,.4)'; x.lineWidth = 1; x.lineJoin = 'round'; x.stroke();
        if (nn[2] > .3) {                                              // número na face: texto "deitado" sobre o plano da face
          const cc = mv(d.M, F.c), k = 1 / (1 - .14 * cc[2]), u = mv(d.M, F.u), r = mv(d.M, cross(F.u, F.n)), q = TSZ[d.f] * sc * k / 20;
          x.save(); x.setTransform(dpr * r[0] * q, -dpr * r[1] * q, -dpr * u[0] * q, dpr * u[1] * q, dpr * (cx + sc * cc[0] * k), dpr * (y0 - sc * cc[1] * k));
          let tx = d.lab(P.num[fi]); if (tx == '6' || tx == '9') tx += '.';
          x.font = '700 20px Alegreya,Georgia,serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = cor.t; x.fillText(tx, 0, 1); x.restore();
        }
      });
      if (pre) { x.fillStyle = d.drop ? 'rgba(255,240,200,.7)' : '#ffe9a8'; x.font = '700 ' + Math.max(12, sc * .34) + 'px Cinzel,Georgia,serif'; x.textAlign = 'center'; x.fillText(d.lab(d.num), cx, cy + sc * 1.4); }
      x.restore();
    });
  }

  // ---------- interface ----------
  function res(h, erro) { const e = $('#dres'); if (e) e.innerHTML = erro ? '<span class="warn">' + esc(h) + '</span>' : h; }
  function hist() {
    const e = $('#dhist'); if (!e) return;
    e.innerHTML = ST.h.length ? ST.h.map((q, i) => '<div class="dh"><button class="b o" data-dh="' + i + '" title="Rolar de novo">↻</button><span><b>' + q.tot + '</b> · ' + (q.rot ? esc(q.rot) + ': ' : '') + esc(q.e) + ' <span class="s">' + new Date(q.t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + '</span></span></div>').join('') : '<span class="s">Nenhuma rolagem ainda.</span>';
  }
  // ▸ rapidos(): monta, a partir do personagem aberto, as rolagens prontas: iniciativa, testes, resistências, perícias e ataques (com o bônus certo).
  let RAP = [];
  function rapidos() {
    const e = $('#drapb'); if (!e) return;
    const F = c.base.map((v, i) => (+v || 0) + (+c.bonus[i] || 0)), M = F.map(mod), L = +c.nivel || 1, pb = 2 + Math.floor((L - 1) / 4), R = RAP = [];
    const add = (g, n, b) => R.push({ g, n, e: '1d20' + (b ? (b > 0 ? '+' + b : b) : ''), b });
    add('Geral', 'Iniciativa', M[1]);
    AB.forEach((a, i) => add('Testes de atributo', a, M[i]));
    AB.forEach((a, i) => add('Resistências', a, M[i] + (c.saves.includes(i) ? pb : 0)));
    PER.forEach((p, j) => add('Perícias', p[0], M[p[1]] + (PS(j) ? pb : 0)));
    (c.wp || []).forEach(n => {
      const W = ARMAS.find(z => z.n == n); if (!W) return;
      const rg = /distância/.test(W.c), am = rg ? M[1] : /Acuidade/.test(W.pr_) ? Math.max(M[0], M[1]) : M[0];
      add('Ataques', W.n + ' (ataque)', am + (wProf(c.classe, W) ? pb : 0));
      const d = (W.dm || '').split(' ')[0]; if (/d/.test(d)) R.push({ g: 'Ataques', n: W.n + ' (dano)', e: d + (am ? (am > 0 ? '+' + am : am) : ''), b: null });
    });
    let g = '', h = '<p class="s">Personagem aberto: <b>' + esc(c.nome || 'sem nome') + '</b></p>';
    R.forEach((r, i) => { if (r.g != g) { g = r.g; h += '<div class="dg">' + g + '</div>'; } h += '<button class="b o" data-dq="' + i + '">' + esc(r.n) + (r.b === null ? ' ' + esc(r.e) : ' ' + sg(r.b)) + '</button> '; });
    e.innerHTML = h;
  }
  function monta() {
    const w = document.createElement('div'); w.id = 'dwrap'; w.className = 'dd';
    w.innerHTML = '<canvas id="dcv" role="img" aria-label="Mesa de dados"></canvas><div id="dres" class="dres" aria-live="polite">Escolha os dados e toque em Rolar.</div>'
      + '<div class="dbar" role="group" aria-label="Adicionar dados">' + [4, 6, 8, 10, 12, 20, 100].map(f => '<button class="b o" data-dd="' + f + '">d' + f + '</button>').join('') + '</div>'
      + '<div class="dlin"><input id="dexp" value="' + esc(ST.exp) + '" placeholder="Ex.: 2d6+3" aria-label="Expressão de dados" autocomplete="off" inputmode="text"><button class="b" id="drol">Rolar</button></div>'
      + '<div class="dlin"><span class="s">Modificador</span><button class="b o" data-dm="-1" aria-label="menos 1">−</button><button class="b o" data-dm="1" aria-label="mais 1">+</button>'
      + '<button class="b o" data-dmode="0">Normal</button><button class="b o" data-dmode="1">Vantagem</button><button class="b o" data-dmode="-1">Desvantagem</button></div>'
      + '<div class="dlin"><label class="s">Cor dos dados <select id="dcor">' + Object.keys(COR).map(k => '<option' + (k == ST.cor ? ' selected' : '') + '>' + k + '</option>').join('') + '</select></label><button class="b o" id="dclr">Limpar</button></div>'
      + '<details class="box" id="drap"><summary>Rolagens da ficha</summary><div id="drapb"></div></details>'
      + '<details class="box" open><summary>Histórico</summary><div id="dhist"></div></details>';
    return w;
  }
  // ▸ Edição da expressão pelos botões: lê o texto, altera e escreve de volta na forma padrão.
  function edita(fn, exigeDados) {
    let p = parse($('#dexp').value); if (p.erro) p = { terms: [], mod: 0, adv: 0 };   // campo vazio ou inválido: começa do zero (sem dado escondido)
    if (exigeDados && !p.terms.length) { res('Escolha primeiro um dado.', true); return; }
    fn(p); $('#dexp').value = canon(p); salva();
  }

  const wrap = monta();
  const fab = document.createElement('button'); fab.id = 'dfab'; fab.className = 'np'; fab.hidden = true; fab.setAttribute('aria-label', 'Rolar dados');
  fab.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3 42 13.5v21L24 45 6 34.5v-21Z M24 15 33 30H15Z M24 15V3 M24 15 6 13.5 M24 15l18-1.5 M33 30l9 4.5 M33 30 24 45 M15 30l-9 4.5 M15 30l9 15"/></svg>';
  const ov = document.createElement('div'); ov.id = 'dfl'; ov.className = 'np'; ov.hidden = true;
  ov.innerHTML = '<div class="dfh"><b>Dados</b><button class="b o" id="dfx" aria-label="Fechar">×</button></div><div id="dfb"></div>';
  document.body.appendChild(fab); document.body.appendChild(ov); $('#dfb').appendChild(wrap);
  hist();

  // ▸ dfabSync(): decide onde o painel mora. Na aba "Dados" ele fica na aba; nas outras telas fica no painel do botão flutuante.
  function dfabSync() {
    const aba = $('#dd').classList.contains('on');
    fab.hidden = !ST.nav || aba; ov.hidden = !(ST.abre && ST.nav && !aba);
    const dest = aba ? $('#dd') : $('#dfb');
    if (wrap.parentNode !== dest) dest.appendChild(wrap);
    if (aba || !ov.hidden) { rapidos(); requestAnimationFrame(desenha); }
  }
  window.dfabVis = on => { ST.nav = !!on; if (!on) ST.abre = false; dfabSync(); };
  window.dadosRolar = rolar;   // outros arquivos podem pedir uma rolagem: dadosRolar("2d6+3", "Dano")

  // ---------- eventos ----------
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-dd],[data-dm],[data-dmode],[data-dh],[data-dq],#drol,#dclr,#dfab,#dfx'); if (!t) return;
    if (t.id == 'dfab') { ST.abre = !ST.abre; dfabSync(); return; }
    if (t.id == 'dfx') { ST.abre = false; dfabSync(); return; }
    if (t.id == 'drol') { salva(); rolar($('#dexp').value); }
    else if (t.id == 'dclr') { $('#dexp').value = ''; ST.dice = []; res('Escolha os dados e toque em Rolar.'); desenha(); salva(); }
    else if (t.dataset.dd) edita(p => { const f = +t.dataset.dd, q = p.terms.find(z => z.f == f && z.sg > 0); if (q) q.n = Math.min(30, q.n + 1); else p.terms.push({ sg: 1, n: 1, f }); });
    else if (t.dataset.dm) edita(p => { p.mod += +t.dataset.dm; }, true);
    else if (t.dataset.dmode) edita(p => { p.adv = +t.dataset.dmode; }, true);
    else if (t.dataset.dh) { const q = ST.h[+t.dataset.dh]; if (q) { $('#dexp').value = q.e; rolar(q.e, q.rot); } }
    else if (t.dataset.dq) { const r = RAP[+t.dataset.dq]; if (r) { const m = parse($('#dexp').value), sfx = r.e.startsWith('1d20') && m.adv ? (m.adv > 0 ? ' vant' : ' desv') : ''; $('#dexp').value = r.e + sfx; rolar(r.e + sfx, r.n); } }
  });
  document.addEventListener('keydown', e => {
    if (e.target.id == 'dexp' && e.key == 'Enter') { salva(); rolar(e.target.value); }
    if (e.key == 'Escape' && ST.abre) { ST.abre = false; dfabSync(); }
  });
  document.addEventListener('change', e => { if (e.target.id == 'dcor') { ST.cor = e.target.value; salva(); desenha(); } });
  document.addEventListener('toggle', e => { if (e.target.id == 'drap' && e.target.open) rapidos(); }, true);
  document.addEventListener('click', e => { if (e.target.closest('nav button')) setTimeout(dfabSync, 0); });
  new ResizeObserver(() => desenha()).observe(wrap);
  desenha();
})();
