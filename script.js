/* =============================================================================
   MATTENBERGER SITE: BEHAVIOR
   -----------------------------------------------------------------------------
   This file handles everything that reacts to a click or scroll. None of it
   changes how things LOOK (that's style.css) or WHAT is on the page (that's
   index.html). It only wires up the interactions. Changing text, photos,
   prices or opening hours never requires touching this file.

   Parts, top to bottom:
     1) Mobile menu        4) Fade-in on scroll
     2) Accordions         5) Back-to-top buttons
     3) Therapy tiles      6) Photo lightbox

   Everything works by adding/removing a class (e.g. "open", "expanded");
   style.css decides what that class looks like.
   ============================================================================= */

/* Wait until the page's HTML is fully loaded before wiring anything up. */
document.addEventListener('DOMContentLoaded', function () {

  /* ===========================================================================
     1) MOBILE MENU
     On phones the menu links hide behind the hamburger button. Tapping it
     shows/hides them. Tapping a link closes it again.
     =========================================================================== */
  const header = document.getElementById('siteHeader');
  const menuToggle = document.getElementById('menuToggle');

  menuToggle.addEventListener('click', function () {
    const isOpen = header.classList.toggle('nav-open');
    menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', isOpen ? 'Menü schließen' : 'Menü öffnen');
  });

  document.querySelectorAll('#navLinks a').forEach(function (link) {
    link.addEventListener('click', function () {
      header.classList.remove('nav-open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Menü öffnen');
    });
  });

  /* ===========================================================================
     2) ACCORDIONS  (Berufliche Erfahrungen, Ihr Termin, legal)
     Works for any .accordion-item in index.html, so new rows need no code.
     Each row opens/closes on its own, and several can be open at once. A pixel
     max-height is only used for the slide animation; once open, the cap is
     removed ("none"). Keep it that way: the Anreise row holds photos that
     finish loading after it opens, and a fixed cap would cut them off.
     =========================================================================== */
  const accordionItems = document.querySelectorAll('.accordion-item');

  accordionItems.forEach(function (item) {
    const trigger = item.querySelector('.accordion-trigger');
    const content = item.querySelector('.accordion-content');
    let capTimer = null;

    /* Announce the collapsed/expanded state to screen readers, same as the
       hamburger does. Set here rather than in the HTML so the attribute and
       the class it mirrors can never drift apart. */
    trigger.setAttribute('aria-expanded', 'false');

    trigger.addEventListener('click', function () {
      const isOpen = item.classList.toggle('open');
      trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      clearTimeout(capTimer);

      if (isOpen) {
        content.style.maxHeight = content.scrollHeight + 'px';
        /* Timer rather than transitionend, so it still runs for anyone with
           reduced motion turned on (no transition means no transitionend). */
        capTimer = setTimeout(function () {
          if (item.classList.contains('open')) content.style.maxHeight = 'none';
        }, 300);
      } else {
        /* Back to a concrete height first, otherwise there's nothing to
           animate from when the cap is currently "none". */
        content.style.maxHeight = content.scrollHeight + 'px';
        requestAnimationFrame(function () {
          requestAnimationFrame(function () { content.style.maxHeight = '0px'; });
        });
      }
    });
  });

  /* ===========================================================================
     3) THERAPY TILES  (click a tile -> it expands in place)
     Only one is open at a time. The detail content for each tile lives inside
     that tile's <template> tag in index.html, so to edit a therapy's text (or
     add a new tile) you only touch the HTML, never this file. Expanding is:
     build a .tile-detail block (the tile's photo + a copy of its <template>),
     drop it into that tile, and add class "expanded". CSS then hides the
     card and stretches the tile across the row.
     =========================================================================== */
  const grid = document.getElementById('therapyGrid');
  const tiles = Array.from(grid.querySelectorAll('.therapy-tile'));

  let expandedTile = null;

  function expandTile(tile) {
    const template = tile.querySelector('template');
    const photo = tile.querySelector('.therapy-photo img');

    const closeBtn = document.createElement('button');
    closeBtn.className = 'detail-close';
    closeBtn.setAttribute('aria-label', 'Schließen');
    closeBtn.innerHTML = '&#10005;';
    closeBtn.addEventListener('click', function (e) { e.stopPropagation(); collapseTile(tile, true); });

    const image = document.createElement('div');
    image.className = 'detail-image';
    const img = document.createElement('img');
    img.src = photo.src;
    img.alt = photo.alt;
    image.appendChild(img);

    const text = document.createElement('div');
    text.className = 'detail-text';
    text.appendChild(template.content.cloneNode(true));  /* copy the tile's detail content in */

    const inner = document.createElement('div');
    inner.className = 'detail-inner';
    inner.appendChild(image);
    inner.appendChild(text);

    const detail = document.createElement('div');
    detail.className = 'tile-detail';
    detail.appendChild(closeBtn);
    detail.appendChild(inner);

    tile.appendChild(detail);
    tile.classList.add('expanded');
    expandedTile = tile;

    /* CSS hides the card the moment the tile expands, so keyboard users would
       lose their place (the next Tab would restart from the top of the
       page). Move focus to the X instead. preventScroll: the scrolling is
       handled just below. */
    closeBtn.focus({ preventScroll: true });

    scrollTileIntoView(tile);
  }

  /* Bring the opened tile's top (photo + heading) to just under the sticky
     header, so reading always starts at the beginning.
     Needed because opening a tile closes any tile above it, which removes a
     long block of text above you. Safari on iPhone doesn't adjust the scroll
     position for that by itself, so without this you'd land at the bottom
     of the new text. The 20 is the gap (in px) left under the header. */
  function scrollTileIntoView(tile) {
    const headerHeight = header.offsetHeight;
    const target = tile.getBoundingClientRect().top + window.scrollY - headerHeight - 20;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: Math.max(target, 0), behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  /* restoreFocus: only when the user deliberately closed this tile. Skipped
     when we're collapsing one tile to open another, since expandTile is about
     to take focus anyway. */
  function collapseTile(tile, restoreFocus) {
    const detail = tile.querySelector('.tile-detail');
    if (detail) tile.removeChild(detail);
    tile.classList.remove('expanded');
    if (expandedTile === tile) expandedTile = null;
    if (restoreFocus) tile.querySelector('.therapy-card').focus();
  }

  /* An open tile's card is hidden, so a card click always means "open this
     one". The open tile closes via its X (handled in expandTile). */
  tiles.forEach(function (tile) {
    const card = tile.querySelector('.therapy-card');
    card.addEventListener('click', function () {
      if (expandedTile) collapseTile(expandedTile);  /* only one open at a time */
      expandTile(tile);
    });
  });

  /* ===========================================================================
     4) FADE-IN ON SCROLL
     Anything with class="reveal" fades up the first time it scrolls into view.
     (Uses IntersectionObserver, the browser's built-in "is this element visible
     yet?" tool.) The fade itself is defined in style.css.
     =========================================================================== */
  const revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);  /* only animate once */
      }
    });
  }, {
    /* Fire as soon as the top of the block is ~48px into the viewport.
       Deliberately not "X% visible": tall blocks like the therapy grid are
       several screens high on a phone and would stay blank too long. */
    threshold: 0,
    rootMargin: '0px 0px -48px 0px'
  });

  document.querySelectorAll('.reveal').forEach(function (el) {
    revealObserver.observe(el);
  });

  /* ===========================================================================
     5) BACK-TO-TOP
     The floating round button appears once you've scrolled 500px down, and
     both it and the footer "Nach oben" button return to top.
     =========================================================================== */
  const toTop = document.getElementById('toTop');

  window.addEventListener('scroll', function () {
    toTop.classList.toggle('show', window.scrollY > 500);
  });

  function scrollToTop() { window.scrollTo({ top: 0, behavior: 'smooth' }); }
  toTop.addEventListener('click', scrollToTop);
  document.getElementById('backToTopLink').addEventListener('click', scrollToTop);

  /* ===========================================================================
     6) PHOTO LIGHTBOX  (tap a photo -> full-size, with an X to close)
     Applies to every photo wrapped in <button class="photo-btn"> in
     index.html (Praxis and Anreise). The overlay is built once here and
     reused for every photo. Closes on the X, a click on the dark backdrop,
     or Escape.
     =========================================================================== */
  const lightbox = document.createElement('div');
  lightbox.className = 'lightbox';

  const lightboxImg = document.createElement('img');
  lightbox.appendChild(lightboxImg);

  const lightboxClose = document.createElement('button');
  lightboxClose.className = 'lightbox-close';
  lightboxClose.setAttribute('aria-label', 'Schließen');
  lightboxClose.innerHTML = '&#10005;';
  lightbox.appendChild(lightboxClose);

  document.body.appendChild(lightbox);

  /* Which photo button opened it, so focus can go back there on close. */
  let lightboxOpener = null;

  function openLightbox(src, alt, opener) {
    lightboxImg.src = src;
    lightboxImg.alt = alt;
    lightbox.classList.add('is-open');
    lightboxOpener = opener || null;
    lightboxClose.focus();  /* without this, focus sits on the photo behind the overlay */
  }

  function closeLightbox() {
    if (!lightbox.classList.contains('is-open')) return;  /* e.g. Escape with nothing open */
    lightbox.classList.remove('is-open');
    lightboxImg.src = '';
    if (lightboxOpener) lightboxOpener.focus();
    lightboxOpener = null;
  }

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) closeLightbox();  /* backdrop, not the photo itself */
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeLightbox();
  });

  document.querySelectorAll('.photo-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const img = btn.querySelector('img');
      openLightbox(img.src, img.alt, btn);
    });
  });

});
