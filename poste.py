"""Ce que la console fait avec Windows : icône près de l'horloge, départ avec le jeu, raccourcis clavier, place de la fenêtre.

Les raccourcis agissent sur la console seulement : aucune touche n'est simulée dans le jeu."""
import ctypes as c, json, sys, threading, time, winreg
from ctypes import wintypes as w

import bureau, nouveautes, traces
from chemins import FIGE, MAGASIN
from langue import message

DEMARRAGE, NOM = r"Software\Microsoft\Windows\CurrentVersion\Run", "VerseConsole"
TITRES = ("Console de bord", "Verse Console")  # titre de la page selon la langue
CTRL, ALT, MAJ = 2, 1, 4
GESTES = ("precedent", "suivant", "montrer", "aide")
DEFAUT = {"avec_jeu": False, "retenir": True, "raccourcis": False, "vu": False, "place": None,
          "touches": {"precedent": [CTRL | ALT, 0x21], "suivant": [CTRL | ALT, 0x22], "montrer": [CTRL | ALT, 0x24], "aide": [CTRL | ALT, 0x48]}}
APPEL, TOUCHES, BULLE = 0x8001, 0x8002, 0x8003

u, k, s, o = (c.WinDLL(n) for n in ("user32", "kernel32", "shell32", "ole32"))
WNDPROC = c.WINFUNCTYPE(c.c_ssize_t, w.HWND, w.UINT, w.WPARAM, w.LPARAM)
ENUM = c.WINFUNCTYPE(w.BOOL, w.HWND, w.LPARAM)
BFF = c.WINFUNCTYPE(c.c_int, w.HWND, w.UINT, w.LPARAM, w.LPARAM)


class WNDCLASS(c.Structure):
    _fields_ = [("style", w.UINT), ("proc", WNDPROC), ("a", c.c_int), ("b", c.c_int), ("inst", w.HINSTANCE), ("icone", w.HICON), ("curseur", w.HANDLE), ("fond", w.HBRUSH), ("menu", w.LPCWSTR), ("nom", w.LPCWSTR)]


class NID(c.Structure):
    _fields_ = [("taille", w.DWORD), ("h", w.HWND), ("id", w.UINT), ("drap", w.UINT), ("rappel", w.UINT), ("icone", w.HICON), ("bulle", w.WCHAR * 128), ("etat", w.DWORD), ("masque", w.DWORD),
                ("info", w.WCHAR * 256), ("version", w.UINT), ("titre", w.WCHAR * 64), ("genre", w.DWORD), ("guid", c.c_byte * 16), ("grande", w.HICON)]


class PROCESSUS(c.Structure):
    _fields_ = [("taille", w.DWORD), ("a", w.DWORD), ("pid", w.DWORD), ("b", c.c_void_p), ("c", w.DWORD), ("d", w.DWORD), ("e", w.DWORD), ("f", w.LONG), ("g", w.DWORD), ("nom", w.WCHAR * 260)]


class ECRAN(c.Structure):
    _fields_ = [("taille", w.DWORD), ("tout", w.RECT), ("libre", w.RECT), ("drap", w.DWORD)]


class PARCOURIR(c.Structure):
    _fields_ = [("h", w.HWND), ("racine", c.c_void_p), ("nom", c.c_void_p), ("titre", w.LPCWSTR), ("drap", w.UINT), ("rappel", BFF), ("param", w.LPARAM), ("image", c.c_int)]


def _types(f, retour, *args):
    f.restype, f.argtypes = retour, args


