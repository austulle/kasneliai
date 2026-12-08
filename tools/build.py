"""Build the static site: index.html from landing.html (artifact body content), then dist/ with
everything that is served. landing.html starts with its <title>, <meta>, <link> and <style>;
those move into <head> here so crawlers and link previews see them."""
import pathlib, shutil, re

root = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://kasneliai.lt"
TITLE = "Kąsneliai – pirmoji lietuviška BLW programėlė"
DESC = ("Kasdienis kūdikio maitinimo planas, patiekalai iš to, ką turite namuose, saugus patiekimas pagal amžių "
        "ir alergenai po vieną. Užsirašykite į laukiančiųjų sąrašą.")

body = (root / "landing.html").read_text()
split = body.index('<svg width="0"')          # first visible-body element
head_part, body_part = body[:split], body[split:]
head_part = re.sub(r"<title>.*?</title>\s*", "", head_part, flags=re.S)
head_part = re.sub(r'<meta name="claude:viewport-fit-sides"[^>]*>\s*', "", head_part)
head_part = re.sub(r'<meta name="description"[^>]*>\s*', "", head_part)

head = f"""<!doctype html>
<html lang="lt">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{TITLE}</title>
<meta name="description" content="{DESC}">
<link rel="canonical" href="{SITE}/">
<meta name="theme-color" content="#FFFFFF">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" href="/img/favicon.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:locale" content="lt_LT">
<meta property="og:site_name" content="Kąsneliai">
<meta property="og:title" content="{TITLE}">
<meta property="og:description" content="{DESC}">
<meta property="og:url" content="{SITE}/">
<meta property="og:image" content="{SITE}/img/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{TITLE}">
<meta name="twitter:description" content="{DESC}">
<meta name="twitter:image" content="{SITE}/img/og.jpg">
<script src="/config.js"></script>
<script src="/consent.js"></script>
{head_part.strip()}
</head>
<body>
"""
(root / "index.html").write_text(head + body_part.strip() + "\n</body>\n</html>\n")
print("wrote", root / "index.html")

dist = root / "dist"
shutil.rmtree(dist, ignore_errors=True)
dist.mkdir()
for name in ["index.html", "config.js", "consent.js", "privatumas.html", "aciu.html",
             "robots.txt", "sitemap.xml", "favicon.ico", "apple-touch-icon.png"]:
    shutil.copy(root / name, dist / name)
shutil.copy(root / "deploy" / "_headers", dist / "_headers")
shutil.copytree(root / "img", dist / "img")
print("wrote", dist)
