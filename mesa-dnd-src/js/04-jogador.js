// ===== JOGADOR: ficha, subclasses, equipamento, magias e ficha ilustrada =====
// ▸ COMO FUNCIONA (leia isto primeiro)
//   1) O personagem aberto é o objeto "c" (nome, raça, classe, nível, atributos base, bônus, perícias, magias escolhidas...).
//   2) drawC() desenha a aba Personagem uma vez; calc() recalcula tudo (modificadores, PV, CA, perícias) e redesenha só os resultados.
//   3) Cada campo da tela tem data-p="caminho" (ex.: data-p="lore.hist"). O ouvinte de "input" lá embaixo grava o valor em c e chama calc().
//   4) Mudar raça, classe, subclasse ou antecedente chama drawC() de novo, porque a tela muda (novas opções).
//   5) Tudo é salvo automaticamente no aparelho (dnd_pers). A ficha ilustrada (fichaR) apenas LÊ c e desenha os valores sobre a imagem.
//   Onde mexer: raça nova → RACAS e SUBR; classe → CLASSES, cls() e CASTER (03); subclasse → SUB; antecedente/armas/magias vêm dos dados em 01-dados-livros.js.
// --- Regras e tabelas ---
// ▸ RAÇAS: nome → [[bônus em FOR,DES,CON,INT,SAB,CAR], deslocamento]. Ex.: Elfo = +2 DES e 9 m.
//   Os bônus de sub-raça ficam em SUBR (mais abaixo) e são somados a estes.
const RACAS={'Anão':[[0,0,2,0,0,0],'7,5 m'],Elfo:[[0,2,0,0,0,0],'9 m'],Halfling:[[0,2,0,0,0,0],'7,5 m'],Humano:[[1,1,1,1,1,1],'9 m'],Draconato:[[2,0,0,0,0,1],'9 m'],Gnomo:[[0,0,0,2,0,0],'7,5 m'],'Meio-Elfo':[[0,0,0,0,0,2],'9 m'],'Meio-Orc':[[2,0,1,0,0,0],'9 m'],Tiefling:[[0,0,0,1,0,2],'9 m']};
// ▸ CLASSES: nome → [dado de vida, [testes de resistência proficientes]]. Os números são índices de atributo (0=FOR ... 5=CAR).
//   Ex.: Bárbaro = d12 e resistências FOR e CON.
const CLASSES={'Bárbaro':[12,[0,2]],Bardo:[8,[1,5]],Bruxo:[8,[4,5]],'Clérigo':[8,[4,5]],Druida:[8,[3,4]],Feiticeiro:[6,[2,5]],Guerreiro:[10,[0,2]],Ladino:[8,[1,3]],Mago:[6,[3,4]],Monge:[8,[0,1]],Paladino:[10,[4,5]],Patrulheiro:[10,[0,1]]};
// ▸ PERÍCIAS: [nome, índice do atributo usado]. Ex.: Acrobacia usa DES (1). A ordem é a do código; a ficha ilustrada tem outra ordem (ver SH).
const PER=[['Acrobacia',1],['Adestrar Animais',4],['Arcanismo',3],['Atletismo',0],['Atuação',5],['Enganação',5],['Furtividade',1],['História',3],['Intimidação',5],['Intuição',4],['Investigação',3],['Medicina',4],['Natureza',3],['Percepção',4],['Persuasão',5],['Prestidigitação',1],['Religião',3],['Sobrevivência',4]];
// ▸ COMPRA DE PONTOS: custo em pontos de cada valor base (8 a 15). O total permitido é 27 pontos (regra do Livro do Jogador).
const COST={8:0,9:1,10:2,11:3,12:4,13:5,14:7,15:9};
// ▸ ATALHOS para os dados extraídos dos livros (arquivo 01-dados-livros.js): SP=magias, ARM=armaduras, ARMAS=armas, BG=antecedentes.
const SP=DATA.sp,ARM=DATA.eq.armaduras,ARMAS=DATA.eq.armas,BG=DATA.bg;
// ▸ CARACTERÍSTICAS DE CLASSE. Monta o texto do painel "Classe": CA sem armadura, ataque com arma, Ataque Extra e os recursos de cada classe
//   (Fúria, Inspiração, Ataque Furtivo, Chi...) já calculados pelo nível e pelos modificadores. Depois acrescenta a subclasse (subH) e a conjuração.
//   Para uma classe nova ou regra nova, é aqui que se acrescenta uma linha.
function cls(M,pb,L){const k=c.classe,r=[],S=CASTER[k];
 r.push(`CA sem armadura: ${(c.sub=='Linhagem Dracônica'?13:10)+M[1]+(k=='Bárbaro'?M[2]:k=='Monge'?M[4]:0)}`,`Ataque com arma (se proficiente): FOR ${sg(M[0]+pb)} · DES ${sg(M[1]+pb)}`);
 if(L>=5&&['Bárbaro','Guerreiro','Monge','Paladino','Patrulheiro'].includes(k))r.push(`Ataque Extra: ${k=='Guerreiro'?(L>=20?4:L>=11?3:2):2} ataques por ação`);
 if(k=='Bárbaro'){r.push(`Fúria: ${L<3?2:L<6?3:L<12?4:L<17?5:L<20?6:'ilimitadas'} vezes por descanso longo, +${L<9?2:L<16?3:4} de dano`);if(L>=5)r.push('Movimento Rápido: +3 m sem armadura pesada')}
 if(k=='Bardo')r.push(`Inspiração de Bardo: d${L<5?6:L<10?8:L<15?10:12}, ${Math.max(1,M[5])} usos`);
 if(k=='Clérigo'){if(L>=2)r.push(`Canalizar Divindade: ${L<6?1:L<18?2:3} uso(s) por descanso`);if(L>=5)r.push(`Destruir Mortos-Vivos: ND ${L<8?'1/2':L<11?1:L<14?2:L<17?3:4} ou menos`)}
 if(k=='Druida'&&L>=2)r.push(`Forma Selvagem: 2 usos, ND máximo ${L<4?'1/4':L<8?'1/2':1}`);
 if(k=='Feiticeiro'&&L>=2)r.push(`Pontos de feitiçaria: ${L}`);
 if(k=='Guerreiro'){r.push(`Retomar o Fôlego: 1d10+${L}`);if(L>=2)r.push(`Surto de Ação: ${L>=17?2:1} uso(s)`);if(L>=9)r.push(`Indomável: ${L<13?1:L<17?2:3} uso(s)`)}
 if(k=='Ladino')r.push(`Ataque Furtivo: ${Math.ceil(L/2)}d6`);
 if(k=='Mago')r.push(`Recuperação Arcana: até ${Math.ceil(L/2)} níveis de espaços (nenhum acima do 5º)`);
 if(k=='Monge'){r.push(`Artes Marciais: d${L<5?4:L<11?6:L<17?8:10}`);if(L>=2)r.push(`Chi: ${L} pontos, CD ${8+pb+M[4]} · Movimento sem Armadura +${String(L<6?3:L<10?4.5:L<14?6:L<18?7.5:9).replace('.',',')} m`)}
 if(k=='Paladino'){r.push(`Cura pelas Mãos: ${5*L} pontos`);if(L>=6)r.push(`Aura de Proteção: +${Math.max(1,M[5])} nos testes de resistência`)}
 if(S)r.push('<b>Conjuração</b> ('+AB[S.a]+'): '+conj(k,L,M[S.a],pb).join(' · '));
 return `<h2>Classe: ${k}</h2>`+r.join('<br>')+subH(M,pb,L)}
