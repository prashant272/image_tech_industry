import { notFound } from 'next/navigation';
import ProductDetail from '@/pages-components/ProductDetail';
import Products from '@/pages-components/Products';
import { buildPageMetadata, productJsonLd, breadcrumbJsonLd } from '@/lib/seo';
import JsonLd from '@/components/seo/JsonLd';
import { resolveProductAndLocation } from '@/lib/productResolver';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

async function resolveCategoryOrSubcategory(slug) {
  try {
    const target = slug.toLowerCase().trim();
    const [catRes, subRes] = await Promise.all([
      fetch(`${API_BASE}/categories`, { next: { revalidate: 300 } }),
      fetch(`${API_BASE}/subcategories`, { next: { revalidate: 300 } }),
    ]);
    const categories = catRes.ok ? await catRes.json() : [];
    const subcategories = subRes.ok ? await subRes.json() : [];

    const matchedSub = (subcategories || []).find(
      (s) =>
        s.status === 'Active' &&
        (s.slug?.toLowerCase() === target ||
          s.name?.toLowerCase() === target ||
          s.name?.toLowerCase().replace(/\s+/g, '-') === target)
    );
    if (matchedSub) return { item: matchedSub, type: 'subcategory' };

    const matchedCat = (categories || []).find(
      (c) =>
        c.status === 'Active' &&
        (c.slug?.toLowerCase() === target ||
          c.name?.toLowerCase() === target ||
          c.name?.toLowerCase().replace(/\s+/g, '-') === target)
    );
    if (matchedCat) return { item: matchedCat, type: 'category' };
  } catch (err) {
    console.error('Error resolving category/subcategory:', err);
  }
  return null;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { product, location, isLocationPseo } = await resolveProductAndLocation(slug);

  if (!product) {
    const catMatch = await resolveCategoryOrSubcategory(slug);
    if (catMatch) {
      return buildPageMetadata({
        title: `${catMatch.item.name} | ImageTech Industries`,
        description: `Explore ${catMatch.item.name} manufactured and supplied by ImageTech Industries for printing, packaging and coating applications.`,
        path: `/products/${slug}`,
      });
    }
    return buildPageMetadata({
      title: "Product Not Found",
      description: "The requested industrial product was not found in our catalogue.",
      path: `/products/${slug}`,
      noindex: true,
    });
  }

  const productName = product.seoTitle || product.name || product.title;
  const cityName = location?.name;
  const stateName = location?.state || cityName;

  const title = isLocationPseo
    ? `${productName} in ${cityName}, ${stateName} | ImageTech Industries`
    : productName;

  const description = isLocationPseo
    ? `Buy ${productName} in ${cityName}, ${stateName} directly from manufacturer & supplier ImageTech Industries. Precision industrial supplies with fast delivery across ${stateName}.`
    : (
        product.seoDescription ||
        product.shortDescription ||
        product.description?.slice(0, 160) ||
        `High-precision ${productName} manufactured by ImageTech Industries for printing, coating and packaging applications.`
      );

  const nonVideoImage = product.images?.find(img => {
    const url = typeof img === 'string' ? img : img?.url;
    return url && !url.match(/\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i) && !url.includes('youtube.com') && !url.includes('youtu.be');
  });
  const ogImageUrl = nonVideoImage?.url || (typeof nonVideoImage === 'string' ? nonVideoImage : (typeof product.images?.[0] === 'string' ? product.images[0] : product.images?.[0]?.url));

  return buildPageMetadata({
    title,
    description,
    path: `/products/${slug}`,
    image: ogImageUrl ? { url: ogImageUrl, width: 800, height: 800, alt: title } : undefined,
  });
}

export default async function ProductDetailPage({ params }) {
  const { slug } = await params;
  const { product, location, isLocationPseo } = await resolveProductAndLocation(slug);

  if (!product) {
    const catMatch = await resolveCategoryOrSubcategory(slug);
    if (catMatch) {
      return <Products initialCategorySlug={slug} />;
    }
    notFound();
  }

  const productName = product.name || product.title;
  const cityName = location?.name;

  const pSchema = productJsonLd({
    name: isLocationPseo ? `${productName} in ${cityName}` : productName,
    description: product.description || product.shortDescription,
    path: `/products/${slug}`,
    images: product.images?.map(img => (typeof img === 'object' ? img.url : img)) || [],
    category: product.category?.name,
  });

  const breadcrumbs = isLocationPseo
    ? [
        { name: "Home", path: "/" },
        { name: "Products", path: "/products" },
        { name: cityName, path: `/${location.slug}` },
        { name: `${productName} in ${cityName}`, path: `/products/${slug}` },
      ]
    : [
        { name: "Home", path: "/" },
        { name: "Products", path: "/products" },
        { name: productName, path: `/products/${slug}` },
      ];

  const bSchema = breadcrumbJsonLd(breadcrumbs);

  return (
    <>
      <JsonLd data={[pSchema, bSchema]} />
      <ProductDetail initialProduct={product} locationData={location} isLocationPseo={isLocationPseo} />
    </>
  );
}
