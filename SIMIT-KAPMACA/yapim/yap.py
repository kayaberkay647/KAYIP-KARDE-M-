# Simit Kapmaca — Scratch 3 projesini (.sb3) üretir.  Kullanım: python3 yap.py
import json, hashlib, zipfile, math, struct, io, os, random
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
KOK = os.path.dirname(os.path.abspath(__file__))
FD = os.path.join(KOK, '../../BULASIK/motor/node_modules/@fontsource/nunito/files/')
FONT = [TTFont(FD + f'nunito-{e}-900-normal.woff') for e in ('latin', 'latin-ext')]
CIZ = '#3a281e'
dosya = {}

# ---------- çizim ----------
def yazi(m, x, y, px, renk, kontur=0, krenk=CIZ, hiza='orta'):   # yazıyı eğriye çevirir (Türkçe harfler her cihazda aynı görünür)
    gl = []; w = 0
    for ch in m:
        f = next(f for f in FONT if ord(ch) in f.getBestCmap()); g = f.getBestCmap()[ord(ch)]
        gl.append((f, g, w)); w += f['hmtx'][g][0]
    k = px / FONT[0]['head'].unitsPerEm; x0 = x - (w * k / 2 if hiza == 'orta' else 0)
    d = ''
    for f, g, a in gl:
        p = SVGPathPen(f.getGlyphSet(), ntos=lambda v: f'{v:.1f}'); f.getGlyphSet()[g].draw(TransformPen(p, (k, 0, 0, -k, x0 + a * k, y))); d += p.getCommands()
    s = f'<path d="{d}" fill="none" stroke="{krenk}" stroke-width="{kontur}" stroke-linejoin="round"/>' if kontur else ''
    return s + f'<path d="{d}" fill="{renk}"/>'
def svg(w, h, ic): return f'<svg version="1.1" xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{ic}</svg>'
K = f'stroke="{CIZ}" stroke-linejoin="round" stroke-linecap="round"'

def marti(kanat, uzgun=0):   # 110x90, sağa bakar
    kn = {'yukari': 'M58 48 C50 26 34 10 12 6 C16 26 26 46 46 56 Z', 'asagi': 'M60 48 C48 50 26 62 14 82 C36 82 56 74 66 58 Z'}[kanat]
    goz = f'<path d="M80 28 l8 8 m0 -8 l-8 8" stroke="{CIZ}" stroke-width="3" stroke-linecap="round"/>' if uzgun else f'<circle cx="84" cy="32" r="6" fill="#fff" {K} stroke-width="2"/><circle cx="86" cy="32" r="2.8" fill="{CIZ}"/>'
    gaga = f'<path d="M93 34 L108 32 L96 40 Z M94 42 L106 46 L92 48 Z" fill="#f2a03a" {K} stroke-width="3"/>' if uzgun else f'<path d="M93 34 L110 39 L93 46 Z" fill="#f2a03a" {K} stroke-width="3"/>'
    return svg(114, 90, f'<path d="M24 56 L4 50 L8 60 L4 68 L26 66 Z" fill="#c9ced6" {K} stroke-width="3"/><path d="M20 60 C26 44 48 40 62 40 C64 24 74 16 84 17 C96 18 100 28 97 40 C94 58 82 74 56 75 C36 76 22 72 20 60 Z" fill="{"#f6b0a0" if uzgun else "#ffffff"}" {K} stroke-width="3.5"/><path d="{kn}" fill="#c9ced6" {K} stroke-width="3.5"/><path d="M50 75 l-3 9 m16 -10 l1 10" stroke="#f2a03a" stroke-width="4" stroke-linecap="round" fill="none"/>{goz}{gaga}')
