import type {
  AuditEntry,
  District,
  GrievanceTicket,
  MpDistrictCoord,
  RootCauseCluster,
  TrendSeriesPoint,
} from '../types/domain';

export const PILOT_DISTRICTS: District[] = [
  'Bhopal',
  'Indore',
  'Gwalior',
  'Jabalpur',
  'Ujjain',
];

// Clean MP State boundary path in 0 0 600 420 viewBox
export const MP_STATE_OUTLINE_PATH =
  'M 284,36 L 328,46 L 348,88 L 398,104 L 448,92 L 498,116 L 538,154 L 560,204 L 518,248 L 482,292 L 420,322 L 364,338 L 316,324 L 254,334 L 188,354 L 128,342 L 80,304 L 64,252 L 98,208 L 138,188 L 166,136 L 222,114 L 262,74 Z';

export const MP_DISTRICT_COORDS: MpDistrictCoord[] = [
  { district: 'Gwalior', x: 312, y: 82, wardLabel: 'Morar Ward 7' },
  { district: 'Bhopal', x: 270, y: 208, wardLabel: 'Ward 12 (Kolar Rd)' },
  { district: 'Indore', x: 162, y: 260, wardLabel: 'Vijay Nagar Zone 4' },
  { district: 'Ujjain', x: 134, y: 204, wardLabel: 'Freeganj Zone 2' },
  { district: 'Jabalpur', x: 434, y: 236, wardLabel: 'Wright Town Ward 18' },
];

export const THIRTY_DAY_TREND_SERIES: TrendSeriesPoint[] = [
  { day: 'Nov 01', bhopal: 2, indore: 2, gwalior: 1, ujjain: 1, jabalpur: 1 },
  { day: 'Nov 02', bhopal: 3, indore: 2, gwalior: 2, ujjain: 1, jabalpur: 1 },
  { day: 'Nov 03', bhopal: 2, indore: 3, gwalior: 2, ujjain: 2, jabalpur: 1 },
  { day: 'Nov 04', bhopal: 3, indore: 2, gwalior: 1, ujjain: 2, jabalpur: 2 },
  { day: 'Nov 05', bhopal: 4, indore: 3, gwalior: 2, ujjain: 1, jabalpur: 1 },
  { day: 'Nov 06', bhopal: 3, indore: 3, gwalior: 2, ujjain: 2, jabalpur: 2 },
  { day: 'Nov 07', bhopal: 4, indore: 2, gwalior: 3, ujjain: 2, jabalpur: 1 },
  { day: 'Nov 08', bhopal: 3, indore: 3, gwalior: 2, ujjain: 1, jabalpur: 2 },
  { day: 'Nov 09', bhopal: 5, indore: 4, gwalior: 3, ujjain: 2, jabalpur: 2 },
  { day: 'Nov 10', bhopal: 4, indore: 3, gwalior: 2, ujjain: 2, jabalpur: 1 },
  { day: 'Nov 11', bhopal: 5, indore: 4, gwalior: 3, ujjain: 2, jabalpur: 2 },
  { day: 'Nov 12', bhopal: 4, indore: 3, gwalior: 3, ujjain: 2, jabalpur: 2 },
  { day: 'Nov 13', bhopal: 5, indore: 4, gwalior: 2, ujjain: 3, jabalpur: 2 },
  { day: 'Nov 14', bhopal: 6, indore: 5, gwalior: 3, ujjain: 2, jabalpur: 2 },
  { day: 'Nov 15', bhopal: 5, indore: 4, gwalior: 3, ujjain: 2, jabalpur: 3 },
  { day: 'Nov 16', bhopal: 6, indore: 4, gwalior: 4, ujjain: 3, jabalpur: 2 },
  { day: 'Nov 17', bhopal: 5, indore: 5, gwalior: 3, ujjain: 2, jabalpur: 2 },
  { day: 'Nov 18', bhopal: 6, indore: 4, gwalior: 4, ujjain: 3, jabalpur: 2 },
  { day: 'Nov 19', bhopal: 7, indore: 5, gwalior: 4, ujjain: 3, jabalpur: 3 },
  { day: 'Nov 20', bhopal: 6, indore: 5, gwalior: 3, ujjain: 2, jabalpur: 2 },
  { day: 'Nov 21', bhopal: 5, indore: 4, gwalior: 3, ujjain: 3, jabalpur: 2 },
  { day: 'Nov 22', bhopal: 6, indore: 4, gwalior: 4, ujjain: 2, jabalpur: 3 },
  { day: 'Nov 23', bhopal: 5, indore: 4, gwalior: 3, ujjain: 3, jabalpur: 2 },
  { day: 'Nov 24', bhopal: 4, indore: 3, gwalior: 3, ujjain: 2, jabalpur: 2 },
  { day: 'Nov 25', bhopal: 5, indore: 4, gwalior: 3, ujjain: 3, jabalpur: 2 },
  { day: 'Nov 26', bhopal: 6, indore: 5, gwalior: 4, ujjain: 3, jabalpur: 3 },
  { day: 'Nov 27', bhopal: 8, indore: 6, gwalior: 5, ujjain: 4, jabalpur: 3 },
  { day: 'Nov 28', bhopal: 11, indore: 8, gwalior: 7, ujjain: 5, jabalpur: 5 },
  { day: 'Nov 29', bhopal: 16, indore: 10, gwalior: 9, ujjain: 7, jabalpur: 7 },
  { day: 'Nov 30', bhopal: 24, indore: 12, gwalior: 10, ujjain: 9, jabalpur: 9 },
];

export const SEVEN_DAY_TREND_SERIES: TrendSeriesPoint[] =
  THIRTY_DAY_TREND_SERIES.slice(-7);