// ▸ SUBCLASSES. Abaixo ficam os auxiliares e a tabela SUB.
// ---------- subclasses ----------
// ▸ Conjuração de um terço (Cavaleiro Arcano e Trapaceiro Arcano): usa a tabela FULL no nível dividido por 3 e o atributo INT.
const terc=(L,mo,pb)=>`CD ${8+pb+mo} · ataque de magia ${sg(pb+mo)} · ${L>=10?3:2} truques · ${[3,4,4,4,5,6,6,7,8,8,9,10,10,11,11,11,12,13][L-3]} magias conhecidas · espaços `+FULL[Math.ceil(L/3)-1].map((x,i)=>`${i+1}º×${x}`).join(' ');
// ▸ Pequenos auxiliares das subclasses: us = usos (mín. 1, pelo modificador de SAB); gd = dado do Golpe Divino (1d8, ou 2d8 no nível 14); cn = nível ÷ 3.
const us=M=>Math.max(1,M[4]),gd=L=>L<14?'1d8':'2d8',cn=(L)=>`${Math.floor(L/3)}`;
// ▸ TABELA DE SUBCLASSES: classe → subclasse → lista de características [nível, nome, efeito].
//   O efeito pode ser texto fixo ou uma função (M,pb,L)=>texto que calcula com os modificadores (M), o bônus de proficiência (pb) e o nível (L).
//   Só aparecem na ficha as características com nível menor ou igual ao do personagem. São resumos; o texto completo está no livro.
const SUB={
'Bárbaro':{'Caminho do Furioso':[[3,'Frenesi','na fúria, um ataque corpo a corpo extra como ação bônus (exaustão ao fim)'],[6,'Fúria Inconsciente','imune a enfeitiçado e amedrontado na fúria'],[10,'Presença Intimidante',(M,p)=>`amedronta com uma ação, CD ${8+p+M[5]}`],[14,'Retaliação','reação: ataque corpo a corpo contra quem lhe causou dano']],
'Caminho do Guerreiro Totêmico':[[3,'Conselheiro Espiritual','rituais Falar com Animais e Sentido Bestial'],[3,'Totem Espiritual','urso, águia ou lobo: benefício na fúria'],[6,'Aspecto da Besta','benefício passivo do totem'],[10,'Andarilho Espiritual','Comunhão com a Natureza como ritual'],[14,'Sintonia Totêmica','benefício de combate do totem']]},
'Bardo':{'Colégio do Conhecimento':[[3,'Proficiência Adicional','3 perícias à escolha'],[3,'Palavras de Interrupção','reação: gasta Inspiração para reduzir um teste, ataque ou dano inimigo'],[6,'Segredos Mágicos Adicionais','2 magias de qualquer classe'],[14,'Perícia Inigualável','soma a Inspiração em um teste de habilidade seu']],
'Colégio da Bravura':[[3,'Proficiência Adicional','armaduras médias, escudos e armas marciais'],[3,'Inspiração em Combate','Inspiração também em dano ou CA'],[6,'Ataque Extra','2 ataques por ação'],[14,'Magia de Batalha','ataque com arma como ação bônus após conjurar']]},
'Bruxo':{'A Arquifada':[[1,'Presença Feérica',(M,p)=>`enfeitiça ou amedronta em cone de 3 m, CD ${8+p+M[5]}`],[6,'Névoa de Fuga','reação ao sofrer dano: Passo Nebuloso e invisível'],[10,'Defesa Sedutora',(M,p)=>`imune a enfeitiçado; reação para enfeitiçar o atacante, CD ${8+p+M[5]}`],[14,'Delírio Sombrio','ilusão de 1 minuto que enfeitiça e amedronta']],
'O Corruptor':[[1,'Bênção do Obscuro',(M,p,L)=>`ao reduzir um inimigo a 0 PV, ganha ${Math.max(1,M[5]+L)} PV temporários`],[6,'Sorte do Próprio Obscuro','+1d10 em um teste ou resistência'],[10,'Resistência Demoníaca','resistência a um tipo de dano por descanso'],[14,'Lançar no Inferno','10d10 de dano psíquico e criação infernal']],
'O Grande Antigo':[[1,'Despertar a Mente','telepatia a 9 m'],[6,'Proteção Entrópica','reação: impor desvantagem a um ataque contra você'],[10,'Escudo de Pensamentos','resistência a dano psíquico e imunidade a leitura mental'],[14,'Criar Lacaio','transforma humanoide em lacaio aberrante']]},
'Clérigo':{'Domínio do Conhecimento':[[1,'Bênçãos do Conhecimento','2 idiomas e 2 perícias com expertise'],[2,'Canalizar: Conhecimento das Eras','proficiência temporária em uma perícia'],[6,'Canalizar: Ler Pensamentos',(M,p)=>`CD ${8+p+M[4]}`],[8,'Conjuração Poderosa',(M)=>`${sg(M[4])} no dano de truques`],[17,'Visões do Passado','visões sobre objeto ou área']],
'Domínio da Enganação':[[1,'Bênção do Trapaceiro','vantagem em Furtividade para uma criatura'],[2,'Canalizar: Invocar Duplicidade','ilusão de você por 1 minuto'],[6,'Canalizar: Manto de Sombras','invisível até o fim do próximo turno'],[8,'Golpe Divino',(M,p,L)=>`+${gd(L)} de dano venenoso 1× por turno`],[17,'Duplicidade Aprimorada','até 4 duplicatas']],
'Domínio da Guerra':[[1,'Sacerdote da Guerra',(M)=>`${us(M)} ataque(s) como ação bônus por descanso longo`],[2,'Canalizar: Ataque Dirigido','+10 em uma jogada de ataque'],[6,'Bênção do Deus da Guerra','Canalizar para dar +10 a aliado'],[8,'Golpe Divino',(M,p,L)=>`+${gd(L)} de dano da arma 1× por turno`],[17,'Avatar da Batalha','resistência a dano não mágico']],
'Domínio da Luz':[[1,'Labareda Protetora',(M)=>`${us(M)} uso(s) por descanso longo`],[2,'Canalizar: Brilho do Amanhecer',(M,p,L)=>`2d10+${L} de dano radiante em 9 m`],[6,'Labareda Aprimorada','protege também aliados'],[8,'Conjuração Poderosa',(M)=>`${sg(M[4])} no dano de truques`],[17,'Coroa de Luz','aura de luz de 18 m']],
'Domínio da Natureza':[[1,'Acólito da Natureza','1 truque de druida e 1 perícia natural'],[2,'Canalizar: Enfeitiçar Animais e Plantas',(M,p)=>`CD ${8+p+M[4]}`],[6,'Amortecer Elementos','reação: resistência a ácido, frio, fogo, relâmpago ou trovão'],[8,'Golpe Divino',(M,p,L)=>`+${gd(L)} de dano de fogo, frio ou relâmpago`],[17,'Senhor da Natureza','comanda animais e plantas']],
'Domínio da Tempestade':[[1,'Ira da Tormenta',(M)=>`${us(M)} uso(s): 2d8 de dano de relâmpago ou trovão`],[2,'Canalizar: Fúria Destrutiva','dano máximo de relâmpago ou trovão'],[6,'Golpe de Relâmpago','magia de relâmpago empurra até 3 m'],[8,'Golpe Divino',(M,p,L)=>`+${gd(L)} de dano de trovão`],[17,'Filho da Tormenta','voo durante tempestade']],
'Domínio da Vida':[[1,'Discípulo da Vida','magias de cura curam +2 + nível da magia'],[2,'Canalizar: Preservar Vida',(M,p,L)=>`reparte ${5*L} PV de cura`],[6,'Curandeiro Abençoado',(M)=>'você também recupera 2 + nível da magia'],[8,'Golpe Divino',(M,p,L)=>`+${gd(L)} de dano radiante`],[17,'Cura Suprema','dados de cura no máximo']]},
'Druida':{'Círculo da Terra':[[2,'Truque Adicional','1 truque de druida'],[2,'Recuperação Natural',(M,p,L)=>`recupera espaços de até ${Math.ceil(L/2)} níveis somados (nenhum acima do 5º)`],[3,'Magias de Círculo','magias extras conforme o terreno'],[6,'Caminho da Floresta','ignora terreno difícil natural'],[10,'Proteção Natural','imune a veneno e doença'],[14,'Santuário Natural','bestas e plantas hesitam em atacar']],
'Círculo da Lua':[[2,'Forma Selvagem de Combate','Forma Selvagem como ação bônus; gasta espaço para curar 1d8 por nível'],[2,'Formas de Círculo',(M,p,L)=>`ND máximo ${L<6?1:cn(L)}`],[6,'Ataque Primordial','ataques da forma contam como mágicos'],[10,'Forma Selvagem de Elemental','2 usos para virar elemental'],[14,'Mil Formas','Alterar Forma à vontade']]},
'Feiticeiro':{'Linhagem Dracônica':[[1,'Ancestral Dracônico','escolha o dragão; define o tipo de dano'],[1,'Resiliência Dracônica','+1 PV por nível; CA sem armadura 13 + DES (já incluídos acima)'],[6,'Afinidade Elemental',(M)=>`${sg(M[5])} no dano do tipo do ancestral; resistência por 1 ponto`],[14,'Asas de Dragão','voo de deslocamento igual ao seu'],[18,'Presença Dracônica','5 pontos para aura de medo/enfeitiçar']],
'Magia Selvagem':[[1,'Surto de Magia Selvagem','tabela de efeitos aleatórios'],[1,'Marés do Caos','vantagem em 1 jogada por descanso longo'],[6,'Dobrar a Sorte','2 pontos: +/− 1d4 em jogada de outra criatura'],[14,'Caos Controlado','rola duas vezes no surto e escolhe'],[18,'Bombardeio de Magia','repete um dado de dano máximo']]},
'Guerreiro':{'Campeão':[[3,'Crítico Aprimorado','crítico em 19 ou 20'],[7,'Atletismo Extraordinário',(M,p)=>`+${Math.ceil(p/2)} em testes de FOR, DES e CON sem proficiência`],[10,'Estilo de Luta Adicional','segundo estilo de luta'],[15,'Crítico Superior','crítico em 18 a 20'],[18,'Sobrevivente',(M)=>`regenera ${5+M[2]} PV por turno com menos da metade dos PV`]],
'Mestre de Batalha':[[3,'Superioridade em Combate',(M,p,L)=>`${L<7?4:L<15?5:6} dados d${L<10?8:L<18?10:12}, ${L<7?3:L<10?5:L<15?7:9} manobras, CD ${8+p+Math.max(M[0],M[1])}`],[3,'Estudioso da Guerra','proficiência com um tipo de ferramenta de artesão'],[7,'Conheça Seu Inimigo','avalia as capacidades de uma criatura após 1 minuto'],[10,'Superioridade em Combate Aprimorada','dados de superioridade maiores'],[15,'Implacável','recupera 1 dado ao rolar iniciativa sem nenhum']],
'Cavaleiro Arcano':[[3,'Conjuração',(M,p,L)=>terc(L,M[3],p)],[3,'Vínculo com Arma','não pode ser desarmado e a invoca na mão'],[7,'Magia de Guerra','truque como ação e ataque como ação bônus'],[10,'Golpe Místico','alvo atingido tem desvantagem em resistir a suas magias'],[15,'Investida Arcana','teletransporta 9 m ao usar Surto de Ação'],[18,'Magia de Guerra Aprimorada','magia (não só truque) como ação bônus de ataque']]},
'Ladino':{'Ladrão':[[3,'Mãos Rápidas','Usar Objeto, Prestidigitação ou ferramentas como ação bônus'],[3,'Andarilho de Telhados','escalar sem custo extra; salto maior'],[9,'Furtividade Suprema','vantagem em Furtividade se mover até metade do deslocamento'],[13,'Usar Instrumento Mágico','ignora requisitos de classe, raça e nível'],[17,'Reflexos de Ladrão','2 turnos na primeira rodada de combate']],
'Assassino':[[3,'Proficiência Adicional','kit de disfarce e kit de venenos'],[3,'Assassinar','vantagem contra quem ainda não agiu; acerto em surpreso é crítico'],[9,'Especialização em Infiltração','identidades falsas'],[13,'Impostor','imita fala, escrita e comportamento'],[17,'Golpe Letal',(M,p)=>`CD de CON ${8+p+M[1]}; dano dobrado em surpreso`]],
'Trapaceiro Arcano':[[3,'Conjuração',(M,p,L)=>terc(L,M[3],p)],[3,'Mãos Mágicas Malabaristas','Mão Mágica invisível que furta e usa ferramentas'],[9,'Emboscada Mágica','alvo escondido tem desvantagem na resistência'],[13,'Trapaceiro Versátil','Mão Mágica concede vantagem'],[17,'Ladrão de Magia','rouba magia de quem conjurar contra você']]},
'Mago':Object.fromEntries([['Abjuração',[[2,'Proteção Arcana',(M,p,L)=>`${2*L+M[3]} PV de escudo`],[6,'Proteção Projetada','absorve dano de aliado'],[10,'Abjuração Aprimorada',(M,p)=>`soma ${sg(p)} em testes de dissipar`],[14,'Resistência a Magia','vantagem e resistência a magias']]],['Adivinhação',[[2,'Prodígio',(M,p,L)=>`${L<14?2:3} dados d20 por descanso longo`],[6,'Especialista em Adivinhação','recupera espaço ao adivinhar'],[10,'O Terceiro Olho','visão no escuro, visão etérea, ler qualquer idioma ou ver invisível']]],['Conjuração',[[2,'Conjuração Menor','cria objeto inanimado'],[6,'Transposição Benigna','teletransporte de 9 m'],[10,'Conjuração Focada','dano não quebra concentração de conjuração'],[14,'Invocações Resistentes','invocações ganham 30 PV temporários']]],['Encantamento',[[2,'Olhar Hipnotizante','ação: incapacita e imobiliza criatura'],[6,'Encanto Instintivo','reação: redireciona ataque'],[10,'Dividir Encantamento','magia de encantamento alcança 2 alvos'],[14,'Alterar Memórias','apaga a lembrança do encantamento']]],['Evocação',[[2,'Esculpir Magias','poupa aliados de magias de evocação'],[6,'Truque Potente','truque causa metade do dano mesmo no sucesso'],[10,'Evocação Potencializada',(M)=>`${sg(M[3])} no dano de evocação`],[14,'Sobrecarga','dano máximo, com custo crescente']]],['Ilusão',[[2,'Ilusão Menor Aprimorada','Ilusão Menor com som e imagem'],[6,'Ilusões Moldáveis','altera a ilusão durante a concentração'],[10,'Eu Ilusório','reação: ataque contra você falha'],[14,'Realidade Ilusória','objeto ilusório torna-se real por 1 minuto']]],['Necromancia',[[2,'Colheita Sinistra','recupera PV ao matar com magia'],[6,'Escravos Mortos-Vivos','mortos-vivos criados com mais PV e dano'],[10,'Imunidade a Necrótico','resistência a dano necrótico'],[14,'Comandar Mortos-Vivos','controla morto-vivo']]],['Transmutação',[[2,'Alquimia Menor','altera material temporariamente'],[6,'Pedra de Transmutador','pedra com benefício à escolha'],[10,'Metamorfo','Metamorfose sem gastar espaço'],[14,'Mestre Transmutador','transforma materiais ou cura']]]].map(([n,f])=>['Escola de '+n,f])),
'Monge':{'Caminho da Mão Aberta':[[3,'Técnica da Mão Aberta','Rajada de Golpes derruba, empurra ou impede reações'],[6,'Integridade Corporal',(M,p,L)=>`cura ${3*L} PV, 1 vez por descanso longo`],[11,'Tranquilidade','efeito de Santuário após descanso longo'],[17,'Palma Vibrante',(M,p)=>`CD de CON ${8+p+M[4]}`]],
'Caminho da Sombra':[[3,'Artes Sombrias','2 chi para conjurar Escuridão, Visão no Escuro, Passos Sem Rastro ou Silêncio'],[6,'Passo das Sombras','teletransporte de 18 m entre sombras'],[11,'Manto de Sombras','invisível em penumbra ou escuridão'],[17,'Oportunista','reação: ataque contra quem for atingido por aliado']],
'Caminho dos Quatro Elementos':[[3,'Discípulo dos Elementos',(M,p,L)=>`CD de chi ${8+p+M[4]}; no máximo ${L<5?2:L<9?3:L<13?4:L<17?5:6} pontos de chi por disciplina`],[6,'Disciplinas Elementais','mais disciplinas conforme o nível'],[11,'Disciplinas Elementais','novas disciplinas']]},
'Paladino':{'Juramento de Devoção':[[3,'Canalizar: Arma Sagrada',(M,p)=>`+${Math.max(1,M[5])} no ataque por 1 minuto; CD ${8+p+M[5]} para Expulsar Profano`],[7,'Aura de Devoção',(M,p,L)=>`imunidade a enfeitiçado a ${L<18?'3':'9'} m`],[15,'Pureza de Espírito','sempre sob Proteção contra o Bem e o Mal'],[20,'Halo Sagrado','aura de luz radiante por 1 minuto']],
'Juramento dos Anciões':[[3,'Canalizar: Ira da Natureza',(M,p)=>`CD ${8+p+M[5]}`],[7,'Aura de Vigilância',(M,p,L)=>`resistência a dano de magias a ${L<18?'3':'9'} m`],[15,'Sentinela Imortal','1 vez: fica com 1 PV em vez de cair a 0'],[20,'Campeão dos Anciões','forma de campeão por 1 minuto']],
'Juramento de Vingança':[[3,'Canalizar: Voto de Inimizade','vantagem nos ataques contra um alvo'],[7,'Vingador Implacável','ataque de oportunidade segura o alvo'],[15,'Alma de Vingança','reação: repete o ataque do alvo da Inimizade'],[20,'Anjo Vingador','asas e aura de medo']]},
'Patrulheiro':{'Conclave do Caçador':[[3,'Presa do Caçador','Assassino de Colossos (+1d8 em alvo ferido), Matador de Gigantes (reação) ou Destruidor de Hordas'],[7,'Táticas Defensivas','Escapar da Horda, Defesa Contra Múltiplos Ataques (+4 na CA) ou Vontade de Aço'],[11,'Ataque Múltiplo','Saraivada ou Ataque Giratório'],[15,'Defesa de Caçador Superior','Evasão, Esquiva Sobrenatural ou outra opção à escolha (confira no livro)']],
'Conclave da Besta':[[3,'Companheiro Animal',(M,p,L)=>`vínculo de 8 horas e 50 po; usa seu bônus de proficiência ${sg(p)} (também em CA e dano); ${L-3} dado(s) de vida extra(s); proficiente em todas as resistências`],[5,'Ataque Coordenado','quando você usa a ação Atacar, o companheiro ataca com a reação dele'],[7,'Defesa da Besta','companheiro com vantagem em todas as resistências enquanto puder ver você'],[11,'Tempestade de Garras e Presas','ação do companheiro: ataque corpo a corpo contra cada criatura a até 1,5 m dele'],[15,'Defesa da Besta Superior','reação do companheiro reduz à metade o dano de um ataque que o atinja']],
'Conclave do Rastreador Subterrâneo':[[3,'Magia do Rastreador Subterrâneo','visão no escuro de 27 m e magias extras nos níveis 3, 5, 9, 13 e 17'],[3,'Batedor do Subterrâneo','emboscada: +3 m de deslocamento no primeiro turno do combate (resto do texto no livro)'],[7,'Mente de Aço','proficiência em testes de resistência de Sabedoria'],[11,'Rajada do Rastreador','ao errar um ataque, faz outro (1× por turno)'],[15,'Esquiva do Rastreador','reação: impõe desvantagem ao ataque de quem não tem vantagem']]}
};
// ▸ Escreve o bloco da subclasse escolhida, mostrando só o que o nível atual já libera.
function subH(M,pb,L){const s=(SUB[c.classe]||{})[c.sub];if(!s)return'';const f=s.filter(x=>x[0]<=L).map(x=>`<b>${x[1]}</b> (nív. ${x[0]}): ${typeof x[2]=='function'?x[2](M,pb,L):x[2]}`);return `<h2>${c.sub}</h2>`+(f.length?f.join('<br>'):'Nenhuma característica de subclasse neste nível ainda.')}
// ---------- Personagem ----------
// ▸ PERSONAGEM NOVO: o modelo de um personagem em branco (humano guerreiro nível 1, atributos 8). Usado em "Novo personagem".
function cPadrao(){return{nome:'',jog:'',raca:'Humano',classe:'Guerreiro',nivel:1,ante:'',tend:'',modo:'Compra de pontos',base:[8,8,8,8,8,8],bonus:[1,1,1,1,1,1],saves:[0,2],per:[],lore:{}}}
// Personagens salvos: lista agrupada por campanha (ficam neste aparelho; use o Backup para guardar fora)
// ▸ PERSONAGENS SALVOS. R.lista guarda todos (id, campanha, c) e R.ativo diz qual está aberto.
//   Quem muda o personagem aberto chama salvaC() ou deixa o ouvinte de input salvar.
let R=ld('dnd_pers',null);
if(!R||!R.lista||!R.lista.length)R={ativo:'p1',lista:[{id:'p1',camp:'Campanha 1',c:ld('dnd_c',cPadrao())}]};
// ▸ ativoE() = o item ativo da lista (com id e campanha). c, logo abaixo, é o personagem dentro dele.
const ativoE=()=>R.lista.find(x=>x.id==R.ativo)||R.lista[0];
let c=ativoE().c;
// ▸ Grava a lista inteira de personagens no aparelho.
const salvaC=()=>sv('dnd_pers',R);
// ▸ Gera um id único para cada personagem novo (data + letras aleatórias).
const nid=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
// ▸ CAMPOS DA HISTÓRIA do personagem: [chave, rótulo]. A chave vira c.lore.<chave>. Para acrescentar um campo, basta incluir aqui.
const LORE=[['apar','Aparência'],['pers','Traços de personalidade'],['ideal','Ideais'],['vinc','Vínculos'],['defe','Defeitos'],['hist','História'],['obj','Objetivos e segredos']];
// ▸ Perguntas do botão "Sugerir perguntas" na história do personagem: o botão sorteia 3 delas.
const PERG=['Quem sentiria sua falta no lugar onde cresceu?','Que evento mudou sua vida para sempre?','Qual é o objeto que você nunca abandona e por quê?','De quem você foge, ou a quem deve um favor?','Que mentira você conta sobre si mesmo?','O que você faria se ninguém jamais soubesse?','Quem foi seu mestre ou mentor, e como se separaram?','Que medo você esconde dos companheiros?'];
// ▸ DESENHA A ABA PERSONAGEM. Monta o HTML com todos os campos (cada um com data-p) e chama calc() no fim.
//   Chame drawC() quando as opções mudarem (raça, classe, subclasse, troca de personagem); para só recalcular, use calc().
function drawC(){
 c.nivel=Math.max(1,Math.min(20,Math.floor(+c.nivel)||1));   // nível sempre entre 1 e 20 (também corrige fichas importadas com nível fora disso)
 $('#c').innerHTML=`${barP()}<div class="g">
 <label>Nome<input data-p="nome" value="${esc(c.nome)}"></label><label>Jogador<input data-p="jog" value="${esc(c.jog)}"></label>
 <label>Raça<select data-p="raca" data-r="1">${opt(RACAS,c.raca)}</select></label>${SUBR[c.raca]?`<label>Sub-raça<select data-p="sr" data-r="1"><option value="">Nenhuma</option>${opt(SUBR[c.raca],c.sr)}</select></label>`:''}<label>Classe<select data-p="classe" data-r="1">${opt(CLASSES,c.classe)}</select></label>
 <label>Subclasse<select data-p="sub" data-r="1"><option value="">Nenhuma</option>${opt(SUB[c.classe],c.sub)}</select></label><label>Nível (1 a 20)<span class="stp"><button type="button" class="b o" data-nv="-1" aria-label="Diminuir o nível">−</button><input type="number" min="1" max="20" step="1" inputmode="numeric" data-p="nivel" value="${c.nivel}"><button type="button" class="b o" data-nv="1" aria-label="Aumentar o nível">+</button></span></label>
 <label>Antecedente<select data-p="ante" data-r="1"><option value="">—</option>${BG.map(b=>`<option${b.n==c.ante?' selected':''}>${b.n}</option>`).join('')}</select></label><label>Tendência<input data-p="tend" value="${esc(c.tend)}"></label>
 <label>Método de atributos<select data-p="modo" data-r="1">${opt({'Compra de pontos':1,'Conjunto padrão':1,'Livre (rolagem ou mesa)':1},c.modo)}</select></label></div>
 <h2>Atributos</h2><div class="ab ab2">${AB.map((a,i)=>`<div>${a}${c.modo=='Compra de pontos'?`<span class="pt"><button class="b o np" data-pt="${i}" data-d="-1" aria-label="diminuir ${a}">−</button><b>${c.base[i]}</b><button class="b o np" data-pt="${i}" data-d="1" aria-label="aumentar ${a}">+</button></span><small>custo ${COST[c.base[i]]??'?'}</small>`:`<input type="number" min="3" max="20" data-p="base.${i}" value="${c.base[i]}" aria-label="${a} base">`}<label>bônus<input type="number" min="-2" max="4" data-p="bonus.${i}" value="${c.bonus[i]}"></label><b id="t${i}"></b><span id="m${i}"></span></div>`).join('')}</div>
 <p id="aviso" class="warn"></p><div class="box" id="out"></div>
 <h2>Equipamento</h2><div class="g"><label>Armadura<select data-p="arm"><option value="">Nenhuma</option>${ARM.filter(a=>a.t!='escudo').map(a=>`<option${a.n==c.arm?' selected':''}>${a.n}</option>`).join('')}</select></label><label><input type="checkbox" data-p="esc" ${c.esc?'checked':''} style="width:auto"> Escudo</label><label>Arma<select id="wsel">${ARMAS.map(a=>`<option>${a.n}</option>`).join('')}</select></label></div><button class="b o" id="wadd">Adicionar arma</button><div class="box" id="eq"></div>
 <h2>História do personagem</h2><div class="np"><button class="b o" id="ideia">Sugerir perguntas</button></div><div id="perg" class="box np" hidden></div>
 <div class="g">${LORE.map(([k,t])=>`<label style="grid-column:1/-1">${t}<textarea data-p="lore.${k}">${esc(c.lore[k]||'')}</textarea></label>`).join('')}</div>
 <button class="b" onclick="print()">Imprimir ficha</button>`;
 calc();
}
// ▸ RECALCULA A FICHA. Passos: 1) valores finais = base + bônus; 2) modificadores; 3) aviso da compra de pontos; 4) PV (dado máximo no nível 1,
//   média nos seguintes); 5) testes de resistência e perícias com proficiência; 6) texto do resultado; 7) equipamento (eqH) e salva.
//   Se a aba Ficha ilustrada estiver aberta, ela também é redesenhada.
function calc(){
 c.nivel=Math.max(1,Math.min(20,Math.floor(+c.nivel)||1));
 const R=RACAS[c.raca],K=CLASSES[c.classe],L=+c.nivel||1,pb=2+Math.floor((L-1)/4),fin=c.base.map((v,i)=>(+v||0)+(+c.bonus[i]||0)),M=fin.map(mod);
 fin.forEach((v,i)=>{$('#t'+i).textContent=v;$('#m'+i).textContent=sg(M[i])});
 let av='';
 if(c.modo=='Compra de pontos'){const ok=c.base.every(v=>v>=8&&v<=15),pts=c.base.reduce((s,v)=>s+(COST[v]??99),0);av=!ok?'Compra de pontos: valores base devem ficar entre 8 e 15.':pts>27?`Você usou ${pts} de 27 pontos (${pts-27} a mais). Use o − para ajustar.`:`Pontos usados: ${pts} de 27 · restam ${27-pts}`}
 else if(c.modo=='Conjunto padrão'){const a=[...c.base].sort((x,y)=>y-x).join();av=a=='15,14,13,12,10,8'?'':'Conjunto padrão: use 15, 14, 13, 12, 10 e 8, um em cada atributo.'}
 else av='Modo livre: combine os valores com o seu Mestre (4d6 descartando o menor, por exemplo).';
 $('#aviso').textContent=av;
 const hp=K[0]+M[2]+(L-1)*(Math.floor(K[0]/2)+1+M[2])+(c.sub=='Linhagem Dracônica'?L:0);
 const sav=AB.map((a,i)=>`<span data-s="${i}" class="${c.saves.includes(i)?'p':''}">${a} ${sg(M[i]+(c.saves.includes(i)?pb:0))}</span>`).join('');
 const sk=PER.map(([n,i],j)=>`<span data-k="${j}" class="${PS(j)?'p':''}">${n} (${AB[i]}) ${sg(M[i]+(PS(j)?pb:0))}</span>`).join('');
 const pp=10+M[4]+(PS(13)?pb:0);
 $('#out').innerHTML=`<div class="idl">${emblema(c.classe,'46px')}<div><b>${c.nome||'Sem nome'}</b>, ${c.raca} ${c.classe} de nível ${L}<br>Proficiência ${sg(pb)} · Iniciativa ${sg(M[1])} · Deslocamento ${R[1]} · Dado de vida d${K[0]} · PV ${hp} (nível 1 no máximo, depois a média) · Percepção passiva ${pp}${bgInfo()}</div></div>
 ${cls(M,pb,L)}<h2>Testes de resistência</h2><div class="sk">${sav}</div><h2>Perícias (toque para marcar proficiência)</h2><div class="sk">${sk}</div>`;
 eqH(M,pb,fin);salvaC();selTxt();if($('#f').classList.contains('on'))fichaR();
}
// ▸ Daqui até as Magias: sub-raças, perícias do antecedente, traços, proficiências e equipamento.
// --- Raças, antecedentes e equipamento ---
// ▸ SUB-RAÇAS: raça → sub-raça → bônus de atributo extra. Ex.: Alto Elfo = +1 INT, somado ao +2 DES do Elfo.
const SUBR={'Anão':{'Anão da Colina':[0,0,0,0,1,0],'Anão da Montanha':[2,0,0,0,0,0]},Elfo:{'Alto Elfo':[0,0,0,1,0,0],'Elfo da Floresta':[0,0,0,0,1,0],'Drow':[0,0,0,0,0,1]},Halfling:{'Pés Leves':[0,0,0,0,0,1],Robusto:[0,0,1,0,0,0]},Gnomo:{'Gnomo da Floresta':[0,1,0,0,0,0],'Gnomo das Rochas':[0,0,1,0,0,0]}};
// ▸ Perícias dadas pelo antecedente escolhido (lidas do texto do livro) e PS(j): a perícia j é proficiente? (marcada à mão ou vinda do antecedente).
const bgSk=()=>{const b=BG.find(x=>x.n==c.ante);return b?b.per.split(/,\s*/).map(s=>PER.findIndex(p=>p[0]==s.trim())).filter(i=>i>=0):[]};
const PS=j=>c.per.includes(j)||bgSk().includes(j);
// ▸ Texto de traços, característica do antecedente e proficiências de classe mostrado abaixo do resumo.
const bgInfo=()=>tracos()+bgInfoB();const bgInfoB=()=>{const b=BG.find(x=>x.n==c.ante);return b?`<br>Antecedente ${b.n}: ${b.fer?'ferramentas: '+b.fer+'. ':''}${b.idi?'idiomas: '+b.idi+'.':''}`:''};
// ▸ PROFICIÊNCIA COM ARMA: a classe domina a categoria (simples/marcial) ou aquela arma específica? Usa PROF_CL (arquivo 01d). Sem proficiência, o ataque não soma o bônus.
const wProf=(k,W)=>{const p=PROF_CL[k];if(!p)return true;return p.w.includes(/simples/.test(W.c)?'simples':'marcial')||p.n.some(x=>norm(x)==norm(W.n)||(norm(x)=='besta leve'&&norm(W.n)=='beste leve'))};
// ▸ Monta o texto "Traços de raça (página), Característica do antecedente e Proficiências de classe". Usa RACA_TR, SUB_TR, BG_CAR e PROF_CL (arquivo 01d).
const tracos=()=>{const t=(RACA_TR[c.raca]||[]).concat(c.sr&&SUB_TR[c.sr]||[]),b=BG_CAR[c.ante],p=PROF_CL[c.classe];return `<br><b>Traços de raça</b>${RACA_PG[c.raca]?' (LJ p. '+RACA_PG[c.raca]+')':''}: ${t.join(', ')||'apenas os básicos (veja o livro)'}`+(b?`<br><b>Característica do antecedente:</b> ${b}`:'')+(p?`<br><b>Proficiências de classe:</b> armaduras ${p.at}; armas ${p.wt}; ferramentas ${p.ft}`:'')};
// ▸ EQUIPAMENTO. Calcula a CA (armadura + DES limitado, escudo +2, ou fórmula sem armadura de Bárbaro/Monge/Dracônico), avisa se falta Força,
//   se há desvantagem em Furtividade ou falta proficiência, e lista as armas com bônus de ataque e dano (FOR, DES ou o maior se tem Acuidade).
function eqH(M,pb,fin){
 const k=c.classe,a=ARM.find(x=>x.n==c.arm&&x.t!='escudo');let ca=(c.sub=='Linhagem Dracônica'?13:10)+M[1]+(k=='Bárbaro'?M[2]:k=='Monge'?M[4]:0),av=[];
 if(a){const mx=/máx\. \+(\d)/.exec(a.ca);ca=parseInt(a.ca)+(/Des/.test(a.ca)?(mx?Math.min(M[1],+mx[1]):M[1]):0);const f=/\d+/.exec(a.f);if(f&&fin[0]<+f[0])av.push(`falta Força ${f[0]} (deslocamento −3 m)`);if(a.fu)av.push('desvantagem em Furtividade');if(!(PROF_CL[k]||{a:[]}).a.includes(a.t))av.push('sem proficiência na armadura (desvantagem em FOR/DES e ataques; não conjura)')}
 if(c.esc&&!(PROF_CL[k]||{a:[]}).a.includes('escudo'))av.push('sem proficiência em escudos')
 if(c.esc)ca+=2;
 const ws=(c.wp||[]).map((n,i)=>{const W=ARMAS.find(x=>x.n==n);if(!W)return'';const rg=/distância/.test(W.c),am=rg?M[1]:/Acuidade/.test(W.pr_)?Math.max(M[0],M[1]):M[0],dm=W.dm?W.dm.split(' ')[0]+(am?sg(am):'')+' '+W.dm.split(' ').slice(1).join(' '):'—';const pw=wProf(k,W);return `<br>${armaIcone(W.n,'20px')}${W.n}: ataque ${sg(am+(pw?pb:0))}${pw?'':' (sem proficiência)'} · dano ${dm} · ${W.pr_} <button class="b o np" data-wx="${i}">✕</button>`}).join('');
 CAv=ca;$('#eq').innerHTML=`<b>CA ${ca}</b> (${a?a.n:'sem armadura'}${c.esc?' + escudo':''})${av.length?' · <span class="warn">'+av.join(', ')+'</span>':''}${ws}<br><span class="s">Armas sem proficiência não somam o bônus de proficiência.</span>`}
