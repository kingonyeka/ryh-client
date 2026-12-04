import { expect, test } from '@playwright/test';

test('the contact form checks the fields, then says how else to reach us', async ({ page }) => {
  await page.goto('/contact');
  await expect(page).toHaveTitle('Contact us | Reclaim Your Health');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Talk to the Reclaim team' }),
  ).toBeVisible();

  const send = page.getByRole('button', { name: 'Send request' });
  await send.click();
  await expect(page.getByRole('textbox', { name: 'Full name' })).toBeFocused();
  await expect(page.getByText('Choose a request type.')).toBeVisible();

  await page.getByRole('textbox', { name: 'Full name' }).fill('Jane Test');
  await page.getByRole('textbox', { name: 'Email' }).fill('test@example.com');
  await page.getByRole('combobox', { name: 'Request type' }).selectOption('Courses');
  // The label carries the checkbox's 44px hit area, so click it as a person would.
  const consent = 'I agree that Reclaim can contact me about this request.';
  await page.getByText(consent).click();
  await expect(page.getByRole('checkbox', { name: consent })).toBeChecked();
  await send.click();

  // TODO(contact): when the endpoint exists, expect the "Message sent" dialog instead.
  const alert = page.getByRole('alert').filter({ hasText: 'We can’t send messages' });
  await expect(alert).toContainText('We can’t send messages from the website yet');
  await expect(alert).toContainText('hello@reclaim.example');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
