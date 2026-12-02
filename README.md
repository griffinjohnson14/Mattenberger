# Website for Physiotherapie Monica Mattenberger

A single-page website in German. It's plain HTML, CSS and JavaScript, with no
framework, no build step and nothing to install. Edit a file, save, and reload
the page.

## What's where

| File / folder | What it holds |
|---|---|
| `index.html` | **All the content**: every piece of text, image and link on the page. |
| `style.css` | **How it looks**: colors, fonts, sizes, layout, phone adjustments. |
| `script.js` | **What happens on click**: menu, fold-outs, therapy tiles, photo zoom, fade-ins. Content edits never need this file. |
| `images/` | All photos, the logo and the favicon (browser-tab icon). |
| `fonts/` | The two fonts (Fraunces for headings, Karla for text). They are stored here, so the site doesn't load anything from Google. |
| `mattenberger-preview.html` | A single-file copy of the whole site for emailing (see below). It's generated, so don't edit it by hand. |
| `tools/build_preview.py` | Regenerates the preview file. |

Each file starts with a comment that lists its sections. Each section in
`index.html` begins with a comment like `<!-- ===== Therapieformen =====`, and
the numbered sections in `style.css` can be found with Ctrl+F (for example,
search `10. THERAPIEFORMEN`).

## Looking at the site while you edit

Double-clicking `index.html` opens it in a browser and everything works.

To view it on a phone on the same Wi-Fi, start a small local server from the
project folder:

```
python -m http.server 5500 --bind 0.0.0.0
```

Then open `http://localhost:5500` on the computer, or
`http://<computer's IP address>:5500` on the phone. Run `ipconfig` on Windows
to find the IP address.

## Common edits

| To change… | Go to |
|---|---|
| Any text | `index.html`. Find the section by its `=====` comment and edit the text between the tags. |
| Prices | `index.html` → *Ihr Termin* → the **Kosten** row. |
| Opening hours | `index.html` → *Ihr Termin* → the **Öffnungszeiten** row. |
| Phone number | `index.html`, in **4 places**: header button, Terminvereinbarung, footer button and Impressum. Search for `tel:`. In each place, change both the visible number and the `tel:` link, which is written without spaces or dashes (`tel:+436506022101`). |
| Address | `index.html`: the footer and the Impressum. The district (1210) also appears in the page title, the meta description and the hero's small top line. |
| A therapy's text | `index.html` → *Therapieformen*. Each therapy's name and short "conditions" line appear **twice**: once on the small card and once inside its `<template>` (the opened view). Change both. |
| Add a therapy | Copy a whole `<div class="therapy-tile">…</div>` block, paste it where it should appear, and edit it. No JavaScript changes are needed. |
| Add a fold-out row | Copy a whole `<div class="accordion-item">…</div>` block in the same list and edit it. |
| A photo | See *Swapping a photo* below. |
| Colors | `style.css` → section **1. SETTINGS**. Each color is defined once there and used everywhere. |
| The © year | The last line of the footer in `index.html`. It's typed in, so update it each January. |
| Browser-tab title / Google description | `<title>` and `<meta name="description">` at the top of `index.html`. |

### Swapping a photo

1. Put the new file in `images/`. A JPG around 1000 to 1300 px wide is plenty.
2. In `index.html`, change `src="images/…"` to the new file name. Alternatively,
   name the new file the same as the old one and skip this step.
3. Update `width="…" height="…"` on that `<img>` to the new file's real size in
   pixels. On Windows: right-click the file → Properties → Details. The browser
   uses these numbers to reserve space while the photo loads.
4. Update `alt="…"`, a short German description of the photo for screen readers.

You don't need to crop photos to an exact shape. Therapy tiles, the portrait and
the Praxis photos are cropped automatically. The Anreise photos are shown
whole.

### German text

- Keep German quotation marks as „…“.
- A plain `&` must be written as `&amp;`.
- Umlauts and ß can be typed normally (the files are UTF-8).

## Things that look odd but are deliberate

These are explained in comments where they occur. In short:

- **`height: auto` on photos.** Without it, the `height="…"` in the HTML acts
  as a fixed height and stretches the photo.
- **`padding-top` / `padding-bottom` instead of `padding: X 0`.** This applies
  to elements that also have the class `wrap`. The shorthand would remove the
  side margins that keep text off the phone's screen edge.
- **The `reveal` and `fade-up` classes.** These make content fade in. In
  `style.css` they're also listed under *Respect people who've asked their
  device to reduce motion*. Any new fade-in class must be added there too, or
  it stays invisible for those visitors.
- **Open/closed is always a class** (`open`, `expanded`, `is-open`,
  `nav-open`), never the HTML `hidden` attribute.

## The preview file (`mattenberger-preview.html`)

This is the entire site squeezed into one file, with every image and font
embedded. It can be emailed and opened on any phone or computer without the
other files. It does **not** update itself. After editing `index.html`,
`style.css` or `script.js`, regenerate it from the project folder:

```
python tools/build_preview.py
```

Once the real site is online, the preview file is no longer needed. You can
delete it along with `tools/`.

## Putting the site online

Upload these to the web host: `index.html`, `style.css`, `script.js`,
`images/` and `fonts/`. The rest (`README.md`, `tools/`,
`mattenberger-preview.html`) is for development only.
