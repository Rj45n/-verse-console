"""Fabrique ConsoleDeBord.exe : python -m pip install -r requirements.txt pyinstaller, puis python construire.py"""
import struct, sys, zlib
from pathlib import Path

ICI = Path(__file__).resolve().parent
sys.path.insert(0, str(ICI / "gen"))
sys.path.insert(0, str(ICI))
from chemins import VERSION


def fiche(cible):
    """Fiche du programme, visible dans ses propriétés Windows : un fichier anonyme inquiète les joueurs comme les antivirus."""
    n = tuple([*map(int, VERSION.split(".")), 0, 0, 0][:4])
    textes = {"ProductName": "Verse Console", "FileDescription": "Verse Console, unofficial Star Citizen companion", "CompanyName": "Rj45n (open source)", "FileVersion": VERSION, "ProductVersion": VERSION,
              "OriginalFilename": "ConsoleDeBord.exe", "LegalCopyright": "MIT licence, github.com/Rj45n/-verse-console"}
    cible.write_text(f"""VSVersionInfo(ffi=FixedFileInfo(filevers={n}, prodvers={n}, mask=0x3f, flags=0, OS=0x40004, fileType=1, subtype=0, date=(0, 0)),
kids=[StringFileInfo([StringTable('040904B0', [{", ".join(f"StringStruct({a!r}, {b!r})" for a, b in textes.items())}])]), VarFileInfo([VarStruct('Translation', [1033, 1200])])])""", "utf-8")


def image(n=256):
    """La flèche de l'interface, dessinée ici : aucune image du jeu."""
    pts = [(.5, .09), (.81, .875), (.5, .69), (.19, .875)]

    def dedans(x, y):
        r = False
        for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
            if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
                r = not r
        return r

    lignes = b""
    for j in range(n):
        lignes += b"\0"
        for i in range(n):
            a = sum(dedans((i + dx) / n, (j + dy) / n) for dx in (.25, .75) for dy in (.25, .75)) * 255 // 4
            lignes += bytes((0x5C, 0xC8, 0xFF, a))
    bloc = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d))
    return b"\x89PNG\r\n\x1a\n" + bloc(b"IHDR", struct.pack(">IIBBBBB", n, n, 8, 6, 0, 0, 0)) + bloc(b"IDAT", zlib.compress(lignes, 9)) + bloc(b"IEND", b"")


def icone(cible):
    png = image()
    cible.write_bytes(struct.pack("<HHH", 0, 1, 1) + struct.pack("<BBBBHHII", 0, 0, 0, 0, 1, 32, len(png), 22) + png)


def main():
    import PyInstaller.__main__
    travail = ICI / "build"
    travail.mkdir(exist_ok=True)
    icone(travail / "icone.ico")
    fiche(travail / "fiche.txt")
    donnees = [("web", "web"), ("chiffres.json", "."), ("proto/LICENSE", "proto"), ("README*.md", ".")]
    PyInstaller.__main__.run([str(ICI / "serveur.py"), "--name=ConsoleDeBord", "--onefile", "--noconsole", "--noconfirm", "--clean", "--noupx", f"--version-file={travail / 'fiche.txt'}", f"--icon={travail / 'icone.ico'}",
                              f"--paths={ICI / 'gen'}", f"--workpath={travail}", f"--specpath={travail}", f"--distpath={ICI / 'dist'}",
                              *(f"--add-data={ICI / a};{b}" for a, b in donnees)])


if __name__ == "__main__":
    main()
