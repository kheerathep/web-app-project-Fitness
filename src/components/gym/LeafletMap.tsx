'use client';

import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { GymDTO } from '@/types/domain';
import { useLanguage } from '@/contexts/LanguageContext';
import { formatShortPrice } from './gym-helpers';

export interface UserLocationPoint {
  lat: number;
  lng: number;
  radiusKm?: number;
}

interface LeafletMapProps {
  gyms: GymDTO[];
  selectedGymId?: string | null;
  hoveredGymId?: string | null;
  onSelectGym?: (gym: GymDTO) => void;
  userLocation?: UserLocationPoint | null;
  singleMode?: boolean;
  heightClassName?: string;
}

const NAKHON_PATHOM_CENTER: [number, number] = [13.8199, 100.0622];

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function buildPricePinIcon(priceText: string, isActive: boolean): L.DivIcon {
  const bg = isActive ? '#DC2626' : '#0A0A0A';
  const scale = isActive ? 'scale(1.12)' : 'scale(1)';
  const border = isActive ? '2px solid #FFFFFF' : '1.5px solid #FFFFFF';
  const shadow = isActive
    ? '0 10px 25px rgba(220,38,38,0.45)'
    : '0 4px 12px rgba(10,10,10,0.28)';

  return L.divIcon({
    className: 'nf-map-pin',
    html: `<div style="
      display:inline-flex;
      align-items:center;
      justify-content:center;
      padding:5px 10px;
      border-radius:999px;
      background:${bg};
      color:#FFFFFF;
      font-size:12px;
      font-weight:800;
      line-height:1;
      white-space:nowrap;
      border:${border};
      box-shadow:${shadow};
      transform:${scale};
      transition:transform 140ms ease, background-color 140ms ease;
      cursor:pointer;
    ">${escapeHtml(priceText)}</div>`,
    iconSize: [72, 28],
    iconAnchor: [36, 14],
    popupAnchor: [0, -16],
  });
}

