const SATELLITE_3D_STYLE = {
  version: 8,
  sources: {
    esriSat: {
      type: "raster",
      tiles: [
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
      ],
      tileSize: 256,
      maxzoom: 18,
      attribution: "3D Satellite · Esri"
    },
    esriLabels: {
      type: "raster",
      tiles: [
        "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
      ],
      tileSize: 256,
      maxzoom: 18
    }
  },
  layers: [
    { id: "esri-sat-layer", type: "raster", source: "esriSat" },
    {
      id: "esri-labels-layer",
      type: "raster",
      source: "esriLabels",
      paint: { "raster-opacity": 0.9 }
    }
  ]
};

const BUILDINGS_3D_STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";

export class Satellite3DController {
  constructor(containerId, callbacks = {}) {
    this.containerId = containerId;
    this.container = document.getElementById(containerId);
    this.callbacks = callbacks;
    this.map = null;
    this.active = false;
    this.styleMode = "satellite"; // satellite | buildings
    this.webglSupported = true;
    this.orbiting = false;
    this.orbitRaf = null;
    this.lastFrameTime = 0;
    this.markers = [];
    this.cachedPlaces = [];
    this.cachedActiveId = null;
    this.cachedOnSelect = null;
  }

  ensureInit(center, zoom) {
    if (this.map) return true;
    if (typeof window.maplibregl === "undefined") {
      this.webglSupported = false;
      return false;
    }

    try {
      this.map = new window.maplibregl.Map({
        container: this.containerId,
        style: this.styleMode === "buildings" ? BUILDINGS_3D_STYLE_URL : SATELLITE_3D_STYLE,
        center: [center.lng, center.lat],
        zoom: Math.max(8, zoom - 1),
        pitch: 56,
        bearing: -18,
        maxPitch: 68,
        attributionControl: true
      });

      this.map.on("move", () => this.emitCamera());
      this.map.on("rotate", () => this.emitCamera());
      this.map.on("pitch", () => this.emitCamera());
      this.map.on("dragstart", () => {
        if (this.orbiting) this.stopOrbit();
      });

      return true;
    } catch {
      this.webglSupported = false;
      return false;
    }
  }

  enter(center, zoom, places = [], activeId = null, onSelect = null) {
    this.container.classList.remove("hidden");
    const ok = this.ensureInit(center, zoom);
    if (!ok) {
      this.container.classList.add("hidden");
      return false;
    }
    this.active = true;
    this.map.resize();
    this.map.jumpTo({
      center: [center.lng, center.lat],
      zoom: Math.max(8, zoom - 1),
      pitch: 56
    });
    if (places.length) {
      this.syncMarkers(places, activeId, onSelect);
    }
    this.emitCamera();
    return true;
  }

  exit() {
    this.stopOrbit();
    let state = null;
    if (this.map) {
      const c = this.map.getCenter();
      state = {
        lat: c.lat,
        lng: c.lng,
        zoom: Math.min(20, Math.max(9, Math.round(this.map.getZoom() + 1)))
      };
    }
    this.active = false;
    this.container.classList.add("hidden");
    return state;
  }

  setStyleMode(mode) {
    if (mode !== "satellite" && mode !== "buildings") return;
    if (this.styleMode === mode) return;
    this.styleMode = mode;
    if (!this.map) return;

    const targetStyle = mode === "buildings" ? BUILDINGS_3D_STYLE_URL : SATELLITE_3D_STYLE;
    this.map.setStyle(targetStyle);
    if (mode === "buildings" && this.map.getZoom() < 14.5) {
      this.map.easeTo({ zoom: 15.2, pitch: 60, duration: 900 });
    }
  }

  syncMarkers(places, activeId, onSelect) {
    this.cachedPlaces = places;
    this.cachedActiveId = activeId;
    this.cachedOnSelect = onSelect;

    this.markers.forEach((m) => m.remove());
    this.markers = [];

    if (!this.map || !places.length) return;

    places.forEach((place) => {
      if (place.id === "overview") return;
      const node = document.createElement("button");
      node.type = "button";
      node.className = `sat-marker marker-3d ${place.id === activeId ? "is-active" : ""} ${place.isUser ? "is-user" : ""}`;
      node.textContent = place.icon || "📍";
      node.title = place.name;
      node.addEventListener("click", (ev) => {
        ev.stopPropagation();
        if (onSelect) onSelect(place);
      });

      const marker = new window.maplibregl.Marker({ element: node, anchor: "center" })
        .setLngLat([place.lng, place.lat])
        .addTo(this.map);
      this.markers.push(marker);
    });
  }

  setMarkersVisible(visible) {
    this.markers.forEach((m) => {
      const el = m.getElement();
      if (el) el.style.display = visible ? "flex" : "none";
    });
  }

  flyTo(lat, lng, leafletZoom) {
    if (!this.map || !this.active) return;
    this.map.flyTo({
      center: [lng, lat],
      zoom: Math.max(9, (leafletZoom || 16) - 1),
      pitch: 58,
      duration: 1350,
      essential: true
    });
  }

  zoomIn() {
    if (this.map) this.map.zoomIn({ duration: 280 });
  }

  zoomOut() {
    if (this.map) this.map.zoomOut({ duration: 280 });
  }

  setPitch(deg) {
    if (this.map) this.map.setPitch(deg);
  }

  resetNorth() {
    if (this.map) this.map.easeTo({ bearing: 0, duration: 500 });
  }

  getCenter() {
    if (!this.map) return null;
    const c = this.map.getCenter();
    return { lat: c.lat, lng: c.lng };
  }

  getZoomAsLeaflet() {
    if (!this.map) return 14;
    return Math.round(this.map.getZoom() + 1);
  }

  startOrbit() {
    if (!this.map || !this.active || this.orbiting) return;
    this.orbiting = true;
    this.lastFrameTime = performance.now();
    const tick = (now) => {
      if (!this.orbiting || !this.map) return;
      const dt = Math.min(0.1, (now - this.lastFrameTime) / 1000);
      this.lastFrameTime = now;
      const nextBearing = (this.map.getBearing() + dt * 14) % 360;
      this.map.setBearing(nextBearing);
      this.orbitRaf = requestAnimationFrame(tick);
    };
    this.orbitRaf = requestAnimationFrame(tick);
    if (this.callbacks.onOrbitChange) this.callbacks.onOrbitChange(true);
  }

  stopOrbit() {
    if (!this.orbiting) return;
    this.orbiting = false;
    cancelAnimationFrame(this.orbitRaf);
    if (this.callbacks.onOrbitChange) this.callbacks.onOrbitChange(false);
  }

  toggleOrbit() {
    if (this.orbiting) this.stopOrbit();
    else this.startOrbit();
  }

  emitCamera() {
    if (!this.map || !this.callbacks.onCameraChange) return;
    const c = this.map.getCenter();
    this.callbacks.onCameraChange({
      lat: c.lat,
      lng: c.lng,
      zoom: Math.round(this.map.getZoom() + 1),
      pitch: Math.round(this.map.getPitch()),
      bearing: Math.round(this.map.getBearing())
    });
  }
}