_types(u.DefWindowProcW, c.c_ssize_t, w.HWND, w.UINT, w.WPARAM, w.LPARAM)
_types(u.CreateWindowExW, w.HWND, w.DWORD, w.LPCWSTR, w.LPCWSTR, w.DWORD, *[c.c_int] * 4, w.HWND, w.HMENU, w.HINSTANCE, c.c_void_p)
_types(u.PostMessageW, w.BOOL, w.HWND, w.UINT, w.WPARAM, w.LPARAM)
_types(u.LoadIconW, w.HICON, w.HINSTANCE, c.c_void_p)
_types(u.CreatePopupMenu, w.HMENU)
_types(u.AppendMenuW, w.BOOL, w.HMENU, w.UINT, c.c_size_t, w.LPCWSTR)
_types(u.TrackPopupMenu, c.c_int, w.HMENU, w.UINT, c.c_int, c.c_int, c.c_int, w.HWND, c.c_void_p)
_types(u.DestroyMenu, w.BOOL, w.HMENU)
_types(u.RegisterHotKey, w.BOOL, w.HWND, c.c_int, w.UINT, w.UINT)
_types(u.UnregisterHotKey, w.BOOL, w.HWND, c.c_int)
_types(u.EnumWindows, w.BOOL, ENUM, w.LPARAM)
_types(u.GetWindowRect, w.BOOL, w.HWND, c.POINTER(w.RECT))
_types(u.SetWindowPos, w.BOOL, w.HWND, w.HWND, *[c.c_int] * 4, w.UINT)
_types(u.MonitorFromWindow, w.HANDLE, w.HWND, w.DWORD)
_types(u.MonitorFromRect, w.HANDLE, c.POINTER(w.RECT), w.DWORD)
_types(u.GetMonitorInfoW, w.BOOL, w.HANDLE, c.POINTER(ECRAN))
_types(k.CreateToolhelp32Snapshot, w.HANDLE, w.DWORD, w.DWORD)
_types(k.Process32FirstW, w.BOOL, w.HANDLE, c.POINTER(PROCESSUS))
_types(k.Process32NextW, w.BOOL, w.HANDLE, c.POINTER(PROCESSUS))
_types(k.CloseHandle, w.BOOL, w.HANDLE)
_types(k.GetModuleHandleW, w.HMODULE, w.LPCWSTR)
_types(s.Shell_NotifyIconW, w.BOOL, w.DWORD, c.POINTER(NID))
_types(s.ExtractIconW, w.HICON, w.HINSTANCE, w.LPCWSTR, w.UINT)
_types(s.SHBrowseForFolderW, c.c_void_p, c.POINTER(PARCOURIR))
_types(s.SHGetPathFromIDListW, w.BOOL, c.c_void_p, w.LPWSTR)
_types(o.CoTaskMemFree, None, c.c_void_p)
for f in (u.IsWindowVisible, u.IsIconic, u.IsZoomed, u.SetForegroundWindow, u.DestroyWindow):
    _types(f, w.BOOL, w.HWND)
_types(u.ShowWindow, w.BOOL, w.HWND, c.c_int)
_types(u.GetWindowTextW, c.c_int, w.HWND, w.LPWSTR, c.c_int)
_types(u.GetClassNameW, c.c_int, w.HWND, w.LPWSTR, c.c_int)


def vrais_points():
    """Mesures en vrais points de l'écran, pour ce fil seulement."""
    try:
        u.SetThreadDpiAwarenessContext.argtypes, u.SetThreadDpiAwarenessContext.restype = [c.c_void_p], c.c_void_p
        u.SetThreadDpiAwarenessContext(c.c_void_p(-4))
    except AttributeError:
        pass


def tourne(nom="starcitizen.exe"):
    """Un programme de ce nom est-il lancé ? Seule la liste des noms est lue."""
    h = k.CreateToolhelp32Snapshot(2, 0)
    if h in (None, w.HANDLE(-1).value):
        return False
    p = PROCESSUS(taille=c.sizeof(PROCESSUS))
    try:
        encore = k.Process32FirstW(h, c.byref(p))
        while encore:
            if p.nom.lower() == nom:
                return True
            encore = k.Process32NextW(h, c.byref(p))
        return False
    finally:
        k.CloseHandle(h)


def fenetres():
    """Fenêtres de la console ouvertes par Edge, Chrome ou Brave, sans barre d'adresse."""
    r = []

    def chaque(h, _):
        titre, classe = c.create_unicode_buffer(80), c.create_unicode_buffer(40)
        if u.IsWindowVisible(h) and u.GetWindowTextW(h, titre, 80) and titre.value in TITRES and u.GetClassNameW(h, classe, 40) and classe.value.startswith("Chrome_WidgetWin"):
            r.append(h)
        return True
    u.EnumWindows(ENUM(chaque), 0)
    return r


def _coins(r):
    return [r.left, r.top, r.right, r.bottom]


def place(h):
    """Où se trouve une fenêtre : ses coins, son écran, agrandie ou non. None si elle est réduite ou en plein écran, qu'on ne rétablit jamais."""
    r, e = w.RECT(), ECRAN(taille=c.sizeof(ECRAN))
    if u.IsIconic(h) or not u.GetWindowRect(h, c.byref(r)) or not u.GetMonitorInfoW(u.MonitorFromWindow(h, 2), c.byref(e)):
        return None
    if _coins(r) == _coins(e.tout):
        return None
    return {"coins": _coins(r), "ecran": _coins(e.tout), "agrandie": bool(u.IsZoomed(h))}