def simit_ic(cx, cy, r, altin=0):
    rnd = random.Random(7); s = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{CIZ}" stroke-width="{r*.92:.1f}"/><circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{"#ffd23a" if altin else "#c9803a"}" stroke-width="{r*.92-6:.1f}"/><circle cx="{cx}" cy="{cy}" r="{r+r*.12:.1f}" fill="none" stroke="{"#fff0a0" if altin else "#e0a05a"}" stroke-width="{r*.2:.1f}" stroke-dasharray="{r*1.4:.1f} {r*.7:.1f}"/>'
    for i in range(16):
        a = i / 16 * math.tau + rnd.uniform(-.1, .1); q = r + rnd.uniform(-.24, .24) * r
        x, y = cx + math.cos(a) * q, cy + math.sin(a) * q
        s += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{r*.11:.1f}" ry="{r*.06:.1f}" fill="#fff6dc" transform="rotate({rnd.randint(0,180)} {x:.1f} {y:.1f})"/>'
    return s
def biber(): return svg(34, 58, f'<path d="M17 14 C30 14 32 26 28 38 C25 48 18 55 8 56 C14 48 12 42 8 34 C3 24 6 14 17 14 Z" fill="#e0483a" {K} stroke-width="3"/><path d="M23 22 C26 28 25 36 21 42" stroke="#ff9a88" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M8 17 C10 10 24 10 27 17 C22 20 13 20 8 17 Z" fill="#5a9a48" {K} stroke-width="3"/><path d="M17 11 C17 7 19 4 23 3" stroke="{CIZ}" stroke-width="5" fill="none" stroke-linecap="round"/>')
KALP = 'M0 6 C-4 -4 -18 -2 -14 9 C-12 15 -4 19 0 24 C4 19 12 15 14 9 C18 -2 4 -4 0 6 Z'
def kalpler(n): return svg(112, 34, ''.join(f'<path transform="translate({20+i*36} 5)" d="{KALP}" fill="{"#e8485a" if i < n else "#d8d0c4"}" {K} stroke-width="3"/>' for i in range(3)))
def bulut(x, y, k): return f'<g transform="translate({x} {y}) scale({k})" fill="#ffffff" fill-opacity="0.9"><circle cx="0" cy="0" r="18"/><circle cx="22" cy="-8" r="22"/><circle cx="46" cy="0" r="17"/><rect x="-2" y="0" width="50" height="17" rx="8"/></g>'
def fon():
    ev = ''; R = random.Random(3); x = 0; renk = ['#d8b49a', '#c9a08a', '#dcc0a0', '#b8a0a0', '#d0a890']
    while x < 480:
        w = R.randint(24, 40); h = R.randint(26, 58); ev += f'<rect x="{x}" y="{232-h}" width="{w}" height="{h}" fill="{R.choice(renk)}" stroke="{CIZ}" stroke-opacity="0.45" stroke-width="2"/>'
        for wy in range(232 - h + 8, 224, 13):
            for wx in range(x + 6, x + w - 7, 11): ev += f'<rect x="{wx}" y="{wy}" width="5" height="7" fill="#fff0c0"/>'
        x += w
    z = f'stroke="{CIZ}" stroke-opacity="0.55" stroke-width="2" stroke-linejoin="round"'
    kule = f'<rect x="92" y="112" width="34" height="100" fill="#d8c4a8" {z}/><rect x="86" y="104" width="46" height="12" fill="#c8b090" {z}/><path d="M88 104 L109 58 L130 104 Z" fill="#7a90a8" {z}/><path d="M109 58 V46" {z}/><rect x="104" y="126" width="9" height="14" rx="4" fill="#6a5a50"/><rect x="104" y="156" width="9" height="14" rx="4" fill="#6a5a50"/>'
    cami = f'<g fill="#b8bcc4" {z}><path d="M300 190 A48 48 0 0 1 396 190 Z"/><path d="M276 212 A22 22 0 0 1 320 212 Z"/><path d="M376 212 A22 22 0 0 1 420 212 Z"/><rect x="284" y="188" width="128" height="46"/>' + ''.join(f'<path d="M{a} 232 V110 L{a+5} 90 L{a+10} 110 V232 Z"/><rect x="{a-3}" y="140" width="16" height="6"/>' for a in (262, 424)) + '<path d="M348 142 V130"/></g>'
    dalga = ''.join(f'<path d="M{(j%2)*24-20} {y} ' + ' '.join('q12 -7 24 0 t24 0' for _ in range(11)) + f'" fill="none" stroke="#ffffff" stroke-opacity="{.55-.07*j:.2f}" stroke-width="3" stroke-linecap="round"/>' for j, y in enumerate((246, 264, 284, 306)))
    vapur = f'<g transform="translate(196 222)" {K} stroke-width="2.5"><path d="M0 22 H86 L76 38 H10 Z" fill="#c8584a"/><rect x="12" y="8" width="60" height="14" fill="#fffaf0"/><rect x="22" y="-4" width="38" height="12" fill="#fffaf0"/><rect x="36" y="-18" width="12" height="14" fill="#f2b83a"/></g>' + ''.join(f'<rect x="{212+i*11}" y="233" width="6" height="6" fill="#7ab0cc"/>' for i in range(5))
    isk = f'<rect x="-4" y="330" width="488" height="34" fill="#b88a58" stroke="{CIZ}" stroke-width="3"/>' + ''.join(f'<path d="M{i*48+20} 332 V360" stroke="{CIZ}" stroke-opacity="0.4" stroke-width="2"/>' for i in range(10))
    return svg(480, 360, f'<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8d8ee"/><stop offset="1" stop-color="#fdeccc"/></linearGradient></defs><rect width="480" height="360" fill="url(#g)"/><circle cx="232" cy="84" r="26" fill="#ffe08a"/>' + bulut(30, 92, .8) + bulut(164, 124, .6) + bulut(410, 72, .8) + ev + cami + kule + f'<rect y="232" width="480" height="128" fill="#6ab4cc"/>' + dalga + vapur + isk)
