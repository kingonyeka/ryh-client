/**
 * @jest-environment node
 */
import { renderToString } from 'react-dom/server';

import { useToday } from './useToday';

function Today() {
  return <p>{useToday() ?? 'No date yet'}</p>;
}

describe('useToday', () => {
  it('has no date on the server, so the first browser render matches it', () => {
    expect(renderToString(<Today />)).toContain('No date yet');
  });
});
