// ===== MESTRE: campanhas, bestiário por campanha e diário de sessões (com PDF) =====
// ▸ COMO FUNCIONA
//   CAMPS guarda todas as campanhas. Cada campanha tem: nome, resumo (sinopse), bestiário (monstros), sessões do diário e mapas.
//   O bestiário, o diário e os mapas sempre pertencem à campanha ativa (CAMPA()). Trocar de campanha redesenha todas as abas do Mestre (campTroca).
//   Tudo é salvo em uma só chave do navegador (dnd_camps). As imagens dos mapas ficam à parte no IndexedDB; o backup em arquivo junta tudo.
// ▸ Lê as campanhas salvas. Formato: { ativa: id, lista: [campanhas] }.
let CAMPS=ld('dnd_camps',null);
// ▸ Primeira vez: cria a "Campanha 1" aproveitando o bestiário e os mapas de versões antigas (migração).
if(!CAMPS||!CAMPS.lista||!CAMPS.lista.length)CAMPS={ativa:'c1',lista:[{id:'c1',nome:'Campanha 1',sinopse:'',bestiario:ld('dnd_b',[]),sessoes:[],mapas:miLib()}]};
// ▸ Garante que toda campanha tenha uma biblioteca de mapas.
CAMPS.lista.forEach((k,i)=>{if(!k.mapas)k.mapas=i==0?miLib():miNova()});
// ▸ CAMPA() = campanha ativa (a que está selecionada na barra).
const CAMPA=()=>CAMPS.lista.find(x=>x.id==CAMPS.ativa)||CAMPS.lista[0];
// ▸ Gera um id único de campanha ou sessão.
const cid=()=>'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
// ▸ Converte a data 2026-12-01 para 01/12/2026.
const fdata=iso=>iso?iso.split('-').reverse().join('/'):'';
// ▸ dAbertas lembra quais sessões do diário estão abertas ao redesenhar; cPend guarda a confirmação do segundo clique.
let dAbertas=new Set(),cPend='';
// ▸ SALVA a campanha. Se faltar espaço no aparelho, mostra o aviso e sugere baixar o PDF e apagar sessões antigas.
function campSv(){const a=$('#dmsg');try{localStorage.setItem('dnd_camps',JSON.stringify(CAMPS));if(a&&a.dataset.err){a.textContent='';delete a.dataset.err}}catch(e){if(a){a.textContent='Sem espaço para salvar neste aparelho. Baixe o PDF e apague sessões antigas.';a.dataset.err=1}}}
// ▸ Confirmação por segundo clique (4 segundos) para ações destrutivas, como apagar campanha ou sessão.
function conf2(t,k,txt,fn){if(cPend!=k){cPend=k;const o=t.textContent;t.textContent=txt;setTimeout(()=>{if(cPend==k){cPend='';t.textContent=o}},4000);return}cPend='';fn()}
// ▸ Barra de campanha mostrada no topo das abas do Mestre: escolher, renomear, criar e apagar campanha.
function barCamp(){return `<div class="box np"><div class="g"><label>Campanha<select class="cps">${CAMPS.lista.map(x=>`<option value="${x.id}"${x.id==CAMPS.ativa?' selected':''}>${esc(x.nome)}</option>`).join('')}</select></label><label>Nome da campanha<input class="cpn" value="${esc(CAMPA().nome)}"></label></div><button class="b o" data-ca="novo">Nova campanha</button><button class="b o" data-ca="del">Excluir campanha</button></div>`}
// ▸ Ao trocar de campanha: salva e redesenha monstros, diário, mapas, manual e encontros.
function campTroca(){campSv();miInit();drawM();drawD();drawMapas();drawMM();drawEn()}
// ▸ Desenha a aba Diário: resumo da campanha, botões de PDF e backup, e a lista de sessões (título, data e texto sem limite de tamanho).
function drawD(){const k=CAMPA();
 $('#d').innerHTML=`${barCamp()}<label>Resumo da campanha<textarea class="dtx" data-dc="sinopse" placeholder="Premissa, vilões, locais importantes…">${esc(k.sinopse)}</textarea></label>
 <button class="b" data-da="nova">Nova sessão</button><button class="b o" data-da="pdf">Baixar campanha em PDF</button> <label style="display:inline"><input type="checkbox" id="dbest" checked style="width:auto"> Incluir bestiário no PDF</label><p id="dmsg" class="s"></p>
 <details id="dbk" class="box np"><summary>Backup da campanha (diário, bestiário e mapas)</summary><label style="display:inline"><input type="checkbox" id="dimg" checked style="width:auto"> Incluir as imagens dos mapas (o arquivo fica maior)</label><br><button class="b o" data-da="bk">Salvar backup em arquivo</button> <label style="display:inline-block">Restaurar de arquivo <input type="file" id="dbf" accept=".json,application/json" style="width:auto"></label><p class="s">Ou, sem as imagens dos mapas, copie e cole o texto:</p><textarea id="dbt" placeholder="O texto do backup aparece aqui"></textarea><button class="b o" data-da="gera">Gerar texto</button><button class="b o" data-da="imp">Importar texto</button></details>
 ${k.sessoes.length?k.sessoes.map((s,i)=>`<details class="box" data-id="${s.id}"${dAbertas.has(s.id)?' open':''}><summary><b>Sessão ${i+1}</b> — <span class="dst">${esc(s.titulo||'sem título')}</span>${s.data?' · '+fdata(s.data):''}</summary><div class="g"><label>Título da sessão<input data-ds="titulo" data-i="${i}" value="${esc(s.titulo)}"></label><label>Data<input type="date" data-ds="data" data-i="${i}" value="${s.data||''}"></label></div><label>O que aconteceu<textarea class="dtx" data-ds="texto" data-i="${i}" placeholder="Escreva sem limite…">${esc(s.texto)}</textarea></label><button class="b o np" data-da="del" data-i="${i}">Excluir sessão</button></details>`).join(''):'<p class="s">Nenhuma sessão ainda. Clique em “Nova sessão”.</p>'}`}