export const INITIAL_CLUSTERS: RootCauseCluster[] = [
  {
    id: 'CLU-BPL-01',
    titleEn: 'Aging Distribution Valve Failure — Ward 12, Bhopal',
    titleHi: 'पुरानी वितरण वाल्व विफलता — वार्ड 12, भोपाल',
    district: 'Bhopal',
    ward: 'Ward 12',
    category: 'Contamination & Valve Leak',
    rootCauseEn:
      'Corroded 150mm Zone-4 sluice valve allowing back-pressure sewage/mud ingress and tail-end pressure drop.',
    rootCauseHi:
      'ज़ोन-4 का जंग लगा 150mm स्लुइस वाल्व बैक-प्रेशर से गंदे पानी के रिसाव और कम प्रेशर का कारण बन रहा है।',
    confidence: 0.92,
    velocityChangePct: 140,
    hollowClosureRisk: 'High',
    evidenceBulletsEn: [
      'Shared geo-fence: 16 tickets clustered within 350m of Ward 12 main distribution line.',
      'Hollow-closure pattern: 6 tickets marked Closed on portal reopened within 14 days.',
      'Bilingual semantic convergence on dirty/foul water ("गंदा पानी", "pipeline leak", "low pressure").',
    ],
    evidenceBulletsHi: [
      'साझा जियो-फेंस: वार्ड 12 मुख्य वितरण लाइन के 350 मीटर दायरे में 16 शिकायतें केंद्रित।',
      'हॉलो-क्लोज़र पैटर्न: पोर्टल पर बंद 6 शिकायतें 14 दिनों के भीतर पुनः खुलीं।',
      'गंदे पानी व कम प्रेशर ("गंदा पानी", "pipeline leak") पर द्विभाषी सिमेंटिक समानता।',
    ],
    preventiveSteps: [
      {
        id: 'step-bpl-1',
        textEn: 'Replace corroded Zone-4 150mm pressure control valve',
        textHi: 'ज़ोन-4 का जंग लगा 150mm प्रेशर कंट्रोल वाल्व बदलें',
        completed: true,
      },
      {
        id: 'step-bpl-2',
        textEn: 'Flush main distribution line & run residual chlorine test (>0.2 ppm)',
        textHi: 'मुख्य वितरण लाइन फ्लश करें और क्लोरीन परीक्षण (>0.2 ppm) करें',
        completed: false,
      },
      {
        id: 'step-bpl-3',
        textEn: 'Deploy 48-hour interim potable water tanker in Ward 12 lanes',
        textHi: 'वार्ड 12 की गलियों में 48 घंटे के लिए अंतरिम पेयजल टैंकर भेजें',
        completed: false,
      },
    ],
    officerStatus: 'Pending',
    updatedAt: '2026-11-30T10:18:00+05:30',
  },
  {
    id: 'CLU-IND-02',
    titleEn: 'Overhead Tank Pump Tripping — Vijay Nagar, Indore',
    titleHi: 'ओवरहेड टैंक पंप ट्रिपिंग — विजय नगर, इंदौर',
    district: 'Indore',
    ward: 'Vijay Nagar',
    category: 'Pump & Power Fault',
    rootCauseEn:
      'Overheating 3-phase starter relay at Vijay Nagar OHT causes morning motor trips, starving Sector C tail-end supply.',
    rootCauseHi:
      'विजय नगर OHT में 3-फेज स्टार्टर रिले गर्म होने से सुबह मोटर बार-बार ट्रिप हो रही है।',
    confidence: 0.89,
    velocityChangePct: 85,
    hollowClosureRisk: 'High',
    evidenceBulletsEn: [
      '12 complaints aligned to 06:00–08:00 IST morning pump shutdown window.',
      '4 tickets closed as "Motor restarted" recurred within 9 days.',
      'Strong Hindi/Hinglish match on "पंप ट्रिप", "motor band", and "कम प्रेशर".',
    ],
    evidenceBulletsHi: [
      '12 शिकायतें सुबह 6:00–8:00 बजे के पंप बंद होने के समय से जुड़ी हैं।',
      '"मोटर रीस्टार्ट" लिखकर बंद की गईं 4 शिकायतें 9 दिनों में फिर दर्ज हुईं।',
      '"पंप ट्रिप", "motor band" और "कम प्रेशर" पर उच्च सिमेंटिक मिलान।',
    ],
    preventiveSteps: [
      {
        id: 'step-ind-1',
        textEn: 'Replace thermal overload starter relay at Vijay Nagar OHT',
        textHi: 'विजय नगर OHT पर थर्मल ओवरलोड स्टार्टर रिले बदलें',
        completed: true,
      },
      {
        id: 'step-ind-2',
        textEn: 'Install automated voltage phase-failure cutoff guard',
        textHi: 'स्वचालित वोल्टेज फेज-फेल्योर कटऑफ सुरक्षा लगाएं',
        completed: false,
      },
      {
        id: 'step-ind-3',
        textEn: 'Verify morning tail-end pressure >1.2 bar before ticket sign-off',
        textHi: 'टिकट बंद करने से पहले सुबह टेल-एंड प्रेशर >1.2 बार सत्यापित करें',
        completed: false,
      },
    ],
    officerStatus: 'Pending',
    updatedAt: '2026-11-30T09:52:00+05:30',
  },
  {
    id: 'CLU-GWL-03',
    titleEn: 'Contaminated Borewell Line — Morar, Gwalior',
    titleHi: 'दूषित बोरवेल लाइन — मुरार, ग्वालियर',
    district: 'Gwalior',
    ward: 'Morar',
    category: 'Contamination & Valve Leak',
    rootCauseEn:
      'Shallow casing crack in Morar Ward 7 borewell riser allows storm-drain turbidity seepage into supply.',
    rootCauseHi:
      'मुरार वार्ड 7 बोरवेल केसिंग में दरार से नाले का गंदा पानी पेयजल सप्लाई में मिल रहा है।',
    confidence: 0.91,
    velocityChangePct: 62,
    hollowClosureRisk: 'High',
    evidenceBulletsEn: [
      '10 repeat complaints along Morar Gali 4 borewell branch.',
      '4 tickets reopened within 10 days after superficial bleaching powder dosing.',
      'High turbidity & foul odor signals across Hindi and English transcripts.',
    ],
    evidenceBulletsHi: [
      'मुरार गली 4 बोरवेल शाखा पर 10 पुनरावृत्त शिकायतें।',
      'केवल ब्लीचिंग पाउडर डालने के बाद 4 टिकट 10 दिनों में फिर खुले।',
      'हिंदी और अंग्रेजी शिकायतों में मटमैले व बदबूदार पानी के स्पष्ट संकेत।',
    ],
    preventiveSteps: [
      {
        id: 'step-gwl-1',
        textEn: 'Isolate Morar Ward 7 borewell and run E. coli / TDS lab test',
        textHi: 'मुरार वार्ड 7 बोरवेल को अलग कर E. coli / TDS लैब जांच कराएं',
        completed: true,
      },
      {
        id: 'step-gwl-2',
        textEn: 'Seal casing joint and divert adjacent open drain',
        textHi: 'केसिंग जॉइंट सील करें और पास के खुले नाले को डायवर्ट करें',
        completed: false,
      },
      {
        id: 'step-gwl-3',
        textEn: 'Provide safe alternative tanker supply until lab clearance',
        textHi: 'लैब क्लीयरेंस तक सुरक्षित वैकल्पिक टैंकर सप्लाई दें',
        completed: false,
      },
    ],
    officerStatus: 'Accepted',
    officerNotes: 'Lab sample team dispatched to Morar Gali 4.',
    updatedAt: '2026-11-30T09:30:00+05:30',
  },
  {
    id: 'CLU-UJN-04',
    titleEn: 'Irregular Tanker Dispatch Schedule — Freeganj, Ujjain',
    titleHi: 'अनियमित टैंकर समय-सारणी — फ्रीगंज, उज्जैन',
    district: 'Ujjain',
    ward: 'Freeganj',
    category: 'Tanker & Supply Delay',
    rootCauseEn:
      'Unoptimized afternoon tanker routing causes skipped trips in Freeganj peripheral lanes.',
    rootCauseHi:
      'दोपहर के टैंकर रूट में देरी के कारण फ्रीगंज की बाहरी गलियों में सप्लाई छूट रही है।',
    confidence: 0.85,
    velocityChangePct: 35,
    hollowClosureRisk: 'Medium',
    evidenceBulletsEn: [
      '9 linked grievances reporting missed afternoon water tanker visits.',
      '2 tickets closed without GPS delivery confirmation.',
      'Keywords converged on "टैंकर", "tanker delay", and "missed route".',
    ],
    evidenceBulletsHi: [
      'दोपहर के टैंकर न आने से जुड़ी 9 शिकायतें।',
      'GPS डिलीवरी पुष्टि के बिना 2 टिकट बंद किए गए।',
      '"टैंकर", "tanker delay" और "missed route" कीवर्ड पर क्लस्टरिंग।',
    ],
    preventiveSteps: [
      {
        id: 'step-ujn-1',
        textEn: 'Assign backup PHE tanker #MP13-04 to Freeganj afternoon shift',
        textHi: 'फ्रीगंज दोपहर शिफ्ट के लिए बैकअप PHE टैंकर #MP13-04 लगाएं',
        completed: true,
      },
      {
        id: 'step-ujn-2',
        textEn: 'Mandate GPS geo-stamp log before closing tanker tickets',
        textHi: 'टैंकर टिकट बंद करने से पहले GPS जियो-स्टैम्प लॉग अनिवार्य करें',
        completed: true,
      },
    ],
    officerStatus: 'Accepted',
    updatedAt: '2026-11-30T08:45:00+05:30',
  },
  {
    id: 'CLU-JBP-05',
    titleEn: 'Mainline Airlock & Pressure Drop — Wright Town, Jabalpur',
    titleHi: 'मुख्य लाइन में एयरलॉक और कम प्रेशर — राइट टाउन, जबलपुर',
    district: 'Jabalpur',
    ward: 'Wright Town',
    category: 'Low Pressure & Airlock',
    rootCauseEn:
      'Stuck air-release valve ARV-09 at Wright Town elevated gradient traps air pockets post-shutdown.',
    rootCauseHi:
      'राइट टाउन ऊंचाई वाले हिस्से में एयर-रिलीज़ वाल्व ARV-09 जाम होने से पाइप में हवा भर रही है।',
    confidence: 0.87,
    velocityChangePct: 48,
    hollowClosureRisk: 'Medium',
    evidenceBulletsEn: [
      '9 complaints reporting air discharge with zero water output ("सिर्फ हवा आ रही है").',
      '2 recent closures recurred within 7 days after temporary line venting.',
    ],
    evidenceBulletsHi: [
      '9 शिकायतों में नल से पानी के बजाय केवल हवा आने की सूचना।',
      'अस्थायी वेंटिंग के बाद 2 बंद शिकायतें 7 दिनों में फिर आईं।',
    ],
    preventiveSteps: [
      {
        id: 'step-jbp-1',
        textEn: 'Service & descale air-release valve ARV-09 at Wright Town junction',
        textHi: 'राइट टाउन जंक्शन पर एयर-रिलीज़ वाल्व ARV-09 की सर्विसिंग करें',
        completed: true,
      },
      {
        id: 'step-jbp-2',
        textEn: 'Verify tail-end pressure gauge stability across 2 supply cycles',
        textHi: '2 सप्लाई चक्रों में टेल-एंड प्रेशर गेज की स्थिरता जांचें',
        completed: false,
      },
    ],
    officerStatus: 'Pending',
    updatedAt: '2026-11-30T08:20:00+05:30',
  },
  {
    id: 'CLU-BPL-06',
    titleEn: 'Chlorination Dosing Gap — Arera Colony, Bhopal',
    titleHi: 'क्लोरिनेशन डोज़िंग की कमी — अरेरा कॉलोनी, भोपाल',
    district: 'Bhopal',
    ward: 'Arera Colony',
    category: 'Water Quality & Chlorination',
    rootCauseEn:
      'Intermittent hypochlorite dosing pump stoppage causing mild odor and low residual chlorine (<0.2 ppm).',
    rootCauseHi:
      'हाइपोक्लोराइट डोज़िंग पंप रुक-रुक कर चलने से पानी में हल्की गंध और कम क्लोरीन स्तर।',
    confidence: 0.84,
    velocityChangePct: 12,
    hollowClosureRisk: 'Low',
    evidenceBulletsEn: [
      '8 complaints noting mild odor & chlorine taste fluctuation in Arera E-4.',
      'All 7 closed tickets remained resolved without 14-day reopen.',
    ],
    evidenceBulletsHi: [
      'अरेरा E-4 में पानी की गंध और स्वाद में बदलाव की 8 शिकायतें।',
      'सभी 7 बंद शिकायतें बिना पुनरावृत्ति के संतोषजनक रहीं।',
    ],
    preventiveSteps: [
      {
        id: 'step-bpl6-1',
        textEn: 'Calibrate sump chlorinator dosing stroke & refill tank',
        textHi: 'संप क्लोरिनेटर डोज़िंग स्ट्रोक कैलिब्रेट कर टैंक भरें',
        completed: true,
      },
      {
        id: 'step-bpl6-2',
        textEn: 'Log 48-hour tail-end OT chlorine test readings',
        textHi: '48 घंटे की टेल-एंड OT क्लोरीन जांच रीडिंग दर्ज करें',
        completed: true,
      },
    ],
    officerStatus: 'Accepted',
    updatedAt: '2026-11-29T18:10:00+05:30',
  },
];

