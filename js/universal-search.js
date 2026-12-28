import { normalizeVi } from "./merged-admin.js";

/* 10 Lớp Tiện ích, Quán ăn, Cafe, Tạp hóa & Dịch vụ — Bật/tắt độc lập, chạy song song nhiều lớp */
export const POI_LAYERS = [
  {
    id: "cafe",
    icon: "☕",
    label: "Cafe & Trà sữa",
    short: "Cafe",
    color: "#d97706",
    overpassClauses: [
      'nwr["amenity"="cafe"]',
      'nwr["cuisine"~"coffee|bubble_tea|tea",i]'
    ],
    keywords: ["cafe", "ca phe", "caphe", "coffee", "tra sua", "trasua", "nuoc giai khat", "sinh to", "tra chanh", "quan nuoc"]
  },
  {
    id: "food",
    icon: "🍜",
    label: "Quán ăn & Hải sản",
    short: "Quán ăn",
    color: "#f97316",
    overpassClauses: [
      'nwr["amenity"~"^(restaurant|fast_food|food_court|pub|bar|biergarten)$"]'
    ],
    keywords: ["quan an", "nha hang", "an uong", "com", "pho", "bun", "hu tieu", "banh mi", "hai san", "lau", "nuong", "nhau", "quan nhau", "ga ran", "pizza", "tra da", "an vat", "an sang"]
  },
  {
    id: "grocery",
    icon: "🛒",
    label: "Tạp hóa, Chợ & Siêu thị",
    short: "Tạp hóa",
    color: "#16a34a",
    overpassClauses: [
      'nwr["shop"~"^(convenience|supermarket|general|variety_store|department_store|mall|bakery|butcher|seafood|greengrocer|beverages|kiosk)$"]',
      'nwr["amenity"="marketplace"]'
    ],
    keywords: ["tap hoa", "taphoa", "tiem tap hoa", "sieu thi", "bach hoa", "bach hoa xanh", "winmart", "coopmart", "cho", "cua hang tien loi", "banh kem", "tiem banh", "cua hang", "mua sam"]
  },
  {
    id: "fuel",
    icon: "⛽",
    label: "Cây xăng & Trạm sạc",
    short: "Cây xăng",
    color: "#ef4444",
    overpassClauses: [
      'nwr["amenity"~"^(fuel|charging_station)$"]'
    ],
    keywords: ["cay xang", "tram xang", "xang dau", "do xang", "petrolimex", "tram sac", "sac xe dien"]
  },
  {
    id: "bank",
    icon: "🏧",
    label: "ATM & Ngân hàng",
    short: "ATM/NH",
    color: "#10b981",
    overpassClauses: [
      'nwr["amenity"~"^(bank|atm)$"]'
    ],
    keywords: ["atm", "ngan hang", "bank", "rut tien", "vietcombank", "bidv", "agribank", "vietinbank", "mb", "acb", "sacombank", "techcombank"]
  },
  {
    id: "health",
    icon: "💊",
    label: "Nhà thuốc & Phòng khám",
    short: "Nhà thuốc",
    color: "#ec4899",
    overpassClauses: [
      'nwr["amenity"~"^(pharmacy|clinic|doctors|dentist|hospital)$"]'
    ],
    keywords: ["nha thuoc", "tiem thuoc", "thuoc tay", "long chau", "pharmacity", "phong kham", "nha khoa", "benh vien", "y te"]
  },
  {
    id: "hotel",
    icon: "🏨",
    label: "Khách sạn & Nhà nghỉ",
    short: "Khách sạn",
    color: "#9333ea",
    overpassClauses: [
      'nwr["tourism"~"^(hotel|motel|guest_house|hostel|resort)$"]'
    ],
    keywords: ["khach san", "nha nghi", "homestay", "resort", "hotel", "luu tru", "phong tro"]
  },
  {
    id: "repair",
    icon: "🔧",
    label: "Sửa xe & Rửa xe",
    short: "Sửa xe",
    color: "#64748b",
    overpassClauses: [
      'nwr["shop"~"^(car_repair|motorcycle_repair|motorcycle|car|tyres|car_parts|bicycle)$"]',
      'nwr["amenity"="car_wash"]'
    ],
    keywords: ["sua xe", "rua xe", "va xe", "gara", "garage", "thay nhot", "xe may", "o to", "lop xe", "vo xe"]
  },
  {
    id: "shopping",
    icon: "💇",
    label: "Shop, Spa & Điện thoại",
    short: "Shop/Spa",
    color: "#db2777",
    overpassClauses: [
      'nwr["shop"~"^(hairdresser|beauty|clothes|shoes|cosmetics|electronics|mobile_phone|computer|hardware|furniture|jewelry|optician)$"]'
    ],
    keywords: ["spa", "cat toc", "toc", "lam dep", "quan ao", "thoi trang", "giay dep", "dien thoai", "the gioi di dong", "fpt", "dien may", "my pham", "vat lieu", "noi that", "tiem vang"]
  },
  {
    id: "leisure",
    icon: "⚽",
    label: "Công viên, Thể thao & Giải trí",
    short: "Giải trí",
    color: "#0284c7",
    overpassClauses: [
      'nwr["leisure"~"^(park|pitch|sports_centre|fitness_centre|playground|swimming_pool|stadium)$"]',
      'nwr["amenity"~"^(cinema|nightclub|karaoke_box|theatre)$"]'
    ],
    keywords: ["cong vien", "san bong", "bong da", "cau long", "pickleball", "gym", "ho boi", "karaoke", "rap chieu phim", "giai tri", "the thao", "vui choi"]
  }
];

