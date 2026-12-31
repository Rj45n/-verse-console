"""Lecture de la soute de minage à l'écran : quantités, minerais et qualités, que le jeu n'envoie nulle part.

Désactivée tant que le joueur ne l'a pas demandée. Seule la zone du panneau « Cargo » est copiée, seulement dans une tourelle de minage
et si aucune autre fenêtre ne couvre le jeu. L'image reste en mémoire le temps d'être lue : rien n'est enregistré ni envoyé."""
import base64, copy, ctypes as c, difflib, json, struct, threading, time, unicodedata
from ctypes import wintypes as w

import donnees
from chemins import ICI

HAUTEUR, GAUCHE, HAUT, L, A = 1440, 620, 980, 470, 400  # panneau repéré sur un écran de 1440 points de haut, à droite du milieu
RYTHME = 5  # secondes entre deux lectures
RANGEES = 7  # le jeu n'en montre pas davantage
SEUIL = .85  # au-delà, le deuxième chiffre possible ressemble trop au premier
INERTE = "Matière inerte"
MINERAIS = ("Agricium Aluminum Aphorite Aslarite Beradom Beryl Bexalite Borase Carinite Copper Corundum Dolivine Feynmaline Glacosite Gold Hadanite Hephaestanite Ice Iron Jaclium "
            "Janalite Laranite Lindinium Ouratite Quantainium Quartz Riccite Sadaryx Saldynium Savrilium Silicon Stileron Taranite Tin Titanium Torite Tungsten").split()
simple = lambda s: "".join(x for x in unicodedata.normalize("NFD", s.lower()) if "a" <= x <= "z")
NOMS = {**{simple(n): n for n in MINERAIS}, **{simple(n): INERTE for n in (INERTE, "Inert materials", "Inert material", "Inertes Material", "Material inerte", "Materiales inertes")}}
# Le jeu ne donne à un minerai de vaisseau que huit qualités : celles-ci, et 1000 (fichiers du jeu 5.0, extraits par le wiki Star Citizen)
QUALITES = {k: v.split() for k, v in {
    "Agricium": "346 588 667 796 852 943 971", "Aluminum": "318 511 614 783 896 919 953", "Aslarite": "287 575 602 741 854 927 963",
    "Beryl": "287 575 602 741 854 927 963", "Bexalite": "302 597 632 756 875 941 959", "Borase": "359 584 676 743 892 903 976",
    "Copper": "359 593 652 742 855 917 958", "Corundum": "309 504 665 793 886 904 971", "Gold": "264 553 644 786 864 916 959",
    "Hephaestanite": "330 572 692 758 896 916 975", "Ice": "322 561 659 714 873 922 966", "Iron": "325 521 664 710 874 907 970",
    "Laranite": "298 510 698 707 858 910 975", "Lindinium": "305 585 618 729 853 930 954", "Ouratite": "310 523 647 779 860 912 960",
    "Quantainium": "344 514 669 762 852 901 974", "Quartz": "330 522 641 710 899 914 969", "Riccite": "325 525 671 743 870 942 965",
    "Savrilium": "322 580 636 776 878 905 967", "Silicon": "310 510 672 782 889 926 968", "Stileron": "330 517 681 747 874 947 972",
    "Taranite": "310 525 646 718 853 925 957", "Tin": "340 537 664 704 880 940 964", "Titanium": "295 516 622 784 866 916 959",
    "Torite": "262 528 661 785 873 944 951", "Tungsten": "363 530 662 787 858 902 964",
}.items()}


# ---------- Image ----------
class Image:
    """Trois plans de couleur, lus ligne par ligne."""
    def __init__(self, bgrx, l=L, a=A):
        self.l, self.a = l, a
        self.r, self.v, self.b = ([list(bgrx[y * l * 4 + n:(y + 1) * l * 4:4]) for y in range(a)] for n in (2, 1, 0))
        self.bleu = False

    def en_bleu(self):
        """La même vue, lue dans le bleu seulement : devant un décor rouge ou clair, le texte n'est net que là."""
        im = copy.copy(self)
        im.r = im.v = im.b
        im.bleu = True
        return im


