import React, { useMemo, useState } from 'react';
import { NavPage } from '../types/safemsg';

interface SafetyTipsPageProps {
  onNavigate: (page: NavPage) => void;
}

type TipCategory = 'all' | 'url' | 'psychology' | 'financial' | 'containment';

interface PlaybookItem {
  id: string;
  category: Exclude<TipCategory, 'all'>;
  categoryLabel: string;
  title: string;
  summary: string;
  redFlags: string[];
  defenseAction: string;
}

const PLAYBOOKS: PlaybookItem[] = [
  {
    id: 'p1',
    category: 'url',
    categoryLabel: 'URL & Domain Forensics',
    title: 'Multi-Subdomain & Lookalike Spoofing',
    summary:
      'Attackers place trusted brand names at the left side of a URL (subdomain) while hosting the actual site on an unrelated root domain.',
    redFlags: [
      'Subdomains like chase.com.verify-login.io where the real root is verify-login.io',
      'Homoglyphs substituting capital "I" or numeral "1" for lowercase "l" (paypaI.com)',
      'URL shorteners (bit.ly, tinyurl) hiding the true landing page inside SMS alerts',
    ],
    defenseAction: 'Always inspect the final two segments immediately before the first single slash.',
  },
  {
    id: 'p2',
    category: 'psychology',
    categoryLabel: 'Behavioral Engineering',
    title: 'Artificial Urgency & Authority Coercion',
    summary:
      'High-pressure deadlines ("within 12 hours", "court summons", "permanent suspension") are engineered to trigger panic before verification.',
    redFlags: [
      'Threats of imminent account closure or legal warrants over small unpaid fees',
      'Executive requests insisting on secrecy ("keep this confidential")',
      'Claims that the sender is "in a meeting" and cannot verify over voice',
    ],
    defenseAction: 'Pause for 60 seconds and verify through an independent, known phone number.',
  },
  {
    id: 'p3',
    category: 'financial',
    categoryLabel: 'Financial & Toll Smishing',
    title: 'Micro-Fee & Payroll Diversion Lures',
    summary:
      'Low-dollar redelivery charges ($1.95) and fake unpaid tolls ($6.50) lower skepticism to harvest full credit card credentials and CVV codes.',
    redFlags: [
      'Unpaid toll or customs fee texts linking to .info, .top, or .xyz domains',
      'Requests to read back 6-digit SMS one-time passcodes over a support call',
      'Urgent HR or vendor requests to swap bank routing numbers via chat',
    ],
    defenseAction: 'Check delivery or toll status exclusively inside official carrier or state portals.',
  },
  {
    id: 'p4',
    category: 'containment',
    categoryLabel: 'Incident Response',
    title: 'Post-Click Rapid Containment Protocol',
    summary:
      'If you accidentally clicked a suspicious link or submitted credentials, swift isolation limits lateral account takeover.',
    redFlags: [
      'Unexpected MFA approval prompts you did not initiate',
      'Browser redirects to generic login forms asking for re-authentication',
      'Sudden password-reset emails for financial or primary cloud accounts',
    ],
    defenseAction: 'Disconnect network, rotate passwords from a clean device, and forward SMS to 7726.',
  },
];

const SHORTENER_DOMAINS = ['bit.ly', 'tinyurl.com', 't.co', 'rb.gy', 'ow.ly', 'is.gd'];
const HIGH_ABUSE_TLDS = ['info', 'top', 'xyz', 'click', 'buzz', 'club', 'loan'];

