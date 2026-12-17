// =========================================================================
// A3 — 03 / GEOSPATIAL: INTERACTIEVE 3D DUB-TECHNO SKYLINE (THREE.JS)
// Leest window.GEO_RELEASES uit js/geo_data.js
// =========================================================================
(function () {
  const YEAR_COLORS = {
    1995: 0x34d399, // emerald
    2000: 0xfb923c, // amber
    2005: 0xa78bfa, // violet
    2010: 0xcbd5e1, // silver
    2015: 0x22d3ee, // cyan
    2020: 0x38bdf8, // sky
    2025: 0x60a5fa  // ice blue
  };

  const YEAR_HEX = {
    1995: "#34d399",
    2000: "#fb923c",
    2005: "#a78bfa",
    2010: "#cbd5e1",
    2015: "#22d3ee",
    2020: "#38bdf8",
    2025: "#60a5fa"
  };

  // Mercator projectie (schaal afgestemd op 3D-wereld)
  const MAP_SCALE = 0.55;
  function project(lat, lon) {
    const clampedLat = Math.max(-60, Math.min(75, lat));
    const x = lon * MAP_SCALE;
    const latRad = (clampedLat * Math.PI) / 180;
    const mercY = Math.log(Math.tan(Math.PI / 4 + latRad / 2)) * (180 / Math.PI);
    const z = -mercY * MAP_SCALE;
    return { x, z };
  }

  // Camera presets (target x/z op kaart + bolcoördinaten)
  const PRESETS = {
    europe: {
      target: project(50.5, 8.5),
      radius: 36,
      theta: 0.22,
      phi: 0.96
    },
    transatlantic: {
      target: project(46.0, -34.0),
      radius: 78,
      theta: 0.14,
      phi: 1.04
    },
    global: {
      target: project(22.0, 12.0),
      radius: 138,
      theta: 0.08,
      phi: 1.12
    }
  };

  let container, canvasWrap, hudEl, statsEl;
  let scene, camera, renderer;
  let towersGroup, hitsGroup;
  let cityTowers = [];
  let hitMeshes = [];

  let isInitialized = false;
  let isActive = false;
  let rafId = null;
  let activeYear = "all";
  let hoveredCity = null;
  let lockedCity = null;

  // Camera state (current & target voor vloeiende lerping)
  const camCurrent = {
    tx: PRESETS.europe.target.x,
    tz: PRESETS.europe.target.z,
    radius: PRESETS.europe.radius,
    theta: PRESETS.europe.theta,
    phi: PRESETS.europe.phi
  };
  const camTarget = { ...camCurrent };

  // Pointer interactie state
  let isDragging = false;
  let dragButton = 0;
  let dragMoved = false;
  let lastX = 0;
  let lastY = 0;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2(-99, -99);

  function formatMinSec(totalSec) {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins}:${String(secs).padStart(2, "0")}`;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  // === 1. BOUW BASIS-SCÈNE + GRATICULE + VECTOR WERELDKAART ===
  function init() {
    if (isInitialized) return;
    container = document.getElementById("geomap-stage");
    canvasWrap = document.getElementById("geomap-canvas-wrap");
    hudEl = document.getElementById("geomap-hud");
    statsEl = document.getElementById("geomap-stats");
    if (!container || !canvasWrap || typeof THREE === "undefined") return;

    isInitialized = true;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);
    scene.fog = new THREE.FogExp2(0x000000, 0.0042);

    const w = canvasWrap.clientWidth || 960;
    const h = canvasWrap.clientHeight || 560;

    camera = new THREE.PerspectiveCamera(42, w / h, 0.2, 600);

    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    canvasWrap.appendChild(renderer.domElement);

    buildGraticule();
    loadWorldCoastlines();

    towersGroup = new THREE.Group();
    hitsGroup = new THREE.Group();
    scene.add(towersGroup);
    scene.add(hitsGroup);

    buildTowers("all");
    bindControls();
    bindUI();

    window.addEventListener("resize", handleResize);
    updateCameraPosition(1);
  }

  function buildGraticule() {
    const positions = [];
    // Breedtegraden elke 15 graden
    for (let lat = -60; lat <= 75; lat += 15) {
      for (let lon = -180; lon < 180; lon += 5) {
        const p1 = project(lat, lon);
        const p2 = project(lat, lon + 5);
        positions.push(p1.x, -0.02, p1.z, p2.x, -0.02, p2.z);
      }
    }
    // Lengtegraden elke 15 graden
    for (let lon = -180; lon <= 180; lon += 15) {
      for (let lat = -60; lat < 75; lat += 5) {
        const p1 = project(lat, lon);
        const p2 = project(lat + 5, lon);
        positions.push(p1.x, -0.02, p1.z, p2.x, -0.02, p2.z);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.06
    });
    scene.add(new THREE.LineSegments(geo, mat));
  }

  // Decodeert TopoJSON arcs direct naar 3D kust- en landsgrenzen (geen extra library nodig)
  function loadWorldCoastlines() {
    fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json")
      .then((res) => (res.ok ? res.json() : null))
      .then((topo) => {
        if (!topo || !topo.arcs || !topo.transform) return;
        const { scale, translate } = topo.transform;
        const positions = [];

        topo.arcs.forEach((arc) => {
          let ax = 0;
          let ay = 0;
          let prev = null;

          for (let i = 0; i < arc.length; i++) {
            ax += arc[i][0];
            ay += arc[i][1];
            const lon = ax * scale[0] + translate[0];
            const lat = ay * scale[1] + translate[1];

            if (lat < -60 || lat > 75) {
              prev = null;
              continue;
            }

            const p = project(lat, lon);
            if (prev && Math.abs(lon - prev.lon) < 40) {
              positions.push(prev.x, 0, prev.z, p.x, 0, p.z);
            }
            prev = { x: p.x, z: p.z, lon };
          }
        });

        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
        const mat = new THREE.LineBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.24
        });
        scene.add(new THREE.LineSegments(geo, mat));
      })
      .catch(() => {
        // Valt stil terug op het coördinatenraster als er geen internet is
      });
  }

  // === 2. BOUW 3D RINGTORENS (GESTAPELD PER STAD) ===
  function createArcRingGeometry(innerR, outerR, sweepRad, segments) {
    const segs = Math.max(8, Math.round((segments * sweepRad) / (Math.PI * 2)));
    const positions = [];
    const indices = [];

    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * sweepRad;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      positions.push(cos * innerR, 0, sin * innerR);
      positions.push(cos * outerR, 0, sin * outerR);
    }

    for (let i = 0; i < segs; i++) {
      const b = i * 2;
      indices.push(b, b + 1, b + 2);
      indices.push(b + 1, b + 3, b + 2);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    return geo;
  }

  function clearGroup(group) {
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      child.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    }
  }

  function buildTowers(yearFilter) {
    activeYear = yearFilter;
    clearGroup(towersGroup);
    clearGroup(hitsGroup);
    cityTowers = [];
    hitMeshes = [];
    hoveredCity = null;
    lockedCity = null;

    const allReleases = window.GEO_RELEASES || [];
    const filtered = yearFilter === "all"
      ? allReleases
      : allReleases.filter((r) => String(r.year) === String(yearFilter));

    // Groepeer releases per stad
    const byCity = new Map();
    filtered.forEach((rel) => {
      const key = `${rel.city}, ${rel.country}`;
      if (!byCity.has(key)) {
        byCity.set(key, {
          key,
          city: rel.city,
          country: rel.country,
          lat: rel.lat,
          lon: rel.lon,
          releases: []
        });
      }
      byCity.get(key).releases.push(rel);
    });

    const maxSec = 1080; // 18 min = volledige ring (net als in Processing/TD)
    const trackStep = 0.24;
    const releaseGap = 0.22;

    let totalTracksAll = 0;

    byCity.forEach((cityObj) => {
      cityObj.releases.sort((a, b) => a.year - b.year);
      const pos = project(cityObj.lat, cityObj.lon);

      const towerGroup = new THREE.Group();
      towerGroup.position.set(pos.x, 0, pos.z);

      const rings = [];
      let y = 0.35;
      let totalTracks = 0;
      let totalSec = 0;

      // Basisring op de kaart
      const baseGeo = createArcRingGeometry(0.18, 0.28, Math.PI * 2, 24);
      const baseMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide
      });
      const baseMesh = new THREE.Mesh(baseGeo, baseMat);
      baseMesh.position.y = 0.02;
      towerGroup.add(baseMesh);

      cityObj.releases.forEach((rel, rIdx) => {
        if (rIdx > 0) y += releaseGap;

        rel.tracks.forEach((tr) => {
          totalTracks++;
          totalTracksAll++;
          totalSec += tr.sec || 0;

          const ratio = Math.min(0.96, Math.max(0.08, (tr.sec || 180) / maxSec));
          const sweep = ratio * Math.PI * 2;
          const isSideA = tr.side === "A";

          const innerR = isSideA ? 0.56 : 0.48;
          const outerR = isSideA ? 0.68 : 0.60;
          const color = isSideA ? 0xffffff : (YEAR_COLORS[rel.year] || 0x38bdf8);

          const ringGeo = createArcRingGeometry(innerR, outerR, sweep, 44);
          const ringMat = new THREE.MeshBasicMaterial({
            color,
            transparent: true,
            opacity: isSideA ? 0.92 : 0.88,
            side: THREE.DoubleSide
          });

          const ringMesh = new THREE.Mesh(ringGeo, ringMat);
          ringMesh.position.y = y;
          ringMesh.rotation.y = (rIdx * 0.7 + totalTracks * 0.25) % (Math.PI * 2);
          ringMesh.userData = {
            speed: isSideA ? 0.16 : -0.09,
            baseOpacity: isSideA ? 0.92 : 0.88
          };

          towerGroup.add(ringMesh);
          rings.push(ringMesh);
          y += trackStep;
        });
      });

      const towerHeight = Math.max(1.2, y + 0.15);

      // Dunne verticale as in het midden van de toren
      const spineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0.02, 0),
        new THREE.Vector3(0, towerHeight, 0)
      ]);
      const spineMat = new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.22
      });
      const spine = new THREE.Line(spineGeo, spineMat);
      towerGroup.add(spine);

      towersGroup.add(towerGroup);

      // Onzichtbare cilinder voor vloeiende hover & klik
      const hitGeo = new THREE.CylinderGeometry(0.95, 0.95, towerHeight + 0.5, 12);
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.position.set(pos.x, (towerHeight + 0.5) / 2, pos.z);

      const cityData = {
        ...cityObj,
        totalTracks,
        totalSec,
        towerHeight,
        towerGroup,
        rings,
        baseMat,
        spineMat
      };

      hitMesh.userData = { cityData };
      hitsGroup.add(hitMesh);
      hitMeshes.push(hitMesh);
      cityTowers.push(cityData);
    });

    if (statsEl) {
      const yrLabel = yearFilter === "all" ? "1995 — 2025" : yearFilter;
      statsEl.textContent = `${yrLabel} · ${byCity.size} cities · ${filtered.length} releases · ${totalTracksAll} tracks`;
    }

    renderHud(null);
  }

  // === 3. HIGHLIGHT & MONOSPACE HUD ===
  function updateTowerHighlight() {
    const focus = lockedCity || hoveredCity;

    cityTowers.forEach((ct) => {
      const isFocused = !focus || ct.key === focus.key;
      const dimFactor = focus ? (isFocused ? 1.0 : 0.16) : 1.0;

      ct.rings.forEach((r) => {
        r.material.opacity = r.userData.baseOpacity * dimFactor;
      });
      ct.baseMat.opacity = (isFocused && focus ? 0.95 : 0.45) * dimFactor;
      ct.spineMat.opacity = (isFocused && focus ? 0.55 : 0.22) * dimFactor;
    });
  }

  function renderHud(cityData) {
    if (!hudEl) return;

    if (!cityData) {
      hudEl.innerHTML = `
        <div class="geomap-hud-empty">
          <span class="geomap-hud-kicker">Geospatial Inspector</span>
          <p>Hover a tower to inspect its releases. Click to lock and scroll. Drag to orbit · Scroll to zoom.</p>
        </div>
      `;
      return;
    }

    const latDir = cityData.lat >= 0 ? "N" : "S";
    const lonDir = cityData.lon >= 0 ? "E" : "W";
    const coordStr = `${Math.abs(cityData.lat).toFixed(2)}°${latDir} · ${Math.abs(cityData.lon).toFixed(2)}°${lonDir}`;

    const releasesHtml = cityData.releases.map((rel) => {
      const dotColor = YEAR_HEX[rel.year] || "#60a5fa";
      const tracksHtml = rel.tracks.map((tr) => `
        <div class="geomap-hud-track">
          <span class="geomap-hud-pos">${escapeHtml(tr.pos)}</span>
          <span class="geomap-hud-tname">${escapeHtml(tr.title)}</span>
          <span class="geomap-hud-tlen">${escapeHtml(tr.len)}</span>
        </div>
      `).join("");

      return `
        <div class="geomap-hud-rel">
          <div class="geomap-hud-rel-head">
            <span class="geomap-hud-yr" style="color:${dotColor}">${rel.year}</span>
            <span class="geomap-hud-master">${escapeHtml(rel.master)}</span>
          </div>
          <div class="geomap-hud-tracks">${tracksHtml}</div>
        </div>
      `;
    }).join("");

    hudEl.innerHTML = `
      <div class="geomap-hud-head">
        <div>
          <div class="geomap-hud-city">${escapeHtml(cityData.city)} <span class="geomap-hud-country">/ ${escapeHtml(cityData.country)}</span></div>
          <div class="geomap-hud-coords">${coordStr} · ${cityData.releases.length} rel · ${cityData.totalTracks} tracks · ${formatMinSec(cityData.totalSec)}</div>
        </div>
        ${lockedCity ? '<button type="button" class="geomap-hud-unlock" id="geomap-unlock">×</button>' : ""}
      </div>
      <div class="geomap-hud-list">${releasesHtml}</div>
    `;

    const unlockBtn = document.getElementById("geomap-unlock");
    if (unlockBtn) {
      unlockBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        lockedCity = null;
        updateTowerHighlight();
        renderHud(hoveredCity);
      });
    }
  }

  // === 4. CAMERA BESTURING (ORBIT / PAN / ZOOM / PRESETS) ===
  function setPreset(name) {
    const p = PRESETS[name];
    if (!p) return;
    camTarget.tx = p.target.x;
    camTarget.tz = p.target.z;
    camTarget.radius = p.radius;
    camTarget.theta = p.theta;
    camTarget.phi = p.phi;
  }

  function updateCameraPosition(lerpFactor) {
    camCurrent.tx += (camTarget.tx - camCurrent.tx) * lerpFactor;
    camCurrent.tz += (camTarget.tz - camCurrent.tz) * lerpFactor;
    camCurrent.radius += (camTarget.radius - camCurrent.radius) * lerpFactor;
    camCurrent.theta += (camTarget.theta - camCurrent.theta) * lerpFactor;
    camCurrent.phi += (camTarget.phi - camCurrent.phi) * lerpFactor;

    const sinPhi = Math.sin(camCurrent.phi);
    const x = camCurrent.tx + camCurrent.radius * sinPhi * Math.sin(camCurrent.theta);
    const y = camCurrent.radius * Math.cos(camCurrent.phi);
    const z = camCurrent.tz + camCurrent.radius * sinPhi * Math.cos(camCurrent.theta);

    camera.position.set(x, Math.max(1.5, y), z);
    camera.lookAt(camCurrent.tx, 1.5, camCurrent.tz);
  }

  function bindControls() {
    const dom = renderer.domElement;

    dom.addEventListener("contextmenu", (e) => e.preventDefault());

    dom.addEventListener("pointerdown", (e) => {
      isDragging = true;
      dragButton = e.button;
      dragMoved = false;
      lastX = e.clientX;
      lastY = e.clientY;
      dom.setPointerCapture(e.pointerId);
    });

    dom.addEventListener("pointermove", (e) => {
      const rect = dom.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (isDragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) dragMoved = true;
        lastX = e.clientX;
        lastY = e.clientY;

        if (dragButton === 2 || e.shiftKey) {
          // Pan
          const panScale = camTarget.radius * 0.0014;
          const cosT = Math.cos(camCurrent.theta);
          const sinT = Math.sin(camCurrent.theta);
          camTarget.tx -= (dx * cosT + dy * sinT) * panScale;
          camTarget.tz -= (-dx * sinT + dy * cosT) * panScale;
        } else {
          // Orbit
          camTarget.theta -= dx * 0.0065;
          camTarget.phi = Math.max(0.28, Math.min(1.42, camTarget.phi - dy * 0.0055));
        }
        return;
      }

      // Hover raycast
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      const hitCity = hits.length > 0 ? hits[0].object.userData.cityData : null;

      if ((hitCity?.key || null) !== (hoveredCity?.key || null)) {
        hoveredCity = hitCity;
        dom.style.cursor = hitCity ? "pointer" : "grab";
        if (!lockedCity) {
          updateTowerHighlight();
          renderHud(hoveredCity);
        }
      }
    });

    dom.addEventListener("pointerup", (e) => {
      if (!dragMoved && dragButton === 0) {
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(hitMeshes, false);
        const hitCity = hits.length > 0 ? hits[0].object.userData.cityData : null;

        if (hitCity) {
          lockedCity = lockedCity && lockedCity.key === hitCity.key ? null : hitCity;
        } else {
          lockedCity = null;
        }
        updateTowerHighlight();
        renderHud(lockedCity || hoveredCity);
      }
      isDragging = false;
      try { dom.releasePointerCapture(e.pointerId); } catch (_) {}
    });

    dom.addEventListener("wheel", (e) => {
      e.preventDefault();
      camTarget.radius = Math.max(12, Math.min(185, camTarget.radius * (1 + e.deltaY * 0.0011)));
    }, { passive: false });
  }

  function bindUI() {
    const yearBtns = document.querySelectorAll("[data-geo-year]");
    yearBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const yr = btn.dataset.geoYear;
        yearBtns.forEach((b) => {
          const val = b.dataset.geoYear;
          const active = val === yr;
          b.classList.toggle("is-active", active);
          const label = val === "all" ? "ALL" : val;
          b.textContent = active ? `[${label}]` : label;
        });
        buildTowers(yr);
      });
    });

    const presetBtns = document.querySelectorAll("[data-geo-preset]");
    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = btn.dataset.geoPreset;
        presetBtns.forEach((b) => {
          const active = b.dataset.geoPreset === preset;
          b.classList.toggle("is-active", active);
          const lbl = b.dataset.geoLabel;
          b.textContent = active ? `[${lbl}]` : lbl;
        });
        setPreset(preset);
      });
    });
  }

  function handleResize() {
    if (!isInitialized || !canvasWrap) return;
    const w = canvasWrap.clientWidth;
    const h = canvasWrap.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  let lastTime = 0;
  function animate(now) {
    if (!isActive) return;
    rafId = requestAnimationFrame(animate);

    const dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
    lastTime = now;

    // Subtiele dub-techno rotatie per ring
    cityTowers.forEach((ct) => {
      ct.rings.forEach((r) => {
        r.rotation.y += r.userData.speed * dt;
      });
    });

    updateCameraPosition(0.09);
    renderer.render(scene, camera);
  }

  function setActive(open) {
    isActive = open;
    if (open) {
      if (!isInitialized) init();
      setTimeout(handleResize, 60);
      lastTime = performance.now();
      if (!rafId) rafId = requestAnimationFrame(animate);
    } else if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  window.GeoMap = { setActive };
})();
