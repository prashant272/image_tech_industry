import ProductDetailPage, { generateMetadata as baseGenerateMetadata } from '../page';

export async function generateMetadata({ params }) {
  const { productSlug } = await params;
  return baseGenerateMetadata({ params: Promise.resolve({ slug: productSlug }) });
}

export default async function CategoryProductDetailPage({ params }) {
  const { productSlug } = await params;
  return ProductDetailPage({ params: Promise.resolve({ slug: productSlug }) });
}
