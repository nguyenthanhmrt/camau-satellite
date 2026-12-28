export const CAMAU_OVERVIEW = {
  center: [9.1775, 105.1545],
  zoom: 14
};

export const BASEMAPS = [
  {
    id: "hybrid",
    name: "Vệ tinh + Đường",
    desc: "Google sắc nét kèm tên đường Việt",
    url: "https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}&hl=vi",
    maxZoom: 20,
    attribution: "Satellite · Google"
  },
  {
    id: "satellite",
    name: "Vệ tinh thuần",
    desc: "Toàn cảnh không chữ, chuẩn flycam",
    url: "https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}",
    maxZoom: 20,
    attribution: "Imagery · Google"
  },
  {
    id: "esri",
    name: "Esri World HD",
    desc: "Nguồn ảnh vệ tinh đối chiếu thứ 2",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    maxZoom: 19,
    attribution: "Imagery · Esri"
  },
  {
    id: "terrain",
    name: "Địa hình & Kênh",
    desc: "Mạng lưới sông rạch đặc trưng Cà Mau",
    url: "https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}&hl=vi",
    maxZoom: 18,
    attribution: "Terrain · Google"
  }
];

export const SPECTRUM_FILTERS = [
  { id: "normal", label: "Tự nhiên", className: "" },
  { id: "vivid", label: "Siêu nét HD", className: "filter-vivid" },
  { id: "night", label: "Quét đêm", className: "filter-night" },
  { id: "ndvi", label: "Phủ xanh (NDVI)", className: "filter-ndvi" }
];

export const CATEGORIES = [
  { id: "all", label: "Tất cả" },
  { id: "urban", label: "Đô thị" },
  { id: "river", label: "Sông rạch" },
  { id: "infra", label: "Hạ tầng" },
  { id: "culture", label: "Văn hóa" },
  { id: "eco", label: "Sinh thái" },
  { id: "pins", label: "Ghim" }
];

export const POI_CATEGORIES = [
  {
    id: "food",
    icon: "☕",
    label: "Ăn uống & Cafe",
    color: "#f97316",
    filter: '["amenity"~"^(cafe|restaurant|fast_food)$"]'
  },
  {
    id: "fuel",
    icon: "⛽",
    label: "Cây xăng",
    color: "#ef4444",
    filter: '["amenity"="fuel"]'
  },
  {
    id: "bank",
    icon: "🏧",
    label: "ATM / Ngân hàng",
    color: "#22c55e",
    filter: '["amenity"~"^(atm|bank)$"]'
  },
  {
    id: "health",
    icon: "💊",
    label: "Y tế / Nhà thuốc",
    color: "#ec4899",
    filter: '["amenity"~"^(pharmacy|hospital|clinic)$"]'
  },
  {
    id: "hotel",
    icon: "🏨",
    label: "Khách sạn",
    color: "#a855f7",
    filter: '["tourism"~"^(hotel|guest_house|motel)$"]'
  },
  {
    id: "school",
    icon: "🎓",
    label: "Trường học",
    color: "#eab308",
    filter: '["amenity"~"^(school|college|university)$"]'
  }
];

