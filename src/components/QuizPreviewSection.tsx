import React, { useState } from 'react';
import { QUIZ_QUESTIONS } from '../data/safemsgData';
import { NavPage, TeamDefender } from '../types/safemsg';

interface QuizPreviewSectionProps {
  roster: TeamDefender[];
  onNavigate: (page: NavPage) => void;
}

export const QuizPreviewSection: React.FC<QuizPreviewSectionProps> = ({
  roster,
  onNavigate,
}) => {
  const previewQuestion = QUIZ_QUESTIONS[0];
  const [selectedOptionId, setSelectedOptionId] = useState<string>('b');

  const selectedOption = previewQuestion.options.find(
    (opt) => opt.id === selectedOptionId
  );

  return (
    <section className="w-full px-4 sm:px-8 lg:px-14 pb-12 mx-auto max-w-[1360px]">
      <div className="bg-gradient-to-br from-primary-container to-inverse-surface rounded-3xl text-on-primary p-6 md:p-10 shadow-xl relative overflow-hidden">
        <div className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-secondary/20 blur-3xl pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          {/* Left Info & Interactive Preview (7 Columns) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
              <span className="px-3 py-1 rounded-lg bg-secondary text-on-secondary font-bold">
                Weekly Quiz #14
              </span>
              <span className="flex items-center gap-1 text-secondary-fixed tabular-nums">
                <span className="material-symbols-outlined text-[16px]">stars</span>
                <span>+{previewQuestion.points} Safety Points</span>
              </span>
            </div>

            <div className="space-y-1.5">
              <h2 className="text-2xl sm:text-3xl font-bold text-on-primary tracking-tight">
                Test Your Scam Spotting Reflexes
              </h2>
              <p className="text-[15px] text-primary-fixed-dim max-w-xl leading-relaxed">
                Cyber resilience is a daily habit. Review simulated threat payloads
                vetted by security analysts to sharpen your instinct before attackers
                target you.
              </p>
            </div>

            {/* Scenario Preview Box */}
            <div className="p-4 rounded-2xl bg-surface-container-lowest/10 backdrop-blur-md space-y-3 border border-white/10">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-secondary-fixed font-semibold">
                  Scenario Preview
                </span>
                <span className="text-primary-fixed-dim">
                  Difficulty: {previewQuestion.difficulty}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-primary-container/85 text-on-primary font-mono text-[13px] leading-relaxed">
                “Notice from toll enforcement: You have an unpaid toll of $6.50. Settle
                balance today at{' '}
                <span className="text-secondary-fixed underline">
                  ezpass-pay-bill.info
                </span>{' '}
                to avoid court summons.”
              </div>

              <div className="space-y-2 pt-1">
                {previewQuestion.options.map((opt) => {
                  const isSelected = selectedOptionId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedOptionId(opt.id)}
                      className={`w-full p-3 rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? opt.isCorrect
                            ? 'ring-2 ring-secondary bg-secondary/20'
                            : 'ring-2 ring-tertiary-fixed-dim bg-error/25'
                          : 'bg-surface-container-lowest/5 hover:bg-surface-container-lowest/15'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center font-mono text-xs font-bold shrink-0 ${
                            isSelected
                              ? opt.isCorrect
                                ? 'bg-secondary text-on-secondary'
                                : 'bg-error text-on-error'
                              : 'bg-surface-container-lowest/20 text-on-primary'
                          }`}
                        >
                          {opt.letter}
                        </span>
                        <span className="text-[13px] text-on-primary font-medium">
                          {opt.label}
                        </span>
                      </div>

                      {isSelected ? (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase ${
                              opt.isCorrect
                                ? 'bg-secondary text-on-secondary'
                                : 'bg-error text-on-error'
                            }`}
                          >
                            {opt.isCorrect ? 'Correct Choice' : 'Risky Choice'}
                          </span>
                          <span
                            className={`material-symbols-outlined text-[20px] material-symbols-filled ${
                              opt.isCorrect ? 'text-secondary' : 'text-tertiary-fixed-dim'
                            }`}
                          >
                            {opt.isCorrect ? 'check_circle' : 'cancel'}
                          </span>
                        </div>
                      ) : (
                        <span className="material-symbols-outlined text-outline-variant text-[18px] shrink-0">
                          radio_button_unchecked
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOption && (
                <div className="text-xs text-primary-fixed-dim pt-1 leading-relaxed">
                  <strong className="text-secondary-fixed">Analyst Note: </strong>
                  {previewQuestion.explanation}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('awareness-quiz')}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-secondary hover:bg-secondary-fixed hover:text-on-secondary-fixed text-on-secondary text-[15px] font-bold transition-all shadow-lg shadow-secondary/20 cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[20px]">
                  sports_score
                </span>
                <span>Start 3-Minute Awareness Quiz</span>
              </button>
              <span className="text-[13px] text-primary-fixed-dim">
                6 real-world scenarios · Average completion: 2m 45s
              </span>
            </div>
          </div>

          {/* Right Team Defense Roster (5 Columns) */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="bg-surface-container-lowest/10 backdrop-blur-md rounded-2xl p-6 space-y-4 border border-white/10">
              <div className="flex items-center justify-between">
                <span className="text-lg font-bold text-on-primary">
                  Team Defense Roster
                </span>
                <span className="font-mono text-xs text-secondary-fixed">
                  Cohort 2026
                </span>
              </div>

              <div className="space-y-2.5">
                {roster.slice(0, 4).map((member) => (
                  <div
                    key={member.name}
                    className={`flex items-center justify-between p-3 rounded-xl ${
                      member.isCurrentUser
                        ? 'bg-secondary/20 ring-1 ring-secondary-fixed/50'
                        : 'bg-surface-container-lowest/10'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-xs text-secondary-fixed font-bold tabular-nums">
                        {member.rank}
                      </span>
                      <div className="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-bold text-xs shrink-0">
                        {member.initials}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[13px] font-semibold text-on-primary truncate">
                          {member.name}
                        </div>
                        <div className="font-mono text-[11px] text-primary-fixed-dim tabular-nums">
                          Streak: {member.streak} Scenarios Safe
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-xs text-secondary-fixed font-bold tabular-nums shrink-0">
                      {member.points.toLocaleString()} pts
                    </span>
                  </div>
                ))}
              </div>

              <div className="p-3.5 rounded-xl bg-secondary/15 flex items-center gap-2.5 text-secondary-fixed">
                <span className="material-symbols-outlined text-[20px] shrink-0">
                  lightbulb
                </span>
                <span className="text-[13px] leading-snug">
                  Completing weekly drills lowers organization click-through phishing
                  rates by up to 74%.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
