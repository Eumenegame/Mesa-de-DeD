# Mesa de D&D 5e

Ferramenta de apoio a **Dungeons & Dragons 5ª edição**, em português, para **jogadores e Mestre**. Funciona num único arquivo HTML (navegador) e como **aplicativo Android** (APK). Tudo roda no próprio aparelho: não há servidor, conta nem login, e os dados ficam salvos no navegador ou no aplicativo de quem usa.

> Projeto de uso pessoal e **não oficial**. *Dungeons & Dragons* é marca da Wizards of the Coast. Veja [Direitos autorais e dados dos livros](#direitos-autorais-e-dados-dos-livros).

---

## Sumário

1. [Recursos](#recursos)
2. [Como usar](#como-usar)
3. [Rolador de dados 3D](#rolador-de-dados-3d)
4. [Modelos de ficha](#modelos-de-ficha)
5. [Estrutura do projeto](#estrutura-do-projeto)
6. [Como montar a página e o APK](#como-montar-a-página-e-o-apk)
7. [Onde ficam os dados](#onde-ficam-os-dados)
8. [Direitos autorais e dados dos livros](#direitos-autorais-e-dados-dos-livros)
9. [Limitações conhecidas](#limitações-conhecidas)
10. [Histórico de versões](#histórico-de-versões)
11. [Documentação relacionada](#documentação-relacionada)

---

## Recursos

### Para o Jogador

- **Ficha de personagem calculada automaticamente:** atributos (compra de pontos, conjunto padrão ou livre), modificadores, bônus de proficiência, PV, CA, iniciativa, testes de resistência e as 18 perícias.
- **9 raças e suas sub-raças**, **12 classes** e **todas as subclasses do Livro do Jogador**, com as características liberadas pelo nível (recursos da classe, ataque extra, conjuração, espaços de magia).
- **Nível limitado de 1 a 20**, com botões − e + ao lado do campo.
- **Antecedentes** (13) que já marcam as perícias, mostram ferramentas e idiomas, e a característica do antecedente.
- **Equipamento:** armaduras, escudo e armas, com CA e bônus de ataque calculados. Avisa quando falta Força, quando há desvantagem em Furtividade e quando a classe **não tem proficiência** na armadura ou na arma.
- **Magias (361):** busca por nome, classe, nível, escola, rituais e concentração. Você escolhe as magias da ficha e vê o limite de truques, magias e espaços da sua classe e nível.
- **História do personagem:** campos de aparência, personalidade, ideais, vínculos, defeitos, história e objetivos, com perguntas sugeridas.
- **Vários personagens**, agrupados por campanha, com duplicar, excluir e **backup** (texto ou arquivo).
- **Emblema da classe e ícones de armas** que aparecem sozinhos conforme a escolha.
- **Fichas para imprimir:** a ficha ilustrada (fundo do PDF Istari) e **4 modelos** próprios (A Clássica, B Pergaminho, C Compacta, D Moderna).
- **Rolador de dados 3D** (veja abaixo), com rolagens prontas da ficha.

### Para o Mestre

- **Criador de monstros** com **ND automático** pelo método do Guia do Mestre, ataques por rodada e monstros conjuradores.
- **Manual dos Monstros:** catálogo de 428 monstros com filtros e cartão de estatísticas; dá para guardar na campanha ou abrir no editor.
- **Sorteador de encontros** por nível e número de personagens, dificuldade (Fácil a Mortal), ambiente e estilo (único, grupo, chefe com lacaios, misto), com os limites de XP e os multiplicadores do Guia do Mestre.
- **Mapas:**
  - **Desenhado** (quadriculado), com gerador de masmorra aleatória.
  - **A partir de imagem:** grade calibrável, medição em metros, fichas (peões), **névoa de guerra**, vários mapas e **andares**.
- **Tela dos jogadores:** uma segunda janela com só o mapa e a névoa, para projetar.
- **Campanhas** com resumo, **diário de sessões** (texto sem limite), bestiário próprio, **PDF** da campanha e **backup** com restauração.
- **Itens mágicos (277):** busca, filtros e sorteio.

### Geral

- Tema "pergaminho e couro" com **modo escuro** automático.
- Funciona **sem internet** (no aplicativo). Só as fontes dos títulos vêm da internet; sem conexão, o programa usa fontes parecidas.

---

## Como usar

### No navegador

Abra o arquivo `mesa-dnd.html` ou o link publicado: <https://claude.ai/artifact/EzvyShDopyYoqkwsWoXYbF>. Na tela inicial, escolha **Jogador** ou **Mestre**. As abas mudam conforme o papel escolhido.

### No celular ou tablet (aplicativo Android)

1. Passe o arquivo **`mesa-dnd.apk`** para o aparelho (WhatsApp, e-mail, Drive ou cabo USB) e toque nele.
2. Ative **"Permitir desta fonte"** quando o Android avisar que o app vem de fora da loja, e instale.
3. Abra **Mesa de D&D**.

Requisitos: Android 6.0 ou mais novo. Detalhes e solução de problemas em [`mesa-dnd-android/LEIA-ME-APK.md`](mesa-dnd-android/LEIA-ME-APK.md).

**Importante:** os dados do aplicativo e os do navegador são **separados**. Para levar um personagem ou uma campanha de um lado para o outro, use o **backup**. **Desinstalar o aplicativo apaga os dados dele**, então faça o backup antes.

### Imprimir

- **Navegador:** botão *Imprimir ficha* (aba Ficha ilustrada). Cada modelo sai em folhas A4.
- **Aplicativo:** o botão abre a impressão do Android, onde você escolhe a impressora ou **Salvar como PDF**.

---

## Rolador de dados 3D

Disponível na aba **Dados** (Jogador e Mestre) e num **botão flutuante** com um d20, em qualquer tela.

- Dados **d4, d6, d8, d10, d12, d20 e d100** (dois d10: dezenas e unidades), desenhados em 3D, que giram, quicam e param com a face do resultado voltada para você.
- **Sorteio justo:** o resultado é decidido antes (gerador aleatório do aparelho, sem viés) e a animação só o mostra.
- **Expressões:** `2d6+3`, `1d20+5 vant`, `1d20 desv`. Os botões d4 a d100 montam a expressão sozinhos. **Vantagem e desvantagem** valem para um único d20.
- **Crítico:** 20 natural acende um brilho dourado; 1 natural, vermelho.
- **Rolagens da ficha:** iniciativa, testes de atributo, resistências, perícias e ataques/danos das armas do personagem aberto, já com o bônus certo.
- **Histórico** das últimas 40 rolagens, com botão para rolar de novo, e cinco cores de dado.

---

## Modelos de ficha

Na aba **Ficha ilustrada** há uma lista **Modelo da ficha**, guardada **por personagem**:

| Modelo | Características |
|---|---|
| **Ilustrada (Istari)** | Fundo com a arte do PDF e os valores posicionados por cima |
| **A · Clássica** | Branca, linhas finas, pouca tinta |
| **B · Pergaminho** | Papel envelhecido, moldura dourada, títulos em Cinzel |
| **C · Compacta** | Tudo em uma página, inclusive um resumo de magias |
| **D · Moderna** | Cartões arredondados, faixa escura no topo, detalhes em dourado |

Os modelos A a D têm **2 páginas** (ficha e folha de magias; a segunda só aparece se o personagem conjura ou tem magias escolhidas) e mostram o **emblema da classe** e os **ícones das armas**. Vida atual, vida temporária, moedas, equipamento e itens são editáveis na própria ficha.

Prévias em PDF dos modelos: pasta [`modelos-de-ficha/`](modelos-de-ficha). Prévia dos emblemas e ícones: [`emblemas-e-armas/`](emblemas-e-armas).

---

## Estrutura do projeto

```
.
├── mesa-dnd.html               A página pronta (arquivo único, é o que se abre/publica)
├── mesa-dnd.apk                O aplicativo Android pronto para instalar
├── README.md                   Este arquivo
├── mesa-dnd-src/               Código-fonte da página
│   ├── pagina.html             Molde: tela inicial, abas e uma seção por aba
│   ├── estilo.css              Todo o visual (tema, modo escuro, impressão, modelos de ficha)
│   ├── build.py                Junta tudo em ../mesa-dnd.html
│   ├── LEIA-ME.md              Guia do código (para que serve cada arquivo, onde mexer)
│   └── js/                     Cada arquivo é um módulo; a ordem dos nomes é a ordem de carga
├── mesa-dnd-android/           Projeto do aplicativo Android
│   ├── src/…/MainActivity.java WebView + salvar arquivo, escolher arquivo e imprimir
│   ├── AndroidManifest.xml     Nome, versão e permissões
│   ├── res/                    Nome do app e ícones
│   ├── build.sh                Monta, compila e assina o APK
│   ├── mesa-dnd.keystore       Chave de assinatura (GUARDE este arquivo)
│   └── LEIA-ME-APK.md         Instalação, uso e atualização do aplicativo
├── modelos-de-ficha/           Prévias em PDF dos modelos A a D (e o gerador das prévias)
└── emblemas-e-armas/           Prévia dos emblemas e ícones (e o gerador)
```

### Módulos JavaScript (`mesa-dnd-src/js/`)

| Arquivo | Conteúdo |
|---|---|
| `00-lib-jspdf.js` | Biblioteca de terceiros que gera PDF (jsPDF) |
| `01-dados-livros.js` | 361 magias, 13 armaduras, 37 armas, 13 antecedentes, 277 itens mágicos |
| `01b-dados-monstros.js` | 428 monstros do Manual dos Monstros |
| `01c-dados-ambientes.js` | Monstros por ambiente (para o sorteador) |
| `01d-dados-regras.js` | Traços de raça, característica de antecedente, proficiências de classe |
| `01e-dados-emblemas.js` | Emblemas das 12 classes e ícones dos tipos de arma |
| `02-dados-imagens.js` | As páginas da ficha ilustrada em base64 |
| `03-comum.js` | Ferramentas compartilhadas (salvar/ler, modificadores, conjuração, limites de campos numéricos) |
| `04-jogador.js` | Ficha, raças, classes, subclasses, equipamento, magias, ficha ilustrada, personagens salvos |
| `04b-modelos-ficha.js` | Modelos de ficha A, B, C e D |
| `05-mestre.js` | Monstros (ND automático), mapa desenhado, itens mágicos |
| `05b-mestre-mapa-imagem.js` | Mapa por imagem, medição, fichas, névoa e andares |
| `05c-mestre-campanha.js` | Campanhas, diário, PDF e backup |
| `05d-mestre-manual.js` | Catálogo do Manual dos Monstros |
| `05e-mestre-encontros.js` | Sorteador de encontros |
| `05f-mestre-tela-jogadores.js` | Tela dos jogadores |
| `06-navegacao.js` | Tela inicial, papéis e abas |
| `07-inicio.js` | Desenho inicial das telas |
| `08-dados.js` | Rolador de dados 3D |

O código tem **comentários marcados com `▸`** explicando cada parte. O guia completo está em [`mesa-dnd-src/LEIA-ME.md`](mesa-dnd-src/LEIA-ME.md).

### A ideia central do código

- O personagem aberto é o objeto `c`; o monstro aberto é `m`; a campanha ativa vem de `CAMPA()`.
- Cada aba tem uma função `draw…` que monta o HTML e uma de cálculo (`calc`, `calcM`) que só atualiza os resultados.
- Cada campo tem um `data-p="caminho"`; um único ouvinte grava o valor no objeto. Cada botão tem um `data-…`; um único ouvinte de clique descobre qual foi apertado.
- Tudo é salvo automaticamente no aparelho.

---

## Como montar a página e o APK

**Página** (Python 3, sem dependências):

```bash
python3 mesa-dnd-src/build.py     # gera mesa-dnd.html
```

O `build.py` coloca o CSS e todos os arquivos de `js/` (em ordem alfabética) no molde `pagina.html`. **Nunca edite `mesa-dnd.html` direto:** ele é refeito a cada montagem.

**APK** (Ubuntu/Debian; precisa de Java e das ferramentas de build do Android):

```bash
sudo apt install openjdk-17-jdk-headless aapt apksigner zipalign dalvik-exchange android-sdk-platform-23
bash mesa-dnd-android/build.sh    # gera mesa-dnd-android/mesa-dnd.apk
```

- O script copia a página mais recente para dentro do aplicativo, empacota, compila (`javac --release 8`), converte para o formato do Android, alinha e assina.
- **Aumente `VERSAO_CODIGO` em `build.sh` a cada APK novo**, senão o Android recusa instalar por cima do anterior.
- **Guarde o `mesa-dnd.keystore`.** Atualizações só instalam por cima se forem assinadas com a mesma chave; sem ela, é preciso desinstalar (e os dados do app se perdem). A senha de uso pessoal está no `build.sh`.

**Ordem de trabalho típica:** editar os arquivos de `mesa-dnd-src/` → `build.py` → abrir `mesa-dnd.html` e testar → `build.sh` para o aplicativo.

---

## Onde ficam os dados

| Chave | Local | Conteúdo |
|---|---|---|
| `dnd_pers` | localStorage | Personagens e qual está aberto |
| `dnd_camps` | localStorage | Campanhas: resumo, bestiário, diário, mapas (fichas e névoa) |
| `dnd_m`, `dnd_g`, `dnd_mm` | localStorage | Monstro aberto, mapa desenhado e modo do mapa |
| `dnd_dados` | localStorage | Histórico, cor e expressão do rolador |
| `dnd_c`, `dnd_b`, `dnd_mapas`, `dnd_mi` | localStorage | Chaves antigas, lidas só para **migrar** dados de versões anteriores |
| `dndmesa` | IndexedDB | Imagens dos mapas (arquivos grandes) |

Nada sai do aparelho. O **backup** (texto ou arquivo `.json`) é a forma de guardar os dados fora dele.

---

## Direitos autorais e dados dos livros

- Os arquivos `01*` foram **gerados por script** a partir de PDFs do Livro do Jogador, do Guia do Mestre e do Manual dos Monstros (tradução da Biblioteca Élfica). Guardam **só nomes, números e a página do livro**: o texto completo das magias, itens e características **não** está no programa de propósito.
- As **subclasses** têm resumos próprios das regras, com os nomes tirados do livro.
- A **ficha ilustrada (Istari)** usa o PDF de ficha enviado, com arte de terceiros; ela fica embutida na página e no APK. Se você **compartilhar** o link ou o aplicativo, a arte vai junto. Os modelos A a D, os emblemas e os ícones são desenhos próprios.
- *Dungeons & Dragons* e os livros citados pertencem aos seus titulares. Este projeto **não é afiliado** a eles e é para **uso pessoal**.

---

## Limitações conhecidas

- **Subclasses:** os nomes das características foram lidos do livro, mas os níveis e efeitos foram escritos como resumo das regras da 5e. Só os conclaves do Patrulheiro foram conferidos linha a linha.
- **ND automático:** usa a posição na lista de NDs (0, 1/8, 1/4, 1/2, 1…), aproximação razoável do método do livro nos níveis fracionários.
- **Ainda não existem:** subir de nível passo a passo, multiclasse, talentos, Duergar e variantes de humano, e Inimigo Favorito/Destruição Divina nas características de classe.
- **Aplicativo Android:** foi compilado e verificado por dentro, mas **ainda não foi testado em um aparelho real**. A tela dos jogadores abre na mesma janela (não há segunda janela).
- **Rolador:** mostra até 12 dados por vez na mesa (o total conta todos); dados fora do padrão (como d3 ou d30) entram na conta, mas sem animação 3D.
- **Modelos de ficha:** textos muito longos de características podem ser cortados na caixa (o texto completo fica na aba Personagem). No celular, a página A4 aparece reduzida.
- **Fontes dos títulos** (Cinzel e Alegreya) vêm da internet; sem conexão, entram fontes de reserva.

---

## Histórico de versões

| Versão do app | O que mudou |
|---|---|
| 1.0 | Primeira versão: ficha, monstros, mapas, magias, itens, campanhas |
| 1.1 | Corrige o botão **Imprimir** no aplicativo |
| 1.2 | Backup de personagens em arquivo também no aplicativo; erro de digitação numa característica do Bruxo |
| 1.3 | **Rolador de dados 3D** (aba e botão flutuante) |
| 1.3.1 | O campo de dados começa vazio (antes vinha com `1d20`) |
| 1.3.2 | **Nível limitado a 20**, com botões − e + |
| 1.4 | **Emblemas de classe** e **ícones de armas** |
| 1.5 | **Quatro modelos de ficha** (A, B, C e D) |

---

## Documentação relacionada

- [`mesa-dnd-src/LEIA-ME.md`](mesa-dnd-src/LEIA-ME.md): guia do código, com a tabela "onde mexer para…".
- [`mesa-dnd-android/LEIA-ME-APK.md`](mesa-dnd-android/LEIA-ME-APK.md): instalação, diferenças do navegador e atualização do aplicativo.
- [**Relatório técnico detalhado**](https://claude.ai/artifact/4F11jRSpcprwXJduSTDXxm) (função por função), em documento editável. Ele foi escrito antes dos módulos de dados, emblemas e modelos de ficha, então **não os inclui**.
