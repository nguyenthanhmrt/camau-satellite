import {
  BASEMAPS,
  CAMAU_CORRIDORS,
  CAMAU_OVERVIEW,
  CAMAU_URBAN_RING,
  CATEGORIES,
  LANDMARKS,
  POI_CATEGORIES,
  SPECTRUM_FILTERS,
  describeWeatherCode,
  formatDMS,
  uvLevelText,
  weatherEmoji,
  windDirectionText
} from "./data.js";
import { Satellite3DController } from "./globe3d.js";

const STORAGE_KEYS = {
  basemap: "camau_sat_basemap_v3",
  filter: "camau_sat_filter_v3",
  pins: "camau_sat_pins_v1",
  shapes: "camau_sat_shapes_v3"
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
  style3D: "satellite",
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
  poiActive: false,
  poiCategoryId: null,
  userPins: loadJsonArray(STORAGE_KEYS.pins),
  savedShapes: loadJsonArray(STORAGE_KEYS.shapes)
};

const el = {
  app: document.getElementById("app"),
  map: document.getElementById("map"),
  map3d: document.getElementById("map3d"),
  crosshair: document.getElementById("crosshair"),
  btnWeather: document.getElementById("btnWeather"),
  weatherLine: document.getElementById("weatherLine"),
  weatherPanel: document.getElementById("weatherPanel"),
  btnCloseWeather: document.getElementById("btnCloseWeather"),
  wEmoji: document.getElementById("wEmoji"),
  wTemp: document.getElementById("wTemp"),
  wDesc: document.getElementById("wDesc"),
  wSunrise: document.getElementById("wSunrise"),
  wSunset: document.getElementById("wSunset"),
  wFeels: document.getElementById("wFeels"),
  wHumidity: document.getElementById("wHumidity"),
  wWind: document.getElementById("wWind"),
  wUv: document.getElementById("wUv"),
  hourlyStrip: document.getElementById("hourlyStrip"),
  btn3D: document.getElementById("btn3D"),
  btnSearch: document.getElementById("btnSearch"),
  btnLayers: document.getElementById("btnLayers"),
  btnRadar: document.getElementById("btnRadar"),
  btnPoi: document.getElementById("btnPoi"),
  btnSwipe: document.getElementById("btnSwipe"),
  btnCorridors: document.getElementById("btnCorridors"),
  btnShare: document.getElementById("btnShare"),
  btnPinCenter: document.getElementById("btnPinCenter"),
  btnInstallPwa: document.getElementById("btnInstallPwa"),
  controls3D: document.getElementById("controls3D"),
  btnCompass: document.getElementById("btnCompass"),
  compassArrow: document.getElementById("compassArrow"),
  bearingReadout: document.getElementById("bearingReadout"),
  pitchSlider: document.getElementById("pitchSlider"),
  pitchReadout: document.getElementById("pitchReadout"),
  btnOrbit: document.getElementById("btnOrbit"),
  poiBar: document.getElementById("poiBar"),
  poiStatus: document.getElementById("poiStatus"),
  poiCategoryRow: document.getElementById("poiCategoryRow"),
  poiResultStrip: document.getElementById("poiResultStrip"),
  btnClosePoi: document.getElementById("btnClosePoi"),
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
  btnSaveShape: document.getElementById("btnSaveShape"),
  btnExportGeoQuick: document.getElementById("btnExportGeoQuick"),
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
  btnDetailDirections: document.getElementById("btnDetailDirections"),
  btnDetailShare: document.getElementById("btnDetailShare"),
  btnDetailZoom: document.getElementById("btnDetailZoom"),
  btnDetailNext: document.getElementById("btnDetailNext"),
  btnCopyCenterCoord: document.getElementById("btnCopyCenterCoord"),
  coordReadout: document.getElementById("coordReadout"),
  altReadout: document.getElementById("altReadout"),
  categoryStrip: document.getElementById("categoryStrip"),
  landmarkStrip: document.getElementById("landmarkStrip"),
  pinModal: document.getElementById("pinModal"),
  pinAddPane: document.getElementById("pinAddPane"),
  pinShapesPane: document.getElementById("pinShapesPane"),
  pinBackupPane: document.getElementById("pinBackupPane"),
  pinModalCoords: document.getElementById("pinModalCoords"),
  pinNameInput: document.getElementById("pinNameInput"),
  btnCopyModalDMS: document.getElementById("btnCopyModalDMS"),
  btnSavePin: document.getElementById("btnSavePin"),
  btnCancelPin: document.getElementById("btnCancelPin"),
  shapeCountTab: document.getElementById("shapeCountTab"),
  savedShapesList: document.getElementById("savedShapesList"),
  pinCountLabel: document.getElementById("pinCountLabel"),
  shapeCountLabel: document.getElementById("shapeCountLabel"),
  btnDownloadGeoJson: document.getElementById("btnDownloadGeoJson"),
  pinJsonArea: document.getElementById("pinJsonArea"),
  btnCopyJson: document.getElementById("btnCopyJson"),
  btnImportJson: document.getElementById("btnImportJson"),
  shapeModal: document.getElementById("shapeModal"),
  shapeModalSummary: document.getElementById("shapeModalSummary"),
  shapeNameInput: document.getElementById("shapeNameInput"),
  btnCancelShape: document.getElementById("btnCancelShape"),
  btnConfirmSaveShape: document.getElementById("btnConfirmSaveShape"),
  toast: document.getElementById("toast")
};

