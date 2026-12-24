import { createPublicSiteAdapter } from './publicSite.js';

export function buildDefaultSourceAdapters() {
  return [
    createPublicSiteAdapter('OpenVC', ['https://www.openvc.app/investor-database']),
    createPublicSiteAdapter('Gust', ['https://gust.com']),
    createPublicSiteAdapter('F6S', ['https://www.f6s.com'])
  ];
}
