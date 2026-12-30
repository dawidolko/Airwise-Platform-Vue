/*
 * In the place of html-minifier-terser. vite-ssg brings it in for its option
 * `formatting: 'minify'`, which vite.config.ts leaves at 'none', and no version
 * of it is free of known faults. Turning the option on fails here, loudly,
 * instead of running the faulty code.
 */
export function minify() {
  throw new Error('HTML minifying is off: html-minifier-terser has no patched version.');
}
