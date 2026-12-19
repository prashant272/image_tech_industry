import Home from '@/pages-components/Home';
import { homepageJsonLd, breadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';
import JsonLd from '@/components/seo/JsonLd';
import { getFeaturedProducts } from '@/lib/products';

export const metadata = buildPageMetadata({
  title: 'Doctor Blades, Dyne Test Pens & Ink Mixing Rollers | ImageTech Industries',
  description: 'Leading manufacturer of doctor blades, dyne test pens, ink mixing rollers, bar coaters & stroboscopes for printing and packaging industries in India.',
  path: '/',
});

export default async function HomePage() {
  const schema = homepageJsonLd();
  const bcSchema = breadcrumbJsonLd([{ name: 'Home', path: '/' }]);
  const products = await getFeaturedProducts();

  return (
    <>
      <JsonLd data={[schema, bcSchema]} />
      <Home products={products} />
    </>
  );
}
