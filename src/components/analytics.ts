// Fixed labels keep user input, saved IDs and shared-link payloads out of analytics.
const pages = new Set([
  'home', 'simulatore', 'academy', 'builder', 'storico', 'challenge',
  'presentazione', 'crediti', 'condivisa', 'officina', 'not-found',
])

function track(name: string, page: string, props?: Record<string, string>) {
  const domain = document.querySelector<HTMLMetaElement>('meta[name="restart-analytics-domain"]')?.content
  if (!domain || navigator.doNotTrack === '1' || !pages.has(page)) return

  void fetch('https://plausible.io/api/event', {
    method: 'POST',
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify({ domain, name, url: `https://${domain}/${page === 'home' ? '' : page}`, props }),
    keepalive: true,
  }).catch(() => { /* An analytics failure leaves the demo usable. */ })
}

let lastPage: string | undefined
export function trackPage(page: string) {
  if (lastPage === page) return
  lastPage = page
  track('pageview', page)
}

export function trackExampleScenario(index: number) {
  const scenario = ['planning', 'press', 'multiple'][index]
  if (scenario) track('Scenario', 'officina', { scenario })
}

export function trackScenario(scenario: string) {
  if (['datacenter', 'it', 'backup', 'network', 'storage', 'combined'].includes(scenario)) {
    track('Scenario', 'simulatore', { scenario })
  }
}
