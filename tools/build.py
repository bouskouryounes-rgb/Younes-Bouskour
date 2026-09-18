"""Regenerate the portfolio's generated assets.

Outputs
  cv/Younes-Bouskour-CV.pdf      French resume (A4)   <- cv/source/cv-fr.html
  cv/Younes-Bouskour-CV-EN.pdf   English resume (A4)  <- cv/source/cv-en.html
  assets/img/og-fr.png, og-en.png                      <- tools/og.html (social previews)
  favicon.ico, assets/img/icon-192.png, icon-512.png, apple-touch-icon.png <- tools/icon.html

Usage (from the portfolio folder):
  python tools/build.py

Requires: pip install playwright pypdf pillow  (uses the installed Google Chrome;
falls back to Playwright's Chromium if Chrome is not available).
"""
from pathlib import Path
import io

from PIL import Image
from playwright.sync_api import sync_playwright
from pypdf import PdfReader, PdfWriter
from pypdf.generic import NameObject, TextStringObject

ROOT = Path(__file__).resolve().parent.parent

CVS = [
    ("cv/source/cv-fr.html", "cv/Younes-Bouskour-CV.pdf", "fr",
     "Younes Bouskour — CV Développeur web junior",
     "CV — Développeur web junior PHP / Symfony, Casablanca"),
    ("cv/source/cv-en.html", "cv/Younes-Bouskour-CV-EN.pdf", "en",
     "Younes Bouskour — Resume, Junior Web Developer",
     "Resume — Junior Web Developer (PHP / Symfony), Casablanca"),
]
KEYWORDS = "Younes Bouskour, développeur web junior, junior web developer, HTML, CSS, JavaScript, PHP, Symfony, Laravel, MySQL, Git, Casablanca, stage, internship"


def launch(p):
    try:
        return p.chromium.launch(channel="chrome")
    except Exception:
        return p.chromium.launch()


def wait_ready(page):
    page.wait_for_load_state("networkidle")
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(200)


def build_cvs(browser):
    for src, out, lang, title, subject in CVS:
        page = browser.new_page()
        page.goto((ROOT / src).as_uri())
        wait_ready(page)
        pdf = page.pdf(prefer_css_page_size=True, print_background=True)
        page.close()

        reader = PdfReader(io.BytesIO(pdf))
        writer = PdfWriter(clone_from=reader)
        writer.add_metadata({
            "/Title": title,
            "/Author": "Younes Bouskour",
            "/Subject": subject,
            "/Keywords": KEYWORDS,
            "/Creator": "younes-bouskour.vercel.app",
        })
        # Document language, used by screen readers and PDF accessibility checkers.
        writer._root_object[NameObject("/Lang")] = TextStringObject(lang)
        with open(ROOT / out, "wb") as fh:
            writer.write(fh)
        print(f"{out}: {len(reader.pages)} page(s), {(ROOT / out).stat().st_size // 1024} KB")


def build_og(browser):
    for lang in ("fr", "en"):
        page = browser.new_page(viewport={"width": 1200, "height": 630})
        page.goto((ROOT / "tools/og.html").as_uri() + f"?lang={lang}")
        wait_ready(page)
        out = ROOT / f"assets/img/og-{lang}.png"
        page.screenshot(path=str(out))
        page.close()
        img = Image.open(out).convert("RGB")
        img.save(out, optimize=True)
        print(f"{out.relative_to(ROOT)}: {out.stat().st_size // 1024} KB")


def build_icons(browser):
    page = browser.new_page(viewport={"width": 512, "height": 512})
    page.goto((ROOT / "tools/icon.html").as_uri())
    wait_ready(page)
    png = page.screenshot(omit_background=True)
    page.close()
    base = Image.open(io.BytesIO(png)).convert("RGBA")
    img_dir = ROOT / "assets/img"
    base.save(img_dir / "icon-512.png", optimize=True)
    base.resize((192, 192), Image.LANCZOS).save(img_dir / "icon-192.png", optimize=True)
    # Apple touch icons should be opaque: flatten on the brand colour.
    touch = Image.new("RGBA", base.size, (22, 24, 28, 255))
    touch.alpha_composite(base)
    touch.convert("RGB").resize((180, 180), Image.LANCZOS).save(img_dir / "apple-touch-icon.png", optimize=True)
    base.save(ROOT / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
    print("icons: favicon.ico, icon-192.png, icon-512.png, apple-touch-icon.png")


if __name__ == "__main__":
    with sync_playwright() as p:
        browser = launch(p)
        build_cvs(browser)
        build_og(browser)
        build_icons(browser)
        browser.close()
