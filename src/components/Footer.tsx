import React, { useState } from 'react';
import { NavPage } from '../types/safemsg';
import { STITCH_ASSETS } from '../data/safemsgData';

interface FooterProps {
  onNavigate: (page: NavPage) => void;
  totalScans: number;
}

type InfoModalType = 'privacy' | 'terms' | 'api' | null;

export const Footer: React.FC<FooterProps> = ({ onNavigate, totalScans }) => {
  const [logoError, setLogoError] = useState(false);
  const [activeModal, setActiveModal] = useState<InfoModalType>(null);

  const modalContent: Record<Exclude<InfoModalType, null>, { title: string; body: string[] }> = {
    privacy: {
      title: 'Ephemeral Privacy Policy',
      body: [
        'SafeMsg AI evaluates message payloads ephemerally during active analysis sessions. Submitted text and screenshots are processed exclusively for immediate phishing, URL deception, and social-engineering classification.',
        'Detection History and Community Scam Reports created in this workspace are stored locally in your browser storage and can be cleared at any time from the Detection History screen.',
      ],
    },
    terms: {
      title: 'Terms of Analysis',
      body: [
        'Automated risk scores (0–100) and defensive protocols are advisory cybersecurity indicators designed to help spot common smishing, BEC, and credential-harvesting patterns.',
        'Always verify urgent financial, payroll, or account-lockout notices directly through an organization’s official website or verified support phone line before acting.',
      ],
    },
    api: {
      title: 'Scanner Architecture Specification',
      body: [
        'Static Client-Side Execution: SafeMsg AI runs directly in the browser as a static SPA compatible with GitHub Pages and invokes the Gemini API via @google/genai (gemini-4-hydrogen) using import.meta.env.VITE_GEMINI_API_KEY.',
        'Returns structured JSON containing riskScore (0–100), riskLevel (LOW | MEDIUM | HIGH), threatVector, flaggedElements, heuristicSynthesis, defensiveProtocol, and extractedUrls.',
      ],
    },
  };

  return (
    <>
      <footer className="w-full bg-surface-container-lowest border-t border-outline-variant/30 pt-10 pb-8">
        <div className="w-full max-w-[1440px] px-4 sm:px-8 lg:px-14 mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
            {/* Brand Summary */}
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                {!logoError ? (
                  <img
                    src={STITCH_ASSETS.logo}
                    alt="SafeMsg AI Shield Logo"
                    referrerPolicy="no-referrer"
                    onError={() => setLogoError(true)}
                    className="h-6 w-6 object-contain rounded"
                  />
                ) : (
                  <span className="material-symbols-outlined text-secondary text-[22px] material-symbols-filled">
                    shield_lock
                  </span>
                )}
                <span className="text-lg font-bold text-on-surface">SafeMsg AI</span>
              </div>
              <p className="text-[13px] leading-relaxed text-on-surface-variant">
                Next-generation heuristic and AI inspection dashboard for real-time spear-phishing intercept and scam mitigation.
              </p>
              <div className="text-xs font-mono text-on-surface-variant flex items-center gap-2 pt-1">
                <span className="text-secondary font-semibold">Ephemeral Analysis</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{totalScans} Session Scans</span>
              </div>
            </div>

            {/* Core Modules */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold text-on-surface tracking-wide">
                Core Modules
              </h4>
              <ul className="space-y-2">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('message-scanner')}
                    className="text-[13px] text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
                  >
                    Message Scanner
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('detection-history')}
                    className="text-[13px] text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
                  >
                    Detection History
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('report-scam')}
                    className="text-[13px] text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
                  >
                    Threat Submission
                  </button>
                </li>
              </ul>
            </div>

            {/* Education & Intel */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold text-on-surface tracking-wide">
                Education &amp; Intel
              </h4>
              <ul className="space-y-2">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('safety-tips')}
                    className="text-[13px] text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
                  >
                    Threat Advisory &amp; Tips
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('awareness-quiz')}
                    className="text-[13px] text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
                  >
                    Phishing Simulation Quiz
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('about')}
                    className="text-[13px] text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
                  >
                    Security Architecture
                  </button>
                </li>
              </ul>
            </div>

            {/* Shield Integrity */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold text-on-surface tracking-wide">
                Shield Integrity
              </h4>
              <div className="p-4 rounded-xl bg-surface-container-low space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-on-surface font-medium">Heuristic &amp; AI</span>
                  <span className="text-secondary font-semibold">Operational</span>
                </div>
                <div className="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden">
                  <div className="bg-secondary h-full rounded-full w-11/12" />
                </div>
                <p className="font-mono text-[11px] text-on-surface-variant">
                  Multi-vector URL, tone &amp; image inspection
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-outline-variant/25 flex flex-col md:flex-row items-center justify-between gap-4 text-[13px] text-on-surface-variant">
            <div>
              © 2026 SafeMsg AI Engineering Group. Built for Cybersecurity Resilience.
            </div>
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => setActiveModal('privacy')}
                className="hover:text-on-surface transition-colors cursor-pointer"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setActiveModal('terms')}
                className="hover:text-on-surface transition-colors cursor-pointer"
              >
                Terms of Analysis
              </button>
              <button
                type="button"
                onClick={() => setActiveModal('api')}
                className="hover:text-on-surface transition-colors cursor-pointer"
              >
                API Spec
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Modal for Policy / Terms / API Spec */}
      {activeModal && (
        <div
          className="fixed inset-0 z-50 bg-primary-container/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="footer-modal-title"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="bg-surface-container-lowest rounded-2xl shadow-xl max-w-lg w-full p-6 space-y-4 border border-outline-variant/40"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 id="footer-modal-title" className="text-lg font-bold text-on-surface">
                {modalContent[activeModal].title}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Close modal"
                className="h-9 w-9 rounded-lg bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="space-y-3 text-sm text-on-surface-variant leading-relaxed">
              {modalContent[activeModal].body.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="px-4 py-2 rounded-lg bg-primary-container text-on-primary text-sm font-semibold hover:bg-inverse-surface transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
