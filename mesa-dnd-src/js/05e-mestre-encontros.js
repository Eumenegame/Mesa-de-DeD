// ===== MESTRE: sorteador de encontros (regras do Guia do Mestre, cap. 3: limites de XP e multiplicadores) =====
// ▸ COMO FUNCIONA
//   O Mestre diz quantos personagens, o nível, a dificuldade (Fácil a Mortal), o ambiente e o estilo. O programa sorteia monstros do Manual
//   até o XP ajustado cair na faixa pedida. Passos do método do livro: 1) limite de XP do grupo; 2) XP dos monstros; 3) multiplicador pela quantidade; 4) comparar.
// Limites de XP por nível de personagem: [Fácil, Média, Difícil, Mortal] (tabela do livro, níveis 1 a 20)
// ▸ Limites de XP por personagem em cada nível: [Fácil, Média, Difícil, Mortal]. O limite do grupo é este valor × número de personagens.
const LIM=[[25,50,75,100],[50,100,150,200],[75,150,225,400],[125,250,375,500],[250,500,750,1100],[300,600,900,1400],[350,750,1100,1700],[450,900,1400,2100],[550,1100,1600,2400],[600,1200,1900,2800],[800,1500,2400,3600],[1000,2000,3000,4500],[1100,2200,3400,5100],[1250,2500,3800,5700],[1400,2800,4300,6500],[1600,3200,4800,7200],[2000,3900,5900,8800],[2100,4200,6300,9500],[2400,4900,7300,10900],[2800,5700,8500,12700]];
// ▸ Nomes das dificuldades e a lista de multiplicadores possíveis (×0,5 a ×5).
const DIFS=['Fácil','Média','Difícil','Mortal'],MULT=[.5,1,1.5,2,2.5,3,4,5];
// ▸ MULTIPLICADOR DE ENCONTRO: 1 monstro ×1; 2 ×1,5; 3 a 6 ×2; 7 a 10 ×2,5; 11 a 14 ×3; 15+ ×4.
//   Grupo com menos de 3 personagens sobe um degrau; com mais de 5 desce um.
const multEnc=(q,n)=>{let i=q<2?1:q==2?2:q<7?3:q<11?4:q<15?5:6;if(n<3)i++;else if(n>5)i--;return MULT[Math.max(0,Math.min(7,i))]};
// ▸ Acha um monstro do Manual pelo nome.
const mmByName=n=>MM.find(x=>x.n==n);
// ▸ Guarda o último encontro sorteado (para guardar os monstros ou sortear de novo).
let ENC=null;
// ▸ Lista de monstros candidatos: os do ambiente escolhido (arquivo 01c) ou todos, só os que valem XP.
function encPool(amb){const base=amb?AMB[amb].map(mmByName).filter(Boolean):MM;return base.filter(x=>x.xp>0)}
// ▸ SORTEIA. Tenta até 900 combinações no estilo pedido (um só, grupo, chefe com lacaios ou misto) e fica com a primeira dentro da faixa de XP.
//   Se não achar, tenta outros estilos e avisa; se ainda assim não der, devolve a combinação mais próxima, com uma nota.
function encGera(n,nv,dif,amb,estilo){
 const lim=LIM[nv-1],lo=lim[dif]*n,hi=dif<3?lim[dif+1]*n:lim[3]*n*1.35,P=encPool(amb);if(!P.length)return null;
 const R=a=>a[Math.floor(Math.random()*a.length)],adj=l=>{const q=l.reduce((s,e)=>s+e.c,0);return l.reduce((s,e)=>s+e.m.xp*e.c,0)*multEnc(q,n)};
 const tenta=est=>{let best=null,bd=1e9,ok=false;
  for(let t=0;t<900;t++){let l=[];const A=R(P);
   if(est=='unico')l=[{m:A,c:1}];
   else if(est=='grupo')l=[{m:A,c:1+Math.floor(Math.random()*12)}];
   else if(est=='chefe'){const B=R(P),C=R(P);if(C.xp>=B.xp)continue;l=[{m:B,c:1},{m:C,c:2+Math.floor(Math.random()*8)}]}
   else{const B=R(P);l=[{m:A,c:1+Math.floor(Math.random()*4)},{m:B,c:1+Math.floor(Math.random()*5)}];if(A===B)l=[{m:A,c:l[0].c+l[1].c}]}
   const v=adj(l),d=Math.abs(v-(lo+hi)/2);if(v>=lo&&v<hi){best=l;ok=true;break}if(d<bd){bd=d;best=l}}
  return{best,ok}};
 let r=tenta(estilo),nota='';
 if(!r.ok)for(const e2 of['misto','grupo','unico','chefe']){if(e2==estilo)continue;const r2=tenta(e2);if(r2.ok){r=r2;nota='Não achei esse estilo de encontro com a dificuldade pedida; este é de outro estilo.';break}}
 if(!r.ok)nota='Com esse nível e esses monstros não dá para cravar a dificuldade pedida; este é o mais próximo.';
 const best=r.best,tot=best.reduce((s,e)=>s+e.m.xp*e.c,0),q=best.reduce((s,e)=>s+e.c,0),aj=tot*multEnc(q,n);
 let rate=-1;lim.forEach((x,i)=>{if(aj>=x*n)rate=i});
 return{lista:best,tot,aj,q,rate:rate<0?'abaixo de Fácil':DIFS[rate],xpPj:Math.round(tot/n),n,nv,dif:DIFS[dif],amb,nota}}
