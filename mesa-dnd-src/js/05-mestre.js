// ===== MESTRE: monstros, mapas e itens mágicos =====
// ▸ COMO FUNCIONA
//   O monstro aberto no editor é o objeto "m". drawM() desenha o editor e calcM() recalcula o bloco de estatísticas. monCalc(x) faz as contas de qualquer monstro.
//   Os monstros guardados vão para o bestiário da campanha ativa (arquivo 05c). Aqui também ficam o mapa desenhado (quadriculado) e o sorteio de itens mágicos.
// --- Tabelas de ND (Guia do Mestre, p. 274) ---
// ▸ TABELAS DO GUIA DO MESTRE (Criando um Monstro, p. 274), uma posição para cada ND (0, 1/8, 1/4, 1/2, 1 ... 30):
//   TP = PV máximo, TD = dano por rodada máximo, TA = bônus de ataque, TC = CA, TB = bônus de proficiência.
//   Servem para o ND automático: compara os números do monstro com estas tabelas.
const TP=[6,35,49,70,85,100,115,130,145,160,175,190,205,220,235,250,265,280,295,310,325,340,355,400,445,490,535,580,625,670,715,760,805,850],TD=[1,3,5,8,14,20,26,32,38,44,50,56,62,68,74,80,86,92,98,104,110,116,122,140,158,176,194,212,230,248,266,284,302,320],TA=[3,3,3,3,3,3,4,5,6,6,6,7,7,7,8,8,8,8,8,9,10,10,10,10,11,11,11,12,12,12,13,13,13,14],TC=[13,13,13,13,13,13,13,14,15,15,15,16,16,17,17,17,18,18,18,18,19,19,19,19,19,19,19,19,19,19,19,19,19,19],TB=[2,2,2,2,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,6,6,6,6,7,7,7,7,8,8,8,8,9,9];
// ▸ Itens mágicos do Guia do Mestre (dados em 01-dados-livros.js).
const ITENS=DATA.it;
// ---------- Monstros ----------
// ▸ NÍVEIS DE DESAFIO: [ND, XP]. A posição na lista (0 a 33) é o "índice de ND" usado em todas as tabelas acima.
const NDS=[['0',10],['1/8',25],['1/4',50],['1/2',100],['1',200],['2',450],['3',700],['4',1100],['5',1800],['6',2300],['7',2900],['8',3900],['9',5000],['10',5900],['11',7200],['12',8400],['13',10000],['14',11500],['15',13000],['16',15000],['17',18000],['18',20000],['19',22000],['20',25000],['21',33000],['22',41000],['23',50000],['24',62000],['25',75000],['26',90000],['27',105000],['28',120000],['29',135000],['30',155000]];
// ▸ Tamanho → dado de vida do monstro (Miúdo d4, Pequeno d6, Médio d8, Grande d10, Enorme d12, Imenso d20).
const TAM={'Miúdo':4,Pequeno:6,'Médio':8,Grande:10,Enorme:12,Imenso:20};
// ▸ O MONSTRO ABERTO: começa como um saqueador goblin de exemplo, ou o que você estava editando.
let m=ld('dnd_m',{nome:'Saqueador goblin',tam:'Pequeno',tipo:'humanoide (goblinoide)',ca:13,dv:2,ab:[8,14,10,10,8,8],nd:'1/4',vel:'9 m',atr:1,atk:'Cimitarra',dado:'1d6',dt:'cortante',tr:'Fuga ágil. Como ação bônus, pode Desengajar ou Esconder-se.'});
// ▸ Bestiário = lista de monstros guardados da campanha ativa.
const bestiario=()=>CAMPA().bestiario; // bestiário da campanha ativa (ver 05c-mestre-campanha.js)
// ▸ Compatibilidade: monstros salvos em versões antigas ganham os campos novos (ataques por rodada, conjuração) e ND automático.
if(m.na===undefined)m.nd='auto';m.na=m.na||1;m.cl=m.cl||'Nenhuma';m.nc=m.nc||1;
// ▸ Desenha o editor de monstro (nome, tamanho, CA, dados de vida, atributos, ataque, conjuração) e a lista do bestiário.
function drawM(){
 $('#m').innerHTML=`${barCamp()}<div class="g">
 <label>Nome<input data-q="nome" value="${esc(m.nome)}"></label><label>Tamanho<select data-q="tam">${opt(TAM,m.tam)}</select></label>
 <label>Tipo<input data-q="tipo" value="${m.tipo}"></label><label>Classe de Armadura<input type="number" data-q="ca" value="${m.ca}"></label>
 <label>Dados de vida (quantidade)<input type="number" min="1" data-q="dv" value="${m.dv}"></label>
 <label>Nível de Desafio<select data-q="nd"><option value="auto"${m.nd=='auto'?' selected':''}>Automático (Guia do Mestre)</option>${NDS.map(x=>`<option${x[0]==m.nd?' selected':''}>${x[0]}</option>`).join('')}</select></label>
 <label>Deslocamento<input data-q="vel" value="${m.vel}"></label>
 <label>Atributo de ataque<select data-q="atr">${AB.map((a,i)=>`<option value="${i}"${i==m.atr?' selected':''}>${a}</option>`).join('')}</select></label>
 <label>Ataque<input data-q="atk" value="${m.atk}"></label><label>Dado de dano<input data-q="dado" value="${m.dado}"></label><label>Tipo de dano<input data-q="dt" value="${m.dt}"></label><label>Ataques por rodada<input type="number" min="1" data-q="na" value="${m.na}"></label><label>Conjuração<select data-q="cl">${opt(Object.assign({Nenhuma:1},CASTER),m.cl)}</select></label><label>Nível de conjurador<input type="number" min="1" max="20" data-q="nc" value="${m.nc}"></label></div>
 <div class="ab" style="margin-top:10px">${AB.map((a,i)=>`<div>${a}<input type="number" min="1" max="30" data-q="ab.${i}" value="${m.ab[i]}"></div>`).join('')}</div>
 <label style="margin-top:8px">Traços e ações especiais<textarea data-q="tr">${m.tr}</textarea></label>
 <div class="box stat" id="mo"></div><button class="b" id="msv">Guardar no bestiário</button><button class="b o" onclick="print()">Imprimir</button>
 <h2>Bestiário</h2><div id="bl" class="tl"></div>`;
 calcM();
}
// ▸ CONTAS DO MONSTRO: PV = dados × média do dado + CON; dano por rodada; bônus de ataque = proficiência + atributo.
//   Se o ND é "auto": ND defensivo (por PV e CA) e ND ofensivo (por dano e ataque) são comparados com as tabelas, e o ND final é a média dos dois.
//   O cálculo roda 3 vezes porque o bônus de proficiência depende do ND e o ND depende do bônus.
function monCalc(x){const M=x.ab.map(mod),d=TAM[x.tam]||8,na=x.na||1,hp=Math.max(1,Math.floor(x.dv*(d/2+.5)+x.dv*M[2])),dm=M[x.atr],g=/(\d+)d(\d+)/.exec(x.dado)||[0,1,6],dpr=Math.round(na*(g[1]*(+g[2]+1)/2+dm)),ix=(a,v)=>{const j=a.findIndex(q=>v<=q);return j<0?33:j},cp=v=>Math.max(0,Math.min(33,v));
 let i=Math.max(0,NDS.findIndex(q=>q[0]==x.nd)),pb=2,at=0,df=0,of=0;
 for(let n=0;n<3;n++){at=dm+pb;if(x.nd=='auto'){df=ix(TP,hp);df=cp(df+Math.trunc((x.ca-TC[df])/2));of=ix(TD,dpr);of=cp(of+Math.trunc((at-TA[of])/2));i=Math.round((df+of)/2)}pb=TB[i]}
 at=dm+pb;return{M,d,hp,dm,dpr,i,pb,at,df,of}}
