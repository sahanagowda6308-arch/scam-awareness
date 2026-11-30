import React, { useMemo, useState } from 'react';
import { NavPage, RiskLevel, ScanVerdict } from '../types/safemsg';

interface DetectionHistoryPageProps {
  history: ScanVerdict[];
  onInspectInScanner: (verdict: ScanVerdict) => void;
  onDeleteRecord: (id: string) => void;
  onClearHistory: () => void;
  onNavigate: (page: NavPage) => void;
}

export const DetectionHistoryPage: React.FC<DetectionHistoryPageProps> = ({
  history,
  onInspectInScanner,
  onDeleteRecord,
  onClearHistory,
  onNavigate,
}) => {
  const [riskFilter, setRiskFilter] = useState<'ALL' | RiskLevel>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedVerdict, setSelectedVerdict] = useState<ScanVerdict | null>(null);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return history.filter((item) => {
      const matchesRisk = riskFilter === 'ALL' || item.riskLevel === riskFilter;
      const matchesQuery =
        !q ||
        item.id.toLowerCase().includes(q) ||
        item.threatVector.toLowerCase().includes(q) ||
        item.messagePreview.toLowerCase().includes(q) ||
        (item.sender && item.sender.toLowerCase().includes(q));
      return matchesRisk && matchesQuery;
    });
  }, [history, riskFilter, searchQuery]);

  const counts = useMemo(
    () => ({
      ALL: history.length,
      HIGH: history.filter((h) => h.riskLevel === 'HIGH').length,
      MEDIUM: history.filter((h) => h.riskLevel === 'MEDIUM').length,
      LOW: history.filter((h) => h.riskLevel === 'LOW').length,
    }),
    [history]
  );

  const handleExportCsv = () => {
    const headers = ['ID', 'Timestamp', 'Channel', 'RiskLevel', 'RiskScore', 'ThreatVector', 'MessagePreview'];
    const rows = filteredRecords.map((r) => [
      r.id,
      r.timestamp,
      r.channel,
      r.riskLevel,
      String(r.riskScore),
      `"${r.threatVector.replace(/"/g, '""')}"`,
      `"${r.messagePreview.replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'safemsg-detection-history.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full max-w-[1360px] mx-auto px-4 sm:px-8 lg:px-14 py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="font-mono text-xs font-bold text-secondary">
            Local Session Telemetry
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight">
            Detection History &amp; Audit Log
          </h1>
          <p className="text-[15px] text-on-surface-variant max-w-2xl">
            Review previous threat scans, inspect flagged phrases, or reload any payload
            into the workstation for deeper verification.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredRecords.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface text-xs font-semibold disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            <span>Download CSV</span>
          </button>
          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-error-container/60 hover:bg-error-container text-on-error-container text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">delete_sweep</span>
              <span>Clear Log</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface-container-lowest p-4 rounded-2xl border border-outline-variant/25 shadow-sm">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'ALL', label: `All (${counts.ALL})` },
              { id: 'HIGH', label: `High Risk (${counts.HIGH})` },
              { id: 'MEDIUM', label: `Medium Risk (${counts.MEDIUM})` },
              { id: 'LOW', label: `Low Risk (${counts.LOW})` },
            ] as const
          ).map((tab) => {
            const active = riskFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRiskFilter(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer tabular-nums whitespace-nowrap ${
                  active
                    ? 'bg-primary-container text-on-primary'
                    : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-80">
          <span className="material-symbols-outlined text-[18px] text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ID, vector, or message text..."
            aria-label="Search detection history"
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/40 text-xs text-on-surface outline-none focus:border-secondary"
          />
        </div>
      </div>

      {/* Data Table / Empty State */}
      {filteredRecords.length === 0 ? (
        <div className="bg-surface-container-lowest rounded-2xl p-12 text-center border border-outline-variant/25 space-y-4">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-surface-container flex items-center justify-center text-secondary">
            <span className="material-symbols-outlined text-[28px]">history</span>
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-on-surface">No matching scan records</h2>
            <p className="text-sm text-on-surface-variant max-w-md mx-auto">
              Run a message or screenshot scan in the Message Scanner to populate your
              audit history.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('message-scanner')}
            className="px-5 py-2.5 rounded-xl bg-primary-container text-on-primary text-sm font-semibold hover:bg-inverse-surface transition-colors cursor-pointer"
          >
            Scan First Message
          </button>
        </div>
      ) : (
        <div className="bg-surface-container-lowest rounded-2xl shadow-sm border border-outline-variant/25 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant/30 bg-surface-container-low/70 font-mono text-[11px] uppercase tracking-wider text-on-surface-variant">
                  <th className="py-3.5 px-4">Scan ID</th>
                  <th className="py-3.5 px-4">Risk Verdict</th>
                  <th className="py-3.5 px-4 text-right">Index</th>
                  <th className="py-3.5 px-4">Channel</th>
                  <th className="py-3.5 px-4">Classified Vector &amp; Excerpt</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/20 text-[13px]">
                {filteredRecords.map((record) => {
                  const isHigh = record.riskLevel === 'HIGH';
                  const isMed = record.riskLevel === 'MEDIUM';
                  return (
                    <tr
                      key={record.id}
                      onClick={() => setSelectedVerdict(record)}
                      className="hover:bg-surface-container-low/60 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-4 font-mono text-xs text-on-surface-variant whitespace-nowrap tabular-nums">
                        {record.id}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-mono text-[11px] font-bold ${
                            isHigh
                              ? 'bg-error-container text-error'
                              : isMed
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-secondary-container text-on-secondary-container'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[14px]">
                            {isHigh ? 'dangerous' : isMed ? 'warning' : 'verified'}
                          </span>
                          <span>{record.riskLevel}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold tabular-nums whitespace-nowrap text-on-surface">
                        {record.riskScore}/100
                      </td>
                      <td className="py-3.5 px-4 text-xs text-on-surface-variant whitespace-nowrap">
                        {record.channel}
                      </td>
                      <td className="py-3.5 px-4 max-w-md">
                        <div className="font-semibold text-on-surface truncate">
                          {record.threatVector}
                        </div>
                        <div className="text-xs text-on-surface-variant truncate">
                          {record.messagePreview}
                        </div>
                      </td>
                      <td
                        className="py-3.5 px-4 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onInspectInScanner(record)}
                            title="Load into Scanner"
                            className="px-2.5 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-xs font-semibold text-on-surface cursor-pointer"
                          >
                            Inspect
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteRecord(record.id)}
                            aria-label={`Delete scan ${record.id}`}
                            className="p-1.5 rounded-lg text-on-surface-variant hover:text-error hover:bg-error-container/50 cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[18px]">
                              delete
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detailed Verdict Modal */}
      {selectedVerdict && (
        <div
          className="fixed inset-0 z-50 bg-primary-container/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedVerdict(null)}
        >
          <div
            className="bg-surface-container-lowest rounded-2xl shadow-xl max-w-2xl w-full p-6 space-y-4 border border-outline-variant/40 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-mono text-xs text-on-surface-variant">
                  {selectedVerdict.id} · {selectedVerdict.channel}
                </div>
                <h3 className="text-xl font-bold text-on-surface">
                  {selectedVerdict.threatVector}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedVerdict(null)}
                aria-label="Close details"
                className="h-9 w-9 rounded-lg bg-surface-container-low hover:bg-surface-container flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-surface-container-low font-mono text-xs text-on-surface leading-relaxed">
              {selectedVerdict.messagePreview}
            </div>

            <div className="space-y-1.5">
              <div className="font-mono text-xs font-bold text-secondary">
                Heuristic Threat Synthesis (Score: {selectedVerdict.riskScore}/100)
              </div>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                {selectedVerdict.heuristicSynthesis}
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  onInspectInScanner(selectedVerdict);
                  setSelectedVerdict(null);
                }}
                className="px-4 py-2 rounded-xl bg-primary-container text-on-primary text-xs font-semibold hover:bg-inverse-surface cursor-pointer"
              >
                Open in Workstation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
