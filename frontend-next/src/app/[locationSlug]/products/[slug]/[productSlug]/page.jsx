import LocationProductDetailPage, { generateMetadata as baseGenerateMetadata } from '../page';

export async function generateMetadata({ params }) {
  const { locationSlug, productSlug } = await params;
  return baseGenerateMetadata({ params: Promise.resolve({ locationSlug, slug: productSlug }) });
}

export default async function LocationCategoryProductDetailPage({ params }) {
  const { locationSlug, productSlug } = await params;
  return LocationProductDetailPage({ params: Promise.resolve({ locationSlug, slug: productSlug }) });
}
