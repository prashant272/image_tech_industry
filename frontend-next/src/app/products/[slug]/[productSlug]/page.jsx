import ProductDetailPage, { generateMetadata as baseGenerateMetadata } from '../page';
import { absoluteUrl } from '@/lib/seo';

export async function generateMetadata({ params }) {
  const { slug, productSlug } = await params;
  const meta = await baseGenerateMetadata({ params: Promise.resolve({ slug: productSlug }) });
  const ownPath = `/products/${slug}/${productSlug}`;
  const ownUrl = absoluteUrl(ownPath);
  return {
    ...meta,
    alternates: { ...meta?.alternates, canonical: ownUrl },
    openGraph: meta?.openGraph ? { ...meta.openGraph, url: ownUrl } : undefined,
  };
}

export default async function CategoryProductDetailPage({ params }) {
  const { productSlug } = await params;
  return ProductDetailPage({ params: Promise.resolve({ slug: productSlug }) });
}
