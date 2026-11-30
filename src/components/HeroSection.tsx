import React from 'react';

export const HeroSection: React.FC = () => {
  return (
    <section className="w-full px-4 sm:px-8 lg:px-14 pt-10 pb-7 mx-auto max-w-[1360px]">
      <div className="flex flex-col items-center text-center space-y-4">
        {/* Kicker */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-lg bg-surface-container text-xs font-mono text-on-surface">
          <span className="font-bold text-on-surface">Active Threat Shield Engine</span>
          <span aria-hidden="true" className="text-outline-variant">
            ·
          </span>
          <span className="text-secondary font-semibold">Zero-Log Heuristics</span>
        </div>

        {/* Display Headline */}
        <h1 className="text-3xl sm:text-5xl font-extrabold text-on-surface tracking-tight max-w-4xl leading-[1.15] [text-wrap:balance]">
          Stay Safe from Digital Scams with{' '}
          <span className="bg-gradient-to-r from-primary-container via-secondary to-on-secondary-container bg-clip-text text-transparent">
            AI Intelligence
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-base sm:text-lg text-on-surface-variant max-w-2xl leading-relaxed">
          Real-time threat detection for SMS, emails, and chat messages. Powered by
          natural language inspection and continuous cyber intelligence.
        </p>

        {/* Trust Indicators */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-lowest shadow-sm border border-outline-variant/25">
            <span className="material-symbols-outlined text-secondary text-[20px] material-symbols-filled">
              verified
            </span>
            <span className="text-lg font-bold text-on-surface tabular-nums">99.4%</span>
            <span className="text-[13px] text-on-surface-variant">
              Detection Accuracy
            </span>
          </div>

          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-lowest shadow-sm border border-outline-variant/25">
            <span className="material-symbols-outlined text-secondary text-[20px]">
              fingerprint
            </span>
            <span className="text-lg font-bold text-on-surface tabular-nums">
              35,000+
            </span>
            <span className="text-[13px] text-on-surface-variant">
              Patterns Cataloged
            </span>
          </div>

          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-lowest shadow-sm border border-outline-variant/25">
            <span className="material-symbols-outlined text-secondary text-[20px] material-symbols-filled">
              lock
            </span>
            <span className="text-lg font-bold text-on-surface tabular-nums">100%</span>
            <span className="text-[13px] text-on-surface-variant">
              Privacy-First (Ephemeral)
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
