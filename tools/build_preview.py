"""
Rebuilds mattenberger-preview.html: a single self-contained copy of the site
that can be emailed and opened on its own (e.g. on a phone). Everything --
CSS, JavaScript, fonts, images, favicon -- is embedded inside the one file.

index.html / style.css / script.js stay the real site; this script only
copies them into the preview. Run it after editing any of them:

    python tools/build_preview.py

Needs Python 3 only, no extra packages.
"""
import base64
import pathlib
import re
import sys

# The project folder: the parent of this tools/ folder.
ROOT = pathlib.Path(__file__).resolve().parent.parent
if len(sys.argv) > 1:
    ROOT = pathlib.Path(sys.argv[1]).resolve()

MIME = {'.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
        '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2'}


def data_uri(path):
    """Turn a file into a data: URI so it can live inside the HTML."""
    p = ROOT / path
    b64 = base64.b64encode(p.read_bytes()).decode('ascii')
    return f'data:{MIME[p.suffix.lower()]};base64,{b64}'


def replace_once(text, old, new, what):
    """Replace exactly one occurrence, or stop with a clear message."""
    if text.count(old) != 1:
        sys.exit(f'Could not find {what} in index.html (looked for: {old.strip()})')
    return text.replace(old, new)


html = (ROOT / 'index.html').read_text(encoding='utf-8')
css = (ROOT / 'style.css').read_text(encoding='utf-8')
js = (ROOT / 'script.js').read_text(encoding='utf-8')

# Fonts -> embedded in the CSS.
css, font_count = re.subn(
    r"url\('(fonts/[^']+)'\)",
    lambda m: f"url('{data_uri(m.group(1))}')",
    css)

head, sep, rest = html.partition('<body>')

# Drop the developer comments in <head>; the body is copied as-is.
head = re.sub(r'[ \t]*<!--.*?-->\r?\n', '', head, flags=re.S)

head = replace_once(head, 'href="images/favicon.png"',
                    f'href="{data_uri("images/favicon.png")}"', 'the favicon link')
head = replace_once(head, '<link rel="stylesheet" href="style.css">',
                    '<style>\n' + css.rstrip('\n') + '\n  </style>', 'the style.css link')

body = sep + rest
# Lazy loading isn't needed when the images are already inside the file.
body = body.replace(' loading="lazy"', '')

img_paths = sorted(set(re.findall(r'src="(images/[^"]+)"', body)))
for p in img_paths:
    body = body.replace(f'src="{p}"', f'src="{data_uri(p)}"')

body = replace_once(body, '<script src="script.js"></script>',
                    '<script>\n' + js.rstrip('\n') + '\n  </script>', 'the script.js tag')

out = head + body
(ROOT / 'mattenberger-preview.html').write_text(out, encoding='utf-8', newline='')

print(f'fonts embedded:  {font_count}')
print(f'images embedded: {len(img_paths)}')
print(f'written: mattenberger-preview.html ({len(out.encode("utf-8")) / 1e6:.1f} MB)')
