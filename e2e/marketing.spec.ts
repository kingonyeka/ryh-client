import { expect, test, type Page } from '@playwright/test';

// Click-through of the whole marketing site (references/landing page, slice 15). The per-page
// specs cover each page's own behaviour; this one checks the pages hang together.

type MarketingPage = {
  path: string;
  title: string;
  h1: string | RegExp;
  /** The header link marked as the current page; none on home and the legal pages. */
  navItem?: string;
  /** A "coming soon" action in the page itself (the course player isn't built yet). */
  comingSoon?: string;
};

const SITE = 'Reclaim Your Health';

const PAGES: readonly MarketingPage[] = [
  {
    path: '/',
    title: SITE,
    h1: 'Feel lighter. Live fuller.',
    navItem: 'Home',
  },
  {
    path: '/about',
    title: `About | ${SITE}`,
    h1: /We help people understand their bodies/,
    navItem: 'About',
  },
  {
    path: '/coaching',
    title: `The 12-Week Metabolic Reset | ${SITE}`,
    h1: 'The 12-Week Metabolic Reset',
    navItem: 'Services',
  },
  {
    path: '/courses',
    title: `Courses | ${SITE}`,
    h1: 'Learn at your own pace.',
    navItem: 'Courses',
    comingSoon: 'Play the free preview',
  },
  {
    path: '/contact',
    title: `Contact us | ${SITE}`,
    h1: 'Talk to the Reclaim team',
    navItem: 'Contact',
  },
  {
    path: '/products',
    title: `Products | ${SITE}`,
    h1: 'The supplements Dr. Dieter uses with patients',
    navItem: 'Products',
  },
  { path: '/privacy', title: `Privacy policy | ${SITE}`, h1: 'Privacy policy' },
  { path: '/terms', title: `Terms of use | ${SITE}`, h1: 'Terms of use' },
  { path: '/medical-disclaimer', title: `Medical disclaimer | ${SITE}`, h1: 'Medical disclaimer' },
];

/** The header's links; Services opens a menu and has its own tests. */
const NAV_ITEMS = ['About', 'Courses', 'Products', 'Contact'] as const;

function pageFor(path: string) {
  const page = PAGES.find((item) => item.path === path);
  if (!page) throw new Error(`No marketing page at ${path}`);
  return page;
}

async function expectOn(page: Page, path: string) {
  const expected = pageFor(path);
  await expect(page).toHaveURL(path);
  await expect(page.getByRole('heading', { level: 1, name: expected.h1 })).toBeVisible();
}

function mainNav(page: Page) {
  return page.getByRole('navigation', { name: 'Main' });
}

test('every page has its title, one h1 and the right header item marked', async ({ page }) => {
  for (const item of PAGES) {
    await page.goto(item.path);
    await expect(page, item.path).toHaveTitle(item.title);
    await expect(page.getByRole('heading', { level: 1 }), item.path).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1, name: item.h1 }), item.path).toBeVisible();

    const current = mainNav(page).locator('[aria-current]');
    if (item.navItem) {
      await expect(current, item.path).toHaveText(item.navItem);
    } else {
      await expect(current, item.path).toHaveCount(0);
    }
  }
});

test('every link on the marketing site leads somewhere that exists', async ({ page, request }) => {
  // Visits all nine pages, then every page they link to.
  test.slow();
  const paths = new Set<string>();
  const anchors = new Map<string, Set<string>>();

  function addTarget(href: string, from: string) {
    const [path = '', hash] = href.split('#');
    const target = path || from;
    paths.add(target);
    if (hash) anchors.set(target, (anchors.get(target) ?? new Set()).add(hash));
  }

  for (const { path } of PAGES) {
    await page.goto(path);
    const links = await page.locator('a[href]').evaluateAll((anchors) =>
      anchors.map((anchor) => ({
        href: anchor.getAttribute('href') ?? '',
        target: anchor.getAttribute('target'),
        rel: anchor.getAttribute('rel') ?? '',
      })),
    );
    for (const link of links) {
      if (link.target === '_blank') {
        expect(link.rel, `${path} → ${link.href}`).toContain('noopener');
        expect(link.rel, `${path} → ${link.href}`).toContain('noreferrer');
      }
      if (link.href.startsWith('#') || link.href.startsWith('/')) addTarget(link.href, path);
    }
  }

  for (const path of paths) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
  }
  for (const [path, hashes] of anchors) {
    await page.goto(path);
    for (const hash of hashes) {
      await expect(page.locator(`[id="${hash}"]`), `${path}#${hash}`).toHaveCount(1);
    }
  }
});

