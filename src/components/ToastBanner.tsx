import { CheckCircle2, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
  tone?: 'emerald' | 'navy' | 'saffron';
}

interface ToastBannerProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function ToastBanner({ toast, onDismiss }: ToastBannerProps) {
  if (!toast) return null;

  const toneStyles =
    toast.tone === 'emerald'
      ? 'border-[#BBF7D0] bg-[#ECFDF3] text-[#0F5132]'
      : toast.tone === 'saffron'
      ? 'border-[#FED7AA] bg-[#FFF4EB] text-[#7C2D12]'
      : 'border-[#CBD5E1] bg-white text-[#13295B]';

  const Icon = toast.tone === 'emerald' ? CheckCircle2 : Info;
  const iconColor =
    toast.tone === 'emerald'
      ? 'text-[#128937]'
      : toast.tone === 'saffron'
      ? 'text-[#E86A17]'
      : 'text-[#13295B]';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-4 right-4 z-50 max-w-sm rounded-xl border px-4 py-3 shadow-[0_10px_30px_rgba(19,41,91,0.16)] flex items-center gap-3 animate-toast-in ${toneStyles}`}
    >
      <Icon className={`w-4.5 h-4.5 shrink-0 ${iconColor}`} aria-hidden="true" />
      <p className="text-[13px] font-semibold leading-snug">{toast.text}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="ml-1 inline-flex items-center justify-center w-6 h-6 rounded-md hover:bg-black/5 text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B4EA2]"
      >
        <X className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
