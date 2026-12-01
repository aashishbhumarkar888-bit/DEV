import { CheckCircle2, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
  tone?: 'green' | 'blue' | 'orange';
}

interface ToastBannerProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function ToastBanner({ toast, onDismiss }: ToastBannerProps) {
  if (!toast) return null;

  const toneStyles =
    toast.tone === 'green'
      ? 'bg-[#046A38] border-[#03522B] text-[#FFFFFF]'
      : toast.tone === 'orange'
      ? 'bg-[#D95300] border-[#B84400] text-[#FFFFFF]'
      : 'bg-[#0B3D91] border-[#072B6B] text-[#FFFFFF]';

  const Icon = toast.tone === 'green' ? CheckCircle2 : Info;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-4 right-4 z-50 max-w-sm rounded-xl border px-4 py-3 shadow-[0_10px_28px_rgba(11,61,145,0.28)] flex items-center gap-3 animate-toast-in ${toneStyles}`}
    >
      <Icon className="w-4.5 h-4.5 shrink-0 text-[#FFFFFF]" aria-hidden="true" />
      <p className="text-[13px] font-semibold leading-snug text-[#FFFFFF]">{toast.text}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="ml-1 inline-flex items-center justify-center w-6 h-6 rounded-md hover:bg-[#FFFFFF]/15 text-[#FFFFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFFFF]"
      >
        <X className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
