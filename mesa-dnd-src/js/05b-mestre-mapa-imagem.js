// ===== MESTRE: mapa a partir de imagem enviada (grade, medição em metros e fichas) =====
// ▸ COMO FUNCIONA
//   Você envia uma imagem de mapa; o programa a guarda no aparelho (IndexedDB, porque é grande demais para o localStorage).
//   Em cima da imagem ele desenha: a grade (calibrável), as fichas (peões), a medição em metros e a névoa de guerra.
//   Cada mapa tem andares. MI é o andar aberto (grade, escala, fichas, névoa) e MIimg é a imagem carregada dele.
//   Os mapas ficam dentro da campanha ativa (arquivo 05c); por isso salvar sempre passa por miSv() → campSv().
// ▸ Estado da tela: mapaModo (d = desenhar, i = imagem), LIB (mapas da campanha), MI (andar aberto), MIimg (imagem carregada),
//   miTool (ferramenta: medir, calibrar, ficha, remover, revelar, esconder), miA/miB (pontos da medição), miDrag (ficha sendo arrastada), miJog (modo "visão dos jogadores").
let mapaModo=ld('dnd_mm','d'),LIB=null,MI=null,MIimg=null,miTool='medir',miA=null,miB=null,miDrag=null,miPend='',miJog=false,miFg=false;
// ▸ Cores das fichas (peões), usadas em rodízio.
const PAL=['#c0392b','#2980b9','#27ae60','#8e44ad','#d68910','#16a085'];
// ▸ BANCO DE IMAGENS: idb("readwrite", chave, arquivo) guarda e idb("readonly", chave) lê um arquivo no IndexedDB do navegador.
//   Guardar com valor null apaga a imagem.
const idb=(m,k,v)=>new Promise((ok,no)=>{try{const r=indexedDB.open('dndmesa',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onerror=()=>no(r.error);r.onsuccess=()=>{const t=r.result.transaction('f',m),s=t.objectStore('f'),q=m=='readwrite'?s.put(v,k):s.get(k);t.oncomplete=()=>ok(q.result);t.onerror=()=>no(t.error)}}catch(e){no(e)}});
// ▸ Transforma o arquivo de imagem em um objeto Image pronto para desenhar no canvas.
const miImg=b=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=URL.createObjectURL(b)});
// ▸ Formata números no padrão brasileiro (vírgula decimal) para mostrar distâncias.
const fmt=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:1});
// ▸ Desenha a aba Mapas: botões para alternar entre desenhar mapa (05-mestre) e usar imagem.
function drawMapas(){
 $('#p').innerHTML=`${barCamp()}<div class="np"><button class="b" data-mm="d">Desenhar mapa</button><button class="b" data-mm="i">Usar imagem</button></div><div id="pd"></div><div id="pi"></div>`;
 drawP();drawMI();mmShow()}