test('the header reaches every page and the logo comes back home', async ({ page }) => {
  await page.goto('/');

  for (const name of NAV_ITEMS) {
    await mainNav(page).getByRole('link', { name }).click();
    const path = `/${name.toLowerCase()}`;
    await expectOn(page, path);
    await expect(mainNav(page).getByRole('link', { name })).toHaveAttribute('aria-current', 'page');
  }

  await page.getByRole('banner').getByRole('link', { name: SITE }).click();
  await expectOn(page, '/');

  await page.goto('/about');
  await mainNav(page).getByRole('link', { name: 'Home' }).click();
  await expectOn(page, '/');
});

test('the header items run Home to Blog in the drawn order', async ({ page }) => {
  await page.goto('/');

  await expect(mainNav(page).locator('ul > li > :is(a, button)')).toHaveText([
    'Home',
    'About',
    'Services',
    'Courses',
    'Products',
    'Contact',
    'Blog',
  ]);
});

test('Services opens the three ways to work with Dr. Dieter', async ({ page }) => {
  await page.goto('/about');
  const services = mainNav(page).getByRole('button', { name: 'Services' });

  await services.click();
  await expect(page.getByRole('link', { name: 'Book a 30-min call' })).toHaveAttribute(
    'href',
    '/book/time?type=fit',
  );
  await page.keyboard.press('Escape');
  await expect(page.getByRole('link', { name: 'Book a 30-min call' })).toBeHidden();

  // "See the program" sits above the card-wide link, so it opens the program page on its own.
  await services.click();
  await page.getByRole('link', { name: 'See the program' }).click();
  await expectOn(page, '/coaching');
  await expect(services).toHaveAttribute('aria-expanded', 'false');
  await expect(services).toHaveAttribute('aria-current', 'true');

  // Anywhere else on the card is "Join the program" (its link covers the card, so click by
  // position): the safety check comes before the start dates for someone signed out.
  await services.click();
  const title = await page
    .getByRole('heading', { name: '12-Week Metabolic Reset', exact: true })
    .boundingBox();
  if (!title) throw new Error('The program card is not showing');
  await page.mouse.click(title.x + title.width / 2, title.y + title.height / 2);
  // Its Back returns to the page the menu was opened on.
  await expect(page).toHaveURL('/enroll/check?from=%2Fcoaching');
});

test('on phones Services opens inside the menu', async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu' }).click();
  await mainNav(page).getByRole('button', { name: 'Services' }).click();
  await mainNav(page)
    .getByRole('link', { name: /^12-Week Metabolic Reset/ })
    .click();
  await expectOn(page, '/coaching');
});

test('the header stays at the top while the page scrolls', async ({ page }) => {
  await page.goto('/about');
  await page.mouse.wheel(0, 2000);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(1000);

  const header = await page.getByRole('banner').boundingBox();
  expect(header?.y).toBe(0);
  await expect(mainNav(page).getByRole('link', { name: 'Contact' })).toBeInViewport();
});

