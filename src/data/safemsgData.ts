import {
  QuizQuestion,
  SamplePayload,
  ScamReport,
  ScanVerdict,
  TeamDefender,
} from '../types/safemsg';

export const STITCH_ASSETS = {
  logo: 'https://lh3.googleusercontent.com/aida/ALJJyrD9VBDNmlL-7h34WIOAgYAsMxbKGf_D_332HC4S96krL8yu-h8v8A0e8V7vQNVKLnN2MMmSsrCtGDPtRjta6IOjszseIVu0-QF0bfCLNXn0OoM6YaxaSKsMVwMe3i8MoxjK8s4AmwOQQag_WOCIgMJD-cYQAR9UPOaRN3V6kLxnBaqIOaB6ecfXJ989jLggYrAhb_64aCPvtauG_u5MhKvcMv7H5mdKNQDdC2I_Dohs',
  urlDeception:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCMTkvAnNF3DcRf77huruo-CLvIvVi_t0h7pvoH59--PLhSuk6I3KjXKCI9AxW5S31GKxtV30eDetllNMbVJWNIPBwF_tm9F0P0Cu-YMzdJel9U7CrWsDWEm7Lj7WpFn2cnhLs8DHQzLy0YrKjBQer5LL_7FNeNdsnKhhy95Xb0X80svaVPssGhuaro583nwnBJNCuoVjL3MisxO9Y8wX2xFm7Ve6sMRevt2hAIGo8',
  psychTriggers:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBVR4PCReo9SjcVuI8uNovZwRXkMqwfq0Y3g6iezAnfyEevKyz4hclAJzr2x7rXyyR60Gk4sW4m6IVzZj4dU7jOQAtfOhpCWHDT6jfubYl4hJe_N02_2heYbcJPIuzmORQifP3uoL1_6CuOcrgBEcesEXlOoubOsjceKR5SfjC2tYdTE3COkWbhDW67noTJTyRtTVaiYvHxCOEVfVDqlr2klLNYDogXbrwM_dNOIsM',
  safeReporting:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBYjevF8dGM__FeW6SND_02-wVQdC4sIwMFVVZ2Ca7YwoJlArJ31VkW-qQjXkw4B0wC_nm14dLiUj2ZJkY2zAwAg0HSMrTece49n-XKjL68DF5qwR2GsxBvIVEo3Wxaq9lH3lj4cq_C4i8dnZJQk-LNlTC26w9qd18UXWnLW_Cz7ERDXVOjRd7YN4gskLSDTwJex5-rRp1ZDQwfxZNMxj937fbjRNNJtxQwsjD77Dk',
};