// ▸ ABA MAGIAS: busca nas 361 magias do Livro do Jogador e escolha das magias da ficha (guardadas em c.mag como posições da lista SP).
// ---------- Magias ----------
// ▸ Desenha uma magia na lista (nível, escola, tempo, alcance, componentes, duração, classes, página do livro) com o botão de adicionar/remover.
function row(x){return `<div class="box"><b>${x.n}</b> · ${x.nv?x.nv+'º nível':'truque'} de ${x.es}${x.r?' (ritual)':''}${x.cc?' · concentração':''}<br>${x.tc} · ${x.al} · ${x.c} · ${x.d}<br><i>${x.cl.join(', ')}</i> · LJ p. ${x.p} <button class="b o np" data-ms="${SP.indexOf(x)}">${(c.mag||[]).includes(SP.indexOf(x))?'Remover da ficha':'Adicionar à ficha'}</button></div>`}
// ▸ Desenha os filtros da aba Magias (busca, classe, nível, escola, rituais, concentração).
function drawS(){
 $('#s').innerHTML=`<div class="g"><label>Buscar<input id="fq"></label><label>Classe<select id="fc"><option value="">Todas</option>${['bardo','bruxo','clérigo','druida','feiticeiro','mago','paladino','patrulheiro'].map(x=>`<option>${x}</option>`).join('')}</select></label><label>Nível<select id="fn"><option value="">Todos</option>${[0,1,2,3,4,5,6,7,8,9].map(x=>`<option value="${x}">${x?x+'º':'Truque'}</option>`).join('')}</select></label><label>Escola<select id="fe"><option value="">Todas</option>${[...new Set(SP.map(x=>x.es))].map(x=>`<option>${x}</option>`).join('')}</select></label><label><input type="checkbox" id="fr" style="width:auto"> Só rituais</label><label><input type="checkbox" id="fk" style="width:auto"> Só concentração</label></div><p class="s">Dados de cada magia do Livro do Jogador; para o texto completo, veja a página indicada (LJ p.).</p><div id="fm" class="box"></div><div id="fl"></div>`;listS()}
