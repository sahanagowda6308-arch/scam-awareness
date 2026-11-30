import React, { useEffect, useMemo, useState } from 'react';
import { AboutPage } from './components/AboutPage';
import { AwarenessQuizPage } from './components/AwarenessQuizPage';
import { DetectionHistoryPage } from './components/DetectionHistoryPage';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { QuizPreviewSection } from './components/QuizPreviewSection';
import { ReportScamPage } from './components/ReportScamPage';
import { SafetyAwarenessSection } from './components/SafetyAwarenessSection';
import { SafetyTipsPage } from './components/SafetyTipsPage';
import { ScannerWorkstation } from './components/ScannerWorkstation';
import {
  INITIAL_HISTORY,
  INITIAL_REPORTS,
  INITIAL_ROSTER,
  SAMPLE_PAYLOADS,
} from './data/safemsgData';
import { NavPage, ScamReport, ScanVerdict, TeamDefender } from './types/safemsg';

const STORAGE_HISTORY_KEY = 'safemsg_history_v1';
const STORAGE_REPORTS_KEY = 'safemsg_reports_v1';
const STORAGE_USER_SCORE_KEY = 'safemsg_quiz_score_v1';

export default function App() {
  const [activePage, setActivePage] = useState<NavPage>('home');
  const [currentVerdict, setCurrentVerdict] = useState<ScanVerdict>(
    SAMPLE_PAYLOADS[0].verdict
  );
  const [prefillReportVerdict, setPrefillReportVerdict] =
    useState<ScanVerdict | null>(null);

  const [history, setHistory] = useState<ScanVerdict[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_HISTORY_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_HISTORY;
  });

  const [reports, setReports] = useState<ScamReport[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_REPORTS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_REPORTS;
  });

  const [userQuizStats, setUserQuizStats] = useState<{
    points: number;
    streak: number;
  } | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_USER_SCORE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return null;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(history));
    } catch {
      // ignore
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_REPORTS_KEY, JSON.stringify(reports));
    } catch {
      // ignore
    }
  }, [reports]);

  useEffect(() => {
    if (userQuizStats) {
      try {
        localStorage.setItem(STORAGE_USER_SCORE_KEY, JSON.stringify(userQuizStats));
      } catch {
        // ignore
      }
    }
  }, [userQuizStats]);

  const roster: TeamDefender[] = useMemo(() => {
    if (!userQuizStats) return INITIAL_ROSTER;
    const merged: TeamDefender[] = [
      ...INITIAL_ROSTER,
      {
        rank: '04',
        initials: 'YO',
        name: 'You (Active Analyst)',
        role: 'Security Drill',
        streak: userQuizStats.streak,
        points: 1100 + userQuizStats.points,
        isCurrentUser: true,
      },
    ].sort((a, b) => b.points - a.points);

    return merged.map((item, idx) => ({
      ...item,
      rank: String(idx + 1).padStart(2, '0'),
    }));
  }, [userQuizStats]);

  const handleNavigate = (page: NavPage) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleScanComplete = (verdict: ScanVerdict) => {
    setCurrentVerdict(verdict);
    setHistory((prev) => [verdict, ...prev]);
  };

  const handleReportVerdict = (verdict: ScanVerdict) => {
    setPrefillReportVerdict(verdict);
    handleNavigate('report-scam');
  };

  const handleSubmitReport = (
    reportData: Omit<ScamReport, 'id' | 'submittedAt' | 'status'>
  ) => {
    const newReport: ScamReport = {
      id: `RPT-${Math.floor(4100 + Math.random() * 5800)}`,
      submittedAt: new Date().toISOString(),
      status: 'Logged',
      ...reportData,
    };
    setReports((prev) => [newReport, ...prev]);
  };

  const handleInspectInScanner = (verdict: ScanVerdict) => {
    setCurrentVerdict(verdict);
    handleNavigate('message-scanner');
  };

  const handleDeleteHistoryRecord = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const handleQuizComplete = (earnedPoints: number, correctCount: number) => {
    setUserQuizStats({ points: earnedPoints, streak: correctCount });
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <Header
        activePage={activePage}
        onNavigate={handleNavigate}
        historyCount={history.length}
      />

      <main className="flex-1 w-full pt-20 relative overflow-hidden">
        {/* Ambient Glow Field */}
        <div className="pointer-events-none absolute -top-36 left-1/2 -translate-x-1/2 w-[900px] h-[360px] bg-gradient-to-b from-secondary-container/40 via-surface-container/20 to-transparent blur-3xl -z-10" />
        <div className="pointer-events-none absolute top-24 right-10 w-96 h-96 bg-secondary/5 rounded-full blur-2xl -z-10" />

        {activePage === 'home' && (
          <div className="flex flex-col w-full">
            <HeroSection />
            <ScannerWorkstation
              currentVerdict={currentVerdict}
              onScanComplete={handleScanComplete}
              onSelectSampleVerdict={setCurrentVerdict}
              onReportVerdict={handleReportVerdict}
            />
            <SafetyAwarenessSection onNavigate={handleNavigate} />
            <QuizPreviewSection roster={roster} onNavigate={handleNavigate} />
          </div>
        )}

        {activePage === 'message-scanner' && (
          <div className="py-10 space-y-6">
            <div className="w-full max-w-[1360px] mx-auto px-4 sm:px-8 lg:px-14 space-y-1.5">
              <div className="font-mono text-xs font-bold text-secondary">
                Forensic Inspection Workstation
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight">
                Message &amp; Screenshot Threat Scanner
              </h1>
              <p className="text-[15px] text-on-surface-variant max-w-2xl">
                Analyze raw SMS, email excerpts, chat text, or uploaded screenshots for
                phishing coercion, URL spoofing, and fraud patterns.
              </p>
            </div>
            <ScannerWorkstation
              currentVerdict={currentVerdict}
              onScanComplete={handleScanComplete}
              onSelectSampleVerdict={setCurrentVerdict}
              onReportVerdict={handleReportVerdict}
            />
          </div>
        )}

        {activePage === 'safety-tips' && <SafetyTipsPage onNavigate={handleNavigate} />}

        {activePage === 'awareness-quiz' && (
          <AwarenessQuizPage
            roster={roster}
            onQuizComplete={handleQuizComplete}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'detection-history' && (
          <DetectionHistoryPage
            history={history}
            onInspectInScanner={handleInspectInScanner}
            onDeleteRecord={handleDeleteHistoryRecord}
            onClearHistory={handleClearHistory}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'report-scam' && (
          <ReportScamPage
            prefillVerdict={prefillReportVerdict}
            reports={reports}
            onSubmitReport={handleSubmitReport}
          />
        )}

        {activePage === 'about' && <AboutPage onNavigate={handleNavigate} />}
      </main>

      <Footer onNavigate={handleNavigate} totalScans={history.length} />
    </div>
  );
}
