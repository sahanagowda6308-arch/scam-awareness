import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '10mb' }));

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

app.post('/api/scan', async (req, res) => {
  try {
    const {
      messageText = '',
      channel = 'SMS / Text',
      sender = '',
      subject = '',
      imageBase64 = '',
      imageMimeType = '',
    } = req.body as {
      messageText?: string;
      channel?: string;
      sender?: string;
      subject?: string;
      imageBase64?: string;
      imageMimeType?: string;
    };

    const trimmedText = typeof messageText === 'string' ? messageText.trim() : '';
    const hasImage = typeof imageBase64 === 'string' && imageBase64.length > 0;

    if (!trimmedText && !hasImage) {
      res.status(400).json({ error: 'Provide message text or a screenshot image to scan.' });
      return;
    }

    if (trimmedText.length > 4000) {
      res.status(400).json({ error: 'Message payload exceeds 4,000 character limit.' });
      return;
    }

    const ai = getAiClient();

    const promptContext = [
      `Channel: ${channel}`,
      sender ? `Declared Sender: ${sender}` : '',
      subject ? `Subject / Header: ${subject}` : '',
      trimmedText ? `Message Content:\n"""\n${trimmedText}\n"""` : 'No raw text provided; inspect the attached screenshot image thoroughly.',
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
    if (hasImage) {
      parts.push({
        inlineData: {
          mimeType: imageMimeType || 'image/png',
          data: imageBase64,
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
              description: 'Integer risk score from 0 (completely safe) to 100 (confirmed high-severity threat).',
            },
            riskLevel: {
              type: Type.STRING,
              description: 'Must be exactly LOW, MEDIUM, or HIGH.',
            },
            threatLabel: {
              type: Type.STRING,
              description: 'Short uppercase-ready status headline such as HIGH RISK THREAT DETECTED, MEDIUM RISK CAUTION ADVISED, or LOW RISK VERIFIED SAFE.',
            },
            threatVector: {
              type: Type.STRING,
              description: 'Concise classification of the primary threat vector or benign message category.',
            },
            flaggedElements: {
              type: Type.ARRAY,
              description: 'Up to 5 specific phrases, domains, or behavioral triggers detected in the message.',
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
              description: '2-3 sentence forensic explanation of why the message received this score.',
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
              description: 'If a screenshot image was provided, the transcribed message text; otherwise empty string.',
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
      res.status(502).json({ error: 'Analysis engine returned an empty response.' });
      return;
    }

    const parsed = JSON.parse(rawJson);
    const clampedScore = Math.max(0, Math.min(100, Math.round(Number(parsed.riskScore) || 0)));
    const normalizedLevel =
      clampedScore >= 71 ? 'HIGH' : clampedScore >= 31 ? 'MEDIUM' : 'LOW';

    res.json({
      ...parsed,
      riskScore: clampedScore,
      riskLevel: normalizedLevel,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected server error during scan.';
    const status = message.includes('GEMINI_API_KEY') ? 503 : 500;
    console.error('[SafeMsg API Error]', err);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SafeMsg AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
