export type District = 'Bhopal' | 'Indore' | 'Gwalior' | 'Jabalpur' | 'Ujjain';

export type DistrictFilter = 'All' | District;

export type LanguageMode = 'en' | 'hi';

export type ComplaintLanguage = 'en' | 'hi' | 'hinglish';

export type ComplaintStatus = 'Open' | 'Closed' | 'Reopened';

export type OfficerDecisionStatus = 'Pending' | 'Accepted' | 'Edited' | 'Rejected';

export type RedactionEntityType = 'PHONE' | 'ID' | 'EMAIL' | 'NAME' | 'ADDRESS';

export interface RedactionEntityCount {
  type: RedactionEntityType;
  count: number;
}

export interface RedactionResult {
  redactedText: string;
  redactionCount: number;
  entitiesFound: RedactionEntityCount[];
}

export interface GrievanceTicket {
  id: string;
  district: District;
  ward: string;
  department: 'PHE Water Supply';
  category: string;
  groundTruthCategory: string;
  redactedText: string;
  language: ComplaintLanguage;
  createdAt: string;
  closedAt?: string;
  status: ComplaintStatus;
  reopenCount: number;
  repeatWithin14Days: boolean;
  clusterId: string;
  piiRedactedCount: number;
  slaHours: number;
}

export interface PreventiveStep {
  id: string;
  textEn: string;
  textHi: string;
  completed: boolean;
}

export interface RootCauseCluster {
  id: string;
  titleEn: string;
  titleHi: string;
  district: District;
  ward: string;
  category: string;
  rootCauseEn: string;
  rootCauseHi: string;
  confidence: number;
  velocityChangePct: number;
  hollowClosureRisk: 'High' | 'Medium' | 'Low';
  evidenceBulletsEn: string[];
  evidenceBulletsHi: string[];
  preventiveSteps: PreventiveStep[];
  officerStatus: OfficerDecisionStatus;
  officerNotes?: string;
  updatedAt: string;
}

export type AuditActionType =
  | 'AI_DIAGNOSIS'
  | 'PII_REDACTION'
  | 'OFFICER_ACCEPTED'
  | 'OFFICER_EDITED'
  | 'OFFICER_REJECTED'
  | 'ACTION_CLOSED'
  | 'COPILOT_QUERY';

export interface AuditEntry {
  id: string;
  timestamp: string;
  clusterId: string;
  clusterTitle: string;
  actionType: AuditActionType;
  confidence?: number;
  piiRedactedCount: number;
  summary: string;
  advisoryGuardrailVerified: true;
}

export interface KpiSnapshot {
  classificationF1: number;
  rootCauseAcceptancePct: number;
  repeatComplaintRatePct: number;
  repeatRateDeltaPct: number;
  detectionSpeedHours: number;
  actionClosureRatePct: number;
  completedSteps: number;
  totalSteps: number;
}

export type AppView =
  | 'command-center'
  | 'hollow-closure-audit'
  | 'trend-alerts'
  | 'governance-audit';

export type ClusterSortKey = 'repeat-risk' | 'velocity' | 'ticket-count';

export interface MpDistrictCoord {
  district: District;
  x: number;
  y: number;
  wardLabel: string;
}

export interface TrendSeriesPoint {
  day: string;
  bhopal: number;
  indore: number;
  gwalior: number;
  ujjain: number;
  jabalpur: number;
}

export type TrendDateRange = '7d' | '14d' | '30d';


