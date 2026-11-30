import React, { useEffect, useState } from 'react';
import { ScamReport, ScanVerdict } from '../types/safemsg';

interface ReportScamPageProps {
  prefillVerdict: ScanVerdict | null;
  reports: ScamReport[];
  onSubmitReport: (report: Omit<ScamReport, 'id' | 'submittedAt' | 'status'>) => void;
}

const CATEGORIES = [
  'Bank / Account Impersonation',
  'Government / Toll Smishing',
  'Package Delivery Micro-Fee',
  'Executive / Payroll Fraud (BEC)',
  'Credential Harvesting / MFA Theft',
  'Tech Support / Prize Scam',
];

export const ReportScamPage: React.FC<ReportScamPageProps> = ({
  prefillVerdict,
  reports,
  onSubmitReport,
}) => {
  const [channel, setChannel] = useState<string>('SMS / Text');
  const [senderOrDomain, setSenderOrDomain] = useState<string>('');
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [excerpt, setExcerpt] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedBanner, setSubmittedBanner] = useState<boolean>(false);

  useEffect(() => {
    if (prefillVerdict) {
      setChannel(prefillVerdict.channel || 'SMS / Text');
      const extractedHost = prefillVerdict.extractedUrls?.[0]?.domain;
      setSenderOrDomain(prefillVerdict.sender || extractedHost || '');
      setExcerpt(prefillVerdict.messagePreview);
      setNotes(
        `Flagged by SafeMsg AI (${prefillVerdict.id}, Risk Index ${prefillVerdict.riskScore}/100): ${prefillVerdict.threatVector}`
      );
    }
  }, [prefillVerdict]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderOrDomain.trim() || !excerpt.trim()) {
      setFormError('Please provide both the sender/domain and the suspicious message excerpt.');
      return;
    }

    setFormError(null);
    onSubmitReport({
      channel,
      senderOrDomain: senderOrDomain.trim(),
      category,
      excerpt: excerpt.trim(),
      notes: notes.trim(),
    });

    setSenderOrDomain('');
    setExcerpt('');
    setNotes('');
    setSubmittedBanner(true);
    setTimeout(() => setSubmittedBanner(false), 4000);
  };

  return (
    <div className="w-full max-w-[1360px] mx-auto px-4 sm:px-8 lg:px-14 py-10 space-y-8">
      <div className="space-y-1.5 max-w-2xl">
        <div className="font-mono text-xs font-bold text-secondary">
          Community Threat Intelligence
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight">
          Report a Suspicious Scam or Domain
        </h1>
        <p className="text-[15px] text-on-surface-variant leading-relaxed">
          Log malicious senders, lookalike URLs, and phishing templates to strengthen
          organizational threat awareness and track recurring campaigns.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Submission Form (7 Cols) */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-surface-container-lowest rounded-2xl p-6 shadow-md border border-outline-variant/25 space-y-4"
        >
          <h2 className="text-xl font-bold text-on-surface">
            Threat Submission Form
          </h2>

          {submittedBanner && (
            <div className="p-3.5 rounded-xl bg-secondary-container/50 text-on-secondary-fixed text-xs font-semibold flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-secondary">
                check_circle
              </span>
              <span>
                Report logged to the Threat Ledger. Forward SMS spam to 7726 for carrier
                blocking.
              </span>
            </div>
          )}

          {formError && (
            <div className="p-3 rounded-xl bg-error-container text-on-error-container text-xs font-medium">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-xs text-on-surface-variant mb-1.5">
                Delivery Channel
              </label>
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant/40 px-3.5 py-2.5 text-sm text-on-surface outline-none focus:border-secondary"
              >
                <option value="SMS / Text">SMS / Text</option>
                <option value="Email">Email</option>
                <option value="WhatsApp / Chat">WhatsApp / Chat</option>
                <option value="Social DM">Social DM</option>
              </select>
            </div>

            <div>
              <label className="block font-mono text-xs text-on-surface-variant mb-1.5">
                Threat Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant/40 px-3.5 py-2.5 text-sm text-on-surface outline-none focus:border-secondary"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs text-on-surface-variant mb-1.5">
              Sender Phone, Email, or Suspicious Domain
            </label>
            <input
              type="text"
              value={senderOrDomain}
              onChange={(e) => setSenderOrDomain(e.target.value)}
              placeholder="e.g. ezpass-pay-bill.info or +1 (833) 555-0194"
              className="w-full rounded-xl bg-surface-container-low border border-outline-variant/40 px-3.5 py-2.5 font-mono text-xs sm:text-sm text-on-surface outline-none focus:border-secondary"
            />
          </div>

          <div>
            <label className="block font-mono text-xs text-on-surface-variant mb-1.5">
              Message Excerpt (Redact any personal account numbers)
            </label>
            <textarea
              rows={4}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Paste the deceptive message text here..."
              className="w-full rounded-xl bg-surface-container-low border border-outline-variant/40 p-3.5 font-mono text-xs sm:text-sm text-on-surface outline-none focus:border-secondary resize-y"
            />
          </div>

          <div>
            <label className="block font-mono text-xs text-on-surface-variant mb-1.5">
              Analyst / Context Notes (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any observations on links, impersonated brand, or timing"
              className="w-full rounded-xl bg-surface-container-low border border-outline-variant/40 px-3.5 py-2.5 text-sm text-on-surface outline-none focus:border-secondary"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-error hover:bg-error/90 text-on-error text-sm font-bold shadow transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">report</span>
              <span>Submit Threat Report</span>
            </button>
          </div>
        </form>

        {/* Threat Ledger (5 Cols) */}
        <div className="lg:col-span-5 bg-surface-container-lowest rounded-2xl p-6 shadow-sm border border-outline-variant/25 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-on-surface">
              Recent Threat Submissions
            </h2>
            <span className="font-mono text-xs text-secondary font-semibold tabular-nums">
              {reports.length} Logged
            </span>
          </div>

          <div className="space-y-3">
            {reports.map((rep) => (
              <div
                key={rep.id}
                className="p-4 rounded-xl bg-surface-container-low space-y-2 border border-outline-variant/20"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-mono">
                  <span className="font-bold text-on-surface">{rep.id}</span>
                  <span className="text-secondary font-semibold">{rep.status}</span>
                </div>
                <div className="text-sm font-bold text-on-surface break-all">
                  {rep.senderOrDomain}
                </div>
                <div className="text-xs text-on-surface-variant">
                  {rep.channel} · {rep.category}
                </div>
                <p className="font-mono text-[11px] text-on-surface-variant line-clamp-2">
                  {rep.excerpt}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
