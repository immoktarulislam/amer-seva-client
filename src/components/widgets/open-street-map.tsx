"use client";

import { useEffect, useRef } from "react";

export interface MapMarkerPoint {
  lat: number;
  lng: number;
  title: string;
  subtitle?: string;
  isHq?: boolean;
}

export function OpenStreetMapView({
  center,
  markers = [],
  heightClass = "h-72",
}: {
  center: { lat: number; lng: number };
  markers?: MapMarkerPoint[];
  heightClass?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let mapInstance: import("leaflet").Map | null = null;
    let isMounted = true;

    async function initMap() {
      if (!containerRef.current) return;
      const L = (await import("leaflet")).default;
      if (!isMounted || !containerRef.current) return;

      mapInstance = L.map(containerRef.current).setView(
        [center.lat, center.lng],
        13
      );

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(mapInstance);

      const allPoints: MapMarkerPoint[] =
        markers.length > 0
          ? markers
          : [{ lat: center.lat, lng: center.lng, title: "Company HQ", isHq: true }];

      for (const m of allPoints) {
        const marker = L.circleMarker([m.lat, m.lng], {
          radius: m.isHq ? 9 : 7,
          color: m.isHq ? "#0F294A" : "#059669",
          fillColor: m.isHq ? "#1D4ED8" : "#10B981",
          fillOpacity: 0.9,
          weight: 2,
        }).addTo(mapInstance);

        marker.bindPopup(
          `<div style="font-size:12px;"><strong>${m.title}</strong>${
            m.subtitle ? `<br/><span>${m.subtitle}</span>` : ""
          }</div>`
        );
      }
    }

    initMap();

    return () => {
      isMounted = false;
      if (mapInstance) {
        mapInstance.remove();
      }
    };
  }, [center.lat, center.lng, markers]);

  return (
    <div
      ref={containerRef}
      className={`w-full rounded-lg overflow-hidden border border-[hsl(var(--border))] z-0 ${heightClass}`}
    />
  );
}
