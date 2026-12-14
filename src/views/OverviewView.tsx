import { KeyboardEvent, useEffect, useRef, useState } from 'react';
import { Lock } from 'lucide-react';
import { OdometerNumber } from '../components/OdometerNumber';
import { useSabay } from '../context/SabayContext';

type MomentTabId = 'stuck-board' | 'commute-planner' | 'training-wheels';

interface MomentTab {
  id: MomentTabId;
  label: string;
}

const MOMENT_TABS: MomentTab[] = [
  { id: 'stuck-board', label: 'Stuck Board' },
  { id: 'commute-planner', label: 'Commute Planner' },
  { id: 'training-wheels', label: 'Training Wheels' },
];

const COMMUTE_MICRO_BLOCKS = [
  { id: 'gened-1', minutes: '20m', label: 'Read or watch', day: 'Mon' },
  { id: 'gened-2', minutes: '10m', label: 'Explain in own words', day: 'Tue' },
  { id: 'gened-3', minutes: '15m', label: 'Practice or ask 1 question', day: 'Thu' },
] as const;

export function OverviewView() {
  const {
    metrics,
    ledgerBaselineMetrics,
    markLedgerMetricsSeen,
    resetDemoData,
    setActiveView,
  } = useSabay();
  const [activeMomentIndex, setActiveMomentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    markLedgerMetricsSeen(metrics);
  }, [metrics, markLedgerMetricsSeen]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };
    setPrefersReducedMotion(mediaQuery.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || isHovered || isFocused || hasInteracted) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveMomentIndex((prev) => (prev + 1) % MOMENT_TABS.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, isHovered, isFocused, hasInteracted]);

  const activeTab = MOMENT_TABS[activeMomentIndex];
  const originClass =
    activeMomentIndex === 0
      ? 'origin-top sm:origin-top-left'
      : activeMomentIndex === 1
        ? 'origin-top'
        : 'origin-top sm:origin-top-right';

  const handleSelectMoment = (index: number) => {
    setHasInteracted(true);
    setActiveMomentIndex(index);
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') {
      nextIndex = (activeMomentIndex + 1) % MOMENT_TABS.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (activeMomentIndex - 1 + MOMENT_TABS.length) % MOMENT_TABS.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = MOMENT_TABS.length - 1;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    handleSelectMoment(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <div className="space-y-8 sm:space-y-12">
      <header className="space-y-4 pt-2">
        <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-ink">
          Study together, not just faster.
        </h1>
        <p className="text-base text-ink-muted max-w-2xl leading-relaxed">
          Peer triage, commute-sized study blocks, and try-first hints for heavy academic weeks.
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setActiveView('stuck-board')}
            className="bg-accent hover:bg-accent-hover text-accent-fg font-medium text-sm px-4 py-2.5 min-h-[44px] min-w-[44px] rounded-[6px] transition-colors btn-press active:scale-[0.97]"
          >
            Open Stuck Board
          </button>
        </div>
      </header>

      <section aria-labelledby="bright-moment-heading" className="space-y-3">
        <h2
          id="bright-moment-heading"
          className="font-heading text-base font-semibold text-ink"
        >
          One Bright Moment
        </h2>
        <div
          className="rounded-[8px] bg-surface border border-hairline overflow-hidden"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onFocusCapture={() => setIsFocused(true)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              setIsFocused(false);
            }
          }}
        >
          <div
            role="tablist"
            aria-label="One Bright Moment walkthrough"
            onKeyDown={handleTabKeyDown}
            className="p-2 border-b border-hairline grid grid-cols-1 sm:grid-cols-3 gap-2"
          >
            {MOMENT_TABS.map((tab, index) => {
              const isSelected = activeMomentIndex === index;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  id={`moment-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  tabIndex={isSelected ? 0 : -1}
                  aria-selected={isSelected}
                  aria-controls={`moment-panel-${tab.id}`}
                  onClick={() => handleSelectMoment(index)}
                  className={`min-h-[44px] min-w-[44px] px-3 py-2 rounded-[6px] text-left sm:text-center text-xs font-mono font-medium transition-none ${
                    isSelected
                      ? 'bg-accent-subtle text-accent-text'
                      : 'text-ink-muted hover:text-ink hover:bg-hover'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            id={`moment-panel-${activeTab.id}`}
            aria-labelledby={`moment-tab-${activeTab.id}`}
            className="min-h-[216px] sm:min-h-[188px]"
          >
            <div
              key={activeTab.id}
              className={hasInteracted ? `animate-surface-in ${originClass}` : undefined}
            >
              {activeTab.id === 'stuck-board' && (
                <div className="divide-y divide-hairline">
                  <div className="p-4 sm:px-6 sm:py-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-ink">Anonymous Heron</span>
                        <span className="text-xs font-mono px-2 py-0.5 rounded-[6px] bg-hover text-ink-muted">
                          Calculus
                        </span>
                      </div>
                      <span className="text-xs font-mono text-ink-muted">9:04 PM</span>
                    </div>
                    <p className="text-sm text-ink">
                      <span className="font-mono text-xs text-ink-muted mr-2">Step 3</span>
                      <span className="font-mono">∫ x eˣ dx</span>
                    </p>
                    <p className="text-sm text-ink-muted leading-relaxed">
                      Attempt: <span className="font-mono text-ink">u = x, dv = eˣ dx</span>. Keeps
                      looping on second step.
                    </p>
                  </div>
                  <div className="p-4 sm:px-6 sm:py-4 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-mono px-2 py-0.5 rounded-[6px] bg-accent-subtle text-accent-text font-medium">
                        TA Lia, 4m reply
                      </span>
                      <span className="text-xs font-mono text-ink-muted">9:08 PM</span>
                    </div>
                    <p className="text-sm text-ink leading-relaxed">
                      &ldquo;Check your second sign when subtracting ∫ v du. You already passed the
                      hard part.&rdquo;
                    </p>
                  </div>
                </div>
              )}

              {activeTab.id === 'commute-planner' && (
                <div className="divide-y divide-hairline">
                  <div className="p-4 sm:px-6 sm:py-3.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium text-ink">40-page Gen Ed reading</span>
                    <span className="text-xs font-mono px-2 py-0.5 rounded-[6px] bg-hover text-ink-muted">
                      2h Pasig to España commute
                    </span>
                  </div>
                  {COMMUTE_MICRO_BLOCKS.map((block) => (
                    <div
                      key={block.id}
                      className="px-4 py-3 sm:px-6 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-xs font-mono tabular-nums text-ink-muted shrink-0">
                          {block.minutes}
                        </span>
                        <span className="text-sm text-ink break-words">{block.label}</span>
                      </div>
                      <span className="text-xs font-mono text-ink-muted shrink-0">
                        {block.day}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {activeTab.id === 'training-wheels' && (
                <div className="divide-y divide-hairline">
                  <div className="p-4 sm:px-6 sm:py-4 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-medium text-ink">Stoichiometry attempt</span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-mono px-2 py-0.5 rounded-[6px] bg-sage-subtle text-ink">
                        <Lock className="w-3 h-3 text-sage shrink-0" aria-hidden={true} />0 full answers
                      </span>
                    </div>
                    <p className="font-mono text-sm text-ink pt-1">12.0 g C₃H₈ ÷ 44.1 g/mol</p>
                  </div>
                  <div className="p-4 sm:px-6 sm:py-4 space-y-1.5">
                    <span className="inline-block text-xs font-mono px-2 py-0.5 rounded-[6px] bg-accent-subtle text-accent-text font-medium">
                      1-step hint
                    </span>
                    <p className="text-sm text-ink leading-relaxed">
                      &ldquo;What mole ratio links C₃H₈ to CO₂ in the balanced combustion
                      equation?&rdquo;
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="persona-heading" className="border-y border-hairline py-6 space-y-1.5">
        <h2 id="persona-heading" className="font-heading text-base font-semibold text-ink">
          Michiko A. Bernas
        </h2>
        <p className="text-sm text-ink-muted leading-relaxed max-w-2xl">
          2nd-year UST Psychology student (26 units) commuting daily from Pasig to España with
          evening dance practice. Needs a clear starting point after traffic without relying on AI
          shortcuts before closed-book exams.
        </p>
      </section>

      <section aria-labelledby="ledger-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="ledger-heading" className="font-heading text-base font-semibold text-ink">
            Live Hypothesis Ledger
          </h2>
          <button
            type="button"
            onClick={resetDemoData}
            className="text-xs font-mono text-ink-muted hover:text-vermilion px-3 py-2 min-h-[44px] min-w-[44px] rounded-[6px] border border-hairline transition-colors btn-press active:scale-[0.97]"
          >
            Reset demo data
          </button>
        </div>

        <div className="border border-hairline rounded-[8px] bg-surface divide-y md:divide-y-0 md:divide-x divide-hairline grid grid-cols-1 md:grid-cols-3">
          <div className="p-4 space-y-2">
            <h3 className="font-heading text-sm font-semibold text-ink">
              Stuck Board
            </h3>
            <div className="font-mono tabular-nums text-sm text-ink flex flex-wrap gap-x-3 gap-y-1">
              <span>
                <OdometerNumber
                  value={metrics.postsCount}
                  initialValue={ledgerBaselineMetrics.postsCount}
                />{' '}
                posts
              </span>
              <span>
                <OdometerNumber
                  value={metrics.hintsCount}
                  initialValue={ledgerBaselineMetrics.hintsCount}
                />{' '}
                hints
              </span>
              <span>
                <OdometerNumber
                  value={metrics.slotsClaimedCount}
                  initialValue={ledgerBaselineMetrics.slotsClaimedCount}
                />{' '}
                slots claimed
              </span>
            </div>
          </div>

          <div className="p-4 space-y-2">
            <h3 className="font-heading text-sm font-semibold text-ink">
              Planner
            </h3>
            <div className="font-mono tabular-nums text-sm text-ink">
              <OdometerNumber
                value={metrics.completedBlocksCount}
                initialValue={ledgerBaselineMetrics.completedBlocksCount}
              />{' '}
              /{' '}
              <OdometerNumber
                value={metrics.totalBlocksCount}
                initialValue={ledgerBaselineMetrics.totalBlocksCount}
              />{' '}
              blocks completed
            </div>
          </div>

          <div className="p-4 space-y-2">
            <h3 className="font-heading text-sm font-semibold text-ink">
              Training Wheels
            </h3>
            <div className="font-mono tabular-nums text-sm text-ink flex flex-wrap gap-x-3 gap-y-1">
              <span>
                <OdometerNumber
                  value={metrics.trainingAttemptsCount}
                  initialValue={ledgerBaselineMetrics.trainingAttemptsCount}
                />{' '}
                attempts
              </span>
              <span>
                <OdometerNumber
                  value={metrics.flaggedTopicsCount}
                  initialValue={ledgerBaselineMetrics.flaggedTopicsCount}
                />{' '}
                flagged
              </span>
              <span className="inline-flex items-center gap-1 text-ink">
                <Lock className="w-3 h-3 text-sage shrink-0" aria-hidden={true} />
                <OdometerNumber
                  value={metrics.fullAnswersCount}
                  initialValue={ledgerBaselineMetrics.fullAnswersCount}
                />{' '}
                full answers
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
