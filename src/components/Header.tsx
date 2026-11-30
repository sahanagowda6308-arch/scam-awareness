import React, { useState } from 'react';
import { NavPage } from '../types/safemsg';
import { STITCH_ASSETS } from '../data/safemsgData';

interface HeaderProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
  historyCount: number;
}

const NAV_ITEMS: Array<{ id: NavPage; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'message-scanner', label: 'Message Scanner' },
  { id: 'safety-tips', label: 'Safety Tips' },
  { id: 'awareness-quiz', label: 'Awareness Quiz' },
  { id: 'detection-history', label: 'Detection History' },
  { id: 'about', label: 'About' },
];

export const Header: React.FC<HeaderProps> = ({
  activePage,
  onNavigate,
  historyCount,
}) => {
  const [logoError, setLogoError] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelect = (page: NavPage) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 w-full z-50 bg-surface-container-lowest/95 backdrop-blur-xl border-b border-outline-variant/30 shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="h-20 w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Mark */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary cursor-pointer"
        >
          {!logoError ? (
            <img
              src={STITCH_ASSETS.logo}
              alt="SafeMsg AI Shield Logo"
              referrerPolicy="no-referrer"
              onError={() => setLogoError(true)}
              className="h-9 w-9 object-contain rounded-lg"
            />
          ) : (
            <div className="h-9 w-9 rounded-lg bg-primary-container text-secondary flex items-center justify-center">
              <span className="material-symbols-outlined text-[22px] material-symbols-filled">
                shield_lock
              </span>
            </div>
          )}
          <span className="text-xl font-bold text-on-surface tracking-tight leading-none whitespace-nowrap">
            SafeMsg AI
          </span>
        </button>

        {/* Zone 2: Primary Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden xl:flex items-center gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`px-4 py-2 text-[13px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary ${
                  isActive
                    ? 'bg-surface-container text-on-surface font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low font-medium'
                }`}
              >
                {item.label}
                {item.id === 'detection-history' && historyCount > 0 && (
                  <span className="ml-1.5 font-mono text-[11px] text-secondary tabular-nums">
                    ({historyCount})
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect('report-scam')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-[13px] font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary shadow-[0_1px_4px_rgba(0,0,0,0.08)] ${
              activePage === 'report-scam'
                ? 'bg-error text-on-error'
                : 'bg-primary-container text-on-primary hover:bg-inverse-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[18px] text-on-tertiary-container">
              flag
            </span>
            <span>Report Scam</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="xl:hidden inline-flex items-center justify-center h-11 w-11 rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[22px]">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-outline-variant/30 bg-surface-container-lowest px-4 py-3 space-y-1 shadow-lg">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-sm transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-surface-container text-on-surface font-semibold'
                    : 'text-on-surface-variant hover:bg-surface-container-low'
                }`}
              >
                <span>{item.label}</span>
                {item.id === 'detection-history' && (
                  <span className="font-mono text-xs text-secondary tabular-nums">
                    {historyCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
