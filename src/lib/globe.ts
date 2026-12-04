// Địa cầu chấm điểm cho hero trang chủ: chiếu trực giao (orthographic) nhìn vào vùng
// Việt Nam – Australia. Đất liền là các đa giác kinh/vĩ độ vẽ tay ở mức thô, đủ cho lưới chấm
// cách nhau ~1,5°; không dùng dữ liệu ngoài. Kinh độ viết trong khoảng 0–360 (190 = 170°T).
// Mọi phép tính chạy lúc build, kết quả cố định ở mọi lần build.

type LonLat = [number, number];

const D2R = Math.PI / 180;

/** Lục địa Á (phần nhìn thấy), đi theo bờ biển từ Biển Đỏ sang Bering rồi vòng về theo bờ Bắc Băng Dương. */
const ASIA: LonLat[] = [
  [43.3, 12.7], [45, 12.8], [48.7, 14], [52.2, 16], [55, 17.3], [57.8, 19], [59.8, 22.5], [58.6, 23.6],
  [56.6, 24.5], [56.4, 26.3], [55.2, 25.3], [54, 24.2], [51.6, 24.3], [51.3, 26.1], [50.6, 25.2], [50.1, 26.6],
  [48.6, 28.4], [48, 29.6], [48.9, 30.3], [50.8, 29], [52.6, 27.4], [54.6, 26.6], [56.3, 27.1], [57.2, 25.6],
  [61.5, 25.1], [64.5, 25.2], [66.7, 24.9], [67.5, 23.9], [68.9, 22.3], [70.4, 20.9], [72.2, 21.6], [72.6, 22.2],
  [72.8, 21.1], [72.8, 19], [73.3, 16.5], [74.2, 14.5], [74.8, 12.9], [75.8, 11.2], [76.3, 9.9], [77.5, 8.1],
  [78.2, 8.9], [79.2, 9.3], [79.8, 10.3], [79.9, 12], [80.3, 13.1], [80.1, 15.2], [81.2, 16.2], [82.3, 16.9],
  [83.3, 17.7], [84.9, 19.3], [86.9, 20.8], [87.2, 21.5], [88.3, 21.7], [90.5, 22], [91.8, 22.3], [92.3, 20.8],
  [93.3, 19.8], [94.3, 18.3], [94.4, 16], [95.3, 15.8], [96.2, 16.3], [96.9, 17], [97.6, 16.5], [97.7, 15],
  [98.1, 14.1], [98.6, 12], [98.6, 10], [98.2, 8.5], [98.3, 7.9], [99, 7.8], [99.7, 6.9], [100.3, 5.4],
  [100.6, 4.2], [101.4, 3], [102.2, 2.2], [103.5, 1.3], [104.3, 1.4], [103.8, 2.4], [103.4, 3.8], [103.4, 4.8],
  [103.1, 5.3], [102.2, 6.2], [101.3, 6.9], [100.6, 7.2], [100, 8.4], [99.3, 9.1], [99.2, 10.5], [99.8, 11.8],
  [100, 13.1], [100.5, 13.5], [101, 13.3], [100.9, 12.6], [101.7, 12.7], [102.5, 12.2], [103, 11.6], [103.5, 10.6],
  [104.5, 10.4], [104.9, 9.8], [104.8, 8.6], [105.7, 9.2], [106.7, 9.9], [107.1, 10.3], [108.1, 10.9], [109, 11.6],
  [109.2, 12.2], [109.46, 12.9], [109.2, 13.8], [108.9, 15.1], [108.2, 16.1], [107.7, 16.6], [106.6, 17.5],
  [106.1, 18.3], [105.7, 18.7], [105.9, 19.8], [106.5, 20.2], [107.1, 20.9], [108, 21.5], [109.1, 21.5],
  [109.7, 21], [110.2, 20.3], [110.5, 21], [111.8, 21.6], [113.5, 22.2], [114.3, 22.4], [116.7, 23.3],
  [118.1, 24.5], [119.6, 25.9], [120.7, 28], [121.9, 29.9], [121.9, 31.2], [120.9, 32.6], [119.2, 34.8],
  [120.3, 36], [122.5, 37], [121.4, 37.6], [119, 37.3], [117.7, 38.9], [119.5, 39.9], [121.6, 40.8], [121.6, 38.9],
  [124.3, 39.9], [125.3, 38.6], [124.7, 38.1], [126.6, 37.4], [126.4, 34.6], [127.7, 34.7], [129.1, 35.1],
  [129.4, 36], [129.3, 37.1], [128.4, 38.6], [127.5, 39.5], [129.5, 40.8], [130.7, 42.3], [132.9, 42.8],
  [135.5, 44.5], [138.5, 47], [140.5, 50], [141.4, 53], [137.5, 54], [139.5, 57], [143, 59.3], [150.8, 59.5],
  [156, 61.5], [160, 61], [163, 62.3], [159.5, 58.5], [155.8, 56], [156, 53], [156.7, 51], [158.6, 53],
  [160.2, 54.5], [162.5, 56.2], [163.3, 58], [165, 60], [170.5, 60], [174, 61.8], [179.5, 62.5], [177.5, 64.7],
  [187, 64.5], [190.3, 66.1], [185, 67.5], [180, 69], [170, 70], [160, 69.7], [150, 71.5], [140, 72.5],
  [130, 71], [127, 73.5], [113, 73.7], [105, 77.7], [98, 76], [88, 75.3], [80, 72.5], [70, 73], [68, 68.7],
  [60, 69], [54, 68.3], [44, 66.5], [40, 64.5], [38, 60], [36, 36.5], [35.5, 33], [34.5, 31], [35, 29.5],
  [38, 24], [39.2, 21.5], [41.5, 17], [42.8, 14.5],
];

