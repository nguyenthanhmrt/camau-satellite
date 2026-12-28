export const CRM_LABELS = [
  { id: "today", name: "Cần ghé hôm nay", short: "Hôm nay", icon: "🔴", color: "#ef4444" },
  { id: "vip", name: "Khách VIP", short: "VIP", icon: "🟣", color: "#a855f7" },
  { id: "active", name: "Đang chăm sóc", short: "Chăm sóc", icon: "🔵", color: "#38bdf8" },
  { id: "potential", name: "Tiềm năng", short: "Tiềm năng", icon: "🟡", color: "#eab308" },
  { id: "new", name: "Khách mới", short: "Mới", icon: "🟢", color: "#22c55e" }
];

export function getCrmLabel(id) {
  return CRM_LABELS.find((l) => l.id === id) || CRM_LABELS[4];
}

export function normalizePhoneForZalo(phone) {
  const digits = String(phone || "").replace(/[^\d]/g, "");
  if (!digits) return "";
  if (digits.startsWith("84") && digits.length >= 10) return `0${digits.slice(2)}`;
  return digits;
}

export function parseGoogleMapsInput(raw) {
  const txt = String(raw || "").trim();
  if (!txt) return { ok: false, error: "Chưa nhập link hoặc tọa độ" };

  if (/maps\.app\.goo\.gl|goo\.gl\/maps/i.test(txt)) {
    return {
      ok: false,
      isShortLink: true,
      error: "Link rút gọn maps.app.goo.gl bị trình duyệt chặn đọc trực tiếp. Hãy mở link trên Google Maps, nhấn giữ ghim để sao chép tọa độ (VD: 9.1775, 105.1545) rồi dán vào đây."
    };
  }

  // 1. Dạng !3dLAT!4dLNG (link địa điểm cụ thể Google Maps)
  const m3d = txt.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
  if (m3d) {
    return validateLatLng(parseFloat(m3d[1]), parseFloat(m3d[2]));
  }

  // 2. Dạng @LAT,LNG
  const mAt = txt.match(/@(-?\d+\.\d+),\s*(-?\d+\.\d+)/);
  if (mAt) {
    return validateLatLng(parseFloat(mAt[1]), parseFloat(mAt[2]));
  }

  // 3. Dạng query params ?q=LAT,LNG | query=LAT,LNG | ll=LAT,LNG | destination=LAT,LNG
  const mParam = txt.match(/[?&](?:q|query|ll|destination|center)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)/i);
  if (mParam) {
    return validateLatLng(parseFloat(mParam[1]), parseFloat(mParam[2]));
  }

  // 4. Dạng tọa độ thuần "9.1768, 105.1524" hoặc "9.1768 105.1524"
  const mRaw = txt.match(/(-?\d{1,2}\.\d+)\s*[,;\s]\s*(-?\d{1,3}\.\d+)/);
  if (mRaw) {
    return validateLatLng(parseFloat(mRaw[1]), parseFloat(mRaw[2]));
  }

  return { ok: false, error: "Không tìm thấy tọa độ hợp lệ (hỗ trợ link Google Maps đầy đủ hoặc dạng 9.1775, 105.1545)" };
}

function validateLatLng(lat, lng) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return { ok: false, error: "Tọa độ nằm ngoài phạm vi hợp lệ" };
  }
  return { ok: true, lat, lng };
}

function guessLabelId(raw) {
  const s = String(raw || "").toLowerCase();
  if (s.includes("hôm nay") || s.includes("hom nay") || s.includes("today") || s.includes("gấp") || s.includes("ghé")) return "today";
  if (s.includes("vip")) return "vip";
  if (s.includes("chăm sóc") || s.includes("cham soc") || s.includes("active") || s.includes("đang")) return "active";
  if (s.includes("tiềm năng") || s.includes("tiem nang") || s.includes("potential")) return "potential";
  return "new";
}

function makeCustomerObject(fields, idx = 0) {
  return {
    id: fields.id || `cust_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
    name: String(fields.name || `Khách hàng #${idx + 1}`).trim().slice(0, 64),
    phone: String(fields.phone || "").trim().slice(0, 24),
    labelId: CRM_LABELS.some((l) => l.id === fields.labelId) ? fields.labelId : guessLabelId(fields.labelText || fields.labelId),
    address: String(fields.address || "").trim().slice(0, 120),
    note: String(fields.note || "").trim().slice(0, 280),
    nextVisit: String(fields.nextVisit || "").trim().slice(0, 20),
    lat: Number(fields.lat),
    lng: Number(fields.lng),
    createdAt: fields.createdAt || new Date().toISOString()
  };
}

