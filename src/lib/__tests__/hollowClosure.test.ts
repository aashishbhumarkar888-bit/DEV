import { describe, expect, it } from 'vitest';
import { INITIAL_TICKETS } from '../../data/syntheticData';
import { computeHollowClosureMetrics } from '../hollowClosure';

describe('computeHollowClosureMetrics', () => {
  it('calculates realistic raw vs verified closure gap across 64 synthetic tickets', () => {
    const metrics = computeHollowClosureMetrics(INITIAL_TICKETS);

    expect(metrics.totalTickets).toBe(64);
    expect(metrics.rawClosureRatePct).toBeGreaterThan(85);
    expect(metrics.verifiedResolutionRatePct).toBeLessThan(68);
    expect(metrics.hollowClosureGapPct).toBeGreaterThan(20);
    expect(metrics.reopenedTickets.length).toBeGreaterThan(10);
    expect(metrics.byDistrict).toHaveLength(5);
    expect(metrics.topHollowWards[0].ward).toBe('Ward 12');
  });

  it('returns zero-division-safe zeroes for an empty ticket list', () => {
    const empty = computeHollowClosureMetrics([]);

    expect(empty.totalTickets).toBe(0);
    expect(empty.rawClosureRatePct).toBe(0);
    expect(empty.verifiedResolutionRatePct).toBe(0);
    expect(empty.hollowClosureGapPct).toBe(0);
    expect(Number.isNaN(empty.hollowClosureGapPct)).toBe(false);
    expect(empty.byDistrict.every((d) => d.rawClosureRatePct === 0)).toBe(true);
  });
});
