import { describe, expect, it } from 'vitest';
import { redactPII } from '../piiRedactor';

describe('redactPII', () => {
  it('masks Hindi Devanagari name and Indian 10-digit mobile number', () => {
    const input =
      'मेरा नाम रमेश शर्मा है, फोन 9826012345। वार्ड 12 में 4 दिन से गंदा और बदबूदार पानी आ रहा है।';
    const result = redactPII(input);

    expect(result.redactedText).toContain('[REDACTED_NAME]');
    expect(result.redactedText).toContain('[REDACTED_PHONE]');
    expect(result.redactedText).not.toContain('रमेश शर्मा');
    expect(result.redactedText).not.toContain('9826012345');
    expect(result.redactionCount).toBe(2);
  });

  it('masks Hinglish name, house number, Aadhaar ID, email, and +91 phone', () => {
    const input =
      'Mera naam Priya Verma, House No 42, Aadhaar 4512 8890 1234. Email priya@example.in call +91 9893100222.';
    const result = redactPII(input);

    expect(result.redactedText).toContain('[REDACTED_NAME]');
    expect(result.redactedText).toContain('[REDACTED_ADDRESS]');
    expect(result.redactedText).toContain('[REDACTED_ID]');
    expect(result.redactedText).toContain('[REDACTED_EMAIL]');
    expect(result.redactedText).toContain('[REDACTED_PHONE]');
    expect(result.redactedText).not.toContain('Priya Verma');
    expect(result.redactedText).not.toContain('4512 8890 1234');
    expect(result.redactedText).not.toContain('9893100222');
    expect(result.redactionCount).toBe(5);
  });

  it('handles English name introducer and zero-PII clean text', () => {
    const withName = 'My name is Anil Tiwari. Water pressure is low in Ward 12.';
    const res1 = redactPII(withName);
    expect(res1.redactedText).toContain('[REDACTED_NAME]');
    expect(res1.redactedText).not.toContain('Anil Tiwari');

    const clean = 'Low water pressure in Ward 12 distribution line for 3 days.';
    const res2 = redactPII(clean);
    expect(res2.redactedText).toBe(clean);
    expect(res2.redactionCount).toBe(0);
    expect(res2.entitiesFound).toEqual([]);
  });

  it('handles empty and null-safe inputs gracefully', () => {
    expect(redactPII('')).toEqual({
      redactedText: '',
      redactionCount: 0,
      entitiesFound: [],
    });
    expect(redactPII(null)).toEqual({
      redactedText: '',
      redactionCount: 0,
      entitiesFound: [],
    });
  });
});
