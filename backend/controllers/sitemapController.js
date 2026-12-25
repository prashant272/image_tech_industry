import Product from '../models/Product.js';
import Blog from '../models/Blog.js';
import Location from '../models/Location.js';
import CustomPage from '../models/CustomPage.js';
import Category from '../models/Category.js';
import Subcategory from '../models/Subcategory.js';

const PAGE_SIZE = 45000;

export const generateSitemap = async (req, res) => {
  try {
    const baseUrl = 'https://imagetechindustries.com';
    const sitemapBaseUrl = 'https://api.imagetechindustries.com/api/sitemap.xml';

    // Static Routes
    const staticRoutes = [
      '/',
      '/about',
      '/products',
      '/industries',
      '/blog',
      '/pricing',
      '/contact'
    ];

    // Fetch dynamic content
    const products = await Product.find({}, 'slug updatedAt category').populate('category', 'slug').lean();
    const blogs = await Blog.find({ status: 'Published' }, 'slug updatedAt').lean();
    const locations = await Location.find({ status: 'Active' }, 'slug').lean();
    const customPages = await CustomPage.find({}, 'slug updatedAt').lean();
    const categories = await Category.find({ status: 'Active' }, 'slug updatedAt').lean();
    const subcategories = await Subcategory.find({ status: 'Active' }, 'slug updatedAt').lean();

    const urls = [];

    // 1. Static routes
    staticRoutes.forEach((route) => {
      urls.push({
        loc: `${baseUrl}${route}`,
        changefreq: 'weekly',
        priority: route === '/' ? '1.0' : '0.8',
      });
    });

    // 1b. Category & Subcategory URLs
    categories.forEach((cat) => {
      if (cat.slug) {
        urls.push({
          loc: `${baseUrl}/products/${cat.slug}`,
          lastmod: cat.updatedAt ? new Date(cat.updatedAt).toISOString() : undefined,
          changefreq: 'weekly',
          priority: '0.9',
        });
      }
    });
    subcategories.forEach((sub) => {
      if (sub.slug) {
        urls.push({
          loc: `${baseUrl}/products/${sub.slug}`,
          lastmod: sub.updatedAt ? new Date(sub.updatedAt).toISOString() : undefined,
          changefreq: 'weekly',
          priority: '0.8',
        });
      }
    });

    // 2. Direct Product URLs
    products.forEach((product) => {
      const lastmod = product.updatedAt ? new Date(product.updatedAt).toISOString() : undefined;
      if (product.category?.slug) {
        urls.push({
          loc: `${baseUrl}/products/${product.category.slug}/${product.slug}`,
          lastmod,
          changefreq: 'daily',
          priority: '0.9',
        });
      }
      urls.push({
        loc: `${baseUrl}/products/${product.slug}`,
        lastmod,
        changefreq: 'daily',
        priority: '0.9',
      });
    });

    // 3. Direct Blog URLs
    blogs.forEach((blog) => {
      urls.push({
        loc: `${baseUrl}/blog/${blog.slug}`,
        lastmod: blog.updatedAt ? new Date(blog.updatedAt).toISOString() : undefined,
        changefreq: 'weekly',
        priority: '0.7',
      });
    });

    // 4. Direct Custom Page URLs
    customPages.forEach((page) => {
      urls.push({
        loc: `${baseUrl}/${page.slug}`,
        lastmod: page.updatedAt ? new Date(page.updatedAt).toISOString() : undefined,
        changefreq: 'weekly',
        priority: '0.8',
      });
    });

    // 5. City / Location URLs (pSEO)
    locations.forEach((location) => {
      urls.push({ loc: `${baseUrl}/${location.slug}`, changefreq: 'weekly', priority: '0.9' });
      urls.push({ loc: `${baseUrl}/${location.slug}/about`, changefreq: 'monthly', priority: '0.8' });
      urls.push({ loc: `${baseUrl}/${location.slug}/contact`, changefreq: 'monthly', priority: '0.8' });
      customPages.forEach((page) => {
        urls.push({
          loc: `${baseUrl}/${location.slug}/${page.slug}`,
          lastmod: page.updatedAt ? new Date(page.updatedAt).toISOString() : undefined,
          changefreq: 'weekly',
          priority: '0.8',
        });
      });
    });

    // 6. Product-in-Location URLs (pSEO)
    products.forEach((product) => {
      const lastmod = product.updatedAt ? new Date(product.updatedAt).toISOString() : undefined;
      locations.forEach((location) => {
        urls.push({
          loc: `${baseUrl}/products/${product.slug}-in-${location.slug}`,
          lastmod,
          changefreq: 'weekly',
          priority: '0.8',
        });
      });
    });

    const totalPages = Math.ceil(urls.length / PAGE_SIZE);
    const pageParam = req.query.page ? parseInt(req.query.page, 10) : null;

    // If > 45,000 URLs and no ?page= specified, return a Sitemap Index
    if (!pageParam && totalPages > 1) {
      let indexXml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;
      for (let i = 1; i <= totalPages; i++) {
        indexXml += `\n  <sitemap>\n    <loc>${sitemapBaseUrl}?page=${i}</loc>\n  </sitemap>`;
      }
      indexXml += `\n</sitemapindex>`;
      res.header('Content-Type', 'application/xml');
      return res.send(indexXml);
    }

    const page = pageParam && pageParam >= 1 ? pageParam : 1;
    const start = (page - 1) * PAGE_SIZE;
    const chunk = urls.slice(start, start + PAGE_SIZE);

    let sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;
    chunk.forEach((u) => {
      sitemap += `\n  <url>\n    <loc>${u.loc}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ''}\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`;
    });
    sitemap += `\n</urlset>`;

    res.header('Content-Type', 'application/xml');
    res.send(sitemap);
  } catch (error) {
    console.error('Error generating sitemap:', error);
    res.status(500).send('Error generating sitemap');
  }
};

const escapeXml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

export const generateMerchantFeed = async (req, res) => {
  try {
    const baseUrl = 'https://www.imagetechindustries.com';
    const products = await Product.find({}).populate('category', 'slug name').lean();

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">\n<channel>\n  <title>ImageTech Industries Products</title>\n  <link>${baseUrl}</link>\n  <description>Printing and packaging machinery accessories by ImageTech Industries</description>`;

    products.forEach((p) => {
      const imgs = (p.images || []).filter(
        (u) => typeof u === 'string' && !u.match(/\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i) && !u.includes('youtube.com') && !u.includes('youtu.be')
      );
      const imageLink = imgs[0];
      if (!imageLink) return;

      const prodUrl = p.category?.slug
        ? `${baseUrl}/products/${p.category.slug}/${p.slug}`
        : `${baseUrl}/products/${p.slug}`;
      const price = p.price && Number(p.price) > 0 ? Number(p.price) : 100;

      xml += `\n  <item>\n    <g:id>${escapeXml(p._id)}</g:id>\n    <g:title>${escapeXml(p.title)}</g:title>\n    <g:description>${escapeXml(p.shortDesc || p.title)}</g:description>\n    <g:link>${escapeXml(prodUrl)}</g:link>\n    <g:image_link>${escapeXml(imageLink)}</g:image_link>\n    <g:availability>in_stock</g:availability>\n    <g:price>${price} INR</g:price>\n    <g:brand>ImageTech Industries</g:brand>\n    <g:condition>new</g:condition>\n  </item>`;
    });

    xml += `\n</channel>\n</rss>`;
    res.header('Content-Type', 'application/xml');
    res.send(xml);
  } catch (error) {
    console.error('Error generating merchant feed:', error);
    res.status(500).send('Error generating merchant feed');
  }
};