def placer(h, p):
    """Remet une fenêtre où elle était, si cet écran est encore branché."""
    x, y, d, b = p["coins"]
    if not u.MonitorFromRect(c.byref(w.RECT(x, y, d, b)), 0):
        return False
    u.ShowWindow(h, 9)
    u.SetWindowPos(h, None, x, y, d - x, b - y, 0x14)
    if p["agrandie"]:
        u.ShowWindow(h, 3)
    return True


_choix = threading.Lock()


def parcourir(titre):
    """Le sélecteur de dossier de Windows. Rend le chemin, vide si le joueur annule."""
    if not _choix.acquire(blocking=False):
        return ""  # déjà ouvert
    try:
        o.CoInitialize(None)

        def devant(h, m, *_):
            if m == 1:
                u.SetWindowPos(h, w.HWND(-1), 0, 0, 0, 0, 0x43)
                u.SetForegroundWindow(h)
            return 0
        rappel, chemin = BFF(devant), c.create_unicode_buffer(1024)
        nom = c.create_unicode_buffer(260)
        p = s.SHBrowseForFolderW(c.byref(PARCOURIR(titre=titre, nom=c.cast(nom, c.c_void_p), drap=0x241, rappel=rappel)))
        if p:
            s.SHGetPathFromIDListW(p, chemin)
            o.CoTaskMemFree(p)
        o.CoUninitialize()
        return chemin.value
    finally:
        _choix.release()


def touche_valable(t):
    if not (isinstance(t, list) and len(t) == 2 and all(type(x) is int for x in t)):
        return False
    m, v = t
    if not 0 <= m <= 7 or not 8 <= v <= 254 or v in (0x10, 0x11, 0x12, 0x14, 0x5B, 0x5C) or 0xA0 <= v <= 0xA5:
        return False
    return bool(m & (CTRL | ALT)) or 0x70 <= v <= 0x87  # seule, une touche ordinaire manquerait au jeu


