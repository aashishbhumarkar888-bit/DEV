import { describe, expect, it } from 'vitest';
import { INITIAL_CLUSTERS, INITIAL_TICKETS } from '../../data/syntheticData';
import {
  classifyTaxonomy,
  detectTrendAlerts,
  matchComplaintToCluster,
} from '../clusterEngine';

describe('clusterEngine', () => {
  it('classifies Hindi, Hinglish, and English water grievances accurately', () => {
    const hindi = classifyTaxonomy('वार्ड 12 में 4 दिन से गंदा और बदबूदार पानी आ रहा है');
    expect(hindi.category).toBe('Contamination & Valve Leak');
    expect(hindi.confidence).toBeGreaterThan(0.7);

    const hinglish = classifyTaxonomy(
      'Vijay Nagar mein overhead tank motor roz trip ho rahi hai'
    );
    expect(hinglish.category).toBe('Pump & Power Fault');

    const english = classifyTaxonomy('Afternoon water tanker skipped Freeganj route');
    expect(english.category).toBe('Tanker & Supply Delay');
  });

  it('matches complaint to correct root-cause cluster by ward + semantics', () => {
    const match = matchComplaintToCluster(
      'वार्ड 12 में गंदा पानी और पाइपलाइन लीकेज की समस्या है।',
      'Bhopal',
      'Ward 12',
      INITIAL_CLUSTERS,
      INITIAL_TICKETS
    );

    expect(match.matchedClusterId).toBe('CLU-BPL-01');
    expect(match.similarityScore).toBeGreaterThanOrEqual(80);
    expect(match.nearDuplicateCount).toBeGreaterThan(0);
  });

  it('handles empty input without throwing', () => {
    const emptyTax = classifyTaxonomy('');
    expect(emptyTax.category).toBe('General Water Supply');
    expect(emptyTax.matchedKeywords).toEqual([]);
  });

  it('ranks trend alerts by velocity and repeat density', () => {
    const alerts = detectTrendAlerts(INITIAL_CLUSTERS, INITIAL_TICKETS);
    expect(alerts.length).toBe(INITIAL_CLUSTERS.length);
    expect(alerts[0].clusterId).toBe('CLU-BPL-01');
    expect(alerts[0].velocityChangePct).toBe(140);
  });
});
