import React, { useState } from 'react';
import { STITCH_ASSETS } from '../data/safemsgData';
import { NavPage } from '../types/safemsg';

interface SafetyAwarenessSectionProps {
  onNavigate: (page: NavPage) => void;
}

interface DefenseCard {
  vector: string;
  tag: string;
  title: string;
  imageUrl: string;
  imageAlt: string;
  fallbackIcon: string;
  actionLabel: string;
  body: React.ReactNode;
}

export const SafetyAwarenessSection: React.FC<SafetyAwarenessSectionProps> = ({
  onNavigate,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const cards: DefenseCard[] = [
    {
      vector: '01. URL & Domain Analysis',
      tag: 'RFC 3986 Heuristic',
      title: 'Spotting URL Deception',
      imageUrl: STITCH_ASSETS.urlDeception,
      imageAlt: 'Digital network interface visualizing malicious URL analysis',
      fallbackIcon: 'link_off',
      actionLabel: 'Check Root Domain Only',
      body: (
        <>
          Attackers use deceptive typosquatting like{' '}
          <code className="font-mono text-[12px] bg-surface-container px-1.5 py-0.5 rounded text-error">
            paypaI.com
          </code>{' '}
          (capital ‘I’ instead of ‘l’) or multi-tier subdomains such as{' '}
          <code className="font-mono text-[12px] bg-surface-container px-1.5 py-0.5 rounded text-on-surface">
            chase.verify-access.io
          </code>{' '}
          to simulate legit servers.
        </>
      ),
    },
    {
      vector: '02. Behavioral Forensics',
      tag: 'Cognitive Exploits',
      title: 'Psychological Triggers',
      imageUrl: STITCH_ASSETS.psychTriggers,
      imageAlt: 'Cognitive visualization illustrating social engineering pressure',
      fallbackIcon: 'psychology_alt',
      actionLabel: 'Pause & Call Direct Line',
      body:
        '92% of successful breaches leverage emotional coercion: sudden urgency (“15 minutes remaining”), fear of law enforcement, or fake prize rewards that bypass rational skepticism.',
    },
    {
      vector: '03. Rapid Containment',
      tag: 'Incident Handling',
      title: 'Safe Reporting Protocol',
      imageUrl: STITCH_ASSETS.safeReporting,
      imageAlt: 'Security operations response console showing containment workflow',
      fallbackIcon: 'shield_lock',
      actionLabel: 'Isolate & Rotate Keys',
      body:
        'Accidentally clicked a link? Immediately disconnect Wi-Fi/cellular, change passwords from an isolated device, monitor credit bureau logs, and forward SMS to 7726 (SPAM).',
    },
  ];

  return (
    <section className="w-full px-4 sm:px-8 lg:px-14 py-10 mx-auto max-w-[1360px] bg-surface-container-low/70 rounded-3xl mb-10 border border-outline-variant/20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
        <div className="max-w-2xl space-y-1.5">
          <div className="font-mono text-xs font-bold text-secondary tracking-wide">
            Tactical Intelligence
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-on-surface tracking-tight">
            Safety Awareness &amp; Threat Defense
          </h2>
          <p className="text-[15px] text-on-surface-variant">
            Master the psychological blueprints and structural anomalies modern
            cybercriminals exploit every day.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('safety-tips')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-lowest hover:bg-surface-container text-on-surface text-xs font-semibold shadow-sm border border-outline-variant/30 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          <span>Open Full Safety Playbook &amp; URL Inspector</span>
          <span className="material-symbols-outlined text-[16px] text-secondary">
            arrow_forward
          </span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card) => (
          <article
            key={card.vector}
            className="bg-surface-container-lowest rounded-2xl shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition-all group border border-outline-variant/25"
          >
            <div className="space-y-4">
              <div className="relative w-full h-44 rounded-xl overflow-hidden bg-gradient-to-br from-primary-container to-inverse-surface">
                {!failedImages[card.vector] ? (
                  <img
                    src={card.imageUrl}
                    alt={card.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [card.vector]: true }))
                    }
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-secondary-fixed">
                    <span className="material-symbols-outlined text-[48px]">
                      {card.fallbackIcon}
                    </span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-primary-container/85 via-primary-container/25 to-transparent flex items-end p-3">
                  <span className="font-mono text-xs text-on-primary bg-primary-container/80 px-2.5 py-1 rounded">
                    {card.tag}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="font-mono text-xs text-secondary font-bold">
                  {card.vector}
                </div>
                <h3 className="text-xl font-semibold text-on-surface">{card.title}</h3>
                <p className="text-[13px] text-on-surface-variant leading-relaxed">
                  {card.body}
                </p>
              </div>
            </div>

            <div className="pt-4">
              <button
                type="button"
                onClick={() => onNavigate('safety-tips')}
                className="w-full p-3 rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center justify-between text-on-surface transition-colors cursor-pointer"
              >
                <span className="font-mono text-xs text-on-surface-variant">
                  Defense Action:
                </span>
                <span className="text-[13px] font-semibold text-secondary">
                  {card.actionLabel}
                </span>
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
