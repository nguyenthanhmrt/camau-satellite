export const NAV_MODES = [
  { id: "moto", icon: "🛵", label: "Xe máy", osrmProfile: "driving", timeFactor: 1.08, fixedSpeedMps: null },
  { id: "car", icon: "🚗", label: "Ô tô", osrmProfile: "driving", timeFactor: 1.24, fixedSpeedMps: null },
  { id: "walk", icon: "🚶", label: "Đi bộ", osrmProfile: "foot", timeFactor: 1.0, fixedSpeedMps: 1.38 }
];

export function formatNavDist(m) {
  if (!Number.isFinite(m) || m < 0) return "0 m";
  if (m >= 1000) return `${(m / 1000).toFixed(m >= 10000 ? 0 : 1)} km`;
  return `${Math.max(10, Math.round(m / 10) * 10)} m`;
}

export function formatNavDuration(sec) {
  const mins = Math.max(1, Math.round(sec / 60));
  if (mins < 60) return `${mins} phút`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h} giờ ${m} phút` : `${h} giờ`;
}

export function computeEtaString(sec) {
  const eta = new Date(Date.now() + sec * 1000);
  return `${String(eta.getHours()).padStart(2, "0")}:${String(eta.getMinutes()).padStart(2, "0")}`;
}

export function translateManeuverVi(step) {
  const m = step.maneuver || {};
  const type = m.type || "continue";
  const mod = m.modifier || "straight";
  const road = (step.name || "").trim();
  const intoRoad = road ? ` vào ${road}` : "";
  const onRoad = road ? ` theo ${road}` : "";
  const loc = Array.isArray(m.location) ? [m.location[1], m.location[0]] : null;

  let icon = "↑";
  let text = `Đi thẳng${onRoad}`;

  if (type === "depart") {
    icon = "🚩";
    text = road ? `Xuất phát trên ${road}` : "Xuất phát theo tuyến đường";
  } else if (type === "arrive") {
    icon = "🏁";
    if (mod === "left") text = "Đến nơi ở bên trái";
    else if (mod === "right") text = "Đến nơi ở bên phải";
    else text = "Đã đến điểm đến";
  } else if (type === "roundabout" || type === "rotary") {
    icon = "↻";
    const exitStr = m.exit ? `ra lối thứ ${m.exit}` : "đi qua vòng xoay";
    text = `Vào vòng xoay, ${exitStr}${intoRoad}`;
  } else if (mod === "uturn") {
    icon = "↺";
    text = `Quay đầu lại${onRoad}`;
  } else if (mod === "left") {
    icon = "↰";
    text = `Rẽ trái${intoRoad}`;
  } else if (mod === "slight left") {
    icon = "↖";
    text = `Chếch trái${intoRoad}`;
  } else if (mod === "sharp left") {
    icon = "↲";
    text = `Quẹo gắt trái${intoRoad}`;
  } else if (mod === "right") {
    icon = "↱";
    text = `Rẽ phải${intoRoad}`;
  } else if (mod === "slight right") {
    icon = "↗";
    text = `Chếch phải${intoRoad}`;
  } else if (mod === "sharp right") {
    icon = "↳";
    text = `Quẹo gắt phải${intoRoad}`;
  } else if (type === "new name") {
    icon = "↑";
    text = road ? `Tiếp tục đi thẳng vào ${road}` : "Tiếp tục đi thẳng";
  } else {
    icon = "↑";
    text = `Đi thẳng${onRoad}`;
  }

  return {
    icon,
    text,
    road,
    distance: step.distance || 0,
    duration: step.duration || 0,
    latlng: loc
  };
}

function summarizeMainRoad(steps) {
  const byRoad = new Map();
  steps.forEach((s) => {
    if (!s.road) return;
    byRoad.set(s.road, (byRoad.get(s.road) || 0) + s.distance);
  });
  let best = "";
  let maxD = 0;
  byRoad.forEach((d, r) => {
    if (d > maxD) { maxD = d; best = r; }
  });
  return best ? `qua ${best}` : "tuyến ngắn nhất";
}

export async function fetchTurnByTurnRoutes(origin, destination, modeId = "moto") {
  const mode = NAV_MODES.find((m) => m.id === modeId) || NAV_MODES[0];
  const coordStr = `${origin.lng.toFixed(6)},${origin.lat.toFixed(6)};${destination.lng.toFixed(6)},${destination.lat.toFixed(6)}`;
  const profile = mode.osrmProfile === "foot" ? "driving" : mode.osrmProfile;
  const url = `https://router.project-osrm.org/route/v1/${profile}/${coordStr}?overview=full&geometries=geojson&steps=true&alternatives=true`;

  const res = await fetch(url);
  if (!res.ok) throw new Error("OSRM error");
  const data = await res.json();
  if (!data.routes || !data.routes.length) throw new Error("No routes");

  return data.routes.slice(0, 3).map((r, idx) => {
    const leg = r.legs && r.legs[0];
    const rawSteps = (leg && leg.steps) || [];
    const steps = rawSteps.map(translateManeuverVi);
    const distM = r.distance || 0;
    const durSec = mode.fixedSpeedMps ? distM / mode.fixedSpeedMps : (r.duration || 60) * mode.timeFactor;

    return {
      index: idx,
      coordsLatLng: r.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
      distanceMeters: distM,
      durationSec: durSec,
      summary: summarizeMainRoad(steps),
      steps
    };
  });
}

export function speakVi(text, enabled = true) {
  if (!enabled || typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "vi-VN";
    utter.rate = 1.05;
    const voices = window.speechSynthesis.getVoices() || [];
    const viVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("vi"));
    if (viVoice) utter.voice = viVoice;
    window.speechSynthesis.speak(utter);
  } catch {}
}

export function minDistanceToRouteMeters(lat, lng, coordsLatLng) {
  if (!coordsLatLng || !coordsLatLng.length) return Infinity;
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  let best = Infinity;
  const step = Math.max(1, Math.floor(coordsLatLng.length / 180));
  for (let i = 0; i < coordsLatLng.length; i += step) {
    const [la, ln] = coordsLatLng[i];
    const dLat = toRad(la - lat);
    const dLng = toRad(ln - lng);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat)) * Math.cos(toRad(la)) * Math.sin(dLng / 2) ** 2;
    const d = 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    if (d < best) best = d;
  }
  return best;
}
