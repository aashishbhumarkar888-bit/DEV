import { useMemo, useState } from 'react';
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
import {
  AlertTriangle,
  ArrowUpRight,
  Calendar,
  Flame,
  TrendingUp,
} from 'lucide-react';
import { THIRTY_DAY_TREND_SERIES } from '../data/syntheticData';
import type { TrendAlert } from '../lib/clusterEngine';
import {
  computeRangeScopedAlerts,
  selectTrendSeriesByRange,
} from '../lib/predictiveRisk';
import type {
  DistrictFilter,
  GrievanceTicket,
  LanguageMode,
  RootCauseCluster,
  TrendDateRange,
} from '../types/domain';

interface TrendAlertsViewProps {
  language: LanguageMode;
  alerts: TrendAlert[];
  clusters: RootCauseCluster[];
  tickets: GrievanceTicket[];
  selectedDistrict: DistrictFilter;
  onInspectCluster: (clusterId: string) => void;
}

const DATE_RANGES: Array<{
  id: TrendDateRange;
  labelEn: string;
  labelHi: string;
  windowLabel: string;
}> = [
  { id: '7d', labelEn: 'Last 7 Days', labelHi: 'पिछले 7 दिन', windowLabel: '7-Day' },
  { id: '14d', labelEn: 'Last 14 Days', labelHi: 'पिछले 14 दिन', windowLabel: '14-Day' },
  { id: '30d', labelEn: 'Last 30 Days', labelHi: 'पिछले 30 दिन', windowLabel: '30-Day' },
];

