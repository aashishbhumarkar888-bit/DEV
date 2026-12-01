import { describe, expect, it } from 'vitest';
import {
  INITIAL_CLUSTERS,
  INITIAL_TICKETS,
  THIRTY_DAY_TREND_SERIES,
} from '../../data/syntheticData';
import { detectTrendAlerts } from '../clusterEngine';
import {
  computePredictiveHollowRisk,
  computeRangeScopedAlerts,
  selectTrendSeriesByRange,
} from '../predictiveRisk';

describe('predictiveRisk & trend date-range helpers', () => {
  it('flags high-velocity clusters with High predictive hollow-closure risk', () => {
    const ward12 = INITIAL_CLUSTERS[0];
    const ward12Tickets = INITIAL_TICKETS.filter((t) => t.clusterId === ward12.id);
    const assessment = computePredictiveHollowRisk(ward12, ward12Tickets);

    expect(assessment.showPredictiveTag).toBe(true);
    expect(assessment.level).toBe('High');
    expect(assessment.probabilityPct).toBeGreaterThanOrEqual(70);
  });

  it('keeps low-velocity stable clusters below predictive alert threshold', () => {
    const arera = INITIAL_CLUSTERS.find((c) => c.id === 'CLU-BPL-06')!;
    const areraTickets = INITIAL_TICKETS.filter((t) => t.clusterId === arera.id);
    const assessment = computePredictiveHollowRisk(arera, areraTickets);

    expect(assessment.level).toBe('Low');
    expect(assessment.showPredictiveTag).toBe(false);
    expect(assessment.probabilityPct).toBeLessThan(45);
  });

  it('selects correct trend series and scales alerts for 7d, 14d, and 30d date ranges', () => {
    const s7 = selectTrendSeriesByRange('7d', THIRTY_DAY_TREND_SERIES);
    const s14 = selectTrendSeriesByRange('14d', THIRTY_DAY_TREND_SERIES);
    const s30 = selectTrendSeriesByRange('30d', THIRTY_DAY_TREND_SERIES);
    expect(s7.length).toBe(7);
    expect(s14.length).toBe(14);
    expect(s30.length).toBe(30);

    const baseAlerts = detectTrendAlerts(INITIAL_CLUSTERS, INITIAL_TICKETS);
    const alerts7d = computeRangeScopedAlerts(baseAlerts, INITIAL_CLUSTERS, INITIAL_TICKETS, '7d');
    const alerts30d = computeRangeScopedAlerts(baseAlerts, INITIAL_CLUSTERS, INITIAL_TICKETS, '30d');

    expect(alerts30d[0].periodVelocityPct).toBeGreaterThan(alerts7d[0].periodVelocityPct);
    expect(alerts30d[0].periodTicketVolume).toBeGreaterThan(alerts7d[0].periodTicketVolume);
  });
});