const AUSTRALIA: LonLat[] = [
  [142.5, -10.7], [143.6, -14.2], [145.4, -15], [145.8, -16.9], [146.8, -19.3], [149.2, -21.1], [150.8, -23.2],
  [152.9, -25.3], [153.1, -27.5], [153.6, -28.6], [152.9, -31.4], [151.3, -33.9], [150.2, -36.2], [150, -37.5],
  [147.6, -38], [146.4, -39.1], [144.9, -38], [143.5, -38.8], [141.6, -38.3], [139.7, -37.1], [139.2, -35.6],
  [138.5, -35], [138, -33.2], [137.8, -32.5], [137, -33.7], [135.9, -34.8], [135.2, -33.8], [134.2, -32.8],
  [133.7, -32.1], [131.2, -31.5], [128.9, -31.7], [126.1, -32.3], [124, -33], [121.9, -33.9], [119.5, -34.4],
  [117.9, -35], [115.1, -34.4], [115.7, -32], [115, -30.5], [114.6, -28.8], [113.7, -26.6], [113.5, -24.9],
  [113.8, -22.6], [114.2, -21.8], [116.7, -20.6], [118.6, -20.3], [121, -19.6], [122.2, -18], [122.9, -16.4],
  [124.5, -16.3], [125.2, -14.7], [126.8, -13.8], [128.1, -15], [129.6, -14.9], [129.7, -13.5], [130.8, -12.4],
  [132.5, -11.2], [135.2, -12.2], [136.8, -12.2], [136, -13.4], [135.5, -15], [137, -15.9], [139.5, -17.5],
  [140.8, -17.5], [141.6, -15], [141.9, -12.6],
];

