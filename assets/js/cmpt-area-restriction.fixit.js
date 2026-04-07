function cmptParseInteger(value, fallback) {
  const number = Number.parseInt(value || '', 10);
  return Number.isFinite(number) ? number : fallback;
}

function cmptNormalizeCountry(value) {
  const country = (value || '').toString().trim().toUpperCase();
  return /^[A-Z]{2}$/.test(country) ? country : '';
}

function cmptParseCountries(value) {
  if (!value)
    return [];

  return value
    .split(',')
    .map(cmptNormalizeCountry)
    .filter(Boolean);
}

function cmptGetByPath(obj, path) {
  if (!path)
    return undefined;

  return path
    .split('.')
    .filter(Boolean)
    .reduce((value, key) => (value && typeof value === 'object' ? value[key] : undefined), obj);
}

function cmptReadConfig(element) {
  return {
    mode: element.dataset.arMode === 'whitelist' ? 'whitelist' : 'blacklist',
    countries: cmptParseCountries(element.dataset.arCountries),
    onFailure: element.dataset.arOnFailure === 'deny' ? 'deny' : 'allow',
    provider: {
      type: element.dataset.arProviderType || 'http-json',
      api: (element.dataset.arProviderApi || '').trim(),
      countryField: element.dataset.arProviderCountryField || 'country',
      timeout: cmptParseInteger(element.dataset.arProviderTimeout, 5000),
    },
  };
}

function cmptComputeState(config, country) {
  if (!country)
    return config.onFailure === 'deny' ? 'blocked' : 'allowed';

  const matched = config.countries.includes(country);
  if (config.mode === 'whitelist')
    return matched ? 'allowed' : 'blocked';

  return matched ? 'blocked' : 'allowed';
}

function cmptFindContent(element) {
  const article = element.closest('article');
  if (article) {
    const withinArticle = article.querySelector('#content');
    if (withinArticle)
      return withinArticle;
  }

  return document.getElementById('content');
}

function cmptApplyState(element, state) {
  const content = cmptFindContent(element);
  const pending = element.querySelector('[data-ar-pending]');
  const blocked = element.querySelector('[data-ar-blocked]');

  element.dataset.arState = state;

  if (content)
    content.hidden = state !== 'allowed';
  if (pending)
    pending.hidden = state !== 'pending';
  if (blocked)
    blocked.hidden = state !== 'blocked';
}

async function cmptFetchCountry(provider) {
  if (!provider.api)
    throw new Error('cmpt-area-restriction provider.api is not configured');

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), provider.timeout);

  try {
    const response = await fetch(provider.api, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok)
      throw new Error(`Request failed with status ${response.status}`);

    const data = await response.json();
    const raw = cmptGetByPath(data, provider.countryField);
    return cmptNormalizeCountry(raw);
  } finally {
    window.clearTimeout(timeout);
  }
}

async function cmptInitAreaRestriction() {
  const elements = document.querySelectorAll('.cmpt-area-restriction[data-ar-enabled="true"]');
  if (!elements.length)
    return;

  const config = cmptReadConfig(elements[0]);
  if (config.provider.type !== 'http-json') {
    const fallbackState = config.onFailure === 'deny' ? 'blocked' : 'allowed';
    elements.forEach((element) => cmptApplyState(element, fallbackState));
    return;
  }

  let country = '';
  try {
    country = await cmptFetchCountry(config.provider);
  } catch {
    country = '';
  }

  elements.forEach((element) => {
    const currentConfig = cmptReadConfig(element);
    const state = cmptComputeState(currentConfig, country);
    cmptApplyState(element, state);
  });
}

if (document.readyState === 'loading')
  document.addEventListener('DOMContentLoaded', cmptInitAreaRestriction, { once: true });
else
  cmptInitAreaRestriction();