let map;
let activeTileLayer = null;
let compareTileLayer = null;
let radarTileLayer = null;
let markerLayer;
let poiLayer;
let corridorLayer;
let measureLayer;
let savedShapeLayer;
let radiusLayer;
let gpsLayer;
let toastTimer = null;
let markerMap = new Map();
let pendingPinCoords = null;
let currentDetailPlace = null;
let deferredInstallPrompt = null;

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

function loadJsonArray(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Bỏ qua nếu bộ nhớ đầy
  }
}

function showToast(msg, duration = 2500) {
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

function getCurrentZoom() {
  if (state.is3D && !state.cssTiltFallback) return globe3D.getZoomAsLeaflet();
  return map.getZoom();
}

/* ---------- KHỞI TẠO BẢN ĐỒ & DEEP LINK ---------- */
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
  poiLayer = L.layerGroup().addTo(map);
  corridorLayer = L.layerGroup();
  savedShapeLayer = L.layerGroup().addTo(map);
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
  renderPoiCategories();
  renderSavedShapesOnMap();
  fetchCaMauWeather();
  applyDeepLinkFromUrl();
  registerPwa();
}

function applyDeepLinkFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const lat = parseFloat(params.get("lat"));
  const lng = parseFloat(params.get("lng"));
  const z = parseInt(params.get("z"), 10);
  const mode = params.get("mode");
  const label = params.get("label");

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

  const zoom = Number.isFinite(z) ? Math.min(20, Math.max(9, z)) : 16;
  map.setView([lat, lng], zoom, { animate: false });
  renderTelemetry(lat, lng, zoom);

  const sharedPlace = {
    id: "shared_link",
    icon: "🔗",
    name: label || "Vị trí được chia sẻ",
    tag: "LIÊN KẾT TỌA ĐỘ",
    lat,
    lng,
    zoom,
    closeZoom: 18,
    desc: `Mở trực tiếp từ link chia sẻ · Tọa độ DMS: ${formatDMS(lat, lng)}.`
  };
  openDetailCard(sharedPlace);

  if (mode === "3d") {
    setTimeout(() => toggle3D(true), 250);
  }
  showToast(`Đã mở vị trí: ${sharedPlace.name}`, 3000);
}

async function shareLocation(place = null) {
  const lat = place ? place.lat : getCurrentCenter().lat;
  const lng = place ? place.lng : getCurrentCenter().lng;
  const z = place ? (place.zoom || 17) : getCurrentZoom();
  const label = place ? place.name : "TP. Cà Mau (Vệ tinh)";

  const base = window.location.href.split("?")[0].split("#")[0];
  const url = `${base}?lat=${lat.toFixed(5)}&lng=${lng.toFixed(5)}&z=${z}&mode=${state.is3D ? "3d" : "2d"}&label=${encodeURIComponent(label)}`;
  const shareText = `${label} (${lat.toFixed(5)}, ${lng.toFixed(5)}) — Xem trên Cà Mau Satellite Pro`;

  if (navigator.share) {
    try {
      await navigator.share({ title: label, text: shareText, url });
      return;
    } catch (err) {
      if (err && err.name === "AbortError") return;
    }
  }
  await copyText(url, "Đã sao chép link chia sẻ đúng vị trí!");
}

/* ---------- PWA ĐĂNG KÝ & CÀI APP ---------- */
function registerPwa() {
  if ("serviceWorker" in navigator && window.location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
  window.addEventListener("beforeinstallprompt", (ev) => {
    ev.preventDefault();
    deferredInstallPrompt = ev;
    el.btnInstallPwa.classList.remove("hidden");
  });
  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    el.btnInstallPwa.classList.add("hidden");
    showToast("Đã cài Cà Mau Satellite lên màn hình chính!");
  });
}

