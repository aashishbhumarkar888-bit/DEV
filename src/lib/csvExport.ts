import type { AuditEntry } from '../types/domain';

const FORMULA_PREFIX_REGEX = /^[=+\-@\t\r]/;

export function sanitizeCsvCell(value: string | number | boolean | undefined): string {
  if (value === undefined || value === null) return '""';
  let str = String(value);
  if (FORMULA_PREFIX_REGEX.test(str)) {
    str = `'${str}`;
  }
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function buildAuditLogCsv(entries: AuditEntry[]): string {
  const headers = [
    'Audit ID',
    'Timestamp',
    'Cluster ID',
    'Cluster Title',
    'Action Type',
    'Confidence',
    'PII Redacted Count',
    'Advisory Guardrail Verified',
    'Summary',
  ];

  const rows = entries.map((entry) =>
    [
      sanitizeCsvCell(entry.id),
      sanitizeCsvCell(entry.timestamp),
      sanitizeCsvCell(entry.clusterId),
      sanitizeCsvCell(entry.clusterTitle),
      sanitizeCsvCell(entry.actionType),
      sanitizeCsvCell(entry.confidence !== undefined ? `${Math.round(entry.confidence * 100)}%` : ''),
      sanitizeCsvCell(entry.piiRedactedCount),
      sanitizeCsvCell(entry.advisoryGuardrailVerified),
      sanitizeCsvCell(entry.summary),
    ].join(',')
  );

  return [headers.map((h) => sanitizeCsvCell(h)).join(','), ...rows].join('\n');
}

export function exportAuditLogToCsv(
  entries: AuditEntry[],
  filename = 'nivaraniq-181-audit-log.csv'
): void {
  const csvContent = buildAuditLogCsv(entries);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export interface ExecutiveDistrictReportRow {
  district: string;
  totalTickets: number;
  rawClosureRatePct: number;
  verifiedResolutionRatePct: number;
  hollowClosureGapPct: number;
  reopenedCount: number;
  activeClusters: number;
  highPredictiveRiskCount: number;
  officerAcceptedCount: number;
}

export function buildExecutiveReportCsv(rows: ExecutiveDistrictReportRow[]): string {
  const headers = [
    'District',
    'Total Tickets',
    'Raw Portal Closure %',
    'Verified Non-Repeat Resolution %',
    'Hollow-Closure Gap %',
    'Reopened Tickets (14d)',
    'Active Root-Cause Clusters',
    'High Predictive Risk Clusters',
    'Officer Accepted Plans',
  ];

  const csvRows = rows.map((row) =>
    [
      sanitizeCsvCell(row.district),
      sanitizeCsvCell(row.totalTickets),
      sanitizeCsvCell(`${row.rawClosureRatePct.toFixed(1)}%`),
      sanitizeCsvCell(`${row.verifiedResolutionRatePct.toFixed(1)}%`),
      sanitizeCsvCell(`${row.hollowClosureGapPct.toFixed(1)}%`),
      sanitizeCsvCell(row.reopenedCount),
      sanitizeCsvCell(row.activeClusters),
      sanitizeCsvCell(row.highPredictiveRiskCount),
      sanitizeCsvCell(row.officerAcceptedCount),
    ].join(',')
  );

  return [headers.map((h) => sanitizeCsvCell(h)).join(','), ...csvRows].join('\n');
}

export function exportExecutiveReportToCsv(
  rows: ExecutiveDistrictReportRow[],
  filename = 'nivaraniq-181-executive-admin-report.csv'
): void {
  const csvContent = buildExecutiveReportCsv(rows);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