// ▸ Atualiza o bloco de estatísticas na tela (CA, PV, atributos, ND, XP, ataque, conjuração) e a lista do bestiário.
function calcM(){
 const {M,d,hp,dm,dpr,i,pb,at,df,of}=monCalc(m);
 const info=` · dano por rodada ${dpr}`+(m.nd=='auto'?` (ND defensivo ${NDS[df][0]}, ofensivo ${NDS[of][0]})`:''),cj=CASTER[m.cl]?'<p><b><i>Conjuração.</i></b> '+conj(m.cl,m.nc,M[CASTER[m.cl].a],pb).join(' · ')+'</p>':'';
 $('#mo').innerHTML=`<h3>${m.nome}</h3><i>${m.tam} ${m.tipo}</i><hr><b>CA</b> ${m.ca} · <b>PV</b> ${hp} (${m.dv}d${d}${M[2]?sg(M[2]*m.dv):''}) · <b>Deslocamento</b> ${m.vel}<hr>
 <div class="ab">${AB.map((a,j)=>`<div>${a}<br>${m.ab[j]} (${sg(M[j])})</div>`).join('')}</div><hr>
 <b>Desafio</b> ${NDS[i][0]} (${NDS[i][1]} XP)${info} · <b>Bônus de proficiência</b> ${sg(pb)}<hr>${m.tr.replace(/\n/g,'<br>')}${cj}<p>${m.na>1?`<b><i>Multiataque.</i></b> ${m.na} ataques de ${m.atk}.<br>`:''}<b><i>${m.atk}.</i></b> Ataque corpo a corpo: ${sg(at)} para acertar. Acerto: ${m.dado}${dm?sg(dm):''} de dano ${m.dt}.</p>`;
 $('#bl').innerHTML=bestiario().length?bestiario().map((b,j)=>`<button data-l="${j}">${esc(b.nome)}</button><button data-x="${j}" title="Remover">✕</button>`).join(''):'<span class="s">Nenhum monstro guardado ainda.</span>';
 sv('dnd_m',m);
}
// ---------- Mapas ----------
// ▸ MAPA DESENHADO: grade de 24 × 16 quadrados de 28 px. TL = tipos de piso/parede com a cor de cada um.
const W=24,H=16,S=28,TL=[['Vazio','#0d0f12'],['Piso','#c9bfa8'],['Parede','#4a4f57'],['Porta','#8a5a2b'],['Água','#3b73a8'],['Árvore','#3f6b4f'],['Escada','#9aa0a8'],['Armadilha','#a83232']];
// ▸ A grade do mapa (matriz de números = tipo de cada quadrado) e a ferramenta escolhida.
let grid=ld('dnd_g',null)||Array.from({length:H},()=>Array(W).fill(0)),tool=1;
// ▸ Desenha o editor do mapa quadriculado: pintar arrastando, gerar masmorra aleatória, limpar.
function drawP(){
 $('#pd').innerHTML=`<div class="tl">${TL.map((t,i)=>`<button data-tl="${i}" class="${i==tool?'on':''}"><span style="display:inline-block;width:12px;height:12px;background:${t[1]};border:1px solid #888;margin-right:5px"></span>${t[0]}</button>`).join('')}</div>
 <canvas id="cv" width="${W*S}" height="${H*S}"></canvas>
 <button class="b" id="gen">Gerar masmorra</button><button class="b o" id="clr">Limpar mapa</button><button class="b o" onclick="print()">Imprimir</button>
 <p class="s">Toque ou arraste para pintar com a ferramenta escolhida. Cada quadrado vale 1,5 m (5 pés).</p>`;
 paint();
 const cv=$('#cv');let down=0;
 const put=e=>{const r=cv.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*W),y=Math.floor((e.clientY-r.top)/r.height*H);if(x>=0&&y>=0&&x<W&&y<H&&grid[y][x]!=tool){grid[y][x]=tool;paint()}};
 cv.onpointerdown=e=>{down=1;cv.setPointerCapture(e.pointerId);put(e)};cv.onpointermove=e=>down&&put(e);cv.onpointerup=()=>{down=0;sv('dnd_g',grid)};
 $('#clr').onclick=()=>{grid=Array.from({length:H},()=>Array(W).fill(0));sv('dnd_g',grid);paint()};
 $('#gen').onclick=()=>{gen();sv('dnd_g',grid);paint()};
}
// ▸ Redesenha a grade no canvas: cor de cada quadrado e o símbolo das portas, escadas e armadilhas.
function paint(){
 const x=$('#cv').getContext('2d');
 grid.forEach((r,j)=>r.forEach((t,i)=>{x.fillStyle=TL[t][1];x.fillRect(i*S,j*S,S,S);x.strokeStyle='rgba(0,0,0,.25)';x.strokeRect(i*S,j*S,S,S);
  if(t>=3){x.fillStyle='rgba(255,255,255,.85)';x.font='bold 15px serif';x.textAlign='center';x.fillText(['','','','▯','≈','♣','≡','✕'][t],i*S+S/2,j*S+S/2+5)}}));
}
// ▸ GERADOR DE MASMORRA: sorteia salas sem sobrepor, liga uma à outra com corredores em L, cerca de paredes e põe escada e armadilha.
function gen(){
 const g=Array.from({length:H},()=>Array(W).fill(0)),rs=[],R=n=>Math.floor(Math.random()*n);
 for(let n=0;n<40&&rs.length<7;n++){const w=3+R(5),h=3+R(4),x=1+R(W-w-2),y=1+R(H-h-2);
  if(rs.every(r=>x>r.x+r.w+1||x+w+1<r.x||y>r.y+r.h+1||y+h+1<r.y))rs.push({x,y,w,h})}
 rs.forEach(r=>{for(let j=r.y;j<r.y+r.h;j++)for(let i=r.x;i<r.x+r.w;i++)g[j][i]=1});
 rs.forEach((r,k)=>{if(!k)return;const a=rs[k-1];let x=a.x+(a.w>>1),y=a.y+(a.h>>1);const X=r.x+(r.w>>1),Y=r.y+(r.h>>1);
  while(x!=X){if(!g[y][x])g[y][x]=1;x+=x<X?1:-1}while(y!=Y){if(!g[y][x])g[y][x]=1;y+=y<Y?1:-1}});
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(!g[j][i]&&[-1,0,1].some(a=>[-1,0,1].some(b=>g[j+a]&&g[j+a][i+b]==1)))g[j][i]=2;
 if(rs.length>1){const f=rs[rs.length-1];g[f.y][f.x]=6;const t=rs[0];g[t.y+t.h-1][t.x+t.w-1]=7}
 grid=g;
}
// ▸ ABA ITENS MÁGICOS: busca por nome, raridade e tipo, e sorteio de um item entre os filtrados.
// ---------- Itens mágicos (Mestre) ----------
// ▸ Devolve os itens que passam nos filtros atuais.
function itF(){const q=norm($('#iq').value),r=$('#ir').value,t=$('#it').value;return ITENS.filter(x=>(!q||norm(x.n).includes(q))&&(!r||x.r==r)&&(!t||x.ty.split(' (')[0]==t))}
// ▸ Desenha um item (nome, tipo, raridade, sintonização, página do Guia do Mestre).
function irow(x){return `<div class="box"><b>${x.n}</b> · ${x.ty}, ${x.r}${x.si?' · requer sintonização':''} · GM p. ${x.p}</div>`}
// ▸ Desenha os filtros da aba de itens.
function drawI(){
 $('#i').innerHTML=`<div class="g"><label>Buscar<input id="iq"></label><label>Raridade<select id="ir"><option value="">Todas</option>${['comum','incomum','raro','muito raro','lendário','artefato'].map(x=>`<option>${x}</option>`).join('')}</select></label><label>Tipo<select id="it"><option value="">Todos</option>${[...new Set(ITENS.map(x=>x.ty.split(' (')[0]))].map(x=>`<option>${x}</option>`).join('')}</select></label></div><button class="b" id="isort">Sortear um item dos filtros</button><div id="iz"></div><div id="il"></div>`;listI()}