export const LANDMARKS = [
  {
    id: "overview",
    category: "urban",
    icon: "🛰️",
    shortName: "Toàn cảnh TP",
    name: "Toàn cảnh Thành phố Cà Mau",
    tag: "TRUNG TÂM ĐÔ THỊ",
    lat: 9.1775,
    lng: 105.1545,
    zoom: 14,
    closeZoom: 16,
    desc: "Đô thị trung tâm cực Nam Tổ quốc, nổi bật với mạng lưới sông rạch giao nhau giữa sông Gành Hào, kênh Quản Lộ – Phụng Hiệp và các khu đô thị mới."
  },
  {
    id: "ganh-hao",
    category: "river",
    icon: "🌉",
    shortName: "Sông Gành Hào",
    name: "Cầu & Ngã ba Sông Gành Hào",
    tag: "HUYẾT MẠCH SÔNG NƯỚC",
    lat: 9.1748,
    lng: 105.1489,
    zoom: 16,
    closeZoom: 18,
    desc: "Dòng sông biểu tượng chảy xuyên lòng TP. Cà Mau, nối giao thương đường thủy tấp nập từ các phường trung tâm thẳng ra cửa biển Đông."
  },
  {
    id: "cho-camau",
    category: "urban",
    icon: "🏪",
    shortName: "Chợ Cà Mau",
    name: "Khu Chợ Cà Mau & Bờ Kè",
    tag: "THƯƠNG MẠI TRUNG TÂM",
    lat: 9.1781,
    lng: 105.1496,
    zoom: 17,
    closeZoom: 19,
    desc: "Khu chợ trung tâm sầm uất nằm sát ngã ba sông Phường 7, nổi bật với cấu trúc phố thị ven sông và các bến tàu đặc trưng miền Tây."
  },
  {
    id: "airport",
    category: "infra",
    icon: "✈️",
    shortName: "Sân bay Cà Mau",
    name: "Cảng Hàng không Cà Mau (CAH)",
    tag: "HẠ TẦNG HÀNG KHÔNG",
    lat: 9.1757,
    lng: 105.1794,
    zoom: 16,
    closeZoom: 18,
    desc: "Nằm tại Phường 6 phía Đông thành phố với đường băng thẳng hướng Đông–Tây cực dễ nhận diện từ vệ tinh. Thử đo chiều dài đường băng bằng công cụ Đo!"
  },
  {
    id: "hung-vuong",
    category: "urban",
    icon: "🏛️",
    shortName: "CV Hùng Vương",
    name: "Quảng trường & Công viên Hùng Vương",
    tag: "KHÔNG GIAN CÔNG CỘNG",
    lat: 9.1788,
    lng: 105.1578,
    zoom: 16,
    closeZoom: 18,
    desc: "Trục quảng trường và không gian đô thị hiện đại trải dọc đại lộ Trần Hưng Đạo – Hùng Vương, nơi diễn ra các sự kiện lớn của tỉnh."
  },
  {
    id: "vuon-chim",
    category: "eco",
    icon: "🌿",
    shortName: "Vườn Chim 19/5",
    name: "Công viên Văn hóa & Vườn Chim Cà Mau",
    tag: "LÁ PHỔI XANH ĐÔ THỊ",
    lat: 9.1869,
    lng: 105.1462,
    zoom: 16,
    closeZoom: 18,
    desc: "Mảng rừng sinh thái tự nhiên hiếm có nằm ngay giữa lòng TP. Cà Mau (Phường 1), nơi trú ngụ của hàng nghìn cá thể cò, vạc, diệc."
  },
  {
    id: "monivongsa",
    category: "culture",
    icon: "🛕",
    shortName: "Chùa Monivongsa",
    name: "Chùa Monivongsa Bopharam",
    tag: "KIẾN TRÚC KHMER",
    lat: 9.1830,
    lng: 105.1484,
    zoom: 17,
    closeZoom: 19,
    desc: "Ngôi chùa Khmer nổi tiếng nhất TP. Cà Mau với kiến trúc mái tháp vàng rực rỡ nổi bật giữa khu dân cư Phường 1."
  },
  {
    id: "chua-ba",
    category: "culture",
    icon: "🏮",
    shortName: "Chùa Bà Thiên Hậu",
    name: "Chùa Bà Thiên Hậu (Phường 2)",
    tag: "DI TÍCH VĂN HÓA",
    lat: 9.1753,
    lng: 105.1506,
    zoom: 18,
    closeZoom: 19,
    desc: "Ngôi chùa cổ kính hơn 130 năm tuổi tọa lạc gần trung tâm Phường 2, mang đậm dấu ấn văn hóa cộng đồng người Hoa tại Cà Mau."
  },
  {
    id: "hospital",
    category: "infra",
    icon: "🏥",
    shortName: "BV Đa khoa CM",
    name: "Bệnh viện Đa khoa Tỉnh Cà Mau",
    tag: "Y TẾ TUYẾN TỈNH",
    lat: 9.1852,
    lng: 105.1665,
    zoom: 16,
    closeZoom: 18,
    desc: "Khu tổ hợp y tế quy mô lớn nằm ở khu vực phía Đông Bắc trung tâm thành phố với hệ thống tòa nhà đồng bộ dễ quan sát từ trên cao."
  },
  {
    id: "khi-dien-dam",
    category: "infra",
    icon: "⚡",
    shortName: "Khí – Điện – Đạm",
    name: "Cụm Khí – Điện – Đạm Cà Mau",
    tag: "CÔNG NGHIỆP TRỌNG ĐIỂM",
    lat: 9.2475,
    lng: 105.0558,
    zoom: 15,
    closeZoom: 17,
    desc: "Tổ hợp năng lượng và phân đạm quy mô quốc gia phía Tây Bắc TP. Cà Mau, có kiến trúc nhà máy cực kỳ ấn tượng nhìn từ quỹ đạo."
  },
  {
    id: "u-minh-ha",
    category: "eco",
    icon: "🌲",
    shortName: "Rừng U Minh Hạ",
    name: "Vườn Quốc gia U Minh Hạ",
    tag: "SINH QUYỂN RỪNG TRÀM",
    lat: 9.2725,
    lng: 104.9502,
    zoom: 12,
    closeZoom: 14,
    desc: "Bạt ngàn rừng tràm trên đất than bùn cùng hệ thống kênh dẫn thẳng tắp — hãy bật quang phổ 'Phủ xanh (NDVI)' để ngắm rõ nhất."
  },
  {
    id: "dat-mui",
    category: "river",
    icon: "🧭",
    shortName: "Mũi Cà Mau",
    name: "Đất Mũi – Cực Nam Tổ Quốc",
    tag: "MỞ RỘNG TOÀN TỈNH",
    lat: 8.6003,
    lng: 104.7165,
    zoom: 12,
    closeZoom: 15,
    desc: "Mũi đất phù sa lấn biển ở cực Nam Việt Nam, nơi duy nhất trên đất liền ngắm được mặt trời mọc ở biển Đông và lặn ở biển Tây."
  }
];

