import { Fragment, useState } from 'react';
import { play } from 'cuelume';
import rawRecords from '../data/temperatures.json';
import { Card } from './components/ui/card';
import { DumbbellChart } from './components/DumbbellChart';
import { DataTable } from './components/DataTable';
import { TopBar } from './components/TopBar';
import { useThemeMode } from './lib/theme';
import { sampleRecords } from './lib/sample-data';
import { sliceView, meanDelta, yearsOf, PAST_YEAR_VIEWS, type DayRecord, type View } from './lib/records';
import { fmtDay } from './lib/display-dates';
import { cn } from './lib/utils';

const VIEWS: View[] = ['week', 'month', 'year', 'spring', 'summer', 'fall', 'winter'];

export default function App() {
  const [mode, toggleMode] = useThemeMode();
  const [view, setView] = useState<View>('week');
  // null = the newest record's year, which is the "current" year with rolling
  // views; any other year is browsed as a calendar year with WEEK/MONTH off.
  const [pickedYear, setPickedYear] = useState<number | null>(null);

  // Sample data is a dev-only preview; in production an empty data file (the
  // deploy-before-first-capture window) must reach the real empty state.
  const all: DayRecord[] =
    (rawRecords as DayRecord[]).length > 0
      ? (rawRecords as DayRecord[])
      : import.meta.env.DEV
        ? sampleRecords()
        : [];
  const years = yearsOf(all);
  const currentYear = years[years.length - 1];
  const year = pickedYear ?? currentYear;
  const isPast = year !== undefined && year !== currentYear;
  const viewAllowed = (v: View) => !isPast || PAST_YEAR_VIEWS.includes(v);
  const pickYear = (y: number) => {
    setPickedYear(y);
    if (y !== currentYear && !PAST_YEAR_VIEWS.includes(view)) setView('year');
  };
  const records = sliceView(all, view, year);
  const newest = all[all.length - 1]; // freshness reflects the data, not the slice being viewed
  const mean = meanDelta(records);
  const first = records[0];
  const last = records[records.length - 1];
  // e.g. "JUN 18 — JUL 02 2026", or "DEC 28 2025 — JAN 05 2026" across a year boundary.
  const firstYear = first?.date.slice(0, 4);
  const lastYear = last?.date.slice(0, 4);
  const range =
    first && last
      ? `${fmtDay(first.date).md}${firstYear !== lastYear ? ` ${firstYear}` : ''} — ${fmtDay(last.date).md} ${lastYear}`
      : '';

  return (
    <div className="mx-auto min-h-screen max-w-[1120px]">
      <TopBar
        mode={mode}
        onToggle={toggleMode}
        lastDate={newest ? newest.date : null}
        years={years}
        year={year}
        onYear={pickYear}
      />
      <main className="p-7">
        <Card>
          <div className="flex flex-wrap items-end justify-between gap-4 px-6 pt-5 pb-1.5">
            <div>
              <div className="text-[10px] font-semibold tracking-[0.16em] text-muted-foreground">DAILY HIGH · °F</div>
              <h2 className="mt-1.5 text-base font-semibold">Forecast vs Actual</h2>
              <div className="mt-1 text-[11px] tracking-[0.06em] text-faint">
                {range}
                {mean !== null && ` · Δ MEAN ${mean >= 0 ? '+' : ''}${mean.toFixed(1)}°F`}
              </div>
            </div>
            <div className="flex border border-border">
              {VIEWS.map((v) => (
                <Fragment key={v}>
                  {v === 'spring' && <div aria-hidden className="w-px self-stretch bg-border" />}
                  <button
                    onClick={() => {
                      play('tick');
                      setView(v);
                    }}
                    disabled={!viewAllowed(v)}
                    aria-pressed={v === view}
                    className={cn(
                      'px-4.5 py-2 text-[11px] font-semibold tracking-[0.14em] disabled:cursor-not-allowed disabled:text-faint',
                      v === view ? 'bg-inv-bg text-inv-fg' : 'text-muted-foreground',
                    )}
                  >
                    {v.toUpperCase()}
                  </button>
                </Fragment>
              ))}
            </div>
          </div>
          <DumbbellChart records={records} mode={mode} />
        </Card>
        <Card className="mt-5">
          <DataTable records={records} mode={mode} />
        </Card>
      </main>
    </div>
  );
}
