import { useEffect, useMemo } from 'react';
import {
  BarChart3,
  Download,
  FileText,
  Flame,
  Languages,
  Printer,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  exportAuditLogToCsv,
  exportExecutiveReportToCsv,
  type ExecutiveDistrictReportRow,
} from '../lib/csvExport';
import type { HollowClosureMetrics } from '../lib/hollowClosure';
import { computePredictiveHollowRisk } from '../lib/predictiveRisk';
import type {
  AuditEntry,
  GrievanceTicket,
  KpiSnapshot,
  LanguageMode,
  RootCauseCluster,
} from '../types/domain';

interface AdminReportPanelProps {
  open: boolean;
  onClose: () => void;
  language: LanguageMode;
  kpi: KpiSnapshot;
  hollowMetrics: HollowClosureMetrics;
  clusters: RootCauseCluster[];
  tickets: GrievanceTicket[];
  auditEntries: AuditEntry[];
  onExportToast: (message: string) => void;
}

export function AdminReportPanel({
  open,
  onClose,
  language,
  kpi,
  hollowMetrics,
  clusters,
  tickets,
  auditEntries,
  onExportToast,
}: AdminReportPanelProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const districtRows = useMemo<ExecutiveDistrictReportRow[]>(() => {
    return hollowMetrics.byDistrict.map((d) => {
      const districtClusters = clusters.filter((c) => c.district === d.district);
      const highPredCount = districtClusters.filter((c) => {
        const cTickets = tickets.filter((t) => t.clusterId === c.id);
        return computePredictiveHollowRisk(c, cTickets).level === 'High';
      }).length;
      const acceptedCount = districtClusters.filter(
        (c) => c.officerStatus === 'Accepted' || c.officerStatus === 'Edited'
      ).length;

      return {
        district: d.district,
        totalTickets: d.totalTickets,
        rawClosureRatePct: d.rawClosureRatePct,
        verifiedResolutionRatePct: d.verifiedResolutionRatePct,
        hollowClosureGapPct: d.hollowClosureGapPct,
        reopenedCount: d.reopenedCount,
        activeClusters: districtClusters.length,
        highPredictiveRiskCount: highPredCount,
        officerAcceptedCount: acceptedCount,
      };
    });
  }, [hollowMetrics.byDistrict, clusters, tickets]);

  const clusterAnalysisRows = useMemo(() => {
    return clusters.map((cluster) => {
      const cTickets = tickets.filter((t) => t.clusterId === cluster.id);
      const predictive = computePredictiveHollowRisk(cluster, cTickets);
      const completedSteps = cluster.preventiveSteps.filter((s) => s.completed).length;
      return {
        cluster,
        ticketCount: cTickets.length,
        reopenedCount: cTickets.filter((t) => t.repeatWithin14Days).length,
        predictive,
        completedSteps,
        totalSteps: cluster.preventiveSteps.length,
      };
    });
  }, [clusters, tickets]);

  const languageStats = useMemo(() => {
    const hi = tickets.filter((t) => t.language === 'hi').length;
    const hinglish = tickets.filter((t) => t.language === 'hinglish').length;
    const en = tickets.filter((t) => t.language === 'en').length;
    const totalPiiRedacted = tickets.reduce((acc, t) => acc + t.piiRedactedCount, 0);
    return { hi, hinglish, en, totalPiiRedacted };
  }, [tickets]);

  if (!open) return null;

  const highRiskClustersTotal = clusterAnalysisRows.filter(
    (r) => r.predictive.level === 'High'
  ).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#0B3D91]/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-report-title"
      aria-describedby="admin-report-subtitle"
    >
      <div className="w-full max-w-6xl max-h-[92vh] rounded-xl bg-[#FFFFFF] border-2 border-[#0B3D91] shadow-2xl overflow-hidden flex flex-col animate-fade-slide-up">
        <div className="h-[4px] w-full dpi-tricolor-bar shrink-0" aria-hidden="true" />

        {/* Solid Ashoka Blue Executive Header */}
        <header className="bg-[#0B3D91] text-[#FFFFFF] px-5 py-4 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#D95300] text-[#FFFFFF] flex items-center justify-center shrink-0">
              <BarChart3 className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="admin-report-title"
                  className="font-display text-lg font-bold text-[#FFFFFF]"
                >
                  {language === 'hi'
                    ? 'प्रशासनिक कार्यकारी रिपोर्ट एवं पूर्ण विश्लेषण (NivaranIQ 181)'
                    : 'Executive Admin Report & System Analysis — NivaranIQ 181'}
                </h2>
                <span className="px-2 py-0.5 rounded bg-[#046A38] text-[#FFFFFF] text-[11px] font-bold">
                  Ctrl+Shift+A
                </span>
              </div>
              <p id="admin-report-subtitle" className="text-xs text-[#FFFFFF] mt-0.5">
                Statewide CM Helpline 181 (PHE Pilot — 5 Districts) • Zero-PII &amp; Advisory-Only
                Verified Telemetry
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                exportExecutiveReportToCsv(districtRows);
                onExportToast(
                  `Exported full 5-district Executive Admin Report CSV (${districtRows.length} rows).`
                );
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#046A38] text-[#FFFFFF] hover:bg-[#03522B] text-xs font-bold transition-colors"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export Executive CSV</span>
            </button>

            <button
              type="button"
              onClick={() => {
                exportAuditLogToCsv(auditEntries);
                onExportToast(
                  `Exported ${auditEntries.length} immutable Zero-PII audit records.`
                );
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#D95300] text-[#FFFFFF] hover:bg-[#B84400] text-xs font-bold transition-colors"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export Audit CSV</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#FFFFFF] text-[#000000] hover:bg-[#EBF2FF] text-xs font-bold transition-colors"
            >
              <Printer className="w-3.5 h-3.5 text-[#0B3D91]" aria-hidden="true" />
              <span>Print</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Admin Panel"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#072B6B] text-[#FFFFFF] hover:bg-[#D95300] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Scrollable Executive Analysis Body */}
        <div className="p-5 overflow-y-auto flex flex-col gap-5 bg-[#F4F7FC]">
          {/* Section 1: 6 Executive Metric Cards */}
          <section
            aria-label="Executive KPI summary"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 shrink-0"
          >
            <div className="dpi-card p-3.5 border-t-[3px] border-t-[#0B3D91]">
              <p className="text-[11px] font-bold uppercase text-[#111111]">Classification F1</p>
              <p className="font-display text-2xl font-extrabold text-[#000000] tabular-nums mt-1">
                {kpi.classificationF1.toFixed(1)}%
              </p>
              <p className="text-[11px] font-semibold text-[#111111] mt-0.5">
                {tickets.length} Total Tickets
              </p>
            </div>

            <div className="dpi-card p-3.5 border-t-[3px] border-t-[#046A38]">
              <p className="text-[11px] font-bold uppercase text-[#111111]">Officer Acceptance</p>
              <p className="font-display text-2xl font-extrabold text-[#000000] tabular-nums mt-1">
                {kpi.rootCauseAcceptancePct.toFixed(1)}%
              </p>
              <p className="text-[11px] font-semibold text-[#111111] mt-0.5">
                Human-in-the-Loop
              </p>
            </div>

            <div className="dpi-card p-3.5 border-t-[3px] border-t-[#D95300]">
              <p className="text-[11px] font-bold uppercase text-[#111111]">Hollow-Closure Gap</p>
              <p className="font-display text-2xl font-extrabold text-[#000000] tabular-nums mt-1">
                -{hollowMetrics.hollowClosureGapPct.toFixed(1)}%
              </p>
              <p className="text-[11px] font-semibold text-[#111111] mt-0.5">
                {hollowMetrics.reopenedTickets.length} Reopened (14d)
              </p>
            </div>

            <div className="dpi-card p-3.5 border-t-[3px] border-t-[#D95300]">
              <p className="text-[11px] font-bold uppercase text-[#111111]">Predictive Alerts</p>
              <p className="font-display text-2xl font-extrabold text-[#000000] tabular-nums mt-1">
                {highRiskClustersTotal}/{clusters.length}
              </p>
              <p className="text-[11px] font-semibold text-[#111111] mt-0.5">
                High-Velocity Risk
              </p>
            </div>

            <div className="dpi-card p-3.5 border-t-[3px] border-t-[#046A38]">
              <p className="text-[11px] font-bold uppercase text-[#111111]">Action Closure</p>
              <p className="font-display text-2xl font-extrabold text-[#000000] tabular-nums mt-1">
                {kpi.actionClosureRatePct.toFixed(1)}%
              </p>
              <p className="text-[11px] font-semibold text-[#111111] mt-0.5">
                {kpi.completedSteps}/{kpi.totalSteps} Steps Closed
              </p>
            </div>

            <div className="dpi-card p-3.5 border-t-[3px] border-t-[#0B3D91]">
              <p className="text-[11px] font-bold uppercase text-[#111111]">Zero-PII Scrubbed</p>
              <p className="font-display text-2xl font-extrabold text-[#000000] tabular-nums mt-1">
                {languageStats.totalPiiRedacted}
              </p>
              <p className="text-[11px] font-semibold text-[#111111] mt-0.5">
                100% Redacted
              </p>
            </div>
          </section>

          {/* Section 2: District Performance & Hollow-Closure Matrix */}
          <article className="dpi-card overflow-hidden shrink-0">
            <header className="px-4 py-3 bg-[#EBF2FF] border-b border-[#BFD4F7] flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-[#000000]">
                1. Five-District Executive Performance &amp; Hollow-Closure Matrix
              </h3>
              <span className="text-xs font-bold text-[#000000]">
                PHE Water Supply Pilot
              </span>
            </header>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F4F7FC] border-b border-[#BFD4F7] text-xs font-bold text-[#000000]">
                    <th className="py-2.5 px-4">District</th>
                    <th className="py-2.5 px-4 text-right">Tickets</th>
                    <th className="py-2.5 px-4 text-right">Raw Closure %</th>
                    <th className="py-2.5 px-4 text-right">Verified Resolution %</th>
                    <th className="py-2.5 px-4 text-right">Hollow Gap</th>
                    <th className="py-2.5 px-4 text-right">14d Reopened</th>
                    <th className="py-2.5 px-4 text-right">High Predictive Risk</th>
                    <th className="py-2.5 px-4 text-right">Officer Verified</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#BFD4F7] bg-[#FFFFFF] text-xs">
                  {districtRows.map((row) => (
                    <tr key={row.district} className="hover:bg-[#EBF2FF]/50">
                      <td className="py-2.5 px-4 font-bold text-[#000000]">{row.district}</td>
                      <td className="py-2.5 px-4 text-right font-semibold text-[#000000] tabular-nums">
                        {row.totalTickets}
                      </td>
                      <td className="py-2.5 px-4 text-right font-semibold text-[#000000] tabular-nums">
                        {row.rawClosureRatePct.toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-4 text-right font-bold text-[#000000] tabular-nums">
                        {row.verifiedResolutionRatePct.toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-4 text-right tabular-nums">
                        <span
                          className={`px-2 py-0.5 rounded-full font-bold ${
                            row.hollowClosureGapPct >= 20
                              ? 'bg-[#D95300] text-[#FFFFFF]'
                              : row.hollowClosureGapPct > 0
                              ? 'bg-[#FFF2E8] text-[#000000] border border-[#FFBA8A]'
                              : 'bg-[#046A38] text-[#FFFFFF]'
                          }`}
                        >
                          -{row.hollowClosureGapPct.toFixed(1)}%
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-right font-bold text-[#000000] tabular-nums">
                        {row.reopenedCount}
                      </td>
                      <td className="py-2.5 px-4 text-right font-bold text-[#000000] tabular-nums">
                        {row.highPredictiveRiskCount}/{row.activeClusters}
                      </td>
                      <td className="py-2.5 px-4 text-right font-bold text-[#000000] tabular-nums">
                        {row.officerAcceptedCount}/{row.activeClusters}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          {/* Section 3: Root-Cause Cluster Predictive Risk & Intervention Table */}
          <article className="dpi-card overflow-hidden shrink-0">
            <header className="px-4 py-3 bg-[#EBF2FF] border-b border-[#BFD4F7] flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-[#000000]">
                2. Root-Cause Cluster Predictive Risk &amp; Intervention Analysis
              </h3>
              <span className="text-xs font-bold text-[#000000]">
                {clusters.length} Active Clusters
              </span>
            </header>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F4F7FC] border-b border-[#BFD4F7] text-xs font-bold text-[#000000]">
                    <th className="py-2.5 px-4">Cluster &amp; Location</th>
                    <th className="py-2.5 px-4 text-right">48h Velocity</th>
                    <th className="py-2.5 px-4 text-right">Predictive Risk</th>
                    <th className="py-2.5 px-4 text-right">Tickets (Reopened)</th>
                    <th className="py-2.5 px-4 text-right">Preventive Steps</th>
                    <th className="py-2.5 px-4 text-right">Officer Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#BFD4F7] bg-[#FFFFFF] text-xs">
                  {clusterAnalysisRows.map(
                    ({
                      cluster,
                      ticketCount,
                      reopenedCount,
                      predictive,
                      completedSteps,
                      totalSteps,
                    }) => (
                      <tr key={cluster.id} className="hover:bg-[#EBF2FF]/50">
                        <td className="py-2.5 px-4">
                          <p className="font-bold text-[#000000]">{cluster.titleEn}</p>
                          <p className="text-[11px] font-medium text-[#111111]">
                            {cluster.id} • {cluster.district}, {cluster.ward}
                          </p>
                        </td>
                        <td className="py-2.5 px-4 text-right font-bold text-[#000000] tabular-nums">
                          +{cluster.velocityChangePct}%
                        </td>
                        <td className="py-2.5 px-4 text-right tabular-nums">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold ${
                              predictive.level === 'High'
                                ? 'bg-[#D95300] text-[#FFFFFF]'
                                : predictive.level === 'Elevated'
                                ? 'bg-[#FFF2E8] text-[#000000] border border-[#FFBA8A]'
                                : 'bg-[#EAF7EF] text-[#000000] border border-[#9EDBB5]'
                            }`}
                          >
                            <Flame
                              className={`w-3 h-3 ${
                                predictive.level === 'High'
                                  ? 'text-[#FFFFFF]'
                                  : 'text-[#D95300]'
                              }`}
                              aria-hidden="true"
                            />
                            {predictive.probabilityPct}% ({predictive.level})
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-right font-semibold text-[#000000] tabular-nums">
                          {ticketCount} ({reopenedCount})
                        </td>
                        <td className="py-2.5 px-4 text-right font-bold text-[#000000] tabular-nums">
                          {completedSteps}/{totalSteps}
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          <span
                            className={`px-2 py-0.5 rounded-full font-bold ${
                              cluster.officerStatus === 'Accepted'
                                ? 'bg-[#046A38] text-[#FFFFFF]'
                                : cluster.officerStatus === 'Edited'
                                ? 'bg-[#0B3D91] text-[#FFFFFF]'
                                : cluster.officerStatus === 'Rejected'
                                ? 'bg-[#D95300] text-[#FFFFFF]'
                                : 'bg-[#F4F7FC] text-[#000000] border border-[#BFD4F7]'
                            }`}
                          >
                            {cluster.officerStatus}
                          </span>
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          </article>

          {/* Section 4: Bilingual NLP Distribution & Governance Compliance */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 shrink-0">
            <article className="dpi-card p-4 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <Languages className="w-4 h-4 text-[#0B3D91]" aria-hidden="true" />
                <h3 className="font-display text-sm font-bold text-[#000000]">
                  3. Bilingual Corpus Distribution
                </h3>
              </div>
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-lg bg-[#EBF2FF] border border-[#BFD4F7] p-2.5">
                  <p className="text-[11px] font-bold text-[#111111]">Hindi (देवनागरी)</p>
                  <p className="font-display text-xl font-extrabold text-[#000000] tabular-nums">
                    {languageStats.hi}
                  </p>
                </div>
                <div className="rounded-lg bg-[#FFF2E8] border border-[#FFBA8A] p-2.5">
                  <p className="text-[11px] font-bold text-[#111111]">Hinglish</p>
                  <p className="font-display text-xl font-extrabold text-[#000000] tabular-nums">
                    {languageStats.hinglish}
                  </p>
                </div>
                <div className="rounded-lg bg-[#EAF7EF] border border-[#9EDBB5] p-2.5">
                  <p className="text-[11px] font-bold text-[#111111]">English</p>
                  <p className="font-display text-xl font-extrabold text-[#000000] tabular-nums">
                    {languageStats.en}
                  </p>
                </div>
              </div>
            </article>

            <article className="dpi-card p-4 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#046A38]" aria-hidden="true" />
                <h3 className="font-display text-sm font-bold text-[#000000]">
                  4. Governance &amp; Privacy Verification
                </h3>
              </div>
              <ul className="text-xs font-semibold text-[#000000] space-y-1.5">
                <li className="flex items-center justify-between px-2.5 py-1.5 rounded bg-[#EAF7EF] border border-[#9EDBB5]">
                  <span>Zero-PII Pre-Ingestion Redaction</span>
                  <span className="font-bold">100% Enforced</span>
                </li>
                <li className="flex items-center justify-between px-2.5 py-1.5 rounded bg-[#EBF2FF] border border-[#BFD4F7]">
                  <span>Immutable Audit Entries Logged</span>
                  <span className="font-bold tabular-nums">{auditEntries.length}</span>
                </li>
                <li className="flex items-center justify-between px-2.5 py-1.5 rounded bg-[#EAF7EF] border border-[#9EDBB5]">
                  <span>Automated Adverse Citizen/Officer Actions</span>
                  <span className="font-bold">0 (Strictly Disabled)</span>
                </li>
              </ul>
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}
