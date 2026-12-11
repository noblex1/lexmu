import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';

const root = process.cwd();
const posts = JSON.parse(fs.readFileSync(path.join(root, 'content-raw', 'posts.json'), 'utf8').replace(/^\uFEFF/, ''));
const outDir = path.join(root, 'src', 'content', 'insights');
const imgDir = path.join(root, 'public', 'images', 'insights');
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(imgDir, { recursive: true });

const categoryMap = {
  16: 'News',
  17: 'Publications',
  1: 'Commentary',
};

const heroMap = {
  'sample-precedents-for-converting-litigation-to-arbitration': 'arbitration-panel.jpg',
  'how-to-shift-from-litigation-to-arbitration-under-the-accra-rules': 'odr-conference.jpg',
  'arbitration-and-commercial-procedure-in-ghana-moving-disputes-from-litigation-to-institutional-resolution': 'arbitration-panel.jpg',
  'oxfordshire-africa-forum-on-international-arbitration-training-africas-future-arbitrators': 'event-oxfordshire.jpg',
  'lex-mundus-cencla-engages-community-at-pvv-mini-fair': 'pvv-books.jpg',
  'lexmu-assists-with-in-an-international-surrogacy-and-adoption-case': 'family-team.jpg',
  'understanding-international-arbitration-a-lex-mundus-cencla-overview': 'aga-africa.jpg',
  'providers-of-seamless-international-surrogacy-and-adoption-solutions': 'surrogacy-portrait.jpg',
  'consulting-training-and-enforcement-services-by-lexmu-in-capital-markets': 'cyberx-portrait.jpg',
  'what-is-international-arbitration': 'arbitration-panel.jpg',
  'what-is-international-mediation': 'aga-africa.jpg',
  'the-tortoise-speed-approach-why-online-dispute-resolution-odr-matters-in-adr': 'cyberx-address.jpg',
  'bridging-legal-frameworks-with-digital-solutions-implementing-odr-under-the-africa-continental-free-trade-agreement-afcfta': 'cyberx-portrait.jpg',
  'the-imperative-of-harmonized-global-standards-for-odr-cimas-strategic-vision': 'odr-conference.jpg',
  'surrogacy-under-ghanaian-law-legal-procedures-under-act-1027-and-future-developments': 'family-team.jpg',
  'how-to-build-a-virtual-law-firm-that-beats-traditional-firms-by-1-5x': 'virtual-firm.png',
};
const siteHeroMap = {
  'oxfordshire-africa-forum-on-international-arbitration-training-africas-future-arbitrators': 'event-oxfordshire.jpg',
};

const featureOrder = [
  'arbitration-and-commercial-procedure-in-ghana-moving-disputes-from-litigation-to-institutional-resolution',
  'surrogacy-under-ghanaian-law-legal-procedures-under-act-1027-and-future-developments',
  'oxfordshire-africa-forum-on-international-arbitration-training-africas-future-arbitrators',
];