/* ---------- THỜI TIẾT 24H, UV & MẶT TRỜI ---------- */
async function fetchCaMauWeather() {
  try {
    const url =
      "https://api.open-meteo.com/v1/forecast?latitude=9.1768&longitude=105.1524" +
      "&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,wind_direction_10m,weather_code,uv_index" +
      "&hourly=temperature_2m,precipitation_probability,weather_code" +
      "&daily=sunrise,sunset,uv_index_max" +
      "&forecast_days=2&timezone=Asia%2FBangkok";
    const res = await fetch(url);
    if (!res.ok) throw new Error();
    const data = await res.json();
    const cur = data.current;
    if (!cur || typeof cur.temperature_2m !== "number") throw new Error();

    const desc = describeWeatherCode(cur.weather_code);
    const emoji = weatherEmoji(cur.weather_code);
    el.weatherLine.textContent = `${emoji} ${Math.round(cur.temperature_2m)}°C · ${desc} · Gió ${Math.round(cur.wind_speed_10m)} km/h`;

    el.wEmoji.textContent = emoji;
    el.wTemp.textContent = `${Math.round(cur.temperature_2m)}°C`;
    el.wDesc.textContent = desc;
    el.wFeels.textContent = `${Math.round(cur.apparent_temperature)}°C`;
    el.wHumidity.textContent = `${Math.round(cur.relative_humidity_2m)}%`;
    el.wWind.textContent = `${Math.round(cur.wind_speed_10m)} km/h ${windDirectionText(cur.wind_direction_10m)}`;
    const uvVal = typeof cur.uv_index === "number" ? cur.uv_index : 0;
    el.wUv.textContent = `${uvVal.toFixed(1)} (${uvLevelText(uvVal)})`;

    if (data.daily && data.daily.sunrise && data.daily.sunrise[0]) {
      el.wSunrise.textContent = `🌅 ${data.daily.sunrise[0].slice(11, 16)}`;
      el.wSunset.textContent = `🌇 ${data.daily.sunset[0].slice(11, 16)}`;
    }

    if (data.hourly && Array.isArray(data.hourly.time)) {
      const nowIsoHour = cur.time.slice(0, 13);
      let startIdx = data.hourly.time.findIndex((t) => t.startsWith(nowIsoHour));
      if (startIdx < 0) startIdx = 0;

      el.hourlyStrip.innerHTML = "";
      for (let i = startIdx; i < Math.min(startIdx + 24, data.hourly.time.length); i++) {
        const hh = data.hourly.time[i].slice(11, 16);
        const hTemp = Math.round(data.hourly.temperature_2m[i]);
        const hRain = data.hourly.precipitation_probability[i] ?? 0;
        const hIcon = weatherEmoji(data.hourly.weather_code[i]);
        const card = document.createElement("div");
        card.className = "hour-card";
        card.innerHTML = `
          <span class="h-time">${i === startIdx ? "Hiện tại" : hh}</span>
          <span class="h-icon">${hIcon}</span>
          <span class="h-temp">${hTemp}°</span>
          <span class="h-rain">💧${hRain}%</span>
        `;
        el.hourlyStrip.appendChild(card);
      }
    }
    return;
  } catch {
    el.weatherLine.textContent = "Vệ tinh HD · 9.18°N 105.15°E";
  }
}

/* ---------- QUÉT TIỆN ÍCH THẬT XUNG QUANH (OVERPASS OSM) ---------- */
function renderPoiCategories() {
  el.poiCategoryRow.innerHTML = "";
  POI_CATEGORIES.forEach((cat) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `poi-cat-btn ${cat.id === state.poiCategoryId ? "active" : ""}`;
    btn.textContent = `${cat.icon} ${cat.label}`;
    btn.addEventListener("click", () => scanPoiCategory(cat));
    el.poiCategoryRow.appendChild(btn);
  });
}

function togglePoi(force) {
  const next = typeof force === "boolean" ? force : !state.poiActive;
  if (next && state.is3D) toggle3D(false);

  state.poiActive = next;
  el.btnPoi.classList.toggle("active", next);
  el.poiBar.classList.toggle("hidden", !next);

  if (next) {
    closePanels();
    if (state.swipeActive) toggleSwipe(false);
    if (state.radarActive) toggleRadar(false);
    if (state.measureActive) toggleMeasure(false);
  } else {
    poiLayer.clearLayers();
    state.poiCategoryId = null;
    el.poiResultStrip.classList.add("hidden");
    el.poiResultStrip.innerHTML = "";
    el.poiStatus.textContent = "Chọn loại tiện ích để quét quanh tâm";
    renderPoiCategories();
  }
}

