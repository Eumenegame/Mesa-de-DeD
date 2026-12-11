// ===== NAVEGAÇÃO: tela inicial, escolha de papel e abas =====
// ▸ COMO FUNCIONA
//   A página tem uma tela inicial (#h) e várias abas (<section>). Cada botão do <nav> tem data-t (qual seção abre) e data-rl (j = Jogador, m = Mestre).
//   Escolher o papel mostra só as abas dele. O endereço guarda a aba aberta (#c, #m...), então recarregar a página volta para a mesma aba.
// ▸ Clique em uma aba: marca o botão, mostra a seção correspondente e anota no endereço.
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{document.querySelectorAll('nav button,.sec').forEach(e=>e.classList.remove('on'));b.classList.add('on');$('#'+b.dataset.t).classList.add('on');location.hash=b.dataset.t});
// ▸ Escolheu Jogador ou Mestre: mostra só as abas desse papel e abre a primeira.
function papel(r){document.querySelectorAll('nav button').forEach(b=>b.hidden=b.dataset.rl!=r);$('nav').hidden=false;$('#vt').hidden=false;if(window.dfabVis)dfabVis(1);document.querySelector(`nav button[data-rl="${r}"]`).click()}
// ▸ Volta para a tela inicial e esconde as abas.
function inicio(){$('nav').hidden=true;$('#vt').hidden=true;if(window.dfabVis)dfabVis(0);document.querySelectorAll('nav button,.sec').forEach(e=>e.classList.remove('on'));$('#h').classList.add('on');history.replaceState(null,'',location.pathname)}
// ▸ Botões "Jogador", "Mestre" e "← Início".
document.addEventListener('click',e=>{const p=e.target.closest('[data-papel]');if(p)papel(p.dataset.papel);if(e.target.id=='inicio')inicio()});