test('every footer link lands on its page', async ({ page }) => {
  // Visits every page; the dev server compiles each on first load.
  test.slow();
  const footerLinks = [
    ['12-Week Metabolic Reset', '/coaching'],
    ['Complete Metabolic Course', '/courses'],
    ['Stubborn Weight Masterclass', '/courses'],
    ['All courses', '/courses'],
    ['About', '/about'],
    ['Contact', '/contact'],
    ['Privacy', '/privacy'],
    ['Terms', '/terms'],
    ['Medical disclaimer', '/medical-disclaimer'],
  ] as const;

  await page.goto('/');
  for (const [name, path] of footerLinks) {
    await page.getByRole('navigation', { name: 'Footer' }).getByRole('link', { name }).click();
    await expectOn(page, path);
  }

  await page
    .getByRole('navigation', { name: 'Footer' })
    .getByRole('link', { name: 'Our physician' })
    .click();
  await expect(page).toHaveURL('/about#physician');

  for (const name of ['30-min Fit Consultation', '75-min Strategy Session']) {
    await page.goto('/contact');
    await page.getByRole('navigation', { name: 'Footer' }).getByRole('link', { name }).click();
    await expect(page).toHaveURL('/#consultations');
    // The landing page is the heaviest to render on the dev server; give the scroll time to land.
    await expect(
      page.getByRole('heading', { level: 2, name: 'Start with a doctor who listens.' }),
    ).toBeInViewport({ timeout: 15_000 });
  }
});

test('the landing page leads from its courses to the full catalogue', async ({ page }) => {
  await page.goto('/');
  await page
    .getByRole('region', { name: 'Learn at your own pace.' })
    .getByRole('link', { name: 'Browse all courses' })
    .click();
  await expectOn(page, '/courses');
});

test('the pages point people to contact and to the privacy notice', async ({ page }) => {
  await page.goto('/about');
  await page.getByRole('main').getByRole('link', { name: 'Talk to the care team' }).click();
  await expectOn(page, '/contact');

  await page.getByRole('link', { name: 'privacy notice' }).click();
  await expectOn(page, '/privacy');

  for (const path of ['/privacy', '/terms', '/medical-disclaimer']) {
    await page.goto(path);
    await page.getByRole('main').getByRole('link', { name: 'Contact us' }).click();
    await expectOn(page, '/contact');
  }
});

test('on phones the menu reaches every page and closes with Esc', async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Menu' });

  for (const name of NAV_ITEMS) {
    await menu.click();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    await mainNav(page).getByRole('link', { name }).click();
    await expectOn(page, `/${name.toLowerCase()}`);
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
  }

  await menu.click();
  await expect(mainNav(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(mainNav(page)).toBeHidden();
  await expect(menu).toBeFocused();

  await menu.click();
  await page.getByRole('link', { name: 'Sign in' }).locator('visible=true').click();
  await expect(page).toHaveURL('/login');
});

test('every page books a consultation from the header', async ({ page }) => {
  test.slow();
  for (const item of PAGES) {
    await page.goto(item.path);
    await expect(
      page.getByRole('link', { name: 'Book a Consultation' }).first(),
      item.path,
    ).toHaveAttribute('href', '/book?only=consultations');
  }
});

test('actions that are not built yet say so and stay on the page', async ({ page }) => {
  for (const item of PAGES) {
    if (!item.comingSoon) continue;
    await page.goto(item.path);
    for (const name of [item.comingSoon]) {
      const button = page.getByRole('button', { name: `${name} (coming soon)` }).first();
      await expect(button, `${item.path}: ${name}`).toHaveAttribute('aria-disabled', 'true');
      // Playwright won't click an aria-disabled button, so use it the way a keyboard user would.
      await button.focus();
      await page.keyboard.press('Enter');
      await expect(page, `${item.path}: ${name}`).toHaveURL(item.path);
    }
  }
});

test('no page scrolls sideways on a 320px phone', async ({ page }) => {
  test.slow();
  await page.setViewportSize({ width: 320, height: 700 });

  for (const { path } of PAGES) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, path).toBe(0);
  }
});
