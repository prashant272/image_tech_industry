import { notFound } from 'next/navigation';
import { getLocationBySlug } from '@/lib/locations';
import Home from '@/pages-components/Home';
import CustomDetails from '@/pages-components/CustomDetails';
import { buildPageMetadata, webPageJsonLd, breadcrumbJsonLd } from '@/lib/seo';
import JsonLd from '@/components/seo/JsonLd';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

async function getCustomPageBySlug(slug) {
  try {
    const res = await fetch(`${API_BASE}/custom-pages/${slug}`, { next: { revalidate: 300 } });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

function stripCityPlaceholders(text) {
  if (typeof text !== 'string') return text;
  return text
    .replace(/\s*\bin\s+\{city\}(\s*,\s*\{state\})?/gi, '')
    .replace(/\s*\{city\}(\s*,\s*\{state\})?/gi, '')
    .replace(/\s*\{state\}/gi, '')
    .replace(/\s+([.,!?])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export async function generateMetadata({ params }) {
  const { locationSlug } = await params;
  const location = await getLocationBySlug(locationSlug);

  if (!location) {
    const customPage = await getCustomPageBySlug(locationSlug);
    if (customPage) {
      return buildPageMetadata({
        title: stripCityPlaceholders(customPage.seoTitle || customPage.title),
        description: stripCityPlaceholders(customPage.seoDescription || customPage.subtitle || ''),
        path: `/${locationSlug}`,
      });
    }
    return buildPageMetadata({
      title: 'Location Not Found',
      description: 'The requested location is not available.',
      path: `/${locationSlug}`,
      noindex: true,
    });
  }

  const title = `Doctor Blades & Dyne Test Pens in ${location.name} | ImageTech Industries`;
  const description = `ImageTech Industries supplies precision doctor blades, dyne test pens, ink mixing rollers and bar coaters in ${location.name}, ${location.state || 'India'}.`;

  return buildPageMetadata({
    title,
    description,
    path: `/${locationSlug}`,
  });
}

export default async function LocationHomePage({ params }) {
  const { locationSlug } = await params;
  const location = await getLocationBySlug(locationSlug);

  if (!location) {
    const customPage = await getCustomPageBySlug(locationSlug);
    if (customPage) {
      return <CustomDetails initialSlug={locationSlug} />;
    }
    notFound();
  }

  const title = `Doctor Blades & Printing Accessories in ${location.name}`;
  const wpSchema = webPageJsonLd({
    type: "WebPage",
    name: title,
    description: `Industrial doctor blade and printing machinery products supplied in ${location.name} by ImageTech Industries.`,
    path: `/${locationSlug}`,
  });

  const bcSchema = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: location.name, path: `/${locationSlug}` },
  ]);

  return (
    <>
      <JsonLd data={[wpSchema, bcSchema]} />
      <Home />
    </>
  );
}
