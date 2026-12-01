import { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Clock,
  RefreshCw,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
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
      deltaBg: 'bg-[#EAF7EF] border-[#9EDBB5]',
      trend: 'up' as const,
      topAccent: 'border-t-[#0B3D91]',
      icon: BarChart3,
      iconWrap: 'bg-[#0B3D91] text-[#FFFFFF]',
      sparklinePoints: '0,16 12,14 24,11 36,12 48,7 60,4',
      sparkColor: '#0B3D91',
    },
    {
      id: 'kpi-acceptance',
      label: language === 'hi' ? 'मूल-कारण स्वीकृति' : 'Root-Cause Acceptance',
      value: `${acceptAnim.toFixed(1)}%`,
      delta: language === 'hi' ? 'अधिकारी सत्यापित' : 'Officer verified',
      deltaBg: 'bg-[#EAF7EF] border-[#9EDBB5]',
      trend: 'none' as const,
      topAccent: 'border-t-[#046A38]',
      icon: ShieldCheck,
      iconWrap: 'bg-[#046A38] text-[#FFFFFF]',
      sparklinePoints: '0,18 12,15 24,13 36,9 48,8 60,5',
      sparkColor: '#046A38',
    },
    {
      id: 'kpi-repeat',
      label: language === 'hi' ? 'पुनरावृत्ति दर' : 'Repeat Complaint Rate',
      value: `${repeatAnim.toFixed(1)}%`,
      delta: `${kpi.repeatRateDeltaPct.toFixed(1)}% vs baseline`,
      deltaBg: 'bg-[#EAF7EF] border-[#9EDBB5]',
      trend: 'down' as const,
      topAccent: 'border-t-[#D95300]',
      icon: RefreshCw,
      iconWrap: 'bg-[#D95300] text-[#FFFFFF]',
      sparklinePoints: '0,4 12,6 24,9 36,12 48,15 60,17',
      sparkColor: '#D95300',
    },
    {
      id: 'kpi-speed',
      label: language === 'hi' ? 'पहचान गति' : 'Issue Detection Speed',
      value: `${speedAnim.toFixed(1)}`,
      unit: ' hrs',
      delta: language === 'hi' ? 'बनाम 4.5d बेसलाइन' : 'vs 4.5d baseline',
      deltaBg: 'bg-[#EBF2FF] border-[#BFD4F7]',
      trend: 'none' as const,
      topAccent: 'border-t-[#0B3D91]',
      icon: Clock,
      iconWrap: 'bg-[#0B3D91] text-[#FFFFFF]',
      sparklinePoints: '0,5 12,7 24,10 36,13 48,14 60,16',
      sparkColor: '#0B3D91',
    },
    {
      id: 'kpi-closure',
      label: language === 'hi' ? 'कार्यवाही समापन' : 'Action Closure Rate',
      value: `${closureAnim.toFixed(1)}%`,
      delta:
        language === 'hi'
          ? `${kpi.completedSteps}/${kpi.totalSteps} पूर्ण`
          : `${kpi.completedSteps}/${kpi.totalSteps} closed`,
      deltaBg: 'bg-[#EAF7EF] border-[#9EDBB5]',
      trend: 'none' as const,
      topAccent: 'border-t-[#046A38]',
      icon: CheckCircle2,
      iconWrap: 'bg-[#046A38] text-[#FFFFFF]',
      progressPct: kpi.actionClosureRatePct,
    },
  ];

  return (
    <section
      aria-label="Pilot KPI telemetry"
      className="grid grid-cols-2 md:grid-cols-5 gap-3 items-stretch"
    >
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <article
            key={card.id}
            style={{ animationDelay: `${idx * 35}ms` }}
            className={`dpi-card border-t-[3px] ${card.topAccent} p-3 flex flex-col justify-between gap-2 animate-fade-slide-up transition-transform duration-200 hover:-translate-y-0.5 min-w-0`}
          >
            <div className="flex items-start justify-between gap-1.5">
              <h2 className="text-[11.5px] leading-snug font-bold text-[#000000] truncate">
                {card.label}
              </h2>
              <div
                className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${card.iconWrap}`}
                aria-hidden="true"
              >
                <Icon className="w-3.5 h-3.5" />
              </div>
            </div>

            <div className="flex items-end justify-between gap-1.5">
              <p className="font-display text-xl lg:text-2xl leading-none font-extrabold tracking-tight text-[#000000] tabular-nums whitespace-nowrap">
                {card.value}
                {'unit' in card && card.unit ? (
                  <span className="text-sm font-bold text-[#111111]">{card.unit}</span>
                ) : null}
              </p>

              {card.sparklinePoints ? (
                <svg
                  viewBox="0 0 60 20"
                  className="w-11 lg:w-14 h-4 shrink-0"
                  fill="none"
                  aria-hidden="true"
                >
                  <polyline
                    points={card.sparklinePoints}
                    stroke={card.sparkColor}
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                <div className="w-12 lg:w-16 flex flex-col items-end gap-1 shrink-0" aria-hidden="true">
                  <div className="w-full h-2 rounded-full bg-[#EBF2FF] border border-[#BFD4F7] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#046A38] transition-[width] duration-700"
                      style={{ width: `${Math.min(100, card.progressPct ?? 0)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10.5px] font-bold text-[#000000] tabular-nums max-w-full truncate ${card.deltaBg}`}
              >
                {card.trend === 'up' && (
                  <TrendingUp className="w-3 h-3 shrink-0 text-[#046A38]" aria-hidden="true" />
                )}
                {card.trend === 'down' && (
                  <TrendingDown className="w-3 h-3 shrink-0 text-[#046A38]" aria-hidden="true" />
                )}
                <span className="truncate">{card.delta}</span>
              </span>
            </div>
          </article>
        );
      })}
    </section>
  );
}
