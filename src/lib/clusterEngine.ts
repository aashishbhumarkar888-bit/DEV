import type { District, GrievanceTicket, RootCauseCluster } from '../types/domain';

export interface TaxonomyResult {
  category: string;
  matchedKeywords: string[];
  confidence: number;
}

export interface ClusterMatchResult {
  matchedClusterId: string;
  similarityScore: number;
  nearDuplicateCount: number;
  taxonomy: TaxonomyResult;
  explanationEn: string;
  explanationHi: string;
}

export interface TrendAlert {
  clusterId: string;
  titleEn: string;
  titleHi: string;
  district: District;
  ward: string;
  velocityChangePct: number;
  repeatDensityPct: number;
  ticketCount: number;
  hollowClosureRisk: 'High' | 'Medium' | 'Low';
  severityScore: number;
}

// Bilingual synonym normalization groups -> canonical tokens
const BILINGUAL_SYNONYM_MAP: Array<{
  canonical: string;
  category: string;
  tokens: string[];
}> = [
  {
    canonical: 'contamination',
    category: 'Contamination & Valve Leak',
    tokens: [
      'ganda',
      'गंदा',
      'dirty',
      'muddy',
      'badbu',
      'badbudar',
      'बदबू',
      'बदबूदार',
      'peela',
      'पीला',
      'contaminated',
      'sewage',
      'seepage',
      'दूषित',
      'मटमैला',
      'matmaila',
      'नाले',
    ],
  },
  {
    canonical: 'leakage',
    category: 'Contamination & Valve Leak',
    tokens: [
      'leak',
      'leakage',
      'लीक',
      'लीकेज',
      'valve',
      'वाल्व',
      'रिसाव',
      'pipeline',
      'पाइपलाइन',
      'borewell',
      'बोरवेल',
      'beh raha',
    ],
  },
  {
    canonical: 'pump_fault',
    category: 'Pump & Power Fault',
    tokens: [
      'pump',
      'पंप',
      'motor',
      'मोटर',
      'trip',
      'tripping',
      'ट्रिप',
      'ट्रीप',
      'टंकी',
      'oht',
      'overhead tank',
      'starter',
      'relay',
      'voltage',
      'वोल्टेज',
      'tanki',
    ],
  },
  {
    canonical: 'tanker_delay',
    category: 'Tanker & Supply Delay',
    tokens: [
      'tanker',
      'टैंकर',
      'schedule',
      'dispatch',
      'missed',
      'skipped',
      'late',
      'समय पर नहीं',
      'देरी',
      'route',
      'रूट',
    ],
  },
  {
    canonical: 'airlock_pressure',
    category: 'Low Pressure & Airlock',
    tokens: [
      'airlock',
      'एयरलॉक',
      'hawa',
      'हवा',
      'air pocket',
      'pressure',
      'प्रेशर',
      'कम प्रेशर',
      'low pressure',
      'kam pressure',
      'uppar nahi',
      'दूसरी मंजिल',
    ],
  },
  {
    canonical: 'chlorination',
    category: 'Water Quality & Chlorination',
    tokens: [
      'chlorine',
      'chlorination',
      'क्लोरीन',
      'क्लोरिनेशन',
      'swad',
      'स्वाद',
      'taste',
      'odor',
      'algal',
      'काई',
      'गंध',
      'quality',
      'smell',
    ],
  },
];

export function normalizeBilingualTokens(text: string): string[] {
  const lower = (text || '').toLowerCase();
  const matched = new Set<string>();

  for (const group of BILINGUAL_SYNONYM_MAP) {
    for (const token of group.tokens) {
      if (lower.includes(token.toLowerCase())) {
        matched.add(group.canonical);
      }
    }
  }
  return Array.from(matched);
}

export function classifyTaxonomy(text: string | null | undefined): TaxonomyResult {
  if (!text || !text.trim()) {
    return {
      category: 'General Water Supply',
      matchedKeywords: [],
      confidence: 0.4,
    };
  }

  const lower = text.toLowerCase();
  const scores = new Map<string, number>();
  const keywords = new Set<string>();

  for (const group of BILINGUAL_SYNONYM_MAP) {
    for (const token of group.tokens) {
      if (lower.includes(token.toLowerCase())) {
        keywords.add(token);
        scores.set(group.category, (scores.get(group.category) ?? 0) + 1);
      }
    }
  }

  // Tie-breaker priority: Pump > Tanker > Airlock > Chlorination > Contamination
  if (scores.size === 0) {
    const hasWaterCue =
      lower.includes('paani') || lower.includes('पानी') || lower.includes('water');
    return {
      category: hasWaterCue ? 'Low Pressure & Airlock' : 'General Water Supply',
      matchedKeywords: hasWaterCue ? ['water'] : [],
      confidence: hasWaterCue ? 0.62 : 0.45,
    };
  }

  let bestCategory = 'Contamination & Valve Leak';
  let bestScore = -1;
  for (const [category, score] of scores.entries()) {
    if (score > bestScore) {
      bestScore = score;
      bestCategory = category;
    }
  }

  // Prefer specific Chlorination if chlorine/quality tokens match without valve/borewell leak
  const chlorinationScore = scores.get('Water Quality & Chlorination') ?? 0;
  if (
    chlorinationScore > 0 &&
    (lower.includes('chlorin') || lower.includes('क्लोरीन') || lower.includes('काई'))
  ) {
    bestCategory = 'Water Quality & Chlorination';
    bestScore = Math.max(bestScore, chlorinationScore);
  }

  // Prefer Airlock if air/hawa + pressure without dirty/muddy contamination
  const airlockScore = scores.get('Low Pressure & Airlock') ?? 0;
  if (
    airlockScore >= 2 &&
    !lower.includes('ganda') &&
    !lower.includes('गंदा') &&
    !lower.includes('dirty') &&
    !lower.includes('borewell') &&
    !lower.includes('बोरवेल')
  ) {
    bestCategory = 'Low Pressure & Airlock';
    bestScore = Math.max(bestScore, airlockScore);
  }

  const confidence = Math.min(0.98, Number((0.68 + Math.min(bestScore, 5) * 0.06).toFixed(2)));

  return {
    category: bestCategory,
    matchedKeywords: Array.from(keywords).slice(0, 6),
    confidence,
  };
}

