import math
def rays(cx,cy,r1,r2,n):
    return ''.join(f'M{cx+r1*math.cos(2*math.pi*i/n):.1f} {cy+r1*math.sin(2*math.pi*i/n):.1f}L{cx+r2*math.cos(2*math.pi*i/n):.1f} {cy+r2*math.sin(2*math.pi*i/n):.1f}' for i in range(n))
P=lambda d:f'<path d="{d}"/>'
F=lambda d:f'<path d="{d}" fill="currentColor" fill-opacity=".16"/>'
CL={
'Bárbaro':('Capacete com chifres',F('M14 46V35C14 21 50 21 50 35V46Z')+P('M14 33C5 31 3 20 8 11C10 19 14 24 19 26')+P('M50 33C59 31 61 20 56 11C54 19 50 24 45 26')+P('M32 26V46M22 46V52M42 46V52')),
'Bardo':('Lira',P('M22 50C12 44 10 28 16 14M42 50C52 44 54 28 48 14')+P('M22 50C26 57 38 57 42 50')+P('M11 14H53')+P('M26 14V52M32 14V55M38 14V52')),
'Bruxo':('Olho do patrono',F('M5 34C15 20 49 20 59 34C49 48 15 48 5 34Z')+'<circle cx="32" cy="34" r="8"/><circle cx="32" cy="34" r="2.5" fill="currentColor"/>'+P('M32 6V13M17 11L21 17M47 11L43 17')),
'Clérigo':('Sol sagrado',P(rays(32,32,19,28,12))+'<circle cx="32" cy="32" r="13"/>'+P('M32 24V40M24 31H40')),
'Druida':('Folha',F('M12 52C8 25 28 10 54 11C56 38 40 56 12 52Z')+P('M12 52L42 22')+P('M26 38V28M34 30H44M22 44H14')),
'Feiticeiro':('Chama',F('M32 5C38 18 51 24 49 41C47 53 39 59 32 59C23 59 14 51 16 41C18 33 25 30 24 21C28 26 31 19 32 5Z')+P('M32 58C26 54 26 46 32 39C38 46 38 54 32 58Z')),
'Guerreiro':('Escudo e espada',F('M32 8L52 14V32C52 46 42 54 32 58C22 54 12 46 12 32V14Z')+P('M32 14V44M25 40H39M32 44V50')),
'Ladino':('Adagas cruzadas',F('M40 12L43 28L35 22Z')+F('M24 12L21 28L29 22Z')+P('M12 52L40 12M35 22L44 29M10 54L14 58')+P('M52 52L24 12M29 22L20 29M54 54L50 58')),
'Mago':('Chapéu de mago',F('M18 48C22 34 24 20 32 6C38 18 44 34 46 48Z')+'<ellipse cx="32" cy="50" rx="27" ry="6"/>'+P('M19 42C28 46 38 46 45 42')+P('M32 20L34.5 25.5L40.5 26.3L36 30.4L37.2 36.4L32 33.4L26.8 36.4L28 30.4L23.5 26.3L29.5 25.5Z')),
'Monge':('Ki / yin-yang',P('M32 8A24 24 0 1 1 32 56A24 24 0 1 1 32 8Z')+F('M32 8A12 12 0 0 1 32 32A12 12 0 0 0 32 56A24 24 0 0 1 32 8Z')+'<circle cx="32" cy="20" r="3"/><circle cx="32" cy="44" r="3" fill="currentColor"/>'),
'Paladino':('Espada radiante',P(rays(32,30,19,27,14))+F('M32 14L36 40H28Z')+P('M23 40H41M32 40V52M27 52H37')),
'Patrulheiro':('Pegada',F('M32 36C23 36 19 45 24 51C28 56 36 56 40 51C45 45 41 36 32 36Z')+'<circle cx="16" cy="29" r="4"/><circle cx="26" cy="20" r="4.5"/><circle cx="38" cy="20" r="4.5"/><circle cx="48" cy="29" r="4"/>')}
AR={
'adaga':('Adaga',F('M32 4L39 34H25Z')+P('M21 34H43M32 34V51')+'<circle cx="32" cy="55" r="3.2"/>'),
'espada':('Espada',F('M32 2L38 40H26Z')+P('M32 6V38M18 40H46M32 40V54')+'<circle cx="32" cy="58" r="3.2"/>'),
'cimitarra':('Cimitarra',F('M18 7C50 10 60 37 41 53L36 48C49 35 44 19 18 14Z')+P('M38 51L29 59M33 44L45 53')),
'machado':('Machado',f'<g transform="rotate(-32 32 32)">'+P('M26 4V60')+F('M26 8C42 6 58 18 54 38C46 32 36 30 26 30Z')+P('M22 60H30')+'</g>'),
'maça':('Maça',P('M32 26V60')+F('M32 5A11 11 0 1 1 31.99 5Z')+P('M32 2V5M21 9L23 11M43 9L41 11M18 17H21M46 17H43M22 25L24 23M42 25L40 23')),
'martelo':('Martelo',P('M32 22V60')+F('M13 6H51V22H13Z')+P('M24 6V22M40 6V22')),
'lança':('Lança',P('M32 16V61')+F('M32 2L40 17H24Z')),
'alabarda':('Alabarda',f'<g transform="rotate(-18 32 32)">'+P('M32 14V61')+F('M32 2L37 13H27Z')+F('M32 16C46 13 57 21 54 35C46 32 38 32 32 34Z')+P('M32 24L21 28')+'</g>'),
'bordão':('Bordão',P('M18 61L44 8')+'<circle cx="45.5" cy="5.5" r="3.5"/>'+P('M24 49L29 52M31 35L36 38')),
'mangual':('Mangual',P('M20 61L32 33')+P('M32 33C41 28 33 22 41 19')+F('M44 5A10 10 0 1 1 43.99 5Z')+P('M44 1V4M54 12H51M35 6L38 9M52 4L49 7')),
'chicote':('Chicote',P('M15 61L25 42C33 27 20 21 33 15C47 10 54 22 46 30')+P('M46 30L53 29')),
'arco':('Arco',P('M46 4C12 18 12 46 46 60')+P('M46 4V60')+P('M10 32H56M56 32L48 26M56 32L48 38M10 32L5 27M10 32L5 37')),
'besta':('Besta',P('M32 8V60')+P('M8 24C22 36 42 36 56 24')+P('M8 24L32 16L56 24')+F('M32 4L26 14H38Z')),
'dardo':('Dardo',P('M12 54L48 14')+F('M52 10L40 12L50 22Z')+P('M12 54L6 52M12 54L14 60M18 48L12 46M18 48L20 54'))}
MAP=[('adaga','adaga'),('espada|rapieira','espada'),('cimitarra','cimitarra'),('machadinha|machado','machado'),('maça','maça'),('martelo|malho|picareta','martelo'),('alabarda|glaive|lança longa','alabarda'),('lança|azagaia|tridente|montaria','lança'),('bordão|clava','bordão'),('mangual','mangual'),('chicote','chicote'),('arco','arco'),('besta|beste','besta'),('dardo|funda|zarabatana','dardo'),('foice','cimitarra')]
import re
def arma_icone(nome):
    n=nome.lower()
    for padrao,k in MAP:
        if re.search(padrao,n): return k
    return 'espada'
