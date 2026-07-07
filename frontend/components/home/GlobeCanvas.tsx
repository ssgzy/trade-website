"use client";

import * as React from "react";
import Globe, { type GlobeInstance } from "globe.gl";
import * as THREE from "three";
import { useLocale, useTranslations } from "next-intl";
import { useAppStore } from "@/lib/store";
import { countries, findCountry, localizedName } from "@/lib/countries";
import type { Country, Locale } from "@/lib/types";
import landData from "@/data/land-points.json";

// 从中国出发的若干贸易弧目标（主弧墨绿/次弧金交替）
const ARC_TARGETS = ["RU", "KZ", "UZ", "AE", "TR", "VN", "PL", "UA", "RS", "ID"];

const CSS = {
  ocean: "#091412",
  oceanEmissive: "#12332f",
  atmosphere: "#55C7B5",
  gold: "#F0D586",
  goldBright: "#FFE8A8",
  goldDeep: "#D8B45F",
  magenta: "#55C7B5",
  magentaBright: "#8EE8D9",
};

const maxMerchants = Math.max(...countries.map((c) => c.merchants));

// ---- 陆地点云颜色：墨绿→金 低饱和按纬度渐变（暗场下保持清晰） ----
function hexToRgb(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const LAND_A = hexToRgb("#5bc7b6");
const LAND_B = hexToRgb("#e0be64");
function landColorRgb(t: number): [number, number, number] {
  return [
    (LAND_A[0] + (LAND_B[0] - LAND_A[0]) * t) / 255,
    (LAND_A[1] + (LAND_B[1] - LAND_A[1]) * t) / 255,
    (LAND_A[2] + (LAND_B[2] - LAND_A[2]) * t) / 255,
  ];
}

function baseNodeColor(c: Country): string {
  if (c.code === "CN") return CSS.gold; // 起点高亮（金）
  return c.role === "supply" || c.role === "both" ? CSS.goldDeep : CSS.magenta;
}
function hoverNodeColor(c: Country): string {
  if (c.code === "CN") return CSS.goldBright;
  return c.role === "supply" || c.role === "both" ? CSS.gold : CSS.magentaBright;
}

// 软圆点 sprite（加性混合 → 轻微辉光）
function makeDotSprite(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.4, "rgba(255,255,255,0.6)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

const LAT_MIN = -58;
const LAT_MAX = 80;

/** 高密点云大陆：单个 THREE.Points（1 draw call），陆地比海洋明显亮。 */
function buildLandCloud(world: GlobeInstance) {
  const pts = landData.points as [number, number][];
  const pos = new Float32Array(pts.length * 3);
  const col = new Float32Array(pts.length * 3);
  for (let i = 0; i < pts.length; i++) {
    const [lat, lng] = pts[i];
    const { x, y, z } = world.getCoords(lat, lng, 0.003);
    pos[i * 3] = x;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = z;
    const t = Math.max(0, Math.min(1, (lat - LAT_MIN) / (LAT_MAX - LAT_MIN)));
    const [r, g, b] = landColorRgb(t);
    col[i * 3] = r;
    col[i * 3 + 1] = g;
    col[i * 3 + 2] = b;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const sprite = makeDotSprite();
  const material = new THREE.PointsMaterial({
    size: 1.45,
    sizeAttenuation: true,
    map: sprite,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    opacity: 0.98,
  });
  const points = new THREE.Points(geometry, material);
  const dispose = () => {
    geometry.dispose();
    material.dispose();
    sprite.dispose();
  };
  return { points, dispose };
}

/** 极淡经纬网格（增强地球体积感）。 */
function buildGraticule(world: GlobeInstance) {
  const verts: number[] = [];
  const push = (lat: number, lng: number) => {
    const { x, y, z } = world.getCoords(lat, lng, 0.002);
    verts.push(x, y, z);
  };
  // 纬线（每 30°）
  for (let lat = -60; lat <= 60; lat += 30) {
    for (let lng = -180; lng < 180; lng += 6) {
      push(lat, lng);
      push(lat, lng + 6);
    }
  }
  // 经线（每 30°）
  for (let lng = -180; lng < 180; lng += 30) {
    for (let lat = -80; lat < 80; lat += 6) {
      push(lat, lng);
      push(lat + 6, lng);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array(verts), 3),
  );
  const material = new THREE.LineBasicMaterial({
    color: new THREE.Color("#4fa99d"),
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
  });
  const lines = new THREE.LineSegments(geometry, material);
  const dispose = () => {
    geometry.dispose();
    material.dispose();
  };
  return { lines, dispose };
}

/**
 * globe.gl 点阵科技地球（v2）。hero / dashboard 共用，props 区分；配色品红+金+深色（无蓝）。
 * 高密点云大陆 + 经纬网格 + 立体光柱节点 + 重点国脉冲环 + 双层立体流光弧 + 品红大气。
 * hover：停自转 + 节点放大加亮 + tooltip；移开恢复自转。reduced-motion 停转/停流动/停脉冲（tooltip 仍可用）。
 */
export default function GlobeCanvas({
  animate = true,
  variant = "hero",
  onCountryClick,
  monthlyGmv,
}: {
  animate?: boolean;
  variant?: "hero" | "dashboard";
  onCountryClick?: (code: string) => void;
  monthlyGmv?: Record<string, string>;
}) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const globeRef = React.useRef<GlobeInstance | null>(null);
  const locale = useLocale() as Locale;
  const tTip = useTranslations("globe.tooltip");
  const setCountryFilter = useAppStore((s) => s.setCountryFilter);

  const localeRef = React.useRef(locale);
  localeRef.current = locale;
  const clickRef = React.useRef(onCountryClick);
  clickRef.current = onCountryClick;
  const gmvRef = React.useRef(monthlyGmv);
  gmvRef.current = monthlyGmv;
  const labelsRef = React.useRef({
    merchants: tTip("merchants"),
    gmv: tTip("gmv"),
  });
  labelsRef.current = { merchants: tTip("merchants"), gmv: tTip("gmv") };

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const isDash = variant === "dashboard";
    const altMul = isDash ? 1.7 : 1.2;
    const radMul = isDash ? 1.35 : 1.15;
    const ringTopN = isDash ? 12 : 8;
    const rotateSpeed = isDash ? 0.8 : 0.5;
    const povAlt = isDash ? 1.18 : 2.2;

    // hover 状态（闭包变量，访问器实时读取）
    let hovered: string | null = null;

    const cn = findCountry("CN")!;

    // 贸易弧：每条拆两层（辉光底 + 流光芯）
    type Arc = Record<string, unknown>;
    const arcs: Arc[] = [];
    ARC_TARGETS.forEach((code, i) => {
      const c = findCountry(code);
      if (!c) return;
      const magenta = i % 2 === 0;
      const base = {
        startLat: cn.lat,
        startLng: cn.lng,
        endLat: c.lat,
        endLng: c.lng,
      };
      arcs.push({
        ...base,
        kind: "glow",
        color: magenta ? "rgba(85,199,181,0.22)" : "rgba(240,213,134,0.18)",
      });
      arcs.push({
        ...base,
        kind: "flow",
        color: magenta
          ? ["rgba(142,232,217,0.95)", "rgba(85,199,181,0.12)"]
          : ["rgba(255,232,168,0.95)", "rgba(240,213,134,0.14)"],
      });
    });

    // 脉冲环：重点国（商户数前 N + 中国）
    const ringSet = [...countries]
      .sort((a, b) => b.merchants - a.merchants)
      .slice(0, ringTopN);
    if (!ringSet.find((c) => c.code === "CN")) ringSet.push(cn);
    const rings = animate ? ringSet : [];

    const nodeAlt = (c: Country) =>
      (0.05 + (c.merchants / maxMerchants) * 0.45) * altMul;
    const nodeRad = (c: Country) =>
      (0.3 + (c.merchants / maxMerchants) * 0.5) * radMul;

    const world: GlobeInstance = new Globe(el, { animateIn: true })
      .backgroundColor("rgba(0,0,0,0)")
      .showGlobe(true)
      .showAtmosphere(true)
      .atmosphereColor(CSS.atmosphere)
      .atmosphereAltitude(0.3)
      .enablePointerInteraction(true)
      // ---- 立体光柱节点 ----
      .pointsData(countries as unknown as object[])
      .pointLat("lat" as never)
      .pointLng("lng" as never)
      .pointColor((d) => {
        const c = d as Country;
        return c.code === hovered ? hoverNodeColor(c) : baseNodeColor(c);
      })
      .pointAltitude((d) => {
        const c = d as Country;
        return c.code === hovered ? nodeAlt(c) * 1.25 : nodeAlt(c);
      })
      .pointRadius((d) => {
        const c = d as Country;
        return c.code === hovered ? nodeRad(c) * 1.8 : nodeRad(c);
      })
      .pointsTransitionDuration(180)
      .pointLabel((d) => {
        const c = d as Country;
        const L = labelsRef.current;
        const gmv = gmvRef.current?.[c.code];
        const gmvRow = gmv
          ? `<div style="margin-top:2px">${L.gmv}: <span style="color:#8EE8D9;font-weight:600">${gmv}</span></div>`
          : "";
        return `<div style="background:#111a17;border:1px solid rgba(85,199,181,.42);border-radius:10px;padding:7px 11px;font-size:12px;color:#fff;white-space:nowrap;font-family:var(--font-latin),sans-serif;box-shadow:0 4px 18px rgba(85,199,181,.22)">
          <div style="font-weight:700">${c.flag} ${localizedName(c, localeRef.current)}</div>
          <div style="margin-top:2px">${L.merchants}: <span style="color:#F0D586;font-weight:600">${c.merchants.toLocaleString()}</span></div>
          ${gmvRow}
        </div>`;
      })
      .onPointHover((pt) => {
        const code = pt ? (pt as Country).code : null;
        if (code === hovered) return;
        hovered = code;
        // hover 停转，移开恢复（reduced-motion 时本就不转）
        world.controls().autoRotate = animate && !code;
        el.style.cursor = code ? "pointer" : "grab";
        // 重设 pointsData 触发访问器，让放大/加亮带过渡
        world.pointsData(world.pointsData());
      })
      .onPointClick((d) => {
        const code = (d as Country).code;
        setCountryFilter(code);
        clickRef.current?.(code);
      })
      // ---- 脉冲光环 ----
      .ringsData(rings as unknown as object[])
      .ringLat("lat" as never)
      .ringLng("lng" as never)
      .ringColor((d: object) => {
        const gold = (d as Country).code === "CN";
        return (t: number) =>
          gold ? `rgba(255,232,168,${1 - t})` : `rgba(142,232,217,${1 - t})`;
      })
      .ringMaxRadius(5)
      .ringPropagationSpeed(2.2)
      .ringRepeatPeriod(1300)
      // ---- 双层立体流光弧 ----
      .arcsData(arcs)
      .arcStartLat("startLat" as never)
      .arcStartLng("startLng" as never)
      .arcEndLat("endLat" as never)
      .arcEndLng("endLng" as never)
      .arcColor("color" as never)
      .arcStroke((d) => ((d as Arc).kind === "glow" ? 0.95 : 0.45))
      .arcAltitudeAutoScale(0.5)
      .arcDashLength((d) => ((d as Arc).kind === "glow" ? 1 : 0.4))
      .arcDashGap((d) => ((d as Arc).kind === "glow" ? 0 : 1.4))
      .arcDashInitialGap(() => Math.random())
      .arcDashAnimateTime((d) =>
        (d as Arc).kind === "glow" || !animate ? 0 : 2400,
      );

    globeRef.current = world;

    // ---- 点云大陆 + 经纬网格（自定义图层，与节点同坐标系） ----
    const land = buildLandCloud(world);
    const grat = buildGraticule(world);
    const group = new THREE.Group();
    group.add(grat.lines);
    group.add(land.points);
    world.customLayerData([{ id: "land" }]).customThreeObject(() => group);

    // 海洋深色球体材质（近黑带品红调）
    const mat = world.globeMaterial() as THREE.MeshPhongMaterial;
    mat.color.set(CSS.ocean);
    mat.emissive.set(CSS.oceanEmissive);
    mat.emissiveIntensity = isDash ? 0.82 : 0.5;
    mat.shininess = isDash ? 9 : 5;

    // 视角对准欧亚
    world.pointOfView({ lat: 34, lng: 70, altitude: povAlt }, 0);

    // 自转
    const controls = world.controls();
    controls.enableZoom = false;
    controls.autoRotate = animate;
    controls.autoRotateSpeed = rotateSpeed;

    // 尺寸自适应
    const resize = () => {
      world.width(el.clientWidth).height(el.clientHeight);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    return () => {
      ro.disconnect();
      world._destructor?.();
      land.dispose();
      grat.dispose();
      globeRef.current = null;
      el.replaceChildren();
    };
  }, [animate, variant, setCountryFilter]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label="覆盖全球多国的贸易点云地球"
      className="h-full w-full"
    />
  );
}