const LAND: LonLat[][] = [
  ASIA,
  AUSTRALIA,
  // Tasmania
  [[144.7, -40.7], [146.5, -41.1], [148.3, -40.9], [148, -43.2], [146, -43.6], [145.2, -42.2]],
  // Nhật Bản: Honshu, Kyushu, Shikoku, Hokkaido
  [
    [130.9, 34], [132.5, 34.3], [135, 34.6], [135.8, 33.5], [136.9, 34.5], [138.2, 34.6], [139.8, 35],
    [140.9, 35.7], [141, 38.3], [142, 39.6], [141.5, 41.4], [140.3, 41.2], [139.9, 39.9], [139, 38],
    [137.3, 37.5], [136.7, 36.7], [136, 35.7], [134.2, 35.6], [132.6, 35.4], [131, 34.4],
  ],
  [[130.9, 33.9], [131.7, 33.2], [131.5, 31.4], [130.6, 31.1], [130.2, 32.1], [129.7, 32.9], [129.8, 33.5], [130.4, 33.7]],
  [[132.4, 33.5], [133, 34], [134.6, 34.2], [134.3, 33.4], [133, 32.8], [132.5, 33]],
  [
    [140.7, 41.8], [140.3, 42.5], [140.5, 43.3], [141.3, 43.3], [141.7, 45.4], [143, 44.5], [145.3, 44.2],
    [145.6, 43.3], [143.3, 42], [141.5, 42.6], [141, 42],
  ],
  // Sakhalin
  [
    [141.9, 46], [143.4, 46.5], [142.7, 47.5], [143, 49.2], [144.2, 50.5], [143.3, 52.5], [142.7, 54.3],
    [142.1, 53.5], [141.8, 51.5], [142.1, 49], [142, 47.5],
  ],
  // Đài Loan, Hải Nam, Sri Lanka
  [[121, 25], [121.9, 25], [121.6, 24], [120.9, 22], [120.2, 22.8], [120.2, 23.6], [120.7, 24.6]],
  [[108.7, 19.2], [109.6, 20], [110.9, 20], [110.5, 18.7], [109.6, 18.2], [108.7, 18.6]],
  [[79.8, 9.7], [80.9, 9], [81.8, 7.5], [81.2, 6.2], [80.2, 6], [79.8, 7.5]],
  // Sumatra
  [
    [95.3, 5.6], [97.5, 5.2], [98.7, 3.7], [100.4, 2.3], [101.5, 1.7], [103.1, 0.5], [103.8, -0.9], [104.9, -2.3],
    [106, -3], [105.8, -5.8], [104.6, -5.6], [102.3, -3.9], [100.4, -1], [98.8, 1.7], [97, 3.3], [95.4, 5],
  ],
  // Java
  [
    [105.2, -6.8], [106.1, -5.9], [108.6, -6.7], [110.4, -6.9], [111, -6.4], [112.7, -7.2], [114.5, -7.7],
    [114.4, -8.7], [112, -8.3], [109, -7.7], [106.5, -7.4],
  ],
  // Bali → Flores, Timor
  [[114.5, -8.1], [116.7, -8.3], [119, -8.3], [121, -8.4], [123, -8.2], [123, -8.8], [119, -8.9], [116, -8.9], [114.6, -8.7]],
  [[123.5, -10.3], [124.9, -9], [127.3, -8.4], [126.6, -9], [124.5, -10.2]],
  // Borneo
  [
    [109.6, 2], [110.3, 1.6], [111.3, 2.6], [113, 3.2], [114, 4.4], [114.9, 5], [116.1, 6], [116.8, 6.9],
    [118.1, 5.8], [119.2, 5.2], [118.6, 4.5], [117.9, 4.2], [117.6, 3.3], [117.9, 2], [119, 1], [118, 0.8],
    [117.5, -0.5], [116.8, -1.3], [116.5, -2.5], [116.3, -3.7], [114.6, -4.1], [113, -3.2], [111.7, -3],
    [110.2, -2.9], [110, -1.8], [109.2, -0.1], [108.9, 1.2],
  ],
  // Sulawesi
  [
    [119.4, -1], [119.8, 0.6], [120.9, 1.3], [125.2, 1.7], [124.5, 0.4], [120.6, 0.4], [120.4, -0.9],
    [121.3, -0.9], [123.4, -0.7], [123.3, -1.1], [121.6, -1.9], [121.5, -2.7], [122.4, -3.4], [123.2, -4.3],
    [122.6, -5.4], [121.9, -4.8], [121.2, -3.2], [120.9, -2.6], [120.4, -3], [120.4, -5.6], [119.5, -5.6],
    [119.5, -3.5], [118.8, -2.7],
  ],
  // Halmahera, Seram
  [[127.5, 2], [128, 2.1], [128.7, 1.2], [128.8, 0.3], [128, -0.8], [127.7, 0.4]],
  [[128, -2.9], [130.8, -3], [130.8, -3.6], [128.2, -3.5]],
  // Philippines: Luzon, Mindoro, Visayas, Palawan, Mindanao
  [
    [120.3, 16.5], [120.6, 18.5], [122.2, 18.5], [122.3, 16.5], [121.5, 15.5], [121.7, 14.3], [123, 14],
    [124.1, 12.6], [123.6, 12.8], [122.5, 13.6], [121, 13.7], [120.6, 14.4], [120, 15], [119.9, 16.2],
  ],
  [[120.3, 13.4], [121.3, 13.4], [121.5, 12.3], [120.9, 12.2]],
  [
    [122, 11.8], [123.2, 11.5], [124.3, 12.5], [125.3, 12.5], [125.7, 11], [125.2, 10.2], [124, 9.5],
    [123.2, 9.1], [122.5, 9.6], [122, 10.5],
  ],
  [[117.2, 8.3], [117.6, 8.6], [119.3, 10.4], [119.7, 11.4], [119.3, 11.3], [118.5, 10], [117.2, 8.6]],
  [
    [122.1, 6.9], [123, 8.5], [124.2, 8.4], [125.5, 9.8], [126.4, 8.5], [126.5, 6.5], [125.5, 5.6],
    [125.3, 6.5], [124, 6.2], [124, 7.4], [123.3, 7.6],
  ],
  // New Guinea, New Britain
  [
    [131, -0.8], [132.5, -0.4], [134.1, -0.9], [134.3, -2.5], [135.3, -3.3], [137.8, -1.6], [141, -2.6],
    [143.6, -3.6], [145.8, -5.2], [147.6, -6], [147.8, -6.8], [147, -6.8], [148.3, -8.6], [150.6, -10.3],
    [149.5, -10.4], [147.2, -9.5], [146, -8.1], [144.5, -7.6], [143.3, -8.4], [143, -9.2], [141, -9.1],
    [139.5, -8.1], [138, -8.4], [138.9, -7], [138, -5.5], [135.5, -4.4], [133.3, -4], [132.8, -2.9],
    [133.6, -2.5], [132, -2.2], [131, -1.4],
  ],
  [[148.3, -5.6], [150.5, -5.1], [152.2, -4.2], [152.4, -5], [150, -6.3], [148.5, -6.2]],
  // New Zealand: đảo Bắc, đảo Nam
  [
    [172.7, -34.4], [174.3, -35.3], [175.5, -36.5], [178.5, -37.7], [177, -39.5], [175.2, -41.6],
    [174.8, -41.3], [175, -40], [173.8, -39.3], [174.7, -38], [174.5, -36.5], [173, -35],
  ],
  [
    [172.7, -40.5], [174.3, -41.5], [172.8, -43.6], [171, -45], [170.7, -45.9], [168.4, -46.6], [166.5, -46],
    [167.5, -44.5], [168.5, -43.8], [170.5, -43], [171.3, -42.3], [172, -41],
  ],
];

