import { useCallback, useEffect, useMemo, useState } from 'react';
import { Info } from 'lucide-react';
import {
  INITIAL_AUDIT_LOG,
  INITIAL_CLUSTERS,
  INITIAL_TICKETS,
  PILOT_DISTRICTS,
} from './data/syntheticData';
import { detectTrendAlerts } from './lib/clusterEngine';
import { computeHollowClosureMetrics } from './lib/hollowClosure';
import { computeKpiSnapshot } from './lib/kpiEngine';
import type {
  AppView,
  AuditEntry,
  ClusterSortKey,
  District,
  DistrictFilter,
  GrievanceTicket,
  LanguageMode,
  RedactionResult,
  RootCauseCluster,
} from './types/domain';
import { ClusterFeed } from './components/ClusterFeed';
import { CopilotDrawer, type CopilotTab } from './components/CopilotDrawer';
import { GovernanceAuditView } from './components/GovernanceAuditView';
import { Header, type FontScale } from './components/Header';
import { HollowClosureAuditView } from './components/HollowClosureAuditView';
import { HollowClosureCard } from './components/HollowClosureCard';
import { KpiStrip } from './components/KpiStrip';
import { MpHotspotMap } from './components/MpHotspotMap';
import { SimulateComplaintModal } from './components/SimulateComplaintModal';
import { ToastBanner, type ToastMessage } from './components/ToastBanner';
import { TrendAlertsView } from './components/TrendAlertsView';