function inspectUrlStructure(rawInput: string) {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(normalized);
    const hostname = parsed.hostname.toLowerCase();
    const parts = hostname.split('.').filter(Boolean);
    const tld = parts.length > 1 ? parts[parts.length - 1] : '';
    const rootDomain = parts.length >= 2 ? parts.slice(-2).join('.') : hostname;
    const subdomain = parts.length > 2 ? parts.slice(0, -2).join('.') : '(none)';

    const findings: Array<{ severity: 'danger' | 'caution' | 'safe'; text: string }> = [];
    if (SHORTENER_DOMAINS.includes(rootDomain)) {
      findings.push({
        severity: 'danger',
        text: 'Known URL shortener obscures final destination domain.',
      });
    }
    if (HIGH_ABUSE_TLDS.includes(tld)) {
      findings.push({
        severity: 'caution',
        text: `Top-level domain .${tld} is frequently abused in smishing campaigns.`,
      });
    }
    if (subdomain !== '(none)' && (subdomain.includes('paypal') || subdomain.includes('chase') || subdomain.includes('bank') || subdomain.includes('login'))) {
      findings.push({
        severity: 'danger',
        text: `Brand or auth keyword ("${subdomain}") sits in subdomain, not root domain.`,
      });
    }
    if (trimmed.includes('paypaI') || trimmed.includes('xn--')) {
      findings.push({
        severity: 'danger',
        text: 'Potential homoglyph or Punycode lookalike character sequence detected.',
      });
    }
    if (parsed.protocol === 'http:') {
      findings.push({
        severity: 'caution',
        text: 'Unencrypted HTTP scheme (lacks TLS transport encryption).',
      });
    }
    if (findings.length === 0) {
      findings.push({
        severity: 'safe',
        text: 'No structural obfuscation or shortener anomalies found; still verify sender trust.',
      });
    }

    return {
      scheme: parsed.protocol.replace(':', '').toUpperCase(),
      subdomain,
      rootDomain,
      tld: `.${tld || 'unknown'}`,
      path: parsed.pathname + parsed.search,
      findings,
    };
  } catch {
    return { error: 'Enter a valid URL or domain such as https://chase.com.verify-access.io/login' };
  }
}