def ic_kopya(s, x, y, k): return f'<g transform="translate({x} {y}) scale({k})">' + s[s.index('>') + 1:-6] + '</g>'
def ekran(tur):
    s = '<rect width="480" height="360" fill="#fdf0d8" fill-opacity="0.93"/><rect x="8" y="8" width="464" height="344" rx="22" fill="none" stroke="#c9803a" stroke-width="5"/>'
    if tur == 'giris':
        s += yazi('SİMİT', 240, 92, 66, '#ffd23a', 11) + yazi('KAPMACA', 240, 152, 58, '#ffffff', 11) + ic_kopya(marti('yukari'), 26, 34, 1.0) + f'<g>{simit_ic(424, 74, 24)}</g>'
        s += f'<g>{simit_ic(86, 196, 13)}</g>' + yazi('Simit yakala: 1 puan', 122, 203, 20, CIZ, hiza='sol') + f'<g>{simit_ic(86, 234, 13, 1)}</g>' + yazi('Altın simit: 5 puan', 122, 241, 20, CIZ, hiza='sol')
        s += ic_kopya(biber(), 75, 251, .66) + yazi('Acı biberden kaç! 3 canın var', 122, 279, 20, CIZ, hiza='sol')
        s += yazi('Ok tuşları ya da parmağınla oyna', 240, 309, 17, '#8a5a32') + yazi('BAŞLAMAK İÇİN DOKUN', 240, 339, 22, '#d8443a')
    else:
        s += yazi('OYUN BİTTİ', 240, 118, 54, '#ffffff', 11) if tur == 'bitti' else yazi('YENİ REKOR!', 240, 118, 54, '#ffd23a', 11)
        s += yazi('Puanın', 240, 160, 26, '#8a5a32') + ic_kopya(marti('asagi', 1) if tur == 'bitti' else marti('yukari'), 34, 160, 1.1) + f'<g>{simit_ic(400, 206, 28, tur != "bitti")}</g>' + yazi('TEKRAR OYNAMAK İÇİN DOKUN', 240, 318, 22, '#d8443a')
    return svg(480, 360, s)
def rakam(n): return svg(56, 76, yazi(str(n), 28, 62, 72, '#ffffff', 10))

# ---------- ses ----------
def wav(f, sure, sr=22050):
    n = int(sure * sr); v = [max(-1, min(1, f(i / sr))) for i in range(n)]; d = b''.join(struct.pack('<h', int(a * 32000)) for a in v)
    return b'RIFF' + struct.pack('<I', 36 + len(d)) + b'WAVEfmt ' + struct.pack('<IHHIIHH', 16, 1, 1, sr, sr * 2, 2, 16) + b'data' + struct.pack('<I', len(d)) + d, sr, n