function decode(s) {
  return s
    .replace(/&#8217;/g, '’')
    .replace(/&#8216;/g, '‘')
    .replace(/&#8220;/g, '“')
    .replace(/&#8221;/g, '”')
    .replace(/&#8211;/g, '–')
    .replace(/&#8212;/g, '—')
    .replace(/&#038;/g, '&')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&hellip;/g, '…')
    .replace(/&#8230;/g, '…')
    .replace(/&#039;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

function cleanDescription(html) {
  const text = stripTags(html).replace(/\s*\[…\]\s*$/, '').replace(/\s+/g, ' ').trim();
  if (text.length <= 240) return text;
  const cut = text.slice(0, 240);
  const at = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('; '));
  if (at > 120) return cut.slice(0, at + 1);
  return cut.slice(0, cut.lastIndexOf(' ')) + '…';
}

function stripTags(html) {
  return decode(html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
}

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function download(url, dest) {
  return new Promise((resolve, reject) => {
    if (fs.existsSync(dest)) return resolve();
    https
      .get(url, (res) => {
        if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode} ${url}`));
        const f = fs.createWriteStream(dest);
        res.pipe(f);
        f.on('finish', () => f.close(() => resolve()));
      })
      .on('error', reject);
  });
}

function cleanContent(html, slug) {
  let out = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<noscript>[\s\S]*?<\/noscript>/gi, '')
    .replace(/<p>\s*&nbsp;\s*<\/p>/gi, '')
    .replace(/<p>\s*<\/p>/gi, '');

  const imageUrls = [];
  out = out.replace(/<img[^>]*>/gi, (tag) => {
    const dataSrc = tag.match(/data-src="([^"]+)"/i)?.[1];
    const src = dataSrc || tag.match(/src="([^"]+)"/i)?.[1];
    if (!src || src.startsWith('data:image')) return '';
    imageUrls.push(src);
    return `@@IMG_${imageUrls.length - 1}@@`;
  });

  out = out
    .replace(/<p>\s*@@IMG_(\d+)@@\s*<\/p>/g, '@@IMG_$1@@')
    .replace(/\sclass="[^"]*"/gi, '')
    .replace(/\sstyle="[^"]*"/gi, '')
    .replace(/\sdecoding="[^"]*"/gi, '')
    .replace(/\sloading="[^"]*"/gi, '')
    .replace(/\swidth="[^"]*"/gi, '')
    .replace(/\sheight="[^"]*"/gi, '')
    .replace(/<h1([^>]*)>/gi, '<h2$1>')
    .replace(/<\/h1>/gi, '</h2>');

  return { html: out, imageUrls };
}

const manifest = [];

for (const post of posts) {
  const slug = post.slug;
  const title = decode(post.title.rendered);
  const description = cleanDescription(post.excerpt.rendered);
  const date = post.date.slice(0, 10);
  const category = categoryMap[post.categories[0]] || 'Commentary';
  const heroFile = heroMap[slug] || 'arbitration-panel.jpg';
  const heroRel = siteHeroMap[slug]
    ? `../../assets/site/${heroFile}`
    : `../../assets/insights/${heroFile}`;

  let { html, imageUrls } = cleanContent(post.content.rendered, slug);
  const localImages = [];
  for (let i = 0; i < imageUrls.length; i++) {
    const url = imageUrls[i];
    if (!/^https?:\/\//.test(url)) continue;
    const ext = (url.split('.').pop() || 'jpg').split('?')[0].slice(0, 4);
    const name = `${slug.slice(0, 48)}-${i + 1}.${ext}`;
    const dest = path.join(imgDir, name);
    try {
      await download(url, dest);
      localImages.push(`/images/insights/${name}`);
    } catch (e) {
      console.warn('image failed', url, e.message);
    }
  }
  let imgIndex = 0;
  html = html.replace(/@@IMG_(\d+)@@/g, (_, n) => {
    const local = localImages[imgIndex];
    imgIndex++;
    if (!local) return '';
    return `<figure class="article-figure"><img src="${local}" alt="" loading="lazy" decoding="async"></figure>`;
  });

  const isFeatured = featureOrder.includes(slug);
  const frontmatter = [
    '---',
    `title: ${JSON.stringify(title)}`,
    `description: ${JSON.stringify(description)}`,
    `category: ${JSON.stringify(category)}`,
    `date: ${date}`,
    `author: "Lex Mundus & Cencla"`,
    `image: ${JSON.stringify(heroRel)}`,
    `imageAlt: ${JSON.stringify('')}`,
    `featured: ${isFeatured}`,
    `originalUrl: ${JSON.stringify(post.link)}`,
    '---',
    '',
  ].join('\n');

  fs.writeFileSync(path.join(outDir, `${slug}.md`), frontmatter + html.trim() + '\n');
  manifest.push({ slug, title, category, date, description, image: heroFile, featured: isFeatured });
}

fs.writeFileSync(path.join(root, 'content-raw', 'import-manifest.json'), JSON.stringify(manifest, null, 2));
console.log(`Imported ${posts.length} insights.`);
process.exit(0);

