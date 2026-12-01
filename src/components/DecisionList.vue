<!--
  The three everyday decisions for the visitor's place: when to air the room,
  when to run or walk outside, and how long children can play outside. Each
  row gives the answer first and the reason underneath.
-->
<script setup lang="ts">
import { computed } from 'vue';
import { AppWindow, Baby, Footprints } from '@lucide/vue';
import { useI18n, type MessageKey } from '@/i18n';
import type { Advice } from '@/lib/advice';
import { whenPhrase } from '@/lib/when';
import BandLabel from './BandLabel.vue';

const props = defineProps<{ advice: Advice; timezone: string }>();
const { t, locale } = useI18n();

const when = (iso: string) => whenPhrase(iso, props.timezone, locale.value);
const bandWord = (band: number) => t(`band.${band}` as MessageKey).toLocaleLowerCase(locale.value);

const airing = computed(() => {
  const a = props.advice.airing;
  if (a.kind === 'now')
    return {
      value: t('decide.airing.now'),
      detail: a.until
        ? t('decide.airing.nowUntil', { when: when(a.until) })
        : t('decide.airing.nowAllDay'),
    };
  if (a.kind === 'wait')
    return {
      value: t('decide.airing.wait', { when: when(a.from) }),
      detail: t('decide.airing.waitDetail'),
    };
  return {
    value: t('decide.airing.brief', { when: when(a.at) }),
    detail: t('decide.airing.briefDetail'),
  };
});

const run = computed(() => {
  const r = props.advice.run;
  if (!r) return { value: t('decide.run.none'), detail: '' };
  if (!r.ok)
    return {
      value: t('decide.run.indoor'),
      detail: t('decide.run.indoorDetail', { when: when(r.at), band: bandWord(r.band) }),
    };
  return {
    value: r.isNow ? t('decide.run.now') : t('decide.run.at', { when: when(r.at) }),
    detail: t('decide.run.detail', { band: bandWord(r.band), eaqi: r.eaqi }),
  };
});

const child = computed(() => {
  const c = props.advice.child;
  if (c.kind === 'fine')
    return { value: t('decide.child.fine'), detail: t('decide.child.fineDetail') };
  const detail = c.until
    ? t('decide.child.until', { when: when(c.until) })
    : t('decide.child.allDay');
  return { value: t(c.kind === 'limit' ? 'decide.child.limit' : 'decide.child.indoors'), detail };
});
</script>

<template>
  <section class="decisions panel" aria-labelledby="decisions-title">
    <header class="decisions__head">
      <h2 id="decisions-title">{{ t('decide.title') }}</h2>
      <p>
        {{ t('decide.nowIs') }}
        <BandLabel :band="advice.now.band" :suffix="t('decide.index', { eaqi: advice.now.eaqi })" />
      </p>
    </header>
    <dl class="decisions__list">
      <div class="decision">
        <dt><AppWindow :size="22" aria-hidden="true" />{{ t('decide.airing') }}</dt>
        <dd>
          <span class="decision__value">{{ airing.value }}</span>
          <span class="decision__detail">{{ airing.detail }}</span>
        </dd>
      </div>
      <div class="decision">
        <dt><Footprints :size="22" aria-hidden="true" />{{ t('decide.run') }}</dt>
        <dd>
          <span class="decision__value">{{ run.value }}</span>
          <span v-if="run.detail" class="decision__detail">{{ run.detail }}</span>
        </dd>
      </div>
      <div class="decision">
        <dt><Baby :size="22" aria-hidden="true" />{{ t('decide.child') }}</dt>
        <dd>
          <span class="decision__value">{{ child.value }}</span>
          <span class="decision__detail">{{ child.detail }}</span>
        </dd>
      </div>
    </dl>
    <p class="decisions__note muted">{{ t('decide.note') }}</p>
  </section>
</template>

<style scoped>
.decisions {
  padding: clamp(1.25rem, 3vw, 2rem);
  border-radius: var(--radius-lg);
}

.decisions__head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem 1.5rem;
}

.decisions__head p {
  color: var(--ink-soft);
}

.decisions__list {
  margin: 1.25rem 0 0;
}

.decision {
  display: grid;
  gap: 0.35rem 1.5rem;
  padding-block: 1.1rem;
  border-top: 1px solid var(--line);
}

.decision dt {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-weight: 600;
  color: var(--ink-soft);
}

.decision dt svg {
  color: var(--accent);
  flex: none;
}

.decision dd {
  margin: 0;
  display: grid;
  gap: 0.2rem;
}

.decision__value {
  font-family: var(--font-display);
  font-variation-settings: 'SOFT' 100;
  font-weight: 560;
  font-size: var(--step-2);
  line-height: 1.2;
}

.decision__detail {
  color: var(--ink-soft);
  max-width: var(--measure);
}

.decisions__note {
  margin-top: 0.75rem;
  font-size: var(--step--1);
}

@media (min-width: 48rem) {
  .decision {
    grid-template-columns: 14rem 1fr;
    align-items: baseline;
  }
}
</style>