export const SAMPLE_PAYLOADS: SamplePayload[] = [
  {
    id: 'high',
    label: 'Sample 1: Urgent Bank Security Alert (High Risk)',
    icon: 'warning',
    tone: 'error',
    channel: 'SMS / Text',
    sender: '+1 (833) 555-0194',
    subject: 'Account Security Suspension Notice',
    text: 'URGENT: Your account access has been restricted due to suspicious login attempts. Verify your identity immediately at https://bit.ly/secure-verify-9021 within 12 hours to avoid permanent suspension.',
    verdict: {
      id: '#SM-89302-AZ',
      timestamp: '2026-11-29T22:10:00.000Z',
      channel: 'SMS / Text',
      sender: '+1 (833) 555-0194',
      subject: 'Account Security Suspension Notice',
      messagePreview:
        'URGENT: Your account access has been restricted due to suspicious login attempts. Verify your identity immediately at https://bit.ly/secure-verify-9021 within 12 hours to avoid permanent suspension.',
      riskScore: 94,
      riskLevel: 'HIGH',
      threatLabel: 'HIGH RISK THREAT DETECTED',
      threatVector: 'Urgent Phishing & Account Takeover Impersonation',
      flaggedElements: [
        { phrase: 'URGENT', reason: 'Artificial Urgency' },
        { phrase: 'bit.ly/secure-verify-9021', reason: 'Obfuscated Short URL' },
        { phrase: 'within 12 hours', reason: 'Coercive Time Pressure' },
        { phrase: 'permanent suspension', reason: 'Fear / Threat Appeal' },
      ],
      heuristicSynthesis:
        'SafeMsg AI identified multiple deceptive heuristics: The sender creates false urgency demanding immediate verification, obfuscates destination links using a URL shortener, and threatens punitive action without authenticated origin headers.',
      defensiveProtocol: [
        {
          title: 'Do NOT click or open the link.',
          detail: 'Shortened links mask untrusted domains designed to harvest credentials.',
          severity: 'danger',
        },
        {
          title: 'Never input passwords or 2FA codes.',
          detail: 'Financial institutions never request password resync via raw SMS links.',
          severity: 'danger',
        },
        {
          title: 'Contact the organization directly',
          detail: 'Use their official website or verified banking app hotline.',
          severity: 'safe',
        },
      ],
      extractedUrls: [
        {
          url: 'https://bit.ly/secure-verify-9021',
          domain: 'bit.ly',
          suspicious: true,
          note: 'Public URL shortener masking unverified destination domain',
        },
      ],
      latencyMs: 18,
    },
  },
  {
    id: 'medium',
    label: 'Sample 2: Package Delivery (Med Risk)',
    icon: 'local_shipping',
    tone: 'neutral',
    channel: 'SMS / Text',
    sender: 'DeliveryDispatch-982',
    subject: 'Package Hold Notification',
    text: 'Your package delivery #US-98214 has been placed on hold due to incomplete street address. Please update delivery instructions and pay $1.95 redelivery fee at https://postal-tracking-reschedule.top/update within 24h.',
    verdict: {
      id: '#SM-89291-BK',
      timestamp: '2026-11-29T21:44:00.000Z',
      channel: 'SMS / Text',
      sender: 'DeliveryDispatch-982',
      subject: 'Package Hold Notification',
      messagePreview:
        'Your package delivery #US-98214 has been placed on hold due to incomplete street address. Please update delivery instructions and pay $1.95 redelivery fee at https://postal-tracking-reschedule.top/update within 24h.',
      riskScore: 66,
      riskLevel: 'MEDIUM',
      threatLabel: 'MEDIUM RISK CAUTION ADVISED',
      threatVector: 'Micro-Fee Delivery Smishing Pattern',
      flaggedElements: [
        { phrase: 'postal-tracking-reschedule.top', reason: 'Unverified .top TLD' },
        { phrase: '$1.95 redelivery fee', reason: 'Low-Friction Card Bait' },
        { phrase: 'within 24h', reason: 'Expiration Pressure' },
      ],
      heuristicSynthesis:
        'This message exhibits common parcel-redelivery smishing traits: an unofficial .top domain unrelated to national postal carriers and a nominal $1.95 fee crafted to capture payment card details.',
      defensiveProtocol: [
        {
          title: 'Verify tracking via carrier app.',
          detail: 'Open UPS, FedEx, or USPS directly rather than following SMS links.',
          severity: 'caution',
        },
        {
          title: 'Do not enter card information.',
          detail: 'Legitimate carriers rarely collect $1–$3 redelivery fees over generic domains.',
          severity: 'danger',
        },
        {
          title: 'Delete and report SMS as junk.',
          detail: 'Forward suspicious carrier texts to 7726 (SPAM) to aid carrier filtering.',
          severity: 'safe',
        },
      ],
      extractedUrls: [
        {
          url: 'https://postal-tracking-reschedule.top/update',
          domain: 'postal-tracking-reschedule.top',
          suspicious: true,
          note: 'Hyphenated lookalike domain using high-abuse .top TLD',
        },
      ],
      latencyMs: 21,
    },
  },
  {
    id: 'low',
    label: 'Sample 3: Calendar Invite (Safe)',
    icon: 'event_available',
    tone: 'secondary',
    channel: 'Email',
    sender: 'marcus.chen@northstar-sec.com',
    subject: 'Quarterly Cyber Roadmap Review',
    text: 'Hi Sarah, confirming our sync on Friday at 2:00 PM EST for the Quarterly Cyber Roadmap review. The Google Meet link is attached directly in your Google Calendar invite. Let me know if you need to reschedule.',
    verdict: {
      id: '#SM-89275-CL',
      timestamp: '2026-11-29T20:15:00.000Z',
      channel: 'Email',
      sender: 'marcus.chen@northstar-sec.com',
      subject: 'Quarterly Cyber Roadmap Review',
      messagePreview:
        'Hi Sarah, confirming our sync on Friday at 2:00 PM EST for the Quarterly Cyber Roadmap review. The Google Meet link is attached directly in your Google Calendar invite. Let me know if you need to reschedule.',
      riskScore: 8,
      riskLevel: 'LOW',
      threatLabel: 'LOW RISK VERIFIED SAFE',
      threatVector: 'Standard Workplace Scheduling Correspondence',
      flaggedElements: [
        { phrase: 'Google Calendar invite', reason: 'In-App Reference (No Raw URL)' },
      ],
      heuristicSynthesis:
        'Zero coercive urgency, credential requests, or obfuscated external links were detected. The message references an internal calendar workflow and maintains normal conversational context.',
      defensiveProtocol: [
        {
          title: 'Safe to engage normally.',
          detail: 'No phishing indicators or deceptive domain links found in body.',
          severity: 'safe',
        },
        {
          title: 'Confirm meeting inside Calendar.',
          detail: 'Join directly from your trusted calendar application as instructed.',
          severity: 'safe',
        },
        {
          title: 'Stay attentive to sender domain.',
          detail: 'Ensure replies remain addressed to your known colleague domain.',
          severity: 'caution',
        },
      ],
      extractedUrls: [],
      latencyMs: 14,
    },
  },
];

