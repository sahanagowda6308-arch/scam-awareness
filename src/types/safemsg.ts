export type NavPage =
  | 'home'
  | 'message-scanner'
  | 'safety-tips'
  | 'awareness-quiz'
  | 'detection-history'
  | 'report-scam'
  | 'about';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface FlaggedElement {
  phrase: string;
  reason: string;
}

export interface DefensiveStep {
  title: string;
  detail: string;
  severity: 'danger' | 'caution' | 'safe';
}

export interface ExtractedUrl {
  url: string;
  domain: string;
  suspicious: boolean;
  note: string;
}

export interface ScanVerdict {
  id: string;
  timestamp: string;
  channel: string;
  sender?: string;
  subject?: string;
  messagePreview: string;
  riskScore: number;
  riskLevel: RiskLevel;
  threatLabel: string;
  threatVector: string;
  flaggedElements: FlaggedElement[];
  heuristicSynthesis: string;
  defensiveProtocol: DefensiveStep[];
  extractedUrls: ExtractedUrl[];
  extractedText?: string;
  latencyMs?: number;
}

export interface SamplePayload {
  id: 'high' | 'medium' | 'low';
  label: string;
  icon: string;
  tone: 'error' | 'neutral' | 'secondary';
  channel: string;
  sender: string;
  subject: string;
  text: string;
  verdict: ScanVerdict;
}

export interface ScamReport {
  id: string;
  submittedAt: string;
  channel: string;
  senderOrDomain: string;
  category: string;
  excerpt: string;
  notes: string;
  status: 'Logged' | 'Under Review';
}

export interface QuizOption {
  id: string;
  letter: string;
  label: string;
  isCorrect: boolean;
}

export interface QuizQuestion {
  id: string;
  title: string;
  difficulty: 'Beginner' | 'Moderate' | 'Advanced';
  channel: string;
  sender: string;
  message: string;
  highlightedUrl?: string;
  points: number;
  options: QuizOption[];
  explanation: string;
  tacticTag: string;
}

export interface TeamDefender {
  rank: string;
  initials: string;
  name: string;
  role: string;
  streak: number;
  points: number;
  isCurrentUser?: boolean;
}
