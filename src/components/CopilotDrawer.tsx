import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Flame,
  Info,
  Loader2,
  Mic,
  MicOff,
  Pencil,
  Send,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { computePredictiveHollowRisk } from '../lib/predictiveRisk';
import { Official181RedirectCard } from './Official181RedirectCard';
import { RedactedText } from './RedactedText';
import type {
  AuditEntry,
  GrievanceTicket,
  LanguageMode,
  RootCauseCluster,
} from '../types/domain';

export type CopilotTab = 'evidence' | 'tickets' | 'audit';

interface CopilotApiSuccess {
  ok: true;
  engineMode: 'gemini' | 'deterministic-fallback';
  answer: string;
  evidencePoints: string[];
  suggestedActions: string[];
  confidence: number;
  advisoryGuardrail: string;
}

interface CopilotDrawerProps {
  language: LanguageMode;
  cluster: RootCauseCluster;
  clusterTickets: GrievanceTicket[];
  auditEntries: AuditEntry[];
  activeTab: CopilotTab;
  onTabChange: (tab: CopilotTab) => void;
  onToggleStep: (clusterId: string, stepId: string) => void;
  onAcceptDiagnosis: (clusterId: string) => void;
  onEditPlan: (clusterId: string, newNotes: string) => void;
  onRejectDiagnosis: (clusterId: string, reason: string) => void;
  onCopilotQueried: (clusterId: string, query: string, engineMode: string) => void;
}

