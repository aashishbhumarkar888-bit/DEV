import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  GitMerge,
  Loader2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { PILOT_DISTRICTS } from '../data/syntheticData';
import { redactPII } from '../lib/piiRedactor';
import { getOfficial181Reason } from '../lib/official181';
import { Official181RedirectCard } from './Official181RedirectCard';
import { RedactedText } from './RedactedText';
import type { District, RedactionResult, RootCauseCluster } from '../types/domain';

interface AnalyzeResponse {
  ok: true;
  engineMode: 'gemini' | 'deterministic-fallback';
  redaction: RedactionResult;
  taxonomy: {
    category: string;
    confidence: number;
    matchedKeywords: string[];
  };
  matchedClusterId: string;
  similarityScore: number;
  nearDuplicateCount: number;
  explanationEn: string;
  explanationHi: string;
  advisoryNotice: string;
}

interface SimulateComplaintModalProps {
  open: boolean;
  onClose: () => void;
  clusters: RootCauseCluster[];
  onIngestRedactedTicket: (payload: {
    district: District;
    ward: string;
    redaction: RedactionResult;
    category: string;
    matchedClusterId: string;
    similarityScore: number;
    nearDuplicateCount: number;
    engineMode: 'gemini' | 'deterministic-fallback';
  }) => void;
}

const TEST_PRESETS: Array<{
  label: string;
  district: District;
  ward: string;
  text: string;
}> = [
  {
    label: 'Hindi w/ Phone',
    district: 'Bhopal',
    ward: 'Ward 12',
    text: 'मेरा नाम रमेश शर्मा है, फोन 9826012345। वार्ड 12 में 4 दिन से गंदा और बदबूदार पानी आ रहा है।',
  },
  {
    label: 'Hinglish w/ Aadhaar & Address',
    district: 'Indore',
    ward: 'Vijay Nagar',
    text: 'Mera naam Priya Verma, House No 42, Aadhaar 4512 8890 1234. Vijay Nagar mein overhead tank motor roz trip ho rahi hai.',
  },
  {
    label: 'English Repeat',
    district: 'Gwalior',
    ward: 'Morar',
    text: 'Closed ticket reopened again! Low water pressure and muddy supply near Morar borewell line, call 9893100222.',
  },
];

