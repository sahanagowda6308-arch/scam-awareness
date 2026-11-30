import React from 'react';
import { NavPage } from '../types/safemsg';

interface AboutPageProps {
  onNavigate: (page: NavPage) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="w-full max-w-[1360px] mx-auto px-4 sm:px-8 lg:px-14 py-10 space-y-10">
      <div className="max-w-3xl space-y-2">
        <div className="font-mono text-xs font-bold text-secondary">
          Security Architecture &amp; Methodology
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight">
          How SafeMsg AI Evaluates Digital Threats
        </h1>
        <p className="text-[15px] text-on-surface-variant leading-relaxed">
          SafeMsg AI pairs structural URL parsing with AI natural-language and
          screenshot inspection to surface deceptive tactics before a user clicks.
        </p>
      </div>

      {/* 3 Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm border border-outline-variant/25 space-y-3">
          <div className="w-11 h-11 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]">psychology</span>
          </div>
          <h2 className="text-xl font-bold text-on-surface">
            01. Linguistic Coercion Analysis
          </h2>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            Detects artificial deadlines, legal intimidation, secrecy mandates, and
            unauthorized credential requests across SMS, email, and chat screenshots.
          </p>
        </div>

        <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm border border-outline-variant/25 space-y-3">
          <div className="w-11 h-11 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]">link</span>
          </div>
          <h2 className="text-xl font-bold text-on-surface">
            02. RFC 3986 Domain Dissection
          </h2>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            Separates subdomains from registrable root domains to expose multi-tier
            spoofing, homoglyph substitutions, and masked link shorteners.
          </p>
        </div>

        <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm border border-outline-variant/25 space-y-3">
          <div className="w-11 h-11 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]">lock</span>
          </div>
          <h2 className="text-xl font-bold text-on-surface">
            03. Ephemeral Inspection Model
          </h2>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            Payloads are evaluated on demand through a server-side endpoint without
            exposing credentials, while audit history stays locally controlled in your
            browser.
          </p>
        </div>
      </div>

      {/* Threat Scale Reference */}
      <div className="bg-surface-container-lowest rounded-2xl p-6 sm:p-8 shadow-sm border border-outline-variant/25 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-on-surface">
              Threat Scale Taxonomy
            </h2>
            <p className="text-sm text-on-surface-variant">
              Every scanned payload receives a calibrated 0–100 index mapped to clear
              defensive actions.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('message-scanner')}
            className="px-4 py-2.5 rounded-xl bg-primary-container text-on-primary text-xs font-semibold hover:bg-inverse-surface transition-colors cursor-pointer"
          >
            Test a Payload Now
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-secondary-container/30 border border-secondary/30 space-y-1.5">
            <div className="font-mono text-xs font-bold text-secondary">0 – 30 · Low Risk</div>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Benign correspondence with normal conversational context, no coercion, and
              trusted or absent external URLs.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-300/60 space-y-1.5">
            <div className="font-mono text-xs font-bold text-amber-800">
              31 – 70 · Medium Risk
            </div>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Ambiguous delivery holds, unfamiliar domains, or promotional requests
              requiring independent verification before clicking.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-error-container/50 border border-error/30 space-y-1.5">
            <div className="font-mono text-xs font-bold text-error">
              71 – 100 · High Risk
            </div>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Confirmed phishing indicators: coercive deadlines, shortener obfuscation,
              credential/OTP harvesting, or brand spoofing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
