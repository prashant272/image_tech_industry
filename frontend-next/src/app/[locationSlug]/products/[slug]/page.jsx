import { notFound } from 'next/navigation';
import { getLocationBySlug } from '@/lib/locations';
import ProductDetail from '@/pages-components/ProductDetail';
import Products from '@/pages-components/Products';

export async function generateMetadata({ params }) {
  const { locationSlug, slug } = await params;
  const location = await getLocationBySlug(locationSlug);
  const city = location?.name || 'Delhi';

  const formatted = (slug || '')
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  return {
    title: `${formatted} in ${city} | Imagetech Industries`,
    description: `Buy ${formatted} in ${city} directly from manufacturer and supplier Imagetech Industries.`,
  };
}

export default async function LocationProductDetailPage({ params }) {
  const { locationSlug, slug } = await params;
  const location = await getLocationBySlug(locationSlug);
  if (!location) notFound();

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || 'http://localhost:5000/api';
  try {
    const res = await fetch(`${apiUrl}/products`, { next: { revalidate: 60 } });
    if (res.ok) {
      const products = await res.json();
      if (!products.some(p => p.slug === slug)) {
        const target = slug.toLowerCase().trim();
        const [catRes, subRes] = await Promise.all([
          fetch(`${apiUrl}/categories`, { next: { revalidate: 300 } }),
          fetch(`${apiUrl}/subcategories`, { next: { revalidate: 300 } }),
        ]);
        const categories = catRes.ok ? await catRes.json() : [];
        const subcategories = subRes.ok ? await subRes.json() : [];
        const isCatOrSub =
          categories.some(c => c.status === 'Active' && (c.slug?.toLowerCase() === target || c.name?.toLowerCase().replace(/\s+/g, '-') === target)) ||
          subcategories.some(s => s.status === 'Active' && (s.slug?.toLowerCase() === target || s.name?.toLowerCase().replace(/\s+/g, '-') === target));
        if (isCatOrSub) {
          return <Products initialCategorySlug={slug} />;
        }
        notFound();
      }
    }
  } catch (err) {
    // continue
  }

  return <ProductDetail />;
}