// ▸ Digitação: nome da campanha, resumo e campos de cada sessão. Salva a cada tecla.
document.addEventListener('input',e=>{const t=e.target,d=t.dataset||{};
 if(t.classList&&t.classList.contains('cpn')){CAMPA().nome=t.value;document.querySelectorAll('.cps option').forEach(o=>{if(o.value==CAMPS.ativa)o.textContent=t.value});document.querySelectorAll('.cpn').forEach(x=>{if(x!==t)x.value=t.value});campSv()}
 else if(d.dc){CAMPA()[d.dc]=t.value;campSv()}
 else if(d.ds){const s=CAMPA().sessoes[+d.i];if(s){s[d.ds]=t.value;if(d.ds=='titulo')t.closest('details').querySelector('.dst').textContent=t.value||'sem título';campSv()}}});
// ▸ Trocar a campanha ativa ou alterar a data de uma sessão.
document.addEventListener('change',e=>{const t=e.target;if(t.classList&&t.classList.contains('cps')){CAMPS.ativa=t.value;campTroca()}
 else if(t.dataset&&t.dataset.ds=='data'){drawD()}});
// ▸ Lembra quais sessões estão abertas ou fechadas.
document.addEventListener('toggle',e=>{const d=e.target;if(d.matches&&d.matches('#d details[data-id]')){d.open?dAbertas.add(d.dataset.id):dAbertas.delete(d.dataset.id)}},true);
// ▸ Botões: nova campanha, apagar campanha, nova sessão, apagar sessão, PDF, backup e restaurar.
document.addEventListener('click',e=>{const t=e.target.closest('[data-ca],[data-da]');if(!t)return;const k=CAMPA();
 if(t.dataset.ca=='novo'){const n={id:cid(),nome:'Campanha '+(CAMPS.lista.length+1),sinopse:'',bestiario:[],sessoes:[],mapas:miNova()};CAMPS.lista.push(n);CAMPS.ativa=n.id;campTroca()}
 else if(t.dataset.ca=='del')conf2(t,'dc','Clique de novo: apaga bestiário e diário',()=>{const i=CAMPS.lista.indexOf(k);k.mapas.mapas.forEach(m=>m.andares.forEach(a=>{if(a.k)idb('readwrite',a.k,null).catch(()=>{})}));CAMPS.lista.splice(i,1);if(!CAMPS.lista.length)CAMPS.lista.push({id:cid(),nome:'Campanha 1',sinopse:'',bestiario:[],sessoes:[],mapas:miNova()});CAMPS.ativa=CAMPS.lista[Math.max(0,i-1)].id;campTroca()})
 else if(t.dataset.da=='nova'){const h=new Date(),s={id:cid(),titulo:'',data:`${h.getFullYear()}-${String(h.getMonth()+1).padStart(2,'0')}-${String(h.getDate()).padStart(2,'0')}`,texto:''};k.sessoes.push(s);dAbertas.add(s.id);campSv();drawD();const el=document.querySelector(`details[data-id="${s.id}"] [data-ds="titulo"]`);if(el)el.focus()}
 else if(t.dataset.da=='del')conf2(t,'ds'+t.dataset.i,'Clique de novo para excluir',()=>{k.sessoes.splice(+t.dataset.i,1);campSv();drawD()})
 else if(t.dataset.da=='pdf')campPdf()
 else if(t.dataset.da=='bk')campArq()
 else if(t.dataset.da=='gera')campExporta(false).then(j=>{$('#dbt').value=j})
 else if(t.dataset.da=='imp')campImporta($('#dbt').value)});
