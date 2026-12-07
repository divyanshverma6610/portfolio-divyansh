import { home, portfolioPages, socialProfiles, type Page } from './pages';
import { PROJECTS } from './projects';

const siteUrl = 'https://www.divyanshverma.in/';
const siteName = 'Divyansh Verma';
const personId = siteUrl + '#divyansh-verma';
const websiteId = siteUrl + '#website';

export function canonicalUrl(id: Page) {
  return id === 'home' ? siteUrl : siteUrl + id;
}

export function sitemapXml() {
  const entries = portfolioPages.map(({ id }) => `  <url><loc>${canonicalUrl(id)}</loc></url>`);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');
}

const person = {
  '@type': 'Person',
  '@id': personId,
  name: siteName,
  givenName: 'Divyansh',
  familyName: 'Verma',
  alternateName: 'Divyansh',
  url: siteUrl,
  description: 'Web developer studying at GLA University in Mathura, Uttar Pradesh.',
  jobTitle: 'Web Developer',
  homeLocation: { '@type': 'Place', name: 'Mathura, Uttar Pradesh, India' },
  affiliation: { '@type': 'CollegeOrUniversity', name: 'GLA University', url: 'https://www.gla.ac.in/' },
  sameAs: socialProfiles.map(profile => profile.href),
};

const website = {
  '@type': 'WebSite',
  '@id': websiteId,
  url: siteUrl,
  name: siteName,
  alternateName: 'Divyansh Verma Portfolio',
  publisher: { '@id': personId },
};

const pageTypes = { home: 'ProfilePage', projects: 'CollectionPage', contact: 'ContactPage' } as const;

export function PortfolioHead({ page }: { page: typeof portfolioPages[number] }) {
  const url = canonicalUrl(page.id);
  const listing = page.id === 'projects' ? {
    '@type': 'ItemList',
    itemListElement: PROJECTS.map((project, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'WebApplication',
        name: project.title,
        url: project.link,
        description: project.description,
        image: new URL(project.src, siteUrl).href,
        creator: { '@id': personId },
      },
    })),
  } : undefined;
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [person, website, {
      '@type': pageTypes[page.id],
      '@id': url + '#webpage',
      url,
      name: page.title,
      description: page.description,
      isPartOf: { '@id': websiteId },
      about: { '@id': personId },
      mainEntity: listing ?? { '@id': personId },
    }],
  };
  return (
    <>
      <title>{page.title}</title>
      <meta name="description" content={page.description} />
      <meta name="author" content={siteName} />
      <link rel="canonical" href={url} />
      <link rel="icon" type="image/png" sizes="192x192" href="/favicon.png" />
      {page.id === home.id && socialProfiles.map(({ href }) => <link key={href} rel="me" href={href} />)}
      <meta property="og:type" content={page.id === 'home' ? 'profile' : 'website'} />
      <meta property="og:site_name" content={siteName} />
      <meta property="og:title" content={page.title} />
      <meta property="og:description" content={page.description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={siteUrl + 'portfolio-preview.png'} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content="Divyansh Verma, web developer in Mathura" />
      <meta name="twitter:card" content="summary_large_image" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
      }} />
    </>
  );
}
