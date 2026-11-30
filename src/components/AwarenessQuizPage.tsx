import React, { useState } from 'react';
import { QUIZ_QUESTIONS } from '../data/safemsgData';
import { NavPage, TeamDefender } from '../types/safemsg';

interface AwarenessQuizPageProps {
  roster: TeamDefender[];
  onQuizComplete: (earnedPoints: number, correctCount: number) => void;
  onNavigate: (page: NavPage) => void;
}

export const AwarenessQuizPage: React.FC<AwarenessQuizPageProps> = ({
  roster,
  onQuizComplete,
  onNavigate,
}) => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [finished, setFinished] = useState<boolean>(false);

  const currentQuestion = QUIZ_QUESTIONS[currentIndex];
  const selectedOptionId = answers[currentQuestion.id];
  const hasAnsweredCurrent = Boolean(selectedOptionId);

  const totalScore = QUIZ_QUESTIONS.reduce((sum, q) => {
    const chosen = q.options.find((o) => o.id === answers[q.id]);
    return sum + (chosen?.isCorrect ? q.points : 0);
  }, 0);

  const correctCount = QUIZ_QUESTIONS.filter((q) => {
    const chosen = q.options.find((o) => o.id === answers[q.id]);
    return chosen?.isCorrect;
  }).length;

  const handleChooseOption = (optionId: string) => {
    if (hasAnsweredCurrent) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionId }));
  };

  const handleNext = () => {
    if (currentIndex < QUIZ_QUESTIONS.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setFinished(true);
      onQuizComplete(totalScore, correctCount);
    }
  };

  const handleRestart = () => {
    setAnswers({});
    setCurrentIndex(0);
    setFinished(false);
  };

  return (
    <div className="w-full max-w-[1360px] mx-auto px-4 sm:px-8 lg:px-14 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="font-mono text-xs font-bold text-secondary">
            Weekly Cyber Resilience Drill
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight">
            Phishing &amp; Scam Awareness Quiz
          </h1>
          <p className="text-[15px] text-on-surface-variant max-w-2xl">
            Evaluate 6 realistic SMS, email, and executive chat scenarios. Immediate
            forensic commentary is revealed after every choice.
          </p>
        </div>

        <div className="flex items-center gap-4 bg-surface-container-lowest px-5 py-3 rounded-xl border border-outline-variant/25 shadow-sm">
          <div>
            <div className="font-mono text-[11px] text-on-surface-variant">
              Session Points
            </div>
            <div className="font-mono text-xl font-bold text-secondary tabular-nums">
              {totalScore} pts
            </div>
          </div>
          <div className="h-8 w-px bg-outline-variant/40" />
          <div>
            <div className="font-mono text-[11px] text-on-surface-variant">
              Progress
            </div>
            <div className="font-mono text-xl font-bold text-on-surface tabular-nums">
              {finished ? QUIZ_QUESTIONS.length : currentIndex + 1} /{' '}
              {QUIZ_QUESTIONS.length}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Quiz Card (8 Cols) */}
        <div className="lg:col-span-8">
          {!finished ? (
            <div className="bg-gradient-to-br from-primary-container to-inverse-surface rounded-3xl text-on-primary p-6 sm:p-8 shadow-xl space-y-6">
              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-secondary-fixed font-semibold tabular-nums">
                    Scenario {currentIndex + 1} of {QUIZ_QUESTIONS.length}
                  </span>
                  <span className="text-primary-fixed-dim">
                    {currentQuestion.difficulty} · +{currentQuestion.points} pts
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-secondary rounded-full transition-all duration-300"
                    style={{
                      width: `${((currentIndex + 1) / QUIZ_QUESTIONS.length) * 100}%`,
                    }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <h2 className="text-2xl font-bold text-on-primary">
                  {currentQuestion.title}
                </h2>
                <div className="font-mono text-xs text-primary-fixed-dim flex flex-wrap gap-3">
                  <span>Channel: {currentQuestion.channel}</span>
                  <span aria-hidden="true">·</span>
                  <span>Sender: {currentQuestion.sender}</span>
                </div>
              </div>

              {/* Message Payload Box */}
              <div className="p-4 rounded-2xl bg-primary-container/80 border border-white/10 font-mono text-[13px] leading-relaxed text-on-primary">
                “{currentQuestion.message}”
              </div>

              {/* Options */}
              <div className="space-y-2.5">
                {currentQuestion.options.map((opt) => {
                  const isSelected = selectedOptionId === opt.id;
                  const showResult = hasAnsweredCurrent;
                  let rowStyle =
                    'bg-surface-container-lowest/10 hover:bg-surface-container-lowest/20';

                  if (showResult) {
                    if (opt.isCorrect) {
                      rowStyle = 'ring-2 ring-secondary bg-secondary/25';
                    } else if (isSelected && !opt.isCorrect) {
                      rowStyle = 'ring-2 ring-tertiary-fixed-dim bg-error/30';
                    } else {
                      rowStyle = 'bg-surface-container-lowest/5 opacity-70';
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={hasAnsweredCurrent}
                      onClick={() => handleChooseOption(opt.id)}
                      className={`w-full p-4 rounded-xl flex items-center justify-between gap-3 text-left transition-all ${
                        hasAnsweredCurrent ? 'cursor-default' : 'cursor-pointer'
                      } ${rowStyle}`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-7 h-7 rounded-full flex items-center justify-center font-mono text-xs font-bold shrink-0 ${
                            showResult && opt.isCorrect
                              ? 'bg-secondary text-on-secondary'
                              : showResult && isSelected
                              ? 'bg-error text-on-error'
                              : 'bg-white/15 text-on-primary'
                          }`}
                        >
                          {opt.letter}
                        </span>
                        <span className="text-sm font-medium text-on-primary">
                          {opt.label}
                        </span>
                      </div>

                      {showResult && (opt.isCorrect || isSelected) && (
                        <span
                          className={`material-symbols-outlined text-[20px] material-symbols-filled shrink-0 ${
                            opt.isCorrect ? 'text-secondary' : 'text-tertiary-fixed-dim'
                          }`}
                        >
                          {opt.isCorrect ? 'check_circle' : 'cancel'}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Explanation & Next Button */}
              {hasAnsweredCurrent && (
                <div className="p-4 rounded-2xl bg-white/10 border border-white/15 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-secondary-fixed">
                      Forensic Explanation · {currentQuestion.tacticTag}
                    </span>
                  </div>
                  <p className="text-sm text-primary-fixed leading-relaxed">
                    {currentQuestion.explanation}
                  </p>
                  <div className="pt-1 flex justify-end">
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-secondary hover:bg-secondary-fixed hover:text-on-secondary-fixed text-on-secondary text-sm font-bold transition-colors cursor-pointer"
                    >
                      <span>
                        {currentIndex < QUIZ_QUESTIONS.length - 1
                          ? 'Next Scenario'
                          : 'Finish & Save Score'}
                      </span>
                      <span className="material-symbols-outlined text-[18px]">
                        arrow_forward
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-surface-container-lowest rounded-3xl p-8 shadow-md border border-outline-variant/25 space-y-6">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-2xl bg-secondary-container text-on-secondary-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[32px] material-symbols-filled">
                    workspace_premium
                  </span>
                </div>
                <div>
                  <div className="font-mono text-xs font-bold text-secondary">
                    Drill Complete
                  </div>
                  <h2 className="text-2xl font-extrabold text-on-surface">
                    You scored {totalScore} points ({correctCount} of{' '}
                    {QUIZ_QUESTIONS.length} accurate)
                  </h2>
                </div>
              </div>

              <p className="text-sm text-on-surface-variant leading-relaxed">
                Your session score has been added to the Team Defense Roster. Continue
                practicing with live message scans or review domain spoofing techniques in
                the Safety Tips playbook.
              </p>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="px-5 py-2.5 rounded-xl bg-primary-container text-on-primary text-sm font-semibold hover:bg-inverse-surface transition-colors cursor-pointer"
                >
                  Retake Drill
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('message-scanner')}
                  className="px-5 py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface text-sm font-semibold transition-colors cursor-pointer"
                >
                  Scan a Real Message
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Team Defense Roster Sidebar (4 Cols) */}
        <div className="lg:col-span-4 bg-surface-container-lowest rounded-2xl p-6 shadow-sm border border-outline-variant/25 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-on-surface">Team Defense Roster</h3>
            <span className="font-mono text-xs text-secondary font-semibold">
              Cohort 2026
            </span>
          </div>

          <div className="space-y-2.5">
            {roster.map((member) => (
              <div
                key={member.name}
                className={`flex items-center justify-between p-3 rounded-xl ${
                  member.isCurrentUser
                    ? 'bg-secondary-container/40 ring-1 ring-secondary/40'
                    : 'bg-surface-container-low'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono text-xs font-bold text-secondary tabular-nums">
                    {member.rank}
                  </span>
                  <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary flex items-center justify-center font-bold text-xs shrink-0">
                    {member.initials}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-on-surface truncate">
                      {member.name}
                    </div>
                    <div className="font-mono text-[11px] text-on-surface-variant tabular-nums">
                      Streak: {member.streak} Safe
                    </div>
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-secondary tabular-nums shrink-0">
                  {member.points.toLocaleString()} pts
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
