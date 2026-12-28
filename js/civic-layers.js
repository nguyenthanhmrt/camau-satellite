export const CIVIC_GROUPS = [
  {
    id: "police",
    name: "Công an & PCCC",
    short: "Công an",
    icon: "🚔",
    color: "#2563eb",
    osmFilter: '["amenity"~"^(police|fire_station)$"]'
  },
  {
    id: "ubnd",
    name: "UBND & Hành chính",
    short: "UBND",
    icon: "🏛️",
    color: "#dc2626",
    osmFilter: '["amenity"="townhall"]'
  },
  {
    id: "justice",
    name: "Tòa án & Sở ngành",
    short: "Tòa án/Sở",
    icon: "⚖️",
    color: "#7c3aed",
    osmFilter: '["amenity"="courthouse"]'
  },
  {
    id: "health",
    name: "Bệnh viện & Y tế",
    short: "Y tế",
    icon: "🏥",
    color: "#ec4899",
    osmFilter: '["amenity"~"^(hospital|clinic)$"]'
  },
  {
    id: "edu",
    name: "Trường học trọng điểm",
    short: "Trường học",
    icon: "🎓",
    color: "#d97706",
    osmFilter: '["amenity"~"^(school|college|university)$"]'
  },
  {
    id: "utility",
    name: "Điện lực, Thuế, Bưu điện",
    short: "Tiện ích công",
    icon: "⚡",
    color: "#059669",
    osmFilter: '["amenity"~"^(post_office|bank)$"]'
  }
];

export function getCivicGroup(id) {
  return CIVIC_GROUPS.find((g) => g.id === id) || CIVIC_GROUPS[0];
}