async function scanPoiCategory(cat) {
  state.poiCategoryId = cat.id;
  renderPoiCategories();
  poiLayer.clearLayers();
  el.poiResultStrip.classList.add("hidden");

  const center = map.getCenter();
  const radius = map.getZoom() <= 13 ? 3500 : 1800;
  el.poiStatus.textContent = `Đang quét ${cat.label} trong bán kính ${(radius / 1000).toFixed(1)} km…`;

  const query = `[out:json][timeout:12];(node${cat.filter}(around:${radius},${center.lat},${center.lng});way${cat.filter}(around:${radius},${center.lat},${center.lng}););out center 35;`;
  const endpoints = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter"
  ];

  let elements = null;
  for (const url of endpoints) {
    try {
      const res = await fetch(url, {
        method: "POST",
        body: `data=${encodeURIComponent(query)}`,
        headers: { "Content-Type": "application/x-www-form-urlencoded" }
      });
      if (res.ok) {
        const json = await res.json();
        elements = json.elements || [];
        break;
      }
    } catch {
      // Thử endpoint tiếp theo
    }
  }

  if (!elements) {
    el.poiStatus.textContent = "Máy chủ OSM đang bận — thử lại sau vài giây";
    showToast("Không kết nối được Overpass OSM");
    return;
  }

  const items = elements
    .map((item, idx) => {
      const lat = item.lat ?? (item.center && item.center.lat);
      const lng = item.lon ?? (item.center && item.center.lon);
      if (typeof lat !== "number" || typeof lng !== "number") return null;
      const tags = item.tags || {};
      const name = tags.name || tags["name:vi"] || tags.brand || `${cat.label} #${idx + 1}`;
      const addr = [tags["addr:housenumber"], tags["addr:street"], tags["addr:suburb"]].filter(Boolean).join(" ");
      const dist = map.distance(center, [lat, lng]);
      return {
        id: `poi_${item.id}`,
        icon: cat.icon,
        name,
        tag: `${cat.label.toUpperCase()} · CÁCH ${formatDistance(dist).toUpperCase()}`,
        lat,
        lng,
        zoom: 18,
        closeZoom: 19,
        dist,
        desc: addr ? `Địa chỉ: ${addr}. Khoảng cách từ tâm hiện tại: ${formatDistance(dist)}.` : `Dữ liệu thực tế OpenStreetMap · Cách tâm màn hình ${formatDistance(dist)}.`
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.dist - b.dist)
    .slice(0, 24);

  if (!items.length) {
    el.poiStatus.textContent = `Không thấy ${cat.label} trong ${(radius / 1000).toFixed(1)} km quanh tâm`;
    return;
  }

  el.poiStatus.textContent = `Tìm thấy ${items.length} ${cat.label} gần nhất`;
  el.poiResultStrip.innerHTML = "";
  el.poiResultStrip.classList.remove("hidden");

  items.forEach((poi) => {
    const icon = L.divIcon({
      className: "",
      html: `<div class="poi-marker" style="background:${cat.color}">${cat.icon}</div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });
    const m = L.marker([poi.lat, poi.lng], { icon }).addTo(poiLayer);
    m.on("click", () => focusPlace(poi, true));

    const card = document.createElement("button");
    card.type = "button";
    card.className = "poi-card";
    card.innerHTML = `<strong>${poi.icon} ${poi.name}</strong><span>Cách ${formatDistance(poi.dist)}</span>`;
    card.addEventListener("click", () => focusPlace(poi, true));
    el.poiResultStrip.appendChild(card);
  });
}

/* ---------- NGUỒN ẢNH & QUANG PHỔ ---------- */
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

/* ---------- KÉO RÈM SO SÁNH ---------- */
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
    if (state.poiActive) togglePoi(false);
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
    if (ev.key === "ArrowLeft") { state.swipeRatio = Math.max(0.08, state.swipeRatio - 0.04); updateSwipeClip(); }
    else if (ev.key === "ArrowRight") { state.swipeRatio = Math.min(0.92, state.swipeRatio + 0.04); updateSwipeClip(); }
  });
}

/* ---------- ĐO KHOẢNG CÁCH, DIỆN TÍCH, BÁN KÍNH & LƯU VÙNG ĐO ---------- */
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
    if (state.poiActive) togglePoi(false);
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
  if (state.measureMode === "radius") drawRadiusAt(ev.latlng);
  else {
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

function getCurrentMeasureMetric() {
  const pts = state.measurePoints;
  if (state.measureMode === "distance" && pts.length >= 2) {
    let dist = 0;
    for (let i = 1; i < pts.length; i++) dist += map.distance(pts[i - 1], pts[i]);
    return { valid: true, type: "distance", label: `Chiều dài ${formatDistance(dist)}`, dist };
  }
  if (state.measureMode === "area" && pts.length >= 3) {
    const area = computeGeodesicArea(pts);
    let perim = 0;
    for (let i = 0; i < pts.length; i++) perim += map.distance(pts[i], pts[(i + 1) % pts.length]);
    return { valid: true, type: "area", label: `${formatArea(area)} · Chu vi ${formatDistance(perim)}`, area, perim };
  }
  return { valid: false };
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
    if (pts.length >= 2) L.polyline(pts, { color: "#facc15", weight: 3, dashArray: "7 6" }).addTo(measureLayer);
    if (pts.length === 0) el.measureValue.textContent = "Chạm bản đồ thả điểm đo chiều dài";
    else if (pts.length === 1) el.measureValue.textContent = "Đã đặt 1 điểm · Chạm điểm tiếp theo";
    else {
      const m = getCurrentMeasureMetric();
      el.measureValue.textContent = `${m.label} (${pts.length} điểm)`;
    }
  } else if (state.measureMode === "area") {
    if (pts.length === 2) L.polyline(pts, { color: "#38bdf8", weight: 2.5, dashArray: "5 5" }).addTo(measureLayer);
    else if (pts.length >= 3) {
      L.polygon(pts, { color: "#38bdf8", weight: 2.5, fillColor: "#38bdf8", fillOpacity: 0.24 }).addTo(measureLayer);
    }
    if (pts.length < 3) el.measureValue.textContent = `Đã chấm ${pts.length}/3 điểm để tạo vùng đo diện tích`;
    else el.measureValue.textContent = `Diện tích: ${getCurrentMeasureMetric().label}`;
  }

  const canSave = getCurrentMeasureMetric().valid;
  el.btnSaveShape.classList.toggle("hidden", !canSave);
  el.btnExportGeoQuick.classList.toggle("hidden", !canSave);
}

function clearMeasurePoints() {
  state.measurePoints = [];
  measureLayer.clearLayers();
  el.btnSaveShape.classList.add("hidden");
  el.btnExportGeoQuick.classList.add("hidden");
  if (state.measureActive && state.measureMode !== "radius") redrawMeasure();
}

function openSaveShapeModal() {
  const m = getCurrentMeasureMetric();
  if (!m.valid) return;
  el.shapeModalSummary.textContent = m.label;
  el.shapeNameInput.value = "";
  el.shapeModal.classList.remove("hidden");
  setTimeout(() => el.shapeNameInput.focus(), 50);
}

function confirmSaveShape() {
  const m = getCurrentMeasureMetric();
  if (!m.valid) return;
  const name = el.shapeNameInput.value.trim() || (m.type === "area" ? `Vùng đo #${state.savedShapes.length + 1}` : `Tuyến đo #${state.savedShapes.length + 1}`);
  const shape = {
    id: `shape_${Date.now()}`,
    name,
    type: m.type,
    summary: m.label,
    coords: state.measurePoints.map((p) => [Number(p.lat.toFixed(6)), Number(p.lng.toFixed(6))]),
    createdAt: new Date().toISOString()
  };
  state.savedShapes.unshift(shape);
  saveJson(STORAGE_KEYS.shapes, state.savedShapes);
  el.shapeModal.classList.add("hidden");
  renderSavedShapesOnMap();
  showToast(`Đã lưu: ${name}`);
}

function renderSavedShapesOnMap() {
  savedShapeLayer.clearLayers();
  state.savedShapes.forEach((sh) => {
    if (!Array.isArray(sh.coords) || sh.coords.length < 2) return;
    if (sh.type === "area" && sh.coords.length >= 3) {
      L.polygon(sh.coords, {
        color: "#34d399",
        weight: 2,
        fillColor: "#34d399",
        fillOpacity: 0.18
      })
        .bindTooltip(`${sh.name} (${sh.summary})`, { sticky: true, className: "corridor-label" })
        .addTo(savedShapeLayer);
    } else {
      L.polyline(sh.coords, { color: "#f59e0b", weight: 3 })
        .bindTooltip(`${sh.name} (${sh.summary})`, { sticky: true, className: "corridor-label" })
        .addTo(savedShapeLayer);
    }
  });
}

function buildGeoJsonCollection(includeActiveDraft = false) {
  const features = [];

  state.userPins.forEach((pin) => {
    features.push({
      type: "Feature",
      properties: { name: pin.name, category: "pin", dms: formatDMS(pin.lat, pin.lng) },
      geometry: { type: "Point", coordinates: [pin.lng, pin.lat] }
    });
  });

  const pushShapeFeature = (name, type, summary, coordsLatLng) => {
    if (type === "area" && coordsLatLng.length >= 3) {
      const ring = coordsLatLng.map(([la, ln]) => [ln, la]);
      ring.push(ring[0]);
      features.push({
        type: "Feature",
        properties: { name, kind: "area", summary },
        geometry: { type: "Polygon", coordinates: [ring] }
      });
    } else if (coordsLatLng.length >= 2) {
      features.push({
        type: "Feature",
        properties: { name, kind: "distance", summary },
        geometry: { type: "LineString", coordinates: coordsLatLng.map(([la, ln]) => [ln, la]) }
      });
    }
  };

  state.savedShapes.forEach((sh) => pushShapeFeature(sh.name, sh.type, sh.summary, sh.coords));

  if (includeActiveDraft) {
    const m = getCurrentMeasureMetric();
    if (m.valid) {
      pushShapeFeature("Đo hiện tại", m.type, m.label, state.measurePoints.map((p) => [p.lat, p.lng]));
    }
  }

  return { type: "FeatureCollection", features };
}

function downloadGeoJson(includeActiveDraft = false) {
  const fc = buildGeoJsonCollection(includeActiveDraft);
  if (!fc.features.length) {
    showToast("Chưa có điểm ghim hoặc vùng đo nào để xuất");
    return;
  }
  const blob = new Blob([JSON.stringify(fc, null, 2)], { type: "application/geo+json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `camau-satellite-${new Date().toISOString().slice(0, 10)}.geojson`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(`Đã tải file .geojson (${fc.features.length} đối tượng)`);
}

function drawRadiusAt(latlng) {
  state.radiusCenter = latlng;
  radiusLayer.clearLayers();
  const radiusM = state.radiusKm * 1000;

  L.circle(latlng, { radius: radiusM, color: "#38bdf8", weight: 2, fillColor: "#38bdf8", fillOpacity: 0.14 }).addTo(radiusLayer);
  if (state.radiusKm >= 3) {
    L.circle(latlng, { radius: radiusM / 2, color: "#7dd3fc", weight: 1.2, dashArray: "5 6", fillOpacity: 0 }).addTo(radiusLayer);
  }
  L.marker(latlng, {
    interactive: false,
    icon: L.divIcon({ className: "", html: '<div class="measure-dot"></div>', iconSize: [12, 12], iconAnchor: [6, 6] })
  }).addTo(radiusLayer);

  const areaKm2 = (Math.PI * state.radiusKm * state.radiusKm).toFixed(1);
  el.radiusValue.textContent = `Bán kính ${state.radiusKm} km · Diện tích vùng ${areaKm2} km²`;
}

function clearRadiusRings() {
  radiusLayer.clearLayers();
  state.radiusCenter = null;
  el.radiusValue.textContent = "Chọn bán kính hoặc chạm bản đồ để đặt tâm";
}

/* ---------- RADAR MƯA ---------- */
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
    if (state.poiActive) togglePoi(false);
    if (map.getZoom() > 13) map.flyTo(map.getCenter(), 11, { duration: 0.8 });
    await loadRainViewer();
  } else {
    stopRadarPlayback();
    if (radarTileLayer) { map.removeLayer(radarTileLayer); radarTileLayer = null; }
  }
}

async function loadRainViewer() {
  el.radarTimeLabel.textContent = "Đang đồng bộ radar mưa…";
  try {
    const res = await fetch("https://api.rainviewer.com/public/weather-maps.json");
    if (!res.ok) throw new Error();
    const data = await res.json();
    const frames = [...((data.radar && data.radar.past) || []), ...((data.radar && data.radar.nowcast) || [])];
    if (!frames.length) throw new Error();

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
    showRadarFrame((state.radarIndex + 1) % state.radarFrames.length);
  }, 850);
}

function stopRadarPlayback() {
  clearInterval(state.radarTimer);
  el.btnRadarPlay.textContent = "Phát lại";
}

/* ---------- CHẾ ĐỘ 3D (VỆ TINH 3D / KHỐI NHÀ 3D + MARKERS 3D) ---------- */
function toggle3D(force) {
  const next = typeof force === "boolean" ? force : !state.is3D;
  if (next === state.is3D) return;

  if (next) {
    closePanels();
    if (state.swipeActive) toggleSwipe(false);
    if (state.measureActive) toggleMeasure(false);
    if (state.radarActive) toggleRadar(false);
    if (state.poiActive) togglePoi(false);

    const c = map.getCenter();
    const ok = globe3D.enter(c, map.getZoom(), getAllPlaces(), state.activeLandmarkId, (place) => {
      if (state.tourActive) stopTour(false);
      focusPlace(place, true);
    });
    state.is3D = true;
    el.btn3D.classList.add("active");

    if (ok) {
      state.cssTiltFallback = false;
      globe3D.setMarkersVisible(state.showMarkers);
      el.controls3D.classList.remove("hidden");
      showToast("Chế độ 3D · Đổi Vệ tinh 3D / Khối nhà 3D hoặc bật Orbit 360°");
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

/* ---------- TUYẾN HUYẾT MẠCH & ĐỊA DANH ---------- */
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
    line.bindTooltip(route.name, { permanent: false, sticky: true, className: "corridor-label" });
    L.circleMarker(mid, { radius: 4, color: "#fff", weight: 1.5, fillColor: route.color, fillOpacity: 1 })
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
    empty.addEventListener("click", () => openPinModal("add"));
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
        else { state.measurePoints.push(L.latLng(place.lat, place.lng)); redrawMeasure(); }
        return;
      }
      if (state.tourActive) stopTour(false);
      focusPlace(place, true);
    });
    if (state.showMarkers) marker.addTo(markerLayer);
    markerMap.set(place.id, marker);
  });

  if (state.is3D && !state.cssTiltFallback) {
    globe3D.syncMarkers(markerTargets, state.activeLandmarkId, (place) => {
      if (state.tourActive) stopTour(false);
      focusPlace(place, true);
    });
    globe3D.setMarkersVisible(state.showMarkers);
  }
}

function openDetailCard(place) {
  currentDetailPlace = place;
  el.detailTag.textContent = place.tag || "GHIM CÁ NHÂN";
  el.detailTitle.textContent = place.name;
  el.detailDesc.textContent = place.desc || "Tọa độ bạn đã lưu trên bản đồ vệ tinh TP. Cà Mau.";
  el.detailCoords.textContent = `${place.lat.toFixed(4)}° N, ${place.lng.toFixed(4)}° E`;
  el.btnDetailDirections.href = `https://www.google.com/maps/dir/?api=1&destination=${place.lat.toFixed(6)},${place.lng.toFixed(6)}`;
  el.detailCard.classList.remove("hidden");
}

function focusPlace(place, openCard = true) {
  state.activeLandmarkId = place.id;
  if (state.is3D && !state.cssTiltFallback) {
    globe3D.flyTo(place.lat, place.lng, place.zoom || 16);
  } else {
    map.flyTo([place.lat, place.lng], place.zoom || 16, { duration: 1.2, easeLinearity: 0.25 });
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

  if (openCard) openDetailCard(place);
}

/* ---------- GPS, TELEMETRY, MODAL GHIM / VÙNG ĐO / GEOJSON ---------- */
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
        icon: L.divIcon({ className: "", html: '<div class="gps-dot"></div>', iconSize: [14, 14], iconAnchor: [7, 7] })
      }).addTo(gpsLayer);

      if (state.is3D && !state.cssTiltFallback) globe3D.flyTo(lat, lng, 17);
      else map.flyTo([lat, lng], 17, { duration: 1.2 });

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

