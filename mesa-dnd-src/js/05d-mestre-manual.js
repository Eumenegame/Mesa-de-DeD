// ===== MESTRE: catálogo do Manual dos Monstros (dados em 01b-dados-monstros.js) =====
// ▸ COMO FUNCIONA
//   MM é a lista de 428 monstros do Manual dos Monstros (arquivo 01b). Cada um tem os números de combate; o texto das características fica no livro (campo p = página).
//   Daqui o Mestre filtra, lê o cartão, guarda o monstro no bestiário da campanha ou abre no editor.
// ▸ MM = dados dos monstros. ndI(nd) = posição do ND na lista NDS (para ordenar e filtrar por ND).
const MM=MMDATA,ndI=n=>NDS.findIndex(q=>q[0]==n);
// ▸ Tipos e tamanhos disponíveis para os filtros.
const MMTIPOS=[...new Set(MM.map(x=>(x.t||'').split(' (')[0]))].filter(Boolean).sort((a,b)=>a.localeCompare(b,'pt')),MMZ=['Miúdo','Pequeno','Médio','Grande','Enorme','Imenso'];
// ▸ Aplica os filtros (nome, ND de/até, tipo, tamanho) e ordena por ND e nome.
function mmF(){const q=norm($('#xq').value),a=+$('#xa').value,b=+$('#xb').value,t=$('#xt').value,z=$('#xz').value;
 return MM.map((x,i)=>[x,i]).filter(([x])=>(!q||norm(x.n).includes(q))&&ndI(x.nd)>=a&&ndI(x.nd)<=b&&(!t||(x.t||'').split(' (')[0]==t)&&(!z||x.z==z)).sort((p,r)=>ndI(p[0].nd)-ndI(r[0].nd)||p[0].n.localeCompare(r[0].n,'pt'))}
// ▸ Cartão do monstro: CA, PV, deslocamento, atributos, resistências, sentidos, ND/XP, traços, ações, reações e ações lendárias.
//   O texto completo de cada habilidade não está aqui; o cartão indica a página do livro.
function mmCard(x,i){const pb=TB[ndI(x.nd)],M=x.ab.map(mod),lst=a=>a.map(t=>esc(t.n)).join(', ');
 const at=a=>a.b!=null?`<br>• <b>${esc(a.n)}</b>: ${sg(a.b)} para acertar, ${esc(a.al||'')}${a.d?'; dano '+a.d.map(esc).join(' + '):''}`:`<br>• <b>${esc(a.n)}</b>${a.cd?` (CD ${a.cd})`:''}${a.d?': dano '+a.d.map(esc).join(' + '):''}`;
 return `<div class="box stat"><i>${esc(x.z||'')} ${esc(x.t||'')}${x.al?', '+esc(x.al):''}</i><br><b>CA</b> ${x.ca}${x.cat?' ('+esc(x.cat)+')':''} · <b>PV</b> ${x.pv}${x.dv?' ('+esc(x.dv)+')':''} · <b>Deslocamento</b> ${esc(x.vd||'-')}
 <div class="ab">${AB.map((a,j)=>`<div>${a}<br>${x.ab[j]} (${sg(M[j])})</div>`).join('')}</div>
 ${[['ts','Testes de resistência'],['pe','Perícias'],['vu','Vulnerabilidades'],['re','Resistências'],['im','Imunidades a dano'],['ic','Imunidades a condição'],['se','Sentidos'],['id','Idiomas']].filter(([k])=>x[k]).map(([k,t])=>`<b>${t}</b> ${esc(x[k])}`).join('<br>')}<br><b>Desafio</b> ${x.nd} (${x.xp.toLocaleString('pt-BR')} XP) · <b>Proficiência</b> ${sg(pb)}
 ${x.tr.length?`<br><b>Traços:</b> ${lst(x.tr)}`:''}${x.ac.length?`<br><b>Ações:</b>${x.ac.map(at).join('')}`:''}${x.rc.length?`<br><b>Reações:</b> ${lst(x.rc)}`:''}${x.lg.length?`<br><b>Ações lendárias:</b> ${lst(x.lg)}`:''}
 <br><span class="s">Texto completo das características e ações: Manual dos Monstros, p. ${x.p}</span><br><button class="b" data-mmg="${i}">Guardar na campanha</button><button class="b o" data-mme="${i}">Abrir no editor</button></div>`}