// ▸ Escolha do arquivo de backup para restaurar.
document.addEventListener('change',e=>{const t=e.target;if(t.id=='dbf'&&t.files[0]){const r=new FileReader();r.onload=()=>campImporta(r.result);r.readAsText(t.files[0])}});
// ▸ PDF DA CAMPANHA. Usa a biblioteca jsPDF (00-lib-jspdf.js): título, resumo, cada sessão e, se marcado, o bestiário.
// ---- PDF da campanha (jsPDF embutido em 00-lib-jspdf.js) ----
// ▸ Monta o PDF página por página (need() abre página nova quando acaba o espaço; par() escreve um parágrafo com quebra de linha) e baixa o arquivo.
//   O PDF usa fonte simples, então caracteres fora do alfabeto latino viram "?".
async function campPdf(){const msg=x=>{const a=$('#dmsg');if(a)a.textContent=x},J=window.jspdf&&window.jspdf.jsPDF;
 if(!J){msg('O gerador de PDF não carregou.');return}
 const k=CAMPA(),doc=new J({unit:'mm',format:'a4'}),Mg=18,mw=210-2*Mg,B=$('#dbest')?$('#dbest').checked:true;let y=Mg;
 const S=s=>String(s??'').replace(/\u2212/g,'-').replace(/[^\t\n\u0020-\u007E\u00A0-\u00FF\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u2026\u20AC\u2122]/g,'?');
 const need=h=>{if(y+h>297-Mg){doc.addPage();y=Mg}};
 const par=(txt,size,st,lh)=>{doc.setFont('helvetica',st);doc.setFontSize(size);S(txt).split('\n').forEach(p=>{(p.trim()?doc.splitTextToSize(p,mw):['']).forEach(l=>{need(lh);doc.text(l,Mg,y);y+=lh})})};
 par(k.nome||'Campanha',26,'bold',11);par('Diário da campanha · gerado em '+new Date().toLocaleDateString('pt-BR'),10,'normal',6);y+=4;
 if((k.sinopse||'').trim()){par('Resumo da campanha',14,'bold',7);par(k.sinopse,11,'normal',5.4);y+=6}
 if(!k.sessoes.length)par('Nenhuma sessão registrada.',11,'italic',6);
 k.sessoes.forEach((s,i)=>{need(34);par(`Sessão ${i+1}${s.titulo?' — '+s.titulo:''}`,14,'bold',7);if(s.data)par(fdata(s.data),10,'italic',5.5);y+=1;par(s.texto||'(sem anotações)',11,'normal',5.4);y+=7});
 if(B&&k.bestiario.length){doc.addPage();y=Mg;par('Bestiário da campanha',16,'bold',9);y+=2;
  k.bestiario.forEach(m=>{const c=monCalc(m);need(40);par(m.nome||'Sem nome',13,'bold',6.5);
   par(`${m.tam||''} ${m.tipo||''} · CA ${m.ca} · PV ${c.hp} · Deslocamento ${m.vel||'-'} · ND ${NDS[c.i][0]} (${NDS[c.i][1]} XP)`,10,'italic',5);
   par(AB.map((a,j)=>`${a} ${m.ab[j]} (${sg(c.M[j])})`).join('  '),10,'normal',5);
   par(`${m.atk||'Ataque'}: ${sg(c.at)} para acertar; dano ${m.dado}${c.dm?sg(c.dm):''} ${m.dt||''}${(m.na||1)>1?' (×'+m.na+' por rodada)':''}.`,10,'normal',5);
   if(CASTER[m.cl])par(`Conjuração (${AB[CASTER[m.cl].a]}, nível ${m.nc}): `+conj(m.cl,m.nc,c.M[CASTER[m.cl].a],c.pb).join(' · '),10,'normal',5);
   if((m.tr||'').trim())par(m.tr,10,'normal',5);y+=5})}
 const n=doc.getNumberOfPages();for(let i=1;i<=n;i++){doc.setPage(i);doc.setFont('helvetica','normal');doc.setFontSize(9);doc.text(`${S(k.nome)} · página ${i} de ${n}`,105,290,{align:'center'})}
 const nome=(k.nome||'campanha').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w]+/g,'-').replace(/^-|-$/g,'').toLowerCase()||'campanha',blob=doc.output('blob');
 try{const d=window.claude&&await claude.use('downloads');if(d){await d.save({filename:nome+'.pdf',data:blob});msg('PDF pronto.');return}}catch(e){if(e&&e.code=='declined'){msg('Você cancelou o download.');return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nome+'.pdf';document.body.appendChild(a);a.click();a.remove();msg('PDF gerado. Se o download não começar, abra a página no navegador.')}
// ▸ BACKUP: gera um arquivo .json com a campanha (diário, bestiário, mapas e, se marcado, as imagens) e restaura criando uma campanha nova, sem apagar as existentes.
// ---- Backup e restauração da campanha ----
// ▸ Converte um arquivo de imagem em texto (base64) para caber dentro do backup.
const blobB64=b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)});
// ▸ O inverso: converte o texto do backup de volta em arquivo de imagem.
function b64Blob(d){const[h,b]=d.split(','),bin=atob(b),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:(h.match(/:(.*?);/)||[0,'image/png'])[1]})}
// ▸ Monta o texto do backup da campanha ativa; opcionalmente inclui as imagens dos mapas.
async function campExporta(comImg){const o=JSON.parse(JSON.stringify(CAMPA()));
 for(const m of o.mapas.mapas)for(const a of m.andares){if(comImg&&a.k){try{const b=await idb('readonly',a.k);if(b)a.img=await blobB64(b)}catch(e){}}delete a.k}
 return JSON.stringify({dndmesa:1,tipo:'campanha',campanha:o})}