// Helper to construct clean synthetic pre-redacted tickets
function makeTicket(
  id: string,
  district: District,
  ward: string,
  category: string,
  redactedText: string,
  language: 'en' | 'hi' | 'hinglish',
  status: 'Open' | 'Closed' | 'Reopened',
  repeatWithin14Days: boolean,
  clusterId: string,
  createdAt: string,
  reopenCount = 0,
  piiRedactedCount = 1,
  slaHours = 24,
  groundTruthCategory?: string
): GrievanceTicket {
  return {
    id,
    district,
    ward,
    department: 'PHE Water Supply',
    category,
    groundTruthCategory: groundTruthCategory ?? category,
    redactedText,
    language,
    createdAt,
    closedAt: status !== 'Open' ? createdAt : undefined,
    status,
    reopenCount,
    repeatWithin14Days,
    clusterId,
    piiRedactedCount,
    slaHours,
  };
}

// 64 Pre-redacted realistic CM Helpline 181 grievances across 5 MP districts & 6 clusters
// Summary breakdown:
// - Closed without repeat: 40 (62.5% Verified Non-Repeat Resolution)
// - Closed/Reopened with repeatWithin14Days=true: 17 (Raw portal closure = 57/64 = 89.1%, Hollow-Closure Gap = 26.6%)
// - Open (pending): 7
export const INITIAL_TICKETS: GrievanceTicket[] = [
  // 1. CLU-BPL-01 (16 tickets - Ward 12, Bhopal - Contamination & Valve Leak)
  makeTicket('181-BPL-901', 'Bhopal', 'Ward 12', 'Contamination & Valve Leak', 'वार्ड 12 में 4 दिन से गंदा और बदबूदार पानी आ रहा है। संपर्क: [REDACTED_PHONE]', 'hi', 'Reopened', true, 'CLU-BPL-01', '2026-11-30T09:10:00+05:30', 2, 1, 72),
  makeTicket('181-BPL-902', 'Bhopal', 'Ward 12', 'Contamination & Valve Leak', 'Ward 12 main road par pipeline leak hai, low pressure aur ganda paani. [REDACTED_NAME]', 'hinglish', 'Reopened', true, 'CLU-BPL-01', '2026-11-30T08:40:00+05:30', 1, 1, 64, 'Low Pressure & Airlock'),
  makeTicket('181-BPL-903', 'Bhopal', 'Ward 12', 'Contamination & Valve Leak', 'Dirty muddy water with sewage smell near Ward 12 valve junction. [REDACTED_PHONE]', 'en', 'Reopened', true, 'CLU-BPL-01', '2026-11-29T19:15:00+05:30', 2, 1, 48),
  makeTicket('181-BPL-904', 'Bhopal', 'Ward 12', 'Contamination & Valve Leak', 'कोलार रोड वार्ड 12 में नल से पीला गंदा पानी आ रहा है, शिकायत फिर बंद हो गई। [REDACTED_NAME]', 'hi', 'Reopened', true, 'CLU-BPL-01', '2026-11-29T16:30:00+05:30', 1, 1, 56),
  makeTicket('181-BPL-905', 'Bhopal', 'Ward 12', 'Contamination & Valve Leak', 'Ward 12 Sector B mein valve leakage se paani beh raha hai aur contamination hai. [REDACTED_PHONE]', 'hinglish', 'Reopened', true, 'CLU-BPL-01', '2026-11-29T11:20:00+05:30', 1, 1, 40),
  makeTicket('181-BPL-906', 'Bhopal', 'Ward 12', 'Contamination & Valve Leak', 'Ticket closed without valve replacement, foul muddy water returned in Ward 12. [REDACTED_ADDRESS]', 'en', 'Reopened', true, 'CLU-BPL-01', '2026-11-28T17:45:00+05:30', 2, 1, 80),
  makeTicket('181-BPL-907', 'Bhopal', 'Ward 12', 'Contamination & Valve Leak', 'वार्ड 12 में पाइपलाइन लीकेज के कारण बदबूदार पानी आ रहा है। [REDACTED_NAME]', 'hi', 'Open', false, 'CLU-BPL-01', '2026-11-30T09:55:00+05:30', 0, 1, 12),
  makeTicket('181-BPL-908', 'Bhopal', 'Ward 12', 'Contamination & Valve Leak', 'Main distribution line near Ward 12 has heavy leak and dirty supply. [REDACTED_PHONE]', 'en', 'Open', false, 'CLU-BPL-01', '2026-11-30T10:02:00+05:30', 0, 1, 8),
  makeTicket('181-BPL-909', 'Bhopal', 'Ward 12', 'Contamination & Valve Leak', 'Ward 12 gali no 3 mein ganda paani aur pipe leak. [REDACTED_NAME] [REDACTED_PHONE]', 'hinglish', 'Closed', false, 'CLU-BPL-01', '2026-11-25T10:00:00+05:30', 0, 2, 24),
  makeTicket('181-BPL-910', 'Bhopal', 'Ward 12', 'Contamination & Valve Leak', 'वार्ड 12 मुख्य लाइन में लीकेज ठीक किया जाए, पानी गंदा है। [REDACTED_PHONE]', 'hi', 'Closed', false, 'CLU-BPL-01', '2026-11-25T14:20:00+05:30', 0, 1, 22),
  makeTicket('181-BPL-911', 'Bhopal', 'Ward 12', 'Contamination & Valve Leak', 'Contaminated water leakage near Ward 12 transformer lane. [REDACTED_NAME]', 'en', 'Closed', false, 'CLU-BPL-01', '2026-11-24T11:10:00+05:30', 0, 1, 28),
  makeTicket('181-BPL-912', 'Bhopal', 'Ward 12', 'Contamination & Valve Leak', 'Subah 10 minute ganda aur badbudar paani aa raha hai Ward 12 mein. [REDACTED_PHONE]', 'hinglish', 'Closed', false, 'CLU-BPL-01', '2026-11-24T09:05:00+05:30', 0, 1, 18),
  makeTicket('181-BPL-913', 'Bhopal', 'Ward 12', 'Contamination & Valve Leak', 'वार्ड 12 पाइपलाइन से लगातार पानी का रिसाव और गंदा जल। [REDACTED_ADDRESS]', 'hi', 'Closed', false, 'CLU-BPL-01', '2026-11-23T16:40:00+05:30', 0, 1, 30),
  makeTicket('181-BPL-914', 'Bhopal', 'Ward 12', 'Contamination & Valve Leak', 'Muddy water and valve seepage reported by Ward 12 residents. [REDACTED_PHONE]', 'en', 'Closed', false, 'CLU-BPL-01', '2026-11-23T12:15:00+05:30', 0, 1, 20),
  makeTicket('181-BPL-915', 'Bhopal', 'Ward 12', 'Contamination & Valve Leak', 'Ward 12 Kolar side mein valve leak ho raha hai aur paani ganda hai. [REDACTED_NAME]', 'hinglish', 'Closed', false, 'CLU-BPL-01', '2026-11-22T15:30:00+05:30', 0, 1, 26),
  makeTicket('181-BPL-916', 'Bhopal', 'Ward 12', 'Contamination & Valve Leak', 'वार्ड 12 में गंदे पानी की समस्या और वाल्व लीकेज। [REDACTED_PHONE]', 'hi', 'Closed', false, 'CLU-BPL-01', '2026-11-22T09:50:00+05:30', 0, 1, 24),

  // 2. CLU-IND-02 (12 tickets - Vijay Nagar, Indore - Pump & Power Fault)
  makeTicket('181-IND-801', 'Indore', 'Vijay Nagar', 'Pump & Power Fault', 'विजय नगर में ओवरहेड टैंक का पंप रोज सुबह ट्रिप हो रहा है, मोटर बंद रहती है। [REDACTED_PHONE]', 'hi', 'Reopened', true, 'CLU-IND-02', '2026-11-30T08:15:00+05:30', 2, 1, 52),
  makeTicket('181-IND-802', 'Indore', 'Vijay Nagar', 'Pump & Power Fault', 'Vijay Nagar Sector C mein overhead tank motor trip ho rahi hai roz subah. [REDACTED_NAME]', 'hinglish', 'Reopened', true, 'CLU-IND-02', '2026-11-29T18:30:00+05:30', 1, 1, 44),
  makeTicket('181-IND-803', 'Indore', 'Vijay Nagar', 'Pump & Power Fault', 'OHT pump tripping repeatedly at 6 AM causing no supply in Vijay Nagar. [REDACTED_PHONE]', 'en', 'Reopened', true, 'CLU-IND-02', '2026-11-29T09:20:00+05:30', 1, 1, 38),
  makeTicket('181-IND-804', 'Indore', 'Vijay Nagar', 'Pump & Power Fault', 'पंप मोटर बार-बार बंद होने से विजय नगर में पानी नहीं भरा। [REDACTED_ADDRESS]', 'hi', 'Reopened', true, 'CLU-IND-02', '2026-11-28T13:10:00+05:30', 1, 1, 60),
  makeTicket('181-IND-805', 'Indore', 'Vijay Nagar', 'Pump & Power Fault', 'Subah pump starter trip hone se Vijay Nagar Zone 4 mein paani band hai. [REDACTED_PHONE]', 'hinglish', 'Open', false, 'CLU-IND-02', '2026-11-30T09:35:00+05:30', 0, 1, 10, 'Low Pressure & Airlock'),
  makeTicket('181-IND-806', 'Indore', 'Vijay Nagar', 'Pump & Power Fault', '3-phase OHT motor fault interrupting Vijay Nagar morning shift. [REDACTED_NAME]', 'en', 'Closed', false, 'CLU-IND-02', '2026-11-26T10:15:00+05:30', 0, 1, 24),
  makeTicket('181-IND-807', 'Indore', 'Vijay Nagar', 'Pump & Power Fault', 'विजय नगर टंकी की मोटर वोल्टेज से ट्रिप हो रही है। [REDACTED_PHONE]', 'hi', 'Closed', false, 'CLU-IND-02', '2026-11-25T11:40:00+05:30', 0, 1, 20),
  makeTicket('181-IND-808', 'Indore', 'Vijay Nagar', 'Pump & Power Fault', 'Vijay Nagar mein pump motor fault ki wajah se tanki aadhi bhari. [REDACTED_NAME]', 'hinglish', 'Closed', false, 'CLU-IND-02', '2026-11-25T08:50:00+05:30', 0, 1, 22),
  makeTicket('181-IND-809', 'Indore', 'Vijay Nagar', 'Pump & Power Fault', 'Overhead tank pump tripping in Vijay Nagar Sector B. [REDACTED_PHONE]', 'en', 'Closed', false, 'CLU-IND-02', '2026-11-24T15:00:00+05:30', 0, 1, 19),
  makeTicket('181-IND-810', 'Indore', 'Vijay Nagar', 'Pump & Power Fault', 'मोटर ट्रिप होने से सुबह की सप्लाई बाधित हुई। [REDACTED_NAME]', 'hi', 'Closed', false, 'CLU-IND-02', '2026-11-23T09:30:00+05:30', 0, 1, 21),
  makeTicket('181-IND-811', 'Indore', 'Vijay Nagar', 'Pump & Power Fault', 'Pump relay burning smell and motor trip at Vijay Nagar OHT. [REDACTED_PHONE]', 'en', 'Closed', false, 'CLU-IND-02', '2026-11-22T14:15:00+05:30', 0, 1, 26),
  makeTicket('181-IND-812', 'Indore', 'Vijay Nagar', 'Pump & Power Fault', 'Vijay Nagar OHT pump motor band pad gayi hai. [REDACTED_ADDRESS]', 'hinglish', 'Closed', false, 'CLU-IND-02', '2026-11-21T16:45:00+05:30', 0, 1, 24),

  // 3. CLU-GWL-03 (10 tickets - Morar, Gwalior - Contamination & Valve Leak)
  makeTicket('181-GWL-701', 'Gwalior', 'Morar', 'Contamination & Valve Leak', 'मुरार गली 4 में बोरवेल से बदबूदार और गंदा पीला पानी आ रहा है। [REDACTED_PHONE]', 'hi', 'Reopened', true, 'CLU-GWL-03', '2026-11-30T08:55:00+05:30', 2, 1, 68),
  makeTicket('181-GWL-702', 'Gwalior', 'Morar', 'Contamination & Valve Leak', 'Morar borewell line se badbudar aur ganda paani aa raha hai pichle 3 din se. [REDACTED_NAME]', 'hinglish', 'Reopened', true, 'CLU-GWL-03', '2026-11-29T17:10:00+05:30', 1, 1, 50),
  makeTicket('181-GWL-703', 'Gwalior', 'Morar', 'Contamination & Valve Leak', 'Contaminated borewell supply and foul smell near Morar Ward 7 drain. [REDACTED_PHONE]', 'en', 'Reopened', true, 'CLU-GWL-03', '2026-11-29T10:30:00+05:30', 1, 1, 46),
  makeTicket('181-GWL-704', 'Gwalior', 'Morar', 'Contamination & Valve Leak', 'बोरवेल लाइन में नाले का गंदा पानी मिल रहा है, शिकायत फिर खुली। [REDACTED_NAME]', 'hi', 'Reopened', true, 'CLU-GWL-03', '2026-11-28T14:25:00+05:30', 1, 1, 55),
  makeTicket('181-GWL-705', 'Gwalior', 'Morar', 'Contamination & Valve Leak', 'Morar gali 4 mein borewell se ganda aur matmaila paani aa raha hai. [REDACTED_PHONE]', 'hinglish', 'Open', false, 'CLU-GWL-03', '2026-11-30T09:40:00+05:30', 0, 1, 14),
  makeTicket('181-GWL-706', 'Gwalior', 'Morar', 'Contamination & Valve Leak', 'High turbidity in Morar Ward 7 borewell supply line. [REDACTED_NAME]', 'en', 'Closed', false, 'CLU-GWL-03', '2026-11-26T12:00:00+05:30', 0, 1, 24),
  makeTicket('181-GWL-707', 'Gwalior', 'Morar', 'Contamination & Valve Leak', 'मुरार बोरवेल में लीकेज से पानी दूषित हो गया है। [REDACTED_PHONE]', 'hi', 'Closed', false, 'CLU-GWL-03', '2026-11-25T15:20:00+05:30', 0, 1, 22),
  makeTicket('181-GWL-708', 'Gwalior', 'Morar', 'Contamination & Valve Leak', 'Borewell seepage causing dirty water in Morar branch. [REDACTED_ADDRESS]', 'en', 'Closed', false, 'CLU-GWL-03', '2026-11-24T11:45:00+05:30', 0, 1, 28),
  makeTicket('181-GWL-709', 'Gwalior', 'Morar', 'Contamination & Valve Leak', 'Morar mein borewell line leak aur ganda paani ki samasya. [REDACTED_PHONE]', 'hinglish', 'Closed', false, 'CLU-GWL-03', '2026-11-23T09:10:00+05:30', 0, 1, 20),
  makeTicket('181-GWL-710', 'Gwalior', 'Morar', 'Contamination & Valve Leak', 'मुरार क्षेत्र में बोरवेल का पानी बदबूदार है। [REDACTED_NAME]', 'hi', 'Closed', false, 'CLU-GWL-03', '2026-11-22T13:35:00+05:30', 0, 1, 25),

  // 4. CLU-UJN-04 (9 tickets - Freeganj, Ujjain - Tanker & Supply Delay)
  makeTicket('181-UJN-601', 'Ujjain', 'Freeganj', 'Tanker & Supply Delay', 'फ्रीगंज में 2 दिन से दोपहर का पानी का टैंकर समय पर नहीं आया है। [REDACTED_PHONE]', 'hi', 'Reopened', true, 'CLU-UJN-04', '2026-11-30T08:30:00+05:30', 1, 1, 36),
  makeTicket('181-UJN-602', 'Ujjain', 'Freeganj', 'Tanker & Supply Delay', 'Freeganj lane 3 mein tanker schedule miss ho raha hai roz. [REDACTED_NAME]', 'hinglish', 'Reopened', true, 'CLU-UJN-04', '2026-11-29T15:40:00+05:30', 1, 1, 32),
  makeTicket('181-UJN-603', 'Ujjain', 'Freeganj', 'Tanker & Supply Delay', 'Afternoon water tanker skipped Freeganj Zone 2 for two consecutive days. [REDACTED_PHONE]', 'en', 'Open', false, 'CLU-UJN-04', '2026-11-30T09:15:00+05:30', 0, 1, 12),
  makeTicket('181-UJN-604', 'Ujjain', 'Freeganj', 'Tanker & Supply Delay', 'फ्रीगंज क्षेत्र में टैंकर रूट देरी से चल रहा है। [REDACTED_ADDRESS]', 'hi', 'Closed', false, 'CLU-UJN-04', '2026-11-27T14:00:00+05:30', 0, 1, 18),
  makeTicket('181-UJN-605', 'Ujjain', 'Freeganj', 'Tanker & Supply Delay', 'Tanker dispatch delay reported in Freeganj peripheral lanes. [REDACTED_NAME]', 'en', 'Closed', false, 'CLU-UJN-04', '2026-11-26T16:10:00+05:30', 0, 1, 20),
  makeTicket('181-UJN-606', 'Ujjain', 'Freeganj', 'Tanker & Supply Delay', 'Freeganj mein water tanker late aaya aur paani kam mila. [REDACTED_PHONE]', 'hinglish', 'Closed', false, 'CLU-UJN-04', '2026-11-25T13:20:00+05:30', 0, 1, 22),
  makeTicket('181-UJN-607', 'Ujjain', 'Freeganj', 'Tanker & Supply Delay', 'फ्रीगंज वार्ड में टैंकर समय पर भेजा जाए। [REDACTED_NAME]', 'hi', 'Closed', false, 'CLU-UJN-04', '2026-11-24T11:30:00+05:30', 0, 1, 16),
  makeTicket('181-UJN-608', 'Ujjain', 'Freeganj', 'Tanker & Supply Delay', 'Missed water tanker trip in Freeganj Ward 11. [REDACTED_PHONE]', 'en', 'Closed', false, 'CLU-UJN-04', '2026-11-23T17:05:00+05:30', 0, 1, 19),
  makeTicket('181-UJN-609', 'Ujjain', 'Freeganj', 'Tanker & Supply Delay', 'Tanker schedule irregular in Freeganj Zone 2. [REDACTED_NAME]', 'en', 'Closed', false, 'CLU-UJN-04', '2026-11-22T12:45:00+05:30', 0, 1, 24),

  // 5. CLU-JBP-05 (9 tickets - Wright Town, Jabalpur - Low Pressure & Airlock)
  makeTicket('181-JBP-501', 'Jabalpur', 'Wright Town', 'Low Pressure & Airlock', 'राइट टाउन में पाइपलाइन से सिर्फ हवा आ रही है, नल में प्रेशर बिल्कुल नहीं है। [REDACTED_PHONE]', 'hi', 'Reopened', true, 'CLU-JBP-05', '2026-11-30T08:05:00+05:30', 1, 1, 42),
  makeTicket('181-JBP-502', 'Jabalpur', 'Wright Town', 'Low Pressure & Airlock', 'Wright Town mein airlock aur low pressure ke karan paani upar nahi chadh raha. [REDACTED_NAME]', 'hinglish', 'Open', false, 'CLU-JBP-05', '2026-11-30T09:25:00+05:30', 0, 1, 14),
  makeTicket('181-JBP-503', 'Jabalpur', 'Wright Town', 'Low Pressure & Airlock', 'Mainline airlock and zero tail-end pressure in Wright Town Ward 18. [REDACTED_PHONE]', 'en', 'Open', false, 'CLU-JBP-05', '2026-11-30T09:50:00+05:30', 0, 1, 9),
  makeTicket('181-JBP-504', 'Jabalpur', 'Wright Town', 'Low Pressure & Airlock', 'राइट टाउन में कम प्रेशर और पाइप में एयरलॉक की समस्या। [REDACTED_ADDRESS]', 'hi', 'Closed', false, 'CLU-JBP-05', '2026-11-27T10:30:00+05:30', 0, 1, 20),
  makeTicket('181-JBP-505', 'Jabalpur', 'Wright Town', 'Low Pressure & Airlock', 'Low water pressure in Wright Town upper lane due to air pocket. [REDACTED_NAME]', 'en', 'Closed', false, 'CLU-JBP-05', '2026-11-26T14:15:00+05:30', 0, 1, 18, 'Pump & Power Fault'),
  makeTicket('181-JBP-506', 'Jabalpur', 'Wright Town', 'Low Pressure & Airlock', 'Wright Town mein nal mein sirf hawa aur kam pressure aa raha hai. [REDACTED_PHONE]', 'hinglish', 'Closed', false, 'CLU-JBP-05', '2026-11-25T11:00:00+05:30', 0, 1, 24),
  makeTicket('181-JBP-507', 'Jabalpur', 'Wright Town', 'Low Pressure & Airlock', 'नल में प्रेशर बहुत कम है, दूसरी मंजिल तक पानी नहीं जाता। [REDACTED_NAME]', 'hi', 'Closed', false, 'CLU-JBP-05', '2026-11-24T09:40:00+05:30', 0, 1, 21),
  makeTicket('181-JBP-508', 'Jabalpur', 'Wright Town', 'Low Pressure & Airlock', 'Severe pressure drop on Wright Town distribution branch. [REDACTED_PHONE]', 'en', 'Closed', false, 'CLU-JBP-05', '2026-11-23T16:20:00+05:30', 0, 1, 22),
  makeTicket('181-JBP-509', 'Jabalpur', 'Wright Town', 'Low Pressure & Airlock', 'Airlock in main supply trunk at Wright Town junction. [REDACTED_NAME]', 'en', 'Closed', false, 'CLU-JBP-05', '2026-11-22T10:50:00+05:30', 0, 1, 19),

  // 6. CLU-BPL-06 (8 tickets - Arera Colony, Bhopal - Water Quality & Chlorination)
  makeTicket('181-BPL-951', 'Bhopal', 'Arera Colony', 'Water Quality & Chlorination', 'अरेरा कॉलोनी E-4 में पानी में क्लोरीन की कमी और हल्की काई की गंध आ रही है। [REDACTED_PHONE]', 'hi', 'Open', false, 'CLU-BPL-06', '2026-11-30T08:20:00+05:30', 0, 1, 16),
  makeTicket('181-BPL-952', 'Bhopal', 'Arera Colony', 'Water Quality & Chlorination', 'Arera Colony mein paani mein chlorine taste kam hai aur smell aa rahi hai. [REDACTED_NAME]', 'hinglish', 'Closed', false, 'CLU-BPL-06', '2026-11-28T11:30:00+05:30', 0, 1, 20),
  makeTicket('181-BPL-953', 'Bhopal', 'Arera Colony', 'Water Quality & Chlorination', 'Water quality check requested for low chlorine residual in Arera E-4. [REDACTED_PHONE]', 'en', 'Closed', false, 'CLU-BPL-06', '2026-11-27T14:45:00+05:30', 0, 1, 18),
  makeTicket('181-BPL-954', 'Bhopal', 'Arera Colony', 'Water Quality & Chlorination', 'अरेरा कॉलोनी में क्लोरिनेशन सही से नहीं हो रहा, पानी में अजीब स्वाद है। [REDACTED_NAME]', 'hi', 'Closed', false, 'CLU-BPL-06', '2026-11-26T10:15:00+05:30', 0, 1, 22, 'Contamination & Valve Leak'),
  makeTicket('181-BPL-955', 'Bhopal', 'Arera Colony', 'Water Quality & Chlorination', 'Residual chlorine test needed at Arera Colony sump. [REDACTED_ADDRESS]', 'en', 'Closed', false, 'CLU-BPL-06', '2026-11-25T15:10:00+05:30', 0, 1, 19),
  makeTicket('181-BPL-956', 'Bhopal', 'Arera Colony', 'Water Quality & Chlorination', 'Arera Colony mein paani ki quality aur chlorination check karein. [REDACTED_PHONE]', 'hinglish', 'Closed', false, 'CLU-BPL-06', '2026-11-24T12:25:00+05:30', 0, 1, 24),
  makeTicket('181-BPL-957', 'Bhopal', 'Arera Colony', 'Water Quality & Chlorination', 'पानी में क्लोरीन डोज़िंग बढ़ाने का अनुरोध, अरेरा कॉलोनी। [REDACTED_NAME]', 'hi', 'Closed', false, 'CLU-BPL-06', '2026-11-23T09:55:00+05:30', 0, 1, 20),
  makeTicket('181-BPL-958', 'Bhopal', 'Arera Colony', 'Water Quality & Chlorination', 'Mild algal odor in morning water supply at Arera E-4. [REDACTED_PHONE]', 'en', 'Closed', false, 'CLU-BPL-06', '2026-11-22T11:40:00+05:30', 0, 1, 18),
];