// ▸ Converte um monstro do Manual para o formato do editor (objeto "m"): descobre o atributo e o dado do ataque principal e resume traços e ações no campo de texto.
function monFromMM(x){const pb=TB[ndI(x.nd)],M=x.ab.map(mod),a0=x.ac.find(a=>a.b!=null)||{},atr=[0,1,2,3,4,5].find(j=>M[j]+pb==a0.b),d0=(a0.d&&a0.d[0])||'1d6 cortante',dm=/^(\d+d\d+)/.exec(d0),
 dd={Miúdo:4,Pequeno:6,Médio:8,Grande:10,Enorme:12,Imenso:20}[x.z]||8,dvn=parseInt(x.dv)||Math.max(1,Math.round(x.pv/(dd/2+.5+M[2])));
 return{nome:x.n,tam:x.z||'Médio',tipo:(x.t||'')+(x.al?', '+x.al:''),ca:x.ca,dv:dvn,ab:[...x.ab],nd:x.nd,vel:x.vd||'9 m',atr:atr??0,atk:a0.n||'Ataque',dado:dm?dm[1]:'1d6',dt:d0.replace(/^[\dd+\-]+\s*/,'').trim()||'cortante',na:1,cl:'Nenhuma',nc:1,
  tr:`Traços: ${x.tr.map(t=>t.n).join(', ')||'—'}. Ações: ${x.ac.map(a=>a.n).join(', ')||'—'}. Veja o Manual dos Monstros, p. ${x.p}.`}}
// ▸ Desenha a aba Manual dos Monstros: filtros e o botão de sortear.
function drawMM(){$('#mm').innerHTML=`${barCamp()}<p class="s">${MM.length} monstros do Manual dos Monstros, com números de combate extraídos do livro. Para o texto completo das características e ações, veja a página indicada (MM p.).</p>
 <div class="g"><label>Buscar<input id="xq"></label><label>ND de<select id="xa">${NDS.map((n,i)=>`<option value="${i}">${n[0]}</option>`).join('')}</select></label><label>ND até<select id="xb">${NDS.map((n,i)=>`<option value="${i}"${i==33?' selected':''}>${n[0]}</option>`).join('')}</select></label><label>Tipo<select id="xt"><option value="">Todos</option>${MMTIPOS.map(t=>`<option>${esc(t)}</option>`).join('')}</select></label><label>Tamanho<select id="xz"><option value="">Todos</option>${MMZ.map(t=>`<option>${t}</option>`).join('')}</select></label></div>
 <button class="b" data-mmr="1">Sortear um monstro dos filtros</button><div id="xr"></div><div id="xl"></div>`;listMM()}
// ▸ Mostra até 40 monstros por vez, cada um expansível.
function listMM(){const f=mmF();$('#xl').innerHTML=`<p class="s">${f.length} monstro(s)${f.length>40?' (mostrando 40; refine os filtros)':''}</p>`+f.slice(0,40).map(([x,i])=>`<details class="box"><summary><b>${esc(x.n)}</b> · ${esc(x.z||'')} ${esc((x.t||'').split(' (')[0])} · ND ${x.nd} · CA ${x.ca} · PV ${x.pv}</summary>${mmCard(x,i)}</details>`).join('')}
// ▸ Qualquer mudança nos filtros (ids xq, xa, xb, xt, xz) refaz a lista.
document.addEventListener('input',e=>{if(/^x[a-z]$/.test(e.target.id||''))listMM()});
// ▸ Botões: guardar na campanha, abrir no editor e sortear um monstro dos filtros.
document.addEventListener('click',e=>{const t=e.target.closest('[data-mmg],[data-mme],[data-mmr]');if(!t)return;
 if(t.dataset.mmg!==undefined){bestiario().push(monFromMM(MM[+t.dataset.mmg]));campSv();calcM();t.textContent='Guardado em “'+CAMPA().nome+'”'}
 else if(t.dataset.mme!==undefined){m=monFromMM(MM[+t.dataset.mme]);drawM();document.querySelector('nav [data-t="m"]').click()}
 else{const f=mmF();$('#xr').innerHTML=f.length?'<b>Sorteado:</b>'+(([x,i])=>mmCard(x,i))(f[Math.floor(Math.random()*f.length)]):'<p class="s">Nenhum monstro nesses filtros.</p>'}});
