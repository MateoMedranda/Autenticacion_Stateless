import { config } from './config/env.js';
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DNS,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0,
  enabled: Boolean(process.env.SENTRY_DNS),
});

export { Sentry };