export function parseKmlCustomers(xmlText) {
  const doc = new DOMParser().parseFromString(xmlText, "application/xml");
  const placemarks = Array.from(doc.getElementsByTagName("Placemark"));
  const out = [];

  placemarks.forEach((pm, idx) => {
    const coordNode = pm.getElementsByTagName("coordinates")[0];
    if (!coordNode || !coordNode.textContent) return;
    const firstTuple = coordNode.textContent.trim().split(/\s+/)[0];
    const parts = firstTuple.split(",").map(Number);
    if (parts.length < 2 || !Number.isFinite(parts[0]) || !Number.isFinite(parts[1])) return;
    const [lng, lat] = parts;
    const name = pm.getElementsByTagName("name")[0]?.textContent?.trim() || `Khách KML #${idx + 1}`;
    const descRaw = pm.getElementsByTagName("description")[0]?.textContent || "";
    const descClean = descRaw.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const phoneMatch = descClean.match(/(?:\+84|0)\d{8,10}/);

    out.push(
      makeCustomerObject(
        {
          name,
          phone: phoneMatch ? phoneMatch[0] : "",
          note: descClean,
          labelText: descClean,
          lat,
          lng
        },
        idx
      )
    );
  });
  return out;
}

export function parseGeoJsonOrTakeout(jsonText) {
  const parsed = JSON.parse(jsonText);
  const out = [];

  if (parsed && parsed.type === "FeatureCollection" && Array.isArray(parsed.features)) {
    parsed.features.forEach((f, idx) => {
      if (!f || !f.geometry) return;
      let lat, lng;
      if (f.geometry.type === "Point" && Array.isArray(f.geometry.coordinates)) {
        [lng, lat] = f.geometry.coordinates;
      } else if (f.geometry.type === "Polygon" && f.geometry.coordinates?.[0]?.[0]) {
        [lng, lat] = f.geometry.coordinates[0][0];
      }
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
      const p = f.properties || {};
      const name = p.Title || p.name || p.Name || p["Location"]?.["Business Name"] || `Khách #${idx + 1}`;
      const addr = p.Location?.Address || p.address || "";
      const note = p.Comment || p.note || p.description || "";
      const phone = p.phone || p.sdt || "";
      out.push(
        makeCustomerObject(
          {
            name,
            phone,
            address: addr,
            note,
            labelId: p.labelId,
            labelText: p.label || p.category || note,
            nextVisit: p.nextVisit || "",
            lat,
            lng
          },
          idx
        )
      );
    });
    return out;
  }

  if (Array.isArray(parsed)) {
    parsed.forEach((item, idx) => {
      if (!item) return;
      let lat = Number(item.lat ?? item.latitude);
      let lng = Number(item.lng ?? item.lon ?? item.longitude);
      if ((!Number.isFinite(lat) || !Number.isFinite(lng)) && item.url) {
        const res = parseGoogleMapsInput(item.url);
        if (res.ok) { lat = res.lat; lng = res.lng; }
      }
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
      out.push(
        makeCustomerObject(
          {
            id: item.id,
            name: item.name || item.title || item.Title,
            phone: item.phone || item.sdt,
            address: item.address || "",
            note: item.note || item.Comment || "",
            labelId: item.labelId,
            labelText: item.label || "",
            nextVisit: item.nextVisit || "",
            lat,
            lng
          },
          idx
        )
      );
    });
  }
  return out;
}

function splitCsvLines(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') { cell += '"'; i++; }
      else if (ch === '"') inQuotes = false;
      else cell += ch;
    } else {
      if (ch === '"') inQuotes = true;
      else if (ch === ",") { row.push(cell.trim()); cell = ""; }
      else if (ch === "\n") { row.push(cell.trim()); rows.push(row); row = []; cell = ""; }
      else if (ch !== "\r") cell += ch;
    }
  }
  if (cell.length || row.length) {
    row.push(cell.trim());
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c !== ""));
}

