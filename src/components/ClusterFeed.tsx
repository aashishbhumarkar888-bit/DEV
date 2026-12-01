import {
  CheckCircle2,
  ChevronRight,
  Flame,
  ListFilter,
  RotateCcw,
  TrendingUp,
  Users,
} from 'lucide-react';
import { computePredictiveHollowRisk } from '../lib/predictiveRisk';
import type {
  ClusterSortKey,
  DistrictFilter,
  GrievanceTicket,
  LanguageMode,
  RootCauseCluster,
} from '../types/domain';

export type ClusterQueueTab = 'pending' | 'accepted';

interface ClusterFeedProps {
  language: LanguageMode;
  queueTab: ClusterQueueTab;
  onQueueTabChange: (tab: ClusterQueueTab) => void;
  pendingClusters: RootCauseCluster[];
  acceptedClusters: RootCauseCluster[];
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
  queueTab,
  onQueueTabChange,
  pendingClusters,
  acceptedClusters,
  allTickets,
  selectedClusterId,
  onSelectCluster,
  sortKey,
  onSortChange,
  selectedDistrict,
  searchQuery,
  onResetFilters,
}: ClusterFeedProps) {
  const visibleClusters = queueTab === 'pending' ? pendingClusters : acceptedClusters;

  const getRiskBadge = (risk: RootCauseCluster['hollowClosureRisk']) => {
    if (risk === 'High') {
      return 'bg-[#FFF2E8] text-[#000000] border border-[#FFBA8A]';
    }
    if (risk === 'Medium') {
      return 'bg-[#EBF2FF] text-[#000000] border border-[#BFD4F7]';
    }
    return 'bg-[#EAF7EF] text-[#000000] border border-[#9EDBB5]';
  };

  const getStatusBadge = (status: RootCauseCluster['officerStatus']) => {
    switch (status) {
      case 'Accepted':
        return 'bg-[#046A38] text-[#FFFFFF]';
      case 'Edited':
        return 'bg-[#0B3D91] text-[#FFFFFF]';
      case 'Rejected':
        return 'bg-[#D95300] text-[#FFFFFF]';
      default:
        return 'bg-[#F4F7FC] text-[#000000] border border-[#BFD4F7]';
    }
  };

  return (
    <section
      aria-label="Active root-cause clusters"
      className="md:col-span-1 lg:col-span-3 flex flex-col gap-2.5 min-w-0"
    >
      <header className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-[#0B3D91] text-[#FFFFFF] flex items-center justify-center shrink-0">
              <ListFilter className="w-4 h-4" aria-hidden="true" />
            </div>
            <h2 className="font-display text-sm font-bold text-[#000000] truncate">
              {language === 'hi' ? 'मूल-कारण क्लस्टर' : 'Root-Cause Clusters'}
            </h2>
          </div>

          {(selectedDistrict !== 'All' || searchQuery.trim() !== '') && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#EBF2FF] border border-[#BFD4F7] text-[11px] font-bold text-[#000000] hover:bg-[#BFD4F7] shrink-0 transition-colors"
            >
              <RotateCcw className="w-3 h-3 text-[#0B3D91]" aria-hidden="true" />
              Reset
            </button>
          )}
        </div>

        {/* Active / Pending vs Accepted Section Switcher */}
        <div
          role="tablist"
          aria-label="Cluster review queue sections"
          className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#FFFFFF] border border-[#BFD4F7]"
        >
          <button
            type="button"
            role="tab"
            id="cluster-tab-pending"
            aria-selected={queueTab === 'pending'}
            onClick={() => onQueueTabChange('pending')}
            className={`px-2 py-1.5 rounded-lg text-[11.5px] font-bold flex items-center justify-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91] ${
              queueTab === 'pending'
                ? 'bg-[#0B3D91] text-[#FFFFFF]'
                : 'bg-[#FFFFFF] text-[#000000] hover:bg-[#EBF2FF]'
            }`}
          >
            <span>{language === 'hi' ? 'सक्रिय' : 'Pending'}</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold tabular-nums ${
                queueTab === 'pending'
                  ? 'bg-[#D95300] text-[#FFFFFF]'
                  : 'bg-[#FFF2E8] text-[#000000] border border-[#FFBA8A]'
              }`}
            >
              {pendingClusters.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            id="cluster-tab-accepted"
            aria-selected={queueTab === 'accepted'}
            onClick={() => onQueueTabChange('accepted')}
            className={`px-2 py-1.5 rounded-lg text-[11.5px] font-bold flex items-center justify-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91] ${
              queueTab === 'accepted'
                ? 'bg-[#046A38] text-[#FFFFFF]'
                : 'bg-[#FFFFFF] text-[#000000] hover:bg-[#EAF7EF]'
            }`}
          >
            <span>{language === 'hi' ? 'स्वीकृत' : 'Accepted'}</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold tabular-nums ${
                queueTab === 'accepted'
                  ? 'bg-[#FFFFFF] text-[#000000]'
                  : 'bg-[#EAF7EF] text-[#000000] border border-[#9EDBB5]'
              }`}
            >
              {acceptedClusters.length}
            </span>
          </button>
        </div>

        <label className="sr-only" htmlFor="cluster-sort-select">
          Sort clusters
        </label>
        <select
          id="cluster-sort-select"
          value={sortKey}
          onChange={(e) => onSortChange(e.target.value as ClusterSortKey)}
          className="min-h-9 w-full rounded-lg border border-[#BFD4F7] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-bold text-[#000000] focus:border-[#0B3D91] focus:ring-2 focus:ring-[#0B3D91]/25 focus:outline-none"
        >
          <option value="repeat-risk">Sort: Highest Repeat Risk</option>
          <option value="velocity">Sort: Velocity Spike (48h)</option>
          <option value="ticket-count">Sort: Linked Ticket Count</option>
        </select>
      </header>

      {visibleClusters.length === 0 ? (
        <div className="dpi-card p-5 text-center flex flex-col items-center gap-2.5">
          {queueTab === 'pending' && acceptedClusters.length > 0 ? (
            <>
              <div className="w-9 h-9 rounded-full bg-[#046A38] text-[#FFFFFF] flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
              </div>
              <p className="text-xs font-bold text-[#000000]">
                {language === 'hi'
                  ? 'सभी सक्रिय क्लस्टर स्वीकार कर लिए गए हैं!'
                  : 'All active clusters in this view have been accepted!'}
              </p>
              <button
                type="button"
                onClick={() => onQueueTabChange('accepted')}
                className="px-3.5 py-2 rounded-lg bg-[#046A38] text-[#FFFFFF] text-xs font-bold hover:bg-[#03522B] transition-colors"
              >
                {language === 'hi'
                  ? `स्वीकृत अनुभाग देखें (${acceptedClusters.length})`
                  : `View Accepted Section (${acceptedClusters.length})`}
              </button>
            </>
          ) : (
            <>
              <p className="text-xs font-bold text-[#000000]">
                {queueTab === 'accepted'
                  ? 'No accepted clusters match this filter yet.'
                  : 'No root-cause clusters match your filter.'}
              </p>
              <p className="text-[11px] text-[#111111]">
                Clear your bilingual search query or select All 5 Districts.
              </p>
              <button
                type="button"
                onClick={onResetFilters}
                className="px-3.5 py-2 rounded-lg bg-[#0B3D91] text-[#FFFFFF] text-xs font-bold hover:bg-[#072B6B]"
              >
                Show All Clusters
              </button>
            </>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {visibleClusters.map((cluster, idx) => {
            const isSelected = cluster.id === selectedClusterId;
            const clusterTickets = allTickets.filter((t) => t.clusterId === cluster.id);
            const firstSnippet = clusterTickets[0]?.redactedText ?? '';
            const predictive = computePredictiveHollowRisk(cluster, clusterTickets);

            const severityStripe =
              cluster.officerStatus === 'Accepted'
                ? 'border-l-[#046A38]'
                : cluster.hollowClosureRisk === 'High'
                ? 'border-l-[#D95300]'
                : cluster.hollowClosureRisk === 'Medium'
                ? 'border-l-[#0B3D91]'
                : 'border-l-[#046A38]';

            return (
              <button
                key={cluster.id}
                type="button"
                onClick={() => onSelectCluster(cluster.id)}
                aria-pressed={isSelected}
                style={{ animationDelay: `${idx * 35}ms` }}
                className={`w-full text-left rounded-xl p-3 flex flex-col gap-2 transition-all duration-200 hover:-translate-y-0.5 animate-fade-slide-up focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91] ${
                  isSelected
                    ? 'bg-[#EBF2FF] border-2 border-[#0B3D91] border-l-4 border-l-[#0B3D91] shadow-[0_6px_16px_rgba(11,61,145,0.14)]'
                    : `bg-[#FFFFFF] border border-[#BFD4F7] border-l-4 ${severityStripe} hover:bg-[#F4F7FC]`
                }`}
              >
                {/* Row 1: Bilingual Title + Velocity Pill */}
                <div className="flex items-start justify-between gap-1.5 w-full">
                  <div className="min-w-0">
                    <h3 className="font-display text-[13px] font-bold text-[#000000] leading-snug">
                      {language === 'hi' ? cluster.titleHi : cluster.titleEn}
                    </h3>
                    <p className="font-[family-name:var(--font-devanagari)] text-[10.5px] font-medium text-[#111111] mt-0.5 truncate">
                      {language === 'hi' ? cluster.titleEn : cluster.titleHi}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums shrink-0 ${
                      cluster.velocityChangePct >= 60
                        ? 'bg-[#D95300] text-[#FFFFFF]'
                        : 'bg-[#FFF2E8] text-[#000000] border border-[#FFBA8A]'
                    }`}
                  >
                    +{cluster.velocityChangePct}%
                    <TrendingUp
                      className={`w-2.5 h-2.5 shrink-0 ${
                        cluster.velocityChangePct >= 60
                          ? 'text-[#FFFFFF]'
                          : 'text-[#D95300]'
                      }`}
                      aria-hidden="true"
                    />
                  </span>
                </div>

                {/* Predictive Risk Tag */}
                {predictive.showPredictiveTag && (
                  <div className="w-full">
                    <span
                      title={language === 'hi' ? predictive.reasonHi : predictive.reasonEn}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-bold tabular-nums max-w-full ${
                        predictive.level === 'High'
                          ? 'bg-[#D95300] text-[#FFFFFF]'
                          : 'bg-[#FFF2E8] text-[#000000] border border-[#FFBA8A]'
                      }`}
                    >
                      <Flame
                        className={`w-3 h-3 shrink-0 ${
                          predictive.level === 'High'
                            ? 'text-[#FFFFFF]'
                            : 'text-[#D95300]'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate">
                        {language === 'hi'
                          ? `संभावित जोखिम • ${predictive.probabilityPct}%`
                          : `Predictive Risk • ${predictive.probabilityPct}%`}
                      </span>
                    </span>
                  </div>
                )}

                {/* Row 2: Tickets + Risk + Officer Status */}
                <div className="flex items-center justify-between gap-1.5 w-full">
                  <div className="flex flex-wrap items-center gap-1 text-[10.5px] font-bold">
                    <span className="inline-flex items-center gap-1 text-[#000000] tabular-nums mr-0.5">
                      <Users className="w-3 h-3 text-[#0B3D91]" aria-hidden="true" />
                      {clusterTickets.length}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded-full ${getRiskBadge(
                        cluster.hollowClosureRisk
                      )}`}
                    >
                      {cluster.hollowClosureRisk}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded-full ${getStatusBadge(
                        cluster.officerStatus
                      )}`}
                    >
                      {cluster.officerStatus}
                    </span>
                  </div>
                  <ChevronRight
                    className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                      isSelected ? 'text-[#0B3D91] translate-x-0.5' : 'text-[#000000]'
                    }`}
                    aria-hidden="true"
                  />
                </div>

                {/* Row 3: Zero-PII Evidence Snippet */}
                {firstSnippet && (
                  <p className="font-[family-name:var(--font-devanagari)] text-[11.5px] leading-4 text-[#111111] line-clamp-2 border-t border-[#BFD4F7] pt-1.5 w-full">
                    “{firstSnippet}”
                  </p>
                )}

                {/* Row 4: District • Ward + Confidence */}
                <div className="flex items-center justify-between w-full text-[10.5px] font-bold text-[#111111]">
                  <span className="truncate">
                    {cluster.district} • {cluster.ward}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-[#EAF7EF] border border-[#9EDBB5] text-[#000000] tabular-nums shrink-0">
                    {Math.round(cluster.confidence * 100)}%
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
