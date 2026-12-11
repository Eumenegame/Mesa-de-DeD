#!/bin/bash
# ▸ COMO GERAR O APK
#   Requisitos (Ubuntu/Debian): sudo apt install openjdk-17-jdk-headless aapt apksigner zipalign dalvik-exchange android-sdk-platform-23
#   Uso: ./build.sh      (gera mesa-dnd.apk nesta pasta)
#   Passos: 1) copia a página mais recente para assets; 2) empacota recursos e manifesto (aapt); 3) compila o Java (javac);
#           4) converte para o formato do Android (dex); 5) alinha e assina o APK (zipalign + apksigner).
set -e
# ▸ VERSÃO: aumente VERSAO_CODIGO a cada APK novo, senão o Android recusa instalar por cima do anterior.
VERSAO_CODIGO=8
VERSAO_NOME=1.5
cd "$(dirname "$0")"
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
cp ../mesa-dnd.html assets/index.html                      # 1) a página do programa vai para dentro do aplicativo
rm -rf build && mkdir -p build/classes
aapt package -f -M AndroidManifest.xml -S res -A assets -I "$JAR" \
     --min-sdk-version 23 --target-sdk-version 34 --version-code "$VERSAO_CODIGO" --version-name "$VERSAO_NOME" -F build/base.apk
javac --release 8 -encoding UTF-8 -cp "$JAR" -d build/classes src/br/mesadnd/app/*.java 2>&1 | grep -v "^Note\|warning" || true
dalvik-exchange --dex --output=build/classes.dex build/classes
cp build/classes.dex . && aapt add build/base.apk classes.dex >/dev/null && rm classes.dex
zipalign -f 4 build/base.apk build/alinhado.apk
# chave de assinatura: criada uma vez e GUARDADA. Atualizações do app só instalam por cima se forem assinadas com a mesma chave.
[ -f mesa-dnd.keystore ] || keytool -genkeypair -keystore mesa-dnd.keystore -storepass mesadnd123 -keypass mesadnd123 \
     -alias mesadnd -keyalg RSA -keysize 2048 -validity 36500 -dname "CN=Mesa de DnD, O=Uso pessoal, C=BR" 2>/dev/null
apksigner sign --ks mesa-dnd.keystore --ks-pass pass:mesadnd123 --key-pass pass:mesadnd123 --out mesa-dnd.apk build/alinhado.apk
apksigner verify mesa-dnd.apk && echo "APK pronto: $(pwd)/mesa-dnd.apk ($(du -h mesa-dnd.apk | cut -f1))"
