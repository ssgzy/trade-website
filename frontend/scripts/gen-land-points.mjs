// 构建期一次性脚本：对全精度世界陆地 GeoJSON 做经纬网格 point-in-polygon，
// 预生成"陆地点云"坐标数组 → data/land-points.json（运行时直接加载，零 h3、零联网）。
//
// 用法：node scripts/gen-land-points.mjs <input-geojson> [latStepDeg]
// 默认从 /tmp/world.geojson 读取 Natural Earth 110m（全精度）。
import fs from "node:fs";

const INPUT = process.argv[2] || "/tmp/world.geojson";
const LAT_STEP = parseFloat(process.argv[3] || "1.6");

const geo = JSON.parse(fs.readFileSync(INPUT, "utf8"));

// 收集陆地多边形（每个 polygon = [outerRing, ...holes]，ring = [[lng,lat],...]），
// 排除南极洲，并为每个 polygon 预存 bbox 以加速。
const polys = [];
for (const f of geo.features) {
  if (f.properties?.NAME === "Antarctica") continue;
  const g = f.geometry;
  const groups =
    g.type === "Polygon"
      ? [g.coordinates]
      : g.type === "MultiPolygon"
        ? g.coordinates
        : [];
  for (const poly of groups) {
    let minX = 180,
      minY = 90,
      maxX = -180,
      maxY = -90;
    for (const [x, y] of poly[0]) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    polys.push({ poly, minX, minY, maxX, maxY });
  }
}

// 射线法：点是否在单个环内
function inRing(x, y, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0],
      yi = ring[i][1];
    const xj = ring[j][0],
      yj = ring[j][1];
    const hit =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (hit) inside = !inside;
  }
  return inside;
}

// 在外环内且不在任何洞内
function inPoly(x, y, entry) {
  if (x < entry.minX || x > entry.maxX || y < entry.minY || y > entry.maxY)
    return false;
  const rings = entry.poly;
  if (!inRing(x, y, rings[0])) return false;
  for (let h = 1; h < rings.length; h++) if (inRing(x, y, rings[h])) return false;
  return true;
}

function isLand(lng, lat) {
  for (const entry of polys) if (inPoly(lng, lat, entry)) return true;
  return false;
}

// 经纬网格：纬度等步长；经度步长按 cos(lat) 调整，使球面分布更均匀
const points = [];
const LAT_MIN = -58,
  LAT_MAX = 80;
for (let lat = LAT_MIN; lat <= LAT_MAX; lat += LAT_STEP) {
  const c = Math.max(Math.cos((lat * Math.PI) / 180), 0.15);
  const lngStep = LAT_STEP / c;
  for (let lng = -180; lng < 180; lng += lngStep) {
    if (isLand(lng, lat)) {
      points.push([Math.round(lat * 100) / 100, Math.round(lng * 100) / 100]);
    }
  }
}

fs.writeFileSync(
  "data/land-points.json",
  JSON.stringify({ step: LAT_STEP, points }),
);
console.log(
  `land points: ${points.length}, bytes: ${fs.statSync("data/land-points.json").size}`,
);
