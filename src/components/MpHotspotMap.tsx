import { useState } from 'react';
import { Compass, MapPin, Maximize2, Minus, Plus } from 'lucide-react';
import { MP_DISTRICT_COORDS, MP_STATE_OUTLINE_PATH } from '../data/syntheticData';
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
  clusters: RootCauseCluster[];
  tickets: GrievanceTicket[];
}

export function MpHotspotMap({
  language,
  selectedDistrict,
  onSelectDistrict,
  clusters,
  tickets,
}: MpHotspotMapProps) {
  const [zoom, setZoom] = useState(1);
  const [activeHover, setActiveHover] = useState<District | null>(null);

  const citySummaries = MP_DISTRICT_COORDS.map((coord) => {
    const distClusters = clusters.filter((c) => c.district === coord.district);
    const distTickets = tickets.filter((t) => t.district === coord.district);
    const repeatCount = distTickets.filter((t) => t.repeatWithin14Days).length;
    const maxVelocity = distClusters.reduce(
      (max, c) => Math.max(max, c.velocityChangePct),
      0
    );
    const hasHigh = distClusters.some((c) => c.hollowClosureRisk === 'High');
    const hasMedium = distClusters.some((c) => c.hollowClosureRisk === 'Medium');

    const severity: 'critical' | 'emerging' | 'stable' = hasHigh
      ? 'critical'
      : hasMedium
      ? 'emerging'
      : 'stable';

    const color =
      severity === 'critical'
        ? '#C92A2A'
        : severity === 'emerging'
        ? '#E86A17'
        : '#128937';

    return {
      ...coord,
      totalTickets: distTickets.length,
      repeatCount,
      maxVelocity,
      severity,
      color,
    };
  });

  const tooltipDistrict: District =
    activeHover ?? (selectedDistrict !== 'All' ? selectedDistrict : 'Bhopal');
  const activeNode =
    citySummaries.find((c) => c.district === tooltipDistrict) ?? citySummaries[1];

  const tooltipX = Math.min(342, Math.max(16, activeNode.x + 16));
  const tooltipY = Math.max(14, activeNode.y - 60);

  return (
    <article className="dpi-card p-4 flex flex-col gap-3 animate-fade-slide-up">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-[#F0F5FF] border border-[#DBEAFE] text-[#13295B] flex items-center justify-center shrink-0">
            <MapPin className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-[15px] font-bold text-[#13295B]">
              {language === 'hi'
                ? 'भू-स्थानिक हॉटस्पॉट मानचित्र — मध्य प्रदेश'
                : 'Geospatial Hotspot Map — Madhya Pradesh'}
            </h2>
            <p className="text-xs text-slate-600">
              {language === 'hi'
                ? '5-जिला PHE जल आपूर्ति पायलट • क्लिक कर फ़िल्टर करें'
                : '5-District PHE Water Supply Pilot • Click marker to filter'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setZoom(1);
            onSelectDistrict('All');
          }}
          aria-label="Reset map view"
          title="Reset map view & show all 5 districts"
          className="w-8 h-8 rounded-lg border border-[#E2E8F0] bg-[#F6F8FC] text-[#13295B] hover:bg-[#F0F5FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B4EA2] inline-flex items-center justify-center shrink-0 transition-colors"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </header>

      <div className="relative rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] overflow-hidden">
        {/* Floating Zoom Controls (Top Left) */}
        <div
          className="absolute top-2.5 left-2.5 z-10 flex flex-col bg-white/95 border border-[#CBD5E1] rounded-lg shadow-xs overflow-hidden"
          aria-label="Map zoom controls"
        >
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.4, Number((z + 0.15).toFixed(2))))}
            aria-label="Zoom in map"
            className="w-7 h-7 text-[#13295B] hover:bg-[#F0F5FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B4EA2] inline-flex items-center justify-center border-b border-[#E2E8F0]"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.15).toFixed(2))))}
            aria-label="Zoom out map"
            className="w-7 h-7 text-[#13295B] hover:bg-[#F0F5FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B4EA2] inline-flex items-center justify-center"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Floating Compass & Scale Badge (Top Right) */}
        <div className="absolute top-2.5 right-2.5 z-10 pointer-events-none inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/95 border border-[#CBD5E1] text-[#13295B] text-[11px] font-semibold shadow-xs">
          <Compass className="w-3.5 h-3.5 text-[#E86A17]" aria-hidden="true" />
          <span>{language === 'hi' ? 'मध्य प्रदेश • N↑' : 'Madhya Pradesh • N↑'}</span>
        </div>

        <svg
          viewBox="0 0 600 410"
          style={{ transform: `scale(${zoom})` }}
          className="w-full h-auto block transition-transform duration-200 origin-center"
          role="img"
          aria-label="Interactive Madhya Pradesh 5-district water grievance hotspot map"
        >
          <defs>
            {/* Subtle Architectural Dot-Grid Canvas */}
            <pattern
              id="dpiDotGrid"
              width="16"
              height="16"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="1" fill="#CBD5E1" opacity="0.7" />
            </pattern>
            <linearGradient id="mpStateFill" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#EFF4FC" />
            </linearGradient>
            <filter id="mpStateShadow" x="-5%" y="-5%" width="110%" height="110%">
              <feDropShadow
                dx="0"
                dy="3"
                stdDeviation="5"
                floodColor="#13295B"
                floodOpacity="0.1"
              />
            </filter>
          </defs>

          <rect width="600" height="410" fill="#F8FAFC" />
          <rect width="600" height="410" fill="url(#dpiDotGrid)" />

          {/* Madhya Pradesh State Silhouette */}
          <path
            d={MP_STATE_OUTLINE_PATH}
            fill="url(#mpStateFill)"
            stroke="#94A3B8"
            strokeWidth="2"
            strokeLinejoin="round"
            filter="url(#mpStateShadow)"
          />

          {/* Faint Intra-State Divisional Boundaries */}
          <g stroke="#CBD5E1" strokeWidth="1" fill="none">
            <path d="M 275,92 L 265,165 L 340,190 L 385,158" />
            <path d="M 155,152 L 210,205 L 270,208 L 340,190" />
            <path d="M 104,205 L 175,212 L 215,275 L 280,296" />
            <path d="M 270,208 L 315,265 L 405,245 L 488,205" />
            <path d="M 340,190 L 420,165 L 456,145" />
            <path d="M 215,275 L 335,286 L 434,236 L 510,256" />
          </g>

          {/* Subtle Narmada Basin & Pilot Telemetry Corridors */}
          <path
            d="M 110,285 Q 230,255 340,258 T 495,222"
            fill="none"
            stroke="#93C5FD"
            strokeWidth="1.4"
            strokeOpacity="0.55"
          />
          <path
            d="M 312,82 L 270,208 L 162,260 M 162,260 L 134,204 M 270,208 L 434,236"
            fill="none"
            stroke="#2B4EA2"
            strokeOpacity="0.22"
            strokeWidth="1.3"
            strokeDasharray="4 4"
          />

          {/* Subtle Scale Indicator */}
          <g transform="translate(24, 382)" opacity="0.75">
            <line x1="0" y1="0" x2="64" y2="0" stroke="#64748B" strokeWidth="1.5" />
            <line x1="0" y1="-3" x2="0" y2="3" stroke="#64748B" strokeWidth="1.5" />
            <line x1="64" y1="-3" x2="64" y2="3" stroke="#64748B" strokeWidth="1.5" />
            <text x="32" y="-5" textAnchor="middle" fontSize="9" fontWeight="600" fill="#475569">
              100 km
            </text>
          </g>

          {/* 5 Pilot District Nodes */}
          {citySummaries.map((city) => {
            const isSelected = selectedDistrict === city.district;
            const isDimmed = selectedDistrict !== 'All' && !isSelected;

            const pillX =
              city.district === 'Bhopal' || city.district === 'Ujjain' ? -72 : 14;
            const pillY = city.district === 'Ujjain' ? -24 : -11;

            return (
              <g
                key={city.district}
                role="button"
                tabIndex={0}
                aria-label={`${city.district}: ${city.totalTickets} tickets, ${city.repeatCount} repeat, +${city.maxVelocity}% velocity`}
                transform={`translate(${city.x}, ${city.y})`}
                onClick={() => onSelectDistrict(isSelected ? 'All' : city.district)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectDistrict(isSelected ? 'All' : city.district);
                  }
                }}
                onMouseEnter={() => setActiveHover(city.district)}
                onMouseLeave={() => setActiveHover(null)}
                onFocus={() => setActiveHover(city.district)}
                style={{ opacity: isDimmed ? 0.42 : 1 }}
                className="cursor-pointer transition-opacity duration-150 focus:outline-none"
              >
                {/* Animated radar pulse ONLY on high-risk critical hotspots */}
                {city.severity === 'critical' && (
                  <circle
                    r={28}
                    fill={city.color}
                    fillOpacity={0.14}
                    stroke={city.color}
                    strokeOpacity={0.55}
                    strokeWidth={1.3}
                    className="hotspot-pulse"
                  />
                )}
                <circle
                  r={city.severity === 'critical' ? 18 : city.severity === 'emerging' ? 15 : 13}
                  fill={city.color}
                  fillOpacity={0.22}
                  stroke={isSelected ? '#13295B' : city.color}
                  strokeWidth={isSelected ? 2 : 1.2}
                />
                <circle
                  r={6.5}
                  fill={city.color}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                <g transform={`translate(${pillX}, ${pillY})`}>
                  <rect
                    x="0"
                    y="0"
                    width="60"
                    height="20"
                    rx="5"
                    fill={isSelected ? '#13295B' : '#FFFFFF'}
                    stroke={isSelected ? '#13295B' : '#CBD5E1'}
                    strokeWidth="1"
                  />
                  <text
                    x="30"
                    y="13.5"
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="700"
                    fill={isSelected ? '#FFFFFF' : '#13295B'}
                  >
                    {city.district}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Floating Interactive Card Tooltip */}
          <g transform={`translate(${tooltipX}, ${tooltipY})`} pointerEvents="none">
            <rect
              x="0"
              y="0"
              width="242"
              height="44"
              rx="8"
              fill="#13295B"
              fillOpacity="0.96"
              stroke="#2B4EA2"
              strokeWidth="1"
            />
            <text x="11" y="17" fontSize="11" fontWeight="700" fill="#FFFFFF">
              {activeNode.district} · {activeNode.wardLabel.split(' (')[0]} ·{' '}
              {activeNode.totalTickets} Tickets
            </text>
            <text
              x="11"
              y="34"
              fontSize="10.5"
              fontWeight="600"
              fill={
                activeNode.severity === 'critical'
                  ? '#FECACA'
                  : activeNode.severity === 'emerging'
                  ? '#FED7AA'
                  : '#BBF7D0'
              }
            >
              {activeNode.repeatCount} Repeat Tickets • +{activeNode.maxVelocity}% 48h Velocity
            </text>
          </g>
        </svg>

        {/* Clean Institutional Legend Strip */}
        <div className="bg-white border-t border-[#E2E8F0] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-slate-700">
          <div className="flex flex-wrap items-center gap-3.5">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C92A2A]" aria-hidden="true" />
              Critical Risk
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E86A17]" aria-hidden="true" />
              Emerging Spike
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#128937]" aria-hidden="true" />
              Stable
            </span>
          </div>

          {selectedDistrict !== 'All' && (
            <button
              type="button"
              onClick={() => onSelectDistrict('All')}
              className="text-[11px] font-bold text-[#2B4EA2] hover:text-[#13295B] underline"
            >
              Reset to All 5
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
