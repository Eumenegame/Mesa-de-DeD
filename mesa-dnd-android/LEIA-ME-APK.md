# Mesa de D&D: aplicativo Android (APK)

## Como instalar no celular ou tablet
1. Passe o arquivo `mesa-dnd.apk` para o aparelho (WhatsApp, e-mail, Drive ou cabo USB) e toque nele.
2. O Android vai avisar que o app vem de fora da loja. Toque em **Configurações** e ative **Permitir desta fonte** (o nome muda um pouco conforme a marca). Depois volte e toque em **Instalar**.
3. Abra **Mesa de D&D** na lista de aplicativos.

Funciona no Android 6.0 ou mais novo. **Versão 1.5**: acrescenta os quatro modelos de ficha (1.5); antes, 1.4 trouxe os emblemas e ícones de armas; antes, 1.3 trouxe o rolador de dados 3D; antes, 1.1 corrigiu o botão Imprimir e 1.2 o backup de personagens. Se você já tinha uma versão anterior, instale esta por cima (os dados ficam).

## Como funciona
O aplicativo é uma janela de navegador (WebView) com o programa dentro do próprio arquivo, então **abre e funciona sem internet**. Só as fontes de título (Cinzel e Alegreya) vêm da internet; sem conexão, o programa usa fontes parecidas do aparelho.

## Importante: os dados do aplicativo são separados dos do navegador
Fichas, campanhas e mapas que você criou na página do claude.ai **não aparecem** no aplicativo, e vice-versa. Para levar um personagem de um lado para o outro, use o **Backup dos personagens** (aba Personagem) ou o **Backup** da campanha (aba Diário): salve o arquivo e importe do outro lado.

Se você **desinstalar** o aplicativo, os dados dele são apagados. Faça o backup antes.

## O que é diferente do navegador
- **Salvar arquivos** (backup, PDF): abre a janela "Salvar como" do Android para você escolher a pasta.
- **Importar arquivos e imagens de mapa:** abre o seletor de arquivos do Android.
- **Tela dos jogadores:** no navegador ela abre em outra janela; no aplicativo abre na mesma janela, e o botão Voltar traz de volta. Para projetar em uma TV, use o espelhamento de tela do aparelho.
- **Imprimir** (ficha, monstros, mapas): abre a impressão do Android, onde você escolhe a impressora ou **Salvar como PDF**. A ficha ilustrada sai em 2 folhas A4, uma para cada página.
- **Botão Voltar** do Android volta pelas abas do programa e só fecha o aplicativo no fim.

## Atualizar o aplicativo quando o programa mudar
O programa dentro do APK é uma cópia da página no momento da montagem. Quando houver mudanças:
1. Gere a página nova (`python3 mesa-dnd-src/build.py`).
2. Rode `bash mesa-dnd-android/build.sh` (precisa das ferramentas listadas no começo do `build.sh`).
3. Instale o novo `mesa-dnd.apk` por cima do antigo. **Os dados são mantidos**, porque o arquivo `mesa-dnd.keystore` (a chave de assinatura) é o mesmo.

**Guarde o arquivo `mesa-dnd.keystore`.** Se ele se perder, as próximas versões não instalam por cima e seria preciso desinstalar o aplicativo (perdendo os dados). A senha está dentro do `build.sh` e serve só para uso pessoal.

## Estrutura da pasta
| Arquivo | Para que serve |
|---|---|
| `AndroidManifest.xml` | Nome, versão, permissões e a tela principal do app |
| `src/br/mesadnd/app/MainActivity.java` | O código do aplicativo (comentado) |
| `res/` | Nome do app e ícones |
| `assets/index.html` | A página do programa (copiada na montagem) |
| `build.sh` | Monta, compila e assina o APK |
| `mesa-dnd.keystore` | Chave de assinatura (guardar!) |