export function matchComplaintToCluster(
  redactedText: string,
  district: District,
  ward: string,
  clusters: RootCauseCluster[],
  tickets: GrievanceTicket[]
): ClusterMatchResult {
  const taxonomy = classifyTaxonomy(redactedText);
  const inputCanonicals = new Set(normalizeBilingualTokens(redactedText));
  const lowerText = (redactedText || '').toLowerCase();
  const lowerWard = (ward || '').trim().toLowerCase();

  if (clusters.length === 0) {
    return {
      matchedClusterId: '',
      similarityScore: 0,
      nearDuplicateCount: 0,
      taxonomy,
      explanationEn: 'No active clusters available for matching.',
      explanationHi: 'मिलान के लिए कोई सक्रिय क्लस्टर उपलब्ध नहीं है।',
    };
  }

  let bestCluster = clusters[0];
  let bestScore = -1;

  for (const cluster of clusters) {
    let score = 35;

    // 1. District match (+25)
    if (cluster.district === district) {
      score += 25;
    }

    // 2. Ward mention in input or ward field (+22)
    const clusterWardLower = cluster.ward.toLowerCase();
    if (
      (lowerWard && (clusterWardLower.includes(lowerWard) || lowerWard.includes(clusterWardLower))) ||
      lowerText.includes(clusterWardLower) ||
      (cluster.ward === 'Ward 12' && lowerText.includes('वार्ड 12')) ||
      (cluster.ward === 'Vijay Nagar' && lowerText.includes('विजय नगर')) ||
      (cluster.ward === 'Morar' && lowerText.includes('मुरार')) ||
      (cluster.ward === 'Freeganj' && lowerText.includes('फ्रीगंज')) ||
      (cluster.ward === 'Wright Town' && lowerText.includes('राइट टाउन')) ||
      (cluster.ward === 'Arera Colony' && lowerText.includes('अरेरा'))
    ) {
      score += 22;
    }

    // 3. Taxonomy category alignment (+18)
    if (cluster.category === taxonomy.category) {
      score += 18;
    }

    // 4. Semantic overlap with cluster tickets (+up to 12)
    const clusterTickets = tickets.filter((t) => t.clusterId === cluster.id);
    const clusterCanonicals = new Set<string>();
    for (const ct of clusterTickets) {
      for (const tok of normalizeBilingualTokens(ct.redactedText)) {
        clusterCanonicals.add(tok);
      }
    }
    let overlap = 0;
    for (const tok of inputCanonicals) {
      if (clusterCanonicals.has(tok)) overlap += 1;
    }
    score += Math.min(12, overlap * 5);

    if (score > bestScore) {
      bestScore = score;
      bestCluster = cluster;
    }
  }

  const similarityScore = Math.min(98, Math.max(48, Math.round(bestScore)));

  // Near-duplicate count: tickets in matched cluster sharing canonical signal or reopen pattern
  const clusterTickets = tickets.filter((t) => t.clusterId === bestCluster.id);
  const nearDuplicateCount = clusterTickets.filter((t) => {
    const ticketCanonicals = normalizeBilingualTokens(t.redactedText);
    return ticketCanonicals.some((tok) => inputCanonicals.has(tok));
  }).length || Math.min(3, clusterTickets.length);

  const kwText =
    taxonomy.matchedKeywords.length > 0
      ? taxonomy.matchedKeywords.slice(0, 3).join(', ')
      : taxonomy.category;

  return {
    matchedClusterId: bestCluster.id,
    similarityScore,
    nearDuplicateCount,
    taxonomy,
    explanationEn: `Matched to ${bestCluster.ward} (${bestCluster.district}) via ${bestCluster.category} semantics (${kwText}) and ${nearDuplicateCount} near-duplicate ward grievances.`,
    explanationHi: `${bestCluster.ward} (${bestCluster.district}) में ${bestCluster.category} संकेतों (${kwText}) और ${nearDuplicateCount} समान वार्ड शिकायतों के आधार पर मिलान किया गया।`,
  };
}

export function detectTrendAlerts(
  clusters: RootCauseCluster[],
  tickets: GrievanceTicket[]
): TrendAlert[] {
  return clusters
    .map((cluster) => {
      const clusterTickets = tickets.filter((t) => t.clusterId === cluster.id);
      const repeatCount = clusterTickets.filter((t) => t.repeatWithin14Days).length;
      const repeatDensityPct =
        clusterTickets.length > 0
          ? Math.round((repeatCount / clusterTickets.length) * 100)
          : 0;
      const severityScore = Math.round(
        cluster.velocityChangePct * 0.65 + repeatDensityPct * 0.8 + clusterTickets.length * 1.5
      );
      return {
        clusterId: cluster.id,
        titleEn: cluster.titleEn,
        titleHi: cluster.titleHi,
        district: cluster.district,
        ward: cluster.ward,
        velocityChangePct: cluster.velocityChangePct,
        repeatDensityPct,
        ticketCount: clusterTickets.length,
        hollowClosureRisk: cluster.hollowClosureRisk,
        severityScore,
      };
    })
    .sort((a, b) => b.severityScore - a.severityScore);
}
