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

function useCountUp(target: number, durationMs = 550): number {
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
      label: language === 'hi' ? 'वर्गीकरण F1 स्कोर' : 'Classification F1',
      value: `${f1Anim.toFixed(1)}%`,
      delta: language === 'hi' ? '+1.8% बेसलाइन' : '+1.8% vs baseline',
      tone: 'emerald-up' as const,
      topAccent: 'border-t-[#13295B]',
      icon: BarChart3,
      iconWrap: 'bg-[#F0F5FF] text-[#13295B] border-[#DBEAFE]',
      sparklinePoints: '0,16 12,14 24,11 36,12 48,7 60,4',
      sparkColor: '#2B4EA2',
    },
    {
      id: 'kpi-acceptance',
      label: language === 'hi' ? 'मूल-कारण स्वीकृति' : 'Root-Cause Acceptance',
      value: `${acceptAnim.toFixed(1)}%`,
      delta: language === 'hi' ? 'अधिकारी सत्यापित' : 'Officer verified',
      tone: 'emerald' as const,
      topAccent: 'border-t-[#128937]',
      icon: ShieldCheck,
      iconWrap: 'bg-[#ECFDF3] text-[#128937] border-[#BBF7D0]',
      sparklinePoints: '0,18 12,15 24,13 36,9 48,8 60,5',
      sparkColor: '#128937',
    },
    {
      id: 'kpi-repeat',
      label: language === 'hi' ? 'पुनरावृत्ति शिकायत दर' : 'Repeat Complaint Rate',
      value: `${repeatAnim.toFixed(1)}%`,
      delta: `${kpi.repeatRateDeltaPct.toFixed(1)}%`,
      tone: 'emerald-down' as const,
      topAccent: 'border-t-[#E86A17]',
      icon: RefreshCw,
      iconWrap: 'bg-[#FFF4EB] text-[#E86A17] border-[#FED7AA]',
      sparklinePoints: '0,4 12,6 24,9 36,12 48,15 60,17',
      sparkColor: '#128937',
    },
    {
      id: 'kpi-speed',
      label: language === 'hi' ? 'समस्या पहचान गति' : 'Issue Detection Speed',
      value: `${speedAnim.toFixed(1)}`,
      unit: ' hrs',
      delta: language === 'hi' ? 'बनाम 4.5 दिन बेसलाइन' : 'vs 4.5d baseline',
      tone: 'indigo' as const,
      topAccent: 'border-t-[#2B4EA2]',
      icon: Clock,
      iconWrap: 'bg-[#F0F5FF] text-[#2B4EA2] border-[#DBEAFE]',
      sparklinePoints: '0,5 12,7 24,10 36,13 48,14 60,16',
      sparkColor: '#2B4EA2',
    },
    {
      id: 'kpi-closure',
      label: language === 'hi' ? 'कार्यवाही समापन दर' : 'Action Closure Rate',
      value: `${closureAnim.toFixed(1)}%`,
      delta:
        language === 'hi'
          ? `${kpi.completedSteps}/${kpi.totalSteps} चरण पूर्ण`
          : `${kpi.completedSteps}/${kpi.totalSteps} steps closed`,
      tone: 'closure' as const,
      topAccent: 'border-t-[#128937]',
      icon: CheckCircle2,
      iconWrap: 'bg-[#ECFDF3] text-[#128937] border-[#BBF7D0]',
      progressPct: kpi.actionClosureRatePct,
    },
  ];

  return (
    <section
      aria-label="Pilot KPI telemetry"
      className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 items-stretch"
    >
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <article
            key={card.id}
            style={{ animationDelay: `${idx * 40}ms` }}
            className={`dpi-card border-t-2 ${card.topAccent} p-4 flex flex-col justify-between gap-2.5 animate-fade-slide-up transition-transform duration-200 hover:-translate-y-0.5`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-[11.5px] leading-snug font-semibold text-slate-600">
                  {card.label}
                </h2>
              </div>
              <div
                className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${card.iconWrap}`}
                aria-hidden="true"
              >
                <Icon className="w-3.5 h-3.5" />
              </div>
            </div>

            <div className="flex items-end justify-between gap-2">
              <p className="font-display text-2xl leading-none font-extrabold tracking-tight text-[#13295B] tabular-nums">
                {card.value}
                {'unit' in card && card.unit ? (
                  <span className="text-base font-bold text-slate-600">{card.unit}</span>
                ) : null}
              </p>

              {card.sparklinePoints ? (
                <svg
                  viewBox="0 0 60 20"
                  className="w-14 h-5 shrink-0 opacity-85"
                  fill="none"
                  aria-hidden="true"
                >
                  <polyline
                    points={card.sparklinePoints}
                    stroke={card.sparkColor}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                <div className="w-14 flex flex-col items-end gap-1 shrink-0" aria-hidden="true">
                  <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#128937] transition-all duration-700"
                      style={{ width: `${Math.min(100, card.progressPct ?? 0)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${
                  card.tone === 'emerald' ||
                  card.tone === 'emerald-down' ||
                  card.tone === 'emerald-up'
                    ? 'bg-[#ECFDF3] text-[#128937] border border-[#BBF7D0]'
                    : card.tone === 'indigo'
                    ? 'bg-[#F0F5FF] text-[#2B4EA2] border border-[#DBEAFE]'
                    : 'bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                {card.tone === 'emerald-up' && (
                  <TrendingUp className="w-3 h-3 shrink-0" aria-hidden="true" />
                )}
                {card.tone === 'emerald-down' && (
                  <TrendingDown className="w-3 h-3 shrink-0" aria-hidden="true" />
                )}
                <span>{card.delta}</span>
              </span>
            </div>
          </article>
        );
      })}
    </section>
  );
}
