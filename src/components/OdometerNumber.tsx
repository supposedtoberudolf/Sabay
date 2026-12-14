import { useEffect, useState } from 'react';

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

interface OdometerNumberProps {
  value: number;
  initialValue?: number;
  announceValue?: boolean;
  className?: string;
}

export function OdometerNumber({
  value,
  initialValue,
  announceValue = true,
  className = '',
}: OdometerNumberProps) {
  const [displayedValue, setDisplayedValue] = useState<number>(
    initialValue !== undefined ? initialValue : value
  );

  useEffect(() => {
    if (displayedValue === value) return;
    const frame = window.requestAnimationFrame(() => {
      setDisplayedValue(value);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [value, displayedValue]);

  const chars = String(displayedValue).split('');

  return (
    <span className={`odometer-root ${className}`.trim()}>
      {announceValue && <span className="sr-only">{value}</span>}
      <span aria-hidden="true" className="inline-flex items-center">
        {chars.map((char, index) => {
          const placeKey = `place-${chars.length - 1 - index}`;
          const numeric = Number(char);
          if (Number.isNaN(numeric)) {
            return (
              <span key={`${placeKey}-sep`} className="odometer-cell">
                {char}
              </span>
            );
          }
          return (
            <span key={placeKey} className="odometer-digit">
              <span
                className="odometer-track"
                style={{ transform: `translate3d(0, -${numeric * 10}%, 0)` }}
              >
                {DIGITS.map((digit) => (
                  <span key={digit} className="odometer-cell">
                    {digit}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
