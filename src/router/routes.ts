/*
 * The route table. Each page exists twice, in Polish at the root and in
 * English under /en/, and carries its page id and locale in the route meta so
 * the layout, the head tags and the language switch can find its twin.
 */

import type { RouteRecordRaw } from 'vue-router';
import type { Locale, PageId } from '@/i18n';

declare module 'vue-router' {
  interface RouteMeta {
    page?: PageId;
    locale?: Locale;
  }
}

const HomePage = () => import('@/pages/HomePage.vue');
const MapPage = () => import('@/pages/MapPage.vue');
const StationPage = () => import('@/pages/StationPage.vue');
const AlertsPage = () => import('@/pages/AlertsPage.vue');
const AboutPage = () => import('@/pages/AboutPage.vue');
const SupportPage = () => import('@/pages/SupportPage.vue');
const NotFoundPage = () => import('@/pages/NotFoundPage.vue');

export const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home-pl', component: HomePage, meta: { page: 'home', locale: 'pl' } },
  { path: '/mapa', name: 'map-pl', component: MapPage, meta: { page: 'map', locale: 'pl' } },
  {
    path: '/stacje/:slug',
    name: 'station-pl',
    component: StationPage,
    meta: { page: 'station', locale: 'pl' },
  },
  {
    path: '/alerty',
    name: 'alerts-pl',
    component: AlertsPage,
    meta: { page: 'alerts', locale: 'pl' },
  },
  {
    path: '/o-danych',
    name: 'about-pl',
    component: AboutPage,
    meta: { page: 'about', locale: 'pl' },
  },
  {
    path: '/wsparcie',
    name: 'support-pl',
    component: SupportPage,
    meta: { page: 'support', locale: 'pl' },
  },
  { path: '/en', name: 'home-en', component: HomePage, meta: { page: 'home', locale: 'en' } },
  { path: '/en/map', name: 'map-en', component: MapPage, meta: { page: 'map', locale: 'en' } },
  {
    path: '/en/stations/:slug',
    name: 'station-en',
    component: StationPage,
    meta: { page: 'station', locale: 'en' },
  },
  {
    path: '/en/alerts',
    name: 'alerts-en',
    component: AlertsPage,
    meta: { page: 'alerts', locale: 'en' },
  },
  {
    path: '/en/about',
    name: 'about-en',
    component: AboutPage,
    meta: { page: 'about', locale: 'en' },
  },
  {
    path: '/en/support',
    name: 'support-en',
    component: SupportPage,
    meta: { page: 'support', locale: 'en' },
  },
  { path: '/404', name: 'not-found-file', component: NotFoundPage, meta: { page: 'notFound' } },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: NotFoundPage,
    meta: { page: 'notFound' },
  },
];