// ▸ Aplica os filtros e mostra até 50 magias. O restante aparece ao refinar a busca.
function listS(){
 const q=norm($('#fq').value),fc=$('#fc').value,fn=$('#fn').value,fe=$('#fe').value,r=$('#fr').checked,k=$('#fk').checked;
 const f=SP.filter(x=>(!q||norm(x.n).includes(q))&&(!fc||x.cl.includes(fc))&&(fn===''||x.nv==fn)&&(!fe||x.es==fe)&&(!r||x.r)&&(!k||x.cc));
 $('#fl').innerHTML=`<p class="s">${f.length} magia(s)${f.length>50?' (mostrando 50; refine o filtro)':''}</p>`+f.slice(0,50).map(row).join('');mine()}
// ▸ Resumo das magias escolhidas para a ficha, ao lado do que a classe e o nível permitem (CD, truques, espaços).
function mine(){
 const m=(c.mag||[]).map(i=>SP[i]).sort((a,b)=>a.nv-b.nv),S=CASTER[c.classe],f=c.base.map((v,i)=>(+v||0)+(+c.bonus[i]||0)),L=+c.nivel||1,pb=2+Math.floor((L-1)/4);
 $('#fm').innerHTML=`<b>Magias da ficha</b> (${c.classe}, nível ${L})${S?`<br>${conj(c.classe,L,mod(f[S.a]),pb).join(' · ')}`:''}<br>`+(m.length?m.map(x=>`${x.nv?x.nv+'º':'T'} ${x.n}`).join(' · '):'nenhuma escolhida ainda')}