export function TrendAlertsView({
  language,
  alerts,
  clusters,
  tickets,
  selectedDistrict,
  onInspectCluster,
}: TrendAlertsViewProps) {
  const [dateRange, setDateRange] = useState<TrendDateRange>('7d');

  const activeRangeMeta =
    DATE_RANGES.find((r) => r.id === dateRange) ?? DATE_RANGES[0];

  const chartSeries = useMemo(
    () => selectTrendSeriesByRange(dateRange, THIRTY_DAY_TREND_SERIES),
    [dateRange]
  );

  const rangeAlerts = useMemo(() => {
    const scoped =
      selectedDistrict === 'All'
        ? alerts
        : alerts.filter((a) => a.district === selectedDistrict);
    return computeRangeScopedAlerts(scoped, clusters, tickets, dateRange);
  }, [alerts, clusters, tickets, selectedDistrict, dateRange]);

  const periodTotalVolume = useMemo(() => {
    return chartSeries.reduce(
      (sum, row) =>
        sum + row.bhopal + row.indore + row.gwalior + row.jabalpur + row.ujjain,
      0
    );
  }, [chartSeries]);

  return (
    <section
      aria-label="Velocity-based trend alerts"
      className="flex flex-col gap-5 animate-fade-slide-up"
    >
      {/* Header + Date-Range Filter */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#D95300] text-[#FFFFFF] flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-[#000000]">
              {language === 'hi'
                ? 'वेग आधारित ट्रेंड अलर्ट एवं स्पाइक मॉनिटर'
                : 'Velocity-Based Trend Alerts (Surge Monitor)'}
            </h1>
            <p className="text-[13px] font-medium text-[#000000]">
              {activeRangeMeta.windowLabel} grievance volume acceleration ({periodTotalVolume}{' '}
              total calls logged) across 5 MP pilot districts.
            </p>
          </div>
        </div>

        {/* Date-Range Filter Pill Group */}
        <div
          role="group"
          aria-label="Trend date range filter"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFFFFF] border-2 border-[#0B3D91] p-1"
        >
          <span className="inline-flex items-center gap-1 px-2 text-xs font-bold text-[#000000]">
            <Calendar className="w-3.5 h-3.5 text-[#0B3D91]" aria-hidden="true" />
            <span className="hidden sm:inline">Window:</span>
          </span>
          {DATE_RANGES.map((opt) => {
            const active = dateRange === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setDateRange(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91] ${
                  active
                    ? 'bg-[#0B3D91] text-[#FFFFFF]'
                    : 'bg-[#FFFFFF] text-[#000000] hover:bg-[#F2F6FD]'
                }`}
              >
                {language === 'hi' ? opt.labelHi : opt.labelEn}
              </button>
            );
          })}
        </div>
      </header>

      {/* Recharts District Trend Area Chart — Strictly Orange, Blue, Green with Black labels */}
      <article className="dpi-card p-5 flex flex-col gap-3 border-t-[3px] border-t-[#0B3D91]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-[#000000]">
            {activeRangeMeta.windowLabel} District Grievance Velocity Trend ({chartSeries[0]?.day}{' '}
            – {chartSeries[chartSeries.length - 1]?.day})
          </h2>
          <span className="px-2.5 py-0.5 rounded-full bg-[#F2F6FD] border border-[#D6E2F5] text-xs font-bold text-[#000000] tabular-nums">
            {chartSeries.length} Daily Checkpoints
          </span>
        </div>

        <div className="w-full h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartSeries}
              margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#D6E2F5" />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 11, fill: '#000000', fontWeight: 600 }}
                interval={dateRange === '30d' ? 3 : dateRange === '14d' ? 1 : 0}
              />
              <YAxis tick={{ fontSize: 12, fill: '#000000', fontWeight: 600 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderColor: '#0B3D91',
                  color: '#000000',
                  borderRadius: '8px',
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: 12, color: '#000000' }}
                formatter={(value) => (
                  <span className="text-[#000000] font-semibold">{value}</span>
                )}
              />
              <Area
                type="monotone"
                dataKey="bhopal"
                name="Bhopal"
                stroke="#D95300"
                fill="#FFF2E8"
                strokeWidth={2.5}
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="indore"
                name="Indore"
                stroke="#FF671F"
                fill="#FFF2E8"
                strokeWidth={2}
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="gwalior"
                name="Gwalior"
                stroke="#0B3D91"
                fill="#F2F6FD"
                strokeWidth={2.2}
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="jabalpur"
                name="Jabalpur"
                stroke="#046A38"
                fill="#EAF7EF"
                strokeWidth={2}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </article>

      {/* Ranked Velocity Spike Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rangeAlerts.map((alert) => (
          <article
            key={alert.clusterId}
            className="dpi-card p-5 flex flex-col gap-3 border-l-4 border-l-[#D95300] transition-transform duration-200 hover:-translate-y-0.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#000000]">
                <AlertTriangle
                  className="w-4 h-4 text-[#D95300]"
                  aria-hidden="true"
                />
                {alert.district} • {alert.ward}
              </span>
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFF2E8] border border-[#D6E2F5] text-[#000000] text-[11px] font-bold tabular-nums">
                  <Flame className="w-3 h-3 text-[#D95300]" aria-hidden="true" />
                  Predictive Risk {alert.predictiveProbabilityPct}%
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#D95300] text-[#FFFFFF] text-xs font-bold tabular-nums">
                  +{alert.periodVelocityPct}% ({activeRangeMeta.windowLabel})
                </span>
              </div>
            </div>

            <h2 className="font-display text-base font-bold text-[#000000]">
              {language === 'hi' ? alert.titleHi : alert.titleEn}
            </h2>

            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#000000] tabular-nums">
              <span>{alert.periodTicketVolume} Est. Period Tickets</span>
              <span aria-hidden="true">•</span>
              <span>{alert.repeatDensityPct}% 14d Repeat Density</span>
              <span aria-hidden="true">•</span>
              <span>{alert.hollowClosureRisk} Hollow-Closure Risk</span>
            </div>

            <div className="flex justify-end pt-2 border-t border-[#D6E2F5]">
              <button
                type="button"
                onClick={() => onInspectCluster(alert.clusterId)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0B3D91] text-[#FFFFFF] text-xs font-bold hover:bg-[#0B3D91] transition-colors"
              >
                <span>Inspect in Copilot</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
