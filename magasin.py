"""Prépare le paquet pour le Microsoft Store : python construire.py, puis
python magasin.py --nom NOM --editeur "CN=..." --affichage "Nom affiché", trois valeurs données par le Partner Center.
Le paquet n'est pas signé : le Store s'en charge après sa vérification."""
import argparse, os, re, shutil, subprocess, sys
from pathlib import Path
from xml.sax.saxutils import quoteattr

from chemins import ICI, VERSION
from construire import image

IMAGES = {"Square44x44Logo": 44, "Square150x150Logo": 150, "StoreLogo": 50}
MANIFESTE = """<?xml version="1.0" encoding="utf-8"?>
<Package xmlns="http://schemas.microsoft.com/appx/manifest/foundation/windows10" xmlns:uap="http://schemas.microsoft.com/appx/manifest/uap/windows10"
  xmlns:uap10="http://schemas.microsoft.com/appx/manifest/uap/windows10/10" xmlns:rescap="http://schemas.microsoft.com/appx/manifest/foundation/windows10/restrictedcapabilities" IgnorableNamespaces="uap uap10 rescap">
  <Identity Name={nom} Publisher={editeur} Version="{version}.0" ProcessorArchitecture="x64"/>
  <Properties><DisplayName>Verse Console</DisplayName><PublisherDisplayName>{affichage}</PublisherDisplayName><Logo>images\\StoreLogo.png</Logo></Properties>
  <Resources><Resource Language="en-us"/><Resource Language="fr-fr"/><Resource Language="de-de"/><Resource Language="es-es"/></Resources>
  <Dependencies><TargetDeviceFamily Name="Windows.Desktop" MinVersion="10.0.19041.0" MaxVersionTested="10.0.26100.0"/></Dependencies>
  <Capabilities><rescap:Capability Name="runFullTrust"/></Capabilities>
  <Applications><Application Id="VerseConsole" Executable="ConsoleDeBord.exe" uap10:RuntimeBehavior="packagedClassicApp" uap10:TrustLevel="mediumIL">
    <uap:VisualElements DisplayName="Verse Console" Description="Unofficial companion dashboard. Requires the game Star Citizen." BackgroundColor="transparent" Square150x150Logo="images\\Square150x150Logo.png" Square44x44Logo="images\\Square44x44Logo.png"/>
  </Application></Applications>
</Package>
"""


def outil():
    kits = Path(os.environ.get("ProgramFiles(x86)", "")) / "Windows Kits/10/bin"
    return max(kits.glob("*/x64/makeappx.exe"), default=None, key=lambda p: [int(n) for n in re.findall(r"\d+", p.parts[-3])])


def main():
    a = argparse.ArgumentParser(description=__doc__)
    for n in ("nom", "editeur", "affichage"):
        a.add_argument("--" + n, required=True)
    v, programme, dossier = a.parse_args(), ICI / "dist/ConsoleDeBord.exe", ICI / "build/magasin"
    if not programme.is_file() or subprocess.run([str(programme), "--verifier", VERSION]).returncode:
        sys.exit("Lancez d'abord : python construire.py")
    faire = outil()
    if not faire:
        sys.exit("makeappx introuvable : installez le SDK Windows.")
    shutil.rmtree(dossier, ignore_errors=True)
    (dossier / "images").mkdir(parents=True)
    shutil.copy2(programme, dossier)
    for n, t in IMAGES.items():
        for e in (100, 200, 400):
            (dossier / "images" / f"{n}.scale-{e}.png").write_bytes(image(t * e // 100))
        (dossier / "images" / f"{n}.png").write_bytes(image(t))
    affichage = v.affichage.replace("&", "&amp;").replace("<", "&lt;")
    (dossier / "AppxManifest.xml").write_text(MANIFESTE.format(nom=quoteattr(v.nom), editeur=quoteattr(v.editeur), affichage=affichage, version=VERSION), "utf-8")
    sys.exit(subprocess.run([str(faire), "pack", "/o", "/d", str(dossier), "/p", str(ICI / "dist/VerseConsole.msix")]).returncode)


if __name__ == "__main__":
    main()
