import { describe, expect, it } from 'vitest';
import { getOfficial181Reason, OFFICIAL_181_LINKS } from '../official181';

describe('official CM Helpline 181 handoff', () => {
  it('uses the official portal, registration, status, and toll-free destinations', () => {
    expect(OFFICIAL_181_LINKS).toEqual({
      portal: 'https://cmhelpline.mp.gov.in/',
      register: 'https://cmhelpline.mp.gov.in/Public/OnlineComplaint.aspx?type=hi',
      status: 'https://cmhelpline.mp.gov.in/grievance-status.aspx',
      phone: 'tel:181',
    });
  });

  it.each([
    ['Electricity', 'department'],
    ['Police complaint', 'department'],
    ['Road repair / PWD request', 'department'],
    ['Revenue records issue', 'department'],
    ['Ration card issue', 'department'],
    ['Hospital referral', 'department'],
    ['Pension payment', 'department'],
    ['बिजली की शिकायत', 'department'],
    ['Please register a complaint', 'filing'],
    ['शिकायत दर्ज करें', 'filing'],
    ['track complaint status', 'status'],
    ['शिकायत की स्थिति जांचें', 'status'],
  ] as const)('classifies "%s" for the official handoff', (text, reason) => {
    expect(getOfficial181Reason(text)).toBe(reason);
  });

  it('does not redirect an in-scope PHE complaint by default', () => {
    expect(getOfficial181Reason('Ward 12 has low water pressure')).toBeNull();
  });
});
