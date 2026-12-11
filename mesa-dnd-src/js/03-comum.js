// ===== COMUM: usado pelas áreas do Jogador e do Mestre =====
// ▸ COMO FUNCIONA
//   Este arquivo guarda as ferramentas pequenas que o Jogador e o Mestre usam. Ele é carregado antes dos outros,
//   por isso tudo o que está aqui pode ser usado em qualquer outro arquivo sem importar nada.
//   Nomes curtos que aparecem em todo o código: $ (acha um elemento da página), AB (os 6 atributos),
//   sv/ld (salvar/ler no aparelho), mod (modificador de atributo), sg (mostra sinal + ou −).
// ▸ ATALHOS
//   $("#x") é o mesmo que document.querySelector("#x"): acha na página o elemento com id x.
//   AB é a ordem fixa dos atributos. Em todo o programa, o índice 0 é FOR, 1 é DES, 2 é CON, 3 é INT, 4 é SAB e 5 é CAR.
const $=s=>document.querySelector(s),AB=['FOR','DES','CON','INT','SAB','CAR'];
// ▸ SALVAR: sv("chave", valor) guarda qualquer dado (texto, número, lista, objeto) no navegador deste aparelho.
//   Se o navegador recusar (modo privado ou sem espaço), o erro é engolido de propósito para o programa não travar.
const sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
// ▸ LER: ld("chave", padrão) busca o que foi salvo com sv. Se não houver nada, devolve o valor padrão.
//   Chaves usadas no programa: dnd_pers (personagens), dnd_camps (campanhas, bestiário, diário e mapas), dnd_m (monstro aberto no editor),
//   dnd_g (mapa desenhado), dnd_mm (modo do mapa). As imagens de mapa ficam em outro lugar (IndexedDB, ver 05b).
const ld=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
// ▸ REGRA DO JOGO: modificador = (valor − 10) ÷ 2, arredondado para baixo. Ex.: valor 15 dá +2; valor 8 dá −1.
//   sg(n) escreve o número com sinal (+3 ou −1) para exibir na tela.
const mod=v=>Math.floor((v-10)/2),sg=n=>n<0?'−'+(-n):'+'+n;
// ▸ Monta as <option> de uma lista suspensa (<select>) a partir das chaves de um objeto e marca a que está escolhida.
const opt=(o,v)=>Object.keys(o).map(k=>`<option${k==v?' selected':''}>${k}</option>`).join('');
// ▸ Tira acentos e maiúsculas de um texto. Serve para a busca achar "Magia" digitando "magia" ou "mágia".
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
// ▸ Grava um valor dentro de um objeto usando um caminho em texto. setP(c,"lore.hist","oi") faz c.lore.hist="oi".
//   É assim que cada campo da ficha (que tem data-p="caminho") atualiza o personagem sem código separado para cada campo.
function setP(o,p,v){const k=p.split('.'),l=k.pop();let t=o;k.forEach(x=>t=t[x]=t[x]??{});t[l]=v}
// Tabelas de conjuração (Jogador e monstros conjuradores)
// ▸ TABELA DE ESPAÇOS DE MAGIA (conjurador completo), um item por nível de personagem (1 a 20).
//   Cada item lista quantos espaços há por nível de magia: [4,3,2] = 4 de 1º, 3 de 2º e 2 de 3º.
//   Meio-conjuradores (Paladino/Patrulheiro) e conjuradores de um terço usam esta mesma tabela com o nível dividido (ver conj e 04-jogador).
const FULL=[[2],[3],[4,2],[4,3],[4,3,2],[4,3,3],[4,3,3,1],[4,3,3,2],[4,3,3,3,1],[4,3,3,3,2],[4,3,3,3,2,1],[4,3,3,3,2,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1,1],[4,3,3,3,3,1,1,1,1],[4,3,3,3,3,2,1,1,1],[4,3,3,3,3,2,2,1,1]];
// ▸ REGRAS DE CONJURAÇÃO POR CLASSE. t: tipo (f=completo, h=meio, p=Bruxo/pacto). a: atributo de conjuração (3=INT, 4=SAB, 5=CAR).
//   c: truques conhecidos nos níveis 1, 4 e 10. k: magias conhecidas por nível (só classes que escolhem a lista).
//   p: usa magias preparadas (1 = nível inteiro + modificador; 2 = metade do nível + modificador).
const CASTER={Bardo:{t:'f',a:5,c:[2,3,4],k:[4,5,6,7,8,9,10,11,12,14,15,15,16,18,19,19,20,22,22,22]},'Clérigo':{t:'f',a:4,c:[3,4,5],p:1},Druida:{t:'f',a:4,c:[2,3,4],p:1},Feiticeiro:{t:'f',a:5,c:[4,5,6],k:[2,3,4,5,6,7,8,9,10,11,12,12,13,13,14,14,15,15,15,15]},Bruxo:{t:'p',a:5,c:[2,3,4],k:[2,3,4,5,6,7,8,9,10,10,11,11,12,12,13,13,14,14,15,15]},Mago:{t:'f',a:3,c:[3,4,5],p:1},Paladino:{t:'h',a:5,c:[0,0,0],p:2},Patrulheiro:{t:'h',a:4,c:[0,0,0],k:[0,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11]}};
// ▸ RESUMO DE CONJURAÇÃO. Recebe a classe (k), o nível (L), o modificador do atributo (mo) e o bônus de proficiência (pb)
//   e devolve uma lista de frases: CD, ataque de magia, truques, magias conhecidas/preparadas e espaços.
//   É usada na ficha do jogador, no monstro conjurador e no PDF da campanha.
function conj(k,L,mo,pb){const s=CASTER[k],o=[];L=Math.min(20,Math.max(1,L|0||1));
 if(s.t=='h'&&L<2)return['ainda não conjura (começa no nível 2)'];
 o.push(`CD ${8+pb+mo}`,`ataque de magia ${sg(pb+mo)}`);
 if(s.c[0])o.push(`${s.c[L>=10?2:L>=4?1:0]} truques`);
 if(s.k)o.push(`${s.k[L-1]} magias conhecidas`);
 if(s.p)o.push(`${Math.max(1,mo+(s.p==2?L>>1:L))} magias preparadas`);
 if(k=='Mago')o.push(`${6+2*(L-1)} magias no grimório`);
 const sl=s.t=='f'?FULL[L-1]:s.t=='h'?FULL[Math.ceil(L/2)-1]:null;
 o.push(sl?'espaços '+sl.map((x,i)=>`${i+1}º×${x}`).join(' '):`${L>=17?4:L>=11?3:L>=2?2:1} espaços de ${Math.min(5,Math.ceil(L/2))}º nível (voltam no descanso curto)`);
 return o}
