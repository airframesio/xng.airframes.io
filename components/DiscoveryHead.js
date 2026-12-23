import Head from 'next/head';
import manifest from '../lib/discovery-generated.json';

export default function DiscoveryHead({ path }) {
  const { site, pages } = manifest;
  const page = pages[path];
  if (!page) return <Head><meta name="robots" content="noindex,follow" /></Head>;
  const product = `${site.origin}/#product`;
  const organization = 'https://airframes.io/#organization';
  const root = path === '/';
  const breadcrumbs = [pages['/'], ...(page.parent && pages[page.parent] ? [pages[page.parent]] : []), ...(!root ? [page] : [])];
  const schema = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Organization', '@id': organization, name: 'Airframes', url: 'https://airframes.io/' },
    { '@type': 'WebSite', '@id': `${site.origin}/#website`, url: `${site.origin}/`, name: site.name, publisher: { '@id': organization }, inLanguage: 'en' },
    { '@type': site.productType, '@id': product, name: site.name, url: `${site.origin}/`, description: pages['/'].description, publisher: { '@id': organization }, sameAs: [site.source], ...(site.productType==='SoftwareApplication'?{applicationCategory:'UtilitiesApplication',operatingSystem:site.operatingSystem}:{codeRepository:site.source}) },
    { '@type': 'WebPage', '@id': `${page.canonical}#webpage`, url: page.canonical, name: page.title, description: page.description, isPartOf: { '@id': `${site.origin}/#website` }, about: { '@id': product }, primaryImageOfPage: { '@type':'ImageObject',url:page.image,width:1200,height:630 }, inLanguage:'en' },
    ...(!root ? [{ '@type': 'BreadcrumbList', itemListElement: breadcrumbs.map((p,i)=>({'@type':'ListItem',position:i+1,name:p.headline,item:p.canonical})) }] : []),
  ]};
  return <Head>
    <title>{page.title}</title>
    <meta name="description" content={page.description} />
    <meta name="robots" content="index,follow,max-image-preview:large" />
    <link rel="canonical" href={page.canonical} />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content={site.name} />
    <meta property="og:title" content={page.title} />
    <meta property="og:description" content={page.description} />
    <meta property="og:url" content={page.canonical} />
    <meta property="og:image" content={page.image} />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content={`${site.name} — ${page.headline}`} />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content={page.title} />
    <meta name="twitter:description" content={page.description} />
    <meta name="twitter:image" content={page.image} />
    <meta name="twitter:image:alt" content={`${site.name} — ${page.headline}`} />
    <script type="application/ld+json" key="discovery-schema" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,'\\u003c')}} />
  </Head>;
}
