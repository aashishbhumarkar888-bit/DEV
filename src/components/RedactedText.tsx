const REDACTED_TOKEN_REGEX =
  /(\[REDACTED_PHONE\]|\[REDACTED_NAME\]|\[REDACTED_ID\]|\[REDACTED_EMAIL\]|\[REDACTED_ADDRESS\])/g;

interface RedactedTextProps {
  text: string;
  className?: string;
  animatePop?: boolean;
}

export function RedactedText({
  text,
  className = '',
  animatePop = false,
}: RedactedTextProps) {
  if (!text) return null;

  const parts = text.split(REDACTED_TOKEN_REGEX);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (!part) return null;
        const isToken =
          part === '[REDACTED_PHONE]' ||
          part === '[REDACTED_NAME]' ||
          part === '[REDACTED_ID]' ||
          part === '[REDACTED_EMAIL]' ||
          part === '[REDACTED_ADDRESS]';

        if (isToken) {
          return (
            <span
              key={`${part}-${idx}`}
              className={`inline-block px-1.5 py-0.5 mx-0.5 rounded bg-[#ECFDF3] text-[#128937] border border-[#BBF7D0] font-mono text-[11px] font-semibold ${
                animatePop ? 'animate-pii-pop' : ''
              }`}
            >
              {part}
            </span>
          );
        }
        return <span key={idx}>{part}</span>;
      })}
    </span>
  );
}