function renderSavedShapesList() {
  el.shapeCountTab.textContent = String(state.savedShapes.length);
  el.shapeCountLabel.textContent = String(state.savedShapes.length);
  el.savedShapesList.innerHTML = "";

  if (!state.savedShapes.length) {
    el.savedShapesList.innerHTML = '<p class="backup-hint">Chưa có vùng/tuyến đo nào được lưu. Bấm biểu tượng thước 📏 để đo và chọn "Lưu vùng đo".</p>';
    return;
  }

  state.savedShapes.forEach((sh) => {
    const row = document.createElement("div");
    row.className = "shape-item";
    row.innerHTML = `
      <button type="button" class="shape-item-main">
        <strong>${sh.type === "area" ? "⬠" : "📏"} ${sh.name}</strong>
        <span>${sh.summary}</span>
      </button>
      <button type="button" class="ghost-icon sm" title="Xóa vùng này">✕</button>
    `;
    row.querySelector(".shape-item-main").addEventListener("click", () => {
      closePinModal();
      if (state.is3D) toggle3D(false);
      const bounds = L.latLngBounds(sh.coords);
      map.fitBounds(bounds.pad(0.25), { maxZoom: 18 });
      showToast(`${sh.name} · ${sh.summary}`, 3000);
    });
    row.querySelector(".ghost-icon").addEventListener("click", () => {
      state.savedShapes = state.savedShapes.filter((item) => item.id !== sh.id);
      saveJson(STORAGE_KEYS.shapes, state.savedShapes);
      renderSavedShapesOnMap();
      renderSavedShapesList();
      showToast("Đã xóa vùng đo");
    });
    el.savedShapesList.appendChild(row);
  });
}

