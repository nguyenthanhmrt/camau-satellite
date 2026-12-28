import {
  BASEMAPS,
  CAMAU_CORRIDORS,
  CAMAU_OVERVIEW,
  CAMAU_URBAN_RING,
  CATEGORIES,
  LANDMARKS,
  SPECTRUM_FILTERS,
  describeWeatherCode,
  formatDMS
} from "./data.js";
import { Satellite3DController } from "./globe3d.js";

const STORAGE_KEYS = {
  basemap: "camau_sat_basemap_v2",
  filter: "camau_sat_filter_v2",
  pins: "camau_sat_pins_v1"
};

const state = {
  basemapId: localStorage.getItem(STORAGE_KEYS.basemap) || "hybrid",
  compareBasemapId: "esri",
  filterId: localStorage.getItem(STORAGE_KEYS.filter) || "normal",
  categoryId: "all",
  showMarkers: true,
  showCrosshair: true,
  showCorridors: false,
  activeLandmarkId: "overview",
  cleanView: false,
  is3D: false,
  cssTiltFallback: false,
  tourActive: false,
  tourIndex: 0,
  tourTimer: null,
  swipeActive: false,
  swipeRatio: 0.5,
  measureActive: false,
  measureMode: "distance",
  measurePoints: [],
  radiusKm: 3,
  radiusCenter: null,
  radarActive: false,
  radarPlaying: true,
  radarFrames: [],
  radarHost: "",
  radarIndex: 0,
  radarTimer: null,
  userPins: loadUserPins()
};

const el = {
  app: document.getElementById("app"),
  map: document.getElementById("map"),
  map3d: document.getElementById("map3d"),
  crosshair: document.getElementById("crosshair"),
  weatherLine: document.getElementById("weatherLine"),
  btn3D: document.getElementById("btn3D"),
  btnSearch: document.getElementById("btnSearch"),
  btnLayers: document.getElementById("btnLayers"),
  btnRadar: document.getElementById("btnRadar"),
  btnSwipe: document.getElementById("btnSwipe"),
  btnCorridors: document.getElementById("btnCorridors"),
  btnPinCenter: document.getElementById("btnPinCenter"),
  controls3D: document.getElementById("controls3D"),
  btnCompass: document.getElementById("btnCompass"),
  compassArrow: document.getElementById("compassArrow"),
  bearingReadout: document.getElementById("bearingReadout"),
  pitchSlider: document.getElementById("pitchSlider"),
  pitchReadout: document.getElementById("pitchReadout"),
  btnOrbit: document.getElementById("btnOrbit"),
  swipeOverlay: document.getElementById("swipeOverlay"),
  swipeHandle: document.getElementById("swipeHandle"),
  swipeLeftLabel: document.getElementById("swipeLeftLabel"),
  swipeRightSelect: document.getElementById("swipeRightSelect"),
  radarBar: document.getElementById("radarBar"),
  radarTimeLabel: document.getElementById("radarTimeLabel"),
  btnCloseRadar: document.getElementById("btnCloseRadar"),
  btnRadarPlay: document.getElementById("btnRadarPlay"),
  radarSlider: document.getElementById("radarSlider"),
  measureBar: document.getElementById("measureBar"),
  btnExitMeasure: document.getElementById("btnExitMeasure"),
  measureLinearPane: document.getElementById("measureLinearPane"),
  measureRadiusPane: document.getElementById("measureRadiusPane"),
  measureValue: document.getElementById("measureValue"),
  radiusValue: document.getElementById("radiusValue"),
  btnUndoMeasure: document.getElementById("btnUndoMeasure"),
  btnClearMeasure: document.getElementById("btnClearMeasure"),
  btnClearRadius: document.getElementById("btnClearRadius"),
  searchPanel: document.getElementById("searchPanel"),
  searchForm: document.getElementById("searchForm"),
  searchInput: document.getElementById("searchInput"),
  searchResults: document.getElementById("searchResults"),
  btnCloseSearch: document.getElementById("btnCloseSearch"),
  layersPanel: document.getElementById("layersPanel"),
  btnCloseLayers: document.getElementById("btnCloseLayers"),
  basemapGrid: document.getElementById("basemapGrid"),
  filterGrid: document.getElementById("filterGrid"),
  chkMarkers: document.getElementById("chkMarkers"),
  chkCrosshair: document.getElementById("chkCrosshair"),
  chkCorridors: document.getElementById("chkCorridors"),
  btnZoomIn: document.getElementById("btnZoomIn"),
  btnZoomOut: document.getElementById("btnZoomOut"),
  btnGPS: document.getElementById("btnGPS"),
  btnOverview: document.getElementById("btnOverview"),
  btnTour: document.getElementById("btnTour"),
  tourIconPlay: document.getElementById("tourIconPlay"),
  tourIconPause: document.getElementById("tourIconPause"),
  btnMeasure: document.getElementById("btnMeasure"),
  btnCleanView: document.getElementById("btnCleanView"),
  btnRestoreHud: document.getElementById("btnRestoreHud"),
  detailCard: document.getElementById("detailCard"),
  detailTag: document.getElementById("detailTag"),
  detailTitle: document.getElementById("detailTitle"),
  detailDesc: document.getElementById("detailDesc"),
  detailCoords: document.getElementById("detailCoords"),
  btnCloseDetail: document.getElementById("btnCloseDetail"),
  btnCopyDetailCoord: document.getElementById("btnCopyDetailCoord"),
  btnDetailZoom: document.getElementById("btnDetailZoom"),
  btnDetailNext: document.getElementById("btnDetailNext"),
  btnCopyCenterCoord: document.getElementById("btnCopyCenterCoord"),
  coordReadout: document.getElementById("coordReadout"),
  altReadout: document.getElementById("altReadout"),
  categoryStrip: document.getElementById("categoryStrip"),
  landmarkStrip: document.getElementById("landmarkStrip"),
  pinModal: document.getElementById("pinModal"),
  pinAddPane: document.getElementById("pinAddPane"),
  pinBackupPane: document.getElementById("pinBackupPane"),
  pinModalCoords: document.getElementById("pinModalCoords"),
  pinNameInput: document.getElementById("pinNameInput"),
  btnCopyModalDMS: document.getElementById("btnCopyModalDMS"),
  btnSavePin: document.getElementById("btnSavePin"),
  btnCancelPin: document.getElementById("btnCancelPin"),
  pinCountLabel: document.getElementById("pinCountLabel"),
  pinJsonArea: document.getElementById("pinJsonArea"),
  btnCopyJson: document.getElementById("btnCopyJson"),
  btnImportJson: document.getElementById("btnImportJson"),
  toast: document.getElementById("toast")
};