export const CAMAU_CORRIDORS = [
  {
    name: "Sông Gành Hào",
    color: "#38bdf8",
    weight: 4,
    dashArray: null,
    coords: [
      [9.1778, 105.1476],
      [9.1748, 105.1489],
      [9.1672, 105.1542],
      [9.1565, 105.1640],
      [9.1460, 105.1770],
      [9.1365, 105.1930]
    ]
  },
  {
    name: "Kênh Quản Lộ – Phụng Hiệp",
    color: "#22d3ee",
    weight: 3.5,
    dashArray: "6 5",
    coords: [
      [9.1782, 105.1490],
      [9.1885, 105.1610],
      [9.2050, 105.1795],
      [9.2270, 105.2035]
    ]
  },
  {
    name: "Quốc lộ 1A (Xuyên tâm)",
    color: "#fb923c",
    weight: 3.5,
    dashArray: null,
    coords: [
      [9.2060, 105.2180],
      [9.1860, 105.1820],
      [9.1785, 105.1600],
      [9.1705, 105.1465],
      [9.1420, 105.1345],
      [9.1100, 105.1180]
    ]
  },
  {
    name: "Quốc lộ 63 (Đi U Minh)",
    color: "#facc15",
    weight: 3,
    dashArray: null,
    coords: [
      [9.1790, 105.1495],
      [9.1930, 105.1355],
      [9.2140, 105.1170],
      [9.2360, 105.0980]
    ]
  },
  {
    name: "Vành đai Hành lang ven biển",
    color: "#a78bfa",
    weight: 3,
    dashArray: "8 6",
    coords: [
      [9.1985, 105.1120],
      [9.2010, 105.1460],
      [9.1960, 105.1760],
      [9.1820, 105.1965]
    ]
  }
];

export const CAMAU_URBAN_RING = [
  [9.2025, 105.1280],
  [9.2050, 105.1640],
  [9.1940, 105.1945],
  [9.1665, 105.1935],
  [9.1520, 105.1620],
  [9.1565, 105.1300],
  [9.1790, 105.1190]
];

export function describeWeatherCode(code) {
  if (code === 0) return "Trời quang";
  if (code <= 3) return "Có mây";
  if (code <= 48) return "Sương mù nhẹ";
  if (code <= 67) return "Có mưa";
  if (code <= 82) return "Mưa rào";
  if (code >= 95) return "Dông nhiệt đới";
  return "Ổn định";
}

export function weatherEmoji(code) {
  if (code === 0) return "☀️";
  if (code <= 2) return "⛅";
  if (code <= 3) return "☁️";
  if (code <= 48) return "🌫️";
  if (code <= 67) return "🌧️";
  if (code <= 82) return "🌦️";
  if (code >= 95) return "⛈️";
  return "🌤️";
}

export function windDirectionText(deg) {
  const dirs = ["Bắc", "Đông Bắc", "Đông", "Đông Nam", "Nam", "Tây Nam", "Tây", "Tây Bắc"];
  return dirs[Math.round(((deg % 360) / 45)) % 8];
}

export function uvLevelText(uv) {
  if (uv < 3) return "Thấp";
  if (uv < 6) return "Trung bình";
  if (uv < 8) return "Cao";
  if (uv < 11) return "Rất cao";
  return "Cực cao";
}

export function formatDMS(lat, lng) {
  const toPart = (val, pos, neg) => {
    const dir = val >= 0 ? pos : neg;
    const abs = Math.abs(val);
    const d = Math.floor(abs);
    const mFloat = (abs - d) * 60;
    const m = Math.floor(mFloat);
    const s = ((mFloat - m) * 60).toFixed(1);
    return `${d}°${String(m).padStart(2, "0")}'${s}"${dir}`;
  };
  return `${toPart(lat, "N", "S")} ${toPart(lng, "E", "W")}`;
}