interface SpeechRecognitionAlt {
  transcript: string;
}
interface SpeechRecognitionRes {
  0: SpeechRecognitionAlt;
}
interface SpeechRecognitionEvt {
  results: ArrayLike<SpeechRecognitionRes>;
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  onresult: ((e: SpeechRecognitionEvt) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

export function CopilotDrawer({
  language,
  cluster,
  clusterTickets,
  auditEntries,
  activeTab,
  onTabChange,
  onToggleStep,
  onAcceptDiagnosis,
  onEditPlan,
  onRejectDiagnosis,
  onCopilotQueried,
}: CopilotDrawerProps) {
  const [query, setQuery] = useState('');
  const [copilotResponse, setCopilotResponse] = useState<CopilotApiSuccess | null>(null);
  const [copilotError, setCopilotError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [editMode, setEditMode] = useState(false);
  const [editNotesText, setEditNotesText] = useState(
    cluster.officerNotes || (language === 'hi' ? cluster.rootCauseHi : cluster.rootCauseEn)
  );
  const [rejectMode, setRejectMode] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  const [voiceConsented, setVoiceConsented] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const clusterAudits = auditEntries.filter((e) => e.clusterId === cluster.id);
  const sampleSnippets = clusterTickets.slice(0, 3).map((t) => t.redactedText);
  const predictiveRisk = computePredictiveHollowRisk(cluster, clusterTickets);

  const quickPrompts = [
    `Why is ${cluster.ward} spiking?`,
    `${cluster.ward} में रोकथाम के उपाय बताएं`,
  ];

  const runCopilotQuery = async (textToAsk: string) => {
    const trimmed = textToAsk.trim();
    if (!trimmed) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setCopilotError(null);

    try {
      const res = await fetch('/api/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          query: trimmed,
          language,
          clusterContext: {
            id: cluster.id,
            title: language === 'hi' ? cluster.titleHi : cluster.titleEn,
            district: cluster.district,
            ward: cluster.ward,
            rootCause: language === 'hi' ? cluster.rootCauseHi : cluster.rootCauseEn,
            ticketCount: clusterTickets.length,
            velocityChangePct: cluster.velocityChangePct,
            hollowClosureRisk: cluster.hollowClosureRisk,
            sampleRedactedSnippets: sampleSnippets,
          },
        }),
      });

      const data = (await res.json()) as CopilotApiSuccess & { error?: string };
      if (!res.ok || !data.ok) {
        setCopilotError(data.error || 'Unable to fetch Copilot synthesis.');
      } else {
        setCopilotResponse(data);
        setQuery('');
        onCopilotQueried(cluster.id, trimmed, data.engineMode);
      }
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setCopilotError('Network error while querying AI Officer Copilot.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVoiceToggle = () => {
    if (!voiceConsented) return;
    if (isListening) {
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Recognition = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!Recognition) {
      setCopilotError(
        'SpeechRecognition API is not supported in this browser. Please type your query instead.'
      );
      return;
    }

    try {
      const rec = new Recognition();
      rec.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
      rec.interimResults = false;
      setIsListening(true);
      setCopilotError(null);

      rec.onresult = (e) => {
        const spoken = e.results?.[0]?.[0]?.transcript;
        if (spoken) {
          setQuery((prev) => (prev ? `${prev} ${spoken}` : spoken));
        }
      };
      rec.onerror = () => setIsListening(false);
      rec.onend = () => setIsListening(false);
      rec.start();
    } catch {
      setIsListening(false);
    }
  };

  return (
    <aside
      aria-label="Officer Decision Copilot"
      className="md:col-span-4 dpi-card flex flex-col overflow-hidden animate-fade-slide-up min-w-0"
    >
      <header className="bg-[#FFFFFF] text-[#000000] border-b border-[#D6E2F5] px-3 py-2.5 flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-md bg-[#0B3D91] text-[#FFFFFF] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            </div>
            <h2 className="font-display text-sm font-bold text-[#000000] leading-snug">
              {language === 'hi' ? 'अधिकारी निर्णय कोपायलट' : 'Officer Decision Copilot'}
            </h2>
          </div>

          <span className="inline-flex px-2.5 py-0.5 rounded-full bg-[#046A38] text-[#FFFFFF] text-xs font-bold tabular-nums shrink-0">
            {Math.round(cluster.confidence * 100)}% Confidence
          </span>
        </div>

        <p className="text-[11px] font-medium text-[#000000] truncate">
          {cluster.district} • {cluster.ward} — {language === 'hi' ? cluster.titleHi : cluster.titleEn}
        </p>
      </header>

        {cluster.officerStatus === 'Rejected' && (
          <div className="bg-[#FFFFFF] px-3 pt-3">
            <Official181RedirectCard reason="rejected" />
          </div>
        )}

      {/* 3 Underline Tabs: Black text + 3px Saffron Orange active underline */}
      <div
        role="tablist"
        aria-label="Copilot inspection tabs"
        className="grid grid-cols-3 bg-[#FFFFFF] border-b border-[#D6E2F5]"
      >
        <button
          type="button"
          role="tab"
          id="tab-evidence"
          aria-selected={activeTab === 'evidence'}
          aria-controls="panel-evidence"
          onClick={() => onTabChange('evidence')}
          className={`min-h-10 px-1.5 py-2 border-b-[3px] text-[11.5px] xl:text-xs font-bold truncate text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91] ${
            activeTab === 'evidence'
              ? 'border-[#FF671F] bg-[#F2F6FD] text-[#000000]'
              : 'border-transparent text-[#000000] hover:bg-[#FFFFFF]'
          }`}
        >
          Evidence &amp; Plan
        </button>

        <button
          type="button"
          role="tab"
          id="tab-tickets"
          aria-label={`Redacted Tickets (${clusterTickets.length})`}
          aria-selected={activeTab === 'tickets'}
          aria-controls="panel-tickets"
          onClick={() => onTabChange('tickets')}
          className={`min-h-10 px-1.5 py-2 border-b-[3px] text-xs font-bold whitespace-nowrap text-center tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91] ${
            activeTab === 'tickets'
              ? 'border-[#FF671F] bg-[#F2F6FD] text-[#000000]'
              : 'border-transparent text-[#000000] hover:bg-[#FFFFFF]'
          }`}
        >
          Tickets ({clusterTickets.length})
        </button>

        <button
          type="button"
          role="tab"
          id="tab-audit"
          aria-selected={activeTab === 'audit'}
          aria-controls="panel-audit"
          onClick={() => onTabChange('audit')}
          className={`min-h-10 px-1.5 py-2 border-b-[3px] text-xs font-bold whitespace-nowrap text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91] ${
            activeTab === 'audit'
              ? 'border-[#FF671F] bg-[#F2F6FD] text-[#000000]'
              : 'border-transparent text-[#000000] hover:bg-[#FFFFFF]'
          }`}
        >
          Audit Trail
        </button>
      </div>

      {/* TAB 1: Evidence & Plan */}
      {activeTab === 'evidence' && (
        <div
          id="panel-evidence"
          role="tabpanel"
          aria-labelledby="tab-evidence"
          className="p-4 flex flex-col gap-4 bg-[#FFFFFF]"
        >
          {/* Predictive Hollow-Closure Risk Callout */}
          {predictiveRisk.showPredictiveTag && (
            <div className="rounded-lg bg-[#FFF2E8] border border-[#D6E2F5] border-l-4 border-l-[#D95300] px-3 py-2 flex items-start gap-2">
              <Flame className="w-4 h-4 text-[#D95300] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs text-[#000000]">
                <strong className="font-bold">
                  Predictive Hollow-Closure Risk ({predictiveRisk.probabilityPct}%):{' '}
                </strong>
                <span>{language === 'hi' ? predictiveRisk.reasonHi : predictiveRisk.reasonEn}</span>
              </div>
            </div>
          )}

          {/* A. Why Clustered */}
          <section className="flex flex-col gap-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#000000]">
              {language === 'hi' ? 'A. क्लस्टरिंग के कारण' : 'A. Why Clustered?'}
            </h3>
            <ul className="flex flex-col gap-1.5 text-[12.5px] leading-5 text-[#000000]">
              {(language === 'hi'
                ? cluster.evidenceBulletsHi
                : cluster.evidenceBulletsEn
              ).map((bullet, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2
                    className="w-3.5 h-3.5 text-[#0B3D91] shrink-0 mt-1"
                    aria-hidden="true"
                  />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* B. Zero-PII Preview */}
          <section className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#000000]">
                {language === 'hi' ? 'B. जीरो-PII साक्ष्य पूर्वावलोकन' : 'B. Zero-PII Preview'}
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-[#046A38] text-[#FFFFFF] text-[10.5px] font-bold">
                PII Redacted
              </span>
            </div>
            <div className="rounded-lg bg-[#EAF7EF] border border-[#D6E2F5] border-l-4 border-l-[#046A38] p-3 font-mono text-xs leading-relaxed text-[#000000] break-words">
              {sampleSnippets[0] ? (
                <RedactedText text={sampleSnippets[0]} />
              ) : (
                'No tickets recorded yet.'
              )}
            </div>
          </section>

          {/* C. Preventive Action Checklist */}
          <section className="flex flex-col gap-1.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#000000]">
              {language === 'hi'
                ? 'C. निवारक कार्य योजना'
                : 'C. Preventive Action Checklist'}
            </h3>
            <div className="rounded-lg border border-[#D6E2F5] bg-[#FFFFFF] p-3 flex flex-col gap-2">
              {cluster.preventiveSteps.map((step) => (
                <label
                  key={step.id}
                  className="flex items-start gap-2.5 text-[12.5px] leading-5 text-[#000000] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={step.completed}
                    onChange={() => onToggleStep(cluster.id, step.id)}
                    className="mt-0.5 rounded border-[#0B3D91] accent-[#046A38] focus:ring-[#0B3D91]"
                  />
                  <span className={step.completed ? 'line-through font-medium' : 'font-semibold'}>
                    {language === 'hi' ? step.textHi : step.textEn}
                  </span>
                </label>
              ))}
            </div>
          </section>

          {/* D. Officer Feedback Loop */}
          <section className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#000000]">
                {language === 'hi' ? 'D. अधिकारी निर्णय' : 'D. Officer Feedback Loop'}
              </h3>
              <span className="text-xs font-bold text-[#000000] px-2 py-0.5 rounded bg-[#F2F6FD] border border-[#D6E2F5]">
                Status: {cluster.officerStatus}
              </span>
            </div>

            {cluster.officerNotes && (
              <p className="text-xs bg-[#F2F6FD] border border-[#D6E2F5] rounded-lg px-3 py-2 text-[#000000]">
                <strong>Officer Note:</strong> {cluster.officerNotes}
              </p>
            )}

            <div className="flex flex-col gap-2">
              {cluster.officerStatus === 'Accepted' ? (
                <div
                  role="status"
                  className="min-h-10 w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[#EAF7EF] border-2 border-[#046A38] text-[#000000] text-[13px] font-extrabold"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#046A38] shrink-0" aria-hidden="true" />
                  <span>
                    {language === 'hi'
                      ? 'निदान स्वीकृत • स्वीकृत अनुभाग में सूचीबद्ध'
                      : 'Diagnosis Accepted • Listed in Accepted Section'}
                  </span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setEditMode(false);
                    setRejectMode(false);
                    onAcceptDiagnosis(cluster.id);
                    setFeedbackBanner(
                      'Diagnosis accepted & moved to Accepted section.'
                    );
                  }}
                  className="min-h-10 w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[#046A38] text-[#FFFFFF] hover:bg-[#046A38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#046A38] text-[13px] font-bold transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{language === 'hi' ? 'निदान स्वीकार करें' : 'Accept Diagnosis'}</span>
                </button>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditMode((v) => !v);
                    setRejectMode(false);
                  }}
                  className="min-h-10 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#0B3D91] text-[#FFFFFF] hover:bg-[#0B3D91] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91] text-xs font-bold transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Edit Plan</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRejectMode((v) => !v);
                    setEditMode(false);
                  }}
                  className="min-h-10 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#D95300] text-[#FFFFFF] hover:bg-[#D95300] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95300] text-xs font-bold transition-colors"
                >
                  <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Reject</span>
                </button>
              </div>
            </div>

            {editMode && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!editNotesText.trim()) return;
                  onEditPlan(cluster.id, editNotesText.trim());
                  setEditMode(false);
                  setFeedbackBanner('Officer plan edit saved & logged.');
                }}
                className="flex flex-col gap-2 p-3 rounded-lg bg-[#F2F6FD] border border-[#D6E2F5]"
              >
                <label className="text-xs font-bold text-[#000000]" htmlFor="edit-plan-notes">
                  Modify Root-Cause / Field Plan Note
                </label>
                <textarea
                  id="edit-plan-notes"
                  rows={2}
                  value={editNotesText}
                  onChange={(e) => setEditNotesText(e.target.value)}
                  className="w-full rounded-md border border-[#0B3D91] bg-[#FFFFFF] p-2 text-xs text-[#000000] focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditMode(false)}
                    className="px-2.5 py-1 rounded bg-[#FFFFFF] border border-[#D6E2F5] text-xs font-bold text-[#000000] hover:bg-[#FFFFFF]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1 rounded bg-[#0B3D91] text-[#FFFFFF] text-xs font-bold hover:bg-[#0B3D91]"
                  >
                    Save Edit
                  </button>
                </div>
              </form>
            )}

