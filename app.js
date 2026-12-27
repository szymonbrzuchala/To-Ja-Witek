(function () {
  "use strict";

  const BOOK = window.BOOK_DATA;
  if (!BOOK) return;

  const STORAGE_KEY = "to-ja-witek-reader-v1";
  const FONT_SIZES = ["sm", "md", "lg", "xl"];
  const THEMES = ["paper", "sepia", "night"];

  const state = loadState();
  let currentGallery = [];
  let currentGalleryIndex = 0;

  // Elementy DOM
  const mainEl = document.getElementById("reader-main");
  const contextEl = document.getElementById("topbar-context");
  const progressEl = document.getElementById("reading-progress");
  const drawerEl = document.getElementById("toc-drawer");
  const drawerBackdrop = document.getElementById("drawer-backdrop");
  const drawerChaptersEl = document.getElementById("drawer-chapters");
  const drawerProgressText = document.getElementById("drawer-progress-text");
  const btnToc = document.getElementById("btn-toc");
  const btnTocClose = document.getElementById("btn-toc-close");
  const btnFontDec = document.getElementById("btn-font-dec");
  const btnFontInc = document.getElementById("btn-font-inc");
  const btnPrint = document.getElementById("btn-print");

  const lightboxEl = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return {
        theme: THEMES.includes(saved.theme) ? saved.theme : "paper",
        font: FONT_SIZES.includes(saved.font) ? saved.font : "md",
        readChapters: Array.isArray(saved.readChapters) ? saved.readChapters : [],
        lastChapter: Number.isInteger(saved.lastChapter) ? saved.lastChapter : null,
      };
    } catch {
      return { theme: "paper", font: "md", readChapters: [], lastChapter: null };
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors in private mode
    }
  }

  function applyPreferences() {
    document.documentElement.setAttribute("data-theme", state.theme);
    document.documentElement.setAttribute("data-font", state.font);
    document.querySelectorAll("[data-theme-choice]").forEach((btn) => {
      const active = btn.getAttribute("data-theme-choice") === state.theme;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function markChapterRead(num) {
    if (!state.readChapters.includes(num)) {
      state.readChapters.push(num);
      state.readChapters.sort((a, b) => a - b);
    }
    state.lastChapter = num;
    saveState();
    renderDrawerChapters();
  }

  function getRoute() {
    const hash = (window.location.hash || "#okladka").replace(/^#/, "");
    if (!hash || hash === "okladka") return { view: "cover" };
    if (hash === "bohaterowie") return { view: "characters" };
    if (hash === "cala-ksiazka") return { view: "fullbook" };
    const m = hash.match(/^rozdzial-(\d+)$/);
    if (m) {
      const num = parseInt(m[1], 10);
      const chapter = BOOK.chapters.find((c) => c.number === num);
      if (chapter) return { view: "chapter", chapter };
    }
    return { view: "cover" };
  }

  function renderDrawerChapters() {
    const route = getRoute();
    const activeSlug =
      route.view === "chapter"
        ? route.chapter.slug
        : route.view === "characters"
        ? "bohaterowie"
        : route.view === "fullbook"
        ? "cala-ksiazka"
        : "okladka";

    drawerChaptersEl.innerHTML = BOOK.chapters
      .map((ch) => {
        const isRead = state.readChapters.includes(ch.number);
        const isActive = activeSlug === ch.slug;
        return `
          <a class="drawer-link ${isActive ? "active" : ""} ${isRead ? "is-read" : ""}" href="#${ch.slug}">
            <span class="drawer-num">${isRead ? "✓" : ch.number}</span>
            <span>
              <strong>${escapeHtml(ch.title)}</strong>
              <small>Rozdział ${ch.number} · ok. ${ch.readMinutes} min czytania</small>
            </span>
          </a>
        `;
      })
      .join("");

    document.querySelectorAll(".drawer-nav [data-route]").forEach((el) => {
      el.classList.toggle("active", el.getAttribute("data-route") === activeSlug);
    });

    drawerProgressText.textContent = `Przeczytano: ${state.readChapters.length} z ${BOOK.chapters.length} rozdziałów`;
  }

  function renderBlocksHtml(blocks) {
    let firstParaSeen = false;
    return blocks
      .map((block) => {
        if (block.type === "image") {
          const layoutClass = block.layout === "pol" ? "layout-pol" : "layout-pelna";
          return `
            <figure class="story-figure ${layoutClass}">
              <div class="story-figure-frame" role="button" tabindex="0" data-lightbox-src="${escapeHtml(block.src)}" data-lightbox-caption="${escapeHtml(block.caption)}" aria-label="Powiększ ilustrację: ${escapeHtml(block.caption)}">
                <img src="${escapeHtml(block.src)}" alt="${escapeHtml(block.alt)}" loading="lazy">
              </div>
              <figcaption>${escapeHtml(block.caption)}</figcaption>
            </figure>
          `;
        }
        if (block.type === "dialogue") {
          return `<p class="dialogue">${escapeHtml(block.text)}</p>`;
        }
        const cls = !firstParaSeen ? ' class="is-first"' : "";
        firstParaSeen = true;
        return `<p${cls}>${escapeHtml(block.text)}</p>`;
      })
      .join("\n");
  }

  function renderCoverView() {
    const totalMinutes = BOOK.chapters.reduce((sum, c) => sum + c.readMinutes, 0);
    const resumeChapter =
      state.lastChapter && BOOK.chapters.find((c) => c.number === state.lastChapter);

    const resumeHtml = resumeChapter
      ? `
        <div class="resume-banner">
          <span>🔖 Ostatnio czytano: <strong>Rozdział ${resumeChapter.number}: ${escapeHtml(resumeChapter.title)}</strong></span>
          <a class="btn btn-secondary btn-sm" href="#${resumeChapter.slug}">Kontynuuj czytanie →</a>
        </div>
      `
      : "";

    const tocCardsHtml = BOOK.chapters
      .map((ch) => {
        const isRead = state.readChapters.includes(ch.number);
        return `
          <a class="toc-card ${isRead ? "is-read" : ""}" href="#${ch.slug}">
            <div>
              <div class="toc-card-top">
                <span class="toc-card-num">Rozdział ${ch.number}</span>
                <span class="toc-card-status">${isRead ? "✓ Przeczytany" : `~${ch.readMinutes} min`}</span>
              </div>
              <h3>${escapeHtml(ch.title)}</h3>
              <p>${escapeHtml(ch.teaser)}</p>
            </div>
            <div class="toc-card-meta">
              <span>${ch.wordCount} słów</span>
              <span>Czytaj →</span>
            </div>
          </a>
        `;
      })
      .join("");

    mainEl.innerHTML = `
      <section class="cover-hero">
        <div class="book-cover-frame" role="button" tabindex="0" data-lightbox-src="${escapeHtml(BOOK.cover.file)}" data-lightbox-caption="${escapeHtml(BOOK.cover.caption)}" aria-label="Powiększ okładkę książki">
          <img src="${escapeHtml(BOOK.cover.file)}" alt="${escapeHtml(BOOK.cover.alt)}">
        </div>
        <div class="hero-content">
          <div class="hero-badges">
            <span class="badge">⚽ ${escapeHtml(BOOK.club)}</span>
            <span class="badge badge-neutral">${escapeHtml(BOOK.ageGroup)}</span>
            <span class="badge badge-neutral">6 rozdziałów · ~${totalMinutes} min</span>
          </div>
          <h1 class="hero-title">${escapeHtml(BOOK.title)}</h1>
          <p class="hero-subtitle">${escapeHtml(BOOK.subtitle)}</p>
          <p class="hero-blurb">
            Witek ma siedem lat, chodzi do klasy 1B i strzela mnóstwo bramek w akademii piłkarskiej Forza Wrocław.
            Uwielbia wygrywać, ale dopiero uczy się, że w piłce – tak jak w życiu – najtrudniejszy mecz czasem rozgrywa się w środku,
            a najpiękniejsze zwycięstwa smakują najlepiej wtedy, gdy dzieli się je z drużyną i rodziną.
          </p>
          <div class="hero-cta">
            <a class="btn btn-primary" href="#rozdzial-1">Zacznij czytać →</a>
            <a class="btn btn-secondary" href="#bohaterowie">Poznaj bohaterów</a>
            <a class="btn btn-ghost" href="#cala-ksiazka">Cała książka</a>
          </div>
          ${resumeHtml}
        </div>
      </section>

      <section class="section-card">
        <div class="title-spread">
          <img src="${escapeHtml(BOOK.titleIllustration.file)}" alt="${escapeHtml(BOOK.titleIllustration.alt)}" role="button" tabindex="0" data-lightbox-src="${escapeHtml(BOOK.titleIllustration.file)}" data-lightbox-caption="${escapeHtml(BOOK.titleIllustration.caption)}">
        </div>
        <div class="section-heading">
          <h2>Spis treści</h2>
          <p>Wybierz rozdział albo czytaj po kolei od początku</p>
        </div>
        <div class="toc-grid">
          ${tocCardsHtml}
        </div>
      </section>
    `;

    contextEl.textContent = "Okładka i spis treści";
    document.title = `${BOOK.title} – Ilustrowana książka dla dzieci`;
    updateProgressBar(0);
  }

  function renderChapterView(chapter) {
    const idx = BOOK.chapters.findIndex((c) => c.number === chapter.number);
    const prev = idx > 0 ? BOOK.chapters[idx - 1] : null;
    const next = idx + 1 < BOOK.chapters.length ? BOOK.chapters[idx + 1] : null;

    markChapterRead(chapter.number);

    const prevCard = prev
      ? `
        <a class="chapter-nav-card prev" href="#${prev.slug}">
          <span class="chapter-nav-label">← Poprzedni rozdział</span>
          <span class="chapter-nav-title">${prev.number}. ${escapeHtml(prev.title)}</span>
        </a>
      `
      : `
        <a class="chapter-nav-card prev" href="#okladka">
          <span class="chapter-nav-label">← Wróć na początek</span>
          <span class="chapter-nav-title">Okładka i spis treści</span>
        </a>
      `;

    const nextCard = next
      ? `
        <a class="chapter-nav-card next" href="#${next.slug}">
          <span class="chapter-nav-label">Następny rozdział →</span>
          <span class="chapter-nav-title">${next.number}. ${escapeHtml(next.title)}</span>
        </a>
      `
      : `
        <a class="chapter-nav-card next" href="#bohaterowie">
          <span class="chapter-nav-label">Zobacz dodatek →</span>
          <span class="chapter-nav-title">Poznaj bohaterów książki</span>
        </a>
      `;

    const finaleHtml = !next
      ? `
        <div class="finale-box">
          <div class="finale-trophy" aria-hidden="true">🏆</div>
          <h3>Forza Razem! Koniec książki</h3>
          <p>Przeczytałeś całą historię Witka – od meczu pluszakami na korytarzu aż po pierwszą statuetkę najlepszego strzelca na Antonio Cup!</p>
          <div class="finale-actions">
            <a class="btn btn-primary" href="#okladka">Wróć na okładkę</a>
            <a class="btn btn-secondary" href="#bohaterowie">Arkusz postaci</a>
            <a class="btn btn-secondary" href="${escapeHtml(BOOK.pdfPath)}" download="To-ja-Witek-A5.pdf">Pobierz PDF (A5)</a>
          </div>
        </div>
      `
      : "";

    mainEl.innerHTML = `
      <article class="book-sheet">
        <header class="chapter-header">
          <span class="chapter-kicker">Rozdział ${chapter.number} z ${BOOK.chapters.length}</span>
          <h1 class="chapter-title">${escapeHtml(chapter.title)}</h1>
          <div class="chapter-meta">Czas czytania: ok. ${chapter.readMinutes} min · ${chapter.wordCount} słów</div>
        </header>

        <div class="chapter-body">
          ${renderBlocksHtml(chapter.blocks)}
        </div>

        ${finaleHtml}

        <nav class="chapter-nav" aria-label="Nawigacja między rozdziałami">
          ${prevCard}
          ${nextCard}
        </nav>
      </article>
    `;

    contextEl.textContent = `Rozdział ${chapter.number}: ${chapter.title}`;
    document.title = `Rozdział ${chapter.number}: ${chapter.title} – ${BOOK.title}`;
  }

  function renderCharactersView() {
    const cardsHtml = BOOK.characters
      .map(
        (ch) => `
          <div class="character-card">
            <h3>${escapeHtml(ch.name)}</h3>
            <div class="character-role">${escapeHtml(ch.role)}</div>
            <p>${escapeHtml(ch.desc)}</p>
          </div>
        `
      )
      .join("");

    mainEl.innerHTML = `
      <section class="book-sheet">
        <header class="chapter-header">
          <span class="chapter-kicker">Dodatek do książki</span>
          <h1 class="chapter-title">Poznaj bohaterów</h1>
          <div class="chapter-meta">Rodzina Witka, Pani trener Oliwia i drużyna Forza Wrocław</div>
        </header>

        <img class="characters-sheet-img" src="${escapeHtml(BOOK.characterSheet.src)}" alt="${escapeHtml(BOOK.characterSheet.alt)}" role="button" tabindex="0" data-lightbox-src="${escapeHtml(BOOK.characterSheet.src)}" data-lightbox-caption="${escapeHtml(BOOK.characterSheet.caption)}">

        <div class="characters-grid">
          ${cardsHtml}
        </div>

        <nav class="chapter-nav" aria-label="Nawigacja">
          <a class="chapter-nav-card prev" href="#okladka">
            <span class="chapter-nav-label">← Wróć</span>
            <span class="chapter-nav-title">Okładka i spis treści</span>
          </a>
          <a class="chapter-nav-card next" href="#rozdzial-1">
            <span class="chapter-nav-label">Czytaj książkę →</span>
            <span class="chapter-nav-title">1. ${escapeHtml(BOOK.chapters[0].title)}</span>
          </a>
        </nav>
      </section>
    `;

    contextEl.textContent = "Poznaj bohaterów";
    document.title = `Bohaterowie – ${BOOK.title}`;
    updateProgressBar(0);
  }

  function renderFullBookView() {
    const allChaptersHtml = BOOK.chapters
      .map(
        (ch, i) => `
          ${i > 0 ? '<hr class="fullbook-divider">' : ""}
          <section class="fullbook-chapter" id="full-${ch.slug}">
            <header class="chapter-header">
              <span class="chapter-kicker">Rozdział ${ch.number} z ${BOOK.chapters.length}</span>
              <h2 class="chapter-title">${escapeHtml(ch.title)}</h2>
            </header>
            <div class="chapter-body">
              ${renderBlocksHtml(ch.blocks)}
            </div>
          </section>
        `
      )
      .join("\n");

    mainEl.innerHTML = `
      <article class="book-sheet">
        <div class="fullbook-banner">
          <span>📖 <strong>Tryb całej książki</strong> – wszystkie 6 rozdziałów na jednej stronie.</span>
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
            <button class="btn btn-secondary btn-sm" id="btn-full-print" type="button">Drukuj</button>
            <a class="btn btn-primary btn-sm" href="${escapeHtml(BOOK.pdfPath)}" download="To-ja-Witek-A5.pdf">Pobierz PDF (A5)</a>
          </div>
        </div>

        <figure class="story-figure layout-pol">
          <div class="story-figure-frame" role="button" tabindex="0" data-lightbox-src="${escapeHtml(BOOK.cover.file)}" data-lightbox-caption="${escapeHtml(BOOK.cover.caption)}">
            <img src="${escapeHtml(BOOK.cover.file)}" alt="${escapeHtml(BOOK.cover.alt)}">
          </div>
        </figure>

        <figure class="story-figure layout-pelna">
          <div class="story-figure-frame" role="button" tabindex="0" data-lightbox-src="${escapeHtml(BOOK.titleIllustration.file)}" data-lightbox-caption="${escapeHtml(BOOK.titleIllustration.caption)}">
            <img src="${escapeHtml(BOOK.titleIllustration.file)}" alt="${escapeHtml(BOOK.titleIllustration.alt)}">
          </div>
        </figure>

        ${allChaptersHtml}

        <div class="finale-box">
          <div class="finale-trophy" aria-hidden="true">🏆</div>
          <h3>Forza Razem!</h3>
          <p>Dziękujemy za wspólne czytanie książki „To ja, Witek!”.</p>
          <div class="finale-actions">
            <a class="btn btn-primary" href="#okladka">Wróć na okładkę</a>
            <a class="btn btn-secondary" href="#bohaterowie">Poznaj bohaterów</a>
          </div>
        </div>
      </article>
    `;

    const fullPrintBtn = document.getElementById("btn-full-print");
    if (fullPrintBtn) fullPrintBtn.addEventListener("click", () => window.print());

    contextEl.textContent = "Cała książka";
    document.title = `Cała książka – ${BOOK.title}`;
  }

  function bindLightboxTriggers() {
    const nodes = Array.from(mainEl.querySelectorAll("[data-lightbox-src]"));
    currentGallery = nodes.map((el) => ({
      src: el.getAttribute("data-lightbox-src"),
      caption: el.getAttribute("data-lightbox-caption") || "",
    }));

    nodes.forEach((el, idx) => {
      const open = () => openLightbox(idx);
      el.addEventListener("click", open);
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function openLightbox(index) {
    if (!currentGallery.length) return;
    currentGalleryIndex = (index + currentGallery.length) % currentGallery.length;
    const item = currentGallery[currentGalleryIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.caption;
    lightboxCaption.textContent = item.caption;
    const multiple = currentGallery.length > 1;
    lightboxPrev.style.display = multiple ? "flex" : "none";
    lightboxNext.style.display = multiple ? "flex" : "none";
    lightboxEl.hidden = false;
    document.body.style.overflow = "hidden";
    lightboxClose.focus();
  }

  function closeLightbox() {
    if (lightboxEl.hidden) return;
    lightboxEl.hidden = true;
    document.body.style.overflow = "";
  }

  function openDrawer() {
    drawerEl.hidden = false;
    drawerBackdrop.hidden = false;
    btnToc.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    btnTocClose.focus();
  }

  function closeDrawer() {
    if (drawerEl.hidden) return;
    drawerEl.hidden = true;
    drawerBackdrop.hidden = true;
    btnToc.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  function updateProgressBar(forcedPercent) {
    if (typeof forcedPercent === "number") {
      progressEl.style.width = `${forcedPercent}%`;
      return;
    }
    const scrollTop = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100)) : 100;
    progressEl.style.width = `${pct.toFixed(1)}%`;
  }

  function render() {
    closeDrawer();
    closeLightbox();
    const route = getRoute();
    if (route.view === "chapter") {
      renderChapterView(route.chapter);
    } else if (route.view === "characters") {
      renderCharactersView();
    } else if (route.view === "fullbook") {
      renderFullBookView();
    } else {
      renderCoverView();
    }
    renderDrawerChapters();
    bindLightboxTriggers();
    window.scrollTo({ top: 0, behavior: "instant" });
    updateProgressBar(route.view === "chapter" || route.view === "fullbook" ? 0 : 0);
  }

  // Zdarzenia UI
  btnToc.addEventListener("click", openDrawer);
  btnTocClose.addEventListener("click", closeDrawer);
  drawerBackdrop.addEventListener("click", closeDrawer);
  drawerEl.addEventListener("click", (e) => {
    if (e.target.closest("a.drawer-link")) closeDrawer();
  });
  btnPrint.addEventListener("click", () => {
    closeDrawer();
    window.location.hash = "#cala-ksiazka";
    setTimeout(() => window.print(), 250);
  });

  btnFontDec.addEventListener("click", () => {
    const idx = FONT_SIZES.indexOf(state.font);
    if (idx > 0) {
      state.font = FONT_SIZES[idx - 1];
      applyPreferences();
      saveState();
    }
  });

  btnFontInc.addEventListener("click", () => {
    const idx = FONT_SIZES.indexOf(state.font);
    if (idx < FONT_SIZES.length - 1) {
      state.font = FONT_SIZES[idx + 1];
      applyPreferences();
      saveState();
    }
  });

  document.querySelectorAll("[data-theme-choice]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.theme = btn.getAttribute("data-theme-choice");
      applyPreferences();
      saveState();
    });
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightboxPrev.addEventListener("click", () => openLightbox(currentGalleryIndex - 1));
  lightboxNext.addEventListener("click", () => openLightbox(currentGalleryIndex + 1));
  lightboxEl.addEventListener("click", (e) => {
    if (e.target === lightboxEl) closeLightbox();
  });

  window.addEventListener("scroll", () => {
    const route = getRoute();
    if (route.view === "chapter" || route.view === "fullbook") {
      updateProgressBar();
    }
  }, { passive: true });

  window.addEventListener("hashchange", render);

  // Obsługa klawiatury
  document.addEventListener("keydown", (e) => {
    if (!lightboxEl.hidden) {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") openLightbox(currentGalleryIndex - 1);
      else if (e.key === "ArrowRight") openLightbox(currentGalleryIndex + 1);
      return;
    }
    if (!drawerEl.hidden) {
      if (e.key === "Escape") closeDrawer();
      return;
    }
    if (e.target && ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;

    const route = getRoute();
    if (route.view === "chapter") {
      const idx = BOOK.chapters.findIndex((c) => c.number === route.chapter.number);
      if (e.key === "ArrowLeft") {
        window.location.hash = idx > 0 ? `#${BOOK.chapters[idx - 1].slug}` : "#okladka";
      } else if (e.key === "ArrowRight" && idx + 1 < BOOK.chapters.length) {
        window.location.hash = `#${BOOK.chapters[idx + 1].slug}`;
      }
    }
  });

  // Start
  applyPreferences();
  render();
})();
