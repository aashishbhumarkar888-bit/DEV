import { ExternalLink, Phone } from 'lucide-react';
import { OFFICIAL_181_LINKS, type Official181Reason } from '../lib/official181';

interface Official181RedirectCardProps {
  reason: Official181Reason;
}

const REASON_TEXT: Record<Official181Reason, string> = {
  department: 'This department is outside the PHE pilot. Continue through the official CM Helpline 181 service.',
  filing: 'For individual grievance filing, use the official CM Helpline 181 complaint form.',
  status: 'For individual grievance status checks, use the official CM Helpline 181 status page.',
  error: 'This action could not be completed here. You can continue through the official CM Helpline 181 service.',
  rejected: 'This diagnosis was rejected for manual review. For individual grievance support, use the official CM Helpline 181 service.',
};

export function Official181RedirectCard({ reason }: Official181RedirectCardProps) {
  return (
    <aside
      aria-label="Official CM Helpline 181 options"
      className="rounded-lg border border-[#D6E2F5] bg-[#FFF2E8] p-3 text-[#000000]"
    >
      <p className="text-xs font-bold">Official CM Helpline 181</p>
      <p className="mt-1 text-[11px] leading-4">{REASON_TEXT[reason]}</p>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold">
        <a
          href={OFFICIAL_181_LINKS.portal}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 underline"
        >
          Portal <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
        <a
          href={OFFICIAL_181_LINKS.register}
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          Register Complaint
        </a>
        <a
          href={OFFICIAL_181_LINKS.status}
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          Track Status
        </a>
        <a
          href={OFFICIAL_181_LINKS.phone}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 underline"
        >
          <Phone className="h-3 w-3" aria-hidden="true" /> Call 181
        </a>
      </div>
    </aside>
  );
}
