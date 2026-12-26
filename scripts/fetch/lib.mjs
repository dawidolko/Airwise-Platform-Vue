/*
 * Shared helpers for the data jobs in scripts/fetch.
 *
 * Every job identifies itself with the same User-Agent, retries a failed
 * request a few times with a growing pause, keeps a minimum gap between
 * requests so a source's rate limit is never approached, and writes its
 * snapshot atomically so a failed run never leaves half a file in data/.
 * createLimiter: Creates a fetcher that runs at most `concurrency` requests at once and starts them no closer
 * together than `gapMs`.
 * getJson: Fetches JSON with the shared User-Agent and up to three retries. A 429 or a 5xx is retried after a
 * pause; any other error status fails at once.
 * writeSnapshot: Writes pretty JSON through a temporary file, so the target is never half written.
 * stringify: Serialises JSON with the top-level keys on their own lines and every record of a top-level list
 * on a single line, which keeps the hourly diffs of data/ readable (one changed line per station) and the
 * files small.
 * readSnapshot: Reads a snapshot written earlier, or returns null when there is none yet.
 * round1: Rounds a measurement to one decimal place, keeping null as null.
 * warsawToIso: Converts a wall-clock time in Europe/Warsaw ("2026-12-01 17:00:00"), which is how GIOŚ reports
 * every timestamp, into an ISO string with the right offset.
 * logger: Logs a line prefixed with the job name, never with any header or key value.
 */

import { mkdir, rename, writeFile, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const USER_AGENT = 'Airwise/1.0 (+https://github.com/dawidolko/Airwise-Platform-Vue)';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

export function createLimiter({ concurrency = 4, gapMs = 100 } = {}) {
  let active = 0;
  let lastStart = 0;
  const queue = [];

  const pump = async () => {
    if (active >= concurrency || queue.length === 0) return;
    active += 1;
    const { task, resolveTask, rejectTask } = queue.shift();
    const wait = Math.max(0, lastStart + gapMs - Date.now());
    lastStart = Date.now() + wait;
    await sleep(wait);
    try {
      resolveTask(await task());
    } catch (error) {
      rejectTask(error);
    } finally {
      active -= 1;
      pump();
    }
  };

  return (task) =>
    new Promise((resolveTask, rejectTask) => {
      queue.push({ task, resolveTask, rejectTask });
      pump();
    });
}

export async function getJson(url, { headers = {}, retries = 3 } = {}) {
  let lastError = new Error(`No response for ${new URL(url).pathname}`);
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    let response;
    try {
      response = await fetch(url, {
        headers: {
          'User-Agent': USER_AGENT,
          Accept: 'application/json, application/ld+json;q=0.9, */*;q=0.5',
          ...headers,
        },
        signal: AbortSignal.timeout(30_000),
      });
    } catch (error) {
      lastError = error;
      await sleep(1500 * (attempt + 1));
      continue;
    }
    if (response.ok) return response.json();
    lastError = new Error(`HTTP ${response.status} for ${new URL(url).pathname}`);
    if (response.status !== 429 && response.status < 500) throw lastError;
    const retryAfter = Number(response.headers.get('retry-after'));
    await sleep(retryAfter > 0 ? retryAfter * 1000 : 2000 * (attempt + 1));
  }
  throw lastError;
}

export async function writeSnapshot(relativePath, value) {
  const target = resolve(ROOT, relativePath);
  await mkdir(dirname(target), { recursive: true });
  const temp = `${target}.tmp`;
  await writeFile(temp, `${stringify(value)}\n`, 'utf8');
  await rename(temp, target);
  return target;
}

export function stringify(value, indent = '') {
  if (indent.length >= 2) return JSON.stringify(value);
  if (Array.isArray(value)) {
    if (value.every((item) => item === null || typeof item !== 'object'))
      return JSON.stringify(value);
    const inner = `${indent} `;
    return `[\n${value.map((item) => inner + stringify(item, inner)).join(',\n')}\n${indent}]`;
  }
  if (value && typeof value === 'object') {
    const entries = Object.entries(value).filter(([, item]) => item !== undefined);
    if (entries.length === 0) return '{}';
    const inner = `${indent} `;
    return `{\n${entries.map(([key, item]) => `${inner}${JSON.stringify(key)}: ${stringify(item, inner)}`).join(',\n')}\n${indent}}`;
  }
  return JSON.stringify(value);
}

export async function readSnapshot(relativePath) {
  try {
    return JSON.parse(await readFile(resolve(ROOT, relativePath), 'utf8'));
  } catch {
    return null;
  }
}

export function round1(value) {
  return typeof value === 'number' && Number.isFinite(value) ? Math.round(value * 10) / 10 : null;
}

export function warsawToIso(local) {
  if (typeof local !== 'string' || !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/.test(local))
    return null;
  const [datePart, timePart] = local.split(' ');
  const [y, m, d] = datePart.split('-').map(Number);
  const [hh, mm, ss = 0] = timePart.split(':').map(Number);
  const asUtc = Date.UTC(y, m - 1, d, hh, mm, ss);
  const offsetMinutes = warsawOffsetMinutes(new Date(asUtc));
  const instant = new Date(asUtc - offsetMinutes * 60_000);
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const abs = Math.abs(offsetMinutes);
  const offset = `${sign}${String(Math.floor(abs / 60)).padStart(2, '0')}:${String(abs % 60).padStart(2, '0')}`;
  const wall = new Date(instant.getTime() + offsetMinutes * 60_000).toISOString().slice(0, 19);
  return `${wall}${offset}`;
}

function warsawOffsetMinutes(date) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Warsaw',
    timeZoneName: 'longOffset',
  }).formatToParts(date);
  const name = parts.find((part) => part.type === 'timeZoneName')?.value ?? 'GMT+01:00';
  const match = /GMT([+-])(\d{2}):(\d{2})/.exec(name);
  if (!match) return 60;
  const minutes = Number(match[2]) * 60 + Number(match[3]);
  return match[1] === '-' ? -minutes : minutes;
}

export function logger(job) {
  return (message) => console.log(`[${job}] ${message}`);
}