S = lambda f, t: math.sin(math.tau * f * t)
def notalar(ns, d, g=.4): return lambda t: (lambda i: g * (S(ns[i], t) + .3 * S(ns[i] * 2, t)) * math.exp(-(t - i * d) * 9) * min(1, (t - i * d) * 200))(min(len(ns) - 1, int(t / d)))
SES = {'kap': wav(lambda t: .45 * S(520 + 2600 * t, t) * math.exp(-t * 22) * min(1, t * 300), .16), 'altın': wav(notalar([784, 988, 1319], .08), .45),
       'acı': wav(lambda t: .4 * (S(320 - 420 * t, t) + .4 * S(640 - 840 * t, t)) * math.exp(-t * 6) * min(1, t * 200), .4), 'bitti': wav(notalar([523, 440, 349, 262], .17), 1.0)}

# ---------- Scratch blokları ----------
sayac = [0]; ILK = ['0 can']
def kimlik(o='b'): sayac[0] += 1; return f'{o}{sayac[0]:04d}'
DEG = {'Puan': 'v_puan', 'Rekor': 'v_rekor', 'Can': 'v_can', 'hız': 'v_hiz', 'oyun': 'v_oyun', 'i': 'v_i'}
MSJ = {'başla': 'm_basla', 'bitti': 'm_bitti', 'acıdı': 'm_acidi'}
class V(str): pass
class B:
    def __init__(s, op, inp=None, fld=None, golge=0): s.op, s.inp, s.fld, s.golge = op, inp or {}, fld or {}, golge
def D(ad): return B('$var', fld={'v': ad})
def menu(op, alan, deger): return B(op, fld={alan: [deger, None]}, golge=1)
def ekle(bl, b, ust, ana=None):
    bid = kimlik(); o = {'opcode': b.op, 'next': None, 'parent': ust, 'inputs': {}, 'fields': b.fld, 'shadow': bool(b.golge), 'topLevel': False}; bl[bid] = o
    for ad, d in b.inp.items():
        if isinstance(d, list): o['inputs'][ad] = [2, zincir(bl, d, bid)] if d else [1, None]
        elif isinstance(d, B) and d.op == '$var': o['inputs'][ad] = [3, [12, d.fld['v'], DEG[d.fld['v']]], [10, '0']]
        elif isinstance(d, B) and d.golge: o['inputs'][ad] = [1, ekle(bl, d, bid)]
        elif isinstance(d, B) and ad == 'COSTUME': o['inputs'][ad] = [3, ekle(bl, d, bid), ekle(bl, menu('looks_costume', 'COSTUME', ILK[0]), bid)]
        elif isinstance(d, B): o['inputs'][ad] = [2, ekle(bl, d, bid)] if d.op in BOOL else [3, ekle(bl, d, bid), [10, '0']]
        elif isinstance(d, V): o['inputs'][ad] = [1, [11, str(d), MSJ[d]]]
        elif isinstance(d, str): o['inputs'][ad] = [1, [10, d]]
        else: o['inputs'][ad] = [1, [4, str(d)]]
    return bid
BOOL = {'operator_lt', 'operator_gt', 'operator_equals', 'operator_and', 'operator_or', 'operator_not', 'sensing_touchingobject', 'sensing_keypressed', 'sensing_mousedown'}
def zincir(bl, ls, ust):
    ilk = onc = None
    for b in ls:
        i = ekle(bl, b, onc or ust)
        if onc: bl[onc]['next'] = i
        ilk = ilk or i; onc = i
    return ilk
