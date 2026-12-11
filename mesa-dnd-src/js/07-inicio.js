// ===== INÍCIO: desenha as telas e abre a aba do endereço =====
// ▸ COMO FUNCIONA
//   É o último arquivo a carregar. Ele desenha cada aba pela primeira vez (todas as funções draw*) e, se o endereço tinha uma aba (#c, #m...), abre-a.
//   Se o endereço é #tela, vira a tela dos jogadores. A ordem importa: miInit() liga os mapas à campanha antes de desenhar as abas.
miInit();drawC();drawM();drawMapas();drawS();drawI();drawD();drawMM();drawEn();
const bt0=document.querySelector(`nav [data-t="${location.hash.slice(1)}"]`);if(bt0){papel(bt0.dataset.rl);bt0.click()}
if(TELA)telaIniciar();
