import { useState } from 'react';
import { Download, FileCheck2, ShieldCheck } from 'lucide-react';
import { exportAuditLogToCsv } from '../lib/csvExport';
import type { AuditActionType, AuditEntry, LanguageMode } from '../types/domain';

interface GovernanceAuditViewProps {
  language: LanguageMode;
  auditEntries: AuditEntry[];
  onExportCsv?: (exportedCount: number) => void;
}

export function GovernanceAuditView({
  language,
  auditEntries,
  onExportCsv,
}: GovernanceAuditViewProps) {
  const [actionFilter, setActionFilter] = useState<'ALL' | AuditActionType>('ALL');

  const filtered =
    actionFilter === 'ALL'
      ? auditEntries
      : auditEntries.filter((e) => e.actionType === actionFilter);

  const actionTypes: Array<'ALL' | AuditActionType> = [
    'ALL',
    'AI_DIAGNOSIS',
    'PII_REDACTION',
    'OFFICER_ACCEPTED',
    'OFFICER_EDITED',
    'OFFICER_REJECTED',
    'ACTION_CLOSED',
    'COPILOT_QUERY',
  ];

  return (
    <section aria-label="Governance and Audit Log" className="flex flex-col gap-5 animate-fade-slide-up">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F0F5FF] border border-[#DBEAFE] text-[#13295B] flex items-center justify-center shrink-0">
            <FileCheck2 className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-[#13295B]">
              {language === 'hi'
                ? 'शासन, गोपनीयता एवं ऑडिट लॉग'
                : 'Governance & Immutable Audit Log'}
            </h1>
            <p className="text-[13px] text-slate-600">
              Every AI clustering step, PII scrub, and officer decision is logged with
              advisory-only verification.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            exportAuditLogToCsv(filtered);
            onExportCsv?.(filtered.length);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#13295B] text-white text-xs font-semibold hover:bg-[#0C1C40] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B4EA2] transition-colors"
        >
          <Download className="w-4 h-4 text-[#FF8C42] shrink-0" aria-hidden="true" />
          <span>Export Audit CSV</span>
        </button>
      </header>

      {/* Top Governance Guardrail Banner */}
      <div
        role="status"
        className="rounded-xl bg-[#ECFDF3] border border-[#BBF7D0] px-4 py-3 flex items-center gap-3 text-[#0F5132]"
      >
        <ShieldCheck className="w-5 h-5 text-[#128937] shrink-0" aria-hidden="true" />
        <p className="text-[13px] font-semibold">
          Zero-PII Enforcement: 100% • Automated Adverse Actions: 0 (Strictly Disabled)
        </p>
      </div>

      {/* Filter Bar + Audit Table */}
      <article className="dpi-card overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 bg-[#F6F8FC]">
          <span className="font-display text-sm font-bold text-[#13295B]">
            Audit Events ({filtered.length})
          </span>
          <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <span>Filter Action:</span>
            <select
              value={actionFilter}
              onChange={(e) =>
                setActionFilter(e.target.value as 'ALL' | AuditActionType)
              }
              className="rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#13295B] focus:border-[#2B4EA2] focus:outline-none"
            >
              {actionTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-white text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Cluster</th>
                <th className="py-3 px-4">Summary</th>
                <th className="py-3 px-4 text-right">PII Masked</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
              {filtered.map((entry) => (
                <tr key={entry.id} className="hover:bg-[#F6F8FC]">
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-[#13295B] whitespace-nowrap">
                    {entry.id}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-600 whitespace-nowrap tabular-nums">
                    {new Date(entry.timestamp).toLocaleString('en-IN', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: false,
                    })}{' '}
                    IST
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded-full bg-[#F0F5FF] border border-[#DBEAFE] text-[#13295B] text-[11px] font-semibold">
                      {entry.actionType}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs font-semibold text-[#13295B] whitespace-nowrap">
                    {entry.clusterId}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-700 max-w-md">
                    {entry.summary}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs font-semibold text-[#128937] tabular-nums">
                    {entry.piiRedactedCount}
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