export function getPoiLayer(id) {
  return POI_LAYERS.find((l) => l.id === id) || POI_LAYERS[0];
}

/* Nhận diện ý định tìm kiếm ngành hàng tự nhiên (tiếng Việt không dấu) */
export function detectPoiLayerIntent(rawQuery) {
  const q = normalizeVi(rawQuery);
  if (!q || q.length < 2) return null;
  for (const layer of POI_LAYERS) {
    if (normalizeVi(layer.label).includes(q) || normalizeVi(layer.short) === q) return layer;
    for (const kw of layer.keywords) {
      if (q.includes(kw) || (q.length >= 3 && kw.includes(q))) return layer;
    }
  }
  return null;
}

function classifyOsmElementToLayer(tags, requestedIds) {
  const am = tags.amenity || "";
  const sh = tags.shop || "";
  const to = tags.tourism || "";
  const le = tags.leisure || "";
  const cu = (tags.cuisine || "").toLowerCase();

  const candidates = [];
  if (am === "cafe" || /coffee|bubble_tea|tea/.test(cu)) candidates.push("cafe");
  if (/^(restaurant|fast_food|food_court|pub|bar|biergarten)$/.test(am)) candidates.push("food");
  if (/^(convenience|supermarket|general|variety_store|department_store|mall|bakery|butcher|seafood|greengrocer|beverages|kiosk)$/.test(sh) || am === "marketplace") candidates.push("grocery");
  if (/^(fuel|charging_station)$/.test(am)) candidates.push("fuel");
  if (/^(bank|atm)$/.test(am)) candidates.push("bank");
  if (/^(pharmacy|clinic|doctors|dentist|hospital)$/.test(am)) candidates.push("health");
  if (/^(hotel|motel|guest_house|hostel|resort)$/.test(to)) candidates.push("hotel");
  if (/^(car_repair|motorcycle_repair|motorcycle|car|tyres|car_parts|bicycle)$/.test(sh) || am === "car_wash") candidates.push("repair");
  if (/^(hairdresser|beauty|clothes|shoes|cosmetics|electronics|mobile_phone|computer|hardware|furniture|jewelry|optician)$/.test(sh)) candidates.push("shopping");
  if (/^(park|pitch|sports_centre|fitness_centre|playground|swimming_pool|stadium)$/.test(le) || /^(cinema|nightclub|karaoke_box|theatre)$/.test(am)) candidates.push("leisure");

  const preferred = candidates.find((id) => requestedIds.includes(id));
  return preferred || candidates[0] || requestedIds[0] || "grocery";
}

function haversineM(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistShort(m) {
  return m >= 1000 ? `${(m / 1000).toFixed(2)} km` : `${Math.round(m)} m`;
}

const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter"
];