def betik(bl, x, y, *ls): i = zincir(bl, ls, None); bl[i].update(topLevel=True, x=x, y=y)
bayrak = lambda: B('event_whenflagclicked')
alinca = lambda m: B('event_whenbroadcastreceived', fld={'BROADCAST_OPTION': [m, MSJ[m]]})
yay = lambda m: B('event_broadcast', {'BROADCAST_INPUT': V(m)})
kur = lambda v, d: B('data_setvariableto', {'VALUE': d}, {'VARIABLE': [v, DEG[v]]})
artir = lambda v, d: B('data_changevariableby', {'VALUE': d}, {'VARIABLE': [v, DEG[v]]})
kutuac = lambda v: B('data_showvariable', fld={'VARIABLE': [v, DEG[v]]}); kutukapa = lambda v: B('data_hidevariable', fld={'VARIABLE': [v, DEG[v]]})
eger = lambda k, a: B('control_if', {'CONDITION': k, 'SUBSTACK': a})
yoksa = lambda k, a, b: B('control_if_else', {'CONDITION': k, 'SUBSTACK': a, 'SUBSTACK2': b})
surekli = lambda a: B('control_forever', {'SUBSTACK': a})
kadar = lambda k, a: B('control_repeat_until', {'CONDITION': k, 'SUBSTACK': a})
tekrar = lambda n, a: B('control_repeat', {'TIMES': n, 'SUBSTACK': a})
bekle = lambda n: B('control_wait', {'DURATION': n}); kadarbekle = lambda k: B('control_wait_until', {'CONDITION': k})
lt = lambda a, b: B('operator_lt', {'OPERAND1': a, 'OPERAND2': b}); gt = lambda a, b: B('operator_gt', {'OPERAND1': a, 'OPERAND2': b}); es = lambda a, b: B('operator_equals', {'OPERAND1': a, 'OPERAND2': b})
ya = lambda a, b: B('operator_or', {'OPERAND1': a, 'OPERAND2': b}); degil = lambda a: B('operator_not', {'OPERAND': a})
bol = lambda a, b: B('operator_divide', {'NUM1': a, 'NUM2': b}); cik = lambda a, b: B('operator_subtract', {'NUM1': a, 'NUM2': b}); carp = lambda a, b: B('operator_multiply', {'NUM1': a, 'NUM2': b}); top = lambda a, b: B('operator_add', {'NUM1': a, 'NUM2': b})
rast = lambda a, b: B('operator_random', {'FROM': a, 'TO': b}); uzun = lambda a: B('operator_length', {'STRING': a}); harf = lambda n, a: B('operator_letter_of', {'LETTER': n, 'STRING': a})
git = lambda x, y: B('motion_gotoxy', {'X': x, 'Y': y}); xart = lambda d: B('motion_changexby', {'DX': d}); yart = lambda d: B('motion_changeyby', {'DY': d}); xkur = lambda d: B('motion_setx', {'X': d}); yon = lambda d: B('motion_pointindirection', {'DIRECTION': d}); don = lambda d: B('motion_turnright', {'DEGREES': d})
X = lambda: B('motion_xposition'); Y = lambda: B('motion_yposition'); FX = lambda: B('sensing_mousex')
goster = lambda: B('looks_show'); gizle = lambda: B('looks_hide'); one = lambda: B('looks_gotofrontback', fld={'FRONT_BACK': ['front', None]})
kilik = lambda k: B('looks_switchcostumeto', {'COSTUME': menu('looks_costume', 'COSTUME', k) if isinstance(k, str) else k})
cal = lambda k: B('sound_play', {'SOUND_MENU': menu('sound_sounds_menu', 'SOUND_MENU', k)})
klon = lambda: B('control_create_clone_of', {'CLONE_OPTION': menu('control_create_clone_of_menu', 'CLONE_OPTION', '_myself_')}); klonsil = lambda: B('control_delete_this_clone'); klonken = lambda: B('control_start_as_clone')
deger = lambda k: B('sensing_touchingobject', {'TOUCHINGOBJECTMENU': menu('sensing_touchingobjectmenu', 'TOUCHINGOBJECTMENU', k)})
tus = lambda k: B('sensing_keypressed', {'KEY_OPTION': menu('sensing_keyoptions', 'KEY_OPTION', k)}); basili = lambda: B('sensing_mousedown')
kno = lambda: B('looks_costumenumbername', fld={'NUMBER_NAME': ['number', None]})
oyunbitti = lambda: es(D('oyun'), 0)
girdi = lambda: ya(basili(), tus('space'))

def kostum(ad, s, cx, cy):
    b = s.encode(); h = hashlib.md5(b).hexdigest(); dosya[h + '.svg'] = b
    return {'name': ad, 'bitmapResolution': 1, 'dataFormat': 'svg', 'assetId': h, 'md5ext': h + '.svg', 'rotationCenterX': cx, 'rotationCenterY': cy}
