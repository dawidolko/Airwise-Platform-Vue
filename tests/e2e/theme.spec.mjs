/*
 * Theme and navigation checks: the theme toggle flips and persists across a
 * reload, the language switch reaches the twin page, and the mobile menu opens,
 * never lets Tab reach the page behind it (the browser's own controls are
 * part of the cycle), closes with Escape and returns focus to its button.
 */

import { openPage, withSite } from './helpers.mjs';

await withSite(async ({ browser, base }) => {
  const errors = [];
  const check = (ok, message) => {
    if (!ok) errors.push(message);
  };
  const context = await browser.newContext({
    colorScheme: 'light',
    viewport: { width: 1280, height: 800 },
  });
  let page = await openPage(context, base, '/', []);
  const theme = () => page.evaluate(() => document.documentElement.dataset.theme);
  check((await theme()) === 'light', 'starts in the system theme');
  await page
    .getByRole('button', { name: /ciemny|dark/i })
    .first()
    .click();
  check((await theme()) === 'dark', 'toggle switches to dark');
  await page.reload({ waitUntil: 'load' });
  check((await theme()) === 'dark', 'dark theme persists after reload');

  await page.getByRole('link', { name: 'English' }).first().click();
  await page.waitForURL('**/en/');
  check((await page.locator('html').getAttribute('lang')) === 'en', 'language switch reaches /en/');
  await page.close();

  const narrow = await browser.newContext({ viewport: { width: 360, height: 740 } });
  page = await openPage(narrow, base, '/', []);
  const opener = page.getByRole('button', { name: /^menu$/i });
  await opener.click();
  check(await page.locator('dialog.drawer').evaluate((el) => el.open), 'menu opens');
  let escaped = false;
  for (let i = 0; i < 12; i += 1) {
    await page.keyboard.press('Tab');
    const outside = await page.evaluate(() => {
      const active = document.activeElement;
      return Boolean(active && active !== document.body && !active.closest('dialog'));
    });
    if (outside) escaped = true;
  }
  check(!escaped, 'focus stays in the menu');
  await page.keyboard.press('Escape');
  check(!(await page.locator('dialog.drawer').evaluate((el) => el.open)), 'Escape closes the menu');
  check(
    await opener.evaluate((el) => el === document.activeElement),
    'focus returns to the menu button',
  );
  await opener.click();
  await page.locator('dialog.drawer a', { hasText: /map/i }).click();
  await page.waitForURL('**/map/');
  check(
    !(await page.locator('dialog.drawer').evaluate((el) => el.open)),
    'menu closes on navigation',
  );

  for (const error of errors) console.log(`theme: ${error}`);
  console.log(
    errors.length === 0
      ? 'theme and navigation: ok'
      : `theme and navigation: ${errors.length} failure(s)`,
  );
  return errors.length;
});
