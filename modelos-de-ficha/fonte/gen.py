import json,subprocess,os,re
F='file:///tmp/fichas/node_modules/@fontsource/'
FONTS=''.join(f"@font-face{{font-family:{n};font-weight:{w};font-style:{s};src:url({F}{p}/files/{p}-latin-{w}-{s}.woff2)}}" for n,p,w,s in [('CZ','cinzel',600,'normal'),('CZ','cinzel',700,'normal'),('AL','alegreya',400,'normal'),('AL','alegreya',700,'normal'),('AL','alegreya',400,'italic'),('AS','alegreya-sans',400,'normal'),('AS','alegreya-sans',700,'normal')])
mod=lambda v:(v-10)//2;sg=lambda n:('+' if n>=0 else '−')+str(abs(n))
D=dict(nome='Aelrindel Vaelen',cl='Mago 5',ante='Sábio',jog='Ana Souza',raca='Alto Elfo',tend='Neutro e Bom',xp='6.500',ca=12,ini=sg(2),desl='9 m',pv=27,dv='5d6',pb=3,pp=11)
ATR=[('Força',8),('Destreza',14),('Constituição',13),('Inteligência',17),('Sabedoria',12),('Carisma',10)]
SAV=[(n,sg(mod(v)+(3 if n in('Inteligência','Sabedoria') else 0)),n in('Inteligência','Sabedoria')) for n,v in ATR]
PER=[('Acrobacia','Des'),('Adestrar Animais','Sab'),('Arcanismo','Int'),('Atletismo','For'),('Atuação','Car'),('Enganação','Car'),('Furtividade','Des'),('História','Int'),('Intimidação','Car'),('Intuição','Sab'),('Investigação','Int'),('Medicina','Sab'),('Natureza','Int'),('Percepção','Sab'),('Persuasão','Car'),('Prestidigitação','Des'),('Religião','Int'),('Sobrevivência','Sab')]
AB={'For':8,'Des':14,'Con':13,'Int':17,'Sab':12,'Car':10};PROF={'Arcanismo','História','Investigação','Religião'}
SK=[(n+f' <em>({a})</em>',sg(mod(AB[a])+(3 if n in PROF else 0)),n in PROF) for n,a in PER]
CAN=['Mãos Mágicas','Raio de Fogo','Prestidigitação','Luz'];LV={1:['Mísseis Mágicos','Escudo Arcano','Detectar Magia','Sono','Imagem Silenciosa','Armadura Arcana'],2:['Invisibilidade','Teia'],3:['Bola de Fogo','Voo']};SL={1:4,2:3,3:2}
o=lambda f=0:f'<span class="o{" f" if f else ""}"></span>'
def lst(items): return '<div class="ls">'+''.join(f'<div>{o(f)}<u>{v}</u><span>{n}</span></div>' for n,v,f in items)+'</div>'
def bx(t,inner,cls=''): return f'<section class="bx {cls}"><h4>{t}</h4>{inner}</section>'
lines=lambda n,txts=(): ''.join(f'<div class="t">{txts[i] if i<len(txts) else ""}</div>' for i in range(n))
def C(k,v=''):
    if k=='atr': return f'<section class="atr {v}">'+''.join(f'<div class="a"><small>{n}</small><b>{sg(mod(x))}</b><i>{x}</i></div>' for n,x in ATR)+'</section>'
    if k=='prof': return bx('Proficiência e sentidos',f'<div class="kv"><span>Inspiração</span>{o()}</div><div class="kv"><span>Bônus de proficiência</span><b>{sg(D["pb"])}</b></div><div class="kv"><span>Percepção passiva</span><b>{D["pp"]}</b></div>')
    if k=='sav': return bx('Testes de resistência',lst(SAV))
    if k=='per': return bx('Perícias',lst(SK))
    if k=='idm': return bx('Outras proficiências e idiomas',lines(14,['Idiomas: Comum, Élfico, Dracônico','Armas: adaga, dardo, funda, bordão, besta leve','Armaduras: nenhuma','Ferramentas: —']),'fill')
    if k=='cmb': return '<section class="cmb">'+''.join(f'<div class="k"><b>{x}</b><small>{l}</small></div>' for l,x in [('Classe de Armadura',D['ca']),('Iniciativa',D['ini']),('Deslocamento',D['desl'])])+'</section>'
    if k=='pv': return bx('Pontos de vida',f'<div class="pvr"><div><small>Máximo</small><b>{D["pv"]}</b></div><div><small>Atuais</small><b></b></div><div><small>Temporários</small><b></b></div></div><div class="kv"><span>Dados de vida</span><b>{D["dv"]}</b></div><div class="death"><small>Salvaguardas contra a morte</small><div><span>Sucessos {o()}{o()}{o()}</span><span>Falhas {o()}{o()}{o()}</span></div></div>')
    if k=='atq':
        rows=[('Adaga','+5','1d4+2 perf.'),('Raio de Fogo','+6','1d10 fogo'),('Bordão','+1','1d6−1 conc.')]+[('','','')]*3
        return bx('Ataques e conjuração','<table><tr><th>Nome</th><th>Atq.</th><th>Dano / tipo</th></tr>'+''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>' for a,b,c in rows)+'</table>')
    if k=='eqp': return bx('Equipamento e moedas','<div class="coin">'+''.join(f'<div><small>{m}</small><b></b></div>' for m in ['PC','PP','PO','PL'])+'</div>'+lines(14,['Grimório','Bordão','Adaga','Mochila de aventureiro','Pergaminho de Detectar Magia']),'fill')
    if k=='pers': return bx('Personalidade',''.join(f'<small class="sub">{t}</small>'+lines(2,[x]) for t,x in [('Traços','Curioso demais para o próprio bem.'),('Ideais','Conhecimento: o saber liberta.'),('Vínculos','A biblioteca da minha antiga escola.'),('Defeitos','Confio mais em livros do que em pessoas.')]))
    if k=='trc': return bx('Características e traços',lines(26,['Visão no Escuro (18 m)','Ancestral Feérico','Transe','Recuperação Arcana','Conjuração (INT, CD 14)','Erudito (Sábio)','Truque extra de mago']),'fill')
    if k=='mag':
        h=''.join(f'<small class="sub">{"Truques" if n==0 else str(n)+"º nível"}</small><div class="mg">'+', '.join((CAN if n==0 else LV[n]))+'</div>' for n in [0,1,2,3])
        return bx('Magias (resumo)',f'<div class="kv"><span>CD / Ataque de magia</span><b>14 / +6</b></div>'+h,'fill')
def ident(): return '<header class="id"><div class="nm"><small>Nome do personagem</small><span><b>'+D['nome']+'</b></span></div>'+''.join(f'<div><small>{k}</small><span>{v}</span></div>' for k,v in [('Classe e nível',D['cl']),('Antecedente',D['ante']),('Jogador',D['jog']),('Raça',D['raca']),('Tendência',D['tend']),('Experiência',D['xp'])])+'</header>'
LAY={'a':('46mm 1fr 1fr',None,[['atr:v','sav','per','idm'],['prof','cmb','pv','atq','eqp'],['pers','trc']]),
 'b':('56mm 1fr 1fr','atr',[['prof','sav','per','idm'],['cmb','pv','atq','eqp'],['pers','trc']]),
 'c':('58mm 1fr 1fr',None,[['atr:g','sav','per','idm'],['cmb','pv','atq','pers','eqp'],['trc','mag']]),
 'd':('1fr 1.2fr 1fr','atr',[['prof','sav','per','idm'],['cmb','pv','atq','eqp'],['pers','trc']])}
def pg1(t):
    cols,strip,L=LAY[t];h=ident()+(C('atr') if strip else '')
    h+=f'<div class="cols" style="grid-template-columns:{cols}">'+''.join('<div class="col">'+''.join(C(*x.split(':')) for x in col)+'</div>' for col in L)+'</div>'
    return f'<div class="pg t-{t}">{h}</div>'
def box_lv(n):
    nm='Truques' if n==0 else f'{n}º nível';nomes=CAN if n==0 else LV.get(n,[])
    sl='' if n==0 else '<span class="sl">'+''.join(o(i<SL.get(n,0) and 0) for i in range(SL.get(n,0)))+f'<em>{SL.get(n,0) or "—"} espaços</em></span>'
    return f'<section class="bx lv"><h4><b>{n if n else "0"}</b> {nm}{sl}</h4>'+''.join(f'<div class="t">{o(1) if nomes and i<len(nomes) and n else ""}{nomes[i] if i<len(nomes) else ""}</div>' for i in range(6 if n else 5))+'</section>'
def pg2(t):
    top='<header class="id sp"><div class="nm"><small>Classe conjuradora</small><span><b>Mago</b> · '+D['nome']+'</span></div>'+''.join(f'<div><small>{k}</small><span>{v}</span></div>' for k,v in [('Habilidade de conjuração','Inteligência'),('CD das magias','14'),('Bônus de ataque','+6')])+'</header>'
    return f'<div class="pg t-{t}">{top}<div class="lvs">'+''.join(box_lv(n) for n in range(0,10))+bx('Anotações',lines(5),'nt')+'</div></div>'
CSS=FONTS+open('/tmp/fichas/style.css').read()
def doc(body): return f'<!doctype html><meta charset=utf-8><style>{CSS}</style>{body}'
cover='''<div class="pg cover"><h1>Modelos de ficha de personagem</h1><p class="sub">Prévias para escolha. Personagem fictício: Aelrindel Vaelen, Mago 5 (todos os números são de exemplo).</p>
<ol><li><b>A. Clássica</b>: branca, linhas finas, gasta pouca tinta. Atributos em coluna, no estilo das fichas tradicionais.</li>
<li><b>B. Pergaminho</b>: a cara do programa: papel envelhecido, moldura dourada, títulos em Cinzel e destaque vinho.</li>
<li><b>C. Compacta</b>: tudo em uma página, inclusive o resumo de magias. Letra menor, faixas de título em azul.</li>
<li><b>D. Moderna</b>: cartões arredondados, faixa escura no topo e destaque dourado. Visual limpo.</li></ol>
<p class="sub">Cada modelo tem 2 páginas: a ficha e a folha de magias. Diga o que gostou, o que mudar e o que falta.</p></div>'''
os.makedirs('/mnt/user-data/outputs/modelos-de-ficha',exist_ok=True)
NOMES={'a':'A-classica','b':'B-pergaminho','c':'C-compacta','d':'D-moderna'}
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page()
    def pdf(body,out):
        open('/tmp/fichas/t.html','w').write(doc(body));pg.goto('file:///tmp/fichas/t.html');pg.wait_for_timeout(400)
        pg.pdf(path=out,prefer_css_page_size=True,print_background=True)
        ov=pg.evaluate("[...document.querySelectorAll('.pg')].map((p,i)=>[i,...[...p.querySelectorAll('.col,.lvs')].map(e=>e.scrollHeight-e.clientHeight)].join(':'))")
        print(os.path.basename(out),'estouro (px) por página:col...',ov)
    pdf(cover,'/tmp/fichas/capa.pdf')
    for t,n in NOMES.items(): pdf(pg1(t)+pg2(t),f'/mnt/user-data/outputs/modelos-de-ficha/{n}.pdf')
    b.close()
subprocess.run(['pdfunite','/tmp/fichas/capa.pdf']+[f'/mnt/user-data/outputs/modelos-de-ficha/{n}.pdf' for n in NOMES.values()]+['/mnt/user-data/outputs/modelos-de-ficha/todos-os-modelos.pdf'])
print('ok')
