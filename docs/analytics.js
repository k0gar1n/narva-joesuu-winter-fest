// Website actions only. Fienta owns its payment and purchase events.
(() => {
  'use strict';
  const measurementId = 'G-Y2YC35PEE2';
  const clarityProject = document.currentScript?.dataset.clarityProject;
  const preferenceKey = 'wf-analytics-consent';
  const campaignKey = 'wf-campaign';
  const navigationKey = 'wf-navigation-event';
  const campaignKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_id', 'utm_content', 'utm_term'];
  const language = document.documentElement.lang;
  const translations = {
    et: { title: 'Analüütikaküpsised', message: 'Google Analytics ja Microsoft Clarity aitavad meil veebilehte parandada.', accept: 'Nõustun', decline: 'Keeldun', manage: 'Küpsiste seaded', privacy: 'Privaatsus' },
    ru: { title: 'Аналитические cookies', message: 'Google Analytics и Microsoft Clarity помогают нам улучшать сайт.', accept: 'Разрешить', decline: 'Отклонить', manage: 'Настройки cookies', privacy: 'Конфиденциальность' },
    en: { title: 'Analytics cookies', message: 'Google Analytics and Microsoft Clarity help us improve the site.', accept: 'Allow', decline: 'Decline', manage: 'Cookie settings', privacy: 'Privacy' },
  };
  const copy = translations[language] ?? translations.ru;
  const prefix = language === 'et' || language === 'en' ? `/${language}` : '';
  const denied = { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
  let enabled = false;

  const cleanPath = path => path.replace(/^\/(?:et|en)(?=\/)/, '');
  const knownActivities = {
    skating: 'skating', music: 'concert', warmth: 'sauna', market: 'market', hockey: 'hockey', football: 'snow_football',
    'ski-lessons': 'ski_lessons', 'retro-winter': 'retro_winter', 'horse-riding': 'horse_riding', family: 'snow_games',
  };
  function activityFromPath(path) {
    const clean = cleanPath(path);
    if (/^\/skiing(?:\/|$)/.test(clean)) return 'ski_race';
    if (/^\/winter-run(?:\/|$)/.test(clean)) return 'winter_run';
    const cup = clean.match(/^\/winter-cup\/(municipalities|business|open|gymnasium)(?:\/|$)/);
    if (cup) return 'winter_cup_' + cup[1];
    if (/^\/winter-cup(?:\/|$)/.test(clean)) return 'winter_cup';
    const festival = clean.match(/^\/festival\/([^/]+)/);
    return festival ? knownActivities[festival[1]] || '' : '';
  }
  const pageActivity = activityFromPath(location.pathname) || 'festival';
  const pageContext = { site_language: language || 'ru', activity: pageActivity };
  const parameters = new URLSearchParams(location.search);
  const campaign = Object.fromEntries(campaignKeys.filter(key => parameters.get(key)).map(key => [key, parameters.get(key).slice(0, 120)]));

  function readPreference() {
    try {
      const value = JSON.parse(localStorage.getItem(preferenceKey));
      return value?.expires > Date.now() ? value.choice : null;
    } catch {
      return null;
    }
  }
  function loadScript(src) {
    const script = document.createElement('script');
    script.async = true;
    script.src = src;
    document.head.append(script);
  }
  function startAnalytics() {
    if (enabled) return;
    enabled = true;
    if (Object.keys(campaign).length) {
      try { sessionStorage.setItem(campaignKey, JSON.stringify(campaign)); } catch {}
    }
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    const pageUrl = new URL(location.pathname, location.origin);
    for (const [key, value] of Object.entries(campaign)) pageUrl.searchParams.set(key, value);
    // Retain Google campaign attribution without reporting arbitrary URL parameters.
    for (const key of ['gclid', 'gbraid', 'wbraid']) {
      const value = parameters.get(key);
      if (value && /^[a-z0-9_-]{1,150}$/i.test(value)) pageUrl.searchParams.set(key, value);
    }
    window.gtag('consent', 'default', denied);
    window.gtag('consent', 'update', { ...denied, analytics_storage: 'granted' });
    window.gtag('set', 'linker', { domains: ['winterfest.ee', 'fienta.com'], accept_incoming: true });
    window.gtag('js', new Date());
    window.gtag('config', measurementId, { ...pageContext, page_location: pageUrl.href, allow_google_signals: false, allow_ad_personalization_signals: false });
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${measurementId}`);
    if (clarityProject) {
      window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
      window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
      loadScript(`https://www.clarity.ms/tag/${clarityProject}`);
    }
  }
  function stopAnalytics() {
    const wasEnabled = enabled;
    enabled = false;
    try {
      sessionStorage.removeItem(campaignKey);
      sessionStorage.removeItem(navigationKey);
    } catch {}
    if (wasEnabled) {
      window[`ga-disable-${measurementId}`] = true;
      window.gtag('consent', 'update', denied);
      window.clarity?.('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' });
    }
    for (const entry of document.cookie.split(';')) {
      const name = entry.split('=')[0].trim();
      if (!/^(_ga(?:_.+)?|_clck|_clsk)$/.test(name)) continue;
      document.cookie = `${name}=; Max-Age=0; Path=/`;
      document.cookie = `${name}=; Max-Age=0; Path=/; Domain=winterfest.ee`;
    }
    return wasEnabled;
  }
  function savePreference(choice) {
    let persisted = false;
    try {
      localStorage.setItem(preferenceKey, JSON.stringify({ choice, expires: Date.now() + 180 * 86400000 }));
      persisted = true;
    } catch {}
    if (choice === 'allow') startAnalytics();
    else if (stopAnalytics() && persisted) location.reload();
  }

  const banner = document.createElement('aside');
  banner.className = 'wf-consent';
  banner.setAttribute('aria-labelledby', 'wf-consent-title');
  banner.hidden = true;
  banner.innerHTML = `<div class="wf-consent-copy"><strong id="wf-consent-title">${copy.title}</strong><p>${copy.message} <a href="${prefix}/privacy/">${copy.privacy}</a></p></div><div class="wf-consent-actions"><button type="button" data-consent="decline">${copy.decline}</button><button type="button" data-consent="allow">${copy.accept}</button></div>`;
  banner.addEventListener('click', event => {
    const choice = event.target.closest('button')?.dataset.consent;
    if (!choice) return;
    banner.hidden = true;
    savePreference(choice);
    if (openedFromSettings) settings.focus();
  });
  document.body.append(banner);
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'wf-consent-settings';
  settings.textContent = copy.manage;
  let openedFromSettings = false;
  settings.addEventListener('click', () => {
    openedFromSettings = true;
    banner.hidden = false;
    banner.querySelector('button').focus();
  });
  const footer = document.querySelector('footer');
  const privacyLink = footer?.querySelector('a[href$="/privacy/"]');
  if (privacyLink) privacyLink.after(settings);
  else (footer ?? document.body).append(settings);
  const choice = readPreference();
  if (choice === 'allow') startAnalytics();
  else if (choice === 'decline') stopAnalytics();
  else banner.hidden = false;

  function send(name, details = {}) {
    if (enabled) window.gtag('event', name, { ...pageContext, ...details, send_to: measurementId });
  }
  // The previous page can unload before GA4 flushes its event queue. For
  // same-tab internal links, send the action after the destination is loaded.
  function sendNavigation(event, anchor, target, name, details = {}) {
    if (!(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) && (!anchor.target || anchor.target === '_self')) {
      const action = { name, details: { ...pageContext, ...details, from_page: location.pathname }, path: target.pathname, at: Date.now() };
      try {
        sessionStorage.setItem(navigationKey, JSON.stringify(action));
        return;
      } catch {}
    }
    send(name, details);
  }
  if (enabled) {
    try {
      const queued = JSON.parse(sessionStorage.getItem(navigationKey));
      sessionStorage.removeItem(navigationKey);
      if (queued?.path === location.pathname && Date.now() - queued.at < 15000) send(queued.name, queued.details);
    } catch {}
  }

  function forwardCampaign(anchor, target) {
    try {
      const saved = JSON.parse(sessionStorage.getItem(campaignKey));
      if (!saved) return;
      for (const key of campaignKeys) {
        if (!target.searchParams.has(key) && typeof saved[key] === 'string') target.searchParams.set(key, saved[key]);
      }
      anchor.href = target.href;
    } catch {}
  }
  function position(anchor) {
    return anchor.closest('header, [class*="-hero"], .hero') ? 'top' : 'page';
  }

  let pendingCheckout = null;
  let checkoutReported = false;
  document.addEventListener('click', event => {
    const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!enabled || !anchor || event.button !== 0) return;
    const target = new URL(anchor.href, location.href);
    if (target.protocol === 'https:' && target.hostname === 'fienta.com') {
      const checkout = target.pathname.match(/^\/(ru|et|en)\/(.+)/);
      if (!checkout) return;
      forwardCampaign(anchor, target);
      const details = {
        activity: pageActivity,
        registration_type: anchor.matches('[data-open-solo]') ? 'individual' : 'standard',
        checkout_language: checkout[1],
        ticket_event: `/${checkout[2]}`.slice(0, 100),
        button_position: position(anchor),
      };
      pendingCheckout = details;
      checkoutReported = false;
      send('registration_click', details);
      return;
    }
    if (target.hostname === 'forms.gle' || (target.hostname === 'docs.google.com' && target.pathname.startsWith('/forms/'))) {
      const application = cleanPath(location.pathname).split('/')[1];
      send('application_click', { form_type: ['traders', 'volunteers'].includes(application) ? application : pageActivity, button_position: position(anchor) });
      return;
    }
    if (target.hostname === 'maps.app.goo.gl' || target.hostname === 'maps.google.com' || (target.hostname === 'www.google.com' && target.pathname.startsWith('/maps'))) {
      send('directions_click', { button_position: position(anchor) });
      return;
    }
    if (target.origin !== location.origin) return;
    const route = cleanPath(target.pathname);
    if (route === '/programme/' && cleanPath(location.pathname) !== route) sendNavigation(event, anchor, target, 'programme_open');
    if (route === '/visit/travel/' && cleanPath(location.pathname) !== route) sendNavigation(event, anchor, target, 'directions_click', { button_position: position(anchor) });
    const activity = activityFromPath(target.pathname);
    if (activity && activity !== pageActivity) sendNavigation(event, anchor, target, 'select_activity', { activity });
  }, true);

  window.addEventListener('message', event => {
    if (event.origin !== 'https://fienta.com') return;
    const frame = document.getElementById('fienta_iframe');
    if (!frame || event.source !== frame.contentWindow) return;
    const op = event.data?.op || event.data;
    if (op === 'cart_loaded' && pendingCheckout && !checkoutReported) {
      checkoutReported = true;
      send('checkout_open', pendingCheckout);
    }
    if (op === 'hide_fienta_iframe') {
      pendingCheckout = null;
      checkoutReported = false;
    }
  });
})();