// ▸ Mostra só a parte do modo escolhido.
function mmShow(){document.querySelectorAll('[data-mm]').forEach(b=>b.classList.toggle('o',b.dataset.mm!=mapaModo));$('#pd').hidden=mapaModo!='d';$('#pi').hidden=mapaModo!='i'}
// ▸ Desenha o painel do mapa por imagem: escolha do arquivo, ferramentas, tamanho do quadrado, metros por quadrado, zoom, névoa e tela dos jogadores.
//   Também liga os eventos do canvas: clicar e arrastar conforme a ferramenta (medir, calibrar a grade com dois cliques, mover fichas, pintar névoa).
function drawMI(){
 $('#pi').innerHTML=`${miBar()}<p class="s">Envie o mapa como imagem (PNG ou JPG); ele fica salvo neste aparelho. Se o mapa estiver em PDF, exporte a página como imagem.</p>
 <input type="file" id="mif" accept="image/*"> <button class="b o np" id="mir0">Remover imagem</button>
 <div class="tl">${[['medir','Medir'],['calibrar','Calibrar grade'],['ficha','Ficha (arrastar)'],['remover','Remover ficha'],['revelar','Revelar névoa'],['esconder','Esconder (névoa)']].map(([k,t])=>`<button data-mt="${k}" class="${k==miTool?'on':''}">${t}</button>`).join('')}</div>
 <div class="g"><label>Quadrado da grade (px)<input type="number" id="mq" min="8" value="${MI.cell}"></label><label>Metros por quadrado<input type="number" step="0.5" id="mw" value="${MI.mpq}"></label><label>Quadrados entre os 2 cliques (calibrar)<input type="number" id="mk" min="1" value="1"></label><label>Nome da ficha<input id="mt" placeholder="1, 2, Goblin…"></label><label>Deslocar grade na horizontal<input type="range" id="mx" min="0" max="${Math.round(MI.cell)}" value="${MI.ox}"></label><label>Deslocar grade na vertical<input type="range" id="my" min="0" max="${Math.round(MI.cell)}" value="${MI.oy}"></label></div>
 <button class="b o np" id="mtj">Abrir tela dos jogadores</button><span id="mtm" class="s"></span> <button class="b o np" id="mzm">Zoom −</button><button class="b o np" id="mzp">Zoom +</button> <label style="display:inline"><input type="checkbox" id="mg" ${MI.grid?'checked':''} style="width:auto"> Mostrar grade</label> <label style="display:inline"><input type="checkbox" id="mfo" ${MI.fog.on?'checked':''} style="width:auto"> Névoa de guerra</label> <label style="display:inline"><input type="checkbox" id="mfj" ${miJog?'checked':''} style="width:auto"> Visão dos jogadores</label> <label style="display:inline">Pincel <select id="mfp" style="width:auto"><option value="1">1×1</option><option value="3">3×3</option><option value="5">5×5</option></select></label> <button class="b o np" data-mf="cobrir">Cobrir tudo</button><button class="b o np" data-mf="revelar">Revelar tudo</button>
 <p id="mr" class="s">Medir: clique no ponto de partida e depois no de chegada.</p>
 <div style="overflow:auto;max-height:70vh;border:1px solid var(--line)"><canvas id="mc" width="800" height="300" style="touch-action:none"></canvas></div>`;
 const cv=$('#mc'),pt=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*cv.width/r.width,y:(e.clientY-r.top)*cv.height/r.height}},hit=p=>MI.toks.find(t=>Math.hypot(t.x-p.x,t.y-p.y)<=MI.cell*.42);
 cv.onpointerdown=e=>{if(!MIimg)return;const p=pt(e);
  if(miTool=='medir'||miTool=='calibrar'){if(!miA||miB){miA=p;miB=null}else{miB=p;if(miTool=='calibrar'){const d=Math.hypot(p.x-miA.x,p.y-miA.y),k=Math.max(1,+$('#mk').value||1);MI.cell=Math.max(8,d/k);$('#mq').value=MI.cell.toFixed(1);$('#mx').max=$('#my').max=Math.round(MI.cell);miSv();$('#mr').textContent=`Grade calibrada: quadrado de ${fmt(MI.cell)} px.`;miA=miB=null}}}
  else if(miTool=='ficha'){const h=hit(p);if(h){miDrag=h;cv.setPointerCapture(e.pointerId)}else{MI.toks.push({x:p.x,y:p.y,n:$('#mt').value||String(MI.toks.length+1),c:PAL[MI.toks.length%PAL.length]});miSv()}}
  else if(miTool=='revelar'||miTool=='esconder'){MI.fog.on=true;const k=$('#mfo');if(k)k.checked=true;miFg=true;cv.setPointerCapture(e.pointerId);miFogPaint(p,miTool=='revelar')}
  else if(miTool=='remover'){const h=hit(p);if(h){MI.toks.splice(MI.toks.indexOf(h),1);miSv()}}
  miDraw()};
 cv.onpointermove=e=>{if(miFg){miFogPaint(pt(e),miTool=='revelar');miDraw();miLive();return}if(miDrag){const p=pt(e);miDrag.x=p.x;miDrag.y=p.y;miDraw();miLive()}};
 cv.onpointerup=()=>{if(miFg){miFg=false;miSv()}if(miDrag){miDrag=null;miSv()}};
 miLoad()}