export default function LeafletMap({
  gyms,
  selectedGymId = null,
  hoveredGymId = null,
  onSelectGym,
  userLocation = null,
  singleMode = false,
  heightClassName = 'h-full w-full min-h-[420px]',
}: LeafletMapProps) {
  const { pickLocalized, t } = useLanguage();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const markersByIdRef = useRef<Map<string, L.Marker>>(new Map());
  const locationLayerRef = useRef<L.LayerGroup | null>(null);
  const onSelectGymRef = useRef(onSelectGym);
  onSelectGymRef.current = onSelectGym;
  const hasFitOnceRef = useRef(false);
  const lastSizeRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const latestBoundsRef = useRef<L.LatLngExpression[]>([]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialCenter: [number, number] =
      gyms.length === 1 && Number.isFinite(gyms[0].lat) && Number.isFinite(gyms[0].lng)
        ? [gyms[0].lat, gyms[0].lng]
        : NAKHON_PATHOM_CENTER;

    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom: singleMode ? 15 : 12,
      scrollWheelZoom: !singleMode,
      zoomControl: true,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    locationLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const markersMap = markersByIdRef.current;

    // Ensure proper size calculation inside split-pane, dynamic, or toggled mobile layouts
    const resizeTimer = setTimeout(() => {
      map.invalidateSize({ animate: false });
    }, 150);

    const el = containerRef.current;
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && el
        ? new ResizeObserver((entries) => {
            const rect = entries[0]?.contentRect;
            if (!rect) return;
            const becameVisible =
              (lastSizeRef.current.w === 0 || lastSizeRef.current.h === 0) &&
              rect.width > 0 &&
              rect.height > 0;
            lastSizeRef.current = { w: rect.width, h: rect.height };
            if (rect.width > 0 && rect.height > 0) {
              map.invalidateSize({ animate: false });
              if (becameVisible && latestBoundsRef.current.length > 0) {
                if (singleMode || latestBoundsRef.current.length === 1) {
                  map.setView(latestBoundsRef.current[0], singleMode ? 15 : 14, { animate: false });
                } else {
                  map.fitBounds(L.latLngBounds(latestBoundsRef.current), {
                    padding: [48, 48],
                    maxZoom: 14,
                    animate: false,
                  });
                }
              }
            }
          })
        : null;
    if (resizeObserver && el) resizeObserver.observe(el);

    return () => {
      clearTimeout(resizeTimer);
      resizeObserver?.disconnect();
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      locationLayerRef.current = null;
      markersMap.clear();
      hasFitOnceRef.current = false;
      lastSizeRef.current = { w: 0, h: 0 };
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Create markers and bind popups (independent of selection/hover so popups stay open on 1st click)
  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    markersByIdRef.current.clear();

    const bounds: L.LatLngExpression[] = [];

    for (const gym of gyms) {
      if (!Number.isFinite(gym.lat) || !Number.isFinite(gym.lng)) continue;

      const rawPrice = formatShortPrice(gym.startingPrice, gym.priceUnit);
      const priceText = escapeHtml(rawPrice);
      const gymName = escapeHtml(pickLocalized(gym.name));
      const imgUrl = escapeHtml(
        gym.thumbnailUrl || gym.coverImageUrl || '/images/gyms/gym-1-thumb.jpg'
      );
      const href = `/gyms/${encodeURIComponent(gym.slug || gym.id)}`;
      const ratingLabel = gym.ratingAvg > 0 ? gym.ratingAvg.toFixed(1) : 'New';
      const detailText = escapeHtml(t.discovery.viewDetails);
      const badge24 = gym.is24Hours
        ? `<span style="position:absolute;top:10px;left:10px;background:#DC2626;color:#fff;font-size:9px;font-weight:800;padding:2px 7px;border-radius:999px;letter-spacing:.03em;box-shadow:0 2px 6px rgba(0,0,0,0.2);">24/7</span>`
        : '';

      const marker = L.marker([gym.lat, gym.lng], {
        icon: buildPricePinIcon(rawPrice, false),
        zIndexOffset: 0,
      });

      const popupHtml = `
        <div style="width:220px;font-family:var(--font-manrope),sans-serif;overflow:hidden;margin:-14px -20px -14px -20px;border-radius:12px;background:#fff;">
          <div style="position:relative;height:112px;background:#f3f4f6;">
            <img src="${imgUrl}" alt="${gymName}" style="width:100%;height:100%;object-fit:cover;display:block;" />
            ${badge24}
          </div>
          <div style="padding:10px 12px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:4px;">
              <span style="font-size:11px;font-weight:700;color:#DC2626;">${priceText}</span>
              <span style="font-size:11px;font-weight:700;color:#0A0A0A;">&#9733; ${escapeHtml(ratingLabel)}</span>
            </div>
            <div style="font-size:13px;font-weight:800;color:#0A0A0A;line-height:1.25;margin-bottom:8px;">
              ${gymName}
            </div>
            <a href="${href}" style="display:block;text-align:center;background:#0A0A0A;color:#fff;font-size:11px;font-weight:700;padding:6px 10px;border-radius:999px;text-decoration:none;">
              ${detailText}
            </a>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, {
        closeButton: true,
        maxWidth: 230,
        offset: [0, -6],
      });

      marker.on('click', () => {
        onSelectGymRef.current?.(gym);
      });

      marker.addTo(layer);
      markersByIdRef.current.set(gym.id, marker);
      bounds.push([gym.lat, gym.lng]);
    }

    latestBoundsRef.current = bounds;

    const elSize = map.getSize();
    const isVisible = elSize.x > 0 && elSize.y > 0;

    if (singleMode && bounds.length === 1 && isVisible) {
      map.setView(bounds[0], 15, { animate: false });
      hasFitOnceRef.current = true;
    } else if (!hasFitOnceRef.current && bounds.length > 0 && isVisible) {
      if (bounds.length === 1) {
        map.setView(bounds[0], 14, { animate: false });
      } else {
        map.fitBounds(L.latLngBounds(bounds), { padding: [48, 48], maxZoom: 14 });
      }
      hasFitOnceRef.current = true;
    }
  }, [gyms, pickLocalized, singleMode, t.discovery.viewDetails]);

  // Update active/hover icon styling in place without clearing layers or closing popups
  useEffect(() => {
    for (const gym of gyms) {
      const marker = markersByIdRef.current.get(gym.id);
      if (!marker) continue;
      const isActive = gym.id === selectedGymId || gym.id === hoveredGymId;
      marker.setIcon(buildPricePinIcon(formatShortPrice(gym.startingPrice, gym.priceUnit), isActive));
      marker.setZIndexOffset(isActive ? 1000 : 0);
    }
  }, [selectedGymId, hoveredGymId, gyms]);

  // Pan subtly when selected gym changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedGymId || singleMode) return;
    const target = gyms.find((g) => g.id === selectedGymId);
    if (!target || !Number.isFinite(target.lat) || !Number.isFinite(target.lng)) return;
    map.panTo([target.lat, target.lng], { animate: true, duration: 0.4 });
  }, [selectedGymId, gyms, singleMode]);

  // Draw user location dot + radius circle
  useEffect(() => {
    const map = mapRef.current;
    const layer = locationLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    if (!userLocation) return;

    const userIcon = L.divIcon({
      className: 'nf-map-pin',
      html: `<div style="position:relative;width:18px;height:18px;">
        <span style="position:absolute;inset:-6px;border-radius:999px;background:rgba(220,38,38,0.22);"></span>
        <span style="position:absolute;inset:0;border-radius:999px;background:#DC2626;border:3px solid #FFFFFF;box-shadow:0 2px 8px rgba(0,0,0,0.3);"></span>
      </div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });

    L.marker([userLocation.lat, userLocation.lng], { icon: userIcon }).addTo(layer);

    if (userLocation.radiusKm && userLocation.radiusKm > 0) {
      const circle = L.circle([userLocation.lat, userLocation.lng], {
        radius: userLocation.radiusKm * 1000,
        color: '#DC2626',
        weight: 1.5,
        dashArray: '6 6',
        fillColor: '#DC2626',
        fillOpacity: 0.08,
      }).addTo(layer);
      map.fitBounds(circle.getBounds(), { padding: [24, 24] });
    } else {
      map.setView([userLocation.lat, userLocation.lng], 13, { animate: true });
    }
  }, [userLocation]);

  return (
    <div
      ref={containerRef}
      className={`nf-clean-map relative isolate z-0 ${heightClassName} overflow-hidden rounded-none bg-neutral-100`}
      aria-label="Nakhon Pathom gyms map"
    />
  );
}