// ▸ Restaura um backup como NOVA campanha (dá novos ids) e devolve as imagens ao IndexedDB.
async function campImporta(txt){const msg=x=>{const a=$('#dmsg');if(a)a.textContent=x,$('#dbk')&&($('#dbk').open=true)};
 try{const o=JSON.parse(txt).campanha;if(!o||!Array.isArray(o.sessoes)||!Array.isArray(o.bestiario))throw 0;
  o.id=cid();o.mapas=o.mapas&&o.mapas.mapas?o.mapas:miNova();o.mapas.m=0;let n=0;
  for(const m of o.mapas.mapas){m.id=uid();m.a=0;for(const a of m.andares){a.id=uid();a.toks=a.toks||[];if(a.img){a.k='img:'+a.id;try{await idb('readwrite',a.k,b64Blob(a.img));n++}catch(e){delete a.k}}delete a.img}}
  if(CAMPS.lista.some(x=>x.nome==o.nome))o.nome+=' (restaurada)';
  CAMPS.lista.push(o);CAMPS.ativa=o.id;campTroca();msg(`Campanha “${o.nome}” restaurada (${o.sessoes.length} sessões, ${o.bestiario.length} monstros, ${n} imagem(ns) de mapa). As que você já tinha continuam aí.`)}
 catch(e){msg('Não consegui ler esse backup.')}}
// ▸ Baixa o backup como arquivo. Se o ambiente não permitir, o navegador faz o download comum.
async function campArq(){const msg=x=>{const a=$('#dmsg');if(a)a.textContent=x},k=CAMPA();msg('Gerando backup…');
 const j=await campExporta($('#dimg')?$('#dimg').checked:true),nome='campanha-'+((k.nome||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w]+/g,'-').replace(/^-|-$/g,'').toLowerCase()||'sem-nome')+'.json';
 try{const d=window.claude&&await claude.use('downloads');if(d){await d.save({filename:nome,data:j});msg('Backup salvo.');return}}catch(e){if(e&&e.code=='declined'){msg('Você cancelou o download.');return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([j],{type:'application/json'}));a.download=nome;document.body.appendChild(a);a.click();a.remove();msg('Backup gerado. Se o download não começar, abra a página no navegador.')}
