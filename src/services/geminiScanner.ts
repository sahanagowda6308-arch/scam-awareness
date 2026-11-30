import { GoogleGenAI, Type } from '@google/genai';
import { DefensiveStep, ExtractedUrl, FlaggedElement, RiskLevel } from '../types/safemsg';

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

export async function scanMessageWithGemini(
  input: ScanPayloadInput
): Promise<ScanPayloadOutput> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'VITE_GEMINI_API_KEY is not configured. Add VITE_GEMINI_API_KEY to your environment before building or running the app.'
    );
  }

  const trimmedText = typeof input.messageText === 'string' ? input.messageText.trim() : '';
  const hasImage = typeof input.imageBase64 === 'string' && input.imageBase64.length > 0;

  if (!trimmedText && !hasImage) {
    throw new Error('Provide message text or a screenshot image to scan.');
  }

  if (trimmedText.length > 4000) {
    throw new Error('Message payload exceeds 4,000 character limit.');
  }

  const ai = new GoogleGenAI({ apiKey });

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

  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
  if (hasImage && input.imageBase64) {
    parts.push({
      inlineData: {
        mimeType: input.imageMimeType || 'image/png',
        data: input.imageBase64,
      },
    });
  }
  parts.push({
    text: `Perform a full forensic cybersecurity inspection on the following payload:\n\n${promptContext}`,
  });

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: { parts },
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          riskScore: {
            type: Type.INTEGER,
            description:
              'Integer risk score from 0 (completely safe) to 100 (confirmed high-severity threat).',
          },
          riskLevel: {
            type: Type.STRING,
            description: 'Must be exactly LOW, MEDIUM, or HIGH.',
          },
          threatLabel: {
            type: Type.STRING,
            description:
              'Short uppercase-ready status headline such as HIGH RISK THREAT DETECTED, MEDIUM RISK CAUTION ADVISED, or LOW RISK VERIFIED SAFE.',
          },
          threatVector: {
            type: Type.STRING,
            description:
              'Concise classification of the primary threat vector or benign message category.',
          },
          flaggedElements: {
            type: Type.ARRAY,
            description:
              'Up to 5 specific phrases, domains, or behavioral triggers detected in the message.',
            items: {
              type: Type.OBJECT,
              properties: {
                phrase: { type: Type.STRING },
                reason: { type: Type.STRING },
              },
              required: ['phrase', 'reason'],
            },
          },
          heuristicSynthesis: {
            type: Type.STRING,
            description:
              '2-3 sentence forensic explanation of why the message received this score.',
          },
          defensiveProtocol: {
            type: Type.ARRAY,
            description: '3 concrete safety recommendations tailored to this message.',
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                detail: { type: Type.STRING },
                severity: {
                  type: Type.STRING,
                  description: 'Must be danger, caution, or safe.',
                },
              },
              required: ['title', 'detail', 'severity'],
            },
          },
          extractedUrls: {
            type: Type.ARRAY,
            description: 'Any URLs or domains found in the text or screenshot.',
            items: {
              type: Type.OBJECT,
              properties: {
                url: { type: Type.STRING },
                domain: { type: Type.STRING },
                suspicious: { type: Type.BOOLEAN },
                note: { type: Type.STRING },
              },
              required: ['url', 'domain', 'suspicious', 'note'],
            },
          },
          extractedText: {
            type: Type.STRING,
            description:
              'If a screenshot image was provided, the transcribed message text; otherwise empty string.',
          },
        },
        required: [
          'riskScore',
          'riskLevel',
          'threatLabel',
          'threatVector',
          'flaggedElements',
          'heuristicSynthesis',
          'defensiveProtocol',
          'extractedUrls',
          'extractedText',
        ],
      },
    },
  });

  const rawJson = (response.text ?? '').trim();
  if (!rawJson) {
    throw new Error('Analysis engine returned an empty response.');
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
    defensiveProtocol: Array.isArray(parsed.defensiveProtocol)
      ? parsed.defensiveProtocol
      : [],
    extractedUrls: Array.isArray(parsed.extractedUrls) ? parsed.extractedUrls : [],
    extractedText: parsed.extractedText || '',
  };
}
