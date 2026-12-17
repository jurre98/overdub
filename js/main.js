// =========================================================================
// HIER PAS JE DE TITELS EN OMSCHRIJVINGEN VAN DE 6 CATEGORIEËN AAN
// =========================================================================
const categories = [
  {
    id: "overview",
    num: "A1",
    title: "Project Description",
    desc: "An overview of the project, its research questions and methodology.",
    radius: 360,
    strokeWidth: 22,
    startAngle: 265,
    endAngle: 375,
    duration: "110s"
  },
  {
    id: "dataset",
    num: "A2",
    title: "Discogs Dataset",
    desc: "A dataset of dub-techno releases scraped from Discogs, spanning 1995 to 2025.",
    radius: 315,
    strokeWidth: 20,
    startAngle: 95,
    endAngle: 195,
    duration: "92s"
  },
  {
    id: "visuals",
    num: "A3",
    title: "Visualization",
    desc: "A series of visualizations that explore the dataset from multiple perspectives.",
    radius: 270,
    strokeWidth: 18,
    startAngle: 190,
    endAngle: 280,
    duration: "76s"
  },
  {
    id: "installation",
    num: "B1",
    title: "Projection",
    desc: "A projection mapping of the data visualization on 02x05 custom 3D printed surfaces.",
    radius: 225,
    strokeWidth: 16,
    startAngle: 85,
    endAngle: 165,
    duration: "62s"
  },
  {
    id: "reflections",
    num: "B2",
    title: "Reflection",
    desc: "A reflection on the project, its outcomes personal learning experiences.",
    radius: 180,
    strokeWidth: 14,
    startAngle: 300,
    endAngle: 390,
    duration: "50s"
  },
  {
    id: "tracklist",
    num: "B3",
    title: "Tracklist",
    desc: "A tracklist of all the dub-techno releases in the dataset, sorted by year and artist.",
    radius: 135,
    strokeWidth: 12,
    startAngle: 320,
    endAngle: 430,
    duration: "40s"
  }
];

const svg = document.getElementById("vinyl-nav");
const indexContainer = document.getElementById("blueprint-index");
const bgVideo = document.getElementById("bg-video");
const overviewVideo = document.getElementById("overview-video");
const chapterOverlay = document.getElementById("chapter-overlay");
const chapterScroll = document.getElementById("chapter-scroll");
const chapterIndicator = document.getElementById("chapter-indicator");
const btnBack = document.getElementById("btn-back");
const btnPrev = document.getElementById("btn-prev");
const btnNext = document.getElementById("btn-next");
const chapterNodes = document.querySelectorAll(".chapter-content");

const svgNS = "http://www.w3.org/2000/svg";
const rotors = [];
const arcs = [];
const indexItems = [];

let activeChapterIndex = null;

function polarToCartesian(centerX, centerY, radius, angleInDegrees) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
  return {
    x: centerX + radius * Math.cos(angleInRadians),
    y: centerY + radius * Math.sin(angleInRadians)
  };
}

