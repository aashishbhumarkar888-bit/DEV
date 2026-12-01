import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowUpRight, ShieldAlert } from 'lucide-react';
import type { HollowClosureMetrics } from '../lib/hollowClosure';
import type { DistrictFilter, LanguageMode } from '../types/domain';
import { RedactedText } from './RedactedText';

interface HollowClosureAuditViewProps {
  language: LanguageMode;
  metrics: HollowClosureMetrics;
  selectedDistrict: DistrictFilter;
  onInspectCluster: (clusterId: string) => void;
}

export function HollowClosureAuditView({
  language,
  metrics,
  selectedDistrict,
  onInspectCluster,
}: HollowClosureAuditViewProps) {
  const scopedTickets =
    selectedDistrict === 'All'
      ? metrics.reopenedTickets
      : metrics.reopenedTickets.filter((t) => t.district === selectedDistrict);

  const scopedWards =
    selectedDistrict === 'All'
      ? metrics.topHollowWards
      : metrics.topHollowWards.filter((w) => w.district === selectedDistrict);

  return (
    <section
      aria-label="Hollow-Closure Audit"
      className="flex flex-col gap-5 animate-fade-slide-up"
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#D95300] text-[#FFFFFF] flex items-center justify-center shrink-0">
            <ShieldAlert className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-[#000000]">
              {language === 'hi'
                ? 'हॉलो-क्लोज़र ऑडिट (14-दिवसीय पुनरावृत्ति)'
                : 'Hollow-Closure Audit (14-Day Reopen Telemetry)'}
            </h1>
            <p className="text-[13px] font-medium text-[#000000]">
              Comparing CM Portal raw closure rate ({metrics.rawClosureRatePct.toFixed(1)}%)
              against verified non-repeat resolution ({metrics.verifiedResolutionRatePct.toFixed(1)}%).
            </p>
          </div>
        </div>
      </header>

      {/* Recharts District Comparison + At-Risk Ward Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <article className="lg:col-span-7 dpi-card p-5 flex flex-col gap-3 border-t-[3px] border-t-[#0B3D91]">
          <h2 className="font-display text-base font-bold text-[#000000]">
            District Raw Closure vs Verified Resolution (%)
          </h2>
          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={metrics.byDistrict}
                margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#D6E2F5" />
                <XAxis dataKey="district" tick={{ fontSize: 12, fill: '#000000', fontWeight: 600 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#000000', fontWeight: 600 }} />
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
                <Bar
                  dataKey="rawClosureRatePct"
                  name="Portal Raw Closure %"
                  fill="#0B3D91"
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="verifiedResolutionRatePct"
                  name="Verified Resolution %"
                  fill="#046A38"
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="lg:col-span-5 dpi-card p-5 flex flex-col gap-3 border-t-[3px] border-t-[#D95300]">
          <h2 className="font-display text-base font-bold text-[#000000]">
            At-Risk Wards (14-Day Reopen Density)
          </h2>
          <div className="flex flex-col gap-2.5">
            {scopedWards.map((w) => (
              <div
                key={`${w.district}-${w.ward}`}
                className="rounded-lg border border-[#D6E2F5] bg-[#FFFFFF] p-3 flex items-center justify-between gap-2"
              >
                <div>
                  <p className="text-sm font-bold text-[#000000]">
                    {w.ward}, {w.district}
                  </p>
                  <p className="text-xs font-medium text-[#000000] tabular-nums">
                    {w.reopenedCount} reopened out of {w.totalTickets} tickets
                  </p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-bold tabular-nums ${
                    w.hollowRatePct >= 30
                      ? 'bg-[#D95300] text-[#FFFFFF]'
                      : w.hollowRatePct > 0
                      ? 'bg-[#FFF2E8] text-[#000000] border border-[#D6E2F5]'
                      : 'bg-[#046A38] text-[#FFFFFF]'
                  }`}
                >
                  {w.hollowRatePct.toFixed(1)}% Repeat
                </span>
              </div>
            ))}
          </div>
        </article>
      </div>

      {/* Reopened / Repeat Tickets Table */}
      <article className="dpi-card overflow-hidden">
        <header className="px-5 py-4 border-b border-[#D6E2F5] flex items-center justify-between bg-[#F2F6FD]">
          <h2 className="font-display text-base font-bold text-[#000000]">
            Reopened &amp; 14-Day Repeat Grievances ({scopedTickets.length})
          </h2>
        </header>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#D6E2F5] bg-[#FFFFFF] text-xs font-bold text-[#000000]">
                <th className="py-3 px-4">Ticket ID</th>
                <th className="py-3 px-4">District • Ward</th>
                <th className="py-3 px-4">Zero-PII Grievance Text</th>
                <th className="py-3 px-4 text-right">Reopens</th>
                <th className="py-3 px-4 text-right">Cluster</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D6E2F5] text-[13px] bg-[#FFFFFF]">
              {scopedTickets.map((t) => (
                <tr key={t.id} className="hover:bg-[#F2F6FD]/50">
                  <td className="py-3 px-4 font-mono text-xs font-bold text-[#000000] whitespace-nowrap">
                    #{t.id}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap text-[#000000] font-semibold">
                    {t.district} • {t.ward}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-[#000000] max-w-md">
                    <RedactedText text={t.redactedText} />
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#D95300] text-[#FFFFFF] text-xs font-bold tabular-nums">
                      {t.reopenCount}x
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onInspectCluster(t.clusterId)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0B3D91] text-[#FFFFFF] text-xs font-bold hover:bg-[#0B3D91] transition-colors"
                    >
                      Inspect in Copilot
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  );
}