// ▸ Mostra até 50 itens.
function listI(){const f=itF();$('#il').innerHTML=`<p class="s">${f.length} item(ns) do Guia do Mestre${f.length>50?' (mostrando 50)':''}</p>`+f.slice(0,50).map(irow).join('')}
// ▸ EVENTOS do monstro, mapa desenhado e itens (mesma ideia do Jogador: um ouvinte só, que lê data-* do botão).
// --- Eventos do Mestre ---
document.addEventListener('input',e=>{const t=e.target;
 if(t.dataset.q){setP(m,t.dataset.q,t.type=='number'?+t.value:t.type=='checkbox'?t.checked:t.value);if(t.dataset.q=='atr')m.atr=+t.value;calcM()}
 if(/^i[a-z]$/.test(t.id||''))listI()});
document.addEventListener('click',e=>{const t=e.target.closest('[data-tl],[data-l],[data-x],#msv,#isort');if(!t)return;
 if(t.dataset.tl!==undefined){tool=+t.dataset.tl;drawP()}
 else if(t.dataset.l!==undefined){m=JSON.parse(JSON.stringify(bestiario()[+t.dataset.l]));drawM()}
 else if(t.dataset.x!==undefined){bestiario().splice(+t.dataset.x,1);campSv();calcM()}
 else if(t.id=='msv'){bestiario().push(JSON.parse(JSON.stringify(m)));campSv();calcM()}
 else if(t.id=='isort'){const f=itF();$('#iz').innerHTML=f.length?'<b>Sorteado:</b>'+irow(f[Math.floor(Math.random()*f.length)]):'<p class="s">Nenhum item nesses filtros.</p>'}});
