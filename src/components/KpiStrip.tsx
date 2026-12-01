import { useEffect, useRef, useState } from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import type { KpiSnapshot, LanguageMode } from '../types/domain';

interface KpiStripProps {
  kpi: KpiSnapshot;
  language: LanguageMode;
}

function useCountUp(target: number, durationMs = 450): number {
  const [display, setDisplay] = useState(target);
  const currentRef = useRef(target);

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      currentRef.current = target;
      setDisplay(target);
      return;
    }

    let rafId = 0;
    const startVal = currentRef.current;
    const delta = target - startVal;
    if (Math.abs(delta) < 0.05) {
      currentRef.current = target;
      setDisplay(target);
      return;
    }

    const startTime = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = startVal + delta * eased;
      currentRef.current = next;
      setDisplay(next);
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        currentRef.current = target;
        setDisplay(target);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, durationMs]);

  return display;
}

export function KpiStrip({ kpi, language }: KpiStripProps) {
  const f1Anim = useCountUp(kpi.classificationF1);
  const acceptAnim = useCountUp(kpi.rootCauseAcceptancePct);
  const repeatAnim = useCountUp(kpi.repeatComplaintRatePct);
  const speedAnim = useCountUp(kpi.detectionSpeedHours);
  const closureAnim = useCountUp(kpi.actionClosureRatePct);

  const cards = [
    {
      id: 'kpi-f1',
      label: language === 'hi' ? 'वर्गीकरण F1' : 'Classification F1',
      value: `${f1Anim.toFixed(1)}%`,
      delta: language === 'hi' ? '+1.8% बेसलाइन' : '+1.8% vs baseline',
      trend: 'up' as const,
    },
    {
      id: 'kpi-acceptance',
      label: language === 'hi' ? 'मूल-कारण स्वीकृति' : 'Root-Cause Acceptance',
      value: `${acceptAnim.toFixed(1)}%`,
      delta: language === 'hi' ? 'अधिकारी सत्यापित' : 'Officer verified',
      trend: null,
    },
    {
      id: 'kpi-repeat',
      label: language === 'hi' ? 'पुनरावृत्ति दर' : 'Repeat Complaint Rate',
      value: `${repeatAnim.toFixed(1)}%`,
      delta: `${kpi.repeatRateDeltaPct.toFixed(1)}% vs baseline`,
      trend: 'down' as const,
    },
    {
      id: 'kpi-speed',
      label: language === 'hi' ? 'पहचान गति' : 'Issue Detection Speed',
      value: `${speedAnim.toFixed(1)}`,
      unit: ' hrs',
      delta: language === 'hi' ? 'बनाम 4.5d बेसलाइन' : 'vs 4.5d baseline',
      trend: null,
    },
    {
      id: 'kpi-closure',
      label: language === 'hi' ? 'कार्यवाही समापन' : 'Action Closure Rate',
      value: `${closureAnim.toFixed(1)}%`,
      delta:
        language === 'hi'
          ? `${kpi.completedSteps}/${kpi.totalSteps} पूर्ण`
          : `${kpi.completedSteps}/${kpi.totalSteps} closed`,
      trend: null,
      progressPct: kpi.actionClosureRatePct,
    },
  ];

  return (
    <section
      aria-label="Pilot KPI telemetry"
      className="grid grid-cols-2 md:grid-cols-5 items-stretch overflow-hidden rounded-lg border border-[#D6E2F5] bg-[#FFFFFF]"
    >
      {cards.map((card, idx) => {
        return (
          <article
            key={card.id}
            style={{ animationDelay: `${idx * 35}ms` }}
            className="kpi-cell flex min-w-0 flex-col justify-between gap-1.5 px-3 py-2"
          >
            <div className="flex items-start justify-between gap-1.5">
              <h2 className="text-[11px] leading-snug font-bold text-[#000000]">
                {card.label}
              </h2>
            </div>

            <div className="flex items-end justify-between gap-1.5">
              <p className="font-display text-xl leading-none font-extrabold tracking-tight text-[#000000] tabular-nums whitespace-nowrap">
                {card.value}
                {'unit' in card && card.unit ? (
                  <span className="text-sm font-bold text-[#000000]">{card.unit}</span>
                ) : null}
              </p>

              {'progressPct' in card && (
                <div className="h-1.5 w-12 shrink-0 overflow-hidden rounded-full bg-[#F2F6FD]" aria-hidden="true">
                  <div
                    className="h-full bg-[#046A38] transition-[width] duration-700"
                    style={{ width: `${Math.min(100, card.progressPct ?? 0)}%` }}
                  />
                </div>
              )}
            </div>

            <div className="flex items-center gap-1 text-[10px] font-semibold text-[#000000]">
              {card.trend === 'up' && (
                <TrendingUp className="h-3 w-3 shrink-0 text-[#046A38]" aria-hidden="true" />
              )}
              {card.trend === 'down' && (
                <TrendingDown className="h-3 w-3 shrink-0 text-[#046A38]" aria-hidden="true" />
              )}
              <span>{card.delta}</span>
            </div>
          </article>
        );
      })}
    </section>
  );
}
