import { DefensiveStep, ExtractedUrl, FlaggedElement, RiskLevel } from '../types/safemsg';

// Firebase web config. These values are public by design (not the Gemini key).
const firebaseConfig = {
  apiKey: 'AIzaSyB-Dz_dBM6XIEFH-lqrlz1RVurrF6Hz8_U',
  authDomain: 'safemsg-ai.firebaseapp.com',
  projectId: 'safemsg-ai',
  storageBucket: 'safemsg-ai.firebasestorage.app',
  messagingSenderId: '443992566004',
  appId: '1:443992566004:web:1a9fd9f3d04308dfcf16a1',
};

// Models are tried in order if the first one is busy.
const MODELS = ['gemini-4-hydrogen', 'gemini-3.8-flash'];
const FIREBASE_VERSION = '12.0.0';

export interface ScanPayloadInput {
  messageText?: string;
  channel?: string;
  sender?: string;
  subject?: string;
  imageBase64?: string;
  imageMimeType?: string;
}

export interface ScanPayloadOutput {
  riskScore: number;
  riskLevel: RiskLevel;
  threatLabel: string;
  threatVector: string;
  flaggedElements: FlaggedElement[];
  heuristicSynthesis: string;
  defensiveProtocol: DefensiveStep[];
  extractedUrls: ExtractedUrl[];
  extractedText: string;
}

// Loaded once, from Google's CDN, so no package changes are needed.
let sdkPromise: Promise<{ ai: any; getGenerativeModel: any; Schema: any }> | null = null;

function loadSdk() {
  if (!sdkPromise) {
    sdkPromise = (async () => {
      const base = `https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}`;
      const appMod: any = await import(/* @vite-ignore */ `${base}/firebase-app.js`);
      const aiMod: any = await import(/* @vite-ignore */ `${base}/firebase-ai.js`);
      const app = appMod.initializeApp(firebaseConfig);
      const ai = aiMod.getAI(app, { backend: new aiMod.GoogleAIBackend() });
      return { ai, getGenerativeModel: aiMod.getGenerativeModel, Schema: aiMod.Schema };
    })();
    sdkPromise.catch(() => {
      sdkPromise = null;
    });
  }
  return sdkPromise;
}

