import { home, portfolioPages, socialProfiles, type Page } from './pages';
import { PROJECTS, projectsUpdated } from './projects';

const siteUrl = 'https://www.divyanshverma.in/';
const siteName = 'Divyansh Verma';
const personId = siteUrl + '#divyansh-verma';
const websiteId = siteUrl + '#website';
const shareImage = siteUrl + 'divyansh-verma-portfolio.png';
const homeImage = siteUrl + 'divyansh-verma-starfield.webp';
const imageAlt = 'Divyansh Verma’s handwritten signature beneath a field of stars';
// The three entry points share one portfolio. Update only for substantive content changes.
const lastModified = projectsUpdated;

export function canonicalUrl(id: Page) {
  return id === 'home' ? siteUrl : siteUrl + id;
}

export function sitemapXml() {
  const entries = portfolioPages.map(({ id }) => [
    '  <url>',
    `    <loc>${canonicalUrl(id)}</loc>`,
    `    <lastmod>${lastModified}</lastmod>`,
    ...(id === home.id ? [`    <image:image><image:loc>${homeImage}</image:loc></image:image>`] : []),
    '  </url>',
  ].join('\n'));
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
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
  description: 'Web developer based in India.',
  jobTitle: 'Web Developer',
  homeLocation: { '@type': 'Country', name: 'India' },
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
        image: new URL(project.cover, siteUrl).href,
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
      dateModified: lastModified,
      primaryImageOfPage: page.id === home.id ? {
        '@type': 'ImageObject',
        url: homeImage,
        width: 1200,
        height: 1200,
        caption: imageAlt,
      } : undefined,
      isPartOf: { '@id': websiteId },
      about: { '@id': personId },
      mainEntity: listing ?? { '@id': personId },
    }],
  };
  return (
    <>
      <title>{page.title}</title>
      <meta name="description" content={page.description} />
      <meta name="robots" content="max-image-preview:large" />
      <meta name="author" content={siteName} />
      <link rel="canonical" href={url} />
      <link rel="icon" type="image/png" sizes="192x192" href="/favicon.png" />
      {page.id === home.id && socialProfiles.map(({ href }) => <link key={href} rel="me" href={href} />)}
      <meta property="og:type" content={page.id === 'home' ? 'profile' : 'website'} />
      <meta property="og:site_name" content={siteName} />
      <meta property="og:title" content={page.title} />
      <meta property="og:description" content={page.description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={shareImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={imageAlt} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:image" content={shareImage} />
      <meta name="twitter:image:alt" content={imageAlt} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
      }} />
    </>
  );
}
