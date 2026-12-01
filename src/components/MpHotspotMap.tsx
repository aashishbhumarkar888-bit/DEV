import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, RotateCcw } from 'lucide-react';
import { escapeHtmlText } from '../lib/securityUtils';
import type {
  District,
  DistrictFilter,
  GrievanceTicket,
  LanguageMode,
  RootCauseCluster,
} from '../types/domain';

interface MpHotspotMapProps {
  language: LanguageMode;
  selectedDistrict: DistrictFilter;
  onSelectDistrict: (district: DistrictFilter) => void;
  onFocusCluster?: (clusterId: string) => void;
  clusters: RootCauseCluster[];
  tickets: GrievanceTicket[];
}

interface DistrictGeoPoint {
  district: District;
  lat: number;
  lng: number;
  wardLabel: string;
}

const MP_CENTER: [number, number] = [23.5, 77.55];
const MP_DEFAULT_ZOOM = 6;

const MP_GEO_POINTS: DistrictGeoPoint[] = [
  { district: 'Bhopal', lat: 23.2599, lng: 77.4126, wardLabel: 'Ward 12 / Arera Colony' },
  { district: 'Indore', lat: 22.7196, lng: 75.8577, wardLabel: 'Vijay Nagar' },
  { district: 'Gwalior', lat: 26.2183, lng: 78.1828, wardLabel: 'Morar' },
  { district: 'Jabalpur', lat: 23.1815, lng: 79.9864, wardLabel: 'Wright Town' },
  { district: 'Ujjain', lat: 23.1765, lng: 75.7885, wardLabel: 'Freeganj' },
];