export function SimulateComplaintModal({
  open,
  onClose,
  clusters,
  onIngestRedactedTicket,
}: SimulateComplaintModalProps) {
  const [district, setDistrict] = useState<District>('Bhopal');
  const [ward, setWard] = useState('Ward 12');
  const [rawText, setRawText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeResponse | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      abortRef.current?.abort();
    };
  }, [open, onClose]);

  if (!open) return null;

  const liveRedaction = redactPII(rawText);
  const redirectReason = getOfficial181Reason(rawText);

  const handleRunMatch = async () => {
    if (!rawText.trim() || !ward.trim() || isSubmitting || redirectReason) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsSubmitting(true);
    setErrorMsg(null);
    setResult(null);

    try {
      const res = await fetch('/api/analyze-complaint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          rawText: rawText.trim(),
          district,
          ward: ward.trim(),
        }),
      });

      const data = (await res.json()) as AnalyzeResponse & { error?: string };
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'Failed to analyze simulated complaint.');
      } else {
        setResult(data);
        onIngestRedactedTicket({
          district,
          ward: ward.trim(),
          redaction: data.redaction,
          category: data.taxonomy.category,
          matchedClusterId: data.matchedClusterId,
          similarityScore: data.similarityScore,
          nearDuplicateCount: data.nearDuplicateCount,
          engineMode: data.engineMode,
        });
      }
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setErrorMsg('Network error reaching /api/analyze-complaint.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const matchedCluster = result
    ? clusters.find((c) => c.id === result.matchedClusterId)
    : undefined;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B3D91]/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="simulate-modal-title"
      aria-describedby="simulate-modal-desc"
    >
      <div className="w-full max-w-3xl rounded-xl bg-[#FFFFFF] border-2 border-[#0B3D91] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col animate-fade-slide-up">
        <div className="h-[4px] w-full dpi-tricolor-bar shrink-0" aria-hidden="true" />
        <header className="flex items-start justify-between gap-4 p-5 bg-[#0B3D91] text-[#FFFFFF]">
          <div>
            <h2
              id="simulate-modal-title"
              className="font-display text-lg font-bold text-[#FFFFFF]"
            >
              Simulate 181 Citizen Complaint
            </h2>
            <p id="simulate-modal-desc" className="text-[13px] text-[#FFFFFF] mt-0.5">
              Live Zero-PII redaction inspector and bilingual semantic root-cause matching.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#0B3D91] text-[#FFFFFF] hover:bg-[#D95300] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        <div className="p-5 flex flex-col gap-4 overflow-y-auto bg-[#FFFFFF]">
          {/* Preset Test Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#000000] mr-1">
              Realistic Presets:
            </span>
            {TEST_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setDistrict(preset.district);
                  setWard(preset.ward);
                  setRawText(preset.text);
                  setResult(null);
                  setErrorMsg(null);
                }}
                className="px-3 py-1.5 rounded-lg bg-[#F2F6FD] text-[#000000] border border-[#D6E2F5] text-xs font-bold hover:bg-[#F2F6FD] transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* District & Ward Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-bold text-[#000000]">District</span>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value as District)}
                className="rounded-lg border border-[#D6E2F5] bg-[#FFFFFF] px-3 py-2 text-[13px] font-semibold text-[#000000] focus:border-[#0B3D91] focus:ring-2 focus:ring-[#0B3D91]/25 focus:outline-none"
              >
                {PILOT_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-bold text-[#000000]">Ward / Zone</span>
              <input
                type="text"
                value={ward}
                onChange={(e) => setWard(e.target.value)}
                placeholder="e.g. Ward 12, Vijay Nagar, Morar"
                className="rounded-lg border border-[#D6E2F5] bg-[#FFFFFF] px-3 py-2 text-[13px] font-semibold text-[#000000] placeholder:text-[#000000] focus:border-[#0B3D91] focus:ring-2 focus:ring-[#0B3D91]/25 focus:outline-none"
              />
            </label>
          </div>

          {/* Side-by-Side Raw Input vs Live Zero-PII Inspector */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-bold text-[#000000]">
                Bilingual Citizen Transcript (Hindi / Hinglish / EN)
              </span>
              <textarea
                rows={5}
                value={rawText}
                onChange={(e) => {
                  setRawText(e.target.value);
                  setResult(null);
                  setErrorMsg(null);
                }}
                placeholder="Type or paste a CM Helpline 181 complaint containing name, phone, Aadhaar, or house no..."
                className="w-full rounded-lg border border-[#D6E2F5] bg-[#FFFFFF] p-3 font-[family-name:var(--font-devanagari)] text-[13px] leading-5 text-[#000000] placeholder:text-[#000000] focus:border-[#0B3D91] focus:ring-2 focus:ring-[#0B3D91]/25 focus:outline-none"
              />
            </label>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#000000]">
                  Zero-PII Redaction Inspector
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#046A38] text-[#FFFFFF] text-[11px] font-bold tabular-nums">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {liveRedaction.redactionCount} PII Masked
                </span>
              </div>
              <div className="h-full min-h-[124px] rounded-lg border border-[#D6E2F5] bg-[#EAF7EF] p-3 font-[family-name:var(--font-devanagari)] text-[13px] leading-5 text-[#000000] break-words">
                {rawText.trim() ? (
                  <RedactedText text={liveRedaction.redactedText} animatePop />
                ) : (
                  <span className="text-[#000000]">
                    Masked output ([REDACTED_NAME], [REDACTED_PHONE], [REDACTED_ID],
                    [REDACTED_ADDRESS]) updates live as you type...
                  </span>
                )}
              </div>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg bg-[#FFF2E8] border border-[#D95300] p-3 flex items-start gap-2 text-xs font-bold text-[#000000]"
            >
              <AlertCircle className="w-4 h-4 text-[#D95300] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          <Official181RedirectCard
            reason={redirectReason ?? (errorMsg ? 'error' : 'filing')}
          />

          {result && (
            <div
              aria-live="polite"
              className="rounded-lg border-2 border-[#0B3D91] bg-[#F2F6FD] p-4 flex flex-col gap-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wide text-[#000000]">
                    Matched Root-Cause Cluster • {result.taxonomy.category}
                  </span>
                  <h3 className="font-display text-sm font-bold text-[#000000]">
                    {matchedCluster ? matchedCluster.titleEn : result.matchedClusterId}
                  </h3>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-2.5 py-1 rounded-full bg-[#FFFFFF] border border-[#D6E2F5] text-[#000000] text-xs font-bold tabular-nums">
                    {result.nearDuplicateCount} Near-Duplicates
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#0B3D91] text-[#FFFFFF] text-xs font-bold tabular-nums">
                    {result.similarityScore}% Match
                  </span>
                </div>
              </div>
              <p className="text-xs text-[#000000]">{result.explanationEn}</p>
              <p className="text-xs font-bold text-[#000000] bg-[#EAF7EF] border border-[#D6E2F5] rounded px-2.5 py-1.5">
                Redacted ticket added live to dashboard state &amp; Audit Log (engine:{' '}
                {result.engineMode}).
              </p>
            </div>
          )}
        </div>

        <footer className="flex items-center justify-end gap-2.5 px-5 py-4 bg-[#FFFFFF] border-t border-[#D6E2F5]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-[#0B3D91] bg-[#FFFFFF] text-[#000000] text-[13px] font-bold hover:bg-[#F2F6FD]"
          >
            Close
          </button>
          <button
            type="button"
            disabled={!rawText.trim() || !ward.trim() || isSubmitting || Boolean(redirectReason)}
            onClick={() => void handleRunMatch()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D95300] text-[#FFFFFF] text-[13px] font-bold hover:bg-[#D95300] disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <GitMerge className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{isSubmitting ? 'Analyzing...' : 'Run Root-Cause Match'}</span>
          </button>
        </footer>
      </div>
    </div>
  );
}