let map;
let activeTileLayer = null;
let compareTileLayer = null;
let radarTileLayer = null;
let markerLayer;
let corridorLayer;
let measureLayer;
let radiusLayer;
let gpsLayer;
let toastTimer = null;
let markerMap = new Map();
let pendingPinCoords = null;
let currentDetailPlace = null;

const globe3D = new Satellite3DController("map3d", {
  onCameraChange: ({ lat, lng, zoom, pitch, bearing }) => {
    if (!state.is3D) return;
    renderTelemetry(lat, lng, zoom);
    el.pitchSlider.value = pitch;
    el.pitchReadout.textContent = `${pitch}°`;
    const normBearing = ((bearing % 360) + 360) % 360;
    el.bearingReadout.textContent = `${normBearing}°`;
    el.compassArrow.style.transform = `rotate(${-bearing}deg)`;
  },
  onOrbitChange: (running) => {
    el.btnOrbit.classList.toggle("active", running);
    el.btnOrbit.textContent = running ? "Dừng Orbit" : "Orbit 360°";
  }
});

function loadUserPins() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.pins);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveUserPins() {
  try {
    localStorage.setItem(STORAGE_KEYS.pins, JSON.stringify(state.userPins));
  } catch {
    // Bỏ qua nếu bộ nhớ đầy
  }
}

function showToast(msg, duration = 2400) {
  el.toast.textContent = msg;
  el.toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.toast.classList.add("hidden"), duration);
}

async function copyText(text, successMsg = "Đã sao chép!") {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
      return;
    }
  } catch {
    // Fallback
  }
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand("copy");
    showToast(successMsg);
  } catch {
    showToast("Không thể sao chép tự động");
  }
  document.body.removeChild(ta);
}

function getCurrentCenter() {
  if (state.is3D && !state.cssTiltFallback) {
    const c = globe3D.getCenter();
    if (c) return c;
  }
  const c = map.getCenter();
  return { lat: c.lat, lng: c.lng };
}

function initMap() {
  map = L.map("map", {
    center: CAMAU_OVERVIEW.center,
    zoom: CAMAU_OVERVIEW.zoom,
    minZoom: 9,
    maxZoom: 20,
    zoomControl: false,
    preferCanvas: true
  });

  map.createPane("comparePane");
  map.getPane("comparePane").style.zIndex = 240;

  map.createPane("radarPane");
  map.getPane("radarPane").style.zIndex = 280;

  markerLayer = L.layerGroup().addTo(map);
  corridorLayer = L.layerGroup();
  measureLayer = L.layerGroup().addTo(map);
  radiusLayer = L.layerGroup().addTo(map);
  gpsLayer = L.layerGroup().addTo(map);

  buildCorridors();
  applyBasemap(state.basemapId, false);
  applyFilter(state.filterId, false);

  map.on("move zoom resize", () => {
    if (!state.is3D || state.cssTiltFallback) {
      const c = map.getCenter();
      renderTelemetry(c.lat, c.lng, map.getZoom());
    }
    if (state.swipeActive) updateSwipeClip();
  });

  map.on("click", handleMapClick);
  map.on("dragstart", () => {
    if (state.tourActive) stopTour(true);
  });

  const c = map.getCenter();
  renderTelemetry(c.lat, c.lng, map.getZoom());
  renderCategories();
  renderLandmarks();
  renderBasemapOptions();
  renderFilterOptions();
  renderSwipeSelect();
  fetchCaMauWeather();
}

function applyBasemap(id, notify = true) {
  const cfg = BASEMAPS.find((b) => b.id === id) || BASEMAPS[0];
  state.basemapId = cfg.id;
  localStorage.setItem(STORAGE_KEYS.basemap, cfg.id);

  if (activeTileLayer) map.removeLayer(activeTileLayer);
  activeTileLayer = L.tileLayer(cfg.url, {
    maxZoom: cfg.maxZoom,
    attribution: cfg.attribution,
    keepBuffer: 4
  }).addTo(map);

  el.swipeLeftLabel.textContent = `Trái: ${cfg.name}`;
  if (state.compareBasemapId === cfg.id) {
    const alt = BASEMAPS.find((b) => b.id !== cfg.id);
    if (alt) state.compareBasemapId = alt.id;
    renderSwipeSelect();
    if (state.swipeActive) mountCompareLayer();
  }

  renderBasemapOptions();
  if (notify) showToast(`Nguồn ảnh: ${cfg.name}`);
}

function applyFilter(id, notify = true) {
  const cfg = SPECTRUM_FILTERS.find((f) => f.id === id) || SPECTRUM_FILTERS[0];
  state.filterId = cfg.id;
  localStorage.setItem(STORAGE_KEYS.filter, cfg.id);

  SPECTRUM_FILTERS.forEach((f) => {
    if (f.className) {
      el.map.classList.remove(f.className);
      el.map3d.classList.remove(f.className);
    }
  });
  if (cfg.className) {
    el.map.classList.add(cfg.className);
    el.map3d.classList.add(cfg.className);
  }
  renderFilterOptions();
  if (notify) showToast(`Quang phổ: ${cfg.label}`);
}

function renderBasemapOptions() {
  el.basemapGrid.innerHTML = "";
  BASEMAPS.forEach((b) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `basemap-card ${b.id === state.basemapId ? "active" : ""}`;
    btn.innerHTML = `<strong>${b.name}</strong><span>${b.desc}</span>`;
    btn.addEventListener("click", () => applyBasemap(b.id));
    el.basemapGrid.appendChild(btn);
  });
}

function renderFilterOptions() {
  el.filterGrid.innerHTML = "";
  SPECTRUM_FILTERS.forEach((f) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `filter-chip ${f.id === state.filterId ? "active" : ""}`;
    btn.textContent = f.label;
    btn.addEventListener("click", () => applyFilter(f.id));
    el.filterGrid.appendChild(btn);
  });
}

function renderSwipeSelect() {
  el.swipeRightSelect.innerHTML = "";
  BASEMAPS.forEach((b) => {
    const opt = document.createElement("option");
    opt.value = b.id;
    opt.textContent = b.name;
    if (b.id === state.compareBasemapId) opt.selected = true;
    el.swipeRightSelect.appendChild(opt);
  });
}