// ▸ Recebe a imagem escolhida, ajusta o zoom para caber e guarda o arquivo no IndexedDB.
async function miSet(f){MIimg=await miImg(f);MI.zoom=Math.min(1,880/MIimg.naturalWidth);miSv();MI.k=MI.k||'img:'+MI.id;miSv();try{await idb('readwrite',MI.k,f)}catch(e){}miDraw()}
// ▸ Carrega a imagem guardada do andar aberto.
async function miLoad(){MIimg=null;const k=MI.k;miDraw();if(k)try{const b=await idb('readonly',k);if(b&&MI.k==k)MIimg=await miImg(b)}catch(e){}miDraw()}
// ▸ DESENHA TUDO no canvas, nesta ordem: imagem, grade, fichas, névoa, e por fim a linha de medição com o resultado em metros (em linha reta e contando a diagonal como 1 quadrado).
function miDraw(){const cv=$('#mc');if(!cv)return;const x=cv.getContext('2d');
 if(!MIimg){cv.width=800;cv.height=300;cv.style.width='';x.fillStyle='#223';x.fillRect(0,0,800,300);x.fillStyle='#ccd';x.font='22px serif';x.textAlign='left';x.fillText('Envie uma imagem de mapa acima.',30,150);return}
 const W=MIimg.naturalWidth,H=MIimg.naturalHeight;if(cv.width!=W)cv.width=W;if(cv.height!=H)cv.height=H;cv.style.width=W*MI.zoom+'px';
 x.drawImage(MIimg,0,0);
 if(MI.grid){x.beginPath();for(let g=MI.ox%MI.cell;g<=W;g+=MI.cell){x.moveTo(g,0);x.lineTo(g,H)}for(let g=MI.oy%MI.cell;g<=H;g+=MI.cell){x.moveTo(0,g);x.lineTo(W,g)}x.strokeStyle='rgba(0,0,0,.4)';x.lineWidth=Math.max(2,W/1100);x.stroke();x.strokeStyle='rgba(255,255,255,.65)';x.lineWidth=Math.max(1,W/2200);x.stroke()}
 MI.toks.forEach(t=>{x.beginPath();x.arc(t.x,t.y,MI.cell*.42,0,7);x.fillStyle=t.c;x.fill();x.lineWidth=Math.max(2,MI.cell/16);x.strokeStyle='#fff';x.stroke();x.fillStyle='#fff';x.font=`bold ${Math.min(MI.cell*.36,MI.cell*.84/(Math.max(1,t.n.length)*.6))}px sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(t.n,t.x,t.y)});
 miFogDraw(x,W,H);
 if(miA){x.fillStyle='#e74c3c';x.beginPath();x.arc(miA.x,miA.y,MI.cell*.12,0,7);x.fill();
  if(miB){x.strokeStyle='#e74c3c';x.lineWidth=Math.max(3,MI.cell/12);x.beginPath();x.moveTo(miA.x,miA.y);x.lineTo(miB.x,miB.y);x.stroke();x.beginPath();x.arc(miB.x,miB.y,MI.cell*.12,0,7);x.fill();
   if(miTool=='medir'){const dx=Math.abs(miB.x-miA.x)/MI.cell,dy=Math.abs(miB.y-miA.y)/MI.cell,sq=Math.hypot(dx,dy),ch=Math.round(Math.max(dx,dy));$('#mr').textContent=`Em linha reta: ${fmt(sq*MI.mpq)} m (${fmt(sq)} quadrados). Contando a diagonal como 1 quadrado: ${ch} quadrados (${fmt(ch*MI.mpq)} m).`}}}}
// ▸ Campos do painel (tamanho do quadrado, metros, deslocamento da grade, mostrar grade, névoa): alteram o andar e redesenham.
document.addEventListener('input',e=>{const t=e.target;if(!t.closest||!t.closest('#pi'))return;
 if(t.id=='mq'){MI.cell=Math.max(8,+t.value||50);$('#mx').max=$('#my').max=Math.round(MI.cell)}
 else if(t.id=='mw')MI.mpq=+t.value||1.5;else if(t.id=='mx')MI.ox=+t.value;else if(t.id=='my')MI.oy=+t.value;else if(t.id=='mg')MI.grid=t.checked;else if(t.id=='mfo')MI.fog.on=t.checked;else if(t.id=='mfj'){miJog=t.checked;miDraw();return}else return;
 miSv();miDraw()});
// ▸ Escolha do arquivo de imagem do mapa.
document.addEventListener('change',e=>{if(e.target.id=='mif'&&e.target.files[0])miSet(e.target.files[0])});
// ▸ Botões: modo do mapa, ferramenta, revelar/esconder tudo, remover imagem e zoom.
document.addEventListener('click',e=>{const t=e.target.closest('[data-mm],[data-mt],[data-mf],#mir0,#mzm,#mzp');if(!t)return;
 if(t.dataset.mm){mapaModo=t.dataset.mm;sv('dnd_mm',mapaModo);mmShow()}
 else if(t.dataset.mt){miTool=t.dataset.mt;miA=miB=null;document.querySelectorAll('[data-mt]').forEach(b=>b.classList.toggle('on',b==t));miDraw()}
 else if(t.id=='mir0'){MIimg=null;MI.k&&idb('readwrite',MI.k,null).catch(()=>{});miDraw()}
 else if(t.dataset.mf)miFogAll(t.dataset.mf)
 else{MI.zoom=Math.min(4,Math.max(.1,MI.zoom*(t.id=='mzp'?1.25:.8)));miSv();miDraw()}});

// ▸ MAPAS SALVOS E ANDARES. Cada campanha tem uma biblioteca (LIB): lista de mapas, cada mapa com vários andares.
// ---------- mapas salvos e andares ----------
// ▸ Gera um id único (usado em mapas, andares e backups).
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
// ▸ Cria um andar novo. Se vier de outro andar, herda a grade e a escala (assim o próximo andar já nasce calibrado).
function miAndar(nome,de){return{id:uid(),nome,cell:de?de.cell:50,ox:de?de.ox:0,oy:de?de.oy:0,mpq:de?de.mpq:1.5,grid:true,zoom:1,toks:[]}}
// ▸ Migração: pega o mapa salvo em versões antigas e o transforma na biblioteca nova.
function miLib(){const l=ld('dnd_mapas',null);if(l&&l.mapas&&l.mapas.length)return l;
 const old=ld('dnd_mi',{}),a=Object.assign(miAndar('Andar 1'),old,{id:'a1',nome:'Andar 1',k:'mapa'});
 return{m:0,mapas:[{id:'m1',nome:'Mapa 1',a:0,andares:[a]}]}}
// ▸ Escolhe o andar aberto (MI) a partir do mapa e andar selecionados.
function miSel(){const m=LIB.mapas[LIB.m];MI=m.andares[m.a];MI.fog=MI.fog||{on:false,rev:{}};miA=miB=null}
// ▸ Salva o mapa: como ele mora dentro da campanha, salva a campanha toda.
function miSv(){campSv()}
// ▸ Salvar com atraso (120 ms) enquanto você arrasta uma ficha ou pinta névoa, para não gravar a cada movimento do mouse.
let miT=0;function miLive(){if(!miT)miT=setTimeout(()=>{miT=0;miSv()},120)}
// ▸ Biblioteca vazia: um mapa com um andar.
function miNova(){return{m:0,mapas:[{id:uid(),nome:'Mapa 1',a:0,andares:[miAndar('Andar 1')]}]}}
// ▸ Liga a biblioteca de mapas à campanha ativa. Chamada ao abrir o programa e ao trocar de campanha.
function miInit(){LIB=CAMPA().mapas;miSel()}
// ▸ Atalho: o mapa selecionado.
const miMP=()=>LIB.mapas[LIB.m];
// ▸ Barra do topo: escolher/nomear mapa, novo mapa, andares, novo andar e excluir.
function miBar(){const m=miMP();return `<div class="g"><label>Mapa salvo<select id="mmap">${LIB.mapas.map((x,i)=>`<option value="${i}"${i==LIB.m?' selected':''}>${x.nome}</option>`).join('')}</select></label><label>Nome do mapa<input id="mnm" value="${m.nome}"></label></div>
 <button class="b o np" data-ma="novo">Novo mapa</button><button class="b o np" data-ma="del">Excluir mapa</button>
 <div class="tl">${m.andares.map((a,i)=>`<button data-an="${i}" class="${i==m.a?'on':''}">${a.nome}</button>`).join('')}<button data-ma="andar">+ Novo andar</button></div>
 <div class="g"><label>Nome do andar<input id="mna" value="${MI.nome}"></label></div><button class="b o np" data-ma="delandar">Excluir andar</button>`}
// ▸ Confirmação por segundo clique: o botão muda de texto e só executa se clicado de novo em 4 segundos.
function miConf(t,txt,fn){if(miPend==txt){miPend='';fn();return}miPend=txt;const o=t.textContent;t.textContent='Clique de novo para confirmar';setTimeout(()=>{if(miPend==txt){miPend='';t.textContent=o}},4000)}
// ▸ Depois de trocar mapa ou andar: salva e redesenha o painel.
function miTrocar(){miSv();miPend='';drawMI()}
// ▸ Troca de mapa pela lista suspensa.
document.addEventListener('change',e=>{if(e.target.id=='mmap'){LIB.m=+e.target.value;miSel();miTrocar()}});
// ▸ Renomear mapa e andar enquanto digita.
document.addEventListener('input',e=>{const t=e.target;
 if(t.id=='mnm'){miMP().nome=t.value;$('#mmap').options[LIB.m].text=t.value;miSv()}
 else if(t.id=='mna'){MI.nome=t.value;const b=document.querySelectorAll('[data-an]')[miMP().a];if(b)b.textContent=t.value;miSv()}});
// ▸ Botões de mapas e andares: trocar andar, novo mapa, novo andar, excluir andar e excluir mapa.
document.addEventListener('click',e=>{const t=e.target.closest('[data-ma],[data-an]');if(!t)return;const m=miMP();
 if(t.dataset.an!==undefined){m.a=+t.dataset.an;miSel();miTrocar()}
 else if(t.dataset.ma=='novo'){LIB.mapas.push({id:uid(),nome:'Mapa '+(LIB.mapas.length+1),a:0,andares:[miAndar('Andar 1')]});LIB.m=LIB.mapas.length-1;miSel();miTrocar()}
 else if(t.dataset.ma=='andar'){m.andares.push(miAndar('Andar '+(m.andares.length+1),MI));m.a=m.andares.length-1;miSel();miTrocar()}
 else if(t.dataset.ma=='delandar'){if(m.andares.length<2){$('#mr').textContent='O mapa precisa ter pelo menos um andar.';return}
  miConf(t,'da',()=>{const a=m.andares.splice(m.a,1)[0];if(a.k)idb('readwrite',a.k,null).catch(()=>{});m.a=Math.min(m.a,m.andares.length-1);miSel();miTrocar()})}
 else if(t.dataset.ma=='del'){miConf(t,'dm',()=>{m.andares.forEach(a=>{if(a.k)idb('readwrite',a.k,null).catch(()=>{})});LIB.mapas.splice(LIB.m,1);if(!LIB.mapas.length)LIB.mapas.push({id:uid(),nome:'Mapa 1',a:0,andares:[miAndar('Andar 1')]});LIB.m=Math.min(LIB.m,LIB.mapas.length-1);miSel();miTrocar()})}});

// ▸ NÉVOA DE GUERRA. É uma máscara escura por quadrado da grade. f.rev guarda os quadrados revelados ("coluna,linha"). O que não está revelado fica escuro.
// ---------- névoa de guerra (por quadrado da grade; guardada em cada andar) ----------
// ▸ Revela ou esconde os quadrados sob o pincel (tamanho do pincel em quadrados).
function miFogPaint(p,rev){const f=MI.fog,c=MI.cell,i=Math.floor((p.x-MI.ox)/c),j=Math.floor((p.y-MI.oy)/c),r=((+$('#mfp').value)-1)/2;for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const k=(i+a)+','+(j+b);if(rev)f.rev[k]=1;else delete f.rev[k]}}
// ▸ Desenha a névoa: semitransparente para o Mestre ver por baixo, totalmente preta na visão dos jogadores.
function miFogDraw(x,W,H){const f=MI.fog;if(!f.on)return;const c=MI.cell,i0=Math.floor(-MI.ox/c),i1=Math.floor((W-MI.ox)/c),j0=Math.floor(-MI.oy/c),j1=Math.floor((H-MI.oy)/c);
 x.fillStyle=miJog?'#05060a':'rgba(5,6,12,.72)';
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(!f.rev[i+','+j])x.fillRect(MI.ox+i*c,MI.oy+j*c,c+.6,c+.6)}
// ▸ Revelar o mapa inteiro ou cobrir tudo de névoa de uma vez.
function miFogAll(a){const f=MI.fog;if(!MIimg)return;f.on=true;f.rev={};
 if(a=='revelar'){const c=MI.cell,W=MIimg.naturalWidth,H=MIimg.naturalHeight;for(let j=Math.floor(-MI.oy/c);j<=Math.floor((H-MI.oy)/c);j++)for(let i=Math.floor(-MI.ox/c);i<=Math.floor((W-MI.ox)/c);i++)f.rev[i+','+j]=1}
 const k=$('#mfo');if(k)k.checked=true;miSv();miDraw()}