function isBusyError(err: unknown): boolean {
  const msg = String((err as { message?: string })?.message ?? err).toLowerCase();
  return (
    msg.includes('503') ||
    msg.includes('429') ||
    msg.includes('unavailable') ||
    msg.includes('high demand') ||
    msg.includes('overloaded') ||
    msg.includes('quota')
  );
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function scanMessageWithGemini(
  input: ScanPayloadInput
): Promise<ScanPayloadOutput> {
  const trimmedText = typeof input.messageText === 'string' ? input.messageText.trim() : '';
  const hasImage = typeof input.imageBase64 === 'string' && input.imageBase64.length > 0;

  if (!trimmedText && !hasImage) {
    throw new Error('Provide message text or a screenshot image to scan.');
  }
  if (trimmedText.length > 4000) {
    throw new Error('Message payload exceeds 4,000 character limit.');
  }

  const { ai, getGenerativeModel, Schema } = await loadSdk();

  const channel = input.channel || 'SMS / Text';
  const promptContext = [
    `Channel: ${channel}`,
    input.sender ? `Declared Sender: ${input.sender}` : '',
    input.subject ? `Subject / Header: ${input.subject}` : '',
    trimmedText
      ? `Message Content:\n"""\n${trimmedText}\n"""`
      : 'No raw text provided; inspect the attached screenshot image thoroughly.',
  ]
    .filter(Boolean)
    .join('\n');

  const systemInstruction = `You are SafeMsg AI, an enterprise cybersecurity threat analyst and phishing forensic engine.
Analyze the provided message (and screenshot if supplied) for phishing, smishing, social engineering, URL obfuscation, typosquatting, coercive urgency, credential harvesting, and financial fraud.
Score risk conservatively and accurately:
- 0 to 30: LOW risk (legitimate, benign correspondence, expected calendar invite, no deceptive coercion or suspicious unauthenticated links).
- 31 to 70: MEDIUM risk (ambiguous solicitations, unexpected delivery notices with unfamiliar domains, unverified marketing or suspicious attachments needing caution).
- 71 to 100: HIGH risk (clear phishing, bank/account suspension threats, URL shorteners or typosquatted domains, toll/tax smishing, credential or OTP requests).
Return concise, actionable, non-alarmist forensic verdicts in strict JSON matching the schema.`;

  const responseSchema = Schema.object({
    properties: {
      riskScore: Schema.integer({ description: 'Risk score from 0 (safe) to 100 (confirmed high-severity threat).' }),
      riskLevel: Schema.string({ description: 'Must be exactly LOW, MEDIUM, or HIGH.' }),
      threatLabel: Schema.string({ description: 'Short status headline such as HIGH RISK THREAT DETECTED.' }),
      threatVector: Schema.string({ description: 'Concise classification of the primary threat vector or benign category.' }),
      flaggedElements: Schema.array({
        description: 'Up to 5 specific phrases, domains, or behavioral triggers detected.',
        items: Schema.object({
          properties: { phrase: Schema.string(), reason: Schema.string() },
        }),
      }),
      heuristicSynthesis: Schema.string({ description: '2-3 sentence explanation of why the message received this score.' }),
      defensiveProtocol: Schema.array({
        description: '3 concrete safety recommendations tailored to this message.',
        items: Schema.object({
          properties: {
            title: Schema.string(),
            detail: Schema.string(),
            severity: Schema.string({ description: 'Must be danger, caution, or safe.' }),
          },
        }),
      }),
      extractedUrls: Schema.array({
        description: 'Any URLs or domains found in the text or screenshot.',
        items: Schema.object({
          properties: {
            url: Schema.string(),
            domain: Schema.string(),
            suspicious: Schema.boolean(),
            note: Schema.string(),
          },
        }),
      }),
      extractedText: Schema.string({ description: 'Transcribed text if a screenshot was provided, otherwise an empty string.' }),
    },
  });

  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
  if (hasImage && input.imageBase64) {
    parts.push({
      inlineData: { mimeType: input.imageMimeType || 'image/png', data: input.imageBase64 },
    });
  }
  parts.push({
    text: `Perform a full forensic cybersecurity inspection on the following payload:\n\n${promptContext}`,
  });

  let rawJson = '';
  let lastError: unknown = null;

  outer: for (const modelName of MODELS) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const model = getGenerativeModel(ai, {
          model: modelName,
          systemInstruction,
          generationConfig: {
            responseMimeType: 'application/json',
            responseSchema,
            thinkingConfig: { thinkingLevel: 'low' },
          },
        });
        const result = await model.generateContent(parts);
        rawJson = String(result.response.text() ?? '').trim();
        if (rawJson) break outer;
      } catch (err) {
        lastError = err;
        if (!isBusyError(err)) break; // not a busy error: try the next model
        await sleep(1500 * (attempt + 1));
      }
    }
  }

  if (!rawJson) {
    if (lastError && isBusyError(lastError)) {
      throw new Error('The analysis service is busy right now. Please try again in a minute.');
    }
    const detail = String((lastError as { message?: string })?.message ?? '').slice(0, 200);
    throw new Error(`Analysis failed. ${detail}`);
  }

  const parsed = JSON.parse(rawJson) as Partial<ScanPayloadOutput>;
  const clampedScore = Math.max(0, Math.min(100, Math.round(Number(parsed.riskScore) || 0)));
  const normalizedLevel: RiskLevel =
    clampedScore >= 71 ? 'HIGH' : clampedScore >= 31 ? 'MEDIUM' : 'LOW';

  return {
    riskScore: clampedScore,
    riskLevel: normalizedLevel,
    threatLabel:
      parsed.threatLabel ||
      (normalizedLevel === 'HIGH'
        ? 'HIGH RISK THREAT DETECTED'
        : normalizedLevel === 'MEDIUM'
        ? 'MEDIUM RISK CAUTION ADVISED'
        : 'LOW RISK VERIFIED SAFE'),
    threatVector: parsed.threatVector || 'General Message Inspection',
    flaggedElements: Array.isArray(parsed.flaggedElements) ? parsed.flaggedElements : [],
    heuristicSynthesis: parsed.heuristicSynthesis || '',
    defensiveProtocol: Array.isArray(parsed.defensiveProtocol) ? parsed.defensiveProtocol : [],
    extractedUrls: Array.isArray(parsed.extractedUrls) ? parsed.extractedUrls : [],
    extractedText: parsed.extractedText || '',
  };
}
