import type { GrievanceTicket, KpiSnapshot, RootCauseCluster } from '../types/domain';
import { classifyTaxonomy } from './clusterEngine';

function round1(val: number): number {
  return Number(val.toFixed(1));
}

export function computeClassificationF1(tickets: GrievanceTicket[]): number {
  if (tickets.length === 0) return 0;

  const categories = Array.from(new Set(tickets.map((t) => t.groundTruthCategory)));
  let totalF1 = 0;

  for (const cat of categories) {
    let tp = 0;
    let fp = 0;
    let fn = 0;

    for (const ticket of tickets) {
      const predicted = classifyTaxonomy(ticket.redactedText).category;
      const actual = ticket.groundTruthCategory;

      if (predicted === cat && actual === cat) tp += 1;
      else if (predicted === cat && actual !== cat) fp += 1;
      else if (predicted !== cat && actual === cat) fn += 1;
    }

    const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
    const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
    const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
    totalF1 += f1;
  }

  return round1((totalF1 / categories.length) * 100);
}

export function computeKpiSnapshot(
  tickets: GrievanceTicket[],
  clusters: RootCauseCluster[]
): KpiSnapshot {
  const classificationF1 = computeClassificationF1(tickets);

  // Root-Cause Acceptance % from officer decisions (Accepted/Edited increase rate, Rejected decreases rate)
  const accepted = clusters.filter(
    (c) => c.officerStatus === 'Accepted' || c.officerStatus === 'Edited'
  );
  const rejected = clusters.filter((c) => c.officerStatus === 'Rejected');
  const pending = clusters.filter((c) => c.officerStatus === 'Pending');
  const weightedDenominator =
    accepted.length + rejected.length + pending.length * 0.25;
  const rootCauseAcceptancePct =
    weightedDenominator > 0
      ? round1((accepted.length / weightedDenominator) * 100)
      : 0;

  // Repeat complaint rate %
  const repeatCount = tickets.filter((t) => t.repeatWithin14Days).length;
  const repeatComplaintRatePct =
    tickets.length > 0 ? round1((repeatCount / tickets.length) * 100) : 0;
  // Delta vs 32.0% pre-pilot historical repeat baseline
  const repeatRateDeltaPct = round1(repeatComplaintRatePct - 32.0);

  // Issue detection speed (hours) — weighted against 48h spike reactivity
  const avgVelocity =
    clusters.length > 0
      ? clusters.reduce((sum, c) => sum + c.velocityChangePct, 0) / clusters.length
      : 0;
  const detectionSpeedHours = round1(Math.max(1.8, 4.2 - avgVelocity / 120));

  // Action Closure Rate % from preventive checklist steps
  let completedSteps = 0;
  let totalSteps = 0;
  for (const cluster of clusters) {
    for (const step of cluster.preventiveSteps) {
      totalSteps += 1;
      if (step.completed) completedSteps += 1;
    }
  }
  const actionClosureRatePct =
    totalSteps > 0 ? round1((completedSteps / totalSteps) * 100) : 0;

  return {
    classificationF1,
    rootCauseAcceptancePct,
    repeatComplaintRatePct,
    repeatRateDeltaPct,
    detectionSpeedHours,
    actionClosureRatePct,
    completedSteps,
    totalSteps,
  };
}
