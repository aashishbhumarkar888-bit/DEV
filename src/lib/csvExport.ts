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