function openPinModal(tab = "add") {
  pendingPinCoords = getCurrentCenter();
  el.pinModalCoords.textContent = `${pendingPinCoords.lat.toFixed(5)}, ${pendingPinCoords.lng.toFixed(5)} · ${formatDMS(pendingPinCoords.lat, pendingPinCoords.lng)}`;
  el.pinNameInput.value = "";
  el.pinCountLabel.textContent = String(state.userPins.length);
  el.pinJsonArea.value = JSON.stringify(state.userPins, null, 2);
  renderSavedShapesList();
  switchPinTab(tab);
  el.pinModal.classList.remove("hidden");
  if (tab === "add") setTimeout(() => el.pinNameInput.focus(), 50);
}

function switchPinTab(tab) {
  document.querySelectorAll("[data-pin-tab]").forEach((b) => {
    b.classList.toggle("active", b.dataset.pinTab === tab);
  });
  el.pinAddPane.classList.toggle("hidden", tab !== "add");
  el.pinShapesPane.classList.toggle("hidden", tab !== "shapes");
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
  saveJson(STORAGE_KEYS.pins, state.userPins);
  closePinModal();
  renderCategories();
  renderLandmarks();
  focusPlace(pin, true);
  showToast(`Đã lưu ghim: ${name}`);
}

