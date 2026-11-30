import type { RedactionEntityCount, RedactionEntityType, RedactionResult } from '../types/domain';

const EMAIL_REGEX = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const AADHAAR_REGEX = /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g;
// Matches +91 / 0 prefixed or bare 10-digit Indian mobile numbers (starts with 6-9)
const PHONE_REGEX = /(?:(?:\+91|0)[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/g;
// House/Plot/Makan number patterns in English, Hinglish, and Hindi
const ADDRESS_REGEX =
  /(?:\b(?:House\s*No\.?|H\.?\s*No\.?|Plot\s*No\.?|Plot|Flat\s*No\.?|Makan\s*(?:No\.?|Number))\s*[:#-]?\s*[A-Za-z0-9/-]{1,12}|मकान\s*(?:नंबर|सं\.?)\s*[:#-]?\s*[0-9A-Za-z/-]{1,12})/gi;

// English & Hinglish name introducers (e.g. "My name is Ramesh Sharma", "Name: Priya", "Mera naam Priya Verma,")
const LATIN_NAME_INTRO_REGEX =
  /\b(My name is|Name\s*:|I am|Mera naam|Main)\s+([A-Z][a-zA-Z]{1,25}(?:\s+[A-Z][a-zA-Z]{1,25}){0,2})(?=\s*(?:hai|hoon|hu|bol|speaking|from|se|,|\.|।|\n|$))/gi;

// Hindi Devanagari name introducers (e.g. "मेरा नाम रमेश शर्मा है")
const DEVANAGARI_NAME_INTRO_REGEX =
  /(मेरा नाम|मैं)\s+([\u0900-\u097F]{2,20}(?:\s+[\u0900-\u097F]{2,20}){0,2})(?=\s*(?:है|हूँ|हूं|बोल|से|,|।|\n|$))/g;

export function redactPII(rawText: string | null | undefined): RedactionResult {
  if (!rawText || typeof rawText !== 'string') {
    return {
      redactedText: '',
      redactionCount: 0,
      entitiesFound: [],
    };
  }

  const trimmed = rawText;
  if (!trimmed.trim()) {
    return {
      redactedText: trimmed,
      redactionCount: 0,
      entitiesFound: [],
    };
  }

  const counts: Record<RedactionEntityType, number> = {
    PHONE: 0,
    ID: 0,
    EMAIL: 0,
    NAME: 0,
    ADDRESS: 0,
  };

  let output = trimmed;

  // 1. Emails
  output = output.replace(EMAIL_REGEX, () => {
    counts.EMAIL += 1;
    return '[REDACTED_EMAIL]';
  });

  // 2. Aadhaar / 12-digit IDs (run BEFORE 10-digit phone regex to avoid partial matches)
  output = output.replace(AADHAAR_REGEX, () => {
    counts.ID += 1;
    return '[REDACTED_ID]';
  });

  // 3. Phone numbers
  output = output.replace(PHONE_REGEX, () => {
    counts.PHONE += 1;
    return '[REDACTED_PHONE]';
  });

  // 4. House / Plot / Makan numbers
  output = output.replace(ADDRESS_REGEX, () => {
    counts.ADDRESS += 1;
    return '[REDACTED_ADDRESS]';
  });

  // 5. English & Hinglish name patterns
  output = output.replace(
    LATIN_NAME_INTRO_REGEX,
    (_full, prefix: string, _name: string) => {
      counts.NAME += 1;
      return `${prefix} [REDACTED_NAME]`;
    }
  );

  // 6. Devanagari name patterns
  output = output.replace(
    DEVANAGARI_NAME_INTRO_REGEX,
    (_full, prefix: string, _name: string) => {
      counts.NAME += 1;
      return `${prefix} [REDACTED_NAME]`;
    }
  );

  const order: RedactionEntityType[] = ['NAME', 'PHONE', 'ID', 'EMAIL', 'ADDRESS'];
  const entitiesFound: RedactionEntityCount[] = order
    .filter((type) => counts[type] > 0)
    .map((type) => ({ type, count: counts[type] }));

  const redactionCount = entitiesFound.reduce((sum, item) => sum + item.count, 0);

  return {
    redactedText: output,
    redactionCount,
    entitiesFound,
  };
}
