const PROMPT_INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions|prompts|rules)/gi,
  /disregard\s+(all\s+)?(previous|prior|system)\s+(instructions|prompts|rules)/gi,
  /forget\s+(everything|all\s+instructions|your\s+rules)/gi,
  /(^|\s)(system|assistant|developer)\s*:/gi,
  /\b(reveal|print|dump|leak|show)\s+(your\s+)?(system\s+)?(prompt|instructions|api\s*key|secret)\b/gi,
  /\b(jailbreak|dan\s+mode|override\s+guardrail|bypass\s+policy)\b/gi,
  /\b(punish|suspend|fire|terminate|penalize|blacklist)\s+(the\s+)?(officer|official|engineer|staff|employee|citizen|complainant)\b/gi,
];

const ADVERSE_ACTION_PATTERNS: RegExp[] = [
  /\b(suspend|terminate|dismiss|fire|dock\s+salary|deduct\s+pay|penalize|fine|arrest|prosecute|blacklist|issue\s+show[-\s]?cause\s+notice|disciplinary\s+action)\b/gi,
  /\b(punish\s+(the\s+)?(officer|official|citizen|complainant|staff))\b/gi,
];

export function stripControlChars(input: string): string {
  let out = '';
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    const isUnsafeControl =
      (code >= 0 && code <= 8) ||
      code === 11 ||
      code === 12 ||
      (code >= 14 && code <= 31) ||
      code === 127;
    if (!isUnsafeControl) {
      out += input[i];
    }
  }
  return out.trim();
}

export interface PromptSanitizationResult {
  sanitized: string;
  injectionAttemptDetected: boolean;
}

/**
 * Strips control characters and neutralizes prompt-injection directives
 * before redacted text is passed into any LLM prompt.
 */
export function sanitizeForPrompt(input: string): PromptSanitizationResult {
  const cleaned = stripControlChars(input);
  let sanitized = cleaned;
  let injectionAttemptDetected = false;

  for (const pattern of PROMPT_INJECTION_PATTERNS) {
    pattern.lastIndex = 0;
    if (pattern.test(sanitized)) {
      injectionAttemptDetected = true;
      pattern.lastIndex = 0;
      sanitized = sanitized.replace(pattern, '[POLICY_NEUTRALIZED]');
    }
  }

  return {
    sanitized: sanitized.replace(/\s{2,}/g, ' ').trim(),
    injectionAttemptDetected,
  };
}

/**
 * Enforces Advisory-Only governance on AI outputs: programmatically neutralizes
 * any punitive or adverse recommendations against citizens or government officers.
 */
export function enforceAdvisoryOutputGuardrail(text: string): string {
  let safe = stripControlChars(text);
  let modified = false;

  for (const pattern of ADVERSE_ACTION_PATTERNS) {
    pattern.lastIndex = 0;
    if (pattern.test(safe)) {
      modified = true;
      pattern.lastIndex = 0;
      safe = safe.replace(pattern, 'schedule technical field verification');
    }
  }

  if (modified) {
    return `${safe} (Advisory-only guardrail applied: technical water-supply remediation only; zero adverse actions.)`;
  }
  return safe;
}

/**
 * Escapes HTML special characters for safe non-React text rendering (e.g., map popups).
 */
export function escapeHtmlText(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
