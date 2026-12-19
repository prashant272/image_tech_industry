export default function robots() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.imagetechindustries.com';
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/api/', '/_not-found'],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