function mountCompareLayer() {
  if (compareTileLayer) map.removeLayer(compareTileLayer);
  const cfg = BASEMAPS.find((b) => b.id === state.compareBasemapId) || BASEMAPS[2];
  compareTileLayer = L.tileLayer(cfg.url, {
    pane: "comparePane",
    maxZoom: cfg.maxZoom,
    keepBuffer: 3
  }).addTo(map);
  compareTileLayer.on("load", updateSwipeClip);
  requestAnimationFrame(updateSwipeClip);
}

function updateSwipeClip() {
  if (!state.swipeActive || !compareTileLayer) return;
  const container = compareTileLayer.getContainer();
  if (!container) return;
  const size = map.getSize();
  const splitX = Math.round(size.x * state.swipeRatio);
  const nw = map.containerPointToLayerPoint([splitX, 0]);
  const se = map.containerPointToLayerPoint([size.x, size.y]);
  container.style.clip = `rect(${nw.y}px, ${se.x}px, ${se.y}px, ${nw.x}px)`;
  el.swipeHandle.style.left = `${state.swipeRatio * 100}%`;
  el.swipeHandle.setAttribute("aria-valuenow", String(Math.round(state.swipeRatio * 100)));
}

function toggleSwipe(force) {
  const next = typeof force === "boolean" ? force : !state.swipeActive;
  if (next && state.is3D) toggle3D(false);

  state.swipeActive = next;
  el.btnSwipe.classList.toggle("active", next);
  el.swipeOverlay.classList.toggle("hidden", !next);

  if (next) {
    closePanels();
    if (state.measureActive) toggleMeasure(false);
    if (state.radarActive) toggleRadar(false);
    mountCompareLayer();
    showToast("Kéo thanh giữa để so sánh 2 nguồn ảnh");
  } else if (compareTileLayer) {
    map.removeLayer(compareTileLayer);
    compareTileLayer = null;
  }
}

function initSwipeDragging() {
  let dragging = false;
  const moveToClientX = (clientX) => {
    const rect = el.app.getBoundingClientRect();
    const ratio = (clientX - rect.left) / rect.width;
    state.swipeRatio = Math.min(0.92, Math.max(0.08, ratio));
    updateSwipeClip();
  };

  el.swipeHandle.addEventListener("pointerdown", (ev) => {
    dragging = true;
    el.swipeHandle.setPointerCapture(ev.pointerId);
    moveToClientX(ev.clientX);
  });

  el.swipeHandle.addEventListener("pointermove", (ev) => {
    if (!dragging) return;
    moveToClientX(ev.clientX);
  });

  const endDrag = () => { dragging = false; };
  el.swipeHandle.addEventListener("pointerup", endDrag);
  el.swipeHandle.addEventListener("pointercancel", endDrag);

  el.swipeHandle.addEventListener("keydown", (ev) => {
    if (ev.key === "ArrowLeft") {
      state.swipeRatio = Math.max(0.08, state.swipeRatio - 0.04);
      updateSwipeClip();
    } else if (ev.key === "ArrowRight") {
      state.swipeRatio = Math.min(0.92, state.swipeRatio + 0.04);
      updateSwipeClip();
    }
  });
}

function toggleMeasure(force) {
  const next = typeof force === "boolean" ? force : !state.measureActive;
  if (next && state.is3D) toggle3D(false);

  state.measureActive = next;
  el.btnMeasure.classList.toggle("active", next);
  el.measureBar.classList.toggle("hidden", !next);

  if (next) {
    closePanels();
    if (state.swipeActive) toggleSwipe(false);
    if (state.radarActive) toggleRadar(false);
    if (state.tourActive) stopTour(false);
    el.detailCard.classList.add("hidden");
    setMeasureMode(state.measureMode);
  } else {
    clearMeasurePoints();
    clearRadiusRings();
  }
}

function setMeasureMode(mode) {
  state.measureMode = mode;
  document.querySelectorAll("#measureBar .seg-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.mode === mode);
  });

  const isRadius = mode === "radius";
  el.measureLinearPane.classList.toggle("hidden", isRadius);
  el.measureRadiusPane.classList.toggle("hidden", !isRadius);

  if (isRadius) {
    clearMeasurePoints();
    drawRadiusAt(state.radiusCenter || map.getCenter());
  } else {
    clearRadiusRings();
    redrawMeasure();
  }
}

function handleMapClick(ev) {
  if (!state.measureActive) return;
  if (state.measureMode === "radius") {
    drawRadiusAt(ev.latlng);
  } else {
    state.measurePoints.push(ev.latlng);
    redrawMeasure();
  }
}

function computeGeodesicArea(pts) {
  if (pts.length < 3) return 0;
  const R = 6378137;
  const rad = Math.PI / 180;
  let total = 0;
  for (let i = 0; i < pts.length; i++) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % pts.length];
    total += (p2.lng - p1.lng) * rad * (2 + Math.sin(p1.lat * rad) + Math.sin(p2.lat * rad));
  }
  return Math.abs((total * R * R) / 2);
}

function formatDistance(m) {
  return m >= 1000 ? `${(m / 1000).toFixed(2)} km` : `${Math.round(m)} m`;
}

function formatArea(sqM) {
  if (sqM >= 1_000_000) return `${(sqM / 1_000_000).toFixed(2)} km² (${(sqM / 10000).toFixed(1)} ha)`;
  if (sqM >= 10_000) return `${(sqM / 10000).toFixed(2)} ha (${Math.round(sqM).toLocaleString("vi-VN")} m²)`;
  return `${Math.round(sqM).toLocaleString("vi-VN")} m²`;
}

