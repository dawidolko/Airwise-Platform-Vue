/*
 * Layout audit: at 320, 360, 390, 768, 1024 and 1440 px, in both themes, no
 * page scrolls sideways and no absolutely or fixed positioned element lies
 * outside the viewport. Console errors and failed requests (which include any
 * Content-Security-Policy violation) fail the run as well.
 */

import { openPage, withSite } from './helpers.mjs';

const WIDTHS = [320, 360, 390, 768, 1024, 1440];

await withSite(async ({ browser, base, paths }) => {
  let problems = 0;
  const errors = [];
  for (const theme of ['light', 'dark']) {
    for (const width of WIDTHS) {
      const context = await browser.newContext({
        colorScheme: theme,
        viewport: { width, height: 800 },
      });
      for (const path of paths) {
        const page = await openPage(context, base, path, errors);
        const result = await page.evaluate(() => {
          const out = [];
          const width = window.innerWidth;
          if (document.documentElement.scrollWidth > width) {
            const wide = [...document.querySelectorAll('body *')]
              .filter((el) => el.getBoundingClientRect().right > width + 1)
              .filter((el) => !el.closest('.table-wrap'))
              .slice(0, 4)
              .map(
                (el) =>
                  `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 30)} ${Math.round(el.getBoundingClientRect().right)}`,
              );
            out.push(
              `horizontal scroll ${document.documentElement.scrollWidth} > ${width}: ${wide.join(' | ')}`,
            );
          }
          for (const el of document.querySelectorAll('body *')) {
            const style = getComputedStyle(el);
            if (style.position !== 'absolute' && style.position !== 'fixed') continue;
            if (style.display === 'none' || style.visibility === 'hidden') continue;
            if (el.closest('.visually-hidden, [hidden]')) continue;
            let clipped = false;
            for (let up = el.parentElement; up && up !== document.body; up = up.parentElement) {
              const overflow = getComputedStyle(up).overflowX;
              if (overflow === 'auto' || overflow === 'scroll' || overflow === 'hidden')
                clipped = true;
            }
            if (clipped) continue;
            const box = el.getBoundingClientRect();
            if (box.width === 0 || box.height === 0) continue;
            if (box.left < -1 || box.right > width + 1) {
              out.push(
                `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 40)} ${Math.round(box.left)}..${Math.round(box.right)}`,
              );
            }
          }
          return out;
        });
        for (const item of result) {
          problems += 1;
          console.log(`[${theme} ${width}] ${path}: ${item}`);
        }
        await page.close();
      }
      await context.close();
    }
  }
  for (const error of errors) {
    problems += 1;
    console.log(`console: ${error}`);
  }
  console.log(
    problems === 0 ? 'layout: no overflow, no console errors' : `layout: ${problems} problem(s)`,
  );
  return problems;
});
