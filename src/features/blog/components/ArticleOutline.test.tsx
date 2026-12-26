import { act, render, screen } from '@testing-library/react';

import { ArticleOutline } from './ArticleOutline';
import { ReadingProgress } from './ReadingProgress';

const SECTIONS = [
  { id: 'key-takeaways', text: 'Key takeaways' },
  { id: 'what-a1c-measures', text: 'What A1c measures' },
  { id: 'what-the-numbers-mean', text: 'What the numbers mean' },
];
const VIEWPORT = 920;

/** Places the article and its sections as if scrolled; jsdom has no layout of its own. */
function layout({
  bodyTop,
  bodyHeight,
  sectionTops,
}: {
  bodyTop: number;
  bodyHeight: number;
  sectionTops: number[];
}) {
  const body = document.getElementById('article-body')!;
  body.getBoundingClientRect = () => ({ top: bodyTop, height: bodyHeight }) as DOMRect;
  SECTIONS.forEach(({ id }, index) => {
    document.getElementById(id)!.getBoundingClientRect = () =>
      ({ top: sectionTops[index] ?? 0 }) as DOMRect;
  });
}

function Article() {
  return (
    <>
      <ReadingProgress bodyId="article-body" />
      <ArticleOutline sections={SECTIONS} bodyId="article-body" readMinutes={8} />
      <div id="article-body">
        {SECTIONS.map(({ id, text }) => (
          <h2 key={id} id={id}>
            {text}
          </h2>
        ))}
      </div>
    </>
  );
}

async function scroll() {
  await act(async () => {
    window.dispatchEvent(new Event('scroll'));
    await new Promise((resolve) => requestAnimationFrame(resolve));
  });
}

describe('ArticleOutline', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: VIEWPORT });
  });

  it('marks the section being read and says how much is left', async () => {
    const { container } = render(<Article />);
    layout({ bodyTop: 600, bodyHeight: 2000, sectionTops: [600, 1200, 1800] });
    await scroll();

    expect(screen.getByRole('link', { name: 'Key takeaways' })).toHaveAttribute(
      'aria-current',
      'location',
    );
    expect(screen.getByText('0% read · about 8 min left')).toBeVisible();

    // 600px read of the 1200px of travel (2000 − (920 − 120)).
    layout({ bodyTop: -480, bodyHeight: 2000, sectionTops: [-480, 100, 700] });
    await scroll();

    expect(screen.getByRole('link', { name: 'What A1c measures' })).toHaveAttribute(
      'aria-current',
      'location',
    );
    expect(screen.getByRole('link', { name: 'Key takeaways' })).not.toHaveAttribute('aria-current');
    expect(screen.getByText('50% read · about 4 min left')).toBeVisible();
    expect(container.querySelector('[style]')).toHaveStyle({ transform: 'scaleX(0.5)' });

    layout({ bodyTop: -3000, bodyHeight: 2000, sectionTops: [-3000, -2400, -1800] });
    await scroll();
    expect(screen.getByText('100% read')).toBeVisible();
  });

  it('counts a short article as read', async () => {
    render(<Article />);
    layout({ bodyTop: 200, bodyHeight: 300, sectionTops: [200, 300, 400] });
    await scroll();

    expect(screen.getByText('100% read')).toBeVisible();
  });

  it('stops listening when it leaves the page', () => {
    const remove = jest.spyOn(window, 'removeEventListener');
    const { unmount } = render(<Article />);

    unmount();
    expect(remove).toHaveBeenCalledWith('scroll', expect.any(Function));
    remove.mockRestore();
  });
});