export const INITIAL_AUDIT_LOG: AuditEntry[] = [
  {
    id: 'AUD-1009',
    timestamp: '2026-11-30T10:18:00+05:30',
    clusterId: 'CLU-BPL-01',
    clusterTitle: 'Aging Distribution Valve Failure — Ward 12, Bhopal',
    actionType: 'AI_DIAGNOSIS',
    confidence: 0.92,
    piiRedactedCount: 0,
    summary: 'Flagged Ward 12 cluster (+140% 48h velocity) for High Hollow-Closure Risk (6 reopened tickets).',
    advisoryGuardrailVerified: true,
  },
  {
    id: 'AUD-1008',
    timestamp: '2026-11-30T10:12:00+05:30',
    clusterId: 'CLU-BPL-01',
    clusterTitle: 'Aging Distribution Valve Failure — Ward 12, Bhopal',
    actionType: 'PII_REDACTION',
    piiRedactedCount: 18,
    summary: 'Zero-PII edge scrubber masked 18 phone, name, and address tokens across 16 Ward 12 tickets.',
    advisoryGuardrailVerified: true,
  },
  {
    id: 'AUD-1007',
    timestamp: '2026-11-30T09:52:00+05:30',
    clusterId: 'CLU-IND-02',
    clusterTitle: 'Overhead Tank Pump Tripping — Vijay Nagar, Indore',
    actionType: 'AI_DIAGNOSIS',
    confidence: 0.89,
    piiRedactedCount: 0,
    summary: 'Correlated 12 Vijay Nagar morning pressure complaints with 3-phase OHT starter relay trips.',
    advisoryGuardrailVerified: true,
  },
  {
    id: 'AUD-1006',
    timestamp: '2026-11-30T09:30:00+05:30',
    clusterId: 'CLU-GWL-03',
    clusterTitle: 'Contaminated Borewell Line — Morar, Gwalior',
    actionType: 'OFFICER_ACCEPTED',
    confidence: 0.91,
    piiRedactedCount: 0,
    summary: 'EE Gwalior PHE accepted borewell isolation & lab sampling plan for Morar Ward 7.',
    advisoryGuardrailVerified: true,
  },
  {
    id: 'AUD-1005',
    timestamp: '2026-11-30T09:15:00+05:30',
    clusterId: 'CLU-GWL-03',
    clusterTitle: 'Contaminated Borewell Line — Morar, Gwalior',
    actionType: 'PII_REDACTION',
    piiRedactedCount: 10,
    summary: 'Masked 10 citizen PII tokens on incoming Morar borewell grievances prior to clustering.',
    advisoryGuardrailVerified: true,
  },
  {
    id: 'AUD-1004',
    timestamp: '2026-11-30T08:45:00+05:30',
    clusterId: 'CLU-UJN-04',
    clusterTitle: 'Irregular Tanker Dispatch Schedule — Freeganj, Ujjain',
    actionType: 'OFFICER_ACCEPTED',
    confidence: 0.85,
    piiRedactedCount: 0,
    summary: 'AE Ujjain accepted backup tanker #MP13-04 dispatch and GPS closure verification.',
    advisoryGuardrailVerified: true,
  },
  {
    id: 'AUD-1003',
    timestamp: '2026-11-30T08:20:00+05:30',
    clusterId: 'CLU-JBP-05',
    clusterTitle: 'Mainline Airlock & Pressure Drop — Wright Town, Jabalpur',
    actionType: 'AI_DIAGNOSIS',
    confidence: 0.87,
    piiRedactedCount: 0,
    summary: 'Identified stuck air-release valve ARV-09 behind Wright Town zero-flow airlock pattern.',
    advisoryGuardrailVerified: true,
  },
  {
    id: 'AUD-1002',
    timestamp: '2026-11-29T18:10:00+05:30',
    clusterId: 'CLU-BPL-06',
    clusterTitle: 'Chlorination Dosing Gap — Arera Colony, Bhopal',
    actionType: 'ACTION_CLOSED',
    confidence: 0.84,
    piiRedactedCount: 0,
    summary: 'All preventive chlorination calibration steps verified complete by AE Bhopal South.',
    advisoryGuardrailVerified: true,
  },
  {
    id: 'AUD-1001',
    timestamp: '2026-11-29T16:05:00+05:30',
    clusterId: 'CLU-UJN-04',
    clusterTitle: 'Irregular Tanker Dispatch Schedule — Freeganj, Ujjain',
    actionType: 'COPILOT_QUERY',
    piiRedactedCount: 1,
    summary: 'Officer queried Freeganj afternoon tanker SLA gap (Advisory-Only guardrail verified).',
    advisoryGuardrailVerified: true,
  },
];