async function runOverpass(query, timeoutMs = 11000) {
  for (const url of OVERPASS_ENDPOINTS) {
    try {
      const ctrl = new AbortController();
      const tid = setTimeout(() => ctrl.abort(), timeoutMs);
      const res = await fetch(url, {
        method: "POST",
        body: `data=${encodeURIComponent(query)}`,
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        signal: ctrl.signal
      });
      clearTimeout(tid);
      if (res.ok) {
        const json = await res.json();
        return json.elements || [];
      }
    } catch {}
  }
  return null;
}

const multiPoiCache = new Map();

/* Quét gộp nhiều lớp POI (Cafe, Quán ăn, Tạp hóa, Sửa xe...) trong 1 lần gọi Overpass */
export async function fetchMultiPoiLayers(center, layerIds, radiusMeters = 2500, forceRefresh = false) {
  const ids = [...new Set(layerIds)].filter((id) => POI_LAYERS.some((l) => l.id === id));
  if (!ids.length) return [];

  const gridKey = `${center.lat.toFixed(2)}_${center.lng.toFixed(2)}_${radiusMeters}_${ids.slice().sort().join(",")}`;
  if (!forceRefresh && multiPoiCache.has(gridKey)) {
    return multiPoiCache.get(gridKey);
  }

  const clauses = [];
  ids.forEach((id) => {
    const cfg = getPoiLayer(id);
    cfg.overpassClauses.forEach((c) => {
      clauses.push(`${c}(around:${radiusMeters},${center.lat.toFixed(5)},${center.lng.toFixed(5)});`);
    });
  });

  const limit = Math.min(180, Math.max(45, ids.length * 36));
  const query = `[out:json][timeout:14];(${clauses.join("")});out center ${limit};`;
  const elements = await runOverpass(query, 13000);
  if (!elements) return null;

  const seen = new Set();
  const items = [];
  for (let i = 0; i < elements.length; i++) {
    const el = elements[i];
    const lat = el.lat ?? el.center?.lat;
    const lng = el.lon ?? el.center?.lon;
    if (typeof lat !== "number" || typeof lng !== "number") continue;

    const tags = el.tags || {};
    const layerId = classifyOsmElementToLayer(tags, ids);
    if (!ids.includes(layerId)) continue;
    const cfg = getPoiLayer(layerId);

    const name = (tags.name || tags["name:vi"] || tags.brand || tags.operator || "").trim() || `${cfg.short} #${i + 1}`;
    const dedupKey = `${layerId}|${normalizeVi(name)}|${lat.toFixed(4)}|${lng.toFixed(4)}`;
    if (seen.has(dedupKey)) continue;
    seen.add(dedupKey);

    const addr = [tags["addr:housenumber"], tags["addr:street"], tags["addr:suburb"]].filter(Boolean).join(" ");
    const phone = tags.phone || tags["contact:phone"] || "";
    const hours = tags.opening_hours || "";
    const dist = haversineM(center.lat, center.lng, lat, lng);
    const descParts = [];
    if (addr) descParts.push(`Địa chỉ: ${addr}`);
    if (hours) descParts.push(`Giờ mở cửa: ${hours}`);
    descParts.push(`Cách tâm ${formatDistShort(dist)}`);

    items.push({
      id: `poi_${el.id}`,
      layerId,
      icon: cfg.icon,
      color: cfg.color,
      name,
      phone,
      tag: `${cfg.label.toUpperCase()} · CÁCH ${formatDistShort(dist).toUpperCase()}`,
      lat,
      lng,
      zoom: 18,
      closeZoom: 19,
      dist,
      desc: descParts.join(" · ")
    });
  }

  items.sort((a, b) => a.dist - b.dist);
  multiPoiCache.set(gridKey, items);
  if (multiPoiCache.size > 24) {
    const firstKey = multiPoiCache.keys().next().value;
    multiPoiCache.delete(firstKey);
  }
  return items;
}

