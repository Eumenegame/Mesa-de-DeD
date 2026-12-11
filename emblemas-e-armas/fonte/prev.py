import sys;sys.path.insert(0,'/tmp/emb')
from icons import *
F='file:///tmp/fichas/node_modules/@fontsource/'
FONTS=''.join(f"@font-face{{font-family:{n};font-weight:{w};font-style:{s};src:url({F}{p}/files/{p}-latin-{w}-{s}.woff2)}}" for n,p,w,s in [('CZ','cinzel',600,'normal'),('CZ','cinzel',700,'normal'),('AL','alegreya',400,'normal'),('AL','alegreya',700,'normal'),('AS','alegreya-sans',400,'normal'),('AS','alegreya-sans',700,'normal')])
svg=lambda inner,s=64,cls='':f'<svg class="ic {cls}" width="{s}" height="{s}" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">{inner}</svg>'
medal=lambda c,s=76:f'<span class="md" style="width:{s}px;height:{s}px">{svg(CL[c][1],int(s*.64))}</span>'
cls_html=''.join(f'<div class="cell">{medal(c)}<b>{c}</b><small>{e}</small></div>' for c,(e,_) in CL.items())
USO={'adaga':'Adaga','espada':'Espadas curta, longa e grande; Rapieira','cimitarra':'Cimitarra; Foice','machado':'Machadinha; Machado de batalha e grande','maça':'Maça; Maça estrela','martelo':'Martelo leve e de guerra; Malho; Picareta','lança':'Lança; Azagaia; Tridente; Lança de montaria','alabarda':'Alabarda; Glaive; Lança longa','bordão':'Bordão; Clava; Clava grande','mangual':'Mangual','chicote':'Chicote','arco':'Arcos curto e longo','besta':'Bestas leve, de mão e pesada','dardo':'Dardo; Funda; Zarabatana'}
arm_html=''.join(f'<div class="cell w">{svg(d,60)}<b>{n}</b><small>{USO[k]}</small></div>' for k,(n,d) in AR.items())
def mock(tema,classe,nivel,nome,armas):
    ic=''.join(f'<div class="ar">{svg(AR[arma_icone(a)][1],26)}<span>{a}</span></div>' for a in armas)
    return f'<div class="mock {tema}"><div class="mh">{medal(classe,64)}<div><small>Personagem</small><b class="nm">{nome}</b><small>{classe} · nível {nivel}</small></div></div><small class="t">Ataques</small><div class="ars">{ic}</div></div>'