export function App() {
  const [language, setLanguage] = useState<LanguageMode>('en');
  const [activeView, setActiveView] = useState<AppView>('command-center');
  const [fontScale, setFontScale] = useState<FontScale>('md');

  const [selectedDistrict, setSelectedDistrict] = useState<DistrictFilter>('All');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortKey, setSortKey] = useState<ClusterSortKey>('repeat-risk');

  const [clusters, setClusters] = useState<RootCauseCluster[]>(INITIAL_CLUSTERS);
  const [tickets, setTickets] = useState<GrievanceTicket[]>(INITIAL_TICKETS);
  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>(INITIAL_AUDIT_LOG);

  const [selectedClusterId, setSelectedClusterId] = useState<string>('CLU-BPL-01');
  const [copilotTab, setCopilotTab] = useState<CopilotTab>('evidence');
  const [simulateModalOpen, setSimulateModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback(
    (text: string, tone: ToastMessage['tone'] = 'emerald') => {
      setToast({ id: Date.now(), text, tone });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // GIGW 3.0 root HTML font-size accessibility scaling
  useEffect(() => {
    const scaleMap: Record<FontScale, string> = {
      sm: '90%',
      md: '100%',
      lg: '112%',
    };
    document.documentElement.style.fontSize = scaleMap[fontScale];
  }, [fontScale]);

  // Debounced bilingual search (180ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim().toLowerCase());
    }, 180);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const kpiSnapshot = useMemo(
    () => computeKpiSnapshot(tickets, clusters),
    [tickets, clusters]
  );

  const hollowMetrics = useMemo(
    () => computeHollowClosureMetrics(tickets),
    [tickets]
  );

  const trendAlerts = useMemo(
    () => detectTrendAlerts(clusters, tickets),
    [clusters, tickets]
  );

  const districtTicketCounts = useMemo(() => {
    const counts: Record<DistrictFilter, number> = {
      All: tickets.length,
      Bhopal: 0,
      Indore: 0,
      Gwalior: 0,
      Jabalpur: 0,
      Ujjain: 0,
    };
    for (const d of PILOT_DISTRICTS) {
      counts[d] = tickets.filter((t) => t.district === d).length;
    }
    return counts;
  }, [tickets]);

  const filteredAndSortedClusters = useMemo(() => {
    const list = clusters.filter((c) => {
      const matchDistrict =
        selectedDistrict === 'All' || c.district === selectedDistrict;
      if (!matchDistrict) return false;
      if (!debouncedSearch) return true;

      const clusterTicketText = tickets
        .filter((t) => t.clusterId === c.id)
        .map((t) => t.redactedText.toLowerCase())
        .join(' ');

      return (
        c.titleEn.toLowerCase().includes(debouncedSearch) ||
        c.titleHi.toLowerCase().includes(debouncedSearch) ||
        c.ward.toLowerCase().includes(debouncedSearch) ||
        c.district.toLowerCase().includes(debouncedSearch) ||
        c.rootCauseEn.toLowerCase().includes(debouncedSearch) ||
        clusterTicketText.includes(debouncedSearch)
      );
    });

    return [...list].sort((a, b) => {
      if (sortKey === 'velocity') return b.velocityChangePct - a.velocityChangePct;
      if (sortKey === 'ticket-count') {
        const countA = tickets.filter((t) => t.clusterId === a.id).length;
        const countB = tickets.filter((t) => t.clusterId === b.id).length;
        return countB - countA;
      }
      const riskWeight = { High: 3, Medium: 2, Low: 1 };
      return (
        riskWeight[b.hollowClosureRisk] - riskWeight[a.hollowClosureRisk] ||
        b.velocityChangePct - a.velocityChangePct
      );
    });
  }, [clusters, tickets, selectedDistrict, debouncedSearch, sortKey]);

  const activeCluster = useMemo(() => {
    return (
      filteredAndSortedClusters.find((c) => c.id === selectedClusterId) ??
      filteredAndSortedClusters[0] ??
      clusters.find((c) => c.id === selectedClusterId) ??
      clusters[0]
    );
  }, [filteredAndSortedClusters, clusters, selectedClusterId]);

  const activeClusterTickets = useMemo(
    () => tickets.filter((t) => t.clusterId === activeCluster.id),
    [tickets, activeCluster.id]
  );

  const appendAuditEntry = useCallback(
    (entry: Omit<AuditEntry, 'id' | 'timestamp' | 'advisoryGuardrailVerified'>) => {
      setAuditEntries((prev) => [
        {
          ...entry,
          id: `AUD-${1010 + prev.length}`,
          timestamp: new Date().toISOString(),
          advisoryGuardrailVerified: true,
        },
        ...prev,
      ]);
    },
    []
  );

  const handleSelectDistrict = useCallback(
    (district: DistrictFilter) => {
      setSelectedDistrict(district);
      if (district !== 'All') {
        const firstInDistrict = clusters.find((c) => c.district === district);
        if (firstInDistrict) setSelectedClusterId(firstInDistrict.id);
      }
    },
    [clusters]
  );

  const handleToggleStep = useCallback(
    (clusterId: string, stepId: string) => {
      let toggledLabel = '';
      let nextCompleted = false;
      let clusterTitle = '';

      setClusters((prev) =>
        prev.map((c) => {
          if (c.id !== clusterId) return c;
          clusterTitle = c.titleEn;
          return {
            ...c,
            preventiveSteps: c.preventiveSteps.map((s) => {
              if (s.id !== stepId) return s;
              toggledLabel = s.textEn;
              nextCompleted = !s.completed;
              return { ...s, completed: nextCompleted };
            }),
          };
        })
      );

      if (toggledLabel) {
        appendAuditEntry({
          clusterId,
          clusterTitle: clusterTitle || clusterId,
          actionType: 'ACTION_CLOSED',
          piiRedactedCount: 0,
          summary: `${nextCompleted ? 'Completed' : 'Reopened'} preventive step: "${toggledLabel}".`,
        });
        showToast(
          nextCompleted
            ? 'Preventive action step verified complete.'
            : 'Preventive action step reopened.',
          nextCompleted ? 'emerald' : 'navy'
        );
      }
    },
    [appendAuditEntry, showToast]
  );

  const handleAcceptDiagnosis = useCallback(
    (clusterId: string) => {
      const target = clusters.find((c) => c.id === clusterId);
      setClusters((prev) =>
        prev.map((c) =>
          c.id === clusterId
            ? {
                ...c,
                officerStatus: 'Accepted',
                updatedAt: new Date().toISOString(),
              }
            : c
        )
      );
      appendAuditEntry({
        clusterId,
        clusterTitle: target?.titleEn ?? clusterId,
        actionType: 'OFFICER_ACCEPTED',
        confidence: target?.confidence,
        piiRedactedCount: 0,
        summary: `PHE Officer accepted root-cause diagnosis & preventive action plan for ${
          target?.ward ?? clusterId
        }.`,
      });
      showToast(
        `Diagnosis accepted for ${target?.ward ?? clusterId} & logged.`,
        'emerald'
      );
    },
    [clusters, appendAuditEntry, showToast]
  );

  const handleEditPlan = useCallback(
    (clusterId: string, newNotes: string) => {
      const target = clusters.find((c) => c.id === clusterId);
      setClusters((prev) =>
        prev.map((c) =>
          c.id === clusterId
            ? {
                ...c,
                officerStatus: 'Edited',
                officerNotes: newNotes,
                updatedAt: new Date().toISOString(),
              }
            : c
        )
      );
      appendAuditEntry({
        clusterId,
        clusterTitle: target?.titleEn ?? clusterId,
        actionType: 'OFFICER_EDITED',
        confidence: target?.confidence,
        piiRedactedCount: 0,
        summary: `PHE Officer edited intervention plan note: "${newNotes}".`,
      });
      showToast(`Intervention plan updated for ${target?.ward ?? clusterId}.`, 'navy');
    },
    [clusters, appendAuditEntry, showToast]
  );

  const handleRejectDiagnosis = useCallback(
    (clusterId: string, reason: string) => {
      const target = clusters.find((c) => c.id === clusterId);
      setClusters((prev) =>
        prev.map((c) =>
          c.id === clusterId
            ? {
                ...c,
                officerStatus: 'Rejected',
                officerNotes: `Rejected: ${reason}`,
                updatedAt: new Date().toISOString(),
              }
            : c
        )
      );
      appendAuditEntry({
        clusterId,
        clusterTitle: target?.titleEn ?? clusterId,
        actionType: 'OFFICER_REJECTED',
        confidence: target?.confidence,
        piiRedactedCount: 0,
        summary: `PHE Officer rejected AI diagnosis (${reason}) and routed to manual inspection.`,
      });
      showToast(
        `Diagnosis rejected & routed for manual PHE review.`,
        'saffron'
      );
    },
    [clusters, appendAuditEntry, showToast]
  );

  const handleCopilotQueried = useCallback(
    (clusterId: string, query: string, engineMode: string) => {
      const target = clusters.find((c) => c.id === clusterId);
      appendAuditEntry({
        clusterId,
        clusterTitle: target?.titleEn ?? clusterId,
        actionType: 'COPILOT_QUERY',
        piiRedactedCount: 0,
        summary: `Officer queried Copilot (${engineMode}): "${query.slice(0, 80)}".`,
      });
    },
    [clusters, appendAuditEntry]
  );

  const handleIngestRedactedTicket = useCallback(
    (payload: {
      district: District;
      ward: string;
      redaction: RedactionResult;
      category: string;
      matchedClusterId: string;
      similarityScore: number;
      nearDuplicateCount: number;
      engineMode: 'gemini' | 'deterministic-fallback';
    }) => {
      const newTicketId = `181-SIM-${Math.floor(100 + Math.random() * 899)}`;
      const isDevanagari = /[\u0900-\u097F]/.test(payload.redaction.redactedText);
      const isReopenCue =
        payload.redaction.redactedText.toLowerCase().includes('reopen') ||
        payload.redaction.redactedText.toLowerCase().includes('closed');

      const newTicket: GrievanceTicket = {
        id: newTicketId,
        district: payload.district,
        ward: payload.ward,
        department: 'PHE Water Supply',
        category: payload.category,
        groundTruthCategory: payload.category,
        redactedText: payload.redaction.redactedText,
        language: isDevanagari ? 'hi' : 'hinglish',
        createdAt: new Date().toISOString(),
        status: isReopenCue ? 'Reopened' : 'Open',
        reopenCount: isReopenCue ? 1 : 0,
        repeatWithin14Days: isReopenCue,
        clusterId: payload.matchedClusterId,
        piiRedactedCount: payload.redaction.redactionCount,
        slaHours: 1,
      };

      setTickets((prev) => [newTicket, ...prev]);
      setClusters((prev) =>
        prev.map((c) =>
          c.id === payload.matchedClusterId
            ? { ...c, velocityChangePct: c.velocityChangePct + 6 }
            : c
        )
      );

      const targetCluster = clusters.find((c) => c.id === payload.matchedClusterId);
      appendAuditEntry({
        clusterId: payload.matchedClusterId,
        clusterTitle: targetCluster?.titleEn ?? payload.matchedClusterId,
        actionType: 'PII_REDACTION',
        confidence: Number((payload.similarityScore / 100).toFixed(2)),
        piiRedactedCount: payload.redaction.redactionCount,
        summary: `Ingested simulated ticket #${newTicketId} (${payload.similarityScore}% match, ${payload.redaction.redactionCount} PII tokens stripped via ${payload.engineMode}).`,
      });

      setSelectedDistrict('All');
      setSelectedClusterId(payload.matchedClusterId);
      showToast(
        `Ticket #${newTicketId} scrubbed (${payload.redaction.redactionCount} PII masked) & clustered.`,
        'emerald'
      );
    },
    [clusters, appendAuditEntry, showToast]
  );

  const handleInspectClusterFromSubView = useCallback((clusterId: string) => {
    setSelectedDistrict('All');
    setSelectedClusterId(clusterId);
    setCopilotTab('evidence');
    setActiveView('command-center');
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FC] text-[#0F172A]">
      <Header
        language={language}
        onLanguageChange={setLanguage}
        activeView={activeView}
        onSelectView={setActiveView}
        alertCount={trendAlerts.filter((a) => a.hollowClosureRisk !== 'Low').length}
        selectedDistrict={selectedDistrict}
        onDistrictChange={handleSelectDistrict}
        districtTicketCounts={districtTicketCounts}
        searchQuery={searchInput}
        onSearchChange={setSearchInput}
        onOpenSimulateModal={() => setSimulateModalOpen(true)}
        fontScale={fontScale}
        onFontScaleChange={setFontScale}
      />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 w-full max-w-[1600px] mx-auto px-3 sm:px-5 lg:px-7 py-4 lg:py-5 flex flex-col gap-4 focus:outline-none"
      >
        {activeView === 'command-center' && (
          <>
            <KpiStrip kpi={kpiSnapshot} language={language} />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start flex-1">
              {/* Left Column: MP Map + Hollow-Closure Detector */}
              <section className="lg:col-span-4 flex flex-col gap-4">
                <MpHotspotMap
                  language={language}
                  selectedDistrict={selectedDistrict}
                  onSelectDistrict={handleSelectDistrict}
                  clusters={clusters}
                  tickets={tickets}
                />
                <HollowClosureCard
                  language={language}
                  metrics={hollowMetrics}
                  selectedDistrict={selectedDistrict}
                  onInspectReopened={() => setActiveView('hollow-closure-audit')}
                />
              </section>

              {/* Middle Column: Ranked Root-Cause Clusters */}
              <ClusterFeed
                language={language}
                clusters={filteredAndSortedClusters}
                allTickets={tickets}
                selectedClusterId={activeCluster.id}
                onSelectCluster={(id) => setSelectedClusterId(id)}
                sortKey={sortKey}
                onSortChange={setSortKey}
                selectedDistrict={selectedDistrict}
                searchQuery={searchInput}
                onResetFilters={() => {
                  setSelectedDistrict('All');
                  setSearchInput('');
                }}
              />

              {/* Right Column: Officer Decision Copilot */}
              <CopilotDrawer
                key={activeCluster.id}
                language={language}
                cluster={activeCluster}
                clusterTickets={activeClusterTickets}
                auditEntries={auditEntries}
                activeTab={copilotTab}
                onTabChange={setCopilotTab}
                onToggleStep={handleToggleStep}
                onAcceptDiagnosis={handleAcceptDiagnosis}
                onEditPlan={handleEditPlan}
                onRejectDiagnosis={handleRejectDiagnosis}
                onCopilotQueried={handleCopilotQueried}
              />
            </div>
          </>
        )}

        {activeView === 'hollow-closure-audit' && (
          <HollowClosureAuditView
            language={language}
            metrics={hollowMetrics}
            selectedDistrict={selectedDistrict}
            onInspectCluster={handleInspectClusterFromSubView}
          />
        )}

        {activeView === 'trend-alerts' && (
          <TrendAlertsView
            language={language}
            alerts={trendAlerts}
            selectedDistrict={selectedDistrict}
            onInspectCluster={handleInspectClusterFromSubView}
          />
        )}

        {activeView === 'governance-audit' && (
          <GovernanceAuditView
            language={language}
            auditEntries={auditEntries}
            onExportCsv={(count) =>
              showToast(`Exported ${count} Zero-PII audit rows to CSV.`, 'emerald')
            }
          />
        )}
      </main>

      <footer className="bg-[#0D1B3E] border-t border-[#1E3366] text-[#E2E8F0] px-4 lg:px-7 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-[#FF8C42] shrink-0" aria-hidden="true" />
          <span>
            {language === 'hi'
              ? 'केवल परामर्श हेतु — नागरिकों या अधिकारियों के विरुद्ध कोई स्वचालित प्रतिकूल कार्रवाई नहीं। सभी आउटपुट ऑडिट हेतु दर्ज हैं।'
              : 'Advisory Only — Human-in-the-loop governance • No automated adverse action against citizens or officers.'}
          </span>
        </div>
        <span className="text-[11px] font-medium text-[#CBD5E1]">
          Government of Madhya Pradesh • CM Helpline 181 • PHE Shadow Pilot
        </span>
      </footer>

      <SimulateComplaintModal
        open={simulateModalOpen}
        onClose={() => setSimulateModalOpen(false)}
        clusters={clusters}
        onIngestRedactedTicket={handleIngestRedactedTicket}
      />

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

export default App;
