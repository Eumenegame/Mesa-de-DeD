// ===== MODELOS DE FICHA: A Clássica, B Pergaminho, C Compacta e D Moderna =====
// ▸ COMO FUNCIONA
//   A aba "Ficha ilustrada" tem uma lista de modelos. O modelo "Ilustrada (Istari)" é a ficha com imagem de fundo (fichaR, em 04-jogador.js).
//   Os modelos A, B, C e D são páginas A4 desenhadas em HTML e CSS, preenchidas com os dados do personagem aberto (c). O modelo escolhido
//   fica guardado em c.modelo, por personagem. Todos têm 2 páginas: a ficha e a folha de magias (esta só aparece se o personagem conjura
//   ou tem magias escolhidas). Emblema da classe e ícones de arma vêm de 01e. Vida atual, moedas, equipamento e itens são editáveis (data-f).
//   Cada modelo é a mesma lista de "peças" (atr, sav, per, ...) arrumada em colunas diferentes (FM_LAY) e vestida com um estilo próprio (estilo.css, classe .t-a .. .t-d).
const FM_NOMES = { ist: 'Ilustrada (Istari)', a: 'A · Clássica', b: 'B · Pergaminho', c: 'C · Compacta', d: 'D · Moderna' };
const FM_ATR = ['Força', 'Destreza', 'Constituição', 'Inteligência', 'Sabedoria', 'Carisma'];
// ▸ fmSel(): a lista de escolha do modelo (aparece em cima da aba, junto ao botão de imprimir).
const fmSel = () => `<label>Modelo da ficha <select id="fmsel">${Object.entries(FM_NOMES).map(([k, v]) => `<option value="${k}"${(c.modelo || 'ist') == k ? ' selected' : ''}>${v}</option>`).join('')}</select></label> `;
// ▸ fmEscala(): na tela a página A4 é reduzida para caber na largura disponível (794 px = 210 mm); na impressão volta ao tamanho inteiro.
function fmEscala() { const e = document.querySelector('.fm'); if (e) e.style.setProperty('--k', Math.min(1, Math.max(.3, ($('#f').clientWidth - 6) / 794))); }
window.addEventListener('resize', fmEscala);
// ▸ Pequenos construtores de HTML: bolinha (marcada ou vazia), caixa com título, linhas pautadas, texto pautado e lista com bolinhas.
const fo = f => `<span class="o${f ? ' fl' : ''}"></span>`;
const fbx = (t, h, k = '') => `<section class="bx ${k}"><h4>${t}</h4>${h}</section>`;
const fl = n => '<div class="t"></div>'.repeat(n);
const fpt = (t, m = 10.4) => `<div class="tx" style="min-height:${m}mm">${esc(t || '')}</div>`;
const flst = a => '<div class="ls">' + a.map(([n, v, f]) => `<div>${fo(f)}<u>${v}</u><span>${n}</span></div>`).join('') + '</div>';
const fmTxt = h => { const e = document.createElement('div'); e.innerHTML = h.replace(/<br>/g, '\n').replace(/<h2>/g, '\n').replace(/<\/h2>/g, '\n'); return e.textContent.trim(); };
// ▸ fmDados(): calcula tudo o que os modelos mostram (mesmas fórmulas da aba Personagem): modificadores, proficiência, PV, espaços de magia,
//   e a lista de armas com bônus de ataque (só soma a proficiência se a classe a tem, como em eqH) e dano.
function fmDados() {
  const L = +c.nivel || 1, pb = 2 + Math.floor((L - 1) / 4), F = c.base.map((v, i) => (+v || 0) + (+c.bonus[i] || 0)), M = F.map(mod), K = CLASSES[c.classe];
  const hp = K[0] + M[2] + (L - 1) * (Math.floor(K[0] / 2) + 1 + M[2]) + (c.sub == 'Linhagem Dracônica' ? L : 0);
  const wpn = (c.wp || []).map(n => {
    const W = ARMAS.find(x => x.n == n); if (!W) return null;
    const rg = /distância/.test(W.c), am = rg ? M[1] : /Acuidade/.test(W.pr_) ? Math.max(M[0], M[1]) : M[0];
    return { n: W.n, at: am + (wProf(c.classe, W) ? pb : 0), dm: W.dm ? W.dm.split(' ')[0] + (am ? sg(am) : '') + ' ' + W.dm.split(' ').slice(1).join(' ') : '—' };
  }).filter(Boolean);
  return { L, pb, F, M, hp, S: slotsOf(), wpn, pp: 10 + M[4] + (PS(13) ? pb : 0) };
}
// ▸ fmC(peça, variação, dados): constrói uma peça da ficha. Peças: atr (atributos), prof, sav (resistências), per (perícias), cmb (CA, iniciativa, deslocamento),
//   pv, atq (ataques), eqp (equipamento e moedas), pers (personalidade), trc (características), idm (proficiências e idiomas), mag (resumo de magias).
function fmC(k, v, d) {
  const { L, pb, F, M, hp, S, wpn } = d, cl = c.classe, pr = PROF_CL[cl] || {}, bg = BG.find(x => x.n == c.ante) || {}, ms = (c.mag || []).map(i => SP[i]);
  switch (k) {
    case 'atr': return `<section class="atr ${v || ''}">` + F.map((x, i) => `<div class="a"><small>${FM_ATR[i]}</small><b>${sg(M[i])}</b><i>${x}</i></div>`).join('') + '</section>';
    case 'prof': return fbx('Proficiência e sentidos', `<div class="kv"><span>Inspiração</span>${fo()}</div><div class="kv"><span>Bônus de proficiência</span><b>${sg(pb)}</b></div><div class="kv"><span>Percepção passiva</span><b>${d.pp}</b></div>`);
    case 'sav': return fbx('Testes de resistência', flst(FM_ATR.map((n, i) => [n, sg(M[i] + (c.saves.includes(i) ? pb : 0)), c.saves.includes(i)])));
    case 'per': return fbx('Perícias', flst(PER.map(([n, i], j) => [n + ` <em>(${AB[i]})</em>`, sg(M[i] + (PS(j) ? pb : 0)), PS(j)])));
    case 'cmb': return '<section class="cmb">' + [['Classe de Armadura', CAv], ['Iniciativa', sg(M[1])], ['Deslocamento', RACAS[c.raca][1]]].map(([l, x]) => `<div class="k"><b>${x}</b><small>${l}</small></div>`).join('') + '</section>';
    case 'pv': return fbx('Pontos de vida', `<div class="pvr"><div><small>Máximo</small><b>${hp}</b></div><div><small>Atuais</small><input data-f="hpa" value="${esc(c.hpa ?? hp)}" aria-label="Vida atual"></div><div><small>Temporários</small><input data-f="hpt" value="${esc(c.hpt ?? '')}" aria-label="Vida temporária"></div></div><div class="kv"><span>Dados de vida</span><b>${L}d${CLASSES[cl][0]}</b></div><div class="death"><small>Salvaguardas contra a morte</small><div><span>Sucessos ${fo()}${fo()}${fo()}</span><span>Falhas ${fo()}${fo()}${fo()}</span></div></div>`);
    case 'atq': {
      const r = wpn.map(w => `<tr><td>${armaIcone(w.n, '4.4mm')}${esc(w.n)}</td><td>${sg(w.at)}</td><td>${esc(w.dm)}</td></tr>`);
      if (S) r.push(`<tr><td>Ataque de magia</td><td>${sg(pb + M[S.a])}</td><td>CD ${8 + pb + M[S.a]}</td></tr>`);
      while (r.length < 6) r.push('<tr><td></td><td></td><td></td></tr>');
      return fbx('Ataques e conjuração', '<table><tr><th>Nome</th><th>Atq.</th><th>Dano / tipo</th></tr>' + r.slice(0, 8).join('') + '</table>');
    }
    case 'eqp': return fbx('Equipamento e moedas', '<div class="coin">' + ['pc', 'pp', 'po', 'pl'].map(m => `<div><small>${m.toUpperCase()}</small><input data-f="coin.${m}" value="${esc((c.coin || {})[m] ?? '')}"></div>`).join('') + `</div><textarea class="tx" data-f="eqt" aria-label="Equipamento">${esc(c.eqt ?? ((c.arm || '') + (c.esc ? (c.arm ? ', ' : '') + 'Escudo' : '')))}</textarea><small class="sub">Itens e tesouros</small><textarea class="tx" data-f="itens" aria-label="Itens e tesouros">${esc(c.itens || '')}</textarea>`, 'fill');
    case 'pers': return fbx('Personalidade', [['Traços', 'pers'], ['Ideais', 'ideal'], ['Vínculos', 'vinc'], ['Defeitos', 'defe']].map(([t, q]) => `<small class="sub">${t}</small>` + fpt(c.lore[q])).join(''));
    case 'trc': return fbx('Características e traços', fpt([(RACA_TR[c.raca] || []).concat(c.sr && SUB_TR[c.sr] || []).join(', '), BG_CAR[bg.n] ? 'Antecedente: ' + BG_CAR[bg.n] : '', fmTxt(cls(M, pb, L))].filter(Boolean).join('\n'), 20), 'fill');
    case 'idm': return fbx('Outras proficiências e idiomas', fpt(['Idiomas: ' + (bg.idi || '—'), 'Armaduras: ' + (pr.at || '—'), 'Armas: ' + (pr.wt || '—'), 'Ferramentas: ' + ([pr.ft, bg.fer].filter(x => x && x != 'nenhuma').join('; ') || '—')].join('\n'), 20), 'fill');
    case 'mag': return fbx('Magias (resumo)', (S ? `<div class="kv"><span>CD / Ataque de magia</span><b>${8 + pb + M[S.a]} / ${sg(pb + M[S.a])}</b></div>` : '') + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => { const l = ms.filter(s => s.nv == n).map(s => s.n); return l.length ? `<small class="sub">${n ? n + 'º nível' : 'Truques'}</small><div class="mg">${l.map(esc).join(', ')}</div>` : ''; }).join(''), 'fill');
  }
  return '';
}
// ▸ fmId(): o cabeçalho (emblema, nome, classe e nível, antecedente, jogador, raça, tendência).
function fmId(d) {
  return `<header class="id"><div class="nm">${emblema(c.classe, '13mm')}<div><small>Nome do personagem</small><span><b>${esc(c.nome || 'Sem nome')}</b></span></div></div>` + [['Classe e nível', esc(c.classe + (c.sub ? ' · ' + c.sub : '') + ' ' + d.L)], ['Antecedente', esc(c.ante || '')], ['Jogador', esc(c.jog || '')], ['Raça', esc(c.raca + (c.sr ? ' (' + c.sr + ')' : ''))], ['Tendência', esc(c.tend || '')], ['Experiência', '']].map(([k, v]) => `<div><small>${k}</small><span>${v}</span></div>`).join('') + '</header>';
}
// ▸ FM_LAY: a arrumação de cada modelo = [larguras das 3 colunas, atributos em faixa no topo?, peças de cada coluna]. "atr:v" = atributos em coluna, "atr:g" = em grade.
const FM_LAY = { a: ['46mm 1fr 1fr', 0, [['atr:v', 'sav', 'per', 'idm'], ['prof', 'cmb', 'pv', 'atq', 'eqp'], ['pers', 'trc']]], b: ['56mm 1fr 1fr', 1, [['prof', 'sav', 'per', 'idm'], ['cmb', 'pv', 'atq', 'eqp'], ['pers', 'trc']]], c: ['58mm 1fr 1fr', 0, [['atr:g', 'sav', 'per', 'idm'], ['cmb', 'pv', 'atq', 'pers', 'eqp'], ['trc', 'mag']]], d: ['1fr 1.2fr 1fr', 1, [['prof', 'sav', 'per', 'idm'], ['cmb', 'pv', 'atq', 'eqp'], ['pers', 'trc']]] };
// ▸ fmP1(): página 1 (a ficha). Monta o cabeçalho, a faixa de atributos (se o modelo tem) e as colunas.
function fmP1(t, d) {
  const [cols, faixa, L] = FM_LAY[t];
  return `<div class="pg t-${t}">${fmId(d)}${faixa ? fmC('atr', '', d) : ''}<div class="cols" style="grid-template-columns:${cols}">` + L.map(col => '<div class="col">' + col.map(x => { const [k, v] = x.split(':'); return fmC(k, v, d); }).join('') + '</div>').join('') + '</div></div>';
}
// ▸ fmP2(): página 2 (folha de magias): habilidade de conjuração, CD, ataque, e uma caixa por nível (truques e 1º a 9º) com os espaços e as magias escolhidas na aba Magias.
function fmP2(t, d) {
  const { S, pb, M } = d, ms = (c.mag || []).map(i => SP[i]), a = S ? M[S.a] : 0;
  const top = `<header class="id sp"><div class="nm">${emblema(c.classe, '13mm')}<div><small>Classe conjuradora</small><span><b>${S ? c.classe : 'Sem conjuração'}</b> · ${esc(c.nome || '')}</span></div></div>` + [['Habilidade de conjuração', S ? FM_ATR[S.a] : '—'], ['CD das magias', S ? 8 + pb + a : '—'], ['Bônus de ataque', S ? sg(pb + a) : '—']].map(([k, v]) => `<div><small>${k}</small><span>${v}</span></div>`).join('') + '</header>';
  const lv = n => {
    const nm = ms.filter(s => s.nv == n).map(s => s.n).sort((x, y) => x.localeCompare(y, 'pt')), sl = n && S && S.s[n - 1] ? S.s[n - 1] : 0, linhas = Math.max(n ? 6 : 5, nm.length);
    return `<section class="bx lv${nm.length > 8 ? ' dens' : ''}"><h4><b>${n}</b> ${n ? n + 'º nível' : 'Truques'}${n ? `<span class="sl">${Array(sl).fill(fo()).join('')}<em>${sl || '—'} espaços</em></span>` : ''}</h4>` + Array.from({ length: linhas }, (_, i) => `<div class="t">${nm[i] ? (n ? fo(1) : '') + esc(nm[i]) : ''}</div>`).join('') + '</section>';
  };
  return `<div class="pg t-${t}">${top}<div class="lvs">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(lv).join('')}${fbx('Anotações', fl(5), 'nt')}</div></div>`;
}
// ▸ fmRender(): desenha o modelo escolhido na aba Ficha ilustrada (chamada por fichaR quando c.modelo é A, B, C ou D).
function fmRender() {
  const t = c.modelo, d = fmDados(), p2 = d.S || (c.mag || []).length, pg = h => `<div class="fmw"><div class="fms">${h}</div></div>`;
  $('#f').innerHTML = `<div class="np">${fmSel()}<button class="b" onclick="print()">Imprimir ficha</button><span class="s"> ${d.S ? '' : 'Sem conjuração: a folha de magias só aparece se houver magias escolhidas. '}Vida atual, moedas, equipamento e itens podem ser editados aqui.</span></div><div class="fm">${pg(fmP1(t, d))}${p2 ? pg(fmP2(t, d)) : ''}</div>`;
  fmEscala();
}
// ▸ Trocar o modelo na lista: guarda a escolha no personagem e redesenha.
document.addEventListener('change', e => { if (e.target.id !== 'fmsel') return; c.modelo = e.target.value; salvaC(); fichaR(); });