css=FONTS+'''@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact;font:9pt AS,sans-serif;color:#2a1d12}
.pg{width:210mm;height:297mm;padding:12mm;page-break-after:always;background:#f6efdc;overflow:hidden}h1{font:700 17pt CZ;color:#7c2a2a;margin:0 0 1mm}h2{font:700 9pt CZ;letter-spacing:.08em;text-transform:uppercase;color:#7c2a2a;border-bottom:.3mm solid #c9b78f;margin:5mm 0 3mm;padding-bottom:1mm}p{margin:0 0 2mm;color:#6b5a45}
.g{display:grid;grid-template-columns:repeat(6,1fr);gap:3mm 2mm}.cell{text-align:center}.cell b{display:block;font:700 8pt CZ;margin-top:1.4mm}.cell small{display:block;color:#6b5a45;font-size:7.4pt;line-height:1.2}
.g.w{grid-template-columns:repeat(7,1fr)}.cell.w{padding:2mm 1mm;border:.25mm solid #d6c7a2;border-radius:2mm;background:#fbf6e8;color:#7c2a2a}.cell.w b{color:#2a1d12}
.md{display:inline-flex;align-items:center;justify-content:center;border-radius:50%;color:#7c2a2a;background:radial-gradient(circle,#fbf6e8 60%,#efe3c2);box-shadow:inset 0 0 0 1.2mm #fbf6e8,inset 0 0 0 1.6mm #a9792a,0 .5mm 1.2mm rgba(70,45,10,.25)}
.mocks{display:grid;grid-template-columns:1fr 1fr;gap:6mm;margin-top:4mm}.mock{border:.3mm solid #a9792a;border-radius:3mm;padding:4mm;background:#fbf6e8}.mock .mh{display:flex;gap:3.4mm;align-items:center;border-bottom:.3mm solid #d6c7a2;padding-bottom:3mm}.mock small{display:block;font:600 5.8pt CZ;text-transform:uppercase;letter-spacing:.07em;color:#6b5a45}.mock .nm{display:block;font:700 14pt CZ;color:#7c2a2a}
.mock .t{margin:3mm 0 1.4mm}.ar{display:flex;align-items:center;gap:2.4mm;border-bottom:.2mm solid #d6c7a2;padding:1.2mm 0;color:#7c2a2a}.ar span{color:#2a1d12;font-size:9pt}
.mock.a{background:#fff;border-color:#222}.mock.a .md{color:#111;background:#fff;box-shadow:inset 0 0 0 1.2mm #fff,inset 0 0 0 1.6mm #111}.mock.a .nm{color:#111}.mock.a .ar,.mock.a .ar span{color:#111}.mock.a .ar{border-color:#bbb}
.mock.d{background:#fff;border-color:#d3d9e0;border-radius:4mm}.mock.d .mh{background:#1d2733;margin:-4mm -4mm 3mm;padding:4mm;border-radius:4mm 4mm 0 0;border:0}.mock.d .nm{color:#fff}.mock.d small{color:#e8b866}.mock.d .md{color:#d9962b;background:#26323f;box-shadow:inset 0 0 0 1.2mm #26323f,inset 0 0 0 1.6mm #d9962b}.mock.d .ar,.mock.d .ar svg{color:#d9962b}
.mock.c{background:#fff;border-color:#1f3a5f}.mock.c .md{color:#1f3a5f;background:#fff;box-shadow:inset 0 0 0 1.2mm #fff,inset 0 0 0 1.6mm #1f3a5f}.mock.c .nm{color:#1f3a5f}.mock.c .ar,.mock.c .ar svg{color:#1f3a5f}.mock.c .ar span{color:#1b1b1b}
.note{margin-top:4mm;font-size:8.6pt;color:#6b5a45}'''
body=f'''<div class="pg"><h1>Emblemas de classe e ícones de armas</h1><p>Prévia para aprovação. Ao escolher a classe, o emblema aparece sozinho na ficha; cada arma adicionada ganha o ícone do tipo dela.</p>
<h2>Emblemas das 12 classes</h2><div class="g">{cls_html}</div>
<h2>Ícones das armas (14 tipos cobrem as 37 armas do livro)</h2><div class="g w">{arm_html}</div>
</div><div class="pg"><h1>Como aparece na ficha</h1><p>O desenho se adapta ao modelo escolhido: cores e moldura mudam, o emblema e os ícones são os mesmos.</p><div class="mocks">
{mock('b','Guerreiro',5,'Brannoc Rhael',['Espada Longa','Machado de Batalha','Besta Leve'])}{mock('a','Mago',5,'Aelrindel Vaelen',['Bordão','Adaga','Dardo'])}
{mock('d','Ladino',4,'Sira Kestrel',['Rapieira','Adaga','Arco Curto'])}{mock('c','Clérigo',6,'Irmã Maelis',['Maça','Funda','Martelo Leve'])}</div>
<p class="note">As cores seguem o modelo: vinho e dourado no Pergaminho, preto no Clássico, dourado sobre escuro no Moderno e azul no Compacto.</p></div>'''
open('/tmp/emb/p.html','w').write(f'<!doctype html><meta charset=utf-8><style>{css}</style>{body}')
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();pg.goto('file:///tmp/emb/p.html');pg.wait_for_timeout(400)
    pg.pdf(path='/tmp/emb/emblemas-e-armas.pdf',prefer_css_page_size=True,print_background=True);b.close()