// ▸ CAv guarda a CA calculada por eqH, para a ficha ilustrada usar o mesmo número.
let CAv=0;
// ▸ FICHA ILUSTRADA. As duas páginas do PDF viram imagem de fundo (02-dados-imagens.js) e os valores são colocados por cima em coordenadas
//   de uma folha de 924 × 1308. T(x,y,texto) coloca um texto naquele ponto. Se quiser mover um valor na ficha, mude o x e o y na chamada T correspondente.
// ---------- ficha ilustrada ----------
// ▸ Converte coordenadas da folha (924 × 1308) em porcentagem, para a ficha funcionar em qualquer tamanho de tela.
const FW=924,FH=1308,fp=(x,y)=>`left:${(x/FW*100).toFixed(2)}%;top:${(y/FH*100).toFixed(2)}%`;
// ▸ Escreve um texto na ficha: T(x, y, texto, estilo, "l" para alinhar à esquerda).
const T=(x,y,t,s='',cl='')=>`<span class="f ${cl}" style="${fp(x,y)};${s}">${t}</span>`;
// ▸ Ordem das 18 perícias na folha ilustrada (difere da ordem de PER; "Performance" do PDF é a nossa "Atuação").
// ▸ EF(x, y, classe, tamanho): coloca a medalha do emblema na folha ilustrada, centrada no ponto (x, y).
const EF=(x,y,k,t)=>`<span class="f" style="${fp(x,y)}">${emblema(k,t)}</span>`;
const SH=['Acrobacia','Adestrar Animais','Arcanismo','Atletismo','Enganação','Furtividade','História','Intimidação','Intuição','Investigação','Medicina','Natureza','Percepção','Atuação','Persuasão','Prestidigitação','Religião','Sobrevivência'];
// ▸ Espaços de magia do personagem, considerando classe completa, meio-conjurador, Bruxo (pacto) e subclasses de um terço.
function slotsOf(){const k=c.classe,L=+c.nivel||1,S=CASTER[k];
 if((k=='Guerreiro'&&c.sub=='Cavaleiro Arcano'||k=='Ladino'&&c.sub=='Trapaceiro Arcano')&&L>=3)return{a:3,s:FULL[Math.ceil(L/3)-1]};
 if(!S)return null;if(S.t=='f')return{a:S.a,s:FULL[L-1]};if(S.t=='h')return{a:S.a,s:L<2?[]:FULL[Math.ceil(L/2)-1]};
 const lv=Math.min(5,Math.ceil(L/2)),s=Array(lv).fill(0);s[lv-1]=L>=17?4:L>=11?3:L>=2?2:1;return{a:S.a,s}}