export const SafetyTipsPage: React.FC<SafetyTipsPageProps> = ({ onNavigate }) => {
  const [filter, setFilter] = useState<TipCategory>('all');
  const [urlInput, setUrlInput] = useState<string>(
    'https://chase.com.verify-access-session.io/login'
  );

  const filteredPlaybooks = useMemo(
    () =>
      filter === 'all'
        ? PLAYBOOKS
        : PLAYBOOKS.filter((item) => item.category === filter),
    [filter]
  );

  const inspected = useMemo(() => inspectUrlStructure(urlInput), [urlInput]);

  return (
    <div className="w-full max-w-[1360px] mx-auto px-4 sm:px-8 lg:px-14 py-10 space-y-10">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className="font-mono text-xs font-bold text-secondary">
            Safety Playbook &amp; Structural Forensics
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight">
            Threat Defense &amp; URL Inspection Guide
          </h1>
          <p className="text-[15px] text-on-surface-variant leading-relaxed">
            Learn how attackers disguise domains, exploit urgency heuristics, and how to
            dissect suspicious links safely without ever clicking them.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('message-scanner')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-container text-on-primary text-sm font-semibold hover:bg-inverse-surface transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          <span className="material-symbols-outlined text-[18px] text-secondary">
            terminal
          </span>
          <span>Open Message Scanner</span>
        </button>
      </div>

      {/* Interactive RFC 3986 URL Structure Inspector */}
      <section className="bg-surface-container-lowest rounded-2xl shadow-md p-6 border border-outline-variant/25 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-on-surface">
              Interactive URL Structure Inspector
            </h2>
            <p className="text-[13px] text-on-surface-variant">
              Paste any suspicious link safely as plain text to reveal its true registrable
              root domain and obfuscation cues.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              'https://chase.com.verify-access-session.io/login',
              'https://bit.ly/secure-verify-9021',
              'https://postal-tracking-reschedule.top/update',
            ].map((sampleUrl) => (
              <button
                key={sampleUrl}
                type="button"
                onClick={() => setUrlInput(sampleUrl)}
                className="px-2.5 py-1 rounded-lg bg-surface-container hover:bg-surface-container-high font-mono text-[11px] text-on-surface transition-colors cursor-pointer"
              >
                {sampleUrl.replace('https://', '').slice(0, 28)}…
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Paste URL to inspect (e.g. https://ezpass-pay-bill.info)"
            aria-label="URL to inspect"
            className="flex-1 rounded-xl bg-surface-container-low border border-outline-variant/40 px-4 py-3 font-mono text-xs sm:text-sm text-on-surface outline-none focus:border-secondary"
          />
        </div>

        {inspected && 'error' in inspected && (
          <div className="p-3 rounded-xl bg-error-container text-on-error-container text-xs font-medium">
            {inspected.error}
          </div>
        )}

        {inspected && !('error' in inspected) && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-xl bg-surface-container-low">
                <div className="font-mono text-[11px] text-on-surface-variant">Scheme</div>
                <div className="font-mono text-sm font-bold text-on-surface mt-1">
                  {inspected.scheme}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-surface-container-low">
                <div className="font-mono text-[11px] text-on-surface-variant">
                  Subdomain
                </div>
                <div className="font-mono text-sm font-bold text-on-surface mt-1 break-all">
                  {inspected.subdomain}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-secondary-container/35 border border-secondary/30">
                <div className="font-mono text-[11px] text-on-secondary-container font-semibold">
                  True Root Domain
                </div>
                <div className="font-mono text-sm font-bold text-on-surface mt-1 break-all">
                  {inspected.rootDomain}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-surface-container-low">
                <div className="font-mono text-[11px] text-on-surface-variant">TLD</div>
                <div className="font-mono text-sm font-bold text-on-surface mt-1">
                  {inspected.tld}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-2">
              {inspected.findings.map((finding, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl flex items-start gap-2.5 text-xs ${
                    finding.severity === 'danger'
                      ? 'bg-error-container/60 text-on-error-container'
                      : finding.severity === 'caution'
                      ? 'bg-amber-100 text-amber-900'
                      : 'bg-secondary-container/40 text-on-secondary-fixed'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px] shrink-0">
                    {finding.severity === 'danger'
                      ? 'dangerous'
                      : finding.severity === 'caution'
                      ? 'warning'
                      : 'check_circle'}
                  </span>
                  <span className="font-medium leading-relaxed">{finding.text}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'all', label: 'All Playbooks' },
          { id: 'url', label: 'URL Deception' },
          { id: 'psychology', label: 'Psychological Triggers' },
          { id: 'financial', label: 'Financial & Toll Scams' },
          { id: 'containment', label: 'Incident Containment' },
        ].map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as TipCategory)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-primary-container text-on-primary'
                  : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container border border-outline-variant/30'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Playbook Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredPlaybooks.map((item) => (
          <article
            key={item.id}
            className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm border border-outline-variant/25 flex flex-col justify-between space-y-5"
          >
            <div className="space-y-3">
              <div className="font-mono text-xs font-bold text-secondary">
                {item.categoryLabel}
              </div>
              <h3 className="text-xl font-bold text-on-surface">{item.title}</h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                {item.summary}
              </p>

              <div className="pt-2 space-y-2">
                <div className="font-mono text-[11px] uppercase tracking-wider text-on-surface font-bold">
                  Key Indicators
                </div>
                <ul className="space-y-2">
                  {item.redFlags.map((flag, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-[13px] text-on-surface-variant"
                    >
                      <span className="material-symbols-outlined text-error text-[17px] shrink-0 mt-0.5">
                        flag
                      </span>
                      <span>{flag}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-surface-container-low flex items-start gap-2.5">
              <span className="material-symbols-outlined text-secondary text-[18px] shrink-0 mt-0.5">
                verified_user
              </span>
              <div className="text-[13px] text-on-surface">
                <strong className="text-secondary">Defense Rule: </strong>
                {item.defenseAction}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
