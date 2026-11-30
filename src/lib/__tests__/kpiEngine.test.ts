import { describe, expect, it } from 'vitest';
import { INITIAL_CLUSTERS, INITIAL_TICKETS } from '../../data/syntheticData';
import { computeKpiSnapshot } from '../kpiEngine';

describe('computeKpiSnapshot', () => {
  it('computes realistic baseline KPIs with high Classification F1', () => {
    const snapshot = computeKpiSnapshot(INITIAL_TICKETS, INITIAL_CLUSTERS);

    expect(snapshot.classificationF1).toBeGreaterThanOrEqual(85);
    expect(snapshot.classificationF1).toBeLessThanOrEqual(100);
    expect(snapshot.rootCauseAcceptancePct).toBeGreaterThan(0);
    expect(snapshot.repeatComplaintRatePct).toBeGreaterThan(15);
    expect(snapshot.actionClosureRatePct).toBeGreaterThan(0);
  });

  it('updates rootCauseAcceptancePct and actionClosureRatePct on officer actions', () => {
    const baseline = computeKpiSnapshot(INITIAL_TICKETS, INITIAL_CLUSTERS);

    const updatedClusters = INITIAL_CLUSTERS.map((c) =>
      c.id === 'CLU-BPL-01'
        ? {
            ...c,
            officerStatus: 'Accepted' as const,
            preventiveSteps: c.preventiveSteps.map((s) => ({ ...s, completed: true })),
          }
        : c
    );

    const after = computeKpiSnapshot(INITIAL_TICKETS, updatedClusters);
    expect(after.rootCauseAcceptancePct).toBeGreaterThan(baseline.rootCauseAcceptancePct);
    expect(after.actionClosureRatePct).toBeGreaterThan(baseline.actionClosureRatePct);
  });
});
