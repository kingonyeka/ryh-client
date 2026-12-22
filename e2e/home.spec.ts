import { expect, test } from '@playwright/test';

test('the landing page leads to sign-up', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Reclaim Your Health');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Feel lighter. Live fuller.' }),
  ).toBeVisible();
  await expect(page.getByRole('region', { name: 'What members are saying' })).toBeVisible();

  await page.getByRole('link', { name: 'Create an Account' }).click();

  await expect(page).toHaveURL('/signup');
  await expect(page.getByRole('heading', { level: 1, name: 'Create your account' })).toBeVisible();
});

test('the six drivers can be explored from the list and the arrows', async ({ page }) => {
  await page.goto('/');
  const drivers = page.getByRole('region', { name: 'Six things that decide your weight.' });

  await drivers.getByRole('tab', { name: /Sleep & stress/ }).click();
  await expect(drivers.getByRole('heading', { level: 3, name: 'Sleep & stress' })).toBeVisible();
  await expect(drivers.getByText('Waking up tired')).toBeVisible();

  await drivers.getByRole('button', { name: 'Next driver' }).click();
  await expect(drivers.getByRole('heading', { level: 3, name: 'Muscle & movement' })).toBeVisible();
  await expect(drivers.getByRole('tab', { name: /Muscle & movement/ })).toHaveAttribute(
    'aria-selected',
    'true',
  );

  await drivers.getByRole('button', { name: 'Previous driver' }).click();
  await expect(drivers.getByRole('heading', { level: 3, name: 'Sleep & stress' })).toBeVisible();
});

test('the drivers move on by themselves until one is picked; phones get no photo', async ({
  page,
}) => {
  await page.clock.install();
  await page.goto('/');
  const drivers = page.getByRole('region', { name: 'Six things that decide your weight.' });
  await drivers.scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0);
  // The timer starts once the section is seen on screen; its progress line runs from then.
  await expect(drivers.getByTestId('driver-progress')).toHaveCSS('animation-play-state', 'running');

  await page.clock.runFor(6_000);
  await expect(drivers.getByRole('tab', { name: /Belly & visceral fat/ })).toHaveAttribute(
    'aria-selected',
    'true',
  );

  await drivers.getByRole('tab', { name: /Hunger & cravings/ }).click();
  await expect(drivers.getByRole('button', { name: 'Play drivers' })).toBeVisible();
  await page.clock.runFor(30_000);
  await expect(drivers.getByRole('tab', { name: /Hunger & cravings/ })).toHaveAttribute(
    'aria-selected',
    'true',
  );

  await page.setViewportSize({ width: 393, height: 852 });
  await expect(drivers.getByRole('img', { name: /./ })).toBeHidden();
  await expect(drivers.getByRole('tabpanel').getByText('Driver 03 of 06')).toBeVisible();
  // No list on phones: the arrows move on, and the timer runs along the card's top.
  await expect(drivers.getByRole('tablist')).toBeHidden();
  await expect(drivers.getByTestId('driver-card-progress')).toHaveCount(0);
  await drivers.getByRole('button', { name: 'Play drivers' }).click();
  await expect(drivers.getByTestId('driver-card-progress')).toHaveCSS('display', 'block');
});

test('call-to-action pairs sit side by side on phones', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/');

  const assessment = page.getByRole('link', { name: 'Take the free assessment' }).first();
  const signup = page.getByRole('link', { name: 'Create an Account' });
  const [left, right] = await Promise.all([assessment.boundingBox(), signup.boundingBox()]);
  expect(left?.y).toBe(right?.y);
  expect(left?.height).toBe(right?.height);
  expect((right?.x ?? 0) + (right?.width ?? 0)).toBeLessThanOrEqual(320);
});

test('the coaching teaser leads to the coaching page; the stories loop round', async ({ page }) => {
  await page.goto('/');

  const stories = page.getByRole('region', { name: 'Real people. Real lives.' });
  await expect(stories.getByRole('figure')).toHaveCount(3);
  // The story card at the row's left edge.
  const firstShown = () =>
    stories.getByRole('list').evaluate((row) => {
      const left = row.getBoundingClientRect().left;
      const card = [...row.children].find(
        (item) => Math.abs(item.getBoundingClientRect().left - left) < 2,
      );
      return card?.querySelector('figcaption p')?.textContent ?? '';
    });
  await expect.poll(firstShown).toContain('Kim');
  // Backwards from the first story loops round to the last one.
  await stories.getByRole('button', { name: 'Previous story' }).click();
  await expect.poll(firstShown).toBe('Markus');
  await stories.getByRole('button', { name: 'Next story' }).click();
  await stories.getByRole('button', { name: 'Next story' }).click();
  await expect.poll(firstShown).toBe('Monica');

  await page
    .getByRole('region', { name: 'A coaching, not a diet.' })
    .getByRole('link', { name: 'Explore the coaching' })
    .click();
  await expect(page).toHaveURL('/coaching');
});

test('the FAQ opens answers and the community button says it is coming soon', async ({ page }) => {
  await page.goto('/');

  const question = page.getByRole('button', { name: 'Will this replace my medication?' });
  await expect(question).toHaveAttribute('aria-expanded', 'false');
  const faq = page.getByRole('region', { name: "Questions? We've got answers." });
  await faq.scrollIntoViewIfNeeded();
  // All answers start closed, so the list reserves room for the tallest one once the page runs.
  await expect
    .poll(() =>
      faq.evaluate(
        (el) => el.querySelector('[data-accordion-item]')?.parentElement?.style.minHeight,
      ),
    )
    .toMatch(/px$/);
  const heightBefore = (await faq.boundingBox())?.height;
  await question.click();
  await expect(page.getByText(/works alongside the care you already have/)).toBeVisible();
  // One answer at a time, and the section keeps its height (user).
  await expect(page.getByRole('button', { name: 'Is this a diagnosis?' })).toHaveAttribute(
    'aria-expanded',
    'false',
  );
  await expect.poll(async () => (await faq.boundingBox())?.height).toBe(heightBefore);

  // No community link yet: the button shows but does nothing (user, 2026-12-22).
  const community = page
    .getByRole('region', { name: 'Start with what your body is telling you.' })
    .getByRole('button', { name: /Join our community/ });
  await expect(community).toHaveAttribute('aria-disabled', 'true');
});

test('the header and footer reach every public page and sign in', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'About' }).click();
  await expect(page).toHaveURL('/about');
  await expect(page).toHaveTitle('About | Reclaim Your Health');
  await expect(
    page.getByRole('heading', { level: 1, name: /We help people understand their bodies/ }),
  ).toBeVisible();
  await expect(
    page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'About' }),
  ).toHaveAttribute('aria-current', 'page');

  await page
    .getByRole('navigation', { name: 'Footer' })
    .getByRole('link', { name: 'Medical disclaimer' })
    .click();
  await expect(page).toHaveURL('/medical-disclaimer');
  await expect(page.getByRole('heading', { level: 1, name: 'Medical disclaimer' })).toBeVisible();

  await page.getByRole('link', { name: 'Sign in' }).click();
  await expect(page).toHaveURL('/login');
});

test('on small screens the header links are behind a menu', async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto('/');

  const menu = page.getByRole('button', { name: 'Menu' });
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeHidden();
  await menu.click();
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'Courses' })
    .click();

  await expect(page).toHaveURL('/courses');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Learn at your own pace.' }),
  ).toBeVisible();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
});

test('health endpoint responds', async ({ request }) => {
  const res = await request.get('/api/health');
  expect(res.ok()).toBeTruthy();
  expect(await res.json()).toEqual({ status: 'ok' });
});