function importPinsFromJson() {
  try {
    const parsed = JSON.parse(el.pinJsonArea.value.trim());
    if (!Array.isArray(parsed)) throw new Error();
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
    saveJson(STORAGE_KEYS.pins, state.userPins);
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
  saveJson(STORAGE_KEYS.pins, state.userPins);
  if (state.activeLandmarkId === id) el.detailCard.classList.add("hidden");
  renderCategories();
  renderLandmarks();
  showToast("Đã xóa điểm ghim");
}

/* ---------- BAY THAM QUAN & TÌM KIẾM ---------- */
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
  if (!q) { renderSearchSuggestions(""); return; }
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
    // Kết quả cục bộ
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
    item.addEventListener("click", () => { closePanels(); focusPlace(place, true); });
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
    item.addEventListener("click", () => { closePanels(); focusPlace(place, true); });
    el.searchResults.appendChild(item);
  });
}

/* ---------- SỰ KIỆN GIAO DIỆN ---------- */
function closePanels() {
  el.searchPanel.classList.add("hidden");
  el.layersPanel.classList.add("hidden");
  el.weatherPanel.classList.add("hidden");
  el.btnSearch.classList.remove("active");
  el.btnLayers.classList.remove("active");
  el.btnWeather.classList.remove("active");
}