// ▸ Desenha a ficha ilustrada. Página 1: nome, atributos, CA, PV, resistências, perícias, armas, itens e o painel de habilidades.
//   Página 2: habilidade de conjuração, CD, ataque e as magias escolhidas nas caixas de cada nível. Vida atual, moedas, equipamento e itens são editáveis (data-f).
function fichaR(){
 if(c.modelo&&c.modelo!='ist'&&FM_LAY[c.modelo]){fmRender();return}   // modelos A, B, C e D (arquivo 04b); 'ist' = a ficha ilustrada abaixo
 const L=+c.nivel||1,pb=2+Math.floor((L-1)/4),F=c.base.map((v,i)=>(+v||0)+(+c.bonus[i]||0)),M=F.map(mod),K=CLASSES[c.classe],hp=K[0]+M[2]+(L-1)*(Math.floor(K[0]/2)+1+M[2])+(c.sub=='Linhagem Dracônica'?L:0);
 let a='';const B='font-weight:700;';
 a+=EF(79,98,c.classe,'4.8cqw')+T(122,96,c.nome||'Sem nome',B+'font-size:'+((c.nome||'').length>15?'2.3':'2.9')+'cqw','l');
 [[410,71,c.classe+(c.sub?' ('+c.sub+')':'')],[588,71,c.ante||''],[740,71,c.jog||''],[410,115,c.raca+(c.sr?' ('+c.sr+')':'')],[588,115,c.tend||''],[740,115,L]].forEach(([x,y,t])=>a+=T(x,y,t,'font-size:1.35cqw;'+B,'l'));
 const oy=[625,747,870,992,1112,1233];
 F.forEach((v,i)=>{a+=T(80,oy[i]-39,sg(M[i]),B+'font-size:3.6cqw')+T(80,oy[i],v,B+'font-size:2.2cqw')});
 a+=T(357,556,CAv,B+'font-size:4cqw')+T(445,544,sg(M[1]),B+'font-size:2.2cqw')+T(445,584,RACAS[c.raca][1],B+'font-size:1.6cqw')+T(160,598,sg(pb),B+'font-size:3cqw');
 a+=T(835,527,hp,B+'font-size:2cqw')+`<input class="f" data-f="hpa" value="${c.hpa??hp}" style="${fp(765,574)};width:22%;font-size:4.4cqw">`;
 [657,680,703,727,750,773].forEach((y,i)=>{const p=c.saves.includes(i);a+=T(153,y,p?'●':'','font-size:1.5cqw')+T(176,y,sg(M[i]+(p?pb:0)),'font-size:1.45cqw','l')});
 SH.forEach((n,r)=>{const j=PER.findIndex(p=>p[0]==n),y=851+r*23,p=PS(j);a+=T(153,y,p?'●':'','font-size:1.5cqw')+T(176,y,sg(M[PER[j][1]]+(p?pb:0)),'font-size:1.45cqw','l')});
 (c.wp||[]).slice(0,3).forEach((n,i)=>{const W=ARMAS.find(x=>x.n==n);if(!W)return;const y=656+i*35,rg=/distância/.test(W.c),am=rg?M[1]:/Acuidade/.test(W.pr_)?Math.max(M[0],M[1]):M[0];
  a+=`<span class="f" style="${fp(352,y)}">${armaIcone(W.n,'2.5cqw')}</span>`+T(366,y,W.n,'font-size:'+(W.n.length>12?'1cqw':'1.15cqw'),'l')+T(470,y,sg(am+pb),'font-size:1.45cqw')+T(550,y,(W.dm?W.dm.split(' ')[0]+(am?sg(am):'')+' '+W.dm.split(' ').slice(1).join(' '):'—'),'font-size:1.2cqw')});
 a+=`<textarea class="f" data-f="eqt" style="left:37.3%;top:57.8%;width:27.6%;height:12.9%">${c.eqt??((c.arm||'')+(c.esc?(c.arm?', ':'')+'Escudo':''))}</textarea>`;
 ['pc','pp','po','pl'].forEach((k,i)=>a+=`<input class="f" data-f="coin.${k}" value="${(c.coin||{})[k]??''}" style="${fp(371,1010+i*44)};width:6%;font-size:1.5cqw">`);
 a+=`<textarea class="f" data-f="itens" style="left:45.5%;top:75%;width:19.5%;height:20.1%">${c.itens||''}</textarea>`;
 a+=`<div class="hb" style="left:69.3%;top:49.2%;width:26.2%;height:45.9%">${tracos().replace(/^<br>/,'')}${cls(M,pb,L)}</div>`;
 const S=slotsOf(),mg=(c.mag||[]).map(i=>SP[i]);let b='';
 b+=EF(79,100,c.classe,'4.8cqw')+T(122,100,(c.nome?c.nome+' · ':'')+c.classe,B+'font-size:1.9cqw','l');
 if(S){b+=T(482,98,AB[S.a],B+'font-size:3cqw')+T(640,98,8+pb+M[S.a],B+'font-size:3.6cqw')+T(800,98,sg(pb+M[S.a]),B+'font-size:3.6cqw')}
 const G=[[0,35,0,290,24,8],[1,35,530,578,24,12],[2,35,920,966,24,12],[3,330,243,288,23.6,13],[4,330,628,672,23.6,13],[5,330,1018,1060,23.6,9],[6,625,243,288,23.6,10],[7,625,530,575,23.6,8],[8,625,825,868,23.6,7],[9,625,1062,1105,23.6,7]];
 G.forEach(([n,x0,hy,y0,st,mx])=>{const l=mg.filter(s=>s.nv==n);
  if(n){b+=T(x0+65,hy,l.length||'',B+'font-size:1.8cqw')+T(x0+185,hy,S&&S.s[n-1]||'',B+'font-size:1.8cqw')}
  l.slice(0,mx).forEach((s,i)=>{if(n)b+=T(x0+(x0<100?3:x0<400?6:5),y0+i*st,'●','font-size:1cqw');else b+=T(42,y0+i*st,'•','font-size:1.2cqw');b+=T(x0+14,y0+i*st,s.n,'font-size:1.4cqw','l')})});
 $('#f').innerHTML=`<div class="np">${fmSel()}<button class="b" onclick="print()">Imprimir ficha</button><span class="s"> Os valores vêm da aba Personagem; vida atual, moedas, itens e equipamento podem ser editados aqui.</span></div><div class="fh"><img src="${IMG[0]}" alt="Ficha de personagem, página 1">${a}</div><div class="fh"><img src="${IMG[1]}" alt="Ficha de personagem, página 2: magias">${b}</div>`;hbAjusta()}
