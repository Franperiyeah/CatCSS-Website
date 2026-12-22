import { inject } from '@vercel/analytics';
import { injectSpeedInsights } from '@vercel/speed-insights';

function beforeSend(event) {
  const url = new URL(event.url, location.origin);
  return { ...event, url: url.origin + url.pathname };
}

if (window.top === window && location.origin === 'https://catcss.org') {
  inject({ beforeSend });
  injectSpeedInsights({ beforeSend });
}
