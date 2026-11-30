import { useState } from 'react';
import { Menu, Plus, Search, ShieldCheck, X } from 'lucide-react';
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
      {/* Top 3px Tricolor Sovereign Accent Bar */}
      <div className="h-[3px] w-full dpi-tricolor-bar shrink-0" aria-hidden="true" />

      {/* Layer 1: Top Government & GIGW 3.0 Accessibility Bar */}
      <div className="min-h-[34px] bg-[#0D1B3E] text-[#E2E8F0] text-xs px-3 sm:px-5 lg:px-7 py-1 flex flex-wrap items-center justify-between gap-2 border-b border-[#1E3366]">
        <div className="flex items-center gap-2 min-w-0">
          {/* Minimalist Ashoka-inspired Sovereign Emblem SVG */}
          <svg
            viewBox="0 0 24 24"
            className="w-4.5 h-4.5 text-[#FBBF24] shrink-0"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="12" cy="8.5" r="4.5" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="12" cy="8.5" r="1.4" fill="currentColor" />
            <path
              d="M12 4v9M7.5 8.5h9M8.8 5.3l6.4 6.4M15.2 5.3l-6.4 6.4"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="round"
            />
            <path
              d="M7 16.5h10M8.5 19h7"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          <span className="font-[family-name:var(--font-devanagari)] font-semibold text-white truncate">
            मध्य प्रदेश शासन <span className="text-[#94A3B8] font-normal mx-1">|</span>{' '}
            <span className="font-sans font-medium text-[#E2E8F0]">
              Government of Madhya Pradesh
            </span>
          </span>
          <span className="hidden xl:inline text-[#94A3B8]">
            • Public Service Management Dept. • CM Helpline 181
          </span>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0 ml-auto">
          <a
            href="#main-content"
            className="hidden sm:inline-block text-[11px] font-medium text-[#CBD5E1] hover:text-white underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E86A17] rounded px-1"
          >
            {language === 'hi' ? 'मुख्य सामग्री पर जाएं' : 'Skip to Main Content'}
          </a>

          {/* GIGW Font Size Controls */}
          <div
            className="hidden md:inline-flex items-center rounded border border-white/15 bg-white/5 overflow-hidden"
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
                  className={`px-1.5 py-0.5 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E86A17] ${
                    active
                      ? 'bg-[#2B4EA2] text-white'
                      : 'text-[#CBD5E1] hover:text-white hover:bg-white/10'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>

          {/* EN | हिंदी Segmented Toggle */}
          <div
            className="inline-flex items-center rounded border border-white/15 bg-white/5 p-0.5"
            role="group"
            aria-label="Interface language toggle"
          >
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              aria-pressed={language === 'en'}
              className={`px-2 py-0.5 rounded-[3px] text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E86A17] ${
                language === 'en'
                  ? 'bg-white text-[#13295B]'
                  : 'text-[#CBD5E1] hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('hi')}
              aria-pressed={language === 'hi'}
              className={`px-2 py-0.5 rounded-[3px] font-[family-name:var(--font-devanagari)] text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E86A17] ${
                language === 'hi'
                  ? 'bg-white text-[#13295B]'
                  : 'text-[#CBD5E1] hover:text-white'
              }`}
            >
              हिंदी
            </button>
          </div>

          {/* Live Zero-PII Status Badge */}
          <span
            role="status"
            className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#128937]/20 border border-[#128937]/50 text-[#BBF7D0] text-[11px] font-semibold whitespace-nowrap"
          >
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4ADE80] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#22C55E]" />
            </span>
            <span>{language === 'hi' ? 'जीरो-PII सक्रिय' : 'Zero-PII Active'}</span>
          </span>
        </div>
      </div>

      {/* Layer 2: Sovereign White Masthead Navbar */}
      <header className="min-h-[68px] bg-white border-b border-[#E2E8F0] px-3 sm:px-5 lg:px-7 flex items-center justify-between gap-3">
        {/* Brand Lockup */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E2E8F0] text-[#13295B] hover:bg-[#F0F5FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B4EA2]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="flex items-center gap-2.5">
            {/* Custom Geometric DPI Emblem (Shield + Water Drop + Civic Pulse) */}
            <svg
              viewBox="0 0 40 40"
              className="w-10 h-10 shrink-0"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M20 3L6 8.5V19.5C6 28.4 11.9 35.8 20 38C28.1 35.8 34 28.4 34 19.5V8.5L20 3Z"
                fill="#13295B"
              />
              <path
                d="M20 5.5L8.5 10V19.2C8.5 26.8 13.4 33.1 20 35.2C26.6 33.1 31.5 26.8 31.5 19.2V10L20 5.5Z"
                stroke="#2B4EA2"
                strokeWidth="1"
              />
              <path
                d="M20 11.5C20 11.5 14.2 18.2 14.2 22.4C14.2 25.6 16.8 28.2 20 28.2C23.2 28.2 25.8 25.6 25.8 22.4C25.8 18.2 20 11.5 20 11.5Z"
                fill="#FFFFFF"
              />
              <circle cx="29" cy="11" r="4" fill="#E86A17" stroke="#FFFFFF" strokeWidth="1.5" />
            </svg>

            <div className="leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="font-display text-lg font-extrabold tracking-tight text-[#13295B] whitespace-nowrap">
                  NivaranIQ <span className="text-[#E86A17]">181</span>
                </span>
              </div>
              <span className="hidden sm:block font-[family-name:var(--font-devanagari)] text-[11px] font-medium text-slate-600 whitespace-nowrap">
                {language === 'hi'
                  ? 'निवारणIQ • जन-शिकायत मूल-कारण विश्लेषण'
                  : 'निवारणIQ • Grievance Root-Cause Intelligence'}
              </span>
            </div>
          </div>
        </div>

        {/* Center: Horizontal BHASHINI-style Navigation Tabs (Desktop) */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-stretch gap-1 h-[68px]"
        >
          {navItems.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative px-3.5 flex items-center gap-2 text-[13px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B4EA2] focus-visible:ring-inset ${
                  active
                    ? 'text-[#13295B] bg-[#F0F5FF]/50'
                    : 'text-slate-600 hover:text-[#13295B] hover:bg-slate-50'
                }`}
              >
                <span>{language === 'hi' ? item.labelHi : item.labelEn}</span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#FFF4EB] border border-[#FED7AA] text-[#C2410C] text-[11px] font-bold tabular-nums">
                    {item.badge}
                  </span>
                )}
                {/* Smooth Active Bottom Indicator */}
                {active && (
                  <span
                    className="absolute bottom-0 left-2 right-2 h-[3px] rounded-t-full bg-[#13295B] flex items-center justify-end"
                    aria-hidden="true"
                  >
                    <span className="w-1.5 h-[3px] rounded-r-full bg-[#E86A17]" />
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Primary Simulate 181 CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenSimulateModal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#13295B] hover:bg-[#0C1C40] text-white text-[13px] font-semibold shadow-sm hover:-translate-y-0.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B4EA2] focus-visible:ring-offset-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4 text-[#FF8C42] shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">
              {language === 'hi' ? '181 शिकायत सिमुलेट करें' : 'Simulate 181 Complaint'}
            </span>
            <span className="sm:hidden">181</span>
          </button>
        </div>
      </header>

      {/* Mobile Collapsible Nav Menu (< lg) */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile primary navigation"
          className="lg:hidden bg-white border-b border-[#E2E8F0] px-3 py-2 flex flex-wrap gap-1.5 shadow-sm"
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
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                  active
                    ? 'bg-[#13295B] text-white'
                    : 'bg-[#F6F8FC] text-[#13295B] border border-[#E2E8F0]'
                }`}
              >
                <span>{language === 'hi' ? item.labelHi : item.labelEn}</span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold tabular-nums ${
                      active ? 'bg-[#E86A17] text-white' : 'bg-[#FFF4EB] text-[#C2410C]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      )}

      {/* Layer 3: Slim Operational Filter Bar */}
      <div className="min-h-[52px] bg-white/85 backdrop-blur-md border-b border-[#E2E8F0] px-3 sm:px-5 lg:px-7 py-2 flex flex-wrap items-center justify-between gap-2.5">
        {/* District Filter Pills with Micro-Badges */}
        <div
          role="group"
          aria-label="Filter by Madhya Pradesh pilot district"
          className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-0.5 sm:pb-0"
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
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B4EA2] ${
                  active
                    ? 'bg-[#13295B] text-white shadow-xs'
                    : 'bg-[#F6F8FC] text-[#13295B] border border-[#E2E8F0] hover:bg-[#F0F5FF] hover:border-[#2B4EA2]/40'
                }`}
              >
                <span>
                  {dist === 'All'
                    ? language === 'hi'
                      ? 'सभी 5 जिले'
                      : 'All 5 Districts'
                    : dist}
                </span>
                <span
                  className={`px-1.5 py-0.2 rounded text-[10.5px] font-bold tabular-nums ${
                    active
                      ? 'bg-white/15 text-white'
                      : 'bg-white text-slate-600 border border-[#E2E8F0]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: Bilingual Search + PHE Shadow Pilot Tag */}
        <div className="flex items-center gap-2.5 flex-1 sm:flex-initial justify-end min-w-[220px]">
          <label className="relative flex items-center flex-1 sm:w-64 lg:w-72">
            <span className="sr-only">
              Search ward, root cause, or Hindi/English keyword
            </span>
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none"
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
              className="w-full rounded-lg border border-[#CBD5E1] bg-white pl-8 pr-3 py-1.5 text-[12.5px] text-[#0F172A] placeholder:text-slate-400 focus:border-[#2B4EA2] focus:ring-2 focus:ring-[#2B4EA2]/20 focus:outline-none transition-shadow"
            />
          </label>

          <span className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#FFF4EB] border border-[#FED7AA] text-[#9A3412] text-[11px] font-semibold whitespace-nowrap shrink-0">
            <ShieldCheck className="w-3.5 h-3.5 text-[#E86A17]" aria-hidden="true" />
            <span>PHE Shadow Pilot • De-identified Data</span>
          </span>
        </div>
      </div>
    </div>
  );
}