// ▸ EVENTOS. Em vez de um ouvinte por botão, há um só para a página inteira: ele descobre pelo atributo data-* de qual botão veio o clique.
// --- Eventos do Jogador ---
// ▸ ENTRADA DE DADOS: campo com data-p altera o personagem e recalcula; com data-r (raça, classe, subclasse, antecedente) redesenha a aba; com data-f só salva.
document.addEventListener('input',e=>{const t=e.target;
 if(t.dataset.p){setP(c,t.dataset.p,t.type=='number'?+t.value:t.type=='checkbox'?t.checked:t.value);if(t.dataset.r){if(t.dataset.p=='raca'){c.bonus=[...RACAS[c.raca][0]];c.sr=''}if(t.dataset.p=='sr')c.bonus=RACAS[c.raca][0].map((v,i)=>v+((SUBR[c.raca]||{})[c.sr]||[0,0,0,0,0,0])[i]);if(t.dataset.p=='classe'){c.saves=[...CLASSES[c.classe][1]];c.sub=''}if(t.dataset.p=='modo'&&c.modo=='Compra de pontos')c.base=[8,8,8,8,8,8];drawC()}else calc()}
 const f=t.dataset&&t.dataset.f;if(f){setP(c,f,t.value);salvaC()}
 if(/^f[a-z]$/.test(t.id||''))listS()});
