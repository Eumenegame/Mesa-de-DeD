// ===== MESTRE: tela dos jogadores (outra janela, só o mapa, acompanha o Mestre em tempo real) =====
// Abre-se com o endereço do programa + #tela. Lê os mesmos dados salvos neste navegador.
// ▸ COMO FUNCIONA
//   O Mestre abre o programa em uma segunda janela com #tela no endereço. Essa janela mostra só o mapa, sem menus, para a TV ou projetor.
//   As duas janelas se comunicam pelos dados salvos no navegador: quando o Mestre mexe, a tela dos jogadores relê a campanha (evento "storage" e verificação a cada 2,5 s).
//   Nessa tela a névoa é totalmente preta (o Mestre vê o mapa por baixo dela).
// ▸ TELA é verdadeira quando o endereço termina em #tela.
const TELA=location.hash=='#tela';let telaK=null;
// ▸ Transforma a página em tela cheia preta com só o mapa e liga as atualizações automáticas.
function telaIniciar(){document.body.classList.add('pj');
 document.body.insertAdjacentHTML('beforeend','<div id="pj"><canvas id="pjc" width="2" height="2"></canvas><p id="pjm"></p></div>');
 telaAtualiza();window.addEventListener('storage',e=>{if(e.key=='dnd_camps')telaAtualiza()});window.addEventListener('resize',telaDraw);setInterval(telaAtualiza,2500)}
// ▸ Relê a campanha salva e, se o mapa mudou, recarrega a imagem do IndexedDB.
async function telaAtualiza(){const n=ld('dnd_camps',null);if(!n||!n.lista)return;CAMPS=n;miInit();const k=MI.k||'';
 if(k!==telaK){telaK=k;MIimg=null;if(k)try{const b=await idb('readonly',k);if(b&&MI.k==k)MIimg=await miImg(b)}catch(e){}}
 telaDraw()}
// ▸ Desenha imagem, grade, fichas e névoa na tela cheia. Sem mapa, mostra "Aguardando o mapa do Mestre".
function telaDraw(){const cv=$('#pjc'),m=$('#pjm');if(!cv)return;
 if(!MIimg){cv.width=2;cv.height=2;m.textContent='Aguardando o mapa do Mestre…';return}
 m.textContent='';const W=MIimg.naturalWidth,H=MIimg.naturalHeight;cv.width=W;cv.height=H;const x=cv.getContext('2d');x.drawImage(MIimg,0,0);
 if(MI.grid){x.beginPath();for(let g=MI.ox%MI.cell;g<=W;g+=MI.cell){x.moveTo(g,0);x.lineTo(g,H)}for(let g=MI.oy%MI.cell;g<=H;g+=MI.cell){x.moveTo(0,g);x.lineTo(W,g)}x.strokeStyle='rgba(0,0,0,.4)';x.lineWidth=Math.max(2,W/1100);x.stroke();x.strokeStyle='rgba(255,255,255,.65)';x.lineWidth=Math.max(1,W/2200);x.stroke()}
 MI.toks.forEach(t=>{x.beginPath();x.arc(t.x,t.y,MI.cell*.42,0,7);x.fillStyle=t.c;x.fill();x.lineWidth=Math.max(2,MI.cell/16);x.strokeStyle='#fff';x.stroke();x.fillStyle='#fff';x.font=`bold ${Math.min(MI.cell*.36,MI.cell*.84/(Math.max(1,t.n.length)*.6))}px sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(t.n,t.x,t.y)});
 miJog=true;miFogDraw(x,W,H)}
// ▸ Botão "Abrir tela dos jogadores": abre a janela nova (se o navegador bloquear, mostra o que fazer).
document.addEventListener('click',e=>{if(e.target.id!='mtj')return;const u=location.href.split('#')[0]+'#tela';let w=null;try{w=window.open(u,'_blank')}catch(x){}
 $('#mtm').textContent=w?' Janela aberta: arraste-a para a tela dos jogadores.':' O navegador bloqueou a janela nova. Abra o programa em outra janela deste mesmo navegador e acrescente #tela no fim do endereço.'});
