#!/usr/bin/env python3
"""Monta mesa-dnd.html a partir dos módulos desta pasta.
Uso: python3 build.py   (gera ../mesa-dnd.html)"""
import glob,os
# ▸ Pasta onde está este script.
aqui=os.path.dirname(os.path.abspath(__file__))
ler=lambda p:open(os.path.join(aqui,p),encoding='utf-8').read()
# ▸ Junta todos os arquivos js/*.js, em ordem alfabética, cada um dentro de uma tag <script>.
scripts=''
for f in sorted(glob.glob(os.path.join(aqui,'js','*.js'))):
    nome=os.path.basename(f)
    scripts+=f'<script>\n{open(f,encoding="utf-8").read()}</script>\n'
# ▸ Lê o molde pagina.html e troca {{ESTILO}} pelo CSS e {{SCRIPTS}} pelos scripts. O resultado é UM arquivo HTML completo.
html=ler('pagina.html').replace('{{ESTILO}}',ler('estilo.css').rstrip()).replace('{{SCRIPTS}}',scripts)
# ▸ Grava mesa-dnd.html na pasta de cima. É esse arquivo que se abre no navegador ou se publica.
destino=os.path.join(aqui,'..','mesa-dnd.html')
open(destino,'w',encoding='utf-8').write(html)
print('ok',len(html)//1024,'KB ->',os.path.normpath(destino))