/** Đảo và quần đảo nhỏ hơn mắt lưới: mỗi điểm vẽ một chấm (gồm quần đảo Hoàng Sa và Trường Sa). */
const ISLETS: LonLat[] = [
  [111.7, 16.4], [112.5, 16.8], // Hoàng Sa
  [114.3, 10.4], [113.2, 8.7], [115.6, 9.6], // Trường Sa
  [127.9, 26.5], // Okinawa
  [126.5, 33.4], // Jeju
  [92.8, 12.2], [93, 10.8], // Andaman
  [155.3, -6.2], [157.5, -8], [160, -9.5], // Bougainville, Solomon
  [167, -15.5], [168.3, -17.7], // Vanuatu
  [165.3, -21.3], [166.4, -22], // New Caledonia
  [178, -17.8], // Fiji
];

interface Box {
  poly: LonLat[];
  minLon: number;
  maxLon: number;
  minLat: number;
  maxLat: number;
}

const BOXES: Box[] = LAND.map((poly) => ({
  poly,
  minLon: Math.min(...poly.map((p) => p[0])),
  maxLon: Math.max(...poly.map((p) => p[0])),
  minLat: Math.min(...poly.map((p) => p[1])),
  maxLat: Math.max(...poly.map((p) => p[1])),
}));

