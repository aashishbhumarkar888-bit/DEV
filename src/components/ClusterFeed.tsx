import {
  ChevronRight,
  ListFilter,
  RotateCcw,
  TrendingUp,
  Users,
} from 'lucide-react';
import type {
  ClusterSortKey,
  DistrictFilter,
  GrievanceTicket,
  LanguageMode,
  RootCauseCluster,
} from '../types/domain';

interface ClusterFeedProps {
  language: LanguageMode;
  clusters: RootCauseCluster[];
  allTickets: GrievanceTicket[];
  selectedClusterId: string;
  onSelectCluster: (clusterId: string) => void;
  sortKey: ClusterSortKey;
  onSortChange: (key: ClusterSortKey) => void;
  selectedDistrict: DistrictFilter;
  searchQuery: string;
  onResetFilters: () => void;
}

export function ClusterFeed({
  language,
  clusters,
  allTickets,
  selectedClusterId,
  onSelectCluster,
  sortKey,
  onSortChange,
  selectedDistrict,
  searchQuery,
  onResetFilters,
}: ClusterFeedProps) {
  const getRiskBadge = (risk: RootCauseCluster['hollowClosureRisk']) => {
    if (risk === 'High') {
      return 'bg-[#FFF5F5] text-[#C92A2A] border border-[#FECACA]';
    }
    if (risk === 'Medium') {
      return 'bg-[#FFF4EB] text-[#C2410C] border border-[#FED7AA]';
    }
    return 'bg-[#ECFDF3] text-[#128937] border border-[#BBF7D0]';
  };

  const getStatusBadge = (status: RootCauseCluster['officerStatus']) => {
    switch (status) {
      case 'Accepted':
        return 'bg-[#ECFDF3] text-[#128937] border border-[#BBF7D0]';
      case 'Edited':
        return 'bg-[#F0F5FF] text-[#2B4EA2] border border-[#DBEAFE]';
      case 'Rejected':
        return 'bg-[#FFF5F5] text-[#C92A2A] border border-[#FECACA]';
      default:
        return 'bg-slate-100 text-slate-700 border border-slate-200';
    }
  };

  return (
    <section
      aria-label="Active root-cause clusters"
      className="lg:col-span-4 flex flex-col gap-3"
    >
      <header className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-[#F0F5FF] border border-[#DBEAFE] text-[#13295B] flex items-center justify-center shrink-0">
              <ListFilter className="w-4 h-4" aria-hidden="true" />
            </div>
            <h2 className="font-display text-[15px] font-bold text-[#13295B] truncate">
              {language === 'hi'
                ? `सक्रिय मूल-कारण क्लस्टर (${clusters.length})`
                : `Active Root-Cause Clusters (${clusters.length})`}
            </h2>
          </div>

          {(selectedDistrict !== 'All' || searchQuery.trim() !== '') && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2B4EA2] hover:text-[#13295B] hover:underline shrink-0"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              Reset
            </button>
          )}
        </div>

        <label className="sr-only" htmlFor="cluster-sort-select">
          Sort clusters
        </label>
        <select
          id="cluster-sort-select"
          value={sortKey}
          onChange={(e) => onSortChange(e.target.value as ClusterSortKey)}
          className="min-h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#13295B] shadow-2xs focus:border-[#2B4EA2] focus:ring-2 focus:ring-[#2B4EA2]/20 focus:outline-none"
        >
          <option value="repeat-risk">Sort: Highest Repeat Risk</option>
          <option value="velocity">Sort: Velocity Spike (48h)</option>
          <option value="ticket-count">Sort: Linked Ticket Count</option>
        </select>
      </header>

      {clusters.length === 0 ? (
        <div className="dpi-card p-6 text-center flex flex-col items-center gap-3">
          <p className="text-sm font-semibold text-[#13295B]">
            No root-cause clusters match your filter.
          </p>
          <p className="text-xs text-slate-600">
            Clear your bilingual search query or select All 5 Districts.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="px-3.5 py-2 rounded-lg bg-[#13295B] text-white text-xs font-semibold hover:bg-[#0C1C40]"
          >
            Show All Clusters
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {clusters.map((cluster, idx) => {
            const isSelected = cluster.id === selectedClusterId;
            const clusterTickets = allTickets.filter((t) => t.clusterId === cluster.id);
            const firstSnippet = clusterTickets[0]?.redactedText ?? '';

            const severityStrip =
              cluster.hollowClosureRisk === 'High'
                ? 'border-l-[#C92A2A]'
                : cluster.hollowClosureRisk === 'Medium'
                ? 'border-l-[#E86A17]'
                : 'border-l-[#128937]';

            return (
              <button
                key={cluster.id}
                type="button"
                onClick={() => onSelectCluster(cluster.id)}
                aria-pressed={isSelected}
                style={{ animationDelay: `${idx * 40}ms` }}
                className={`w-full text-left rounded-xl p-3.5 flex flex-col gap-2 transition-all duration-200 hover:-translate-y-0.5 animate-fade-slide-up focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B4EA2] ${
                  isSelected
                    ? 'bg-[#F0F5FF]/70 border border-[#2B4EA2]/50 border-l-4 border-l-[#13295B] shadow-[0_4px_14px_rgba(19,41,91,0.08)]'
                    : `bg-white border border-[#E2E8F0] border-l-4 ${severityStrip} shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:border-[#CBD5E1]`
                }`}
              >
                <div className="flex items-start justify-between gap-2 w-full">
                  <div className="min-w-0">
                    <h3 className="font-display text-[13.5px] font-bold text-[#13295B] leading-snug">
                      {language === 'hi' ? cluster.titleHi : cluster.titleEn}
                    </h3>
                    <p className="font-[family-name:var(--font-devanagari)] text-[11px] text-slate-500 mt-0.5 truncate">
                      {language === 'hi' ? cluster.titleEn : cluster.titleHi}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums shrink-0 ${
                      cluster.velocityChangePct >= 60
                        ? 'bg-[#FFF5F5] text-[#C92A2A] border border-[#FECACA]'
                        : 'bg-[#FFF4EB] text-[#C2410C] border border-[#FED7AA]'
                    }`}
                  >
                    +{cluster.velocityChangePct}% in 48h
                    <TrendingUp className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 w-full">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                    <span className="inline-flex items-center gap-1 text-[#13295B] tabular-nums mr-0.5">
                      <Users className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                      {clusterTickets.length} Tickets
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full ${getRiskBadge(
                        cluster.hollowClosureRisk
                      )}`}
                    >
                      {cluster.hollowClosureRisk} Risk
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full ${getStatusBadge(
                        cluster.officerStatus
                      )}`}
                    >
                      {cluster.officerStatus}
                    </span>
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      isSelected ? 'text-[#13295B] translate-x-0.5' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                </div>

                {firstSnippet && (
                  <p className="font-[family-name:var(--font-devanagari)] text-xs leading-5 text-slate-600 line-clamp-2 border-t border-slate-100 pt-1.5 w-full">
                    “{firstSnippet}”
                  </p>
                )}

                <div className="flex items-center justify-between w-full text-[11px] font-semibold text-slate-500">
                  <span>
                    {cluster.district} • {cluster.ward}
                  </span>
                  <span className="text-[#2B4EA2] tabular-nums">
                    {Math.round(cluster.confidence * 100)}% conf.
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