class Ecran:
    """Copie la zone du panneau, si le jeu est à l'écran et que rien ne le couvre."""
    def __init__(self):
        u, g, k = c.WinDLL("user32"), c.WinDLL("gdi32"), c.WinDLL("kernel32")
        for f, r, a in ((u.GetDC, w.HDC, [w.HWND]), (u.ReleaseDC, c.c_int, [w.HWND, w.HDC]), (u.WindowFromPoint, w.HWND, [w.POINT]), (u.GetAncestor, w.HWND, [w.HWND, w.UINT]), (u.IsWindow, w.BOOL, [w.HWND]),
                        (u.IsWindowVisible, w.BOOL, [w.HWND]), (u.GetClientRect, w.BOOL, [w.HWND, c.POINTER(w.RECT)]), (u.ClientToScreen, w.BOOL, [w.HWND, c.POINTER(w.POINT)]), (u.GetWindowThreadProcessId, w.DWORD, [w.HWND, c.POINTER(w.DWORD)]),
                        (g.CreateCompatibleDC, w.HDC, [w.HDC]), (g.CreateCompatibleBitmap, w.HBITMAP, [w.HDC, c.c_int, c.c_int]), (g.SelectObject, w.HGDIOBJ, [w.HDC, w.HGDIOBJ]), (g.DeleteObject, w.BOOL, [w.HGDIOBJ]), (g.DeleteDC, w.BOOL, [w.HDC]),
                        (g.BitBlt, w.BOOL, [w.HDC, c.c_int, c.c_int, c.c_int, c.c_int, w.HDC, c.c_int, c.c_int, w.DWORD]), (g.GetDIBits, c.c_int, [w.HDC, w.HBITMAP, w.UINT, w.UINT, c.c_void_p, c.c_void_p, w.UINT]),
                        (k.OpenProcess, w.HANDLE, [w.DWORD, w.BOOL, w.DWORD]), (k.CloseHandle, w.BOOL, [w.HANDLE]), (k.QueryFullProcessImageNameW, w.BOOL, [w.HANDLE, w.DWORD, w.LPWSTR, c.POINTER(w.DWORD)])):
            f.restype, f.argtypes = r, a
        self.u, self.g, self.k, self.fenetre = u, g, k, None
        try:  # vrais points de l'écran, pour ce fil seulement
            u.SetThreadDpiAwarenessContext.argtypes, u.SetThreadDpiAwarenessContext.restype = [c.c_void_p], c.c_void_p
            u.SetThreadDpiAwarenessContext(c.c_void_p(-4))
        except AttributeError:
            pass

    def zone(self, h):
        r, p = w.RECT(), w.POINT(0, 0)
        self.u.GetClientRect(h, c.byref(r)), self.u.ClientToScreen(h, c.byref(p))
        return p.x, p.y, r.right, r.bottom

    def jeu(self):
        if self.fenetre and self.u.IsWindow(self.fenetre):
            return self.fenetre
        trouvees = []

        @c.WINFUNCTYPE(w.BOOL, w.HWND, w.LPARAM)
        def chaque(h, _):
            if self.u.IsWindowVisible(h):
                pid, nom, n = w.DWORD(), c.create_unicode_buffer(400), w.DWORD(400)
                self.u.GetWindowThreadProcessId(h, c.byref(pid))
                p = self.k.OpenProcess(0x1000, False, pid.value)  # le nom du programme seulement
                if p:
                    if self.k.QueryFullProcessImageNameW(p, 0, nom, c.byref(n)) and nom.value.lower().endswith("\\starcitizen.exe"):
                        trouvees.append(h)
                    self.k.CloseHandle(p)
            return True
        self.u.EnumWindows(chaque, 0)
        aire = lambda h: self.zone(h)[2] * self.zone(h)[3]
        self.fenetre = max(trouvees, key=aire, default=None)
        return self.fenetre

    def prendre(self):
        """Image, ou le motif qui empêche de la prendre."""
        h = self.jeu()
        if not h:
            return "FERME"
        x, y, l, a = self.zone(h)
        if a != HAUTEUR or l < 2560:
            return "COUVERT" if not l else "TAILLE"
        x, y = x + l // 2 + GAUCHE, y + HAUT
        if not all(self.u.GetAncestor(self.u.WindowFromPoint(w.POINT(x + (L - 1) * i // 12, y + (A - 1) * j // 12)), 2) == h for i in range(13) for j in range(13)):
            return "COUVERT"
        ecran = self.u.GetDC(None)
        m = self.g.CreateCompatibleDC(ecran)
        b = self.g.CreateCompatibleBitmap(ecran, L, A)
        ancien = self.g.SelectObject(m, b)
        try:
            entete, points = c.create_string_buffer(struct.pack("<IiiHHIIiiII", 40, L, -A, 1, 32, 0, L * A * 4, 0, 0, 0, 0), 40), c.create_string_buffer(L * A * 4)
            if not self.g.BitBlt(m, 0, 0, L, A, ecran, x, y, 0x00CC0020):
                return "COUVERT"
            self.g.SelectObject(m, ancien)
            return Image(points.raw) if self.g.GetDIBits(m, b, 0, A, points, entete, 0) == A else "COUVERT"
        finally:
            self.g.SelectObject(m, ancien), self.g.DeleteObject(b), self.g.DeleteDC(m), self.u.ReleaseDC(None, ecran)


# ---------- Chiffres ----------
LM, HM = 11, 15  # un chiffre ramené à cette taille


def unite(v):
    u = sum(v) / len(v)
    v = [p - u for p in v]
    n = sum(p * p for p in v) ** .5 or 1
    return [p / n for p in v]


def modeles(bleu=False):
    """[(chiffre, forme)], appris sur l'écran du jeu : un octet signé par point."""
    return [(x, unite([float(o) for o in struct.unpack(f"{LM * HM}b", base64.b64decode(t))])) for x, t in json.loads((ICI / "chiffres.json").read_text("utf-8"))["bleu" if bleu else "rouge"]]


def rangees(im):
    """La liste de la soute : au moins une rangée de texte rouge, puis toutes les 22 lignes environ."""
    b, d = [], None
    for y in range(im.a + 1):
        l = im.r[y][60:150] if y < im.a else []
        n = sum(abs(p - q) > 45 for p, q in zip(l, l[2:])) / 2 if im.bleu else sum(p > 150 for p in l)  # un décor clair n'a pas de contours, un texte si
        if n >= 5 and d is None:
            d = y
        elif n < 5 and d is not None:
            if 9 <= y - d < 11 and im.bleu:  # ligne estompée : ses bords manquent
                d, y = d - 1, y + 1
            if 11 <= y - d <= 17:
                b.append((d, y))
            d = None
    m = []
    for h, z in b:
        if m and 19 <= h - m[-1][0] <= 25:
            m.append((h, z))
        elif len(m) < 2:
            m = [(h, z)]
    return m[:RANGEES] if len(m) >= 2 else []


def titre(im):
    """Le trait clair sous le titre du panneau : il est là même quand la soute est vide."""
    return any(sum(min(im.r[y][x], im.v[y][x], im.b[y][x]) > 150 for x in range(90, 300, 3)) >= 56 for y in range(70, min(125, im.a)))


def glyphes(R, h, b, x0, x1, seuil):
    """Chiffres et points d'une rangée : (gauche, droite, haut, bas). Une colonne qui n'a d'encre qu'en bas est un point : elle sépare aussi les chiffres."""
    mi, t = h + (b - h) * .6, ""
    for x in range(x0, x1):
        y = [y for y in range(h, b) if R[y][x] > seuil]
        t += " " if len(y) < 2 else "." if y[0] >= mi else "c"
    blocs, d = [], 0
    for k in range(1, len(t) + 1):
        if k == len(t) or t[k] != t[d]:
            if t[d] == "c" and k - d >= 3 or t[d] == "." and k - d >= 2:
                blocs.append((d, k))
            d = k
    r = []
    for a, z in blocs:
        if z - a > 15:  # chiffres collés par l'éblouissement : coupés là où l'encre est la plus fine
            encre = [sum(R[y][x0 + i] > seuil for y in range(h, b)) for i in range(z)]
            while z - a > 15:
                m = min(range(a + 7, min(a + 13, z - 3)), key=lambda i: encre[i])
                r.append((a, m))
                a = m
        r.append((a, z))
    o = []
    for a, z in r:
        y = [y for y in range(h, b) if sum(R[y][x] > seuil for x in range(x0 + a, x0 + z)) >= 2]
        o.append((x0 + a, x0 + z, *((y[0], y[-1] + 1) if y else (h, b))))
    return o


def quantite(im, h, b, part=.5, x0=22):
    """Les trois ou quatre chiffres d'un « 12.59 » et sa gauche."""
    v = sorted(im.r[y][x] for y in range(h, b) for x in range(60, 150))
    seuil, debut, x0 = max(92 if im.bleu else 110, v[len(v) // 3] + (v[-20] - v[len(v) // 3]) * part), x0, max(22, x0)
    while x0 < 100 and sum(im.r[y][x0] > seuil for y in range(h, b)) > (b - h) * .7:  # décor clair à gauche du panneau
        x0 += 1
    g = glyphes(im.r, h, b, x0, 185, seuil)
    if debut > 22 and g and g[0][0] > debut + 14:  # la ligne commence trop loin des autres : son premier chiffre manque
        return None, 0
    o, point = [], None
    for a, z, t, q in g:  # le panneau glisse de côté quand la tourelle tourne : la ligne commence où commence son texte
        if z - a <= 5 and t > h + (b - h) * .5:
            if point is not None or not o:
                return None, 0
            point = len(o)
        else:
            ecart = a - o[-1][1] if im.bleu and o else 0
            if ecart >= 14 or ecart >= 7 and point not in (None, len(o)):  # un chiffre trop pâle a été sauté : la suite serait « SCU »
                return None, 0
            if ecart >= 7 and point is None:  # sur une ligne grise, le point se devine à l'écart
                point = len(o)
            o.append((a, z, t, q))
        if point is not None and len(o) == point + 2:
            return (o, g[0][0]) if point <= (2 if im.bleu else 3) else (None, 0)
    return None, 0


def qualite(im, h, b, x):
    o = []
    for g in glyphes(im.r, h, b, x + 232, min(im.l - 2, x + 296), 145 if im.bleu else 170):
        if g[3] - g[2] >= 9:
            o = [g] if o and g[0] - o[-1][1] > 6 else [*o, g]
    return o if len(o) == 3 else None


def point(P, x, y):
    i, j = int(x), int(y)
    f, g = x - i, y - j
    return (P[j][i] * (1 - f) + P[j][i + 1] * f) * (1 - g) + (P[j + 1][i] * (1 - f) + P[j + 1][i + 1] * f) * g


def formes(im, a, z, h, b):
    """Un chiffre dans la couleur la moins éblouie, avec de petits décalages."""
    choix = None
    for P in (im.r, im.v, im.b):
        v = [P[y][x] for y in range(h, b) for x in range(a, z)]
        if max(v) - min(P[y][x] for y in range(h, b) for x in range(a - 1, z + 1)) >= 70:
            q = sum(p >= 248 for p in v) / len(v)
            if choix is None or q < choix[0] - .02:
                choix = q, P
    P, k, x, y = choix[1] if choix else im.r, 13 / (b - h), (a + z - 1) / 2, (h + b - 1) / 2
    return [unite([point(P, x + dx + (i - LM // 2) / k, y + dy + (j - HM // 2) / k) for j in range(HM) for i in range(LM)]) for dx in (0, -.5, .5) for dy in (0, -.5, .5)]


def ressemble(v, w):
    return sum(map(float.__mul__, v, w))


def chiffre(im, g, connus):
    """(chiffre, doute) : le doute approche 1 quand un autre chiffre ressemble autant."""
    f, proches = formes(im, *g), {}
    for e, x, m in sorted(((1 - ressemble(f[0], m), x, m) for x, m in connus), key=lambda t: t[0]):
        if len(proches.get(x, ())) < 2 and (x in proches or len(proches) < 4):
            proches.setdefault(x, []).append(1 - max(ressemble(v, m) for v in f))
    t = sorted((sum(l) / len(l), x) for x, l in proches.items())
    return t[0][1], t[0][0] / (t[1][0] or 1)


def chiffre_qualite(im, g, connus):
    """L'éblouissement remplit 0, 6 et 8 : seuls leurs trous, dans le rouge, les distinguent. « ? » si rien n'est net."""
    x, doute = chiffre(im, g, connus)
    if x in "068" and not im.bleu:
        a, z, h, b = g
        k, cx, cy = 13 / (b - h), (a + z - 1) / 2, (h + b - 1) / 2
        trou = lambda lignes: min(sum(point(im.r, cx + (i - LM // 2) / k, cy + (j - HM // 2) / k) for i in (4, 5, 6)) / 3 for j in lignes)
        haut, bas = trou((3, 4, 5)), trou((8, 9, 10))
        if haut < 175 and bas < 215:
            return "8"
        if haut >= 240 and bas < 200:
            return "6"
        if haut < 205 or bas < 235:
            return "?"
        x = "0"
    return x if doute <= .75 else "?"


def quantites_lues(im, lignes, connus):
    """([quantité en centièmes, None au moindre doute], [gauche], [quantité presque sûre]) des lignes, ou None si aucune n'est sûre."""
    quantites, gauches, presque = [], [], []
    for h, b in lignes:
        essais = []
        for part in (.2, .3, .4, .5, .6) if im.bleu else (.5,):  # plusieurs découpages : le plus net l'emporte
            g, x = quantite(im, h, b, part, gauches[-1] - 7 if gauches else 22)  # les lignes sont presque alignées
            l = [chiffre(im, u, connus) for u in g or []]
            if l:
                essais.append((max(d for _, d in l), "".join(x for x, _ in l), x))
        presque.append(int(min(essais)[1]) if essais and min(essais)[0] <= SEUIL else None)
        if not essais or min(essais)[0] > (.65 if im.bleu else SEUIL):
            quantites.append(None)
            gauches.append(gauches[-1] - 1 if gauches else 22)
            continue
        quantites.append(int(min(essais)[1]))
        gauches.append(min(essais)[2])
    return (quantites, gauches, presque) if rangee(quantites) and any(q is not None for q in quantites) else None


def rangee(quantites):
    """Le jeu range la liste par quantité : un désordre trahit une erreur."""
    l = [q for q in quantites if q is not None]
    return l == sorted(l, reverse=True)


# ---------- Noms ----------
class Guid(c.Structure):
    _fields_ = [("a", c.c_uint32), ("b", c.c_uint16), ("c", c.c_uint16), ("d", c.c_ubyte * 8)]

    def __init__(self, t):
        h = bytes.fromhex(t.replace("-", ""))
        super().__init__(int.from_bytes(h[:4], "big"), int.from_bytes(h[4:6], "big"), int.from_bytes(h[6:8], "big"), (c.c_ubyte * 8)(*h[8:]))


class Rect(c.Structure):
    _fields_ = [(n, c.c_float) for n in "xylh"]


class Objet:
    """Un objet de Windows (WinRT), appelé par le rang de sa méthode."""
    def __init__(self, p):
        self.p = p

    def appel(self, rang, *args, types=()):
        table = c.cast(self.p, c.POINTER(c.POINTER(c.c_void_p))).contents
        r = c.WINFUNCTYPE(c.c_long, c.c_void_p, *types)(table[rang])(self.p, *args)
        if r < 0:
            raise OSError(f"Windows a refusé la lecture du texte ({r & 0xFFFFFFFF:08X})")

    def lire(self, rang, genre, *args, types=()):
        v = genre()
        self.appel(rang, *args, c.byref(v), types=(*types, c.c_void_p))
        return v

    def objet(self, rang, *args, types=()):
        p = self.lire(rang, c.c_void_p, *args, types=types).value
        if not p:
            raise OSError("Windows n'a aucune langue pour lire le texte")
        return Objet(p)

    def comme(self, guid):
        return self.objet(0, c.byref(Guid(guid)), types=(c.c_void_p,))

    def __del__(self):
        try:
            c.WINFUNCTYPE(c.c_ulong, c.c_void_p)(c.cast(self.p, c.POINTER(c.POINTER(c.c_void_p))).contents[2])(self.p)
        except (TypeError, AttributeError):  # Python se ferme
            pass


class Lecteur:
    """Lecture de texte intégrée à Windows : tout se passe sur ce PC."""
    def __init__(self):
        self.base = b = c.WinDLL("combase")
        b.WindowsCreateString.argtypes, b.WindowsDeleteString.argtypes = [c.c_wchar_p, c.c_uint32, c.c_void_p], [c.c_void_p]
        b.WindowsGetStringRawBuffer.argtypes, b.WindowsGetStringRawBuffer.restype = [c.c_void_p, c.c_void_p], c.c_wchar_p
        b.RoGetActivationFactory.argtypes, b.RoInitialize.argtypes = [c.c_void_p, c.c_void_p, c.c_void_p], [c.c_int]
        b.RoInitialize(1)
        self.tampons = self.usine("Windows.Security.Cryptography.CryptographicBuffer", "320b7e22-3cb0-4cdf-8663-1d28910065eb")
        self.images = self.usine("Windows.Graphics.Imaging.SoftwareBitmap", "df0385db-672f-4a9d-806e-c2442f343e86")
        self.moteur = self.usine("Windows.Media.Ocr.OcrEngine", "5bffa85a-3384-3540-9940-699120d428a8").objet(10)

    def usine(self, nom, guid):
        t, p = c.c_void_p(), c.c_void_p()
        self.base.WindowsCreateString(nom, len(nom), c.byref(t))
        r = self.base.RoGetActivationFactory(t, c.byref(Guid(guid)), c.byref(p))
        self.base.WindowsDeleteString(t)
        if r < 0 or not p.value:
            raise OSError("La lecture de texte de Windows est absente")
        return Objet(p.value)

    def mots(self, gris, l, a):
        """[(texte, x, y du milieu)] d'une image en niveaux de gris."""
        tampon = self.tampons.objet(9, len(gris), gris, types=(c.c_uint32, c.c_char_p))
        image = self.images.objet(9, tampon.p, 62, l, a, types=(c.c_void_p, c.c_int, c.c_int, c.c_int))  # 62 : Gray8
        tache = self.moteur.objet(6, image.p, types=(c.c_void_p,))
        etat, fin = tache.comme("00000036-0000-0000-c000-000000000046"), time.monotonic() + 5
        while not (s := etat.lire(7, c.c_int).value):
            if time.monotonic() > fin:
                raise OSError("La lecture du texte n'a pas répondu")
            time.sleep(.01)
        if s != 1:
            raise OSError("La lecture du texte a échoué")
        o, lignes = [], tache.objet(8).objet(6)
        for i in range(lignes.lire(7, c.c_uint32).value):
            mots = lignes.objet(6, i, types=(c.c_uint32,)).objet(6)
            for j in range(mots.lire(7, c.c_uint32).value):
                m = mots.objet(6, j, types=(c.c_uint32,))
                r, t = m.lire(6, Rect), m.lire(7, c.c_void_p)
                o.append((self.base.WindowsGetStringRawBuffer(t, None) or "", r.x, r.y + r.h / 2))
                self.base.WindowsDeleteString(t)
        return o


def nommer(texte):
    """Le minerai le plus proche du texte lu, ou "" ."""
    mots = [m for m in (simple(m.replace("0", "O").replace("1", "I")) for m in texte.split("(")[0].split()) if len(m) > 2]
    for t in ("".join(mots), *mots):
        t = "g" + t[1:] if t[:2] == "ao" else t  # le G et le « LD » de Gold, éblouis
        t = "gold" if t in ("gou", "goun", "bold", "golo") else t
        p = difflib.get_close_matches(t, NOMS, 1, .7) if len(t) >= 3 else []
        if p:
            return NOMS[p[0]]
    return ""


# Un réglage rattrape ce qu'un autre manque : (rouge seul ou couleur la plus sombre, agrandissement, seuil, contraste), le plus sûr d'abord
REGLAGES = (("r", 2, 200, 4.5), ("r", 2, 150, 2.5), ("r", 4, 150, 2.5), ("r", 3, 200, 4.5), ("m", 2, 200, 4.5))


def nom(im, h, b, lecteur, x=77):
    """Le minerai d'une rangée. Le fond bleu n'a pas de rouge, et le seuil amincit les lettres éblouies."""
    x0, l, h0, a = x + 71, 150, max(0, h - 5), b - h + 10
    for couleur, z, seuil, force in REGLAGES:
        P = [[max(0, min(255, ((r if couleur == "r" else min(r, v, u)) - seuil) * force)) for r, v, u in zip(*(p[min(y, im.a - 1)][x0:x0 + l + 1] for p in (im.r, im.v, im.b)))] for y in range(h0, h0 + a + 1)]
        bord, large = 16, l * z + 32
        vide = bytes(large) * bord
        gris = vide + b"".join(bytes(bord) + bytes(int(point(P, i / z, j / z)) for i in range(l * z)) + bytes(bord) for j in range(a * z)) + vide
        n = nommer(" ".join(t for _, t in sorted((x, t) for t, x, _ in lecteur.mots(gris, large, a * z + 2 * bord))))
        if n:
            return n
    return ""


# ---------- Suivi ----------
class Minerai:
    """Une ligne de la soute, suivie d'une lecture à l'autre : son nom et sa qualité sont confirmés par plusieurs lectures."""
    def __init__(self):
        self.noms, self.chiffres = {}, [{}, {}, {}]

    def noter(self, nom, qualite):
        if nom:
            self.noms[nom] = self.noms.get(nom, 0) + 1
        for v, x in zip(self.chiffres, qualite or ""):
            if x != "?":
                v[x] = v.get(x, 0) + 1

    @staticmethod
    def sur(votes):
        """La réponse donnée au moins deux fois, et trois fois plus souvent que toute autre."""
        l = sorted(votes.items(), key=lambda t: -t[1])
        return l[0][0] if l and l[0][1] >= 2 and (len(l) == 1 or l[0][1] >= 3 * l[1][1]) else ""

    @property
    def nom(self):
        return self.sur(self.noms)

    @property
    def qualite(self):
        q = [self.sur(v) for v in self.chiffres]
        if self.nom == INERTE or not any(q):
            return ""
        if all(q):
            return "".join(q)
        possibles = [v for v in QUALITES.get(self.nom, ()) if all(not a or a == b for a, b in zip(q, v))]
        return possibles[0] if len(possibles) == 1 else ""  # un chiffre illisible, mais une seule qualité possible

    def accepte(self, nom, qualite):
        """Cette ligne, lue avec ce nom et cette qualité, peut-elle être la même ?"""
        return bool(nom) and nom == self.nom and all(x == "?" or not self.sur(v) or x == self.sur(v) for v, x in zip(self.chiffres, qualite or ""))


class Session:
    """Ce que contient la soute, et ce qui y est entré depuis le départ. Les quantités sont en centièmes de SCU."""
    def __init__(self):
        self.lignes, self.depart, self.acquis, self.garde, self.attente, self.fois = [], None, {}, 0, None, 0

    def zero(self):
        self.depart, self.acquis, self.garde = list(self.lignes) or None, {}, 0

    def lecture(self, quantites):
        """Vrai si ces quantités sont celles affichées. Une nouvelle liste doit être lue deux fois de suite, trois si la soute se vide."""
        if quantites == [q for q, _ in self.lignes]:
            self.attente = None
            return True
        self.fois = self.fois + 1 if quantites == self.attente else 1
        self.attente = quantites
        return False

    def prete(self):
        return self.attente is not None and self.fois >= (3 if sum(self.attente) < sum(q for q, _ in self.lignes) else 2)

    def adopter(self, vus):
        """vus = [(nom, qualité)] des lignes confirmées."""
        libres, neuves, avant = list(self.lignes), [], sum(q for q, _ in self.lignes)
        for q, (nom, qualite) in zip(self.attente, vus):
            pareil = [l for l in libres if l[0] == q and (not nom or not l[1].nom or l[1].accepte(nom, qualite))]
            neuves.append([q, pareil[0][1] if len(pareil) == 1 else None, nom, qualite])
            if len(pareil) == 1:
                libres.remove(pareil[0])
        for n in neuves:  # une ligne qui a grossi garde son identité si une seule convient
            if n[1] is None:
                possibles = [l for l in libres if l[0] < n[0] and l[1].accepte(n[2], n[3])]
                if len(possibles) == 1:
                    n[1] = possibles[0][1]
                    libres.remove(possibles[0])
        reste = [n for n in neuves if n[1] is None]
        if len(reste) == len(libres) == 1 and libres[0][0] < reste[0][0] and (not reste[0][2] or not libres[0][1].nom or libres[0][1].accepte(*reste[0][2:])):
            reste[0][1] = libres[0][1]  # une seule a changé, et rien ne dit que c'en est une autre
        for n in reste:
            n[1] = n[1] or Minerai()
        if self.depart is not None and sum(self.attente) < avant - 10:  # soute vidée : ce qui a été gagné jusque-là est acquis
            self.garde, self.acquis, self.depart = self.gagne(), self.gains(), None
        self.lignes, self.attente = [(q, m) for q, m, *_ in neuves], None
        if self.depart is None:
            self.depart = list(self.lignes)

    def gains(self):
        """{minerai: centièmes de SCU}, "" pour les lignes pas encore nommées."""
        g, ici = {}, {id(m) for _, m in self.lignes}
        for q, m in self.lignes:
            g[m.nom] = g.get(m.nom, 0) + q
        for q, m in self.depart or []:
            if len(self.lignes) < RANGEES or id(m) in ici:  # au-delà de sept lignes, le jeu cache les plus petites : elles n'ont pas disparu
                g[m.nom] = g.get(m.nom, 0) - q
        o = {n: max(0, q) for n, q in g.items()}
        for n, q in self.acquis.items():
            o[n] = o.get(n, 0) + q
        return {n: q for n, q in o.items() if q}

    def gagne(self):
        ici = {id(m) for _, m in self.lignes}
        return max(0, sum(q for q, _ in self.lignes) - sum(q for q, m in self.depart or [] if len(self.lignes) < RANGEES or id(m) in ici)) + self.garde

    def vue(self):
        g = self.gains()
        return {"lignes": [{"q": q / 100, "nom": m.nom, "qualite": m.qualite} for q, m in self.lignes], "total": sum(q for q, _ in self.lignes) / 100, "gagne": self.gagne() / 100,
                "gains": [[n, q / 100] for n, q in sorted(g.items(), key=lambda t: (not t[0], -t[1]))]}


class Soute:
    def __init__(self, liaison, garder=True):
        self.liaison, self.garder, self.verrou, self.appel = liaison, garder, threading.RLock(), threading.Event()
        self.session, self.motif, self.moment, self.fil = Session(), "ARRET", 0, None
        self.actif = garder and donnees.lire("soute.json", {}).get("actif") is True
        self.connus, self.lecteur, self.rangs = None, None, []
        self.releve = str(time.time_ns())  # change à chaque nouveau départ du compte

    def vue(self):
        with self.verrou:
            return {"actif": self.actif, "motif": self.motif, "vu": self.moment, "releve": self.releve, **self.session.vue()}

    def activer(self, oui):
        with self.verrou:
            self.actif, self.motif = oui, "ATTENTE" if oui else "ARRET"
            if self.garder:
                donnees.DOSSIER.mkdir(parents=True, exist_ok=True)
                (donnees.DOSSIER / "soute.json").write_text(json.dumps({"actif": oui}), "utf-8")
        self.lancer()
        self.appel.set()
        self.liaison.reveiller()

    def zero(self):
        with self.verrou:
            self.session.zero()
            self.releve = str(time.time_ns())
        self.liaison.reveiller()

    def exemple(self):
        """Soute de la démonstration."""
        for liste in ([(1180, INERTE, ""), (72, "Gold", "???"), (35, "Borase", "584")], [(1259, INERTE, ""), (898, "Lindinium", "305"), (100, "Tungsten", "530"), (74, "Lindinium", "585"), (72, "Gold", "???"), (35, "Borase", "584")]):
            self.session.attente = [q for q, *_ in liste]
            self.session.adopter([(n, q) for _, n, q in liste])
            for (_, m), (_, n, q) in zip(self.session.lignes, liste):
                m.noter(n, q), m.noter(n, q)
        self.actif, self.motif = True, "OK"

    def lancer(self):
        with self.verrou:
            if self.actif and self.garder and not (self.fil and self.fil.is_alive()):
                self.fil = threading.Thread(target=self.boucle, daemon=True)
                self.fil.start()

    def au_poste(self):
        t = self.liaison.trame if self.liaison.phase == "direct" and not self.liaison.muet else None
        e = ((t or {}).get("actor") or {}).get("state") or {}
        return "MOLE_Turret" in str(e.get("seat_name")) and str(e.get("operator_mode")).endswith("_MINING")

    def dire(self, motif):
        with self.verrou:
            change = motif != self.motif
            self.motif = motif
        if change:
            self.liaison.reveiller()

    def boucle(self):
        c.windll.kernel32.SetThreadPriority(c.c_void_p(-2), -2)  # le jeu d'abord
        ecran = Ecran()
        while self.actif:
            debut = time.monotonic()
            try:
                if not self.au_poste():
                    self.dire("POSTE")
                else:
                    im = ecran.prendre()
                    self.dire(im if isinstance(im, str) else self.lire(im))
            except Exception as e:  # une image inattendue ne doit pas arrêter le suivi
                print(f"Soute : {type(e).__name__} {e}")
                self.dire("PANNE")
            self.appel.wait(max(1, RYTHME - (time.monotonic() - debut)))
            self.appel.clear()

    def lire(self, im):
        """Lit une image et met la session à jour. Rend l'état à afficher."""
        self.connus = self.connus or (modeles(), modeles(True))
        vide, vues = titre(im), []
        for v, connus in zip((im, im.en_bleu()), self.connus):
            lignes = rangees(v)
            vues.append((len(lignes), v, connus, lignes, *(quantites_lues(v, lignes, connus) or (None, None, None))))
        _, im, connus, lignes, quantites, gauches, presque = max(vues, key=lambda t: (t[0], sum(q is not None for q in t[4] or [])))  # la couleur où l'on voit le plus de lignes
        if not lignes:
            return "VIDE" if vide else self.douteux()
        quantites = quantites and self.completer(quantites, presque)
        if not quantites:
            return self.douteux()
        if None in quantites:
            return self.motif if self.motif == "OK" else "ATTENTE"
        with self.verrou:
            meme = self.session.lecture(quantites)
            if not meme and not self.session.prete():
                return self.motif if self.motif == "OK" else "ATTENTE"
            manquent = [not meme or not m.nom or not m.qualite for _, m in self.session.lignes] if meme else [True] * len(lignes)
            nommes = [m.nom for _, m in self.session.lignes] if meme else [""] * len(lignes)
        vus = []
        for (h, b), x, m, n in zip(lignes, gauches, manquent, nommes):  # hors du verrou : c'est la partie longue
            q = qualite(im, h, b, x) if m and n != INERTE else None
            vus.append(("" if n else self.nommer(im, h, b, x), "".join(chiffre_qualite(im, u, connus) for u in q) if q else ""))
        with self.verrou:
            if not meme:
                if self.session.attente != quantites:
                    return "ATTENTE"
                self.session.adopter(vus)
            avant = self.session.vue()
            for (_, m), v in zip(self.session.lignes, vus):
                m.noter(*v)
            change = not meme or self.session.vue() != avant
            self.moment = int(time.time())
        if change:
            self.liaison.reveiller()
        return "OK"

    def douteux(self):
        """Une vue manquée en passant ne vaut pas un avertissement."""
        return "OK" if self.motif == "OK" and time.time() - self.moment < 20 else "ILLISIBLE"

    def completer(self, quantites, presque=()):
        """Une ligne douteuse reprend sa valeur lue dans les 40 dernières secondes, si aucune autre ligne n'a changé depuis.
        À défaut, une valeur presque sûre est retenue quand trois lectures au moins la donnent, et trois sur quatre."""
        t = time.monotonic()
        self.rangs = [r for r in self.rangs if t - r[0] < 40]
        if any(len(l) != len(quantites) or any(None not in (a, b) and a != b for a, b in zip(l, quantites)) for _, l, _ in self.rangs):
            self.rangs = []
        self.rangs.append((t, quantites, presque or quantites))
        plein = [next((l[n] for _, l, _ in reversed(self.rangs) if l[n] is not None), None) for n in range(len(quantites))]
        for n, q in enumerate(plein):
            if q is None:
                votes = [p[n] for _, _, p in self.rangs if p[n] is not None]
                x = max(votes, key=votes.count, default=None)
                if votes.count(x) >= 3 and votes.count(x) >= .75 * len(votes):
                    plein[n] = x
        return plein if rangee(plein) else None

    def nommer(self, im, h, b, x):
        if self.lecteur is None:
            try:
                self.lecteur = Lecteur()
            except (OSError, AttributeError) as e:  # Windows sans lecture de texte : les quantités restent
                print(f"Soute : {e}")
                self.lecteur = False
        return nom(im, h, b, self.lecteur, x) if self.lecteur else ""