function redrawMeasure() {
  measureLayer.clearLayers();
  const pts = state.measurePoints;

  pts.forEach((pt) => {
    L.marker(pt, {
      interactive: false,
      icon: L.divIcon({
        className: "",
        html: '<div class="measure-dot"></div>',
        iconSize: [12, 12],
        iconAnchor: [6, 6]
      })
    }).addTo(measureLayer);
  });

  if (state.measureMode === "distance") {
    if (pts.length >= 2) {
      L.polyline(pts, { color: "#facc15", weight: 3, dashArray: "7 6" }).addTo(measureLayer);
    }
    if (pts.length === 0) {
      el.measureValue.textContent = "Chạm bản đồ thả điểm đo chiều dài";
    } else if (pts.length === 1) {
      el.measureValue.textContent = "Đã đặt 1 điểm · Chạm điểm tiếp theo";
    } else {
      let dist = 0;
      for (let i = 1; i < pts.length; i++) dist += map.distance(pts[i - 1], pts[i]);
      el.measureValue.textContent = `Chiều dài: ${formatDistance(dist)} (${pts.length} điểm)`;
    }
  } else if (state.measureMode === "area") {
    if (pts.length === 2) {
      L.polyline(pts, { color: "#38bdf8", weight: 2.5, dashArray: "5 5" }).addTo(measureLayer);
    } else if (pts.length >= 3) {
      L.polygon(pts, {
        color: "#38bdf8",
        weight: 2.5,
        fillColor: "#38bdf8",
        fillOpacity: 0.24
      }).addTo(measureLayer);
    }

    if (pts.length < 3) {
      el.measureValue.textContent = `Đã chấm ${pts.length}/3 điểm để tạo vùng đo diện tích`;
    } else {
      const area = computeGeodesicArea(pts);
      let perim = 0;
      for (let i = 0; i < pts.length; i++) {
        perim += map.distance(pts[i], pts[(i + 1) % pts.length]);
      }
      el.measureValue.textContent = `Diện tích: ${formatArea(area)} · Chu vi ${formatDistance(perim)}`;
    }
  }
}

function clearMeasurePoints() {
  state.measurePoints = [];
  measureLayer.clearLayers();
  if (state.measureActive && state.measureMode !== "radius") redrawMeasure();
}

function drawRadiusAt(latlng) {
  state.radiusCenter = latlng;
  radiusLayer.clearLayers();
  const radiusM = state.radiusKm * 1000;

  L.circle(latlng, {
    radius: radiusM,
    color: "#38bdf8",
    weight: 2,
    fillColor: "#38bdf8",
    fillOpacity: 0.14
  }).addTo(radiusLayer);

  if (state.radiusKm >= 3) {
    L.circle(latlng, {
      radius: radiusM / 2,
      color: "#7dd3fc",
      weight: 1.2,
      dashArray: "5 6",
      fillOpacity: 0
    }).addTo(radiusLayer);
  }

  L.marker(latlng, {
    interactive: false,
    icon: L.divIcon({
      className: "",
      html: '<div class="measure-dot"></div>',
      iconSize: [12, 12],
      iconAnchor: [6, 6]
    })
  }).addTo(radiusLayer);

  const areaKm2 = (Math.PI * state.radiusKm * state.radiusKm).toFixed(1);
  el.radiusValue.textContent = `Bán kính ${state.radiusKm} km · Diện tích vùng ${areaKm2} km²`;
}

function clearRadiusRings() {
  radiusLayer.clearLayers();
  state.radiusCenter = null;
  el.radiusValue.textContent = "Chọn bán kính hoặc chạm bản đồ để đặt tâm";
}

async function toggleRadar(force) {
  const next = typeof force === "boolean" ? force : !state.radarActive;
  if (next && state.is3D) toggle3D(false);

  state.radarActive = next;
  el.btnRadar.classList.toggle("active", next);
  el.radarBar.classList.toggle("hidden", !next);

  if (next) {
    closePanels();
    if (state.swipeActive) toggleSwipe(false);
    if (state.measureActive) toggleMeasure(false);
    if (map.getZoom() > 13) {
      map.flyTo(map.getCenter(), 11, { duration: 0.8 });
    }
    await loadRainViewer();
  } else {
    stopRadarPlayback();
    if (radarTileLayer) {
      map.removeLayer(radarTileLayer);
      radarTileLayer = null;
    }
  }
}

async function loadRainViewer() {
  el.radarTimeLabel.textContent = "Đang đồng bộ radar mưa…";
  try {
    const res = await fetch("https://api.rainviewer.com/public/weather-maps.json");
    if (!res.ok) throw new Error("radar fetch fail");
    const data = await res.json();
    const past = (data.radar && data.radar.past) || [];
    const nowcast = (data.radar && data.radar.nowcast) || [];
    const frames = [...past, ...nowcast];
    if (!frames.length) throw new Error("no frames");

    state.radarHost = data.host || "https://tilecache.rainviewer.com";
    state.radarFrames = frames;
    state.radarIndex = frames.length - 1;
    el.radarSlider.max = String(frames.length - 1);
    el.radarSlider.value = String(state.radarIndex);

    showRadarFrame(state.radarIndex);
    state.radarPlaying = true;
    startRadarPlayback();
  } catch {
    el.radarTimeLabel.textContent = "Không tải được radar mưa (kiểm tra mạng)";
    showToast("Không thể kết nối máy chủ Radar mưa");
  }
}

function showRadarFrame(idx) {
  const frame = state.radarFrames[idx];
  if (!frame || !state.radarActive) return;
  state.radarIndex = idx;
  el.radarSlider.value = String(idx);

  const d = new Date(frame.time * 1000);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const isForecast = frame.time * 1000 > Date.now() + 60000;
  el.radarTimeLabel.textContent = `${hh}:${mm} ${isForecast ? "(Dự báo)" : "(Thực tế)"}`;

  if (radarTileLayer) map.removeLayer(radarTileLayer);
  radarTileLayer = L.tileLayer(`${state.radarHost}${frame.path}/256/{z}/{x}/{y}/2/1_1.png`, {
    pane: "radarPane",
    opacity: 0.65,
    maxNativeZoom: 7,
    maxZoom: 20
  }).addTo(map);
}

function startRadarPlayback() {
  clearInterval(state.radarTimer);
  el.btnRadarPlay.textContent = "Tạm dừng";
  state.radarTimer = setInterval(() => {
    if (!state.radarActive || !state.radarFrames.length) return;
    const next = (state.radarIndex + 1) % state.radarFrames.length;
    showRadarFrame(next);
  }, 850);
}

function stopRadarPlayback() {
  clearInterval(state.radarTimer);
  el.btnRadarPlay.textContent = "Phát lại";
}