def sesler(*ad):
    r = []
    for a in ad:
        b, sr, n = SES[a]; h = hashlib.md5(b).hexdigest(); dosya[h + '.wav'] = b
        r.append({'name': a, 'assetId': h, 'dataFormat': 'wav', 'format': '', 'rate': sr, 'sampleCount': n, 'md5ext': h + '.wav'})
    return r
kuklalar = []
def kukla(ad, kost, sesl, bl, x=0, y=0, don_='all around'):
    kuklalar.append({'isStage': False, 'name': ad, 'variables': {}, 'lists': {}, 'broadcasts': {}, 'blocks': bl, 'comments': {}, 'currentCostume': 0, 'costumes': kost, 'sounds': sesl, 'volume': 100, 'layerOrder': len(kuklalar) + 1, 'visible': ad == 'Ekran', 'x': x, 'y': y, 'size': 100, 'direction': 90, 'draggable': False, 'rotationStyle': don_})

# Simit
bl = {}
betik(bl, 40, 40, bayrak(), gizle())
betik(bl, 40, 200, alinca('başla'), gizle(), kadar(oyunbitti(), [klon(), bekle(bol(rast(3, 6), D('hız')))]))
betik(bl, 520, 40, klonken(), git(rast(-205, 205), 175),
      yoksa(es(rast(1, 10), 1), [kilik('altın simit')], [kilik('simit')]), goster(),
      kadar(ya(oyunbitti(), lt(Y(), -168)), [yart(cik(0, D('hız'))), don(4),
          eger(deger('Martı'), [yoksa(es(kno(), 2), [artir('Puan', 5), cal('altın')], [artir('Puan', 1), cal('kap')]),
                                eger(lt(D('hız'), 9), [artir('hız', 0.1)]), gizle(), bekle(0.5), klonsil()])]), klonsil())
kukla('Simit', [kostum('simit', svg(50, 50, simit_ic(25, 25, 16)), 25, 25), kostum('altın simit', svg(50, 50, simit_ic(25, 25, 16, 1)), 25, 25)], sesler('kap', 'altın'), bl, 0, 175)
# Biber
bl = {}
betik(bl, 40, 40, bayrak(), gizle())
betik(bl, 40, 200, alinca('başla'), gizle(), bekle(3), kadar(oyunbitti(), [klon(), bekle(bol(rast(5, 9), D('hız')))]))
betik(bl, 520, 40, klonken(), git(rast(-205, 205), 175), goster(),
      kadar(ya(oyunbitti(), lt(Y(), -165)), [yart(cik(0, D('hız'))),
          eger(deger('Martı'), [eger(gt(D('Can'), 0), [artir('Can', -1)]), yay('acıdı'), cal('acı'), gizle(), bekle(0.5), klonsil()])]), klonsil())
kukla('Acı Biber', [kostum('biber', biber(), 17, 29)], sesler('acı'), bl, 0, 175)
# Martı
bl = {}
betik(bl, 40, 40, bayrak(), gizle())
betik(bl, 40, 200, alinca('başla'), git(0, -112), yon(90), kilik('kanat yukarı'), goster(), kadar(oyunbitti(), [
    eger(ya(tus('right arrow'), tus('d')), [yon(90), xart(10)]),
    eger(ya(tus('left arrow'), tus('a')), [yon(-90), xart(-10)]),
    eger(basili(), [eger(gt(FX(), top(X(), 6)), [yon(90)]), eger(lt(FX(), cik(X(), 6)), [yon(-90)]), xart(bol(cik(FX(), X()), 4))]),
    eger(gt(X(), 205), [xkur(205)]), eger(lt(X(), -205), [xkur(-205)])]), gizle())