export function MpHotspotMap({
  language,
  selectedDistrict,
  onSelectDistrict,
  onFocusCluster,
  clusters,
  tickets,
}: MpHotspotMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const markerByDistrictRef = useRef<Map<District, L.Marker>>(new Map());
  const [tileNotice, setTileNotice] = useState(false);

  const onSelectDistrictRef = useRef(onSelectDistrict);
  const onFocusClusterRef = useRef(onFocusCluster);
  useEffect(() => {
    onSelectDistrictRef.current = onSelectDistrict;
    onFocusClusterRef.current = onFocusCluster;
  }, [onSelectDistrict, onFocusCluster]);

  const districtStats = useMemo(() => {
    return MP_GEO_POINTS.map((pt) => {
      const distClusters = clusters.filter((c) => c.district === pt.district);
      const distTickets = tickets.filter((t) => t.district === pt.district);
      const repeatCount = distTickets.filter((t) => t.repeatWithin14Days).length;
      const topCluster = [...distClusters].sort(
        (a, b) => b.velocityChangePct - a.velocityChangePct
      )[0];
      const maxVelocity = topCluster?.velocityChangePct ?? 0;

      const hasHigh = distClusters.some((c) => c.hollowClosureRisk === 'High');
      const hasMed = distClusters.some((c) => c.hollowClosureRisk === 'Medium');
      const riskLevel: 'high' | 'medium' | 'low' = hasHigh
        ? 'high'
        : hasMed
        ? 'medium'
        : 'low';

      return {
        ...pt,
        ticketCount: distTickets.length,
        repeatCount,
        maxVelocity,
        riskLevel,
        topClusterId: topCluster?.id ?? '',
        topClusterTitle:
          language === 'hi'
            ? topCluster?.titleHi ?? pt.wardLabel
            : topCluster?.titleEn ?? pt.wardLabel,
      };
    });
  }, [clusters, tickets, language]);

  const criticalCount = districtStats.filter((d) => d.riskLevel === 'high').length;

  // Initialize Leaflet map once with keyless OpenStreetMap tiles
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapInstanceRef.current) return;

    const map = L.map(container, {
      center: MP_CENTER,
      zoom: MP_DEFAULT_ZOOM,
      minZoom: 5,
      maxZoom: 15,
      scrollWheelZoom: false,
      zoomControl: true,
    });

    const tileLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
      crossOrigin: true,
    });

    let failedTiles = 0;
    tileLayer.on('tileerror', () => {
      failedTiles += 1;
      if (failedTiles >= 4) setTileNotice(true);
    });
    tileLayer.on('tileload', () => {
      setTileNotice(false);
    });

    tileLayer.addTo(map);
    const layerGroup = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;
    markersLayerRef.current = layerGroup;

    // Ensure proper tile sizing after flex/grid layout paint
    const resizeTimer = setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      clearTimeout(resizeTimer);
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
      markerByDistrictRef.current.clear();
    };
  }, []);

  // Sync custom CSS L.divIcon radar markers and XSS-safe DOM popups
  useEffect(() => {
    const layerGroup = markersLayerRef.current;
    if (!layerGroup) return;

    layerGroup.clearLayers();
    markerByDistrictRef.current.clear();

    for (const stat of districtStats) {
      const isSelected = selectedDistrict === stat.district;
      const pinBg =
        stat.riskLevel === 'high'
          ? '#D95300'
          : stat.riskLevel === 'medium'
          ? '#0B3D91'
          : '#046A38';

      const ringMarkup =
        stat.riskLevel === 'high'
          ? '<span class="nivaran-marker-ring hotspot-pulse" aria-hidden="true"></span>'
          : '';

      const safeDistrict = escapeHtmlText(stat.district);
      const safeCount = escapeHtmlText(String(stat.ticketCount));

      const isLabelAbove = stat.district === 'Ujjain';
      const labelHtml = `<span class="nivaran-marker-label">${safeDistrict}</span>`;
      const pinHtml = `<span class="nivaran-marker-pin ${
        isSelected ? 'nivaran-marker-pin-active' : ''
      }" style="background-color:${pinBg};">${safeCount}</span>`;

      const divIcon = L.divIcon({
        className: 'nivaran-leaflet-div-icon',
        iconSize: [56, 54],
        iconAnchor: [28, isLabelAbove ? 36 : 20],
        popupAnchor: [0, -24],
        html: `<div class="nivaran-marker-wrap" role="button" tabindex="0" aria-label="${safeDistrict}: ${safeCount} tickets, ${stat.repeatCount} repeat, +${stat.maxVelocity}% velocity">${ringMarkup}${
          isLabelAbove ? `${labelHtml}${pinHtml}` : `${pinHtml}${labelHtml}`
        }</div>`,
      });

      const marker = L.marker([stat.lat, stat.lng], {
        icon: divIcon,
        zIndexOffset: stat.riskLevel === 'high' ? 200 : 100,
        title: `${stat.district} — ${stat.ticketCount} tickets`,
      });

      // Build popup safely via DOM APIs (zero raw HTML interpolation of dynamic text)
      const popupRoot = document.createElement('div');
      popupRoot.style.display = 'flex';
      popupRoot.style.flexDirection = 'column';
      popupRoot.style.gap = '6px';
      popupRoot.style.color = '#000000';

      const topRow = document.createElement('div');
      topRow.style.display = 'flex';
      topRow.style.alignItems = 'center';
      topRow.style.justifyContent = 'space-between';
      topRow.style.gap = '8px';

      const titleEl = document.createElement('strong');
      titleEl.style.fontSize = '13px';
      titleEl.style.fontWeight = '800';
      titleEl.style.color = '#000000';
      titleEl.textContent = `${stat.district} • ${stat.wardLabel}`;

      const velPill = document.createElement('span');
      velPill.style.backgroundColor = stat.riskLevel === 'high' ? '#D95300' : '#0B3D91';
      velPill.style.color = '#FFFFFF';
      velPill.style.fontSize = '10.5px';
      velPill.style.fontWeight = '800';
      velPill.style.padding = '2px 7px';
      velPill.style.borderRadius = '9999px';
      velPill.style.whiteSpace = 'nowrap';
      velPill.textContent = `+${stat.maxVelocity}% 48h`;

      topRow.appendChild(titleEl);
      topRow.appendChild(velPill);

      const clusterLine = document.createElement('div');
      clusterLine.style.fontSize = '11.5px';
      clusterLine.style.fontWeight = '600';
      clusterLine.style.color = '#111111';
      clusterLine.textContent = stat.topClusterTitle;

      const statsLine = document.createElement('div');
      statsLine.style.fontSize = '11px';
      statsLine.style.fontWeight = '700';
      statsLine.style.color = '#000000';
      statsLine.style.padding = '4px 8px';
      statsLine.style.borderRadius = '6px';
      statsLine.style.backgroundColor = '#EBF2FF';
      statsLine.style.border = '1px solid #BFD4F7';
      statsLine.textContent = `${stat.ticketCount} Tickets • ${stat.repeatCount} Reopened (14d)`;

      popupRoot.appendChild(topRow);
      popupRoot.appendChild(clusterLine);
      popupRoot.appendChild(statsLine);

      if (stat.topClusterId) {
        const focusBtn = document.createElement('button');
        focusBtn.type = 'button';
        focusBtn.style.marginTop = '2px';
        focusBtn.style.width = '100%';
        focusBtn.style.padding = '6px 10px';
        focusBtn.style.borderRadius = '7px';
        focusBtn.style.backgroundColor = '#0B3D91';
        focusBtn.style.color = '#FFFFFF';
        focusBtn.style.fontSize = '11.5px';
        focusBtn.style.fontWeight = '700';
        focusBtn.style.cursor = 'pointer';
        focusBtn.style.border = 'none';
        focusBtn.textContent =
          language === 'hi' ? 'क्लस्टर पर फोकस करें →' : 'Focus Cluster →';
        focusBtn.addEventListener('click', () => {
          onSelectDistrictRef.current(stat.district);
          onFocusClusterRef.current?.(stat.topClusterId);
        });
        popupRoot.appendChild(focusBtn);
      }

      marker.bindPopup(popupRoot, { maxWidth: 260 });

      marker.on('click', () => {
        onSelectDistrictRef.current(stat.district);
      });

      marker.addTo(layerGroup);
      markerByDistrictRef.current.set(stat.district, marker);
    }
  }, [districtStats, selectedDistrict, language]);

  // Smooth flyTo animation whenever selectedDistrict changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (selectedDistrict === 'All') {
      map.closePopup();
      map.flyTo(MP_CENTER, MP_DEFAULT_ZOOM, { duration: 0.75 });
      return;
    }

    const pt = MP_GEO_POINTS.find((p) => p.district === selectedDistrict);
    if (pt) {
      map.flyTo([pt.lat, pt.lng], 10, { duration: 0.8 });
      const marker = markerByDistrictRef.current.get(selectedDistrict);
      if (marker) {
        marker.openPopup();
      }
    }
  }, [selectedDistrict]);

  const handleResetView = () => {
    onSelectDistrict('All');
    mapInstanceRef.current?.closePopup();
    mapInstanceRef.current?.flyTo(MP_CENTER, MP_DEFAULT_ZOOM, { duration: 0.7 });
  };

  return (
    <article className="dpi-card overflow-hidden flex flex-col animate-fade-slide-up">
      {/* Solid Ashoka Blue Map Header */}
      <header className="bg-[#0B3D91] text-[#FFFFFF] px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-[#D95300] text-[#FFFFFF] flex items-center justify-center shrink-0">
            <MapPin className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-sm font-bold text-[#FFFFFF] leading-tight truncate">
              {language === 'hi'
                ? 'मध्य प्रदेश लाइव हॉटस्पॉट मानचित्र (OpenStreetMap)'
                : 'Geospatial Hotspot Map — Madhya Pradesh'}
            </h2>
            <p className="text-[11px] font-medium text-[#FFFFFF]/90 truncate">
              {language === 'hi'
                ? '5-जिला PHE पायलट • फ़िल्टर करने हेतु पिन पर क्लिक करें'
                : 'Live OpenStreetMap • Click any MP city marker to flyTo & filter'}
            </p>
          </div>
        </div>

        <span className="px-2.5 py-0.5 rounded-full bg-[#D95300] text-[#FFFFFF] text-[11px] font-bold whitespace-nowrap shrink-0 tabular-nums">
          {criticalCount} Critical
        </span>
      </header>

      {/* Live Leaflet OpenStreetMap Canvas (isolated stacking context so modals/header stay above) */}
      <div className="relative isolate z-0 w-full h-[340px] bg-[#EBF2FF]">
        <div
          ref={mapContainerRef}
          aria-label="Interactive Madhya Pradesh OpenStreetMap water grievance hotspot map"
          className="nivaran-leaflet-container w-full h-full"
        />

        {/* Reset MP View Floating Overlay Button */}
        <button
          type="button"
          onClick={handleResetView}
          className="absolute top-3 right-3 z-[450] inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#FFFFFF] border-2 border-[#0B3D91] text-[#000000] text-[11px] font-bold hover:bg-[#EBF2FF] shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF671F] transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#0B3D91]" aria-hidden="true" />
          <span>{language === 'hi' ? 'MP दृश्य रीसेट' : 'Reset MP View'}</span>
        </button>

        {tileNotice && (
          <div className="absolute bottom-8 left-3 z-[450] px-2.5 py-1 rounded-md bg-[#FFF2E8] border border-[#FFBA8A] text-[11px] font-bold text-[#000000]">
            Offline map tiles fallback active — all 5 MP city markers remain interactive.
          </div>
        )}
      </div>

      {/* Map Legend & Quick District FlyTo Bar */}
      <footer className="px-3.5 py-2.5 bg-[#FFFFFF] border-t border-[#BFD4F7] flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-[#000000]">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D95300]" aria-hidden="true" />
            High Repeat Risk
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0B3D91]" aria-hidden="true" />
            Moderate Cluster
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#046A38]" aria-hidden="true" />
            Controlled
          </span>
        </div>

        <span className="text-[10.5px] font-bold text-[#111111]">
          {selectedDistrict === 'All' ? 'MP State View' : `Focused: ${selectedDistrict}`}
        </span>
      </footer>
    </article>
  );
}