class Poste:
    def __init__(self, fichier, port, liaison, langue=lambda: None, programme=None, cle=DEMARRAGE):
        self.fichier, self.port, self.liaison, self.langue, self.cle = fichier, port, liaison, langue, cle
        self.programme = programme or (sys.executable if FIGE and not MAGASIN else "")
        self.arreter, self.h, self.refusees, self.bulles = lambda: None, None, [], []
        self.verrou, self.pose, self.fini = threading.RLock(), 0, False
        self.d = json.loads(json.dumps(DEFAUT))
        try:
            lu = json.loads(fichier.read_text("utf-8"))
            self.d.update({n: lu[n] for n in ("avec_jeu", "retenir", "raccourcis", "vu") if isinstance(lu.get(n), bool)})
            self.d["touches"].update({n: t for n, t in lu.get("touches", {}).items() if n in GESTES and (t is None or touche_valable(t))})
            p = lu.get("place")
            if p and all(len(p[n]) == 4 and all(type(x) is int for x in p[n]) for n in ("coins", "ecran")):
                self.d["place"] = {"coins": p["coins"], "ecran": p["ecran"], "agrandie": p.get("agrandie") is True}
        except (OSError, ValueError, AttributeError, TypeError, KeyError):
            pass

    # ---------- Réglages ----------
    def garder(self):
        if self.fichier:
            try:
                self.fichier.write_text(json.dumps(self.d), "utf-8")
            except OSError:
                traces.noter("windows", "réglages non enregistrés")

    def etat(self):
        with self.verrou:
            return {"avec_jeu": self.d["avec_jeu"], "possible": bool(self.programme and self.fichier), "retenir": self.d["retenir"], "raccourcis": self.d["raccourcis"], "touches": dict(self.d["touches"]), "refusees": list(self.refusees)}

    def regler(self, d):
        """Rend un code d'erreur, ou None. Lève ValueError si la demande n'a pas de sens."""
        if not d or set(d) - {"avec_jeu", "retenir", "raccourcis", "touches"} or any(type(d[n]) is not bool for n in d if n != "touches"):
            raise ValueError
        t = d.get("touches", {})
        if not isinstance(t, dict) or set(t) - set(GESTES) or not all(v is None or touche_valable(v) for v in t.values()):
            raise ValueError
        with self.verrou:
            touches = {**self.d["touches"], **t}
            prises = [tuple(v) for v in touches.values() if v]
            if len(prises) != len(set(prises)):
                return "DOUBLE"
            if "avec_jeu" in d:
                if not self.etat()["possible"]:
                    raise ValueError
                if not self.demarrage(d["avec_jeu"]):
                    return "REFUS"
            self.d.update({**d, "touches": touches})
            self.garder()
        if {"raccourcis", "touches"} & set(d) and self.h:
            self.pret.clear()
            u.PostMessageW(self.h, TOUCHES, 0, 0)
            self.pret.wait(2)

    def demarrage(self, oui):
        """La console attend le jeu dès l'ouverture de Windows, pour ce compte seulement."""
        try:
            with winreg.CreateKey(winreg.HKEY_CURRENT_USER, self.cle) as r:
                if oui:
                    winreg.SetValueEx(r, NOM, 0, winreg.REG_SZ, f'"{self.programme}" --attendre' + (f" --port {self.port}" if self.port != 8642 else ""))
                else:
                    try:
                        winreg.DeleteValue(r, NOM)
                    except FileNotFoundError:
                        pass
            traces.noter("windows", f"départ avec le jeu {'activé' if oui else 'coupé'}")
            return True
        except OSError:
            return False

    # ---------- Fenêtre ----------
    def ouvrir(self):
        """Montre la fenêtre déjà ouverte, ou en ouvre une là où elle était."""
        vrais_points()
        avant = fenetres()
        if avant and self.liaison.vues["pc"]:
            if u.IsIconic(avant[0]):
                u.ShowWindow(avant[0], 9)
            u.SetForegroundWindow(avant[0])
            return
        self.pose = time.monotonic() + 15  # la place par défaut n'est pas retenue
        bureau.ouvrir(f"http://127.0.0.1:{self.port}")
        p = self.d["place"] if self.d["retenir"] else None
        while p and time.monotonic() < self.pose - 3:
            time.sleep(.2)
            neuve = [h for h in fenetres() if h not in avant]
            if neuve:
                time.sleep(.4)
                placer(neuve[0], p)
                self.pose = time.monotonic() + 3
                return

    def retenir(self):
        if not self.d["retenir"] or time.monotonic() < self.pose or not self.liaison.vues["pc"]:
            return
        h = fenetres()
        p = place(h[0]) if h else None
        if not p:
            return
        with self.verrou:
            a = self.d["place"]
            if a and p["ecran"] == a["ecran"] and p["agrandie"]:
                p["coins"] = a["coins"]  # la taille normale, à retrouver quand elle ne sera plus agrandie
            if p != a:
                self.d["place"] = p
                self.garder()

    # ---------- Attente du jeu ----------
    def veiller(self, attendre):
        vrais_points()
        avant, vue, tour = not attendre and tourne(), 0, 0
        while not self.fini:
            la = tourne() if tour % 2 == 0 else avant
            if la and not avant and self.d["avec_jeu"] and not self.liaison.vues["pc"]:
                traces.noter("windows", "le jeu démarre : la console s'ouvre")
                threading.Thread(target=self.ouvrir, daemon=True).start()
            avant, tour = la, tour + 1
            if self.liaison.vues["pc"]:
                vue = time.monotonic()
                self.retenir()
            elif vue and time.monotonic() - vue > 8:
                vue = 0
                if not self.d["vu"]:  # une seule fois : ensuite, le joueur sait où elle est
                    self.d["vu"] = True
                    self.garder()
                    self.dire("tourne")
            time.sleep(2.5)

    # ---------- Icône et raccourcis ----------
    def dire(self, cle, *v):
        if self.h:
            self.bulles.append(message(cle, self.langue(), *v))
            u.PostMessageW(self.h, BULLE, 0, 0)

    def lancer(self, attendre=False):
        self.pret = threading.Event()
        if self.d["avec_jeu"] and self.etat()["possible"]:
            self.demarrage(True)  # le programme a pu être déplacé
        threading.Thread(target=self._boucle, daemon=True).start()
        threading.Thread(target=self.veiller, args=(attendre,), daemon=True).start()

    def fermer(self):
        self.fini = True
        if self.h:
            u.PostMessageW(self.h, 0x10, 0, 0)
            self.fil.join(2)

    def _nid(self, drap, **x):
        return NID(taille=c.sizeof(NID), h=self.h, id=1, drap=drap, rappel=APPEL, icone=self.icone, bulle="Verse Console", **x)

    def _raccourcis(self):
        for i in range(len(GESTES)):
            u.UnregisterHotKey(self.h, i + 1)
        self.refusees = []
        if self.d["raccourcis"]:
            for i, n in enumerate(GESTES):
                t = self.d["touches"][n]
                if t and not u.RegisterHotKey(self.h, i + 1, t[0] | 0x4000, t[1]):
                    self.refusees.append(n)  # déjà prise par un autre programme
        self.pret.set()

    def geste(self, nom):
        if nom == "montrer":
            threading.Thread(target=self.ouvrir, daemon=True).start()
        elif not self.liaison.geste(nom) and nom == "aide":
            self.dire("sans_page")

    def _menu(self):
        L, p, m = self.langue(), w.POINT(), u.CreatePopupMenu()
        t = lambda n: message(n, L)
        u.AppendMenuW(m, 0, 1, t("m_ouvrir"))
        if self.etat()["possible"]:
            u.AppendMenuW(m, 8 if self.d["avec_jeu"] else 0, 2, t("m_jeu"))
        if nouveautes.POSSIBLE:
            u.AppendMenuW(m, 0, 3, t("m_maj"))
        u.AppendMenuW(m, 0x800, 0, None)
        u.AppendMenuW(m, 0, 4, t("m_quitter"))
        u.GetCursorPos(c.byref(p))
        u.SetForegroundWindow(self.h)  # sinon le menu reste ouvert quand on clique ailleurs
        n = u.TrackPopupMenu(m, 0x182, p.x, p.y, 0, self.h, None)
        u.DestroyMenu(m)
        return n

    def choisir(self, n):
        if n == 1:
            self.ouvrir()
        elif n == 2:
            self.regler({"avec_jeu": not self.d["avec_jeu"]})
        elif n == 3:
            self.maj()
        elif n == 4:
            self.arreter()

    def maj(self):
        try:
            r = nouveautes.demander()["tag_name"]
        except (OSError, ValueError, KeyError, TypeError):
            return self.dire("maj_reseau")
        if nouveautes.rang(r) <= nouveautes.rang(nouveautes.VERSION):
            return self.dire("maj_derniere", nouveautes.VERSION)
        self.dire("maj_cours", r.lstrip("v"))
        nouveautes.installer(self.arreter)

    def _message(self, h, m, wp, lp):
        if m == APPEL:
            if lp == 0x202:
                threading.Thread(target=self.ouvrir, daemon=True).start()
            elif lp == 0x205:
                threading.Thread(target=self.choisir, args=(self._menu(),), daemon=True).start()
            return 0
        if m == 0x312 and 1 <= wp <= len(GESTES):
            self.geste(GESTES[wp - 1])
            return 0
        if m == TOUCHES:
            self._raccourcis()
            return 0
        if m == BULLE and self.bulles:
            s.Shell_NotifyIconW(1, c.byref(self._nid(0x10, info=self.bulles.pop(0)[:255], titre="Verse Console", genre=1)))
            return 0
        if m == self.recree:  # l'explorateur Windows a redémarré
            s.Shell_NotifyIconW(0, c.byref(self._nid(7)))
            return 0
        if m == 0x10:
            s.Shell_NotifyIconW(2, c.byref(self._nid(0)))
            u.DestroyWindow(h)
            return 0
        if m == 2:
            u.PostQuitMessage(0)
            return 0
        return u.DefWindowProcW(h, m, wp, lp)

    def _boucle(self):
        self.fil, inst = threading.current_thread(), k.GetModuleHandleW(None)
        self.recree = u.RegisterWindowMessageW("TaskbarCreated")
        icone = s.ExtractIconW(inst, sys.executable, 0) if FIGE else None
        self.icone = icone if icone and icone > 1 else u.LoadIconW(None, 32512)
        self._proc = WNDPROC(self._message)  # gardé : Windows l'appelle tant que la fenêtre existe
        classe = WNDCLASS(proc=self._proc, inst=inst, nom=f"VerseConsole{self.port}")
        u.RegisterClassW(c.byref(classe))
        self.h = u.CreateWindowExW(0, classe.nom, "Verse Console, icône", 0, 0, 0, 0, 0, None, None, inst, None)
        if not self.h:
            return traces.noter("windows", "icône impossible")
        for _ in range(20):  # au tout début de la session, la barre n'est pas toujours prête
            if s.Shell_NotifyIconW(0, c.byref(self._nid(7))):
                break
            time.sleep(1)
        self._raccourcis()
        m = w.MSG()
        while u.GetMessageW(c.byref(m), None, 0, 0) > 0:
            u.TranslateMessage(c.byref(m))
            u.DispatchMessageW(c.byref(m))
        self.h = None
