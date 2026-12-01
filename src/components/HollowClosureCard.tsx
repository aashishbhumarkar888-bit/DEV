import { useEffect, useState } from 'react';
import { AlertTriangle, ArrowRight, ShieldCheck } from 'lucide-react';
import type { HollowClosureMetrics } from '../lib/hollowClosure';
import type { DistrictFilter, LanguageMode } from '../types/domain';

interface HollowClosureCardProps {
  language: LanguageMode;
  metrics: HollowClosureMetrics;
  selectedDistrict: DistrictFilter;
  onInspectReopened: () => void;
}

export function HollowClosureCard({
  language,
  metrics,
  selectedDistrict,
  onInspectReopened,
}: HollowClosureCardProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const districtRow =
    selectedDistrict !== 'All'
      ? metrics.byDistrict.find((d) => d.district === selectedDistrict)
      : null;

  const rawRate = districtRow ? districtRow.rawClosureRatePct : metrics.rawClosureRatePct;
  const verifiedRate = districtRow
    ? districtRow.verifiedResolutionRatePct
    : metrics.verifiedResolutionRatePct;
  const gapRate = districtRow
    ? districtRow.hollowClosureGapPct
    : metrics.hollowClosureGapPct;
  const reopenedCount = districtRow
    ? districtRow.reopenedCount
    : metrics.reopenedTickets.length;

  return (
    <article className="dpi-card p-4 flex flex-col gap-3.5 animate-fade-slide-up border-t-[3px] border-t-[#D95300]">
      <header className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-[#D95300] text-[#FFFFFF] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          </div>
          <h2 className="font-display text-[14.5px] font-bold text-[#000000] truncate">
            {language === 'hi' ? 'हॉलो-क्लोज़र डिटेक्टर' : 'Hollow-Closure Detector'}
          </h2>
        </div>

        <span
          title="Hollow-Closure Gap: Raw Portal Closure minus Verified Resolution"
          className="inline-flex px-2.5 py-0.5 rounded-full bg-[#D95300] text-[#FFFFFF] text-[11px] font-bold tabular-nums whitespace-nowrap shrink-0"
        >
          -{gapRate.toFixed(1)}% Gap
        </span>
      </header>

      {/* Dual Animated Comparison Bars: Ashoka Blue vs India Green */}
      <div
        className="flex flex-col gap-3"
        role="img"
        aria-label={`Raw portal closure ${rawRate.toFixed(1)}% versus verified resolution ${verifiedRate.toFixed(1)}%`}
      >
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#000000]">
              {language === 'hi' ? 'पोर्टल क्लोज़र दर' : 'Portal Raw Closure Rate'}
            </span>
            <span className="font-bold text-[#000000] tabular-nums">
              {rawRate.toFixed(1)}%
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-[#F2F6FD] border border-[#D6E2F5] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0B3D91] transition-[width] duration-700 ease-out"
              style={{ width: mounted ? `${Math.min(100, rawRate)}%` : '0%' }}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#000000]">
              {language === 'hi'
                ? 'सत्यापित गैर-पुनरावृत्ति समाधान'
                : 'Verified Non-Repeat Resolution'}
            </span>
            <span className="font-bold text-[#000000] tabular-nums">
              {verifiedRate.toFixed(1)}%
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-[#EAF7EF] border border-[#D6E2F5] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#046A38] transition-[width] duration-700 ease-out"
              style={{ width: mounted ? `${Math.min(100, verifiedRate)}%` : '0%' }}
            />
          </div>
        </div>
      </div>

      {/* Saffron Orange Warning Callout + Inspect Action */}
      <div className="rounded-xl bg-[#FFF2E8] border border-[#D6E2F5] p-3 flex flex-col gap-2">
        <div className="flex items-start gap-2.5">
          <AlertTriangle
            className="w-4 h-4 text-[#D95300] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p className="text-[12.5px] leading-5 text-[#000000] font-semibold">
            {language === 'hi'
              ? `${reopenedCount} बंद की गईं शिकायतें 14 दिनों के भीतर पुनः खुलीं या दोहराई गईं।`
              : `${reopenedCount} closed tickets in ${
                  selectedDistrict === 'All'
                    ? 'Bhopal Ward 12 & pilot wards'
                    : selectedDistrict
                } reopened or recurred within 14 days.`}
          </p>
        </div>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onInspectReopened}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#000000] bg-[#FFFFFF] border border-[#0B3D91] hover:bg-[#F2F6FD] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91] rounded-lg px-2.5 py-1.5 transition-colors"
          >
            <span>
              {language === 'hi'
                ? 'पुनः खुले टिकट देखें'
                : 'Inspect Reopened Tickets'}
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-[#0B3D91]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