betik(bl, 620, 200, alinca('başla'), kadar(oyunbitti(), [bekle(0.15), eger(lt(kno(), 3), [yoksa(es(kno(), 1), [kilik('kanat aşağı')], [kilik('kanat yukarı')])])]))
betik(bl, 620, 620, alinca('acıdı'), kilik('acı yedi'), bekle(0.6), kilik('kanat yukarı'))
kukla('Martı', [kostum('kanat yukarı', marti('yukari'), 58, 48), kostum('kanat aşağı', marti('asagi'), 58, 48), kostum('acı yedi', marti('asagi', 1), 58, 48)], [], bl, 0, -112, 'left-right')
# Kalpler
bl = {}
betik(bl, 40, 40, bayrak(), gizle())
betik(bl, 40, 200, alinca('başla'), git(180, 158), goster(), kadar(oyunbitti(), [kilik(top(D('Can'), 1))]), gizle())
kukla('Kalpler', [kostum(f'{i} can', kalpler(i), 56, 17) for i in range(4)], [], bl, 180, 158)
# Ekran
bl = {}
betik(bl, 40, 40, bayrak(), kutukapa('Puan'), kutukapa('Rekor'), kur('oyun', 0), kur('Puan', 0), kur('Can', 3), git(0, 0), kilik('giriş'), one(), goster(), surekli([
    kadarbekle(degil(girdi())), kadarbekle(girdi()), kur('Puan', 0), kur('Can', 3), kur('hız', 4), kur('oyun', 1), kutuac('Puan'), kutuac('Rekor'), gizle(), yay('başla'),
    kadarbekle(lt(D('Can'), 1)), kur('oyun', 0), kutukapa('Puan'),
    yoksa(gt(D('Puan'), D('Rekor')), [kur('Rekor', D('Puan')), kilik('yeni rekor')], [kilik('oyun bitti')]),
    one(), goster(), cal('bitti'), yay('bitti'), bekle(1)]))
kukla('Ekran', [kostum('giriş', ekran('giris'), 240, 180), kostum('oyun bitti', ekran('bitti'), 240, 180), kostum('yeni rekor', ekran('rekor'), 240, 180)], sesler('bitti'), bl)
ILK[0] = '0'
# Rakam (oyun sonunda puanı büyük gösterir)
bl = {}
betik(bl, 40, 40, bayrak(), gizle())
betik(bl, 40, 200, alinca('başla'), gizle())
betik(bl, 40, 360, alinca('bitti'), bekle(0.1), kur('i', 1), tekrar(uzun(D('Puan')), [kilik(harf(D('i'), D('Puan'))),
    git(carp(44, cik(cik(D('i'), 0.5), bol(uzun(D('Puan')), 2))), -30), klon(), artir('i', 1)]))
betik(bl, 620, 40, klonken(), one(), goster(), kadarbekle(es(D('oyun'), 1)), klonsil())
kukla('Rakam', [kostum(str(i), rakam(i), 28, 38) for i in range(10)], [], bl)

sahne = {'isStage': True, 'name': 'Stage', 'variables': {i: [a, 4 if a == 'hız' else 3 if a == 'Can' else 0] for a, i in DEG.items()}, 'lists': {}, 'broadcasts': {i: a for a, i in MSJ.items()}, 'blocks': {}, 'comments': {}, 'currentCostume': 0,
         'costumes': [kostum('İstanbul', fon(), 240, 180)], 'sounds': [], 'volume': 100, 'layerOrder': 0, 'tempo': 60, 'videoTransparency': 50, 'videoState': 'on', 'textToSpeechLanguage': None}
mon = lambda ad, y: {'id': DEG[ad], 'mode': 'default', 'opcode': 'data_variable', 'params': {'VARIABLE': ad}, 'spriteName': None, 'value': 0, 'width': 0, 'height': 0, 'x': 14, 'y': y, 'visible': False, 'sliderMin': 0, 'sliderMax': 100, 'isDiscrete': True}
proje = {'targets': [sahne] + kuklalar, 'monitors': [mon('Puan', 14), mon('Rekor', 41)], 'extensions': [], 'meta': {'semver': '3.0.0', 'vm': '0.2.0', 'agent': ''}}
cikis = os.path.join(KOK, '..', 'Simit Kapmaca.sb3')
with zipfile.ZipFile(cikis, 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('project.json', json.dumps(proje, ensure_ascii=False))
    for a, b in dosya.items(): z.writestr(a, b)
print('tamam', os.path.getsize(cikis), 'bayt', len(dosya), 'dosya')