// ▸ SEGURANÇA: troca <, >, & e aspas por códigos seguros antes de colocar texto digitado pelo usuário dentro do HTML.
//   Sempre use esc() em nomes e textos livres (ex.: nome do monstro), para não quebrar a página.
const esc=s=>String(s??'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
// ▸ LIMITE DOS CAMPOS NUMÉRICOS (vale para todo campo número que tenha min e max, como o nível 1 a 20).
//   Estes ouvintes usam a fase de "captura", então rodam ANTES dos outros ouvintes de input: quando o código do personagem lê o campo,
//   o valor já está corrigido. Ao digitar, só o teto é aplicado na hora (para não atrapalhar quem digita "15" e passa antes pelo "1");
//   o piso é aplicado ao sair do campo. Campo de nível vazio vira 1.
document.addEventListener('input', e => {
  const t = e.target;
  if (t.tagName !== 'INPUT' || t.type !== 'number' || t.max === '' || t.value === '') return;
  if (+t.value > +t.max) t.value = t.max;
}, true);
document.addEventListener('change', e => {
  const t = e.target;
  if (t.tagName !== 'INPUT' || t.type !== 'number' || t.min === '' || t.max === '') return;
  let v = t.value === '' ? (t.dataset.p === 'nivel' ? 1 : null) : Math.round(+t.value);
  if (v === null) return;
  v = Math.max(+t.min, Math.min(+t.max, v));
  if (String(v) !== t.value) { t.value = v; t.dispatchEvent(new Event('input', { bubbles: true })); }
}, true);

