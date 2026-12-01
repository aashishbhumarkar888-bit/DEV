import { Search } from 'lucide-react';
import { PILOT_DISTRICTS } from '../data/syntheticData';
import type { DistrictFilter, LanguageMode } from '../types/domain';

interface CommandHeroBannerProps {
  language: LanguageMode;
  selectedDistrict: DistrictFilter;
  onDistrictChange: (district: DistrictFilter) => void;
  districtTicketCounts: Record<DistrictFilter, number>;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export function CommandHeroBanner({
  language,
  selectedDistrict,
  onDistrictChange,
  districtTicketCounts,
  searchQuery,
  onSearchChange,
}: CommandHeroBannerProps) {
  const districts: DistrictFilter[] = ['All', ...PILOT_DISTRICTS];

  return (
    <section
      aria-label="NivaranIQ 181 Command Overview"
      className="relative overflow-hidden rounded-2xl dpi-hero-gradient text-[#FFFFFF] px-5 lg:px-6 py-4 lg:py-5 shadow-[0_8px_24px_rgba(11,61,145,0.22)] animate-fade-slide-up"
    >
      {/* Subtle Geometric Lattice SVG Overlay (Bhashini DPI Signature Texture) */}
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.09]"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id="dpi-lattice"
            width="36"
            height="36"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 18 0 L 36 18 L 18 36 L 0 18 Z"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="0.9"
            />
            <circle cx="18" cy="18" r="1.4" fill="#FF671F" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dpi-lattice)" />
      </svg>

      {/* Content Grid */}
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        {/* Left: Sovereign Mission Headline */}
        <div className="flex flex-col gap-1.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#D95300] text-[#FFFFFF] text-[10.5px] font-extrabold tracking-wide uppercase">
              {language === 'hi'
                ? 'PHE 5-जिला शैडो पायलट • लाइव विश्लेषण'
                : 'PHE 5-DISTRICT SHADOW PILOT • LIVE ANALYTICS'}
            </span>
            <span className="text-[11px] font-semibold text-[#FFFFFF]/90">
              {language === 'hi'
                ? 'भोपाल • इंदौर • ग्वालियर • जबलपुर • उज्जैन'
                : 'Bhopal • Indore • Gwalior • Jabalpur • Ujjain'}
            </span>
          </div>

          <h1 className="font-display text-lg sm:text-xl lg:text-[22px] font-extrabold tracking-tight text-[#FFFFFF] leading-snug text-balance">
            {language === 'hi'
              ? 'जन-शिकायत मूल-कारण विश्लेषण एवं पुनरावृत्ति निवारण कमांड पोर्टल'
              : 'Grievance Root-Cause Intelligence & Repeat-Complaint Prevention'}
          </h1>

          <p className="text-xs sm:text-[13px] font-medium text-[#FFFFFF]/95 leading-relaxed">
            {language === 'hi'
              ? 'टिकट-स्तरीय वर्गीकरण से आगे बढ़कर द्विभाषी मूल-कारण क्लस्टर, हॉलो-क्लोज़र रोकथाम और साक्ष्य-आधारित फील्ड समाधान।'
              : 'Moving beyond ticket classification to uncover bilingual root-cause clusters, prevent 14-day hollow closures, and guide field verification.'}
          </p>
        </div>

        {/* Right: Integrated District Switcher + Bilingual Search */}
        <div className="flex flex-col gap-2.5 lg:items-end shrink-0">
          <div
            role="group"
            aria-label="Filter by Madhya Pradesh pilot district"
            className="flex flex-wrap items-center gap-1.5"
          >
            {districts.map((dist) => {
              const active = selectedDistrict === dist;
              const count = districtTicketCounts[dist] ?? 0;
              return (
                <button
                  key={dist}
                  type="button"
                  onClick={() => onDistrictChange(dist)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF671F] ${
                    active
                      ? 'bg-[#D95300] text-[#FFFFFF] shadow-[0_2px_8px_rgba(217,83,0,0.4)]'
                      : 'bg-[#FFFFFF] text-[#000000] hover:bg-[#F2F6FD]'
                  }`}
                >
                  <span>
                    {dist === 'All'
                      ? language === 'hi'
                        ? 'सभी 5'
                        : 'All 5'
                      : dist}
                  </span>
                  <span
                    className={`px-1.5 py-0.2 rounded text-[10.5px] font-extrabold tabular-nums ${
                      active
                        ? 'bg-[#FFFFFF] text-[#000000]'
                        : 'bg-[#F2F6FD] text-[#000000] border border-[#D6E2F5]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <label className="relative flex items-center w-full lg:w-[340px]">
            <span className="sr-only">
              Search ward, root cause, or Hindi/English keyword
            </span>
            <Search
              className="w-4 h-4 text-[#000000] absolute left-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={
                language === 'hi'
                  ? 'वार्ड, मूल कारण या हिंदी खोजें...'
                  : 'Search ward, root cause, हिंदी...'
              }
              className="w-full rounded-lg border-2 border-[#FFFFFF] bg-[#FFFFFF] pl-9 pr-3 py-1.5 text-xs sm:text-[13px] font-semibold text-[#000000] placeholder:text-[#000000]/70 focus:border-[#FF671F] focus:outline-none"
            />
          </label>
        </div>
      </div>
    </section>
  );
}