export const INITIAL_HISTORY: ScanVerdict[] = [
  SAMPLE_PAYLOADS[0].verdict,
  SAMPLE_PAYLOADS[1].verdict,
  SAMPLE_PAYLOADS[2].verdict,
  {
    id: '#SM-89240-TX',
    timestamp: '2026-11-29T18:05:00.000Z',
    channel: 'SMS / Text',
    sender: '+1 (202) 555-0148',
    subject: 'Toll Enforcement Balance',
    messagePreview:
      'Notice from toll enforcement: You have an unpaid toll of $6.50. Settle balance today at ezpass-pay-bill.info to avoid court summons.',
    riskScore: 91,
    riskLevel: 'HIGH',
    threatLabel: 'HIGH RISK THREAT DETECTED',
    threatVector: 'Government / Toll Agency Smishing',
    flaggedElements: [
      { phrase: 'ezpass-pay-bill.info', reason: 'Unofficial .info TLD' },
      { phrase: 'court summons', reason: 'Legal Intimidation Coercion' },
    ],
    heuristicSynthesis:
      'Impersonates regional toll enforcement using a non-government .info domain and threatens immediate court summons over a $6.50 balance.',
    defensiveProtocol: [
      {
        title: 'Do not visit ezpass-pay-bill.info.',
        detail: 'Official toll agencies operate on verified .gov or state authority domains.',
        severity: 'danger',
      },
      {
        title: 'Check balance on official state portal.',
        detail: 'Navigate manually to your toll authority website via bookmark.',
        severity: 'safe',
      },
    ],
    extractedUrls: [
      {
        url: 'https://ezpass-pay-bill.info',
        domain: 'ezpass-pay-bill.info',
        suspicious: true,
        note: 'Spoofed toll agency branding on .info domain',
      },
    ],
    latencyMs: 19,
  },
  {
    id: '#SM-89212-WA',
    timestamp: '2026-11-28T15:32:00.000Z',
    channel: 'WhatsApp / Chat',
    sender: 'Unknown (+44 7700 900412)',
    subject: 'Payroll Direct Deposit Change',
    messagePreview:
      'Hey, I am in a board meeting and cannot call. Can you update my direct deposit routing before 4pm? Here is the new PDF form.',
    riskScore: 78,
    riskLevel: 'HIGH',
    threatLabel: 'HIGH RISK THREAT DETECTED',
    threatVector: 'Business Email / Executive Impersonation (BEC)',
    flaggedElements: [
      { phrase: 'cannot call', reason: 'Channel Isolation Tactic' },
      { phrase: 'update my direct deposit', reason: 'Payroll Diversion Request' },
      { phrase: 'before 4pm', reason: 'Deadline Urgency' },
    ],
    heuristicSynthesis:
      'Classic executive impersonation attempting to bypass out-of-band verification by claiming to be unreachable by phone while requesting payroll routing changes.',
    defensiveProtocol: [
      {
        title: 'Require voice or video verification.',
        detail: 'Never alter bank or payroll routing numbers from chat messages alone.',
        severity: 'danger',
      },
      {
        title: 'Alert Finance & IT Security.',
        detail: 'Log the external phone number and notify internal payroll admins.',
        severity: 'caution',
      },
    ],
    extractedUrls: [],
    latencyMs: 22,
  },
];