function describeArc(x, y, radius, startAngle, endAngle) {
  const start = polarToCartesian(x, y, radius, endAngle);
  const end = polarToCartesian(x, y, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
  return ["M", start.x, start.y, "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y].join(" ");
}

const centerGroup = document.createElementNS(svgNS, "g");
centerGroup.setAttribute("transform", "translate(400, 400)");
svg.appendChild(centerGroup);

// === HOVER-INTERACTIE OP LAUNCH PAGE ===
function activateCategory(index) {
  if (activeChapterIndex !== null) return;
  clearActiveStates();

  svg.classList.add("has-active");
  indexContainer.classList.add("has-active");

  rotors[index].classList.add("is-paused", "is-active");
  arcs[index].classList.add("is-active");
  indexItems[index].classList.add("is-active");
}

function deactivateAll() {
  if (activeChapterIndex !== null) return;
  clearActiveStates();
}

function clearActiveStates() {
  svg.classList.remove("has-active");
  indexContainer.classList.remove("has-active");

  rotors.forEach((r) => r.classList.remove("is-paused", "is-active"));
  arcs.forEach((a) => a.classList.remove("is-active"));
  indexItems.forEach((item) => item.classList.remove("is-active"));
}

// === OPENEN EN SLUITEN VAN EEN HOOFDSTUK ===
function openChapter(index, updateHash = true) {
  activeChapterIndex = index;
  const cat = categories[index];
  const isOverview = cat.id === "overview";
  const isDataset = cat.id === "dataset";
  const isVisuals = cat.id === "visuals";

  if (bgVideo) bgVideo.pause();

  clearActiveStates();
  svg.classList.add("has-active");
  rotors[index].classList.add("is-paused", "is-active");
  arcs[index].classList.add("is-active");

  chapterNodes.forEach((node) => {
    node.classList.toggle("is-visible", node.dataset.chapter === cat.id);
  });

  if (isDataset) {
    renderCsvTable(activeCsvYear);
  }

  syncVisualsPlayback(isVisuals);

  chapterOverlay.classList.toggle("is-overview", isOverview);
  chapterOverlay.classList.toggle("is-dataset", isDataset);

  if (overviewVideo) {
    if (isOverview) {
      overviewVideo.play().catch(() => {});
    } else {
      overviewVideo.pause();
    }
  }

  chapterIndicator.textContent = `${cat.num} — ${cat.title}`;
  chapterScroll.scrollTop = 0;

  document.body.classList.add("is-chapter-open");
  chapterOverlay.setAttribute("aria-hidden", "false");

  if (updateHash && window.location.hash !== `#${cat.id}`) {
    window.location.hash = cat.id;
  }
}

function closeChapter(updateHash = true) {
  activeChapterIndex = null;

  document.body.classList.remove("is-chapter-open");
  chapterOverlay.classList.remove("is-overview", "is-dataset");
  chapterOverlay.setAttribute("aria-hidden", "true");
  clearActiveStates();

  syncVisualsPlayback(false);
  if (overviewVideo) overviewVideo.pause();
  if (bgVideo) bgVideo.play().catch(() => {});

  if (updateHash && window.location.hash) {
    history.pushState(null, "", window.location.pathname + window.location.search);
  }
}

// === BOUW DE 6 RINGEN EN DE INDEX ===
categories.forEach((cat, index) => {
  const rotor = document.createElementNS(svgNS, "g");
  rotor.setAttribute("class", "ring-rotor");
  rotor.style.setProperty("--duration", cat.duration);

  const circle = document.createElementNS(svgNS, "circle");
  circle.setAttribute("cx", 0);
  circle.setAttribute("cy", 0);
  circle.setAttribute("r", cat.radius);
  circle.setAttribute("class", "vinyl-ring");
  rotor.appendChild(circle);

  const arc = document.createElementNS(svgNS, "path");
  arc.setAttribute("d", describeArc(0, 0, cat.radius, cat.startAngle, cat.endAngle));
  arc.setAttribute("stroke-width", cat.strokeWidth);
  arc.setAttribute("class", "vinyl-arc");

  arc.addEventListener("mouseenter", () => activateCategory(index));
  arc.addEventListener("mouseleave", deactivateAll);
  arc.addEventListener("click", () => openChapter(index));

  rotor.appendChild(arc);
  centerGroup.appendChild(rotor);

  rotors.push(rotor);
  arcs.push(arc);

  const item = document.createElement("div");
  item.className = "index-item";
  item.innerHTML = `
    <div class="index-head">
      <span class="index-num">${cat.num}</span>
      <span class="index-title">${cat.title}</span>
    </div>
    <p class="index-desc">${cat.desc}</p>
  `;

  item.addEventListener("mouseenter", () => activateCategory(index));
  item.addEventListener("mouseleave", deactivateAll);
  item.addEventListener("click", () => openChapter(index));

  indexContainer.appendChild(item);
  indexItems.push(item);
});

// === A2: INTERACTIEVE RAUWE CSV-DATA ===
let activeCsvYear = "1995";
let cachedCsvRows = [];

function parseDurationToSeconds(str) {
  const parts = String(str || "0:00").trim().split(":").map(Number);
  if (parts.length === 2) return (parts[0] || 0) * 60 + (parts[1] || 0);
  if (parts.length === 3) return (parts[0] || 0) * 3600 + (parts[1] || 0) * 60 + (parts[2] || 0);
  return 0;
}

function collectDatasetRows() {
  const rows = [];
  const releaseNodes = document.querySelectorAll("#tracklist-doc .txt-release");

  releaseNodes.forEach((rel) => {
    const rawYearText =
      rel.querySelector(".txt-year-tag")?.textContent ||
      rel.closest(".txt-group")?.querySelector(".txt-group-year")?.textContent ||
      rel.dataset.year ||
      rel.closest("[data-year]")?.dataset.year ||
      "";
    const yearMatch = rawYearText.match(/\b(19|20)\d{2}\b/);
    const year = yearMatch ? yearMatch[0] : "";

    const artist = rel.querySelector(".txt-artist")?.textContent.trim() || "";
    const title = rel.querySelector(".txt-title")?.textContent.trim() || "";
    const masterTitle = artist && title ? `${artist} - ${title}` : artist || title;

    rel.querySelectorAll(".txt-track").forEach((tr) => {
      const pos = tr.querySelector(".txt-pos")?.textContent.trim() || "";
      const side = pos ? pos.charAt(0).toUpperCase() : "";
      const trackTitle = tr.querySelector(".txt-track-title")?.textContent.trim() || "";
      const len = tr.querySelector(".txt-len")?.textContent.trim() || "";
      const sec = parseDurationToSeconds(len);

      rows.push({
        Jaar: year,
        Master_Titel: masterTitle,
        Kant: side,
        Positie: pos,
        Track_Titel: trackTitle,
        Lengte: len,
        Lengte_Sec: sec
      });
    });
  });

  if (rows.length > 0) {
    cachedCsvRows = rows;
  }

  return cachedCsvRows;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function renderCsvTable(year) {
  activeCsvYear = year;
  const tbody = document.getElementById("csv-tbody");
  const meta = document.getElementById("csv-meta");
  if (!tbody || !meta) return;

  if (!cachedCsvRows.length) {
    collectDatasetRows();
  }

  const filtered = year === "all"
    ? cachedCsvRows
    : cachedCsvRows.filter((r) => r.Jaar === year);

  const uniqueReleases = new Set(filtered.map((r) => `${r.Jaar}_${r.Master_Titel}`)).size;
  const fileName = year === "all"
    ? "discogs_dub_techno_1995_2025.csv"
    : `discogs_dub_techno_${year}.csv`;

  meta.textContent = `${fileName} · ${filtered.length} tracks · ${uniqueReleases} releases`;

  tbody.innerHTML = filtered.map((r) => `
    <tr>
      <td>${escapeHtml(r.Jaar)}</td>
      <td>${escapeHtml(r.Master_Titel)}</td>
      <td>${escapeHtml(r.Kant)}</td>
      <td>${escapeHtml(r.Positie)}</td>
      <td>${escapeHtml(r.Track_Titel)}</td>
      <td>${escapeHtml(r.Lengte)}</td>
      <td>${r.Lengte_Sec}</td>
    </tr>
  `).join("");
}

function downloadCurrentCsv() {
  if (!cachedCsvRows.length) cachedCsvRows = collectDatasetRows();
  const filtered = activeCsvYear === "all"
    ? cachedCsvRows
    : cachedCsvRows.filter((r) => r.Jaar === activeCsvYear);

  const headers = ["Jaar", "Master_Titel", "Kant", "Positie", "Track_Titel", "Lengte", "Lengte_Sec"];
  const lines = [headers.join(",")];

  filtered.forEach((row) => {
    const line = headers.map((h) => {
      const val = String(row[h] ?? "");
      return val.includes(",") || val.includes('"')
        ? `"${val.replace(/"/g, '""')}"`
        : val;
    }).join(",");
    lines.push(line);
  });

  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = activeCsvYear === "all"
    ? "discogs_dub_techno_1995_2025.csv"
    : `discogs_dub_techno_${activeCsvYear}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

const csvButtons = document.querySelectorAll("[data-csv-year]");
csvButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const yr = btn.dataset.csvYear;
    csvButtons.forEach((b) => {
      const val = b.dataset.csvYear;
      const active = val === yr;
      b.classList.toggle("is-active", active);
      const label = val === "all" ? "ALL" : val;
      b.textContent = active ? `[${label}]` : label;
    });
    renderCsvTable(yr);
  });
});

const csvDownloadBtn = document.getElementById("csv-download");
if (csvDownloadBtn) {
  csvDownloadBtn.addEventListener("click", downloadCurrentCsv);
}

window.addEventListener("load", () => {
  collectDatasetRows();
  renderCsvTable(activeCsvYear);
});

// === A2: RAWGRAPHS JAAR-SWITCHER ===
const rawButtons = document.querySelectorAll("[data-raw-year]");
const rawSingle = document.getElementById("raw-single");
const rawGrid = document.getElementById("raw-grid");
const rawMainImg = document.getElementById("raw-main-img");
const rawCaptionTitle = document.getElementById("raw-caption-title");
const yearOrder = ["1995", "2000", "2005", "2010", "2015", "2020", "2025"];

rawButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const yr = btn.dataset.rawYear;

    rawButtons.forEach((b) => {
      const val = b.dataset.rawYear;
      const active = val === yr;
      b.classList.toggle("is-active", active);
      const label = val === "all" ? "ALL" : val;
      b.textContent = active ? `[${label}]` : label;
    });

    if (yr === "all") {
      rawSingle.hidden = true;
      rawGrid.hidden = false;
    } else {
      rawSingle.hidden = false;
      rawGrid.hidden = true;
      const figNum = String(yearOrder.indexOf(yr) + 1).padStart(2, "0");
      rawMainImg.src = `assets/dataset/discogs_dubtechno_${yr}.png`;
      rawMainImg.alt = `RAWGraphs sunburst ${yr}`;
      rawCaptionTitle.textContent = `FIG ${figNum} — ${yr} · Sunburst (Release / Side / Track duration)`;
    }
  });
});

// === A3: CIRCLES (GLITCH-VRIJE CROSSFADE) & TOWERS (7 NAAST ELKAAR) ===
let activeCircleYear = "1995";
let isVisualsChapterOpen = false;
const activeVisModes = { circles: "visual", towers: "visual" };

const circleButtons = document.querySelectorAll("[data-circle-year]");
const circleVideos = document.querySelectorAll(".circle-video");
const circleCaption = document.getElementById("circle-caption");
const circleYearsNav = document.getElementById("circle-years");
const towerVideos = document.querySelectorAll(".tower-video");

function setCircleYear(yr) {
  activeCircleYear = yr;

  circleButtons.forEach((b) => {
    const val = b.dataset.circleYear;
    const active = val === yr;
    b.classList.toggle("is-active", active);
    b.textContent = active ? `[${val}]` : val;
  });

  const figNum = String(yearOrder.indexOf(yr) + 1).padStart(2, "0");
  if (circleCaption) {
    circleCaption.textContent = `FIG ${figNum} — ${yr} · 10 Releases (2 × 5 array)`;
  }

  circleVideos.forEach((v) => {
    const isTarget = v.dataset.year === yr;
    if (isTarget) {
      if (isVisualsChapterOpen && activeVisModes.circles === "visual") {
        v.play().catch(() => {});
      }
      v.classList.add("is-active");
    } else {
      v.classList.remove("is-active");
      setTimeout(() => {
        if (!v.classList.contains("is-active")) v.pause();
      }, 260);
    }
  });
}

circleButtons.forEach((btn) => {
  btn.addEventListener("click", () => setCircleYear(btn.dataset.circleYear));
});

// Visual / TD Patch toggle voor Circles en Towers
const modeButtons = document.querySelectorAll("[data-mode-group]");
modeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const group = btn.dataset.modeGroup;
    const mode = btn.dataset.mode;
    activeVisModes[group] = mode;

    document.querySelectorAll(`[data-mode-group="${group}"]`).forEach((b) => {
      const active = b.dataset.mode === mode;
      b.classList.toggle("is-active", active);
      const baseLabel = b.dataset.mode === "visual" ? "Visual" : "TD Patch";
      b.textContent = active ? `[${baseLabel}]` : baseLabel;
    });

    document.querySelectorAll(`[data-panel-group="${group}"]`).forEach((panel) => {
      panel.hidden = panel.dataset.panel !== mode;
    });

    if (group === "circles" && circleYearsNav) {
      circleYearsNav.classList.toggle("is-dimmed", mode !== "visual");
    }

    syncVisualsPlayback(isVisualsChapterOpen);
  });
});

function syncVisualsPlayback(isOpen) {
  if (window.GeoMap) window.GeoMap.setActive(isOpen);
  isVisualsChapterOpen = isOpen;

  circleVideos.forEach((v) => {
    if (isOpen && activeVisModes.circles === "visual") {
      if (v.preload !== "auto") v.preload = "auto";
      if (v.dataset.year === activeCircleYear) {
        v.play().catch(() => {});
      } else {
        v.pause();
      }
    } else {
      v.pause();
    }
  });

  towerVideos.forEach((v) => {
    if (isOpen && activeVisModes.towers === "visual") {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  });
}

// === LIGHTBOX ===
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxVideo = document.getElementById("lightbox-video");
const lightboxClose = document.getElementById("lightbox-close");

function openLightbox(target) {
  const src = target.currentSrc || target.src;
  if (!src) return;

  if (target.tagName === "VIDEO") {
    lightboxImg.hidden = true;
    lightboxVideo.hidden = false;
    lightboxVideo.src = src;
    lightboxVideo.load();
    lightboxVideo.play().catch(() => {});
  } else {
    lightboxVideo.pause();
    lightboxVideo.hidden = true;
    lightboxImg.hidden = false;
    lightboxImg.classList.toggle("is-inverted", target.classList.contains("raw-img"));
    lightboxImg.src = src;
    lightboxImg.alt = target.alt || "";
  }

  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
}

function closeLightbox() {
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  lightboxVideo.pause();
}

document.addEventListener("click", (e) => {
  if (e.target.classList.contains("is-zoomable")) {
    openLightbox(e.target);
  }
});

lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox || e.target === lightboxClose) closeLightbox();
});

// === NAVIGATIE BINNEN HET HOOFDSTUK ===
btnBack.addEventListener("click", () => closeChapter());

btnPrev.addEventListener("click", () => {
  if (activeChapterIndex === null) return;
  const prevIndex = (activeChapterIndex - 1 + categories.length) % categories.length;
  openChapter(prevIndex);
});

btnNext.addEventListener("click", () => {
  if (activeChapterIndex === null) return;
  const nextIndex = (activeChapterIndex + 1) % categories.length;
  openChapter(nextIndex);
});

document.addEventListener("keydown", (e) => {
  if (lightbox.classList.contains("is-open")) {
    if (e.key === "Escape") closeLightbox();
    return;
  }
  if (activeChapterIndex === null) return;
  if (e.key === "Escape") closeChapter();
  if (e.key === "ArrowLeft") btnPrev.click();
  if (e.key === "ArrowRight") btnNext.click();
});

function syncFromHash() {
  const hashId = window.location.hash.replace("#", "");
  const matchIndex = categories.findIndex((c) => c.id === hashId);

  if (matchIndex !== -1) {
    openChapter(matchIndex, false);
  } else if (activeChapterIndex !== null) {
    closeChapter(false);
  }
}

window.addEventListener("hashchange", syncFromHash);
syncFromHash();