/* Tìm kiếm linh hoạt đa nguồn: Photon (ưu tiên gần tâm) + Nominatim + Overpass tên quán/ngành hàng */
export async function searchUniversalOnline(rawQuery, center) {
  const q = String(rawQuery || "").trim();
  if (!q) return { results: [], intentLayer: null };

  const intentLayer = detectPoiLayerIntent(q);
  const inCaMauBounds = (lat, lng) => lat >= 8.45 && lat <= 9.70 && lng >= 104.55 && lng <= 105.98;

  // 1. Photon Komoot (rất mạnh cho tên quán ăn, cafe, tạp hóa, không dấu, ưu tiên quanh vị trí đang xem)
  const photonPromise = (async () => {
    try {
      const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&lat=${center.lat.toFixed(4)}&lon=${center.lng.toFixed(4)}&limit=10`;
      const ctrl = new AbortController();
      const tid = setTimeout(() => ctrl.abort(), 5500);
      const res = await fetch(url, { signal: ctrl.signal });
      clearTimeout(tid);
      if (!res.ok) return [];
      const data = await res.json();
      return (data.features || [])
        .map((f, idx) => {
          const [lng, lat] = f.geometry?.coordinates || [];
          if (!Number.isFinite(lat) || !Number.isFinite(lng) || !inCaMauBounds(lat, lng)) return null;
          const p = f.properties || {};
          const name = p.name || p.street || q;
          const sub = [p.housenumber, p.street, p.district, p.city].filter(Boolean).join(", ");
          const dist = haversineM(center.lat, center.lng, lat, lng);
          return {
            id: `ph_${idx}_${lat.toFixed(4)}_${lng.toFixed(4)}`,
            icon: intentLayer ? intentLayer.icon : "📍",
            name,
            tag: `TÌM THẤY · CÁCH ${formatDistShort(dist).toUpperCase()}`,
            lat,
            lng,
            zoom: 18,
            closeZoom: 19,
            dist,
            desc: sub ? `${sub} · Cách tâm ${formatDistShort(dist)}` : `Tỉnh Cà Mau · Cách tâm ${formatDistShort(dist)}`
          };
        })
        .filter(Boolean);
    } catch {
      return [];
    }
  })();

  // 2. Nominatim toàn Tỉnh Cà Mau mới (bao phủ Cà Mau + Bạc Liêu + Giá Rai)
  const nomPromise = (async () => {
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=7&countrycodes=vn&viewbox=104.60,9.68,105.95,8.48&bounded=1&q=${encodeURIComponent(q)}`;
      const ctrl = new AbortController();
      const tid = setTimeout(() => ctrl.abort(), 6000);
      const res = await fetch(url, { headers: { "Accept-Language": "vi" }, signal: ctrl.signal });
      clearTimeout(tid);
      if (!res.ok) return [];
      const arr = await res.json();
      return arr.map((item, idx) => {
        const lat = parseFloat(item.lat);
        const lng = parseFloat(item.lon);
        const dist = haversineM(center.lat, center.lng, lat, lng);
        return {
          id: `nom_${idx}_${item.place_id}`,
          icon: intentLayer ? intentLayer.icon : "🔎",
          name: item.display_name.split(",")[0],
          tag: `BẢN ĐỒ · CÁCH ${formatDistShort(dist).toUpperCase()}`,
          lat,
          lng,
          zoom: 17,
          closeZoom: 19,
          dist,
          desc: `${item.display_name} · Cách tâm ${formatDistShort(dist)}`
        };
      });
    } catch {
      return [];
    }
  })();

  // 3. Nếu phát hiện ý định ngành hàng (cafe, quán ăn, tạp hóa, sửa xe...) -> quét luôn Overpass quanh tâm 3.5km!
  const intentPromise = intentLayer
    ? fetchMultiPoiLayers(center, [intentLayer.id], 3500).then((r) => (Array.isArray(r) ? r.slice(0, 14) : []))
    : Promise.resolve([]);

  const [photonHits, nomHits, intentHits] = await Promise.all([photonPromise, nomPromise, intentPromise]);
  const merged = [...intentHits, ...photonHits, ...nomHits];

  // Khử trùng lặp theo tên + tọa độ gần (<80m)
  const out = [];
  const seen = [];
  for (const item of merged) {
    const nKey = normalizeVi(item.name);
    const dup = seen.some(
      (s) => (s.nKey === nKey && haversineM(s.lat, s.lng, item.lat, item.lng) < 120) || haversineM(s.lat, s.lng, item.lat, item.lng) < 35
    );
    if (!dup) {
      seen.push({ nKey, lat: item.lat, lng: item.lng });
      out.push(item);
    }
  }
  out.sort((a, b) => (a.dist ?? 999999) - (b.dist ?? 999999));

  return { results: out.slice(0, 18), intentLayer };
}
