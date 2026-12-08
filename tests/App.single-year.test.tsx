import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';

// A dataset confined to one calendar year: the year selector has nothing to
// offer and must stay out of the way, so the page looks as it did before
// multi-year browsing existed.
vi.mock('../data/temperatures.json', () => ({
  default: [
    { date: '2026-07-03', forecast_high_f: 75, actual_high_f: 82, forecast_captured_at: '2026-07-03T07:00:00Z', actual_captured_at: '2026-07-04T01:00:00Z' },
    { date: '2026-07-04', forecast_high_f: 75, actual_high_f: 80, forecast_captured_at: '2026-07-04T07:00:00Z', actual_captured_at: '2026-07-05T01:00:00Z' },
  ],
}));

import App from '../src/App';

describe('App with a single year of data', () => {
  it('hides the year selector', () => {
    const { queryByLabelText, getByText } = render(<App />);
    expect(queryByLabelText('Year')).toBeNull();
    expect(getByText('WEEK').closest('button')?.disabled).toBe(false);
  });
});
