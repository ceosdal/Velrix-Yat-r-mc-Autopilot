import type { DiscoverySourceAdapter, DiscoveryTarget } from '../discovery.js';
import type { InvestorProfile } from '../types.js';
import { containsAny, extractEmails, extractLinks, extractTitle, fetchText, stripHtml } from '../web.js';

const INVESTOR_KEYWORDS = ['investor', 'venture', 'partner', 'fund', 'angel', 'capital', 'vc', 'seed'];

function synthesizeProfile(sourceName: string, pageUrl: string, pageTitle: string, pageText: string, linkText = ''): InvestorProfile {
  const emails = extractEmails(pageText);
  const title = linkText || pageTitle || sourceName;
  return {
    name: title.replace(/\s+/g, ' ').trim(),
    firm: pageTitle || sourceName,
    contactName: '',
    email: emails[0],
    linkedin: '',
    website: pageUrl,
    thesisTags: [],
    stage: 'unknown',
    geography: 'global',
    checkSize: 'unknown',
    source: sourceName,
    notes: pageText.slice(0, 240)
  };
}

export function createPublicSiteAdapter(name: string, urls: string[]): DiscoverySourceAdapter {
  return {
    name,
    async search(target: DiscoveryTarget): Promise<InvestorProfile[]> {
      const results: InvestorProfile[] = [];
      const searchTerms = [...target.thesis, ...target.keywords, ...target.stage, ...target.geography, ...target.checkSize]
        .map((term) => term.toLowerCase())
        .filter(Boolean);

      for (const url of urls) {
        const html = await fetchText(url);
        if (!html) continue;

        const text = stripHtml(html);
        const title = extractTitle(html);
        const relevantPage = containsAny(`${title} ${text}`, [...INVESTOR_KEYWORDS, ...searchTerms]);
        if (!relevantPage) continue;

        const base = new URL(url).origin;
        const links = extractLinks(html, base);
        const candidateLinks = links.filter((link) => containsAny(`${link.text} ${link.href}`, [...INVESTOR_KEYWORDS, ...searchTerms]));

        if (candidateLinks.length === 0) {
          results.push(synthesizeProfile(name, url, title, text));
          continue;
        }

        for (const link of candidateLinks.slice(0, 6)) {
          const linkedHtml = await fetchText(link.href);
          const linkedText = linkedHtml ? stripHtml(linkedHtml) : text;
          const linkedTitle = linkedHtml ? extractTitle(linkedHtml) : title;
          results.push(synthesizeProfile(name, link.href, linkedTitle, linkedText, link.text));
        }
      }

      return results;
    }
  };
}
