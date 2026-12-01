/*
 * Accessibility audit: axe-core with the WCAG 2.2 A and AA rule sets on every
 * main page, Polish and English, in both themes at desktop and 360 px width, with the mobile menu open on
 * a narrow screen. Passing is a floor, not a certificate.
 *
 *   npm run build && npm run test:a11y
 */

import { AxeBuilder } from '@axe-core/playwright';
import { openPage, withSite } from './helpers.mjs';

await withSite(async ({ browser, base, paths }) => {
  let found = 0;
  const errors = [];
  for (const theme of ['light', 'dark']) {
    const context = await browser.newContext({ colorScheme: theme });
    for (const path of paths) {
      const page = await openPage(context, base, path, errors);
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      for (const violation of violations) {
        found += 1;
        console.log(`[${theme}] ${path} ${violation.id}: ${violation.help}`);
        for (const node of violation.nodes.slice(0, 3)) console.log(`    ${node.target.join(' ')}`);
      }
      await page.close();
    }
    const narrow = await browser.newContext({
      colorScheme: theme,
      viewport: { width: 360, height: 740 },
    });
    const page = await openPage(narrow, base, '/', errors);
    await page.getByRole('button', { name: /menu/i }).click();
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    for (const violation of violations) {
      found += 1;
      console.log(`[${theme}] open menu ${violation.id}: ${violation.help}`);
    }
    for (const path of paths) {
      const phone = await openPage(narrow, base, path, errors);
      const result = await new AxeBuilder({ page: phone })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      for (const violation of result.violations) {
        found += 1;
        console.log(`[${theme} 360px] ${path} ${violation.id}: ${violation.help}`);
        for (const node of violation.nodes.slice(0, 3)) console.log(`    ${node.target.join(' ')}`);
      }
      await phone.close();
    }
    await narrow.close();
    await context.close();
  }
  console.log(
    found === 0
      ? `axe: no violations on ${paths.length} pages in both themes, desktop and 360 px`
      : `axe: ${found} violation group(s)`,
  );
  return found;
});
