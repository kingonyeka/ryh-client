import { render, screen } from '@testing-library/react';

import { FitColumn } from './FitColumn';

const COLUMN_HEIGHT = 800;
let isDesktop = true;
let runFit: () => void = () => undefined;

function renderColumn(contentHeight: number) {
  render(
    <FitColumn>
      <form aria-label="Log in" />
    </FitColumn>,
  );
  const content = screen.getByRole('form').parentElement!;
  const column = content.parentElement!;
  Object.defineProperty(column, 'clientHeight', { value: COLUMN_HEIGHT });
  Object.defineProperty(column, 'scrollHeight', {
    value: Math.max(COLUMN_HEIGHT, contentHeight),
    configurable: true,
  });
  jest
    .spyOn(content, 'getBoundingClientRect')
    .mockReturnValue({ height: contentHeight } as DOMRect);
  runFit();
  return { content, column };
}

describe('FitColumn', () => {
  const { ResizeObserver: originalObserver, matchMedia: originalMatchMedia } = window;

  beforeEach(() => {
    isDesktop = true;
    window.matchMedia = jest.fn(() => ({ matches: isDesktop }) as MediaQueryList);
    window.ResizeObserver = class {
      constructor(callback: ResizeObserverCallback) {
        runFit = () => callback([], this as unknown as ResizeObserver);
      }
      observe = jest.fn();
      unobserve = jest.fn();
      disconnect = jest.fn();
    };
  });

  afterEach(() => {
    window.ResizeObserver = originalObserver;
    window.matchMedia = originalMatchMedia;
  });

  it('leaves content that fits at full size', () => {
    expect(renderColumn(700).content.style.zoom).toBe('');
  });

  it('shrinks content that is too tall, and restores it once it fits', () => {
    const { content, column } = renderColumn(1000);
    expect(Number(content.style.zoom)).toBeCloseTo(0.8, 2);

    Object.defineProperty(column, 'scrollHeight', { value: COLUMN_HEIGHT });
    runFit();
    expect(content.style.zoom).toBe('');
  });

  it('stops shrinking while the text can still be read', () => {
    expect(renderColumn(4000).content.style.zoom).toBe('0.65');
  });

  it('leaves phones and tablets to scroll', () => {
    isDesktop = false;
    expect(renderColumn(1000).content.style.zoom).toBe('');
  });
});