// ▸ Mostra o encontro: criaturas, XP dos monstros, XP ajustado, dificuldade real e XP por personagem, com os cartões dos monstros.
function encHtml(e){
 return `<div class="box"><b>${e.q} criatura(s)</b> · ambiente: ${esc(e.amb||'qualquer')} · grupo: ${e.n} personagem(ns) de nível ${e.nv}
 ${e.lista.map(x=>`<details class="box"><summary><b>${x.c}× ${esc(x.m.n)}</b> · ND ${x.m.nd} · CA ${x.m.ca} · PV ${x.m.pv} · ${x.m.xp.toLocaleString('pt-BR')} XP cada</summary>${mmCard(x.m,MM.indexOf(x.m))}</details>`).join('')}
 <p><b>XP dos monstros:</b> ${e.tot.toLocaleString('pt-BR')} · <b>XP ajustado</b> (multiplicador de encontro): ${Math.round(e.aj).toLocaleString('pt-BR')} · <b>XP por personagem:</b> ${e.xpPj.toLocaleString('pt-BR')}<br><b>Dificuldade pedida:</b> ${e.dif} · <b>resultado pela tabela do livro:</b> ${e.rate}</p>
 ${e.nota?`<p class="s">${e.nota}</p>`:''}<button class="b" data-enr="1">Sortear de novo</button><button class="b o" data-eng="1">Guardar os monstros na campanha</button></div>`}
// ▸ Desenha a aba Encontros com os campos do sorteio.
function drawEn(){$('#en').innerHTML=`${barCamp()}<p class="s">Monta um encontro pelas regras do Guia do Mestre: limite de XP do grupo, multiplicador por número de monstros e ajuste para grupos pequenos ou grandes. Os monstros vêm das listas por ambiente do Guia do Mestre, com as fichas do Manual dos Monstros.</p>
 <div class="g"><label>Personagens<input type="number" id="en1" min="1" max="10" value="4"></label><label>Nível do grupo<input type="number" id="en2" min="1" max="20" value="3"></label><label>Dificuldade<select id="en3">${DIFS.map((d,i)=>`<option value="${i}"${i==2?' selected':''}>${d}</option>`).join('')}</select></label><label>Ambiente<select id="en4"><option value="">Qualquer</option>${Object.keys(AMB).map(a=>`<option>${esc(a)}</option>`).join('')}</select></label><label>Estilo<select id="en5"><option value="misto">Misto</option><option value="unico">Um monstro forte</option><option value="grupo">Grupo do mesmo tipo</option><option value="chefe">Chefe com lacaios</option></select></label></div>
 <button class="b" data-enr="1">Sortear encontro</button><p id="enm" class="s"></p><div id="enr"></div>`}
// ▸ Lê os campos, sorteia e mostra o resultado.
function enSorteia(){const n=Math.max(1,+$('#en1').value||4),nv=Math.max(1,Math.min(20,+$('#en2').value||1)),dif=+$('#en3').value,amb=$('#en4').value,est=$('#en5').value;
 ENC=encGera(n,nv,dif,amb,est);$('#enr').innerHTML=ENC?encHtml(ENC):'<p class="s">Nenhum monstro nesse ambiente.</p>'}
// ▸ Sortear de novo e guardar os monstros do encontro no bestiário da campanha.
document.addEventListener('click',e=>{const t=e.target.closest('[data-enr],[data-eng]');if(!t)return;
 if(t.dataset.enr)enSorteia();
 else if(ENC){ENC.lista.forEach(x=>bestiario().push(monFromMM(x.m)));campSv();calcM();t.textContent='Guardados em “'+CAMPA().nome+'”'}});