function inPolygon(lon: number, lat: number, poly: LonLat[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function isLand(lon: number, lat: number): boolean {
  return BOXES.some(
    (b) => lon >= b.minLon && lon <= b.maxLon && lat >= b.minLat && lat <= b.maxLat && inPolygon(lon, lat, b.poly),
  );
}

export interface GlobeView {
  /** Kích thước khung vẽ (vuông) và bán kính quả cầu, theo đơn vị viewBox. */
  size: number;
  radius: number;
  /** Điểm trên mặt cầu hướng thẳng về người xem. */
  lon0: number;
  lat0: number;
  /** Khoảng cách giữa các chấm, tính bằng độ. */
  step: number;
}

export interface Projected {
  x: number;
  y: number;
  /** 1 ở tâm đĩa, 0 ở rìa; âm là mặt khuất. */
  z: number;
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Dựng địa cầu: đường d cho từng lớp chấm (đậm ở tâm, mờ dần ra rìa), lưới kinh vĩ và hàm chiếu điểm. */
export function buildGlobe(view: GlobeView) {
  const { size, radius, lon0, lat0, step } = view;
  const c = size / 2;
  const s0 = Math.sin(lat0 * D2R);
  const c0 = Math.cos(lat0 * D2R);

  const project = (lon: number, lat: number): Projected => {
    const l = (lon - lon0) * D2R;
    const p = lat * D2R;
    const cp = Math.cos(p);
    const sp = Math.sin(p);
    const cl = Math.cos(l);
    return {
      x: c + radius * cp * Math.sin(l),
      y: c - radius * (c0 * sp - s0 * cp * cl),
      z: s0 * sp + c0 * cp * cl,
    };
  };

  // Các lớp chấm theo độ sâu: [z tối thiểu, …]. Chấm sát rìa bị bỏ (z < 0.1).
  const BANDS = [0.86, 0.68, 0.48, 0.28, 0.1];
  const bands: string[][] = BANDS.map(() => []);
  const dot = (lon: number, lat: number) => {
    const p = project(lon, lat);
    const band = BANDS.findIndex((min) => p.z >= min);
    if (band >= 0) bands[band].push(`M${r1(p.x)} ${r1(p.y)}h.01`);
  };

  // Lưới chấm theo từng vĩ tuyến, hàng lẻ lệch nửa bước. Một chấm là đất liền nếu tâm hoặc
  // một trong bốn điểm lân cận nằm trong đa giác (để đảo và eo đất hẹp không bị sót).
  const near = step * 0.34;
  const rows = Math.round(180 / step);
  for (let i = 0; i < rows; i++) {
    const lat = -90 + (i + 0.5) * (180 / rows);
    const count = Math.max(1, Math.round((360 * Math.cos(lat * D2R)) / step));
    const dLon = near / Math.max(0.2, Math.cos(lat * D2R));
    for (let k = 0; k < count; k++) {
      const lon = ((k + (i % 2) * 0.5) * 360) / count;
      const rel = ((lon - lon0 + 540) % 360) - 180;
      if (Math.abs(rel) > 100) continue;
      if (
        isLand(lon, lat) ||
        isLand(lon + dLon, lat) ||
        isLand(lon - dLon, lat) ||
        isLand(lon, lat + near) ||
        isLand(lon, lat - near)
      )
        dot(lon, lat);
    }
  }
  const islets = ISLETS.map(([lon, lat]) => project(lon, lat))
    .filter((p) => p.z > 0.1)
    .map((p) => `M${r1(p.x)} ${r1(p.y)}h.01`)
    .join('');

  // Lưới kinh vĩ 20°: chỉ vẽ phần ở mặt trước.
  const lines: string[] = [];
  const trace = (points: Projected[]) => {
    let pen = false;
    for (const p of points) {
      if (p.z > 0.02) {
        lines.push(`${pen ? 'L' : 'M'}${r1(p.x)} ${r1(p.y)}`);
        pen = true;
      } else pen = false;
    }
  };
  for (let lon = 0; lon < 360; lon += 20) {
    trace(Array.from({ length: 61 }, (_, k) => project(lon, -90 + k * 3)));
  }
  for (let lat = -80; lat <= 80; lat += 20) {
    trace(Array.from({ length: 121 }, (_, k) => project(k * 3, lat)));
  }

  return { bands: bands.map((b) => b.join('')), islets, graticule: lines.join(''), project, center: c };
}

/** Một đầu cung trên địa cầu; `weight` (số cơ sở) lớn nhất là đầu cung chính. */
export interface ArcEnd {
  name: string;
  lon: number;
  lat: number;
  weight: number;
}

/**
 * Cung nối điểm gốc (Hà Nội) với các thành phố: đường cong bậc hai, độ cong tăng dần theo kinh độ từ tây sang đông
 * (dương = võng về phía đông) để các cung xoè ra như nan quạt. `i` là thứ tự đó, dùng cho độ trễ của hiệu ứng.
 */
export function buildArcs(project: (lon: number, lat: number) => Projected, origin: Projected, ends: ArcEnd[]) {
  const main = ends.reduce((best, end) => (end.weight > best.weight ? end : best), ends[0]);
  return [...ends]
    .sort((a, b) => a.lon - b.lon)
    .map((end, i, sorted) => {
      const bow = sorted.length === 1 ? 0.18 : 0.04 + (0.28 * i) / (sorted.length - 1);
      const p = project(end.lon, end.lat);
      const dx = p.x - origin.x;
      const dy = p.y - origin.y;
      const cx = (origin.x + p.x) / 2 + dy * bow;
      const cy = (origin.y + p.y) / 2 - dx * bow;
      return {
        ...end,
        ...p,
        i,
        main: end === main,
        d: `M${r1(origin.x)} ${r1(origin.y)}Q${r1(cx)} ${r1(cy)} ${r1(p.x)} ${r1(p.y)}`,
      };
    });
}

export interface DotMapView {
  /** Vùng vẽ theo kinh/vĩ độ (kinh độ 0–360 như dữ liệu đất liền). */
  west: number;
  east: number;
  south: number;
  north: number;
  /** Bề ngang khung vẽ theo đơn vị viewBox; bề cao tự tính theo tỉ lệ vùng. */
  width: number;
  /** Khoảng cách giữa các chấm, tính bằng độ vĩ. */
  step: number;
}

/** Bản đồ chấm phẳng cho một vùng (dùng ở mục Cơ sở hợp tác trang chủ): phép chiếu kinh vĩ đều, co ngang theo vĩ độ
 *  giữa vùng để hình dạng ít méo; cùng dữ liệu đất liền và cách lấy chấm với địa cầu hero, luôn có chấm cho các đảo
 *  nhỏ trong `ISLETS` (gồm Hoàng Sa, Trường Sa). */
export function buildDotMap(view: DotMapView) {
  const { west, east, south, north, width, step } = view;
  const k = Math.cos(((north + south) / 2) * D2R);
  const scale = width / ((east - west) * k);
  const height = Math.round((north - south) * scale);
  const project = (lon: number, lat: number) => ({ x: (lon - west) * k * scale, y: (north - lat) * scale });

  // Lưới chấm đều trên màn hình: bước kinh độ giãn theo k; hàng lẻ lệch nửa bước như địa cầu.
  const dLon = step / k;
  const near = step * 0.34;
  const dots: string[] = [];
  for (let i = 0, lat = north - step / 2; lat > south; i++, lat -= step) {
    for (let lon = west + dLon / 2 + ((i % 2) * dLon) / 2; lon < east; lon += dLon) {
      if (
        isLand(lon, lat) ||
        isLand(lon + near / k, lat) ||
        isLand(lon - near / k, lat) ||
        isLand(lon, lat + near) ||
        isLand(lon, lat - near)
      ) {
        const p = project(lon, lat);
        dots.push(`M${r1(p.x)} ${r1(p.y)}h.01`);
      }
    }
  }
  const islets = ISLETS.filter(([lon, lat]) => lon >= west && lon <= east && lat >= south && lat <= north)
    .map(([lon, lat]) => project(lon, lat))
    .map((p) => `M${r1(p.x)} ${r1(p.y)}h.01`)
    .join('');

  return { width, height, dots: dots.join(''), islets, project };
}
