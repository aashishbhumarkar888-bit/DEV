import { useState } from 'react';
import { Menu, Plus, Search, X } from 'lucide-react';
import { PILOT_DISTRICTS } from '../data/syntheticData';
import type { AppView, DistrictFilter, LanguageMode } from '../types/domain';

export type FontScale = 'sm' | 'md' | 'lg';

interface HeaderProps {
  language: LanguageMode;
  onLanguageChange: (lang: LanguageMode) => void;
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  alertCount: number;
  selectedDistrict: DistrictFilter;
  onDistrictChange: (district: DistrictFilter) => void;
  districtTicketCounts: Record<DistrictFilter, number>;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenSimulateModal: () => void;
  fontScale: FontScale;
  onFontScaleChange: (scale: FontScale) => void;
}

export function Header({
  language,
  onLanguageChange,
  activeView,
  onSelectView,
  alertCount,
  selectedDistrict,
  onDistrictChange,
  districtTicketCounts,
  searchQuery,
  onSearchChange,
  onOpenSimulateModal,
  fontScale,
  onFontScaleChange,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: Array<{
    id: AppView;
    labelEn: string;
    labelHi: string;
    badge?: number;
  }> = [
    { id: 'command-center', labelEn: 'Command Center', labelHi: 'कमांड सेंटर' },
    { id: 'hollow-closure-audit', labelEn: 'Hollow-Closure Audit', labelHi: 'हॉलो-क्लोज़र ऑडिट' },
    { id: 'trend-alerts', labelEn: 'Trend Alerts', labelHi: 'ट्रेंड अलर्ट', badge: alertCount },
    { id: 'governance-audit', labelEn: 'Governance & Audit', labelHi: 'शासन एवं ऑडिट' },
  ];

  const districts: DistrictFilter[] = ['All', ...PILOT_DISTRICTS];

  return (
    <div className="sticky top-0 z-30 flex flex-col">
      {/* Top 4px National Tricolor Strip (#FF671F | #FFFFFF | #046A38) */}
      <div className="h-[4px] w-full dpi-tricolor-bar shrink-0" aria-hidden="true" />

      {/* Layer 1: GIGW Government Utility Strip (#072B6B, White text, 34px) */}
      <div className="min-h-[34px] bg-[#072B6B] text-[#FFFFFF] text-xs px-3 sm:px-5 lg:px-7 py-1 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4 shrink-0"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="12" cy="9" r="5" stroke="#FFFFFF" strokeWidth="1.6" />
            <circle cx="12" cy="9" r="1.5" fill="#FF671F" />
            <path
              d="M12 4v10M7 9h10M8.5 5.5l7 7M15.5 5.5l-7 7"
              stroke="#FFFFFF"
              strokeWidth="1"
              strokeLinecap="round"
            />
            <path d="M6.5 17h11" stroke="#FF671F" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M8 20h8" stroke="#046A38" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <span className="font-[family-name:var(--font-devanagari)] font-semibold text-[#FFFFFF] truncate">
            मध्य प्रदेश शासन <span className="mx-1">|</span>{' '}
            <span className="font-sans font-semibold text-[#FFFFFF]">
              Government of Madhya Pradesh • CM Helpline 181
            </span>
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 ml-auto">
          <a
            href="#main-content"
            className="hidden sm:inline-block text-[11px] font-semibold text-[#FFFFFF] underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF671F] rounded px-1 whitespace-nowrap"
          >
            {language === 'hi' ? 'मुख्य सामग्री पर जाएं' : 'Skip to Main Content'}
          </a>

          {/* GIGW Font-Scale Controls */}
          <div
            className="hidden sm:inline-flex items-center rounded border border-[#FFFFFF]/40 overflow-hidden"
            role="group"
            aria-label="Text size accessibility controls"
          >
            {(
              [
                { id: 'sm', label: 'A-', title: 'Decrease text size (90%)' },
                { id: 'md', label: 'A', title: 'Default text size (100%)' },
                { id: 'lg', label: 'A+', title: 'Increase text size (112%)' },
              ] as const
            ).map((btn) => {
              const active = fontScale === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  title={btn.title}
                  aria-pressed={active}
                  onClick={() => onFontScaleChange(btn.id)}
                  className={`px-2 py-0.5 text-[11px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF671F] ${
                    active
                      ? 'bg-[#FFFFFF] text-[#000000]'
                      : 'bg-[#072B6B] text-[#FFFFFF] hover:bg-[#0B3D91]'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>

          {/* EN | हिंदी Toggle */}
          <div
            className="inline-flex items-center rounded border border-[#FFFFFF]/40 p-0.5 bg-[#0B3D91]"
            role="group"
            aria-label="Interface language toggle"
          >
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              aria-pressed={language === 'en'}
              className={`px-2 py-0.5 rounded-[3px] text-[11px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF671F] ${
                language === 'en'
                  ? 'bg-[#FFFFFF] text-[#000000]'
                  : 'text-[#FFFFFF] hover:bg-[#072B6B]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('hi')}
              aria-pressed={language === 'hi'}
              className={`px-2 py-0.5 rounded-[3px] font-[family-name:var(--font-devanagari)] text-[11px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF671F] ${
                language === 'hi'
                  ? 'bg-[#FFFFFF] text-[#000000]'
                  : 'text-[#FFFFFF] hover:bg-[#072B6B]'
              }`}
            >
              हिंदी
            </button>
          </div>

          {/* Solid India Green Zero-PII Active Pill */}
          <span
            role="status"
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#046A38] border border-[#FFFFFF]/30 text-[#FFFFFF] text-[11px] font-bold whitespace-nowrap"
          >
            <span className="w-2 h-2 rounded-full bg-[#FFFFFF]" aria-hidden="true" />
            <span>{language === 'hi' ? 'जीरो-PII सक्रिय' : 'Zero-PII Active'}</span>
          </span>
        </div>
      </div>

      {/* Layer 2: Sovereign White Masthead (#FFFFFF, 64px, border-b-2 #0B3D91) — Nav ALWAYS visible from md: (768px+) */}
      <header className="min-h-[64px] bg-[#FFFFFF] text-[#000000] border-b-2 border-[#0B3D91] px-3 sm:px-5 lg:px-7 flex items-center justify-between gap-2 lg:gap-4">
        {/* Brand Lockup */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border-2 border-[#0B3D91] bg-[#FFFFFF] text-[#000000] hover:bg-[#EBF2FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="flex items-center gap-2">
            {/* Custom Geometric SVG Logo: Ashoka Blue Shield + Saffron Orange Pulse + India Green Check */}
            <svg
              viewBox="0 0 42 42"
              className="w-9 h-9 shrink-0"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M21 3L6 8.5V20.5C6 29.8 12.4 37.6 21 40C29.6 37.6 36 29.8 36 20.5V8.5L21 3Z"
                fill="#0B3D91"
              />
              <path
                d="M11.5 21H15.5L18 15.5L21.5 25.5L24.5 19H30.5"
                stroke="#FF671F"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="32" cy="11" r="6" fill="#046A38" stroke="#FFFFFF" strokeWidth="1.6" />
              <path
                d="M29.4 11.1L31.2 12.9L34.7 9.4"
                stroke="#FFFFFF"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <div className="leading-tight">
              <span className="block font-display text-base lg:text-lg font-extrabold tracking-tight text-[#000000] whitespace-nowrap">
                NivaranIQ 181
              </span>
              <span className="hidden xl:block font-[family-name:var(--font-devanagari)] text-[11px] font-semibold text-[#111111] whitespace-nowrap">
                {language === 'hi'
                  ? 'निवारणIQ • जन-शिकायत मूल-कारण विश्लेषण'
                  : 'निवारणIQ • Grievance Root-Cause Intelligence'}
              </span>
            </div>
          </div>
        </div>

        {/* Center: 4 Clean Horizontal Tabs — ALWAYS Visible on md: (768px+) */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-stretch gap-0.5 lg:gap-1 h-[64px]"
        >
          {navItems.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative px-2 lg:px-4 flex items-center gap-1 lg:gap-1.5 text-[11.5px] lg:text-[13.5px] font-bold text-[#000000] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91] focus-visible:ring-inset ${
                  active ? 'bg-[#EBF2FF]' : 'bg-[#FFFFFF] hover:bg-[#F4F7FC]'
                }`}
              >
                <span>{language === 'hi' ? item.labelHi : item.labelEn}</span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#D95300] text-[#FFFFFF] text-[10px] font-bold tabular-nums">
                    {item.badge}
                  </span>
                )}
                {active && (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#FF671F]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Bold Saffron Orange (#D95300) Primary CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenSimulateModal}
            aria-label={
              language === 'hi' ? '181 शिकायत सिमुलेट करें' : 'Simulate 181 Complaint'
            }
            className="inline-flex items-center justify-center gap-1.5 px-2.5 lg:px-4 py-2 rounded-lg bg-[#D95300] hover:bg-[#B84400] text-[#FFFFFF] text-xs lg:text-[13px] font-bold shadow-[0_2px_8px_rgba(217,83,0,0.28)] hover:-translate-y-0.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91] focus-visible:ring-offset-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4 text-[#FFFFFF] shrink-0" aria-hidden="true" />
            <span className="hidden lg:inline">
              {language === 'hi' ? '181 शिकायत सिमुलेट करें' : 'Simulate 181 Complaint'}
            </span>
            <span className="lg:hidden">181</span>
          </button>
        </div>
      </header>

      {/* Mobile Collapsible Nav Menu (< md only) */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile primary navigation"
          className="md:hidden bg-[#FFFFFF] border-b-2 border-[#0B3D91] px-3 py-2 flex flex-wrap gap-1.5"
        >
          {navItems.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectView(item.id);
                  setMobileMenuOpen(false);
                }}
                aria-current={active ? 'page' : undefined}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 border ${
                  active
                    ? 'bg-[#0B3D91] text-[#FFFFFF] border-[#0B3D91]'
                    : 'bg-[#FFFFFF] text-[#000000] border-[#0B3D91]'
                }`}
              >
                <span>{language === 'hi' ? item.labelHi : item.labelEn}</span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="px-1.5 rounded-full bg-[#D95300] text-[#FFFFFF] text-[10px] font-bold tabular-nums">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      )}

      {/* Compact District Bar for Sub-Views (Command Center embeds switcher in Royal Blue Hero Banner) */}
      {activeView !== 'command-center' && (
        <div className="min-h-[48px] bg-[#FFFFFF] border-b border-[#BFD4F7] px-3 sm:px-5 lg:px-7 py-2 flex flex-wrap items-center justify-between gap-2">
          <div
            role="group"
            aria-label="Filter by Madhya Pradesh pilot district"
            className="flex items-center gap-1.5 overflow-x-auto max-w-full"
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
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91] ${
                    active
                      ? 'bg-[#0B3D91] text-[#FFFFFF] border-[#0B3D91]'
                      : 'bg-[#FFFFFF] text-[#000000] border-[#0B3D91] hover:bg-[#EBF2FF]'
                  }`}
                >
                  <span>
                    {dist === 'All'
                      ? language === 'hi'
                        ? 'सभी 5 जिले'
                        : 'All 5'
                      : dist}
                  </span>
                  <span
                    className={`px-1.5 rounded text-[10.5px] font-bold tabular-nums ${
                      active
                        ? 'bg-[#FFFFFF] text-[#000000]'
                        : 'bg-[#EBF2FF] text-[#000000] border border-[#BFD4F7]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <label className="relative flex items-center w-full sm:w-64">
            <span className="sr-only">Search ward, root cause, or Hindi/English keyword</span>
            <Search
              className="w-3.5 h-3.5 text-[#000000] absolute left-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={
                language === 'hi'
                  ? 'वार्ड, कारण या हिंदी खोजें...'
                  : 'Search ward, cause, or हिंदी...'
              }
              className="w-full rounded-lg border border-[#0B3D91] bg-[#FFFFFF] pl-8 pr-3 py-1.5 text-xs font-medium text-[#000000] placeholder:text-[#111111]/70 focus:ring-2 focus:ring-[#0B3D91]/25 focus:outline-none"
            />
          </label>
        </div>
      )}
    </div>
  );
}