function toggle3D(force) {
  const next = typeof force === "boolean" ? force : !state.is3D;
  if (next === state.is3D) return;

  if (next) {
    closePanels();
    if (state.swipeActive) toggleSwipe(false);
    if (state.measureActive) toggleMeasure(false);
    if (state.radarActive) toggleRadar(false);

    const c = map.getCenter();
    const ok = globe3D.enter(c, map.getZoom());
    state.is3D = true;
    el.btn3D.classList.add("active");

    if (ok) {
      state.cssTiltFallback = false;
      el.controls3D.classList.remove("hidden");
      showToast("Chế độ 3D WebGL · Kéo 2 ngón xoay hoặc bật Orbit 360°");
    } else {
      state.cssTiltFallback = true;
      el.map.classList.add("css-tilt-3d");
      showToast("Chế độ 3D Nghiêng (tương thích thiết bị)");
    }
  } else {
    state.is3D = false;
    el.btn3D.classList.remove("active");
    el.controls3D.classList.add("hidden");

    if (state.cssTiltFallback) {
      el.map.classList.remove("css-tilt-3d");
      state.cssTiltFallback = false;
    } else {
      const cam = globe3D.exit();
      if (cam) {
        map.setView([cam.lat, cam.lng], cam.zoom, { animate: false });
        renderTelemetry(cam.lat, cam.lng, cam.zoom);
      }
    }
    showToast("Đã trở về Vệ tinh 2D HD");
  }
}

function buildCorridors() {
  L.polygon(CAMAU_URBAN_RING, {
    color: "#38bdf8",
    weight: 1.8,
    dashArray: "6 6",
    fillColor: "#38bdf8",
    fillOpacity: 0.06,
    interactive: false
  })
    .bindTooltip("Vùng lõi nội ô TP. Cà Mau", { sticky: true, className: "corridor-label" })
    .addTo(corridorLayer);

  CAMAU_CORRIDORS.forEach((route) => {
    const line = L.polyline(route.coords, {
      color: route.color,
      weight: route.weight,
      opacity: 0.88,
      dashArray: route.dashArray || undefined
    }).addTo(corridorLayer);

    const mid = route.coords[Math.floor(route.coords.length / 2)];
    line.bindTooltip(route.name, {
      permanent: false,
      sticky: true,
      className: "corridor-label"
    });
    L.circleMarker(mid, {
      radius: 4,
      color: "#fff",
      weight: 1.5,
      fillColor: route.color,
      fillOpacity: 1
    })
      .bindTooltip(route.name, { permanent: true, direction: "top", offset: [0, -5], className: "corridor-label" })
      .addTo(corridorLayer);
  });
}

function toggleCorridors(force) {
  const next = typeof force === "boolean" ? force : !state.showCorridors;
  state.showCorridors = next;
  el.btnCorridors.classList.toggle("active", next);
  el.chkCorridors.checked = next;

  if (next) {
    corridorLayer.addTo(map);
    if (state.is3D) toggle3D(false);
    showToast("Đã bật lớp sông & tuyến huyết mạch TP. Cà Mau");
  } else {
    map.removeLayer(corridorLayer);
  }
}

function renderCategories() {
  el.categoryStrip.innerHTML = "";
  CATEGORIES.forEach((cat) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `cat-pill ${cat.id === state.categoryId ? "active" : ""}`;
    btn.textContent = cat.id === "pins" ? `${cat.label} (${state.userPins.length})` : cat.label;
    btn.addEventListener("click", () => {
      state.categoryId = cat.id;
      renderCategories();
      renderLandmarks();
    });
    el.categoryStrip.appendChild(btn);
  });
}

function getAllPlaces() {
  return [...LANDMARKS, ...state.userPins];
}

function getFilteredPlaces() {
  if (state.categoryId === "all") return getAllPlaces();
  if (state.categoryId === "pins") return state.userPins;
  return LANDMARKS.filter((l) => l.category === state.categoryId);
}

