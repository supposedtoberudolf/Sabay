import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Check } from 'lucide-react';
import { useSabay } from '../context/SabayContext';
import { DayId, MicroBlock } from '../types/sabay';

export function PlannerView() {
  const {
    daySchedule,
    lessons,
    blocks,
    metrics,
    addLesson,
    toggleBlock,
    moveBlockToSaturday,
    removeLesson,
  } = useSabay();

  const [title, setTitle] = useState('');
  const [dueDay, setDueDay] = useState<DayId>('Fri');
  const [formError, setFormError] = useState<string | null>(null);

  const dayStats = useMemo(() => {
    const blocksByDay = new Map<DayId, MicroBlock[]>();
    for (const day of daySchedule) {
      blocksByDay.set(day.id, []);
    }
    for (const block of blocks) {
      const list = blocksByDay.get(block.assignedDay);
      if (list) {
        list.push(block);
      }
    }

    return daySchedule.map((day) => {
      const dayBlocks = [...(blocksByDay.get(day.id) ?? [])].sort(
        (a, b) => a.stepOrder - b.stepOrder
      );
      const usedMinutes = dayBlocks.reduce((sum, block) => sum + block.minutes, 0);
      const ratio = day.capMinutes > 0 ? usedMinutes / day.capMinutes : 0;
      const isOverCap = usedMinutes > day.capMinutes;
      const isNearOrOverWeekdayCap =
        day.id !== 'Sat' && dayBlocks.length > 0 && ratio >= 0.85;
      const isOverloaded = isNearOrOverWeekdayCap || isOverCap;
      const allDone =
        dayBlocks.length > 0 && dayBlocks.every((block) => block.completed);

      return {
        day,
        dayBlocks,
        usedMinutes,
        ratio,
        isOverCap,
        isNearOrOverWeekdayCap,
        isOverloaded,
        allDone,
      };
    });
  }, [daySchedule, blocks]);

  const crowdedWeekdays = useMemo(
    () => dayStats.filter((entry) => entry.isNearOrOverWeekdayCap),
    [dayStats]
  );

  const wasEmptyRef = useRef(crowdedWeekdays.length === 0);
  const shouldAnimateCrowded = crowdedWeekdays.length > 0 && wasEmptyRef.current;

  useEffect(() => {
    wasEmptyRef.current = crowdedWeekdays.length === 0;
  }, [crowdedWeekdays.length]);

  const handleAddLesson = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setFormError('Enter a lesson or reading title.');
      return;
    }

    addLesson(trimmed, dueDay);
    setTitle('');
    setFormError(null);
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-ink">
          Lesson-to-Task Planner
        </h1>
        <p className="text-sm text-ink-muted">
          Fits 20m, 10m, and 15m study blocks around daily commutes and rehearsals.
        </p>
      </header>

      <section
        aria-labelledby="lesson-composer-heading"
        className="bg-surface border border-hairline rounded-[8px] p-4 sm:p-6"
      >
        <h2 id="lesson-composer-heading" className="sr-only">
          Add a lesson to split into micro-blocks
        </h2>
        <form onSubmit={handleAddLesson} noValidate className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_132px_auto] gap-3 items-end">
            <div className="space-y-1.5">
              <label
                htmlFor="lesson-title-input"
                className="block text-xs font-medium text-ink"
              >
                Lesson or reading
              </label>
              <input
                id="lesson-title-input"
                type="text"
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="Psych 102 Ch. 6 Memory Systems"
                aria-invalid={Boolean(formError)}
                aria-describedby={formError ? 'lesson-title-error' : undefined}
                className="w-full min-h-[44px] px-3 py-2 rounded-[6px] border border-hairline bg-canvas text-sm text-ink placeholder:text-ink-muted focus:border-accent"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="lesson-due-day"
                className="block text-xs font-medium text-ink"
              >
                Due day
              </label>
              <select
                id="lesson-due-day"
                value={dueDay}
                onChange={(event) => setDueDay(event.target.value as DayId)}
                className="w-full min-h-[44px] px-3 py-2 rounded-[6px] border border-hairline bg-canvas text-sm text-ink focus:border-accent"
              >
                {daySchedule.map((day) => (
                  <option key={day.id} value={day.id}>
                    {day.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="w-full sm:w-auto bg-accent hover:bg-accent-hover text-accent-fg font-medium text-sm px-4 py-2.5 min-h-[44px] min-w-[44px] rounded-[6px] transition-colors whitespace-nowrap btn-press active:scale-[0.97]"
            >
              Add lesson
            </button>
          </div>

          {formError && (
            <p
              id="lesson-title-error"
              role="alert"
              className="text-vermilion text-xs animate-surface-in origin-top-left"
            >
              {formError}
            </p>
          )}
        </form>
      </section>

      {crowdedWeekdays.length > 0 && (
        <section
          aria-label="Crowded day warnings"
          role="status"
          className={[
            'border border-vermilion/40 bg-vermilion-subtle rounded-[8px] p-4 space-y-2',
            shouldAnimateCrowded ? 'animate-surface-in origin-top' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {crowdedWeekdays.map(({ day, usedMinutes, isOverCap }) => (
            <div
              key={day.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3"
            >
              <div className="flex items-start sm:items-center gap-2 text-xs text-ink">
                <AlertTriangle
                  className="w-4 h-4 text-vermilion shrink-0 mt-0.5 sm:mt-0"
                  aria-hidden="true"
                />
                <span>
                  {isOverCap
                    ? `${day.label} is over cap (${usedMinutes}m / ${day.capMinutes}m).`
                    : `${day.label} is near its ${day.capMinutes}m cap (${usedMinutes}m).`}
                </span>
              </div>
              <button
                type="button"
                onClick={() => moveBlockToSaturday(day.id)}
                className="self-start sm:self-auto shrink-0 min-h-[44px] min-w-[44px] px-3 rounded-[6px] border border-vermilion/50 text-vermilion hover:bg-vermilion/10 text-xs font-medium transition-colors btn-press active:scale-[0.97]"
              >
                Move 1 block to Sat
              </button>
            </div>
          ))}
        </section>
      )}

      <section aria-labelledby="weekly-schedule-heading" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="weekly-schedule-heading"
            className="font-heading text-base font-semibold text-ink"
          >
            Commute-aware schedule
          </h2>
          <span className="font-mono text-xs text-ink-muted tabular-nums">
            {metrics.completedBlocksCount} / {metrics.totalBlocksCount} blocks done
          </span>
        </div>

        <div className="divide-y divide-hairline border-y border-hairline">
          {dayStats.map(({ day, dayBlocks, usedMinutes, ratio, isOverloaded, allDone }) => (
            <div key={day.id} className="py-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-baseline gap-2.5 min-w-0">
                  <h3 className="font-heading font-semibold text-base text-ink shrink-0">
                    {day.label}
                  </h3>
                  <span className="font-mono text-xs text-ink-muted truncate">
                    {day.constraint}
                  </span>
                </div>
                <span
                  className={`font-mono text-xs tabular-nums shrink-0 ${
                    isOverloaded ? 'text-vermilion' : 'text-ink-muted'
                  }`}
                >
                  {usedMinutes}m / {day.capMinutes}m cap
                </span>
              </div>

              <div
                className="h-1 w-full bg-hover rounded-[4px] overflow-hidden"
                role="progressbar"
                aria-label={`${day.label} scheduled study load`}
                aria-valuenow={usedMinutes}
                aria-valuemin={0}
                aria-valuemax={day.capMinutes}
              >
                <div
                  className={`h-full w-full rounded-[4px] origin-left transition-transform duration-200 ease-out ${
                    isOverloaded ? 'bg-vermilion' : allDone ? 'bg-sage' : 'bg-accent'
                  }`}
                  style={{ transform: `scaleX(${Math.min(1, ratio)})` }}
                />
              </div>

              {dayBlocks.length === 0 ? (
                <p className="text-xs text-ink-muted py-1">No blocks scheduled</p>
              ) : (
                <div className="divide-y divide-hairline/60">
                  {dayBlocks.map((block) => (
                    <label
                      key={block.id}
                      className="min-h-[44px] flex items-start sm:items-center justify-between gap-3 py-2 cursor-pointer hover:bg-hover/40 -mx-2 px-2 rounded-[6px] transition-none"
                    >
                      <div className="flex items-start sm:items-center gap-3 min-w-0">
                        <input
                          type="checkbox"
                          checked={block.completed}
                          onChange={() => toggleBlock(block.id)}
                          className="peer sr-only"
                        />
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 sm:mt-0 w-4 h-4 rounded-[4px] border shrink-0 flex items-center justify-center transition-none peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent ${
                            block.completed
                              ? 'border-sage bg-sage-subtle text-sage'
                              : 'border-hairline bg-canvas text-transparent'
                          }`}
                        >
                          <Check className="w-3 h-3" strokeWidth={2.5} />
                        </span>

                        <span className="mt-0.5 sm:mt-0 font-mono text-xs tabular-nums shrink-0 text-ink-muted">
                          {block.minutes}m
                        </span>

                        <div className="min-w-0 flex flex-col sm:flex-row sm:items-baseline sm:gap-2">
                          <span
                            className={`text-sm ${
                              block.completed ? 'line-through text-ink-muted' : 'text-ink'
                            }`}
                          >
                            {block.label}
                          </span>
                          <span className="text-xs text-ink-muted truncate">
                            {block.lessonTitle}
                          </span>
                        </div>
                      </div>

                      {block.completed && (
                        <span className="font-mono text-[11px] text-ink-muted shrink-0 mt-0.5 sm:mt-0">
                          Done
                        </span>
                      )}
                    </label>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="active-lessons-heading" className="space-y-3">
        <div className="flex items-baseline gap-2">
          <h2
            id="active-lessons-heading"
            className="font-heading text-base font-semibold text-ink"
          >
            Active lessons
          </h2>
          <span className="font-mono text-xs text-ink-muted tabular-nums">
            {lessons.length}
          </span>
        </div>

        {lessons.length === 0 ? (
          <div className="border-y border-hairline py-6 text-sm text-ink-muted">
            No lessons scheduled yet.
          </div>
        ) : (
          <div className="divide-y divide-hairline border-y border-hairline">
            {lessons.map((lesson) => {
              const lessonBlocks = blocks.filter((b) => b.lessonId === lesson.id);
              const doneForLesson = lessonBlocks.filter((b) => b.completed).length;
              const totalForLesson = lessonBlocks.length || 3;

              return (
                <div
                  key={lesson.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-medium text-ink truncate">
                      {lesson.title}
                    </p>
                    <p className="font-mono text-xs text-ink-muted tabular-nums">
                      Due {lesson.dueDay}, {doneForLesson}/{totalForLesson} blocks
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeLesson(lesson.id)}
                    aria-label={`Remove ${lesson.title}`}
                    className="min-h-[44px] min-w-[44px] px-3 rounded-[6px] border border-hairline text-xs text-ink-muted hover:text-vermilion hover:border-vermilion/50 transition-colors btn-press active:scale-[0.97] shrink-0"
                  >
                    Remove
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
