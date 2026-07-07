"use client";

import * as React from "react";
import L from "leaflet";
import { useTranslations } from "next-intl";
import type { EventItem } from "@/lib/types";

const STATUS_COLOR: Record<EventItem["status"], string> = {
  报名中: "#55C7B5",
  即将开始: "#F0D586",
  已结束: "#8A9891",
};

function markerIcon(status: EventItem["status"]) {
  const color = STATUS_COLOR[status];
  return L.divIcon({
    className: "",
    html: `<span style="display:block;width:14px;height:14px;border-radius:9999px;background:${color};box-shadow:0 0 8px ${color};border:2px solid rgba(255,255,255,.75)"></span>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });
}

/**
 * 原生 Leaflet 地图。多点（列表视图，与筛选联动）/ 单点（详情页场馆）两用。
 * CARTO 深色瓦片 + divIcon（CSS 圆点，无图片→零 404）。
 */
export default function EventMap({
  events,
  single = false,
  className,
}: {
  events: EventItem[];
  single?: boolean;
  className?: string;
}) {
  const t = useTranslations("events.row");
  const detailLabel = t("detail");
  const containerRef = React.useRef<HTMLDivElement>(null);
  const mapRef = React.useRef<L.Map | null>(null);
  const layerRef = React.useRef<L.LayerGroup | null>(null);

  // 初始化地图（一次）
  React.useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      zoomControl: !single,
      scrollWheelZoom: false,
      attributionControl: true,
      worldCopyJump: true,
    });
    L.tileLayer(
      "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
      {
        subdomains: "abcd",
        maxZoom: 19,
        attribution: "© OpenStreetMap · © CARTO",
      },
    ).addTo(map);
    map.setView([30, 40], 2);
    mapRef.current = map;
    layerRef.current = L.layerGroup().addTo(map);

    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(el);

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, [single]);

  // 撒点（events 变化时重建）
  React.useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;
    layer.clearLayers();

    const pts: [number, number][] = [];
    for (const e of events) {
      const m = L.marker([e.lat, e.lng], { icon: markerIcon(e.status) });
      if (!single) {
        m.bindPopup(
          `<div style="font-family:var(--font-latin),sans-serif;min-width:170px">
            <strong style="font-size:13px">${e.title}</strong><br/>
            <span style="color:#999;font-size:12px">${e.city} · ${e.start}${e.end ? "–" + e.end : ""}</span><br/>
            <a href="/events/${e.id}" style="color:#28665D;font-size:12px;font-weight:700;text-decoration:none">${detailLabel} →</a>
          </div>`,
        );
      }
      m.addTo(layer);
      pts.push([e.lat, e.lng]);
    }

    if (single && pts.length) {
      map.setView(pts[0], 11);
    } else if (pts.length === 1) {
      map.setView(pts[0], 5);
    } else if (pts.length > 1) {
      map.fitBounds(L.latLngBounds(pts), { padding: [36, 36], maxZoom: 5 });
    } else {
      map.setView([30, 40], 2);
    }
    map.invalidateSize();
  }, [events, single, detailLabel]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label="展会地理分布地图"
      className={className}
    />
  );
}
