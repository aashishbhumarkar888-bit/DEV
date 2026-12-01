export const OFFICIAL_181_LINKS = {
  portal: 'https://cmhelpline.mp.gov.in/',
  register: 'https://cmhelpline.mp.gov.in/Public/OnlineComplaint.aspx?type=hi',
  status: 'https://cmhelpline.mp.gov.in/grievance-status.aspx',
  phone: 'tel:181',
} as const;

export type Official181Reason = 'department' | 'filing' | 'status' | 'error' | 'rejected';

const OUT_OF_SCOPE_DEPARTMENT =
  /\b(?:electricity|electric|power supply|discom|police|roads?|pwd|revenue|ration|hospitals?|healthcare|pensions?)\b|बिजली|पुलिस|सड़क|राजस्व|राशन|अस्पताल|स्वास्थ्य|पेंशन/i;
const FILE_COMPLAINT_INTENT =
  /\b(?:file|register|submit|lodge)\b.{0,35}\b(?:a\s+)?(?:complaint|grievance)\b|\b(?:complaint|grievance)\b.{0,35}\b(?:file|register|submit|lodge)\b|शिकायत.{0,16}(?:दर्ज|करें|करना)/i;
const TRACK_STATUS_INTENT =
  /\b(?:track|check|view)\b.{0,35}\b(?:status|complaint|grievance)\b|\bstatus\s+of\s+(?:my\s+)?(?:complaint|grievance)\b|शिकायत.{0,16}स्थिति|स्थिति.{0,16}(?:जांच|देख|पता)/i;

export function getOfficial181Reason(text: string): Official181Reason | null {
  if (OUT_OF_SCOPE_DEPARTMENT.test(text)) return 'department';
  if (TRACK_STATUS_INTENT.test(text)) return 'status';
  if (FILE_COMPLAINT_INTENT.test(text)) return 'filing';
  return null;
}
