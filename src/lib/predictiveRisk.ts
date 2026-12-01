import type {
  GrievanceTicket,
  RootCauseCluster,
  TrendDateRange,
  TrendSeriesPoint,
} from '../types/domain';
import type { TrendAlert } from './clusterEngine';

export interface PredictiveRiskAssessment {
  probabilityPct: number;
  level: 'High' | 'Elevated' | 'Low';
  showPredictiveTag: boolean;
  reasonEn: string;
  reasonHi: string;
}

/**
 * Predicts probability (0-99%) of a cluster turning into a systemic hollow-closure case
 * driven primarily by incoming 48h ticket velocity, open ticket backlog, and 14-day reopen momentum.
 */
export function computePredictiveHollowRisk(
  cluster: RootCauseCluster,
  clusterTickets: GrievanceTicket[]
): PredictiveRiskAssessment {
  const total = clusterTickets.length;
  const repeatCount = clusterTickets.filter((t) => t.repeatWithin14Days).length;
  const openCount = clusterTickets.filter((t) => t.status === 'Open').length;

  const repeatRatio = total > 0 ? repeatCount / total : 0;
  const openPressure = total > 0 ? openCount / total : 0;

  const velocityComponent = Math.min(58, Math.max(0, cluster.velocityChangePct * 0.45));
  const repeatComponent = repeatRatio * 34;
  const backlogComponent = openPressure * 16;
  const pendingBoost = cluster.officerStatus === 'Pending' ? 6 : 0;

  const probabilityPct = Math.min(
    99,
    Math.max(8, Math.round(velocityComponent + repeatComponent + backlogComponent + pendingBoost))
  );

  if (probabilityPct >= 68 || cluster.velocityChangePct >= 60) {
    return {
      probabilityPct,
      level: 'High',
      showPredictiveTag: true,
      reasonEn: `High hollow-closure probability (${probabilityPct}%) driven by +${cluster.velocityChangePct}% 48h velocity surge.`,
      reasonHi: `+${cluster.velocityChangePct}% वेग वृद्धि के कारण उच्च हॉलो-क्लोज़र जोखिम (${probabilityPct}%)।`,
    };
  }

  if (probabilityPct >= 45 || cluster.velocityChangePct >= 40) {
    return {
      probabilityPct,
      level: 'Elevated',
      showPredictiveTag: true,
      reasonEn: `Elevated hollow-closure likelihood (${probabilityPct}%) as incoming velocity accelerates.`,
      reasonHi: `बढ़ती शिकायत गति से संभावित हॉलो-क्लोज़र जोखिम (${probabilityPct}%)।`,
    };
  }

  return {
    probabilityPct,
    level: 'Low',
    showPredictiveTag: false,
    reasonEn: `Low predictive hollow-closure probability (${probabilityPct}%).`,
    reasonHi: `न्यूनतम संभावित हॉलो-क्लोज़र जोखिम (${probabilityPct}%)।`,
  };
}

export function selectTrendSeriesByRange(
  range: TrendDateRange,
  thirtyDaySeries: TrendSeriesPoint[]
): TrendSeriesPoint[] {
  if (range === '7d') return thirtyDaySeries.slice(-7);
  if (range === '14d') return thirtyDaySeries.slice(-14);
  return thirtyDaySeries;
}

export interface RangeScopedTrendAlert extends TrendAlert {
  periodVelocityPct: number;
  periodTicketVolume: number;
  predictiveProbabilityPct: number;
}

export function computeRangeScopedAlerts(
  alerts: TrendAlert[],
  clusters: RootCauseCluster[],
  tickets: GrievanceTicket[],
  range: TrendDateRange
): RangeScopedTrendAlert[] {
  const velocityMultiplier = range === '30d' ? 1.35 : range === '14d' ? 1.18 : 1;
  const volumeMultiplier = range === '30d' ? 3.2 : range === '14d' ? 1.85 : 1;

  return alerts.map((alert) => {
    const cluster = clusters.find((c) => c.id === alert.clusterId);
    const clusterTickets = tickets.filter((t) => t.clusterId === alert.clusterId);
    const predictive = cluster
      ? computePredictiveHollowRisk(cluster, clusterTickets)
      : { probabilityPct: 50 };

    return {
      ...alert,
      periodVelocityPct: Math.round(alert.velocityChangePct * velocityMultiplier),
      periodTicketVolume: Math.round(alert.ticketCount * volumeMultiplier),
      predictiveProbabilityPct: predictive.probabilityPct,
    };
  });
}