export const INITIAL_REPORTS: ScamReport[] = [
  {
    id: 'RPT-4091',
    submittedAt: '2026-11-29T19:20:00.000Z',
    channel: 'SMS / Text',
    senderOrDomain: 'ezpass-pay-bill.info',
    category: 'Government / Toll Impersonation',
    excerpt: 'Notice from toll enforcement: You have an unpaid toll of $6.50...',
    notes: 'Sent from rotating VoIP number threatening license suspension.',
    status: 'Logged',
  },
  {
    id: 'RPT-4088',
    submittedAt: '2026-11-28T14:10:00.000Z',
    channel: 'Email',
    senderOrDomain: 'security@paypaI-resolution.com',
    category: 'Credential Harvesting',
    excerpt: 'Your merchant account has a temporary hold due to KYC mismatch...',
    notes: 'Uses capital I instead of lowercase l in brand name.',
    status: 'Under Review',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    title: 'Unpaid Toll Enforcement Notice',
    difficulty: 'Moderate',
    channel: 'SMS / Text',
    sender: '+1 (415) 555-0183',
    message:
      'Notice from toll enforcement: You have an unpaid toll of $6.50. Settle balance today at ezpass-pay-bill.info to avoid court summons.',
    highlightedUrl: 'ezpass-pay-bill.info',
    points: 50,
    tacticTag: 'Fake TLD & Small-Amount Smishing',
    options: [
      { id: 'a', letter: 'A', label: 'Legitimate Toll Enforcement SMS', isCorrect: false },
      {
        id: 'b',
        letter: 'B',
        label: 'Phishing Scam (Fake TLD & Small Amount Smishing)',
        isCorrect: true,
      },
      { id: 'c', letter: 'C', label: 'Unsure, need to click link to confirm', isCorrect: false },
    ],
    explanation:
      'Official toll agencies do not operate on generic .info domains or threaten sudden court summons via unsolicited SMS for $6.50.',
  },
  {
    id: 'q2',
    title: 'Multi-Subdomain Banking Alert',
    difficulty: 'Advanced',
    channel: 'Email',
    sender: 'alerts@chase-verify-portal.com',
    message:
      'A $1,420 wire transfer was initiated from Austin, TX. If this was not you, cancel immediately at https://chase.com.verify-access-session.io/login',
    highlightedUrl: 'chase.com.verify-access-session.io',
    points: 60,
    tacticTag: 'Subdomain Spoofing',
    options: [
      { id: 'a', letter: 'A', label: 'Legitimate because it starts with chase.com', isCorrect: false },
      {
        id: 'b',
        letter: 'B',
        label: 'Phishing — actual root domain is verify-access-session.io',
        isCorrect: true,
      },
      { id: 'c', letter: 'C', label: 'Safe if opened in private browsing mode', isCorrect: false },
    ],
    explanation:
      'Everything before the final domain + TLD is a subdomain controlled by the attacker. The real destination is verify-access-session.io, not chase.com.',
  },
  {
    id: 'q3',
    title: 'Executive Gift Card Request',
    difficulty: 'Beginner',
    channel: 'WhatsApp / Chat',
    sender: 'Display Name: CEO David M.',
    message:
      'Hi, are you at your desk? I need you to pick up 6 digital Apple gift cards for a client appreciation surprise before noon. Keep this confidential until I wrap up my flight.',
    points: 40,
    tacticTag: 'Authority & Secrecy Coercion',
    options: [
      {
        id: 'a',
        letter: 'A',
        label: 'Social Engineering Scam (Secrecy + Gift Cards)',
        isCorrect: true,
      },
      { id: 'b', letter: 'B', label: 'Normal executive assistant task', isCorrect: false },
      { id: 'c', letter: 'C', label: 'Reply asking which denominations to buy', isCorrect: false },
    ],
    explanation:
      'Requests for untraceable gift cards paired with "keep this confidential" and "in a meeting/flight" are hallmark executive impersonation attacks.',
  },
  {
    id: 'q4',
    title: 'Internal Calendar Reschedule',
    difficulty: 'Beginner',
    channel: 'Email',
    sender: 'priya.nair@yourcompany.com',
    message:
      'Moving our Q4 Architecture Sync from 3:00 PM to 3:30 PM today so DevOps can join. Updated invite is on your Google Calendar — no action needed unless you have a conflict.',
    points: 35,
    tacticTag: 'Benign Internal Update',
    options: [
      { id: 'a', letter: 'A', label: 'High-risk spear-phishing lure', isCorrect: false },
      {
        id: 'b',
        letter: 'B',
        label: 'Legitimate correspondence (no external links or coercion)',
        isCorrect: true,
      },
      { id: 'c', letter: 'C', label: 'Suspicious because it mentions DevOps', isCorrect: false },
    ],
    explanation:
      'There are no external clickable links, credential prompts, or artificial urgency—only a standard calendar adjustment referencing an internal workflow.',
  },
  {
    id: 'q5',
    title: 'MFA Prompt Fatigue & Callback',
    difficulty: 'Advanced',
    channel: 'SMS / Text',
    sender: 'IT-Helpdesk-882',
    message:
      'We noticed 4 failed MFA approvals on your SSO. Our security engineer will call you in 2 minutes—please read back the 6-digit SMS code so we can clear the lock.',
    points: 65,
    tacticTag: 'OTP Interception Social Engineering',
    options: [
      { id: 'a', letter: 'A', label: 'Helpful IT proactive outreach', isCorrect: false },
      { id: 'b', letter: 'B', label: 'Share the code only if they know your name', isCorrect: false },
      {
        id: 'c',
        letter: 'C',
        label: 'Credential Theft — never share 2FA/OTP codes verbally',
        isCorrect: true,
      },
    ],
    explanation:
      'Legitimate IT security teams never ask for your 6-digit one-time passcode over phone or SMS. Sharing it grants immediate session takeover.',
  },
  {
    id: 'q6',
    title: 'Homoglyph Lookalike Domain',
    difficulty: 'Moderate',
    channel: 'Email',
    sender: 'billing@paypaI-support.com',
    message:
      'Your recurring vendor payout failed compliance check. Review invoice #INV-7731 at https://paypaI.com/resolution-center within 24 hours.',
    highlightedUrl: 'https://paypaI.com/resolution-center',
    points: 55,
    tacticTag: 'Typosquatting Homoglyph',
    options: [
      {
        id: 'a',
        letter: 'A',
        label: 'Phishing (capital "I" masquerading as lowercase "l")',
        isCorrect: true,
      },
      { id: 'b', letter: 'B', label: 'Safe because HTTPS is present', isCorrect: false },
      { id: 'c', letter: 'C', label: 'Official PayPal resolution link', isCorrect: false },
    ],
    explanation:
      'Attackers substitute visually similar characters (like capital I for lowercase l) and obtain free TLS certificates so HTTPS still shows a padlock.',
  },
];

export const INITIAL_ROSTER: TeamDefender[] = [
  {
    rank: '01',
    initials: 'MK',
    name: 'Maya K. (Infosec Lead)',
    role: 'Threat Intelligence',
    streak: 18,
    points: 1840,
  },
  {
    rank: '02',
    initials: 'AL',
    name: 'Alex L. (DevOps)',
    role: 'Cloud Security',
    streak: 15,
    points: 1620,
  },
  {
    rank: '03',
    initials: 'TJ',
    name: 'Tariq J. (Finance Dept)',
    role: 'Fraud Controls',
    streak: 12,
    points: 1390,
  },
];