/* Danh sách trụ sở cơ quan hành chính & công cộng trọng điểm TP. Cà Mau (hiển thị tức thì) */
export const CAMAU_CIVIC_PLACES = [
  /* ----- CÔNG AN & PCCC ----- */
  {
    id: "civ_catinh",
    groupId: "police",
    name: "Công an Tỉnh Cà Mau",
    address: "47 Bùi Thị Trường, Phường 5, TP. Cà Mau",
    phone: "02903831217",
    hotline: "113",
    lat: 9.18115,
    lng: 105.15365,
    desc: "Trụ sở Công an tỉnh Cà Mau — tiếp nhận tin báo an ninh trật tự, quản lý hành chính & xuất nhập cảnh."
  },
  {
    id: "civ_catp",
    groupId: "police",
    name: "Công an Thành phố Cà Mau",
    address: "118 Mậu Thân, Phường 9 / An Xuyên, TP. Cà Mau",
    phone: "02903831113",
    hotline: "113",
    lat: 9.207993,
    lng: 105.149144,
    desc: "Trụ sở Công an TP. Cà Mau — giải quyết thủ tục CCCD/VNeID, hộ khẩu, trật tự đô thị nội ô."
  },
  {
    id: "civ_pccc",
    groupId: "police",
    name: "Phòng Cảnh sát PCCC & CNCH Cà Mau",
    address: "Khu vực Trần Hưng Đạo, TP. Cà Mau",
    phone: "114",
    hotline: "114",
    lat: 9.1839,
    lng: 105.1632,
    desc: "Lực lượng Phòng cháy chữa cháy và Cứu nạn cứu hộ tỉnh Cà Mau — Đường dây nóng khẩn cấp 114."
  },
  {
    id: "civ_csgt",
    groupId: "police",
    name: "Phòng Cảnh sát Giao thông (PC08)",
    address: "Quốc lộ 1A, khu vực cửa ngõ TP. Cà Mau",
    phone: "02903831115",
    hotline: "113",
    lat: 9.1904,
    lng: 105.1798,
    desc: "Trụ sở Phòng CSGT Công an tỉnh — đăng ký xe cơ giới, xử lý vi phạm và bảo đảm trật tự giao thông."
  },
  {
    id: "civ_bv_ca",
    groupId: "police",
    name: "Bệnh viện Công an Tỉnh Cà Mau",
    address: "Bùi Thị Trường, Phường 5, TP. Cà Mau",
    phone: "02903831217",
    lat: 9.181527,
    lng: 105.153147,
    desc: "Cơ sở y tế trực thuộc Công an tỉnh Cà Mau tại đường Bùi Thị Trường."
  },
  {
    id: "civ_cap1",
    groupId: "police",
    name: "Công an Phường 1",
    address: "Khu vực Ngô Quyền – Lý Văn Lâm, Phường 1",
    phone: "113",
    lat: 9.1846,
    lng: 105.1469,
    desc: "Trụ sở Công an Phường 1, trực ban an ninh trật tự và hỗ trợ cư trú 24/7."
  },
  {
    id: "civ_cap5",
    groupId: "police",
    name: "Công an Phường 5",
    address: "Khu vực Trần Hưng Đạo, Phường 5",
    phone: "113",
    lat: 9.1802,
    lng: 105.1588,
    desc: "Trụ sở Công an Phường 5, trung tâm khu đô thị phía Đông nội ô TP. Cà Mau."
  },
  {
    id: "civ_cap7",
    groupId: "police",
    name: "Công an Phường 7",
    address: "Khu vực Chợ Cà Mau, Phường 7",
    phone: "113",
    lat: 9.1774,
    lng: 105.1471,
    desc: "Trụ sở Công an Phường 7, phụ trách khu vực Chợ Cà Mau và ngã ba sông Gành Hào."
  },

  /* ----- UBND & HÀNH CHÍNH CÔNG ----- */
  {
    id: "civ_ubnd_tinh",
    groupId: "ubnd",
    name: "UBND Tỉnh Cà Mau",
    address: "Số 02 Hùng Vương, Phường 5, TP. Cà Mau",
    phone: "02903831352",
    lat: 9.176084,
    lng: 105.151868,
    desc: "Trụ sở Ủy ban nhân dân tỉnh Cà Mau — cơ quan hành chính nhà nước cao nhất của tỉnh."
  },
  {
    id: "civ_ubnd_tp",
    groupId: "ubnd",
    name: "UBND Thành phố Cà Mau",
    address: "77 Ngô Quyền, Phường 9 / Trung tâm TP. Cà Mau",
    phone: "02903831456",
    lat: 9.178322,
    lng: 105.147968,
    desc: "Trụ sở Ủy ban nhân dân Thành phố Cà Mau và bộ phận tiếp công dân, hành chính đô thị."
  },
  {
    id: "civ_tthcc",
    groupId: "ubnd",
    name: "Trung tâm Giải quyết TTHC Tỉnh Cà Mau",
    address: "Tầng 1–2 Tòa nhà Viettel, 298 Trần Hưng Đạo, P.5",
    phone: "02903818181",
    lat: 9.1819,
    lng: 105.1612,
    desc: "Bộ phận Một cửa cấp tỉnh tiếp nhận và trả kết quả thủ tục hành chính công của người dân và doanh nghiệp."
  },
  {
    id: "civ_ubnd_p1",
    groupId: "ubnd",
    name: "UBND Phường 1",
    address: "Đường Ngô Quyền, Phường 1, TP. Cà Mau",
    lat: 9.1842,
    lng: 105.1474,
    desc: "Trụ sở Ủy ban nhân dân Phường 1 — chứng thực, hộ tịch và dịch vụ hành chính cơ sở."
  },
  {
    id: "civ_ubnd_p2",
    groupId: "ubnd",
    name: "UBND Phường 2",
    address: "Khu vực Phan Ngọc Hiển, Phường 2, TP. Cà Mau",
    lat: 9.1759,
    lng: 105.1502,
    desc: "Trụ sở Ủy ban nhân dân Phường 2, ngay trung tâm nội ô TP. Cà Mau."
  },
  {
    id: "civ_ubnd_p5",
    groupId: "ubnd",
    name: "UBND Phường 5",
    address: "Đường Trần Hưng Đạo, Phường 5, TP. Cà Mau",
    lat: 9.1795,
    lng: 105.1596,
    desc: "Trụ sở Ủy ban nhân dân Phường 5, khu vực trung tâm hành chính mới."
  },
  {
    id: "civ_ubnd_p6",
    groupId: "ubnd",
    name: "UBND Phường 6",
    address: "Đường Lý Thường Kiệt, Phường 6, TP. Cà Mau",
    lat: 9.1746,
    lng: 105.1715,
    desc: "Trụ sở Ủy ban nhân dân Phường 6, gần khu vực Sân bay Cà Mau."
  },
  {
    id: "civ_ubnd_p7",
    groupId: "ubnd",
    name: "UBND Phường 7",
    address: "Đường Phan Bội Châu, Phường 7, TP. Cà Mau",
    lat: 9.1779,
    lng: 105.1462,
    desc: "Trụ sở Ủy ban nhân dân Phường 7, khu vực bờ Bắc sông Gành Hào."
  },
  {
    id: "civ_ubnd_p8",
    groupId: "ubnd",
    name: "UBND Phường 8",
    address: "Đường Nguyễn Công Trứ, Phường 8, TP. Cà Mau",
    lat: 9.1684,
    lng: 105.1465,
    desc: "Trụ sở Ủy ban nhân dân Phường 8, khu vực phía Nam sông Gành Hào."
  },
  {
    id: "civ_ubnd_p9",
    groupId: "ubnd",
    name: "UBND Phường 9",
    address: "Đường Nguyễn Trãi, Phường 9, TP. Cà Mau",
    lat: 9.1932,
    lng: 105.1518,
    desc: "Trụ sở Ủy ban nhân dân Phường 9, khu vực phía Bắc trung tâm thành phố."
  },

  /* ----- TÒA ÁN, VIỆN KIỂM SÁT & SỞ NGÀNH ----- */
  {
    id: "civ_toaan",
    groupId: "justice",
    name: "Tòa án Nhân dân Tỉnh Cà Mau",
    address: "Khu hành chính Phường 5, TP. Cà Mau",
    phone: "02903831482",
    lat: 9.1782,
    lng: 105.1564,
    desc: "Trụ sở Tòa án Nhân dân tỉnh Cà Mau tại khu hành chính trung tâm."
  },
  {
    id: "civ_vks",
    groupId: "justice",
    name: "Viện Kiểm sát Nhân dân Tỉnh Cà Mau",
    address: "Đường Hùng Vương, Phường 5, TP. Cà Mau",
    phone: "02903831325",
    lat: 9.1771,
    lng: 105.1553,
    desc: "Trụ sở Viện Kiểm sát Nhân dân tỉnh Cà Mau."
  },
  {
    id: "civ_khobac",
    groupId: "justice",
    name: "Kho bạc Nhà nước Cà Mau",
    address: "Đường An Dương Vương, Phường 7, TP. Cà Mau",
    lat: 9.1789,
    lng: 105.1519,
    desc: "Kho bạc Nhà nước khu vực tỉnh Cà Mau."
  },

  /* ----- BỆNH VIỆN & Y TẾ ----- */
  {
    id: "civ_bvdk",
    groupId: "health",
    name: "Bệnh viện Đa khoa Tỉnh Cà Mau",
    address: "16 Hải Thượng Lãn Ông, Khóm 6, TP. Cà Mau",
    phone: "02903831015",
    hotline: "115",
    lat: 9.171128,
    lng: 105.160775,
    desc: "Bệnh viện Đa khoa tuyến tỉnh quy mô lớn nhất Cà Mau — Cấp cứu 24/7."
  },
  {
    id: "civ_bvsannhi",
    groupId: "health",
    name: "Bệnh viện Sản – Nhi Cà Mau",
    address: "85 Lý Thường Kiệt, Khóm 4, TP. Cà Mau",
    phone: "02903567567",
    lat: 9.174438,
    lng: 105.155104,
    desc: "Bệnh viện chuyên khoa Sản và Nhi tuyến tỉnh Cà Mau."
  },
  {
    id: "civ_bvhoanmy",
    groupId: "health",
    name: "Bệnh viện Đa khoa Hoàn Mỹ Minh Hải",
    address: "09 Lạc Long Quân, Phường 7, TP. Cà Mau",
    phone: "02903575859",
    lat: 9.174499,
    lng: 105.151203,
    desc: "Bệnh viện đa khoa tư nhân quy mô lớn ngay trung tâm TP. Cà Mau."
  },
  {
    id: "civ_bvmedic",
    groupId: "health",
    name: "Bệnh viện MEDIC Cà Mau",
    address: "320 Trần Hưng Đạo, TP. Cà Mau",
    phone: "02903826060",
    lat: 9.188887,
    lng: 105.171748,
    desc: "Bệnh viện Đa khoa MEDIC Cà Mau trên trục đại lộ Trần Hưng Đạo."
  },
  {
    id: "civ_bvkhuvuc",
    groupId: "health",
    name: "Bệnh viện Đa khoa Khu vực Cà Mau",
    address: "Đường Lý Thái Tôn, TP. Cà Mau",
    lat: 9.1805,
    lng: 105.145586,
    desc: "Cơ sở khám chữa bệnh khu vực nội ô phía Tây TP. Cà Mau."
  },

  /* ----- TRƯỜNG HỌC TRỌNG ĐIỂM ----- */
  {
    id: "civ_pnh",
    groupId: "edu",
    name: "THPT Chuyên Phan Ngọc Hiển",
    address: "Đường Nguyễn Cư Trinh, TP. Cà Mau",
    lat: 9.196273,
    lng: 105.132994,
    desc: "Trường Trung học phổ thông chuyên trọng điểm của tỉnh Cà Mau."
  },
  {
    id: "civ_cdcm",
    groupId: "edu",
    name: "Trường Cao đẳng Cà Mau",
    address: "126 Đường 3 Tháng 2, Phường 5, TP. Cà Mau",
    lat: 9.181281,
    lng: 105.164385,
    desc: "Cơ sở đào tạo cao đẳng trọng điểm của tỉnh Cà Mau."
  },
  {
    id: "civ_thhv",
    groupId: "edu",
    name: "Trường Tiểu học Hùng Vương",
    address: "Đường Hùng Vương, Phường 5, TP. Cà Mau",
    lat: 9.181405,
    lng: 105.154487,
    desc: "Trường tiểu học trung tâm trên đường Hùng Vương."
  },

  /* ----- ĐIỆN LỰC, THUẾ, BƯU ĐIỆN ----- */
  {
    id: "civ_buudien",
    groupId: "utility",
    name: "Bưu điện Tỉnh Cà Mau",
    address: "03 Lưu Tấn Tài, Phường 5, TP. Cà Mau",
    phone: "02903831400",
    lat: 9.1766,
    lng: 105.1511,
    desc: "Bưu điện trung tâm tỉnh Cà Mau — chuyển phát, bưu chính công ích và dịch vụ hành chính."
  },
  {
    id: "civ_dienluc",
    groupId: "utility",
    name: "Công ty Điện lực Cà Mau",
    address: "Trần Hưng Đạo, Phường 5, TP. Cà Mau",
    phone: "19001006",
    lat: 9.1825,
    lng: 105.1605,
    desc: "Tổng đài CSKH Điện lực miền Nam 19001006 — giao dịch cấp điện và báo sự cố."
  },
  {
    id: "civ_thue",
    groupId: "utility",
    name: "Cục Thuế Tỉnh Cà Mau",
    address: "Đường Hùng Vương, Phường 5, TP. Cà Mau",
    phone: "02903831490",
    lat: 9.1778,
    lng: 105.1572,
    desc: "Cơ quan quản lý thuế tỉnh Cà Mau — hỗ trợ kê khai, mã số thuế và hóa đơn điện tử."
  }
];

