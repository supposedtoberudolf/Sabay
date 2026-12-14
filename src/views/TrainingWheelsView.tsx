import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { useSabay } from '../context/SabayContext';
import { ProblemId } from '../types/sabay';

export function TrainingWheelsView() {
  const {
    stemProblems,
    trainingSessions,
    submitTrainingAttempt,
    flagProblemForStuckBoard,
    resetProblemSession,
    setHighlightedPostId,
    setActiveView,
  } = useSabay();

  const [selectedProblemId, setSelectedProblemId] = useState<ProblemId>(
    stemProblems[0]?.id ?? 'chem-co2'
  );
  const [drafts, setDrafts] = useState<Record<ProblemId, string>>({
    'chem-co2': '',
    'calc-ibp': '',
    'thermo-water': '',
  });
  const [validationError, setValidationError] = useState<string | null>(null);
  const [animatedAttemptKeys, setAnimatedAttemptKeys] = useState<string[]>([]);
  const [justRevealedEscalation, setJustRevealedEscalation] = useState(false);
  const [justAnimatedFlagged, setJustAnimatedFlagged] = useState(false);

  const activeProblem =
    stemProblems.find((problem) => problem.id === selectedProblemId) ?? stemProblems[0];

  if (!activeProblem) {
    return null;
  }

  const session = trainingSessions[activeProblem.id] ?? {
    attempts: [],
    flaggedPostId: null,
  };
  const attempts = session.attempts;
  const attemptDraft = drafts[activeProblem.id] ?? '';

  const handleSelectProblem = (problemId: ProblemId) => {
    setSelectedProblemId(problemId);
    setValidationError(null);
    setAnimatedAttemptKeys([]);
    setJustRevealedEscalation(false);
    setJustAnimatedFlagged(false);
  };

  const handleDraftChange = (value: string) => {
    setDrafts((prev) => ({
      ...prev,
      [activeProblem.id]: value,
    }));
    if (validationError) {
      setValidationError(null);
    }
  };

  const handleSubmitAttempt = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = attemptDraft.trim();
    if (!trimmed) {
      setValidationError('Enter your first step before requesting a hint.');
      return;
    }

    const nextStep = attempts.length + 1;
    submitTrainingAttempt(activeProblem.id, trimmed);
    setAnimatedAttemptKeys((prev) => [...prev, `${activeProblem.id}:${nextStep}`]);
    if (nextStep >= 2) {
      setJustRevealedEscalation(true);
    }
    setDrafts((prev) => ({
      ...prev,
      [activeProblem.id]: '',
    }));
    setValidationError(null);
  };

  const handleFlagForStuckBoard = () => {
    setJustAnimatedFlagged(true);
    flagProblemForStuckBoard(activeProblem.id);
  };

  const handleViewOnStuckBoard = () => {
    if (!session.flaggedPostId) return;
    setHighlightedPostId(session.flaggedPostId);
    setActiveView('stuck-board');
  };

  const handleResetProblem = () => {
    resetProblemSession(activeProblem.id);
    setDrafts((prev) => ({
      ...prev,
      [activeProblem.id]: '',
    }));
    setValidationError(null);
    setAnimatedAttemptKeys([]);
    setJustRevealedEscalation(false);
    setJustAnimatedFlagged(false);
  };

  return (
    <section className="space-y-6">
      <header className="border-b border-hairline pb-4 space-y-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-ink">
          Training Wheels
        </h1>
        <p className="text-sm text-ink-muted">
          Submit your first step to get one diagnostic hint at a time.
        </p>
      </header>

      <div
        className="grid grid-cols-1 sm:grid-cols-3 gap-2"
        role="group"
        aria-label="Practice STEM problems"
      >
        {stemProblems.map((problem) => {
          const isSelected = problem.id === activeProblem.id;
          return (
            <button
              key={problem.id}
              type="button"
              onClick={() => handleSelectProblem(problem.id)}
              aria-pressed={isSelected}
              className={`min-h-[44px] min-w-[44px] btn-press active:scale-[0.97] hover-parent rounded-[6px] px-3 py-2.5 text-left border ${
                isSelected
                  ? 'bg-hover border-accent text-ink'
                  : 'bg-surface border-hairline text-ink-muted hover:bg-hover'
              }`}
            >
              <span className="hover-child-nudge block font-mono text-xs font-medium text-ink">
                {problem.label}
              </span>
            </button>
          );
        })}
      </div>

      <div className="bg-surface border border-hairline rounded-[8px] p-4 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs px-2 py-0.5 rounded-[6px] bg-hover border border-hairline text-ink-muted">
            {activeProblem.subject}
          </span>
          <span className="font-mono text-xs tabular-nums text-ink-muted">
            Step {Math.min(attempts.length, 2)} of 2, 0 full answers
          </span>
        </div>

        <p className="font-mono text-sm sm:text-base text-ink leading-relaxed">
          {activeProblem.prompt}
        </p>

        {attempts.length > 0 && (
          <div className="divide-y divide-hairline border-t border-hairline">
            {attempts.map((entry) => {
              const isAnimatedAttempt = animatedAttemptKeys.includes(
                `${activeProblem.id}:${entry.step}`
              );
              return (
                <div
                  key={entry.id}
                  className={isAnimatedAttempt ? 'animate-surface-in origin-top-left' : undefined}
                >
                  <div className="py-4 space-y-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs text-ink-muted">
                          Attempt {entry.step}
                        </span>
                        <span className="font-mono text-[11px] tabular-nums text-ink-muted">
                          {entry.timestamp}
                        </span>
                      </div>
                      <p className="text-sm text-ink leading-relaxed whitespace-pre-wrap break-words">
                        {entry.attemptText}
                      </p>
                    </div>

                    <div className="bg-accent-subtle rounded-[6px] px-3 py-2.5 space-y-1">
                      <span className="block font-mono text-xs font-medium text-accent-text">
                        {entry.step === 1 ? '1-step hint' : 'Follow-up hint'}
                      </span>
                      <p className="text-sm text-ink leading-relaxed">
                        {entry.hintReturned}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {attempts.length < 2 ? (
          <form
            onSubmit={handleSubmitAttempt}
            noValidate
            className={attempts.length > 0 ? 'border-t border-hairline pt-4 space-y-3' : 'space-y-3'}
          >
            <div className="space-y-1.5">
              <label htmlFor="training-attempt" className="block text-sm font-medium text-ink">
                Your attempt
              </label>
              <textarea
                id="training-attempt"
                rows={3}
                value={attemptDraft}
                onChange={(event) => handleDraftChange(event.target.value)}
                placeholder="First equation, unit conversion, or where you got stuck"
                aria-invalid={validationError ? 'true' : 'false'}
                className={`w-full rounded-[6px] border bg-canvas px-3 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-accent ${
                  validationError ? 'border-vermilion' : 'border-hairline'
                }`}
              />
              {validationError && (
                <p role="alert" className="animate-surface-in origin-top-left text-vermilion text-xs">
                  {validationError}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="btn-press active:scale-[0.97] min-h-[44px] min-w-[44px] bg-accent hover:bg-accent-hover text-accent-fg font-medium text-sm px-4 py-2.5 rounded-[6px]"
              >
                Get a 1-step hint
              </button>
            </div>
          </form>
        ) : session.flaggedPostId === null ? (
          <div
            className={`border-t border-hairline pt-4 space-y-3${
              justRevealedEscalation ? ' animate-surface-in origin-top-left' : ''
            }`}
          >
            <p className="text-sm text-ink-muted">
              Still stuck after 2 hints? Send your latest attempt to classmates and TA Lia.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleFlagForStuckBoard}
                className="btn-press active:scale-[0.97] min-h-[44px] min-w-[44px] bg-accent hover:bg-accent-hover text-accent-fg font-medium text-sm px-4 py-2.5 rounded-[6px]"
              >
                Flag for Stuck Board
              </button>
              <button
                type="button"
                onClick={handleResetProblem}
                className="btn-press active:scale-[0.97] min-h-[44px] min-w-[44px] px-3 py-2.5 rounded-[6px] border border-hairline bg-surface hover:bg-hover text-xs font-medium text-ink-muted hover:text-ink"
              >
                Reset
              </button>
            </div>
          </div>
        ) : (
          <div className="border-t border-hairline pt-4 space-y-3">
            <p
              role="status"
              className={`inline-flex items-center gap-1.5 font-mono text-xs px-2.5 py-1.5 rounded-[6px] bg-sage-subtle text-ink${
                justAnimatedFlagged ? ' animate-surface-in origin-top-left' : ''
              }`}
            >
              <Check className="w-3.5 h-3.5 text-sage shrink-0" aria-hidden={true} />
              Posted anonymously to Stuck Board.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleViewOnStuckBoard}
                className="btn-press active:scale-[0.97] min-h-[44px] min-w-[44px] bg-accent hover:bg-accent-hover text-accent-fg font-medium text-sm px-4 py-2.5 rounded-[6px]"
              >
                View on Stuck Board
              </button>
              <button
                type="button"
                onClick={handleResetProblem}
                className="btn-press active:scale-[0.97] min-h-[44px] min-w-[44px] px-3 py-2.5 rounded-[6px] border border-hairline bg-surface hover:bg-hover text-xs font-medium text-ink-muted hover:text-ink"
              >
                Reset
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
