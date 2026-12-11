# Mesa de D&D 5e: guia do código

Este guia explica **para que serve cada parte** e **como o programa funciona**. Dentro de cada arquivo, os trechos marcados com `▸` são comentários que explicam o que vem logo abaixo; eles não mudam nada no funcionamento.

## Como montar a página

    python3 mesa-dnd-src/build.py     # junta tudo e gera mesa-dnd.html

O `build.py` pega o molde `pagina.html`, coloca o CSS no lugar de `{{ESTILO}}` e todos os arquivos de `js/` (em ordem alfabética) no lugar de `{{SCRIPTS}}`. O resultado é **um único arquivo** que abre no navegador ou pode ser publicado. Nunca edite `mesa-dnd.html` direto: ele é refeito a cada build.

## Para que serve cada arquivo

| Arquivo | Para que serve |
|---|---|
| `pagina.html` | O esqueleto: tela inicial, a barra de abas e uma `section` vazia para cada aba |
| `estilo.css` | Cores, tamanhos, modo escuro, impressão e o visual da ficha ilustrada |
| `js/00-lib-jspdf.js` | Biblioteca de terceiros que gera PDF (usada no PDF da campanha). Não editar |
| `js/01-dados-livros.js` | Dados dos livros: 361 magias, armas, armaduras, antecedentes, 277 itens mágicos |
| `js/01b-dados-monstros.js` | 428 monstros do Manual dos Monstros (números de combate e nomes de traços) |
| `js/01c-dados-ambientes.js` | Quais monstros aparecem em cada ambiente (para sortear encontros) |
| `js/01d-dados-regras.js` | Nomes dos traços de raça, característica de cada antecedente, proficiências de classe |
| `js/01e-dados-emblemas.js` | Emblemas das 12 classes e ícones dos 14 tipos de arma (desenhos SVG) e as funções `emblema()` e `armaIcone()` |
| `js/02-dados-imagens.js` | As duas páginas da ficha ilustrada como imagem (base64) |
| `js/03-comum.js` | Ferramentas pequenas usadas por todos: ler/salvar, modificador, tabelas de conjuração |
| `js/04-jogador.js` | **Jogador**: ficha, raças, classes, subclasses, equipamento, magias, ficha ilustrada, personagens salvos |
| `js/04b-modelos-ficha.js` | **Modelos de ficha A, B, C e D** (páginas A4 em HTML/CSS preenchidas com os dados do personagem), a lista de escolha do modelo e a folha de magias |
| `js/05-mestre.js` | **Mestre**: criador de monstros (ND automático), mapa desenhado, itens mágicos |
| `js/05b-mestre-mapa-imagem.js` | Mapa por imagem: grade, medição em metros, fichas e névoa de guerra |
| `js/05c-mestre-campanha.js` | Campanhas, diário de sessões, PDF e backup |
| `js/05d-mestre-manual.js` | Catálogo do Manual dos Monstros |
| `js/05e-mestre-encontros.js` | Sorteador de encontros pelas regras do Guia do Mestre |
| `js/05f-mestre-tela-jogadores.js` | Tela dos jogadores (outra janela, só o mapa) |
| `js/06-navegacao.js` | Escolha de Jogador/Mestre e troca de abas |
| `js/07-inicio.js` | Desenha todas as abas ao abrir. É o último a carregar |
| `js/08-dados.js` | **Rolador de dados 3D** (aba Dados e botão flutuante): sorteio justo, expressões como `2d6+3`, vantagem/desvantagem, histórico e rolagens prontas da ficha |

**A ordem dos nomes é a ordem de carregamento.** Por isso os dados (`01`, `02`) vêm antes das regras (`03`, `04`...) e o início (`07`) vem por último.

## A ideia central (vale para o programa todo)

1. **Os dados ficam em objetos simples.** O personagem aberto é `c`, o monstro aberto é `m`, a campanha ativa é `CAMPA()`.
2. **Cada aba tem uma função `draw...`** que monta o HTML (por exemplo `drawC` para o Personagem) e uma função de cálculo (`calc`, `calcM`) que só atualiza os resultados.
3. **Cada campo da tela guarda onde vai o valor**, com um atributo `data-p="lore.hist"`. Um único ouvinte de digitação lê esse caminho e grava no objeto. Não há um código separado para cada campo.
4. **Cada botão tem um atributo `data-...`** (por exemplo `data-ms` para adicionar magia). Um único ouvinte de clique descobre qual botão foi apertado.
5. **Tudo é salvo automaticamente no aparelho** (`localStorage`; as imagens de mapa em `IndexedDB`). O backup em arquivo existe para guardar fora do aparelho.

## Onde mexer para...

| Quero... | Mexo em... |
|---|---|
| Acrescentar uma raça ou sub-raça | `RACAS` e `SUBR` em `04-jogador.js`; traços em `01d-dados-regras.js` |
| Mudar ou acrescentar um recurso de classe | função `cls()` em `04-jogador.js` |
| Acrescentar uma subclasse | tabela `SUB` em `04-jogador.js` |
| Mudar regras de conjuração | `CASTER`, `FULL` e `conj()` em `03-comum.js` |
| Mudar o cálculo do ND do monstro | `monCalc()` em `05-mestre.js` |
| Mudar as cores ou o visual | variáveis no topo de `estilo.css` |
| Mover um valor na ficha ilustrada | as chamadas `T(x, y, ...)` em `fichaR()` (`04-jogador.js`) |
| Trocar o desenho de um emblema ou de uma arma | `EMB` e `ARMAIC` em `01e-dados-emblemas.js` (e `ARMAMAP` para escolher qual ícone vale para cada arma) |
| Mudar a arrumação ou acrescentar um modelo de ficha | `FM_LAY` e as peças em `fmC()` (`04b-modelos-ficha.js`); o visual de cada modelo está em `estilo.css`, nas regras `.fm .t-a` a `.t-d` |
| Pedir uma rolagem de outro arquivo | `dadosRolar("2d6+3", "Dano")` (definida em `08-dados.js`) |
| Criar uma aba nova | botão no `nav` e `section` em `pagina.html`, função `draw...` no JS, chamada em `07-inicio.js` |

## O que fica salvo e onde

| Chave | O que guarda |
|---|---|
| `dnd_pers` | Todos os personagens e qual está aberto |
| `dnd_camps` | Campanhas: resumo, bestiário, diário e mapas |
| `dnd_m` | O monstro aberto no editor |
| `dnd_g` | O mapa desenhado (quadriculado) |
| `dnd_mm` | Modo do mapa (desenhar ou imagem) |
| IndexedDB `dndmesa` | As imagens dos mapas (grandes demais para o `localStorage`) |

## Os dados extraídos dos livros

Os arquivos `01*` foram **gerados por script** a partir dos PDFs. Não edite à mão. Eles guardam só números, nomes e a **página do livro**; o texto completo das magias, itens e características fica de propósito fora, só no livro. O formato de cada um está explicado nos comentários das primeiras linhas de cada arquivo.

## Conferência rápida depois de mexer

1. Rode `python3 mesa-dnd-src/build.py`.
2. Abra `mesa-dnd.html`, entre como Jogador e como Mestre e passe pelas abas.
3. Se uma aba ficar em branco, abra o console do navegador (F12): a mensagem de erro diz o arquivo e a linha.