export function parseCsvCustomers(csvText) {
  const clean = csvText.replace(/^\uFEFF/, "");
  const rows = splitCsvLines(clean);
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.toLowerCase().trim());
  const findCol = (patterns) => headers.findIndex((h) => patterns.some((p) => h.includes(p)));

  const idxName = findCol(["tên", "ten", "khách", "khach", "title", "name"]);
  const idxPhone = findCol(["sđt", "sdt", "điện thoại", "dien thoai", "phone", "tel"]);
  const idxLabel = findCol(["nhãn", "nhan", "trạng thái", "trang thai", "nhóm", "nhom", "label", "status", "tag"]);
  const idxAddr = findCol(["địa chỉ", "dia chi", "address"]);
  const idxNote = findCol(["ghi chú", "ghi chu", "note", "comment", "mô tả", "mo ta"]);
  const idxVisit = findCol(["hẹn", "hen", "ngày", "ngay", "visit", "date"]);
  const idxLat = findCol(["lat", "vĩ độ", "vi do"]);
  const idxLng = findCol(["lng", "lon", "kinh độ", "kinh do"]);
  const idxLink = findCol(["link", "url", "map", "tọa độ", "toa do", "coord"]);

  const out = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    let lat = idxLat >= 0 ? parseFloat(r[idxLat]) : NaN;
    let lng = idxLng >= 0 ? parseFloat(r[idxLng]) : NaN;

    if ((!Number.isFinite(lat) || !Number.isFinite(lng)) && idxLink >= 0 && r[idxLink]) {
      const parsed = parseGoogleMapsInput(r[idxLink]);
      if (parsed.ok) { lat = parsed.lat; lng = parsed.lng; }
    }
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      // Quét từng ô và thử ghép cả dòng (xử lý trường hợp link ?q=lat,lng không bọc ngoặc kép)
      for (const cell of r) {
        const parsed = parseGoogleMapsInput(cell);
        if (parsed.ok) { lat = parsed.lat; lng = parsed.lng; break; }
      }
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        const joined = parseGoogleMapsInput(r.join(","));
        if (joined.ok) { lat = joined.lat; lng = joined.lng; }
      }
    }
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

    out.push(
      makeCustomerObject(
        {
          name: idxName >= 0 ? r[idxName] : `Khách CSV #${i}`,
          phone: idxPhone >= 0 ? r[idxPhone] : "",
          labelText: idxLabel >= 0 ? r[idxLabel] : "",
          address: idxAddr >= 0 ? r[idxAddr] : "",
          note: idxNote >= 0 ? r[idxNote] : "",
          nextVisit: idxVisit >= 0 ? r[idxVisit] : "",
          lat,
          lng
        },
        i
      )
    );
  }
  return out;
}

export function normalizeGoogleSheetCsvUrl(rawUrl) {
  const u = String(rawUrl || "").trim();
  if (!u) return "";
  if (u.includes("output=csv") || u.includes("format=csv")) return u;
  const match = u.match(/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match) {
    const gidMatch = u.match(/gid=(\d+)/);
    const gid = gidMatch ? `&gid=${gidMatch[1]}` : "";
    return `https://docs.google.com/spreadsheets/d/${match[1]}/export?format=csv${gid}`;
  }
  return u;
}

export function buildCustomersCsv(customers) {
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const header = ["Tên khách hàng", "SĐT", "Nhãn", "Địa chỉ", "Ngày hẹn", "Ghi chú", "Lat", "Lng", "Link Google Maps"];
  const lines = [header.map(esc).join(",")];
  customers.forEach((c) => {
    const lbl = getCrmLabel(c.labelId).name;
    const gmap = `https://www.google.com/maps?q=${c.lat.toFixed(6)},${c.lng.toFixed(6)}`;
    lines.push([c.name, c.phone, lbl, c.address, c.nextVisit, c.note, c.lat.toFixed(6), c.lng.toFixed(6), gmap].map(esc).join(","));
  });
  return "\uFEFF" + lines.join("\r\n");
}

export function buildCustomersKml(customers) {
  const escXml = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const placemarks = customers
    .map((c) => {
      const lbl = getCrmLabel(c.labelId);
      const desc = [
        `Nhãn: ${lbl.name}`,
        c.phone ? `SĐT: ${c.phone}` : "",
        c.address ? `Địa chỉ: ${c.address}` : "",
        c.nextVisit ? `Hẹn ghé: ${c.nextVisit}` : "",
        c.note ? `Ghi chú: ${c.note}` : ""
      ]
        .filter(Boolean)
        .join("\n");
      return `    <Placemark>
      <name>${escXml(c.name)}</name>
      <description>${escXml(desc)}</description>
      <Point><coordinates>${c.lng.toFixed(6)},${c.lat.toFixed(6)},0</coordinates></Point>
    </Placemark>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>Khách hàng Cà Mau Satellite Pro</name>
${placemarks}
  </Document>
</kml>`;
}

export function sortNearestRoute(origin, customers) {
  if (!customers.length) return [];
  const remaining = [...customers];
  const ordered = [];
  let cur = { lat: origin.lat, lng: origin.lng };

  const distSq = (a, b) => {
    const dLat = a.lat - b.lat;
    const dLng = (a.lng - b.lng) * Math.cos((a.lat * Math.PI) / 180);
    return dLat * dLat + dLng * dLng;
  };

  while (remaining.length) {
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const d = distSq(cur, remaining[i]);
      if (d < bestDist) { bestDist = d; bestIdx = i; }
    }
    const next = remaining.splice(bestIdx, 1)[0];
    ordered.push(next);
    cur = next;
  }
  return ordered;
}

export function buildMultiStopGoogleMapsUrl(origin, orderedCustomers) {
  const stops = orderedCustomers.slice(0, 9);
  const parts = [`${origin.lat.toFixed(6)},${origin.lng.toFixed(6)}`];
  stops.forEach((c) => parts.push(`${c.lat.toFixed(6)},${c.lng.toFixed(6)}`));
  return `https://www.google.com/maps/dir/${parts.join("/")}`;
}
