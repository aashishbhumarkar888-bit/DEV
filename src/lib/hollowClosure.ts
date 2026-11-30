import type { District, GrievanceTicket } from '../types/domain';
import { PILOT_DISTRICTS } from '../data/syntheticData';

export interface DistrictHollowMetric {
  district: District;
  totalTickets: number;
  rawClosureRatePct: number;
  verifiedResolutionRatePct: number;
  hollowClosureGapPct: number;
  reopenedCount: number;
}

export interface HollowWardStat {
  district: District;
  ward: string;
  totalTickets: number;
  reopenedCount: number;
  hollowRatePct: number;
}

export interface HollowClosureMetrics {
  totalTickets: number;
  rawClosedCount: number;
  verifiedResolvedCount: number;
  rawClosureRatePct: number;
  verifiedResolutionRatePct: number;
  hollowClosureGapPct: number;
  reopenedTickets: GrievanceTicket[];
  byDistrict: DistrictHollowMetric[];
  topHollowWards: HollowWardStat[];
}

function round1(val: number): number {
  return Number(val.toFixed(1));
}

export function computeHollowClosureMetrics(
  tickets: GrievanceTicket[]
): HollowClosureMetrics {
  const totalTickets = tickets.length;
  if (totalTickets === 0) {
    return {
      totalTickets: 0,
      rawClosedCount: 0,
      verifiedResolvedCount: 0,
      rawClosureRatePct: 0,
      verifiedResolutionRatePct: 0,
      hollowClosureGapPct: 0,
      reopenedTickets: [],
      byDistrict: PILOT_DISTRICTS.map((district) => ({
        district,
        totalTickets: 0,
        rawClosureRatePct: 0,
        verifiedResolutionRatePct: 0,
        hollowClosureGapPct: 0,
        reopenedCount: 0,
      })),
      topHollowWards: [],
    };
  }

  // Raw portal closure counts tickets closed on paper (including reopened/repeat ones)
  const rawClosedCount = tickets.filter(
    (t) => t.status === 'Closed' || t.status === 'Reopened' || t.repeatWithin14Days
  ).length;

  // Verified resolution counts closed tickets that did NOT reopen or repeat within 14 days
  const verifiedResolvedCount = tickets.filter(
    (t) => t.status === 'Closed' && !t.repeatWithin14Days && t.reopenCount === 0
  ).length;

  const rawClosureRatePct = round1((rawClosedCount / totalTickets) * 100);
  const verifiedResolutionRatePct = round1((verifiedResolvedCount / totalTickets) * 100);
  const hollowClosureGapPct = round1(
    Math.max(0, rawClosureRatePct - verifiedResolutionRatePct)
  );

  const reopenedTickets = tickets.filter(
    (t) => t.status === 'Reopened' || t.repeatWithin14Days
  );

  const byDistrict: DistrictHollowMetric[] = PILOT_DISTRICTS.map((district) => {
    const dt = tickets.filter((t) => t.district === district);
    if (dt.length === 0) {
      return {
        district,
        totalTickets: 0,
        rawClosureRatePct: 0,
        verifiedResolutionRatePct: 0,
        hollowClosureGapPct: 0,
        reopenedCount: 0,
      };
    }
    const raw = dt.filter(
      (t) => t.status === 'Closed' || t.status === 'Reopened' || t.repeatWithin14Days
    ).length;
    const verified = dt.filter(
      (t) => t.status === 'Closed' && !t.repeatWithin14Days && t.reopenCount === 0
    ).length;
    const reopened = dt.filter(
      (t) => t.status === 'Reopened' || t.repeatWithin14Days
    ).length;

    const rawPct = round1((raw / dt.length) * 100);
    const verifiedPct = round1((verified / dt.length) * 100);

    return {
      district,
      totalTickets: dt.length,
      rawClosureRatePct: rawPct,
      verifiedResolutionRatePct: verifiedPct,
      hollowClosureGapPct: round1(Math.max(0, rawPct - verifiedPct)),
      reopenedCount: reopened,
    };
  });

  // Top hollow-closure wards
  const wardMap = new Map<string, { district: District; ward: string; total: number; reopened: number }>();
  for (const t of tickets) {
    const key = `${t.district}::${t.ward}`;
    const existing = wardMap.get(key) ?? {
      district: t.district,
      ward: t.ward,
      total: 0,
      reopened: 0,
    };
    existing.total += 1;
    if (t.status === 'Reopened' || t.repeatWithin14Days) {
      existing.reopened += 1;
    }
    wardMap.set(key, existing);
  }

  const topHollowWards: HollowWardStat[] = Array.from(wardMap.values())
    .map((w) => ({
      district: w.district,
      ward: w.ward,
      totalTickets: w.total,
      reopenedCount: w.reopened,
      hollowRatePct: w.total > 0 ? round1((w.reopened / w.total) * 100) : 0,
    }))
    .sort((a, b) => b.reopenedCount - a.reopenedCount || b.hollowRatePct - a.hollowRatePct);

  return {
    totalTickets,
    rawClosedCount,
    verifiedResolvedCount,
    rawClosureRatePct,
    verifiedResolutionRatePct,
    hollowClosureGapPct,
    reopenedTickets,
    byDistrict,
    topHollowWards,
  };
}