/* Quét bổ sung các cơ quan (Công an, UBND, Y tế, Trường học...) từ OpenStreetMap quanh vùng đang xem */
export async function fetchOsmCivicExtras(center, activeGroupIds, radiusMeters = 4500) {
  const groups = CIVIC_GROUPS.filter((g) => activeGroupIds.includes(g.id));
  if (!groups.length) return [];

  const clauses = groups
    .map((g) => `nwr${g.osmFilter}(around:${radiusMeters},${center.lat.toFixed(5)},${center.lng.toFixed(5)});`)
    .join("");
  const query = `[out:json][timeout:12];(${clauses});out center 60;`;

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
        elements = (await res.json()).elements || [];
        break;
      }
    } catch {}
  }
  if (!elements) return null;

  return elements
    .map((el) => {
      const lat = el.lat ?? el.center?.lat;
      const lng = el.lon ?? el.center?.lon;
      if (typeof lat !== "number" || typeof lng !== "number") return null;
      const t = el.tags || {};
      const name = t.name || t["name:vi"];
      if (!name) return null;
      const am = t.amenity || "";
      let groupId = "ubnd";
      if (am === "police" || am === "fire_station") groupId = "police";
      else if (am === "townhall") groupId = "ubnd";
      else if (am === "courthouse") groupId = "justice";
      else if (am === "hospital" || am === "clinic") groupId = "health";
      else if (["school", "college", "university"].includes(am)) groupId = "edu";
      else if (am === "post_office" || am === "bank") groupId = "utility";

      const addr = [t["addr:housenumber"], t["addr:street"], t["addr:suburb"]].filter(Boolean).join(" ");
      return {
        id: `civ_osm_${el.id}`,
        groupId,
        name,
        address: addr || "Dữ liệu OpenStreetMap",
        phone: t.phone || t["contact:phone"] || "",
        lat,
        lng,
        desc: addr ? `Địa chỉ: ${addr} (Quét bổ sung từ OpenStreetMap).` : "Cơ quan / công trình công cộng quét trực tiếp từ OpenStreetMap.",
        isOsmExtra: true
      };
    })
    .filter(Boolean);
}
