/*
 * Entry point. vite-ssg renders every route to static HTML at build time and
 * hydrates it in the browser; Pinia holds the visitor's place, the forecast
 * and the alert settings, all of which exist only on the client.
 */

import { ViteSSG } from 'vite-ssg';
import { createPinia } from 'pinia';
import App from './App.vue';
import { routes } from './router/routes';
import '@fontsource-variable/fraunces/soft.css';
import '@fontsource-variable/onest/wght.css';
import './styles/tokens.css';
import './styles/base.css';

export const createApp = ViteSSG(
  App,
  {
    routes,
    base: import.meta.env.BASE_URL,
    scrollBehavior(to, _from, saved) {
      if (saved) return saved;
      if (to.hash) return { el: to.hash };
      return { top: 0 };
    },
  },
  ({ app }) => {
    app.use(createPinia());
  },
);