function renderLandmarks() {
  markerLayer.clearLayers();
  markerMap.clear();
  el.landmarkStrip.innerHTML = "";

  const list = getFilteredPlaces();

  if (list.length === 0) {
    const empty = document.createElement("button");
    empty.type = "button";
    empty.className = "landmark-pill";
    empty.textContent = "Chưa có điểm ghim · Chạm 📌 để lưu tọa độ";
    empty.addEventListener("click", openPinModal);
    el.landmarkStrip.appendChild(empty);
  } else {
    list.forEach((place) => {
      const pill = document.createElement("button");
      pill.type = "button";
      pill.className = `landmark-pill ${place.id === state.activeLandmarkId ? "active" : ""} ${place.isUser ? "user-pin" : ""}`;
      pill.dataset.id = place.id;
      pill.innerHTML = `<span>${place.icon || "📍"}</span><span>${place.shortName || place.name}</span>`;

      if (place.isUser) {
        const del = document.createElement("span");
        del.className = "pin-del";
        del.textContent = "✕";
        del.title = "Xóa ghim";
        del.addEventListener("click", (ev) => {
          ev.stopPropagation();
          deleteUserPin(place.id);
        });
        pill.appendChild(del);
      }

      pill.addEventListener("click", () => {
        if (state.tourActive) stopTour(false);
        focusPlace(place, true);
      });
      el.landmarkStrip.appendChild(pill);
    });
  }

  const markerTargets = state.categoryId === "all" ? getAllPlaces() : list;
  markerTargets.forEach((place) => {
    if (place.id === "overview") return;
    const icon = L.divIcon({
      className: "",
      html: `<div class="sat-marker ${place.id === state.activeLandmarkId ? "is-active" : ""} ${place.isUser ? "is-user" : ""}">${place.icon || "📍"}</div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14]
    });
    const marker = L.marker([place.lat, place.lng], { icon });
    marker.on("click", () => {
      if (state.measureActive) {
        if (state.measureMode === "radius") drawRadiusAt(L.latLng(place.lat, place.lng));
        else {
          state.measurePoints.push(L.latLng(place.lat, place.lng));
          redrawMeasure();
        }
        return;
      }
      if (state.tourActive) stopTour(false);
      focusPlace(place, true);
    });
    if (state.showMarkers) marker.addTo(markerLayer);
    markerMap.set(place.id, marker);
  });
}

function focusPlace(place, openCard = true) {
  state.activeLandmarkId = place.id;
  currentDetailPlace = place;

  if (state.is3D && !state.cssTiltFallback) {
    globe3D.flyTo(place.lat, place.lng, place.zoom || 16);
  } else {
    map.flyTo([place.lat, place.lng], place.zoom || 16, {
      duration: 1.2,
      easeLinearity: 0.25
    });
  }

  document.querySelectorAll(".landmark-pill").forEach((p) => {
    const active = p.dataset.id === place.id;
    p.classList.toggle("active", active);
    if (active) p.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  });

  markerMap.forEach((marker, id) => {
    const node = marker.getElement()?.querySelector(".sat-marker");
    if (node) node.classList.toggle("is-active", id === place.id);
  });

  if (openCard) {
    el.detailTag.textContent = place.tag || "GHIM CÁ NHÂN";
    el.detailTitle.textContent = place.name;
    el.detailDesc.textContent = place.desc || "Tọa độ bạn đã lưu trên bản đồ vệ tinh TP. Cà Mau.";
    el.detailCoords.textContent = `${place.lat.toFixed(4)}° N, ${place.lng.toFixed(4)}° E`;
    el.detailCard.classList.remove("hidden");
  }
}

function locateUserGPS() {
  if (!navigator.geolocation) {
    showToast("Trình duyệt không hỗ trợ định vị GPS");
    return;
  }
  el.btnGPS.classList.add("active");
  showToast("Đang dò tín hiệu GPS…");

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      el.btnGPS.classList.remove("active");
      const { latitude: lat, longitude: lng, accuracy } = pos.coords;
      gpsLayer.clearLayers();
      L.circle([lat, lng], {
        radius: Math.min(accuracy || 50, 500),
        color: "#38bdf8",
        weight: 1.5,
        fillColor: "#38bdf8",
        fillOpacity: 0.16
      }).addTo(gpsLayer);
      L.marker([lat, lng], {
        icon: L.divIcon({
          className: "",
          html: '<div class="gps-dot"></div>',
          iconSize: [14, 14],
          iconAnchor: [7, 7]
        })
      }).addTo(gpsLayer);

      if (state.is3D && !state.cssTiltFallback) {
        globe3D.flyTo(lat, lng, 17);
      } else {
        map.flyTo([lat, lng], 17, { duration: 1.2 });
      }
      const distToCenter = map.distance([lat, lng], CAMAU_OVERVIEW.center);
      showToast(`Vị trí của bạn · Cách trung tâm Cà Mau ${formatDistance(distToCenter)}`, 3200);
    },
    () => {
      el.btnGPS.classList.remove("active");
      showToast("Không lấy được GPS (hãy cấp quyền vị trí)");
    },
    { enableHighAccuracy: true, timeout: 8000 }
  );
}

function renderTelemetry(lat, lng, zoom) {
  el.coordReadout.textContent = `${lat.toFixed(4)}°N · ${lng.toFixed(4)}°E`;
  const metersPerPixel = (156543.03392 * Math.cos((lat * Math.PI) / 180)) / Math.pow(2, zoom);
  const altMeters = metersPerPixel * 240;
  const altText =
    altMeters >= 1000
      ? `Cao độ ~${(altMeters / 1000).toFixed(altMeters >= 10000 ? 0 : 1)} km`
      : `Cao độ ~${Math.round(altMeters)} m`;
  el.altReadout.textContent = `${altText} · Z${zoom}`;
}

async function fetchCaMauWeather() {
  try {
    const url =
      "https://api.open-meteo.com/v1/forecast?latitude=9.1768&longitude=105.1524&current=temperature_2m,wind_speed_10m,weather_code&timezone=Asia%2FBangkok";
    const res = await fetch(url);
    if (!res.ok) throw new Error();
    const data = await res.json();
    const cur = data.current;
    if (cur && typeof cur.temperature_2m === "number") {
      el.weatherLine.textContent = `${Math.round(cur.temperature_2m)}°C · ${describeWeatherCode(cur.weather_code)} · Gió ${Math.round(cur.wind_speed_10m)} km/h`;
      return;
    }
  } catch {
    // fallback
  }
  el.weatherLine.textContent = "Vệ tinh HD · 9.18°N 105.15°E";
}

function openPinModal(tab = "add") {
  pendingPinCoords = getCurrentCenter();
  el.pinModalCoords.textContent = `${pendingPinCoords.lat.toFixed(5)}, ${pendingPinCoords.lng.toFixed(5)} · ${formatDMS(pendingPinCoords.lat, pendingPinCoords.lng)}`;
  el.pinNameInput.value = "";
  el.pinCountLabel.textContent = String(state.userPins.length);
  el.pinJsonArea.value = JSON.stringify(state.userPins, null, 2);
  switchPinTab(tab);
  el.pinModal.classList.remove("hidden");
  if (tab === "add") setTimeout(() => el.pinNameInput.focus(), 50);
}

function switchPinTab(tab) {
  document.querySelectorAll("[data-pin-tab]").forEach((b) => {
    b.classList.toggle("active", b.dataset.pinTab === tab);
  });
  el.pinAddPane.classList.toggle("hidden", tab !== "add");
  el.pinBackupPane.classList.toggle("hidden", tab !== "backup");
}

function closePinModal() {
  el.pinModal.classList.add("hidden");
  pendingPinCoords = null;
}

function saveCurrentPin() {
  if (!pendingPinCoords) return;
  const rawName = el.pinNameInput.value.trim();
  const name = rawName || `Điểm ghim #${state.userPins.length + 1}`;
  const pin = {
    id: `pin_${Date.now()}`,
    category: "pins",
    icon: "📌",
    shortName: name.length > 16 ? `${name.slice(0, 15)}…` : name,
    name,
    tag: "GHIM VỆ TINH ĐÃ LƯU",
    lat: pendingPinCoords.lat,
    lng: pendingPinCoords.lng,
    zoom: 17,
    closeZoom: 19,
    desc: `Tọa độ DMS: ${formatDMS(pendingPinCoords.lat, pendingPinCoords.lng)}. Chạm ✕ trên thanh đáy nếu muốn xóa.`,
    isUser: true
  };
  state.userPins.unshift(pin);
  saveUserPins();
  closePinModal();
  renderCategories();
  renderLandmarks();
  focusPlace(pin, true);
  showToast(`Đã lưu ghim: ${name}`);
}

function importPinsFromJson() {
  try {
    const parsed = JSON.parse(el.pinJsonArea.value.trim());
    if (!Array.isArray(parsed)) throw new Error("not array");
    const valid = parsed
      .filter((p) => p && typeof p.lat === "number" && typeof p.lng === "number" && p.name)
      .map((p, idx) => ({
        id: p.id || `pin_imp_${Date.now()}_${idx}`,
        category: "pins",
        icon: p.icon || "📌",
        shortName: p.shortName || String(p.name).slice(0, 16),
        name: String(p.name).slice(0, 48),
        tag: "GHIM ĐÃ KHÔI PHỤC",
        lat: p.lat,
        lng: p.lng,
        zoom: p.zoom || 17,
        closeZoom: 19,
        desc: p.desc || `Tọa độ DMS: ${formatDMS(p.lat, p.lng)}`,
        isUser: true
      }));
    state.userPins = valid;
    saveUserPins();
    renderCategories();
    renderLandmarks();
    closePinModal();
    showToast(`Đã khôi phục ${valid.length} điểm ghim!`);
  } catch {
    showToast("JSON không hợp lệ — kiểm tra lại định dạng");
  }
}

function deleteUserPin(id) {
  state.userPins = state.userPins.filter((p) => p.id !== id);
  saveUserPins();
  if (state.activeLandmarkId === id) el.detailCard.classList.add("hidden");
  renderCategories();
  renderLandmarks();
  showToast("Đã xóa điểm ghim");
}

function startTour() {
  if (state.measureActive) toggleMeasure(false);
  closePanels();
  state.tourActive = true;
  el.btnTour.classList.add("active");
  el.tourIconPlay.classList.add("hidden");
  el.tourIconPause.classList.remove("hidden");

  const idx = LANDMARKS.findIndex((l) => l.id === state.activeLandmarkId);
  state.tourIndex = idx >= 0 ? (idx + 1) % LANDMARKS.length : 1;
  showToast("Bắt đầu bay tham quan TP. Cà Mau");
  runTourStep();
}

function runTourStep() {
  if (!state.tourActive) return;
  const target = LANDMARKS[state.tourIndex];
  focusPlace(target, true);
  state.tourIndex = (state.tourIndex + 1) % LANDMARKS.length;
  state.tourTimer = setTimeout(runTourStep, 5200);
}

function stopTour(notify = true) {
  state.tourActive = false;
  clearTimeout(state.tourTimer);
  el.btnTour.classList.remove("active");
  el.tourIconPlay.classList.remove("hidden");
  el.tourIconPause.classList.add("hidden");
  if (notify) showToast("Đã dừng bay tự động");
}

async function handleSearch(ev) {
  ev.preventDefault();
  const q = el.searchInput.value.trim();
  if (!q) {
    renderSearchSuggestions("");
    return;
  }
  const normalized = q.toLowerCase();
  const localHits = getAllPlaces().filter(
    (p) =>
      p.name.toLowerCase().includes(normalized) ||
      (p.shortName && p.shortName.toLowerCase().includes(normalized)) ||
      (p.desc && p.desc.toLowerCase().includes(normalized))
  );

  el.searchResults.innerHTML = '<div class="search-item"><span>Đang tìm tại Cà Mau…</span></div>';

  let remoteHits = [];
  try {
    const queryUrl = `https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=vn&viewbox=104.65,9.45,105.45,8.55&q=${encodeURIComponent(q + " Cà Mau")}`;
    const res = await fetch(queryUrl, { headers: { "Accept-Language": "vi" } });
    if (res.ok) {
      const data = await res.json();
      remoteHits = data.map((item, idx) => ({
        id: `osm_${idx}_${item.place_id}`,
        icon: "🔎",
        name: item.display_name.split(",")[0],
        tag: "KẾT QUẢ TÌM KIẾM",
        lat: parseFloat(item.lat),
        lng: parseFloat(item.lon),
        zoom: 17,
        closeZoom: 19,
        desc: item.display_name
      }));
    }
  } catch {
    // Dùng kết quả cục bộ
  }

  const combined = [...localHits, ...remoteHits];
  el.searchResults.innerHTML = "";
  if (!combined.length) {
    el.searchResults.innerHTML = '<div class="search-item"><span>Không tìm thấy địa điểm phù hợp ở Cà Mau.</span></div>';
    return;
  }

  combined.slice(0, 7).forEach((place) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "search-item";
    item.innerHTML = `<strong>${place.icon || "📍"} ${place.name}</strong><span>${place.desc}</span>`;
    item.addEventListener("click", () => {
      closePanels();
      focusPlace(place, true);
    });
    el.searchResults.appendChild(item);
  });
}

function renderSearchSuggestions(filterText) {
  const q = filterText.trim().toLowerCase();
  const list = getAllPlaces().filter(
    (p) => !q || p.name.toLowerCase().includes(q) || (p.shortName || "").toLowerCase().includes(q)
  );
  el.searchResults.innerHTML = "";
  list.slice(0, 5).forEach((place) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "search-item";
    item.innerHTML = `<strong>${place.icon || "📍"} ${place.name}</strong><span>${place.tag || "Địa danh"}</span>`;
    item.addEventListener("click", () => {
      closePanels();
      focusPlace(place, true);
    });
    el.searchResults.appendChild(item);
  });
}

function closePanels() {
  el.searchPanel.classList.add("hidden");
  el.layersPanel.classList.add("hidden");
  el.btnSearch.classList.remove("active");
  el.btnLayers.classList.remove("active");
}

function toggleCleanView(next) {
  state.cleanView = typeof next === "boolean" ? next : !state.cleanView;
  el.app.classList.toggle("clean-view", state.cleanView);
  el.btnRestoreHud.classList.toggle("hidden", !state.cleanView);
}

function bindEvents() {
  el.btn3D.addEventListener("click", () => toggle3D());
  el.btnCompass.addEventListener("click", () => globe3D.resetNorth());
  el.pitchSlider.addEventListener("input", () => {
    const val = Number(el.pitchSlider.value);
    el.pitchReadout.textContent = `${val}°`;
    globe3D.setPitch(val);
  });
  el.btnOrbit.addEventListener("click", () => globe3D.toggleOrbit());

  el.btnRadar.addEventListener("click", () => toggleRadar());
  el.btnCloseRadar.addEventListener("click", () => toggleRadar(false));
  el.btnRadarPlay.addEventListener("click", () => {
    state.radarPlaying = !state.radarPlaying;
    if (state.radarPlaying) startRadarPlayback();
    else stopRadarPlayback();
  });
  el.radarSlider.addEventListener("input", () => {
    state.radarPlaying = false;
    stopRadarPlayback();
    showRadarFrame(Number(el.radarSlider.value));
  });

  el.btnSwipe.addEventListener("click", () => toggleSwipe());
  el.swipeRightSelect.addEventListener("change", () => {
    state.compareBasemapId = el.swipeRightSelect.value;
    if (state.swipeActive) mountCompareLayer();
  });
  initSwipeDragging();

  el.btnCorridors.addEventListener("click", () => toggleCorridors());
  el.chkCorridors.addEventListener("change", () => toggleCorridors(el.chkCorridors.checked));

  el.btnSearch.addEventListener("click", () => {
    const opening = el.searchPanel.classList.contains("hidden");
    closePanels();
    if (opening) {
      el.searchPanel.classList.remove("hidden");
      el.btnSearch.classList.add("active");
      renderSearchSuggestions(el.searchInput.value);
      setTimeout(() => el.searchInput.focus(), 50);
    }
  });

  el.btnLayers.addEventListener("click", () => {
    const opening = el.layersPanel.classList.contains("hidden");
    closePanels();
    if (opening) {
      el.layersPanel.classList.remove("hidden");
      el.btnLayers.classList.add("active");
    }
  });

  el.btnCloseSearch.addEventListener("click", closePanels);
  el.btnCloseLayers.addEventListener("click", closePanels);
  el.searchForm.addEventListener("submit", handleSearch);
  el.searchInput.addEventListener("input", () => renderSearchSuggestions(el.searchInput.value));

  el.chkMarkers.addEventListener("change", () => {
    state.showMarkers = el.chkMarkers.checked;
    renderLandmarks();
  });
  el.chkCrosshair.addEventListener("change", () => {
    state.showCrosshair = el.chkCrosshair.checked;
    el.crosshair.classList.toggle("hidden", !state.showCrosshair);
  });

  el.btnZoomIn.addEventListener("click", () => (state.is3D && !state.cssTiltFallback ? globe3D.zoomIn() : map.zoomIn()));
  el.btnZoomOut.addEventListener("click", () => (state.is3D && !state.cssTiltFallback ? globe3D.zoomOut() : map.zoomOut()));
  el.btnGPS.addEventListener("click", locateUserGPS);

  el.btnOverview.addEventListener("click", () => {
    if (state.tourActive) stopTour(false);
    focusPlace(LANDMARKS[0], false);
    el.detailCard.classList.add("hidden");
    showToast("Toàn cảnh TP. Cà Mau");
  });

  el.btnTour.addEventListener("click", () => (state.tourActive ? stopTour(true) : startTour()));

  el.btnMeasure.addEventListener("click", () => toggleMeasure());
  el.btnExitMeasure.addEventListener("click", () => toggleMeasure(false));
  document.querySelectorAll("#measureBar .seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => setMeasureMode(btn.dataset.mode));
  });
  el.btnUndoMeasure.addEventListener("click", () => {
    state.measurePoints.pop();
    redrawMeasure();
  });
  el.btnClearMeasure.addEventListener("click", clearMeasurePoints);
  document.querySelectorAll(".radius-opt").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".radius-opt").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.radiusKm = Number(btn.dataset.km);
      drawRadiusAt(state.radiusCenter || map.getCenter());
    });
  });
  el.btnClearRadius.addEventListener("click", clearRadiusRings);

  el.btnPinCenter.addEventListener("click", () => openPinModal("add"));
  el.btnCancelPin.addEventListener("click", closePinModal);
  document.querySelectorAll("[data-pin-tab]").forEach((btn) => {
    btn.addEventListener("click", () => switchPinTab(btn.dataset.pinTab));
  });
  el.btnSavePin.addEventListener("click", saveCurrentPin);
  el.pinNameInput.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") saveCurrentPin();
  });
  el.btnCopyModalDMS.addEventListener("click", () => {
    if (!pendingPinCoords) return;
    const txt = `${pendingPinCoords.lat.toFixed(5)}, ${pendingPinCoords.lng.toFixed(5)} (${formatDMS(pendingPinCoords.lat, pendingPinCoords.lng)})`;
    copyText(txt, "Đã sao chép tọa độ & DMS");
  });
  el.btnCopyJson.addEventListener("click", () => copyText(el.pinJsonArea.value, "Đã sao chép JSON sao lưu"));
  el.btnImportJson.addEventListener("click", importPinsFromJson);

  el.btnCopyCenterCoord.addEventListener("click", () => {
    const c = getCurrentCenter();
    const txt = `${c.lat.toFixed(5)}, ${c.lng.toFixed(5)} (${formatDMS(c.lat, c.lng)})`;
    copyText(txt, `Đã chép tọa độ: ${c.lat.toFixed(4)}, ${c.lng.toFixed(4)}`);
  });

  el.btnCopyDetailCoord.addEventListener("click", () => {
    if (!currentDetailPlace) return;
    const { lat, lng } = currentDetailPlace;
    copyText(`${lat.toFixed(5)}, ${lng.toFixed(5)} (${formatDMS(lat, lng)})`, "Đã sao chép tọa độ địa điểm");
  });

  el.btnCleanView.addEventListener("click", () => toggleCleanView(true));
  el.btnRestoreHud.addEventListener("click", () => toggleCleanView(false));
  el.btnCloseDetail.addEventListener("click", () => el.detailCard.classList.add("hidden"));

  el.btnDetailZoom.addEventListener("click", () => {
    if (!currentDetailPlace) return;
    const z = currentDetailPlace.closeZoom || 18;
    if (state.is3D && !state.cssTiltFallback) globe3D.flyTo(currentDetailPlace.lat, currentDetailPlace.lng, z);
    else map.flyTo([currentDetailPlace.lat, currentDetailPlace.lng], z, { duration: 1 });
  });

  el.btnDetailNext.addEventListener("click", () => {
    const idx = LANDMARKS.findIndex((l) => l.id === state.activeLandmarkId);
    const next = LANDMARKS[(idx + 1 + LANDMARKS.length) % LANDMARKS.length];
    focusPlace(next, true);
  });

  window.addEventListener("keydown", (ev) => {
    if (ev.target.tagName === "INPUT" || ev.target.tagName === "TEXTAREA") return;
    if (ev.key === "Escape") {
      closePanels();
      closePinModal();
      if (state.cleanView) toggleCleanView(false);
    } else if (ev.key === " ") {
      ev.preventDefault();
      if (state.tourActive) stopTour(true);
      else startTour();
    }
  });
}

initMap();
bindEvents();
