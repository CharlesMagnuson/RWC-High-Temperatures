import { useState } from 'react';
import { Info, MoonStars, Sun } from '@phosphor-icons/react';
import { play } from 'cuelume';
import type { Mode } from '../lib/colors';
import { fmtDay } from '../lib/display-dates';
import { AboutDialog } from './AboutDialog';

interface Props {
  mode: Mode;
  onToggle: () => void;
  lastDate: string | null; // YYYY-MM-DD of the newest record
  years: number[]; // every calendar year present in the data, oldest first
  year: number | undefined; // the year being browsed
  onYear: (year: number) => void;
}

const FRESH_MS = 3 * 86_400_000;

export function TopBar({ mode, onToggle, lastDate, years, year, onYear }: Props) {
  const [about, setAbout] = useState(false);
  const fresh =
    lastDate !== null && Date.now() - Date.parse(`${lastDate}T00:00:00Z`) < FRESH_MS;
  const status =
    lastDate === null
      ? 'AWAITING FIRST CAPTURE'
      : `${fresh ? 'LATEST' : 'STALE'} · ${fmtDay(lastDate).md}`;
  return (
    <div className="flex items-center justify-between border-b border-border px-7 py-4">
      <div className="flex items-center gap-3">
        <div className="h-3.5 w-3.5 bg-primary" />
        <div>
          <h1 className="text-sm font-bold tracking-[0.18em]">HIGH TEMPERATURES</h1>
          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] tracking-[0.08em] text-muted-foreground">
            REDWOOD CITY, CA
            <button
              onClick={() => {
                play('pulse');
                setAbout(true);
              }}
              aria-label="About this site"
              className="flex items-center text-muted-foreground"
            >
              <Info size={13} />
            </button>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-[10px] tracking-[0.12em] text-muted-foreground">
          <span
            className="h-[7px] w-[7px] rounded-full"
            style={{ background: fresh ? 'var(--status-ok)' : 'var(--neutral-mark)' }}
          />
          {status}
        </div>
        {years.length > 1 && (
          // A rarely used sub-feature, so it reads as a quiet year stamp beside
          // the status: a native select for keyboard and screen-reader support
          // and a picker that scales to any number of years.
          <select
            aria-label="Year"
            value={year}
            onChange={(e) => {
              play('tick');
              onYear(Number(e.target.value));
            }}
            className="year-select h-6 border border-border px-2 text-[10px] font-semibold tracking-[0.12em] text-muted-foreground tabular-nums"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        )}
        <button
          onClick={() => {
            play('toggle');
            onToggle();
          }}
          aria-label="Toggle theme"
          className="flex h-6 w-8 items-center justify-center border border-border text-muted-foreground"
        >
          {mode === 'dark' ? <Sun size={13} /> : <MoonStars size={13} />}
        </button>
      </div>
      <AboutDialog open={about} onClose={() => setAbout(false)} />
    </div>
  );
}