// ▸ CLIQUES: ações de personagens salvos (data-pa), compra de pontos (data-pt), marcar resistência/perícia (data-s, data-k),
//   sugestão de perguntas, adicionar/remover magia (data-ms) e adicionar/remover arma (wadd, data-wx).
document.addEventListener('click',e=>{const t=e.target.closest('[data-pa],[data-pt],[data-s],[data-k],#ideia,[data-ms],#wadd,[data-wx]');if(!t)return;
 const tg=(a,v)=>{const i=a.indexOf(v);i<0?a.push(v):a.splice(i,1)};
 if(t.dataset.pa!==undefined)pAcao(t);
 else if(t.dataset.pt!==undefined){const i=+t.dataset.pt,d=+t.dataset.d,v=+c.base[i],nv=v+d,tot=c.base.reduce((s,x)=>s+(COST[x]??0),0);
  if((d<0&&nv>=8)||(d>0&&nv<=15&&tot-(COST[v]??0)+COST[nv]<=27)){c.base[i]=nv;drawC()}}
 else if(t.dataset.s!==undefined){tg(c.saves,+t.dataset.s);calc()}
 else if(t.dataset.k!==undefined){tg(c.per,+t.dataset.k);calc()}
 else if(t.id=='ideia'){const p=$('#perg');p.hidden=false;p.innerHTML=[...PERG].sort(()=>Math.random()-.5).slice(0,3).map(q=>'• '+q).join('<br>')}
 else if(t.dataset.ms!==undefined){c.mag=c.mag||[];const i=+t.dataset.ms,j=c.mag.indexOf(i);j<0?c.mag.push(i):c.mag.splice(j,1);salvaC();listS()}
 else if(t.id=='wadd'){c.wp=c.wp||[];c.wp.push($('#wsel').value);calc()}
 else if(t.dataset.wx!==undefined){c.wp.splice(+t.dataset.wx,1);calc()}});
document.querySelector('nav [data-t="f"]').addEventListener('click',fichaR);

// ▸ PERSONAGENS SALVOS E BACKUP: trocar, criar, duplicar, excluir e restaurar personagens, agrupados por campanha.
// --- Personagens salvos e backup ---
// ▸ Atalho: o personagem (c) do item ativo.
const ativoC=()=>ativoE().c;
// ▸ Texto de cada personagem na lista: nome (classe nível).
function pTexto(x){return `${esc(x.c.nome||'Sem nome')} (${esc(x.c.classe)} ${x.c.nivel})`}
// ▸ Atualiza o nome na lista suspensa enquanto você digita, sem redesenhar.
function selTxt(){const s=$('#pls');if(!s)return;const o=s.options[s.selectedIndex];if(o)o.innerHTML=pTexto(ativoE())}
// ▸ Barra do topo da aba Personagem: escolher o personagem, a campanha dele, criar/duplicar/excluir e o backup em texto ou arquivo.
function barP(){const e=ativoE(),camps=[...new Set(R.lista.map(x=>x.camp||'Sem campanha'))];
 return `<div class="box np"><div class="g"><label>Personagem salvo<select id="pls">${camps.map(k=>`<optgroup label="${esc(k)}">${R.lista.filter(x=>(x.camp||'Sem campanha')==k).map(x=>`<option value="${x.id}"${x.id==R.ativo?' selected':''}>${pTexto(x)}</option>`).join('')}</optgroup>`).join('')}</select></label><label>Campanha deste personagem<input id="pcp" value="${esc(e.camp||'')}"></label></div>
 <button class="b o" data-pa="novo">Novo personagem</button><button class="b o" data-pa="dup">Duplicar</button><button class="b o" data-pa="del">Excluir</button>
 <details id="pdt"><summary>Backup dos personagens</summary><button class="b o" data-pa="arq">Salvar em arquivo</button> <label style="display:inline-block">Restaurar de arquivo <input type="file" id="pif" accept=".json,application/json" style="width:auto"></label>
 <p class="s">Ou copie o texto abaixo para guardar em outro lugar, e cole para restaurar:</p><textarea id="pbk" placeholder="O texto do backup aparece aqui"></textarea><button class="b o" data-pa="gera">Gerar texto</button><button class="b o" data-pa="imp">Importar texto</button><p id="pmsg" class="s"></p></details></div>`}
// ▸ Troca de personagem: salva o atual, abre o outro e redesenha a ficha, as magias e a ficha ilustrada.
function pTroca(msg){salvaC();c=ativoC();drawC();drawS();if($('#f').classList.contains('on'))fichaR();if(msg){$('#pdt').open=true;$('#pmsg').textContent=msg}}
// ▸ Guarda se o botão Excluir já foi clicado uma vez (exige confirmação com um segundo clique).
let pPend='';
// ▸ Executa novo, duplicar, excluir, gerar texto de backup, importar e salvar em arquivo.
function pAcao(t){const a=t.dataset.pa,e=ativoE();
 if(a=='novo'){const n={id:nid(),camp:e.camp,c:cPadrao()};R.lista.push(n);R.ativo=n.id;pTroca()}
 else if(a=='dup'){const n={id:nid(),camp:e.camp,c:JSON.parse(JSON.stringify(e.c))};n.c.nome=(n.c.nome||'Sem nome')+' (cópia)';R.lista.push(n);R.ativo=n.id;pTroca()}
 else if(a=='del'){if(pPend!='del'){pPend='del';const o=t.textContent;t.textContent='Clique de novo para excluir';setTimeout(()=>{pPend='';t.textContent=o},4000);return}
  pPend='';const i=R.lista.indexOf(e);R.lista.splice(i,1);if(!R.lista.length)R.lista.push({id:nid(),camp:e.camp,c:cPadrao()});R.ativo=R.lista[Math.max(0,i-1)].id;pTroca()}
 else if(a=='gera'){$('#pbk').value=JSON.stringify({dndmesa:1,pers:R})}
 else if(a=='imp')pMerge($('#pbk').value)
 else if(a=='arq')pArq()}
// ▸ Importa um backup: ADICIONA os personagens do arquivo aos que já existem (não apaga nada).
function pMerge(txt){try{const o=JSON.parse(txt),L=(o.pers&&o.pers.lista)||o.lista||[];let n=0;
  L.forEach(x=>{if(x&&x.c&&x.c.classe&&Array.isArray(x.c.base)){R.lista.push({id:nid(),camp:x.camp||'Importados',c:x.c});n++}});
  if(!n)throw 0;R.ativo=R.lista[R.lista.length-1].id;pTroca(`${n} personagem(ns) importado(s). Os que você já tinha continuam aí.`)}
 catch(e){const m=$('#pmsg');if(m){$('#pdt').open=true;m.textContent='Não consegui ler esse backup.'}}}
// ▸ Salva o backup dos personagens em arquivo JSON: usa o download do claude.ai quando existe e, senão (navegador comum ou aplicativo Android), o download normal do navegador.
async function pArq(){const m=$('#pmsg'),j=JSON.stringify({dndmesa:1,pers:R},null,1);
  try{const d=window.claude&&await claude.use('downloads');if(d){await d.save({filename:'personagens-dnd.json',data:j});m.textContent='Backup salvo.';return}}
  catch(e){if(e&&e.code=='declined'){m.textContent='Você cancelou o download.';return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([j],{type:'application/json'}));a.download='personagens-dnd.json';document.body.appendChild(a);a.click();a.remove();m.textContent='Backup gerado. Se o download não começar, use o texto de backup.'}
// ▸ Lista suspensa de personagens, campo de campanha e escolha do arquivo de backup.
document.addEventListener('change',e=>{const t=e.target;
 if(t.id=='pls'){R.ativo=t.value;pTroca()}
 else if(t.id=='pcp'){ativoE().camp=t.value.trim();pTroca()}
 else if(t.id=='pif'&&t.files[0]){const r=new FileReader();r.onload=()=>pMerge(r.result);r.readAsText(t.files[0])}});
// ▸ Painel de habilidades da ficha: se o texto passar da caixa, diminui a letra para caber (classe ap).
const hbAjusta=()=>{const h=document.querySelector('.hb');if(h){h.classList.remove('ap');if(h.scrollHeight>h.clientHeight+2)h.classList.add('ap')}};
// ▸ Botões − e + do nível: mudam 1 por vez, sem passar de 1 nem de 20, e recalculam a ficha (classe, subclasse, PV, magias...).
document.addEventListener('click',e=>{const t=e.target.closest('[data-nv]');if(!t)return;
 c.nivel=Math.max(1,Math.min(20,(Math.floor(+c.nivel)||1)+(+t.dataset.nv)));
 const i=document.querySelector('[data-p="nivel"]');if(i)i.value=c.nivel;
 calc();if($('#fm'))mine();});

