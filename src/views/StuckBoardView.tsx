import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Clock, Heart } from 'lucide-react';
import { OdometerNumber } from '../components/OdometerNumber';
import { useSabay } from '../context/SabayContext';
import { HintAuthorRole, Subject } from '../types/sabay';

type SubjectFilter = 'All' | Subject;

const SUBJECT_OPTIONS: Subject[] = [
  'Calculus',
  'Chemistry',
  'Thermodynamics',
  'Communication',
];

const FILTER_TABS: SubjectFilter[] = ['All', ...SUBJECT_OPTIONS];

interface HintDraft {
  text: string;
  role: HintAuthorRole;
  error: string | null;
}

export function StuckBoardView() {
  const {
    posts,
    addPost,
    toggleUpvote,
    addHint,
    toggleClaimSlot,
    highlightedPostId,
    setHighlightedPostId,
  } = useSabay();

  const [subject, setSubject] = useState<Subject>('Calculus');
  const [stuckStep, setStuckStep] = useState('');
  const [attempt, setAttempt] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [postedNotice, setPostedNotice] = useState<string | null>(null);

  const [activeFilter, setActiveFilter] = useState<SubjectFilter>('All');
  const [hintDrafts, setHintDrafts] = useState<Record<string, HintDraft>>({});
  const [lastAddedPostId, setLastAddedPostId] = useState<string | null>(null);
  const [lastAddedHintKey, setLastAddedHintKey] = useState<string | null>(null);
  const highlightedRowRef = useRef<HTMLElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (highlightedPostId) {
      setActiveFilter('All');
    }
  }, [highlightedPostId]);

  useEffect(() => {
    if (!highlightedPostId || !highlightedRowRef.current) return;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    highlightedRowRef.current.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'nearest',
    });
  }, [highlightedPostId, activeFilter]);

  const subjectCounts = useMemo(() => {
    const counts: Record<SubjectFilter, number> = {
      All: posts.length,
      Calculus: 0,
      Chemistry: 0,
      Thermodynamics: 0,
      Communication: 0,
    };
    for (const post of posts) {
      counts[post.subject] += 1;
    }
    return counts;
  }, [posts]);

  const filteredPosts = useMemo(() => {
    if (activeFilter === 'All') return posts;
    return posts.filter((post) => post.subject === activeFilter);
  }, [posts, activeFilter]);

  const selectFilter = (tab: SubjectFilter) => {
    setLastAddedPostId(null);
    setLastAddedHintKey(null);
    setActiveFilter(tab);
  };

  const handleFilterKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const focusedIndex = tabRefs.current.findIndex((el) => el === document.activeElement);
    const currentIndex = focusedIndex !== -1 ? focusedIndex : FILTER_TABS.indexOf(activeFilter);
    if (currentIndex === -1) return;

    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % FILTER_TABS.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + FILTER_TABS.length) % FILTER_TABS.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = FILTER_TABS.length - 1;
    }

    if (nextIndex === null) return;
    event.preventDefault();
    selectFilter(FILTER_TABS[nextIndex]);
    tabRefs.current[nextIndex]?.focus();
  };

  const handleCreatePost = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedStep = stuckStep.trim();
    const trimmedAttempt = attempt.trim();

    if (!trimmedStep && !trimmedAttempt) {
      setFormError('Enter your stuck step and what you tried.');
      setPostedNotice(null);
      return;
    }
    if (!trimmedStep) {
      setFormError('Enter the step where you got stuck.');
      setPostedNotice(null);
      return;
    }
    if (!trimmedAttempt) {
      setFormError('Share what you tried first.');
      setPostedNotice(null);
      return;
    }

    const created = addPost({
      subject,
      stuckStep: trimmedStep,
      attempt: trimmedAttempt,
    });

    setStuckStep('');
    setAttempt('');
    setFormError(null);
    setActiveFilter('All');
    setLastAddedPostId(created.id);
    setPostedNotice(`Posted as ${created.pseudonym}`);
  };

  const getHintDraft = (postId: string): HintDraft => {
    return (
      hintDrafts[postId] ?? {
        text: '',
        role: 'Classmate',
        error: null,
      }
    );
  };

  const updateHintDraft = (postId: string, patch: Partial<HintDraft>) => {
    setHintDrafts((prev) => {
      const current = prev[postId] ?? {
        text: '',
        role: 'Classmate' as HintAuthorRole,
        error: null,
      };
      return {
        ...prev,
        [postId]: {
          ...current,
          ...patch,
        },
      };
    });
  };

  const handleSubmitHint = (event: React.FormEvent<HTMLFormElement>, postId: string) => {
    event.preventDefault();
    const draft = getHintDraft(postId);
    const trimmed = draft.text.trim();

    if (!trimmed) {
      updateHintDraft(postId, {
        error: 'Write a short hint before sending.',
      });
      return;
    }

    const currentHintCount = posts.find((post) => post.id === postId)?.hints.length ?? 0;
    addHint(postId, trimmed, draft.role);
    setLastAddedHintKey(`${postId}:${currentHintCount + 1}`);
    updateHintDraft(postId, {
      text: '',
      error: null,
    });
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-ink">
          Stuck Point Board
        </h1>
        <p className="text-sm text-ink-muted">
          Share what you tried to get a 1-step peer or TA hint.
        </p>
      </header>

      <section
        aria-labelledby="composer-heading"
        className="bg-surface border border-hairline rounded-[8px] p-4 sm:p-6"
      >
        <form onSubmit={handleCreatePost} noValidate className="space-y-4">
          <h2 id="composer-heading" className="font-heading text-base font-semibold text-ink">
            Ask where you got stuck
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="stuck-subject"
                className="block text-xs font-medium text-ink"
              >
                Subject
              </label>
              <select
                id="stuck-subject"
                value={subject}
                onChange={(event) => setSubject(event.target.value as Subject)}
                className="w-full min-h-[44px] px-3 py-2 rounded-[6px] border border-hairline bg-canvas text-sm text-ink focus:border-accent"
              >
                {SUBJECT_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="stuck-step"
                className="block text-xs font-medium text-ink"
              >
                Exact stuck step
              </label>
              <input
                id="stuck-step"
                type="text"
                value={stuckStep}
                onChange={(event) => {
                  setStuckStep(event.target.value);
                  if (formError) setFormError(null);
                  if (postedNotice) setPostedNotice(null);
                }}
                placeholder="Step 3 of integration by parts for ∫ x eˣ dx"
                className="w-full min-h-[44px] px-3 py-2 rounded-[6px] border border-hairline bg-canvas text-sm text-ink placeholder:text-ink-muted focus:border-accent"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="stuck-attempt"
              className="block text-xs font-medium text-ink"
            >
              What I already tried
            </label>
            <textarea
              id="stuck-attempt"
              rows={3}
              value={attempt}
              onChange={(event) => {
                setAttempt(event.target.value);
                if (formError) setFormError(null);
                if (postedNotice) setPostedNotice(null);
              }}
              placeholder="Formula, substitution, or setup you tried first"
              className="w-full px-3 py-2.5 rounded-[6px] border border-hairline bg-canvas text-sm text-ink placeholder:text-ink-muted focus:border-accent leading-relaxed"
            />
          </div>

          {formError && (
            <p
              role="alert"
              className="text-vermilion text-xs font-medium animate-surface-in origin-top-left"
            >
              {formError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="submit"
              className="btn-press active:scale-[0.97] bg-accent hover:bg-accent-hover text-accent-fg font-medium text-sm px-4 py-2.5 min-h-[44px] min-w-[44px] rounded-[6px] transition-colors"
            >
              Post anonymously
            </button>

            {postedNotice && (
              <p
                role="status"
                className="inline-flex items-center gap-1.5 font-mono text-xs px-2.5 py-1.5 rounded-[6px] bg-sage-subtle text-ink animate-surface-in origin-top-left sm:origin-left"
              >
                <Check className="w-3.5 h-3.5 text-sage shrink-0" aria-hidden={true} />
                {postedNotice}
              </p>
            )}
          </div>
        </form>
      </section>

      <section aria-labelledby="feed-heading" className="space-y-4">
        <div className="flex flex-col gap-3">
          <h2 id="feed-heading" className="sr-only">
            Classmate stuck points
          </h2>

          <div
            role="tablist"
            aria-label="Filter stuck points by subject"
            onKeyDown={handleFilterKeyDown}
            className="flex flex-wrap gap-2"
          >
            {FILTER_TABS.map((tab, index) => {
              const isSelected = activeFilter === tab;
              return (
                <button
                  key={tab}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => selectFilter(tab)}
                  className={`inline-flex items-center justify-center gap-2 min-h-[44px] min-w-[44px] px-3 rounded-[6px] border text-xs font-medium transition-none ${
                    isSelected
                      ? 'bg-hover border-accent text-accent-text'
                      : 'bg-surface border-hairline text-ink-muted hover:text-ink hover:bg-hover'
                  }`}
                >
                  <span>{tab}</span>
                  <span className="font-mono tabular-nums text-[11px] opacity-90">
                    {subjectCounts[tab]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {filteredPosts.length === 0 ? (
          <div className="border-y border-hairline py-8 flex flex-col items-start gap-3">
            <p className="text-sm text-ink-muted">
              No stuck points posted under {activeFilter} yet.
            </p>
            <button
              type="button"
              onClick={() => selectFilter('All')}
              className="btn-press active:scale-[0.97] min-h-[44px] min-w-[44px] px-3 rounded-[6px] border border-hairline bg-surface hover:bg-hover text-xs font-medium text-ink transition-colors"
            >
              Show all subjects
            </button>
          </div>
        ) : (
          <div className="divide-y divide-hairline border-y border-hairline">
            {filteredPosts.map((post) => {
              const isHighlighted = highlightedPostId === post.id;
              const draft = getHintDraft(post.id);
              const hasAttempt = post.attempt.trim().length > 0;
              const isNewPost = post.id === lastAddedPostId;

              return (
                <article
                  key={post.id}
                  ref={isHighlighted ? highlightedRowRef : undefined}
                  className={`py-5 space-y-3 ${
                    isHighlighted
                      ? 'bg-accent-subtle rounded-[6px] px-3 sm:px-4'
                      : ''
                  } ${isNewPost ? 'animate-surface-in origin-top' : ''}`}
                >
                  {isHighlighted && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-1 animate-surface-in origin-top">
                      <span className="font-mono text-xs text-accent-text">
                        Highlighted post
                      </span>
                      <button
                        type="button"
                        onClick={() => setHighlightedPostId(null)}
                        className="btn-press active:scale-[0.97] min-h-[44px] min-w-[44px] px-3 rounded-[6px] border border-hairline bg-surface hover:bg-hover text-xs font-medium text-ink-muted hover:text-ink transition-colors"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs px-2 py-0.5 rounded-[6px] bg-hover border border-hairline text-ink-muted">
                        {post.subject}
                      </span>
                      <span className="text-sm font-medium text-ink">{post.pseudonym}</span>
                      {post.fromTrainingWheels && (
                        <span className="font-mono text-[11px] px-2 py-0.5 rounded-[6px] bg-accent-subtle text-accent-text">
                          From Training Wheels
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-xs text-ink-muted">{post.timestamp}</span>
                  </div>

                  <h3 className="font-heading text-base font-semibold text-ink leading-snug">
                    {post.stuckStep}
                  </h3>

                  <p className="text-sm text-ink-muted leading-relaxed">
                    <span className="font-medium text-ink">Already tried: </span>
                    {post.attempt}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => toggleUpvote(post.id)}
                      aria-pressed={post.upvotedByMe}
                      aria-label={`Like stuck point (${post.upvotes})`}
                      className={`btn-press active:scale-[0.97] hover-parent font-mono text-xs min-w-[44px] min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 rounded-[6px] border transition-colors ${
                        post.upvotedByMe
                          ? 'border-accent text-accent-text bg-accent-subtle'
                          : 'border-hairline text-ink-muted hover:text-ink hover:bg-hover'
                      }`}
                    >
                      <span className="icon-swap-stack hover-child-lift w-3.5 h-3.5 shrink-0" aria-hidden="true">
                        <Heart
                          className={`w-3.5 h-3.5 fill-current ${
                            post.upvotedByMe ? 'icon-swap-active' : 'icon-swap-inactive'
                          }`}
                        />
                        <Heart
                          className={`w-3.5 h-3.5 ${
                            !post.upvotedByMe ? 'icon-swap-active' : 'icon-swap-inactive'
                          }`}
                        />
                      </span>
                      <OdometerNumber value={post.upvotes} announceValue={false} />
                    </button>

                    <button
                      type="button"
                      disabled={!hasAttempt}
                      aria-pressed={post.slotClaimed}
                      onClick={() => toggleClaimSlot(post.id)}
                      className={`btn-press active:scale-[0.97] disabled:active:scale-100 inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3 rounded-[6px] border text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                        post.slotClaimed
                          ? 'border-sage bg-sage-subtle text-ink'
                          : 'border-hairline bg-surface text-ink-muted hover:text-ink hover:bg-hover'
                      }`}
                    >
                      <span className="icon-swap-stack w-3.5 h-3.5 shrink-0" aria-hidden="true">
                        <Check
                          className={`w-3.5 h-3.5 text-sage ${
                            post.slotClaimed ? 'icon-swap-active' : 'icon-swap-inactive'
                          }`}
                        />
                        <Clock
                          className={`w-3.5 h-3.5 text-ink-muted ${
                            !post.slotClaimed ? 'icon-swap-active' : 'icon-swap-inactive'
                          }`}
                        />
                      </span>
                      {post.slotClaimed ? '10-min slot claimed' : 'Claim 10-min slot'}
                    </button>
                  </div>

                  {post.hints.length > 0 && (
                    <div className="border-t border-hairline/70 pt-3 space-y-2.5">
                      {post.hints.map((hint, hintIndex) => {
                        const isNewHint =
                          lastAddedHintKey === `${post.id}:${post.hints.length}` &&
                          hintIndex === post.hints.length - 1;
                        return (
                          <div
                            key={hint.id}
                            className={`space-y-1 ${
                              isNewHint ? 'animate-surface-in origin-bottom-left' : ''
                            }`}
                          >
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`font-mono text-[11px] px-1.5 py-0.5 rounded-[6px] ${
                                  hint.role === 'TA Lia'
                                    ? 'bg-accent-subtle text-accent-text'
                                    : 'bg-hover text-ink-muted'
                                }`}
                              >
                                {hint.role}
                              </span>
                              <span className="font-mono text-xs text-ink-muted">
                                {hint.timestamp}
                              </span>
                            </div>
                            <p className="text-sm text-ink leading-relaxed">{hint.text}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <form
                    onSubmit={(event) => handleSubmitHint(event, post.id)}
                    noValidate
                    className="space-y-1.5 pt-1"
                  >
                    <div className="flex flex-col sm:flex-row gap-2">
                      <label htmlFor={`hint-input-${post.id}`} className="sr-only">
                        Add a short hint for {post.pseudonym}
                      </label>
                      <input
                        id={`hint-input-${post.id}`}
                        type="text"
                        value={draft.text}
                        onChange={(event) =>
                          updateHintDraft(post.id, {
                            text: event.target.value,
                            error: null,
                          })
                        }
                        placeholder="Add a 1 to 2 line hint, no full answer"
                        className="flex-1 min-w-0 min-h-[44px] px-3 py-2 rounded-[6px] border border-hairline bg-surface text-sm text-ink placeholder:text-ink-muted focus:border-accent"
                      />

                      <div className="flex items-center gap-2 shrink-0">
                        <label htmlFor={`hint-role-${post.id}`} className="sr-only">
                          Hint author role
                        </label>
                        <select
                          id={`hint-role-${post.id}`}
                          value={draft.role}
                          onChange={(event) =>
                            updateHintDraft(post.id, {
                              role: event.target.value as HintAuthorRole,
                            })
                          }
                          className="min-h-[44px] px-2.5 py-1.5 rounded-[6px] border border-hairline bg-surface text-xs font-medium text-ink focus:border-accent"
                        >
                          <option value="Classmate">Classmate</option>
                          <option value="TA Lia">TA Lia</option>
                        </select>

                        <button
                          type="submit"
                          className="btn-press active:scale-[0.97] min-h-[44px] min-w-[44px] px-3 rounded-[6px] border border-hairline bg-hover hover:border-ink text-xs font-medium text-ink transition-colors whitespace-nowrap"
                        >
                          Send hint
                        </button>
                      </div>
                    </div>

                    {draft.error && (
                      <p
                        role="alert"
                        className="text-vermilion text-xs animate-surface-in origin-top-left"
                      >
                        {draft.error}
                      </p>
                    )}
                  </form>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