            {rejectMode && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const reason = rejectReason.trim() || 'Field verification mismatch';
                  onRejectDiagnosis(cluster.id, reason);
                  setRejectMode(false);
                  setRejectReason('');
                  setFeedbackBanner('Diagnosis rejected & flagged for manual PHE review.');
                }}
                className="flex flex-col gap-2 p-3 rounded-lg bg-[#FFF2E8] border border-[#D6E2F5]"
              >
                <label className="text-xs font-bold text-[#000000]" htmlFor="reject-reason-input">
                  Reason for Rejecting AI Diagnosis
                </label>
                <input
                  id="reject-reason-input"
                  type="text"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="e.g. Feeder issue resolved by Discom..."
                  className="w-full rounded-md border border-[#D95300] bg-[#FFFFFF] px-2.5 py-1.5 text-xs text-[#000000] placeholder:text-[#000000] focus:outline-none focus:ring-2 focus:ring-[#D95300]"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setRejectMode(false)}
                    className="px-2.5 py-1 rounded bg-[#FFFFFF] border border-[#D6E2F5] text-xs font-bold text-[#000000] hover:bg-[#FFFFFF]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1 rounded bg-[#D95300] text-[#FFFFFF] text-xs font-bold hover:bg-[#D95300]"
                  >
                    Confirm Reject
                  </button>
                </div>
              </form>
            )}

            {feedbackBanner && (
              <p
                role="status"
                aria-live="polite"
                className="text-xs font-bold text-[#000000] bg-[#EAF7EF] border border-[#D6E2F5] rounded-md px-2.5 py-1.5"
              >
                {feedbackBanner}
              </p>
            )}
          </section>

          {/* E. Dynamic Officer Copilot Chat */}
          <section className="flex flex-col gap-2 pt-3 border-t border-[#D6E2F5]">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#000000]">
              {language === 'hi' ? 'E. कोपायलट से पूछें...' : 'E. Ask Copilot...'}
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {quickPrompts.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => void runCopilotQuery(chip)}
                  className="px-2.5 py-1 rounded-full bg-[#F2F6FD] hover:bg-[#F2F6FD] text-[11px] font-bold text-[#000000] border border-[#D6E2F5] transition-colors"
                >
                  {chip}
                </button>
              ))}
            </div>

            {copilotResponse && (
              <div
                aria-live="polite"
                className="rounded-lg bg-[#F2F6FD] border border-[#0B3D91] p-3 flex flex-col gap-2 text-xs text-[#000000]"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#000000]">
                  <span>
                    Copilot Advisory ({Math.round(copilotResponse.confidence * 100)}% conf.)
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#0B3D91] text-[#FFFFFF]">
                    {copilotResponse.engineMode}
                  </span>
                </div>
                <p className="leading-relaxed text-[#000000]">{copilotResponse.answer}</p>
                {copilotResponse.suggestedActions.length > 0 && (
                  <ul className="list-disc pl-4 space-y-0.5 text-[#000000]">
                    {copilotResponse.suggestedActions.slice(0, 3).map((act, i) => (
                      <li key={i}>{act}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {copilotError && (
              <>
                <div
                  role="alert"
                  className="rounded-lg bg-[#FFF2E8] border border-[#D95300] p-2.5 text-xs font-semibold text-[#000000] flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 text-[#D95300] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{copilotError}</span>
                </div>
                <Official181RedirectCard reason="error" />
              </>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void runCopilotQuery(query);
              }}
              className="flex items-center gap-1.5"
            >
              <label className="sr-only" htmlFor="copilot-query-input">
                Ask Copilot in English or Hindi
              </label>
              <input
                id="copilot-query-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Ask Copilot in EN or हिंदी about ${cluster.ward}...`}
                className="min-h-10 flex-1 min-w-0 rounded-lg border border-[#D6E2F5] bg-[#FFFFFF] px-3 py-2 text-[13px] text-[#000000] placeholder:text-[#000000] focus:border-[#0B3D91] focus:ring-2 focus:ring-[#0B3D91]/25 focus:outline-none"
              />
              <button
                type="button"
                disabled={!voiceConsented}
                onClick={handleVoiceToggle}
                aria-label="Dictate query with consented browser speech-to-text"
                title={
                  voiceConsented
                    ? 'Click to dictate query'
                    : 'Enable speech-to-text consent checkbox below first'
                }
                className={`min-h-10 inline-flex items-center justify-center px-2.5 py-2 rounded-lg border shrink-0 transition-colors ${
                  !voiceConsented
                    ? 'border-[#D6E2F5] bg-[#FFFFFF] text-[#000000] opacity-60 cursor-not-allowed'
                    : isListening
                    ? 'border-[#D95300] bg-[#D95300] text-[#FFFFFF]'
                    : 'border-[#0B3D91] bg-[#F2F6FD] text-[#000000] hover:bg-[#F2F6FD]'
                }`}
              >
                {isListening ? (
                  <MicOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Mic className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
              <button
                type="submit"
                disabled={isLoading || !query.trim()}
                aria-label="Send query to Copilot"
                className="min-h-10 inline-flex items-center justify-center px-3 py-2 rounded-lg bg-[#0B3D91] text-[#FFFFFF] hover:bg-[#0B3D91] disabled:opacity-50 shrink-0 transition-colors"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </form>

            <label className="inline-flex items-center gap-2 text-[11px] font-semibold text-[#000000] cursor-pointer">
              <input
                type="checkbox"
                checked={voiceConsented}
                onChange={(e) => {
                  setVoiceConsented(e.target.checked);
                  if (!e.target.checked) setIsListening(false);
                }}
                className="rounded border-[#0B3D91] accent-[#0B3D91]"
              />
              <span>I consent to browser speech-to-text</span>
            </label>
          </section>
        </div>
      )}

      {/* TAB 2: Redacted Tickets */}
      {activeTab === 'tickets' && (
        <div
          id="panel-tickets"
          role="tabpanel"
          aria-labelledby="tab-tickets"
          className="p-4 flex flex-col gap-3 max-h-[620px] overflow-y-auto bg-[#FFFFFF]"
        >
          <p className="text-xs font-semibold text-[#000000]">
            Showing {clusterTickets.length} Zero-PII redacted 181 tickets in{' '}
            <strong className="text-[#000000]">{cluster.ward}</strong>:
          </p>
          {clusterTickets.map((ticket) => (
            <div
              key={ticket.id}
              className="rounded-lg border border-[#D6E2F5] bg-[#FFFFFF] p-3 flex flex-col gap-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-[#000000]">
                  #{ticket.id}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    ticket.repeatWithin14Days
                      ? 'bg-[#D95300] text-[#FFFFFF]'
                      : ticket.status === 'Open'
                      ? 'bg-[#FFF2E8] text-[#000000] border border-[#D6E2F5]'
                      : 'bg-[#046A38] text-[#FFFFFF]'
                  }`}
                >
                  {ticket.repeatWithin14Days
                    ? `Reopened (${ticket.reopenCount}x)`
                    : ticket.status}
                </span>
              </div>
              <p className="font-mono text-xs leading-relaxed text-[#000000] break-words">
                <RedactedText text={ticket.redactedText} />
              </p>
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#000000]">
                <span>{ticket.category}</span>
                <span className="tabular-nums">SLA: {ticket.slaHours}h</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: Audit Trail */}
      {activeTab === 'audit' && (
        <div
          id="panel-audit"
          role="tabpanel"
          aria-labelledby="tab-audit"
          className="p-4 flex flex-col gap-2.5 max-h-[620px] overflow-y-auto bg-[#FFFFFF]"
        >
          <p className="text-xs font-semibold text-[#000000]">
            Immutable Zero-PII &amp; officer decision log for {cluster.id}:
          </p>
          <ul className="flex flex-col gap-2">
            {clusterAudits.map((entry) => (
              <li
                key={entry.id}
                className="p-3 rounded-lg bg-[#FFFFFF] border border-[#D6E2F5] text-xs flex flex-col gap-1"
              >
                <div className="flex items-center justify-between text-[11px] text-[#000000]">
                  <span className="px-2 py-0.5 rounded bg-[#0B3D91] text-[#FFFFFF] font-bold">
                    {entry.actionType}
                  </span>
                  <span className="font-mono font-bold tabular-nums">
                    {new Date(entry.timestamp).toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: false,
                    })}{' '}
                    IST
                  </span>
                </div>
                <p className="text-[#000000] leading-relaxed">{entry.summary}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Sticky Blue-Tint Governance Footer */}
      <footer className="mt-auto bg-[#F2F6FD] border-t-2 border-[#0B3D91] px-4 py-2.5 flex items-center gap-2">
        <Info className="w-4 h-4 text-[#0B3D91] shrink-0" aria-hidden="true" />
        <p className="text-[11.5px] leading-4 text-[#000000] font-bold">
          Advisory Only • Human-in-the-loop governance • No automated adverse action
        </p>
      </footer>
    </aside>
  );
}