function toggleCleanView(next) {
  state.cleanView = typeof next === "boolean" ? next : !state.cleanView;
  el.app.classList.toggle("clean-view", state.cleanView);
  el.btnRestoreHud.classList.toggle("hidden", !state.cleanView);
}

function bindEvents() {
  el.btnWeather.addEventListener("click", () => {
    const opening = el.weatherPanel.classList.contains("hidden");
    closePanels();
    if (opening) {
      el.weatherPanel.classList.remove("hidden");
      el.btnWeather.classList.add("active");
    }
  });
  el.btnCloseWeather.addEventListener("click", closePanels);

  el.btn3D.addEventListener("click", () => toggle3D());
  document.querySelectorAll("[data-3d-style]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset["3dStyle"];
      state.style3D = mode;
      document.querySelectorAll("[data-3d-style]").forEach((b) => b.classList.toggle("active", b === btn));
      globe3D.setStyleMode(mode);
      showToast(mode === "buildings" ? "Đô thị Khối nhà 3D nổi" : "Ảnh Vệ tinh 3D");
    });
  });

  el.btnCompass.addEventListener("click", () => globe3D.resetNorth());
  el.pitchSlider.addEventListener("input", () => {
    const val = Number(el.pitchSlider.value);
    el.pitchReadout.textContent = `${val}°`;
    globe3D.setPitch(val);
  });
  el.btnOrbit.addEventListener("click", () => globe3D.toggleOrbit());

  el.btnPoi.addEventListener("click", () => togglePoi());
  el.btnClosePoi.addEventListener("click", () => togglePoi(false));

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

  el.btnShare.addEventListener("click", () => shareLocation(null));
  el.btnDetailShare.addEventListener("click", () => shareLocation(currentDetailPlace));

  el.btnInstallPwa.addEventListener("click", async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    el.btnInstallPwa.classList.add("hidden");
  });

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
  el.btnUndoMeasure.addEventListener("click", () => { state.measurePoints.pop(); redrawMeasure(); });
  el.btnClearMeasure.addEventListener("click", clearMeasurePoints);
  el.btnSaveShape.addEventListener("click", openSaveShapeModal);
  el.btnExportGeoQuick.addEventListener("click", () => downloadGeoJson(true));
  el.btnCancelShape.addEventListener("click", () => el.shapeModal.classList.add("hidden"));
  el.btnConfirmSaveShape.addEventListener("click", confirmSaveShape);
  el.shapeNameInput.addEventListener("keydown", (ev) => { if (ev.key === "Enter") confirmSaveShape(); });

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
  el.pinNameInput.addEventListener("keydown", (ev) => { if (ev.key === "Enter") saveCurrentPin(); });
  el.btnCopyModalDMS.addEventListener("click", () => {
    if (!pendingPinCoords) return;
    copyText(`${pendingPinCoords.lat.toFixed(5)}, ${pendingPinCoords.lng.toFixed(5)} (${formatDMS(pendingPinCoords.lat, pendingPinCoords.lng)})`, "Đã sao chép tọa độ & DMS");
  });
  el.btnDownloadGeoJson.addEventListener("click", () => downloadGeoJson(false));
  el.btnCopyJson.addEventListener("click", () => copyText(el.pinJsonArea.value, "Đã sao chép JSON sao lưu"));
  el.btnImportJson.addEventListener("click", importPinsFromJson);

  el.btnCopyCenterCoord.addEventListener("click", () => {
    const c = getCurrentCenter();
    copyText(`${c.lat.toFixed(5)}, ${c.lng.toFixed(5)} (${formatDMS(c.lat, c.lng)})`, `Đã chép tọa độ: ${c.lat.toFixed(4)}, ${c.lng.toFixed(4)}`);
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
      el.shapeModal.classList.add("hidden");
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
