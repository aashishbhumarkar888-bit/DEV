import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, ArrowUpRight, TrendingUp } from 'lucide-react';
import { SEVEN_DAY_TREND_SERIES } from '../data/syntheticData';
import type { TrendAlert } from '../lib/clusterEngine';
import type { DistrictFilter, LanguageMode } from '../types/domain';

interface TrendAlertsViewProps {
  language: LanguageMode;
  alerts: TrendAlert[];
  selectedDistrict: DistrictFilter;
  onInspectCluster: (clusterId: string) => void;
}

export function TrendAlertsView({
  language,
  alerts,
  selectedDistrict,
  onInspectCluster,
}: TrendAlertsViewProps) {
  const scopedAlerts =
    selectedDistrict === 'All'
      ? alerts
      : alerts.filter((a) => a.district === selectedDistrict);

  return (
    <section aria-label="Velocity-based trend alerts" className="flex flex-col gap-5 animate-fade-slide-up">
      <header className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#FFF4EB] border border-[#FED7AA] text-[#E86A17] flex items-center justify-center shrink-0">
          <TrendingUp className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <h1 className="font-display text-xl font-bold text-[#13295B]">
            {language === 'hi'
              ? '48-घंटे वेग आधारित ट्रेंड अलर्ट'
              : 'Velocity-Based Trend Alerts (48h Surge Monitor)'}
          </h1>
          <p className="text-[13px] text-slate-600">
            7-day grievance volume acceleration and high-repeat spatial spike detection across 5
            districts.
          </p>
        </div>
      </header>

      {/* Recharts 7-Day Trend Area Chart */}
      <article className="dpi-card p-5 flex flex-col gap-3">
        <h2 className="font-display text-base font-bold text-[#13295B]">
          7-Day District Grievance Velocity Trend
        </h2>
        <div className="w-full h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={SEVEN_DAY_TREND_SERIES}
              margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#13295B' }} />
              <YAxis tick={{ fontSize: 12, fill: '#475569' }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Area
                type="monotone"
                dataKey="bhopal"
                name="Bhopal"
                stroke="#C92A2A"
                fill="#FEE2E2"
                strokeWidth={2}
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="indore"
                name="Indore"
                stroke="#E86A17"
                fill="#FFF4EB"
                strokeWidth={2}
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="gwalior"
                name="Gwalior"
                stroke="#2B4EA2"
                fill="#DBEAFE"
                strokeWidth={2}
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="jabalpur"
                name="Jabalpur"
                stroke="#128937"
                fill="#ECFDF3"
                strokeWidth={2}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </article>

      {/* Ranked Velocity Spike Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {scopedAlerts.map((alert) => (
          <article
            key={alert.clusterId}
            className="dpi-card p-5 flex flex-col gap-3 transition-transform duration-200 hover:-translate-y-0.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <AlertTriangle
                  className={`w-4 h-4 ${
                    alert.hollowClosureRisk === 'High'
                      ? 'text-[#C92A2A]'
                      : 'text-[#E86A17]'
                  }`}
                  aria-hidden="true"
                />
                {alert.district} • {alert.ward}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#FFF5F5] border border-[#FECACA] text-[#C92A2A] text-xs font-bold tabular-nums">
                +{alert.velocityChangePct}% in 48h
              </span>
            </div>

            <h2 className="font-display text-base font-bold text-[#13295B]">
              {language === 'hi' ? alert.titleHi : alert.titleEn}
            </h2>

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 tabular-nums">
              <span>{alert.ticketCount} Linked Tickets</span>
              <span aria-hidden="true">•</span>
              <span>{alert.repeatDensityPct}% 14d Repeat Density</span>
              <span aria-hidden="true">•</span>
              <span>{alert.hollowClosureRisk} Hollow-Closure Risk</span>
            </div>

            <div className="flex justify-end pt-2 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => onInspectCluster(alert.clusterId)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#13295B] text-white text-xs font-semibold hover:bg-[#0C1C40] transition-colors"
              >
                <span>Inspect in Copilot</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#FF8C42]" aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
