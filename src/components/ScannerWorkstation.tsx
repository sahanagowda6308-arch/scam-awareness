import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SAMPLE_PAYLOADS } from '../data/safemsgData';
import { SamplePayload, ScanVerdict } from '../types/safemsg';

interface ScannerWorkstationProps {
  currentVerdict: ScanVerdict;
  onScanComplete: (verdict: ScanVerdict) => void;
  onSelectSampleVerdict: (verdict: ScanVerdict) => void;
  onReportVerdict: (verdict: ScanVerdict) => void;
}

const CHANNELS = ['SMS / Text', 'Email', 'WhatsApp / Chat', 'Social DM'];

export const ScannerWorkstation: React.FC<ScannerWorkstationProps> = ({
  currentVerdict,
  onScanComplete,
  onSelectSampleVerdict,
  onReportVerdict,
}) => {
  const [payloadText, setPayloadText] = useState<string>(currentVerdict.messagePreview);
  const [channel, setChannel] = useState<string>(currentVerdict.channel || 'SMS / Text');
  const [sender, setSender] = useState<string>(currentVerdict.sender || '');
  const [subject, setSubject] = useState<string>(currentVerdict.subject || '');

  useEffect(() => {
    setPayloadText(currentVerdict.messagePreview);
    setChannel(currentVerdict.channel || 'SMS / Text');
    setSender(currentVerdict.sender || '');
    setSubject(currentVerdict.subject || '');
  }, [currentVerdict.id, currentVerdict.messagePreview, currentVerdict.channel, currentVerdict.sender, currentVerdict.subject]);
  const [showMetadata, setShowMetadata] = useState<boolean>(false);

  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [screenshotBase64, setScreenshotBase64] = useState<string | null>(null);
  const [screenshotMime, setScreenshotMime] = useState<string>('image/png');
  const [screenshotName, setScreenshotName] = useState<string>('');

  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const liveExtractedUrls = useMemo(() => {
    const matches = payloadText.match(/https?:\/\/[^\s"'<>]+|(?:[a-zA-Z0-9-]+\.)+(?:com|net|org|io|info|top|xyz|co|gov|edu)(?:\/[^\s"'<>]*)?/gi);
    return matches ? Array.from(new Set(matches)) : [];
  }, [payloadText]);

  const handleLoadSample = (sample: SamplePayload) => {
    setPayloadText(sample.text);
    setChannel(sample.channel);
    setSender(sample.sender);
    setSubject(sample.subject);
    setScreenshotPreview(null);
    setScreenshotBase64(null);
    setScreenshotName('');
    setScanError(null);
    onSelectSampleVerdict(sample.verdict);
  };

  const handleClear = () => {
    setPayloadText('');
    setSender('');
    setSubject('');
    setScreenshotPreview(null);
    setScreenshotBase64(null);
    setScreenshotName('');
    setScanError(null);
    textareaRef.current?.focus();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setScanError('Please select a valid PNG, JPG, or WebP screenshot image.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setScanError('Screenshot file size must be under 5 MB.');
      return;
    }

    setScanError(null);
    setScreenshotName(file.name);
    setScreenshotMime(file.type || 'image/png');

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setScreenshotPreview(result);
      const base64Part = result.split(',')[1] || '';
      setScreenshotBase64(base64Part);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleScanMessage = async () => {
    const trimmed = payloadText.trim();
    if (!trimmed && !screenshotBase64) {
      setScanError('Paste a message payload or upload a screenshot before scanning.');
      textareaRef.current?.focus();
      return;
    }

    setIsScanning(true);
    setScanError(null);
    const startTime = performance.now();

    try {
      const response = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messageText: trimmed,
          channel,
          sender: sender.trim(),
          subject: subject.trim(),
          imageBase64: screenshotBase64 || '',
          imageMimeType: screenshotMime,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || `Scan request failed (${response.status})`);
      }

      const elapsed = Math.round(performance.now() - startTime);
      const randomCode = Math.floor(10000 + Math.random() * 89999);
      const newVerdict: ScanVerdict = {
        id: `#SM-${randomCode}-AI`,
        timestamp: new Date().toISOString(),
        channel,
        sender: sender.trim() || undefined,
        subject: subject.trim() || undefined,
        messagePreview:
          trimmed || data.extractedText || `Screenshot inspection (${screenshotName})`,
        riskScore: data.riskScore,
        riskLevel: data.riskLevel,
        threatLabel: data.threatLabel,
        threatVector: data.threatVector,
        flaggedElements: Array.isArray(data.flaggedElements) ? data.flaggedElements : [],
        heuristicSynthesis: data.heuristicSynthesis,
        defensiveProtocol: Array.isArray(data.defensiveProtocol) ? data.defensiveProtocol : [],
        extractedUrls: Array.isArray(data.extractedUrls) ? data.extractedUrls : [],
        extractedText: data.extractedText || undefined,
        latencyMs: elapsed,
      };

      onScanComplete(newVerdict);
    } catch (err: unknown) {
      setScanError(
        err instanceof Error
          ? err.message
          : 'Unable to reach the threat analysis service. Please try again.'
      );
    } finally {
      setIsScanning(false);
    }
  };

  const handleCopySummary = async () => {
    const lines = [
      `SafeMsg AI Forensic Verdict (${currentVerdict.id})`,
      `Risk Score: ${currentVerdict.riskScore}/100 (${currentVerdict.riskLevel})`,
      `Vector: ${currentVerdict.threatVector}`,
      `Summary: ${currentVerdict.heuristicSynthesis}`,
      `Recommended Actions:`,
      ...currentVerdict.defensiveProtocol.map((step) => `- ${step.title} ${step.detail}`),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 1800);
    } catch {
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 1800);
    }
  };

  // Visual theme tokens per risk level
  const isHigh = currentVerdict.riskLevel === 'HIGH';
  const isMedium = currentVerdict.riskLevel === 'MEDIUM';

  const topBannerColor = isHigh
    ? 'bg-error'
    : isMedium
    ? 'bg-amber-600'
    : 'bg-secondary';

  const badgeClasses = isHigh
    ? 'bg-error-container text-error'
    : isMedium
    ? 'bg-amber-100 text-amber-800'
    : 'bg-secondary-container text-on-secondary-container';

  const scoreBoxClasses = isHigh
    ? 'bg-error-container/35'
    : isMedium
    ? 'bg-amber-50 border border-amber-200/70'
    : 'bg-secondary-container/30';

  const scoreTextClasses = isHigh
    ? 'text-error'
    : isMedium
    ? 'text-amber-700'
    : 'text-secondary';

  const ringStrokeClass = isHigh
    ? 'stroke-error'
    : isMedium
    ? 'stroke-amber-600'
    : 'stroke-secondary';

  const circumference = 2 * Math.PI * 14; // r=14 => ~87.96
  const dashOffset = circumference * (1 - currentVerdict.riskScore / 100);

  return (
    <section className="w-full px-4 sm:px-8 lg:px-14 pb-12 mx-auto max-w-[1360px]">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT PANEL: Interactive Message Scanner Card (7 Columns) */}
        <div className="xl:col-span-7 bg-surface-container-lowest rounded-2xl shadow-md p-6 flex flex-col space-y-4 relative overflow-hidden border border-outline-variant/25">
          {/* Subtle Accent Header Bar */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-container via-secondary to-secondary-fixed" />

          {/* Card Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary shrink-0">
                <span className="material-symbols-outlined text-[24px]">terminal</span>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-on-surface tracking-tight">
                  Message Payload Scanner
                </h2>
                <p className="text-[13px] text-on-surface-variant">
                  Paste any suspicious SMS, email excerpt, or chat text below
                </p>
              </div>
            </div>
            <div className="text-xs font-mono text-secondary font-semibold px-3 py-1.5 rounded-lg bg-secondary-container/35">
              NLP &amp; Vision Ready
            </div>
          </div>

          {/* Quick Sample Payload Selectors */}
          <div className="flex flex-col space-y-1.5">
            <span className="font-mono text-xs text-on-surface-variant font-medium">
              Try a test payload:
            </span>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_PAYLOADS.map((sample) => {
                const isSelected = payloadText.trim() === sample.text.trim();
                const buttonTone =
                  sample.tone === 'error'
                    ? isSelected
                      ? 'bg-error-container text-on-error-container ring-1 ring-error/40'
                      : 'bg-error-container/60 hover:bg-error-container text-on-error-container'
                    : isSelected
                    ? 'bg-surface-container-high text-on-surface ring-1 ring-secondary/40'
                    : 'bg-surface-container hover:bg-surface-container-high text-on-surface';

                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleLoadSample(sample)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-xs transition-all cursor-pointer whitespace-nowrap shrink-0 ${buttonTone}`}
                  >
                    <span
                      className={`material-symbols-outlined text-[16px] ${
                        sample.tone === 'error'
                          ? 'text-error'
                          : sample.tone === 'secondary'
                          ? 'text-secondary'
                          : 'text-outline'
                      }`}
                    >
                      {sample.icon}
                    </span>
                    <span>{sample.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Textarea Input Area */}
          <div className="relative rounded-xl bg-surface-container-low p-3.5 focus-within:bg-surface-container-lowest focus-within:ring-1 focus-within:ring-secondary/40 transition-colors border border-outline-variant/25">
            <div className="flex items-center justify-between pb-2 px-1">
              <span className="font-mono text-xs text-on-surface-variant flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[14px]">code</span>
                <span>Raw Input Buffer</span>
              </span>
              <span className="font-mono text-xs text-secondary font-semibold tabular-nums">
                {payloadText.length.toLocaleString()} / 4,000 Chars
              </span>
            </div>

            <textarea
              ref={textareaRef}
              value={payloadText}
              onChange={(e) => setPayloadText(e.target.value.slice(0, 4000))}
              placeholder="Paste incoming message, SMS body, or suspicious text snippet here..."
              rows={6}
              aria-label="Message payload input"
              className="w-full bg-transparent resize-y font-mono text-[13px] leading-relaxed text-on-surface outline-none placeholder:text-outline-variant selection:bg-secondary-fixed selection:text-on-secondary-fixed"
            />

            {/* Optional Screenshot Attachment Preview */}
            {screenshotPreview && (
              <div className="mt-3 p-2.5 rounded-lg bg-surface-container flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={screenshotPreview}
                    alt="Uploaded message screenshot preview"
                    className="h-12 w-12 object-cover rounded border border-outline-variant/40 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-on-surface truncate">
                      {screenshotName}
                    </div>
                    <div className="font-mono text-[11px] text-secondary">
                      Attached for OCR &amp; visual phishing inspection
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setScreenshotPreview(null);
                    setScreenshotBase64(null);
                    setScreenshotName('');
                  }}
                  aria-label="Remove uploaded screenshot"
                  className="h-8 w-8 rounded-lg hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant cursor-pointer shrink-0"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 px-1">
              <div className="flex items-center gap-3 text-[11px] font-mono text-on-surface-variant">
                <span>Encoding: UTF-8</span>
                <span aria-hidden="true">·</span>
                <span>Channel: {channel}</span>
                {liveExtractedUrls.length > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-secondary font-medium tabular-nums">
                      {liveExtractedUrls.length} URL{liveExtractedUrls.length > 1 ? 's' : ''} detected
                    </span>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={handleClear}
                className="text-on-surface-variant hover:text-on-surface font-mono text-xs flex items-center gap-1 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[14px]">backspace</span>
                <span>Clear Text</span>
              </button>
            </div>
          </div>

          {/* Collapsible Metadata Drawer */}
          {showMetadata && (
            <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/30 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-on-surface">
                  Message Origin Metadata (Optional)
                </span>
                <span className="font-mono text-[11px] text-on-surface-variant">
                  Improves impersonation detection
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-on-surface-variant mb-1">
                    Channel
                  </label>
                  <select
                    value={channel}
                    onChange={(e) => setChannel(e.target.value)}
                    className="w-full rounded-lg bg-surface-container-lowest border border-outline-variant/50 px-2.5 py-2 text-xs text-on-surface outline-none focus:border-secondary"
                  >
                    {CHANNELS.map((ch) => (
                      <option key={ch} value={ch}>
                        {ch}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-mono text-on-surface-variant mb-1">
                    Sender / Phone / Email
                  </label>
                  <input
                    type="text"
                    value={sender}
                    onChange={(e) => setSender(e.target.value)}
                    placeholder="e.g. alerts@bank-verify.io"
                    className="w-full rounded-lg bg-surface-container-lowest border border-outline-variant/50 px-2.5 py-2 text-xs font-mono text-on-surface outline-none focus:border-secondary"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono text-on-surface-variant mb-1">
                    Subject / Header
                  </label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Urgent Verification"
                    className="w-full rounded-lg bg-surface-container-lowest border border-outline-variant/50 px-2.5 py-2 text-xs text-on-surface outline-none focus:border-secondary"
                  />
                </div>
              </div>
              {liveExtractedUrls.length > 0 && (
                <div className="pt-1">
                  <div className="text-[11px] font-mono text-on-surface-variant mb-1">
                    Parsed URLs in buffer:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {liveExtractedUrls.map((u) => (
                      <span
                        key={u}
                        className="font-mono text-[11px] px-2 py-0.5 rounded bg-surface-container text-on-surface break-all"
                      >
                        {u}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Error Notification Banner */}
          {scanError && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-error-container text-on-error-container text-xs font-medium flex items-start gap-2"
            >
              <span className="material-symbols-outlined text-[18px] text-error shrink-0">
                error
              </span>
              <span>{scanError}</span>
            </div>
          )}

          {/* Scanner Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface text-[13px] font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]">
                  add_photo_alternate
                </span>
                <span>Upload Screenshot</span>
              </button>

              <button
                type="button"
                onClick={() => setShowMetadata((prev) => !prev)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  showMetadata
                    ? 'bg-secondary-container/60 text-on-secondary-container font-semibold'
                    : 'bg-surface-container-low hover:bg-surface-container text-on-surface-variant'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">rule</span>
                <span>Parse Metadata</span>
              </button>
            </div>

            {/* Primary Scan Trigger Button */}
            <button
              type="button"
              onClick={handleScanMessage}
              disabled={isScanning}
              className="relative group flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary-container text-on-primary text-[15px] font-bold shadow-md hover:bg-inverse-surface transition-all active:scale-95 disabled:opacity-70 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span
                className={`material-symbols-outlined text-secondary text-[20px] ${
                  isScanning ? 'animate-spin' : ''
                }`}
              >
                {isScanning ? 'progress_activity' : 'security_update_good'}
              </span>
              <span>{isScanning ? 'Analyzing Vectors...' : 'Scan Message'}</span>
            </button>
          </div>

          {/* Heuristics Summary Strip */}
          <div className="pt-1">
            <div className="p-3.5 rounded-xl bg-surface-container-low flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-secondary text-[20px]">
                  troubleshoot
                </span>
                <div>
                  <div className="text-[13px] font-semibold text-on-surface">
                    Auto-Correlation Engine Engaged
                  </div>
                  <div className="font-mono text-[11px] text-on-surface-variant">
                    Cross-referencing URL deception, urgency heuristics &amp; impersonation cues
                  </div>
                </div>
              </div>
              {currentVerdict.latencyMs !== undefined && (
                <span className="font-mono text-xs text-secondary font-semibold tabular-nums">
                  {currentVerdict.latencyMs}ms scan
                </span>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: In-Depth AI Detection Result Dossier (5 Columns) */}
        <div className="xl:col-span-5 flex flex-col space-y-4">
          {/* Core Threat Card */}
          <div className="bg-surface-container-lowest rounded-2xl shadow-md p-6 relative overflow-hidden border border-outline-variant/25">
            {/* Top Risk Accent Bar */}
            <div className={`absolute top-0 left-0 right-0 h-1 ${topBannerColor}`} />

            <div className="flex items-center justify-between gap-2 mb-4 pt-1">
              <span
                className={`px-3 py-1 rounded-lg text-[11px] font-bold tracking-wider uppercase inline-flex items-center gap-1.5 ${badgeClasses}`}
              >
                <span className="material-symbols-outlined text-[15px] material-symbols-filled">
                  {isHigh ? 'dangerous' : isMedium ? 'warning' : 'verified'}
                </span>
                <span>{currentVerdict.threatLabel}</span>
              </span>
              <span className="font-mono text-xs text-on-surface-variant tabular-nums">
                ID: {currentVerdict.id}
              </span>
            </div>

            {/* Score Gauge and Metric Display */}
            <div
              className={`flex items-center justify-between p-4 rounded-xl mb-4 ${scoreBoxClasses}`}
            >
              <div className="flex flex-col">
                <span className="font-mono text-[11px] uppercase tracking-wider text-on-surface-variant">
                  Calculated Threat Index
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span
                    className={`text-5xl font-extrabold tracking-tight tabular-nums ${scoreTextClasses}`}
                  >
                    {currentVerdict.riskScore}
                  </span>
                  <span className="text-xl text-on-surface-variant font-bold tabular-nums">
                    / 100
                  </span>
                </div>
                <span className={`font-mono text-xs font-semibold ${scoreTextClasses}`}>
                  {isHigh
                    ? 'Critical Threat Probability'
                    : isMedium
                    ? 'Elevated Caution Recommended'
                    : 'Minimal Threat Indicators'}
                </span>
              </div>

              {/* Inline SVG Radial Meter */}
              <div className="relative w-20 h-20 flex items-center justify-center shrink-0">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <circle
                    className="stroke-surface-container"
                    cx="18"
                    cy="18"
                    fill="none"
                    r="14"
                    strokeWidth="3"
                  />
                  <circle
                    className={`${ringStrokeClass} transition-all duration-700 ease-out`}
                    cx="18"
                    cy="18"
                    fill="none"
                    r="14"
                    strokeDasharray={circumference.toFixed(2)}
                    strokeDashoffset={dashOffset.toFixed(2)}
                    strokeLinecap="round"
                    strokeWidth="3.5"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span
                    className={`material-symbols-outlined text-[26px] material-symbols-filled ${scoreTextClasses}`}
                  >
                    {isHigh ? 'shield_with_heart' : isMedium ? 'gpp_maybe' : 'verified_user'}
                  </span>
                </div>
              </div>
            </div>

            {/* Threat Category */}
            <div className="space-y-1 mb-4">
              <div className="font-mono text-[11px] uppercase tracking-wider text-on-surface-variant">
                Classified Threat Vector
              </div>
              <div className="text-lg font-bold text-on-surface leading-snug">
                {currentVerdict.threatVector}
              </div>
            </div>

            {/* Flagged Keywords & Triggers */}
            {currentVerdict.flaggedElements.length > 0 && (
              <div className="space-y-1.5 mb-4">
                <div className="font-mono text-[11px] uppercase tracking-wider text-on-surface-variant">
                  Flagged Suspicious Elements
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {currentVerdict.flaggedElements.map((item, idx) => (
                    <div
                      key={`${item.phrase}-${idx}`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-container font-mono text-xs text-on-surface"
                    >
                      <span
                        className={`font-bold ${
                          isHigh
                            ? 'text-error'
                            : isMedium
                            ? 'text-amber-700'
                            : 'text-secondary'
                        }`}
                      >
                        ‘{item.phrase}’
                      </span>
                      <span className="text-on-surface-variant text-[11px]">
                        ({item.reason})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Clear AI Forensic Explanation Box */}
            <div className="p-4 rounded-xl bg-surface-container-low mb-4 space-y-1.5">
              <div className="flex items-center gap-2 text-on-surface text-[13px] font-semibold">
                <span className="material-symbols-outlined text-secondary text-[18px]">
                  psychology
                </span>
                <span>Heuristic Threat Synthesis</span>
              </div>
              <p className="text-[13px] text-on-surface-variant leading-relaxed">
                {currentVerdict.heuristicSynthesis}
              </p>
            </div>

            {/* Actionable Safety Recommendations */}
            <div className="space-y-2 mb-5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-on-surface font-bold">
                Recommended Defensive Protocol
              </div>
              <ul className="space-y-2 text-[13px] text-on-surface-variant">
                {currentVerdict.defensiveProtocol.map((step, idx) => {
                  const iconName =
                    step.severity === 'danger'
                      ? idx === 0
                        ? 'do_not_disturb_on'
                        : 'no_accounts'
                      : step.severity === 'caution'
                      ? 'fact_check'
                      : 'verified_user';
                  const iconColor =
                    step.severity === 'danger'
                      ? 'text-error'
                      : step.severity === 'caution'
                      ? 'text-amber-600'
                      : 'text-secondary';

                  return (
                    <li key={idx} className="flex items-start gap-2">
                      <span
                        className={`material-symbols-outlined text-[18px] shrink-0 mt-0.5 ${iconColor}`}
                      >
                        {iconName}
                      </span>
                      <span>
                        <strong className="text-on-surface">{step.title}</strong>{' '}
                        {step.detail}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Action Buttons for Verdict */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onReportVerdict(currentVerdict)}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-error text-on-error text-[13px] font-bold shadow hover:bg-error/90 transition-all cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]">report</span>
                <span>Report to Scam Database</span>
              </button>
              <button
                type="button"
                onClick={handleCopySummary}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface text-[13px] font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-[18px] text-secondary">
                  {copiedSummary ? 'done' : 'content_copy'}
                </span>
                <span>{copiedSummary ? 'Copied Summary' : 'Copy Summary'}</span>
              </button>
            </div>
          </div>

          {/* Risk Level Reference System Card */}
          <div className="bg-surface-container-lowest rounded-2xl shadow-sm p-4 space-y-3 border border-outline-variant/25">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                Threat Scale Taxonomy
              </span>
              <span className="font-mono text-xs text-secondary font-medium">
                SafeMsg Global Index
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div
                className={`p-3 rounded-xl flex flex-col space-y-1 transition-all ${
                  currentVerdict.riskLevel === 'LOW'
                    ? 'bg-secondary-container/40 ring-1 ring-secondary/40'
                    : 'bg-surface-container-low'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-secondary tabular-nums">
                    0 - 30
                  </span>
                  <span className="material-symbols-outlined text-secondary text-[16px]">
                    check_circle
                  </span>
                </div>
                <span className="text-[13px] font-bold text-on-surface">Low Risk</span>
                <span className="font-mono text-[11px] text-on-surface-variant">
                  Authenticated &amp; safe tone
                </span>
              </div>

              <div
                className={`p-3 rounded-xl flex flex-col space-y-1 transition-all ${
                  currentVerdict.riskLevel === 'MEDIUM'
                    ? 'bg-amber-100/80 ring-1 ring-amber-500/40'
                    : 'bg-surface-container-low'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-amber-700 tabular-nums">
                    31 - 70
                  </span>
                  <span className="material-symbols-outlined text-amber-600 text-[16px]">
                    info
                  </span>
                </div>
                <span className="text-[13px] font-bold text-on-surface">Medium Risk</span>
                <span className="font-mono text-[11px] text-on-surface-variant">
                  Suspicious links, caution
                </span>
              </div>

              <div
                className={`p-3 rounded-xl flex flex-col space-y-1 transition-all ${
                  currentVerdict.riskLevel === 'HIGH'
                    ? 'bg-error-container/70 ring-1 ring-error/40'
                    : 'bg-surface-container-low'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-error tabular-nums">
                    71 - 100
                  </span>
                  <span className="material-symbols-outlined text-error text-[16px]">
                    dangerous
                  </span>
                </div>
                <span className="text-[13px] font-bold text-on-error-container">
                  High Risk
                </span>
                <span className="font-mono text-[11px] text-on-error-container">
                  Immediate lockout / fraud
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
