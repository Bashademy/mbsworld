// MBS World static site builder.
// Turns content/site.js into plain HTML pages in dist/ that search engines can read.
// Run: npm run build   (no dependencies needed, only Node 18+)
import { mkdir, writeFile, cp, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import * as C from './content/site.js';
const { site, categories, videos, shows, schedule, shorts } = C;
const heroPhotos = C.heroPhotos || [];

const OUT = 'dist';
const today = new Date().toISOString().slice(0, 10);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slugify = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const abs = p => site.url + p;
const ttId = u => (String(u).match(/video\/(\d{8,})/) || [])[1] || '';
const fmtDate = d => d ? new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
const thumb = (id, q = 'hqdefault') => `https://i.ytimg.com/vi/${id}/${q}.jpg`;
const T = v => v.titleLang ? `<span lang="${v.titleLang}">${esc(v.title)}</span>` : esc(v.title);
const sameAs = Object.values(site.links).filter(Boolean);
const liveShorts = shorts.filter(s => ttId(s.url));
const showOf = v => shows.find(s => s.title === v.show);
const pages = [];

/* ---------- shared pieces ---------- */
const nav = [
  ['/live/', 'Live & Catch Up'], ['/videos/', 'Videos'], ['/shows/', 'Shows'], ...(liveShorts.length ? [['/shorts/', 'Shorts']] : []),
  ['/entrepreneurs/', 'Entrepreneurs'], ['/about/', 'About'], ['/contact/', 'Contact'],
];

const icons = {
  youtube: '<path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15V9l5.8 3z"/>',
  facebook: '<path d="M13.5 22v-8h2.7l.4-3.2h-3.1V8.8c0-.9.3-1.6 1.6-1.6h1.7V4.4a22 22 0 0 0-2.5-.1c-2.5 0-4.2 1.5-4.2 4.3v2.3H7.4V14h2.7v8z"/>',
  instagram: '<path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM12 3.8c2.7 0 3 0 4 .1 2.7.1 4 1.4 4.1 4.1.1 1 .1 1.3.1 4s0 3-.1 4c-.1 2.7-1.4 4-4.1 4.1-1 .1-1.3.1-4 .1s-3 0-4-.1c-2.7-.1-4-1.4-4.1-4.1-.1-1-.1-1.3-.1-4s0-3 .1-4C4 5.3 5.3 4 8 3.9c1-.1 1.3-.1 4-.1z"/>',
  tiktok: '<path d="M19.6 8.3a6.3 6.3 0 0 1-3.7-1.2v6.6a5.6 5.6 0 1 1-4.8-5.5v3.1a2.6 2.6 0 1 0 1.8 2.4V2h3a3.7 3.7 0 0 0 3.7 3.4z"/>',
  web: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.9 6h-2.9a15.6 15.6 0 0 0-1.4-3.6A8 8 0 0 1 18.9 8zM12 4a14 14 0 0 1 1.9 4h-3.8A14 14 0 0 1 12 4zM4.3 14a8.2 8.2 0 0 1 0-4h3.4a16.5 16.5 0 0 0 0 4zm.8 2h2.9a15.6 15.6 0 0 0 1.4 3.6A8 8 0 0 1 5.1 16zM8 8H5.1a8 8 0 0 1 4.3-3.6A15.6 15.6 0 0 0 8 8zm4 12a14 14 0 0 1-1.9-4h3.8A14 14 0 0 1 12 20zm2.3-6H9.7a14.7 14.7 0 0 1 0-4h4.6a14.7 14.7 0 0 1 0 4zm.3 5.6a15.6 15.6 0 0 0 1.4-3.6h2.9a8 8 0 0 1-4.3 3.6zm1.7-5.6a16.5 16.5 0 0 0 0-4h3.4a8.2 8.2 0 0 1 0 4z"/>',
};
const nice = k => k[0].toUpperCase() + k.slice(1).replace('youtube', 'YouTube').replace('Youtube', 'YouTube').replace('Tiktok', 'TikTok');
const social = () => ['youtube', 'facebook', 'instagram', 'tiktok'].filter(k => site.links[k])
  .map(k => `<a href="${esc(site.links[k])}" target="_blank" rel="noopener" aria-label="${site.name} on ${nice(k)}"><svg viewBox="0 0 24 24" aria-hidden="true">${icons[k]}</svg></a>`).join('');
const tel = p => p.replace(/\s/g, '').replace(/^0/, '+94');
const more = (href, label) => `<a class="more" href="${href}">${label} <i aria-hidden="true">→</i></a>`;
const rail = (items, cls = '') => `<div class="railwrap"><button class="rbtn p" aria-label="Scroll back">←</button><div class="rail ${cls}" tabindex="0">${items}</div><button class="rbtn n" aria-label="Scroll forward">→</button></div>`;

const org = {
  '@type': 'Organization', '@id': abs('/#org'), name: site.name, alternateName: site.shortName, url: site.url + '/',
  logo: { '@type': 'ImageObject', url: abs('/assets/logo.jpg'), width: 400, height: 400 },
  parentOrganization: { '@type': 'Organization', name: site.company, parentOrganization: { '@type': 'Organization', name: site.group } },
  ...(sameAs.length && { sameAs }),
  ...(site.phones.length && { contactPoint: site.phones.map(p => ({ '@type': 'ContactPoint', telephone: tel(p), contactType: 'customer service', areaServed: 'LK', availableLanguage: ['si', 'en'] })) }),
  ...(site.email && { email: site.email }),
};

function layout({ path, title, desc, body, schema = [], image = abs('/assets/og-image.jpg'), type = 'website', crumbs }) {
  const fullTitle = path === '/' ? `${site.name} | ${site.tagline.replace(/\.$/, '')}` : `${title} | ${site.name}`;
  pages.push({ path, lastmod: schema.find(s => s['@type'] === 'VideoObject')?.uploadDate || today, priority: path === '/' ? '1.0' : path.split('/').length > 3 ? '0.7' : '0.8' });
  const graph = [org, ...schema];
  if (crumbs) graph.push({ '@type': 'BreadcrumbList', itemListElement: crumbs.map(([p, n], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: abs(p) })) });
  const navHtml = nav.map(([p, n]) => `<a href="${p}"${path.startsWith(p) ? ' aria-current="page"' : ''}>${p === '/live/' ? '<span class="livedot" aria-hidden="true"></span>' : ''}${n}</a>`).join('');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${abs(path)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(path === '/' ? site.name : title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${abs(path)}">
<meta property="og:type" content="${type}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:locale" content="en_LK">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(path === '/' ? site.name : title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(image)}">
<meta name="theme-color" content="#F58603">
<link rel="icon" type="image/png" href="/assets/favicon.png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:ital,wdth,wght@0,62..125,400..900;1,62..125,800..900&family=Noto+Sans+Sinhala:wght@400;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <div class="wrap">
    <a class="brand" href="/" aria-label="${esc(site.name)} home"><img src="/assets/logo.jpg" alt="" width="42" height="42"><b>MBS<span>WORLD</span></b></a>
    <button class="menu" id="menuBtn" aria-label="Menu" aria-expanded="false" aria-controls="nav">☰</button>
    <nav class="links" id="nav" aria-label="Main">${navHtml}</nav>
  </div>
</header>
<main id="main">
${body}
</main>
<footer>
  <div class="stripe"></div><div class="stripe o"></div>
  <div class="band"><div class="wrap cols">
    <div>
      <h2>${esc(site.name)}</h2>
      <p style="margin:0 0 18px;max-width:40ch;color:#cfcaca">Educational TV for Sri Lanka: edutainment, entrepreneurship and informal learning.</p>
      <div class="soc">${social()}</div>
    </div>
    <div><h2>Contact</h2><ul class="flist">
      ${site.phones.map(p => `<li><a href="tel:${tel(p)}">${esc(p)}</a></li>`).join('')}
      ${site.email ? `<li><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></li>` : ''}
      ${site.whatsapp ? `<li><a href="https://wa.me/${esc(site.whatsapp)}" target="_blank" rel="noopener">WhatsApp us</a></li>` : ''}
      <li>${esc(site.address)}</li></ul></div>
    <div><h2>Explore</h2><ul class="flist">${nav.map(([p, n]) => `<li><a href="${p}">${n}</a></li>`).join('')}</ul></div>
    <p class="legal">${path === '/' && heroPhotos.length ? 'Collage photos include free-licence images from <a href="https://unsplash.com" target="_blank" rel="noopener">Unsplash</a>. ' : ''}© ${new Date().getFullYear()} ${esc(site.company)}, a member of the ${esc(site.group)}. All rights reserved.</p>
  </div></div>
</footer>
<script src="/assets/site.js" defer></script>
</body>
</html>
`;
}

const pageHead = (title, intro, crumbs) => `<section class="phead"><div class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb">${crumbs.map(([p, n], i) => i < crumbs.length - 1 ? `<a href="${p}">${esc(n)}</a><span aria-hidden="true">/</span>` : `<span aria-current="page">${esc(n)}</span>`).join('')}</nav>
  <h1>${title}</h1>${intro ? `<p class="lede">${intro}</p>` : ''}
</div></section>`;

const card = v => `<article class="card" data-cat="${esc(v.category)}">
  <a class="th" href="/videos/${v.slug}/" tabindex="-1" aria-hidden="true"><img src="${thumb(v.id)}" alt="" loading="lazy" width="480" height="360"></a>
  <h3><a href="/videos/${v.slug}/">${T(v)}</a></h3>
  <div class="meta"><b>${esc(v.category)}</b>${v.show ? `<span>${esc(v.show)}</span>` : ''}${v.date ? `<time datetime="${v.date}">${fmtDate(v.date)}</time>` : ''}</div>
</article>`;

const rcard = v => `<a class="rcard" href="/videos/${v.slug}/"><span class="th"><img src="${thumb(v.id, 'mqdefault')}" alt="" loading="lazy" width="320" height="180"></span><h3>${T(v)}</h3><div class="meta"><b>${esc(v.category)}</b>${v.show ? `<span>${esc(v.show)}</span>` : ''}</div></a>`;

const ytPlayer = (v, tag) => `<div class="player">${tag ? `<span class="tag or">${esc(tag)}</span>` : ''}<button class="vid" data-src="https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0" aria-label="Play video: ${esc(v.title)}"><img src="${thumb(v.id)}" alt="${esc(v.title)}" width="480" height="360" fetchpriority="high"><i class="play"></i></button></div>`;

const liveSrc = () => site.liveSource === 'owncast' || !site.youtubeChannelId ? site.liveEmbed : `https://www.youtube.com/embed/live_stream?channel=${site.youtubeChannelId}&rel=0`;
const livePlayer = () => `<div class="player"><span class="tag">● LIVE</span><div class="vid" style="cursor:default"><iframe src="${esc(liveSrc())}" title="${esc(site.name)} live stream" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe></div></div>`;

const schedList = () => `<ol class="sched" aria-label="Today's schedule, Sri Lanka time">${schedule.items.map(s => `<li data-t="${esc(s.time)}"><time>${esc(s.time)}</time><i class="dot" aria-hidden="true"></i><div><strong>${esc(s.title)}</strong><small>${esc(s.category)}</small></div></li>`).join('')}</ol>
<p class="sample-note">Sri Lanka time.${schedule.sample ? ' Sample schedule, to be updated with real programme times.' : ' Schedule may change without notice.'}</p>`;

const posterCls = i => ['', 'k2', 'k3'][i % 3];
const showPoster = (s, i) => `<a class="rcard" href="/shows/${s.slug}/"><span class="poster ${posterCls(i)}"><b>${esc(s.title)}</b><span>${esc(s.category)}</span></span><h3>${esc(s.title)}</h3></a>`;
const topicPoster = (c, i) => `<a class="rcard" href="/videos/#${slugify(c)}"><span class="poster ${posterCls(i + 1)}"><b>${esc(c)}</b><span>Collection</span></span><h3>${esc(c)}</h3></a>`;

const shortTile = s => `<article class="short"><button class="vid" style="aspect-ratio:9/16;border-radius:6px" data-src="https://www.tiktok.com/player/v1/${ttId(s.url)}?autoplay=1" aria-label="Play: ${esc(s.title)}"><i class="play"></i></button><h3 style="font-size:15px;margin-top:10px"><a href="${esc(s.url)}" target="_blank" rel="noopener" style="text-decoration:none">${esc(s.title)}</a></h3></article>`;

const videoSchema = v => v.date ? {
  '@type': 'VideoObject', name: v.title, description: v.description, thumbnailUrl: [thumb(v.id), thumb(v.id, 'mqdefault')],
  uploadDate: v.date, embedUrl: `https://www.youtube.com/embed/${v.id}`, contentUrl: `https://www.youtube.com/watch?v=${v.id}`,
  url: abs(`/videos/${v.slug}/`), inLanguage: v.titleLang || 'si', publisher: { '@id': abs('/#org') },
  ...(v.show && { partOfSeries: { '@type': 'CreativeWorkSeries', name: v.show, url: showOf(v) ? abs(`/shows/${showOf(v).slug}/`) : undefined } }),
} : null;

/* ---------- pages ---------- */
const out = {};
const featured = videos.find(v => v.id === site.featured) || videos[0];

/* Home */
{
  // mosaic: a vivid collage of photos + your video thumbnails that changes tile by tile
  const img = p => p.src.includes('images.unsplash.com') ? `${p.src}?w=520&h=330&fit=crop&q=72&auto=format` : p.src;
  const pool = [];
  const ph = heroPhotos.map(p => ({ src: img(p), alt: p.alt }));
  const vt = videos.map(v => ({ src: thumb(v.id), alt: v.title }));
  for (let i = 0; i < Math.max(ph.length, vt.length); i++) { if (ph[i]) pool.push(ph[i]); if (i % 3 === 0 && vt[i / 3]) pool.push(vt[i / 3]); }
  vt.forEach(v => { if (!pool.includes(v)) pool.push(v); });
  const pat = ['w', '', 't', '', '', '', 'h', '', 'w', '', 'h', '', '', 'w', 'h', '', '', '', '', ''];
  let k = 0;
  const tiles = pat.map(p => p.startsWith('c') ? `<span class="${p}" aria-hidden="true"></span>`
    : `<span class="${p} m"><img src="${esc(pool[k % pool.length].src)}" alt="" width="520" height="330"${k++ > 8 ? ' loading="lazy"' : ''}></span>`).join('');
  const poolJson = esc(JSON.stringify(pool.map(p => p.src)));
  const rest = videos.filter(v => v !== featured).slice(0, 4);
  const counts = categories.map(c => [c, videos.filter(v => v.category === c).length]);
  const ent = videos.filter(v => v.category === 'Entrepreneurship');
  const anywhere = [
    ['youtube', 'YouTube', 'Full episodes and live'], ['facebook', 'Facebook', 'Clips and updates'],
    ['instagram', 'Instagram', 'Reels and stories'], ['tiktok', 'TikTok', 'Learn in 60 seconds'],
  ].filter(([k]) => site.links[k]);

  out['/'] = layout({
    path: '/', title: site.name, desc: site.description,
    schema: [{ '@type': 'WebSite', '@id': abs('/#site'), name: site.name, url: site.url + '/', inLanguage: ['en', 'si'], publisher: { '@id': abs('/#org') } }, ...(videoSchema(featured) ? [videoSchema(featured)] : [])],
    body: `<section class="mosaic" aria-labelledby="hero-title" data-pool="${poolJson}" data-start="${k}">${tiles}
  <div class="over"><h1 class="word" id="hero-title">MBS<small>WORLD</small></h1><p>${esc(site.name)}: educational TV for curious minds</p></div>
</section>
<div class="strip">${esc(site.tagline)}<span lang="si">${esc(site.taglineSi)}</span></div>

<section class="band promos"><div class="wrap" style="display:grid;gap:16px">
  <a class="promo" href="/entrepreneurs/"><span class="art"><i></i><i></i><i></i><b>Your business, on screen</b></span><div><h3>Feature your business on MBS World</h3><p>Entrepreneurs: share your product, service and story on TV, YouTube and social media.</p></div><span class="go">Apply now →</span></a>
  ${shows[0] ? `<a class="promo" href="/shows/${shows[0].slug}/"><span class="art dark"><i></i><i></i><i></i><b>${esc(shows[0].title)}</b></span><div><h3>${esc(shows[0].title)}</h3><p>${esc(shows[0].description.split('. ')[0])}.</p></div><span class="go">Watch episodes →</span></a>` : ''}
</div></section>

<section class="band"><div class="wrap">
  <div class="sh"><h2>Latest</h2>${more('/videos/', 'All videos')}</div>
  <div class="lead">
    <article class="main">${ytPlayer(featured, featured.show || featured.category)}
      <h3><a href="/videos/${featured.slug}/">${T(featured)}</a></h3>
      <p>${esc(featured.description)}</p>
      <div class="meta"><b>${esc(featured.category)}</b>${featured.date ? `<time datetime="${featured.date}">${fmtDate(featured.date)}</time>` : ''}</div>
    </article>
    <div>
      <ul class="list">${rest.map(v => `<li><span class="th"><img src="${thumb(v.id, 'mqdefault')}" alt="" loading="lazy" width="320" height="180"></span><div><h3><a href="/videos/${v.slug}/">${T(v)}</a></h3><div class="meta"><b>${esc(v.category)}</b>${v.date ? `<time datetime="${v.date}">${fmtDate(v.date)}</time>` : ''}</div></div></li>`).join('')}</ul>
      <h2 style="font-size:22px;margin:40px 0 12px">Browse by topic</h2>
      <ol class="topics">${counts.map(([c, n]) => `<li><a href="/videos/#${slugify(c)}">${esc(c)}<span>${n} video${n === 1 ? '' : 's'}</span></a></li>`).join('')}</ol>
    </div>
  </div>
</div></section>

<section class="band live" aria-labelledby="live-h"><div class="wrap grid">
  <div><div class="sh"><h2 id="live-h">Live & Catch Up</h2><a class="more" href="/live/" style="color:#fff">Watch now <i aria-hidden="true">→</i></a></div>${livePlayer()}</div>
  <div class="side"><div class="sh"><h2 style="font-size:22px">Today on MBS World</h2>${more('/live/', 'Schedule')}</div>${schedList()}</div>
</div></section>

<section class="band dark" aria-labelledby="shows-h"><div class="wrap">
  <div class="sh"><h2 id="shows-h">Shows</h2><a class="more" href="/shows/" style="color:#fff">More shows <i aria-hidden="true">→</i></a></div>
  <h3 class="sub-h">Editor's picks</h3>
  ${rail(videos.map(rcard).join(''))}
  <h3 class="sub-h">Programmes and collections</h3>
  ${rail([...shows.map(showPoster), ...categories.map(topicPoster)].join(''), 'posters')}
  ${liveShorts.length ? `<h3 class="sub-h">Shorts</h3>${rail(liveShorts.map(shortTile).join(''), 'posters')}` : ''}
</div></section>

<section class="band feat" aria-labelledby="feat-h"><div class="wrap">
  <h2 id="feat-h">Featured</h2>
  ${rail(`
    <a class="fcard" href="/entrepreneurs/"><span class="fa" style="background:var(--or)">Feature your business</span><p>Sri Lankan entrepreneurs: tell your story on MBS World.</p></a>
    <a class="fcard" href="/live/"><span class="fa" style="background:var(--black)">● Watch live</span><p>Stream MBS World free, with today's schedule.</p></a>
    ${shows[0] ? `<a class="fcard" href="/shows/${shows[0].slug}/"><span class="fa" style="background:var(--char)">${esc(shows[0].title)}</span><p>Founders, crafts and the stories behind Sri Lankan businesses.</p></a>` : ''}
    ${ent[0] ? `<a class="fcard" href="/videos/#entrepreneurship"><span class="fa" style="background:#2b2727">Founder stories</span><p>How Sri Lankan entrepreneurs built their businesses.</p></a>` : ''}
    ${site.links.youtube ? `<a class="fcard" href="${esc(site.links.youtube)}?sub_confirmation=1" target="_blank" rel="noopener"><span class="fa" style="background:var(--g2)">Subscribe on YouTube</span><p>Never miss a new programme.</p></a>` : ''}`, 'posters')}
</div></section>

<section class="band" style="background:var(--soft)" aria-labelledby="any-h"><div class="wrap">
  <div class="sh"><h2 id="any-h">Watch anywhere</h2></div>
  <div class="anywhere">
    <a class="plat" href="/live/"><svg viewBox="0 0 24 24" aria-hidden="true">${icons.web}</svg><span>mbsworld.lk<small>Live TV and every programme</small></span></a>
    ${anywhere.map(([k, n, d]) => `<a class="plat" href="${esc(site.links[k])}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true">${icons[k]}</svg><span>${n}<small>${d}</small></span></a>`).join('')}
  </div>
</div></section>`,
  });
}

/* Videos list */
const vCrumbs = [['/', 'Home'], ['/videos/', 'Videos']];
out['/videos/'] = layout({
  path: '/videos/', title: 'Videos', crumbs: vCrumbs,
  desc: `Watch educational videos from ${site.name}: edutainment, entrepreneurship stories and informal learning from Sri Lanka.`,
  schema: [{ '@type': 'CollectionPage', name: `${site.name} videos`, url: abs('/videos/'), mainEntity: { '@type': 'ItemList', itemListElement: videos.map((v, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/videos/${v.slug}/`) })) } }],
  body: `${pageHead('Videos', 'Full programmes and lessons from our YouTube channel. Pick a topic to filter.', vCrumbs)}
<section class="band"><div class="wrap">
  <div class="chips" id="chips" role="group" aria-label="Filter by topic">${['All', ...categories].map(c => `<a class="chip" href="#${slugify(c)}" data-c="${c}" data-slug="${slugify(c)}" aria-pressed="${c === 'All'}">${c}</a>`).join('')}</div>
  <div class="vgrid" id="vgrid">${videos.map(card).join('')}<p class="empty" id="vempty" hidden>No videos in this topic yet. Check back soon.</p></div>
  ${site.links.youtube ? `<p style="margin-top:40px"><a class="btn" href="${esc(site.links.youtube)}" target="_blank" rel="noopener">More on our YouTube channel</a></p>` : ''}
</div></section>`,
});

/* One page per video */
for (const v of videos) {
  const crumbs = [...vCrumbs, [`/videos/${v.slug}/`, v.title]];
  const related = videos.filter(x => x !== v).sort((a, b) => (b.category === v.category) - (a.category === v.category)).slice(0, 4);
  const s = videoSchema(v), sh = showOf(v);
  out[`/videos/${v.slug}/`] = layout({
    path: `/videos/${v.slug}/`, title: v.title, desc: v.description, crumbs, type: 'video.other', image: thumb(v.id),
    schema: s ? [s] : [],
    body: `<section class="band" style="padding-top:clamp(24px,3vw,40px)"><div class="wrap vpage">
  <div>
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><a href="/videos/">Videos</a><span aria-hidden="true">/</span><a href="/videos/#${slugify(v.category)}">${esc(v.category)}</a></nav>
    ${ytPlayer(v)}
    <h1>${T(v)}</h1>
    <div class="meta" style="font-size:15px;margin-top:10px"><b>${esc(v.category)}</b>${sh ? `<a href="/shows/${sh.slug}/">${esc(sh.title)}</a>` : ''}${v.date ? `<time datetime="${v.date}">${fmtDate(v.date)}</time>` : ''}</div>
    <p class="desc">${esc(v.description)}</p>
    <div class="cta"><a class="btn pri" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">Watch on YouTube</a>${v.category === 'Entrepreneurship' ? '<a class="btn" href="/entrepreneurs/">Feature your business</a>' : ''}</div>
  </div>
  <aside class="side"><h2>More to watch</h2><ul class="list">${related.map(r => `<li><span class="th"><img src="${thumb(r.id, 'mqdefault')}" alt="" loading="lazy" width="320" height="180"></span><div><h3><a href="/videos/${r.slug}/">${T(r)}</a></h3><div class="meta"><b>${esc(r.category)}</b></div></div></li>`).join('')}</ul></aside>
</div></section>`,
  });
}

/* Shows */
{
  const c = [['/', 'Home'], ['/shows/', 'Shows']];
  out['/shows/'] = layout({
    path: '/shows/', title: 'Shows', crumbs: c, desc: `Programmes and series from ${site.name}: business stories, edutainment and learning collections.`,
    body: `${pageHead('Shows', 'Our series and collections. Choose one to see every episode.', c)}
<section class="band"><div class="wrap">
  <h2 style="margin-bottom:20px">Series</h2>
  <div class="pgrid">${shows.map((s, i) => `<a href="/shows/${s.slug}/"><span class="poster ${posterCls(i)}"><b>${esc(s.title)}</b><span>${esc(s.category)}</span></span><h3>${esc(s.title)}</h3><p>${videos.filter(v => v.show === s.title).length} episode(s)</p></a>`).join('')}</div>
  <h2 style="margin:48px 0 20px">Collections</h2>
  <div class="pgrid">${categories.map((cat, i) => `<a href="/videos/#${slugify(cat)}"><span class="poster ${posterCls(i + 1)}"><b>${esc(cat)}</b><span>Collection</span></span><h3>${esc(cat)}</h3><p>${videos.filter(v => v.category === cat).length} video(s)</p></a>`).join('')}</div>
</div></section>`,
  });
  for (const s of shows) {
    const eps = videos.filter(v => v.show === s.title);
    const cc = [...c, [`/shows/${s.slug}/`, s.title]];
    out[`/shows/${s.slug}/`] = layout({
      path: `/shows/${s.slug}/`, title: s.title, crumbs: cc, desc: s.description, image: eps[0] ? thumb(eps[0].id) : undefined,
      schema: [{ '@type': 'CreativeWorkSeries', name: s.title, description: s.description, url: abs(`/shows/${s.slug}/`), publisher: { '@id': abs('/#org') }, hasPart: eps.map(v => ({ '@type': 'VideoObject', name: v.title, url: abs(`/videos/${v.slug}/`) })) }],
      body: `${pageHead(esc(s.title), esc(s.description), cc)}
<section class="band"><div class="wrap"><div class="sh"><h2>Episodes</h2></div><div class="vgrid">${eps.length ? eps.map(card).join('') : '<p class="empty">New episodes coming soon.</p>'}</div></div></section>`,
    });
  }
}

/* Shorts */
if (liveShorts.length) {
  const c = [['/', 'Home'], ['/shorts/', 'Shorts']];
  out['/shorts/'] = layout({
    path: '/shorts/', title: 'Shorts', crumbs: c, desc: `Short educational videos from ${site.name} on TikTok: quick lessons, tips and founder stories.`,
    body: `${pageHead('Shorts', 'One idea in under a minute, from our TikTok channel.', c)}
<section class="band"><div class="wrap"><div class="pgrid">${liveShorts.map(shortTile).join('')}</div>
${site.links.tiktok ? `<p style="margin-top:40px"><a class="btn pri" href="${esc(site.links.tiktok)}" target="_blank" rel="noopener">Follow us on TikTok</a></p>` : ''}</div></section>`,
  });
}

/* Live & Catch Up */
{
  const c = [['/', 'Home'], ['/live/', 'Live & Catch Up']];
  out['/live/'] = layout({
    path: '/live/', title: 'Live & Catch Up', crumbs: c, desc: `Watch ${site.name} live online and see today's TV schedule. Catch up on recent educational programmes from Sri Lanka.`,
    body: `${pageHead('Live & Catch Up', `Watch ${esc(site.name)} live, free. Missed something? Catch up below.`, c)}
<section class="band live"><div class="wrap grid">
  <div>${livePlayer()}${site.links.youtube ? `<p style="color:#cfcaca;margin-top:14px">${site.liveSource === 'owncast' ? 'Also live on YouTube when we stream there' : 'If we are not live right now, check back soon or'}: <a href="${esc(site.links.youtube)}/live" target="_blank" rel="noopener" style="color:#fff">open our YouTube live page</a>.</p>` : ''}</div>
  <div class="side"><div class="sh"><h2 style="font-size:22px">Today's schedule</h2></div>${schedList()}</div>
</div></section>
<section class="band"><div class="wrap"><div class="sh"><h2>Catch up</h2>${more('/videos/', 'All videos')}</div><div class="light">${rail(videos.map(rcard).join(''))}</div></div></section>`,
  });
}

/* Entrepreneurs */
{
  const c = [['/', 'Home'], ['/entrepreneurs/', 'Entrepreneurs']];
  const ent = videos.filter(v => v.category === 'Entrepreneurship');
  out['/entrepreneurs/'] = layout({
    path: '/entrepreneurs/', title: 'Feature your business', crumbs: c,
    desc: `Sri Lankan entrepreneurs: share your product, service and business story on ${site.name} TV, YouTube and social media.`,
    body: `${pageHead('Your business, on screen.', `${esc(site.shortName)} gives Sri Lankan entrepreneurs a stage. Share your product or service, and the story of how you built it, with viewers across TV, YouTube and social media.`, c)}
<section class="band"><div class="wrap split">
  <div>
    <h2>How it works</h2>
    <ol class="steps">
      <li><b>1</b><div><strong>Tell us about you</strong><span>Send a short introduction using the form${site.phones.length ? `, or call ${site.phones.map(esc).join(' / ')}` : ''}.</span></div></li>
      <li><b>2</b><div><strong>We plan your story</strong><span>Our team contacts you to plan an interview or a feature.</span></div></li>
      <li><b>3</b><div><strong>We film and publish</strong><span>Your feature goes out on ${esc(site.shortName)} and our social channels.</span></div></li>
    </ol>
  </div>
  <form id="pitch" novalidate data-wa="${esc(site.whatsapp)}" data-email="${esc(site.email)}" data-phones="${esc(site.phones.join(' or '))}">
    <h2>Feature my business</h2>
    <div class="two"><label>Your name<input id="fName" required autocomplete="name"></label><label>Phone / WhatsApp<input id="fPhone" type="tel" required autocomplete="tel"></label></div>
    <label>Business name<input id="fBiz" required autocomplete="organization"></label>
    <label>Type of business<select id="fType"><option>Product</option><option>Service</option><option>Food and beverage</option><option>Agriculture</option><option>Tech and digital</option><option>Creative and crafts</option><option>Other</option></select></label>
    <label>What do you do, and how did you start?<textarea id="fStory" required></textarea></label>
    <button class="btn pri" type="submit">${site.whatsapp ? 'Send via WhatsApp' : site.email ? 'Send via email' : 'Send'}</button>
    <p class="note">${site.whatsapp ? 'Opens WhatsApp with your details filled in.' : site.email ? 'Opens your email app with your details filled in.' : 'We will show you how to reach our team.'}</p>
    <div class="ok" id="fOk" hidden role="status"></div>
  </form>
</div></section>
${ent.length ? `<section class="band" style="background:var(--soft)"><div class="wrap"><div class="sh"><h2>Founder stories</h2>${shows[0] ? more(`/shows/${shows[0].slug}/`, shows[0].title) : ''}</div><div class="vgrid">${ent.map(card).join('')}</div></div></section>` : ''}`,
  });
}

/* About */
{
  const c = [['/', 'Home'], ['/about/', 'About']];
  out['/about/'] = layout({
    path: '/about/', title: 'About us', crumbs: c,
    desc: `About ${site.name}, an educational TV and digital media channel by ${site.company}, a member of the ${site.group}.`,
    schema: [{ '@type': 'AboutPage', name: `About ${site.name}`, url: abs('/about/'), about: { '@id': abs('/#org') } }],
    body: `${pageHead(`About ${esc(site.name)}`, '', c)}
<section class="band"><div class="wrap about-grid">
  <img src="/assets/logo.jpg" alt="${esc(site.name)} logo" width="400" height="400" loading="lazy">
  <div class="prose">
    <p>${esc(site.name)} is a Sri Lankan television and digital media channel focused on education. Our programmes cover <strong>edutainment</strong>, <strong>entrepreneurship</strong> and <strong>informal learning</strong>, because we believe everyone deserves knowledge that is useful, local and enjoyable to watch.</p>
    <p>We also give Sri Lankan entrepreneurs a space to share what they do: their products, their services and the real story of how they built their businesses, in series such as <a href="/shows/global-business-route/"><em>Global Business Route</em></a>.</p>
    <h2>Who we are</h2>
    <p>${esc(site.name)} is produced by <strong>${esc(site.company)}</strong>, a member of the <strong>${esc(site.group)}</strong>.</p>
    <h2>Where to watch</h2>
    <p>Watch us <a href="/live/">live online</a>, in <a href="/videos/">our video library</a>${site.links.youtube ? `, and on <a href="${esc(site.links.youtube)}" target="_blank" rel="noopener">YouTube</a>` : ''}.</p>
  </div>
</div></section>`,
  });
}

/* Contact */
{
  const c = [['/', 'Home'], ['/contact/', 'Contact']];
  out['/contact/'] = layout({
    path: '/contact/', title: 'Contact us', crumbs: c, desc: `Contact ${site.name}: programme ideas, advertising, business features and general enquiries.`,
    schema: [{ '@type': 'ContactPage', name: `Contact ${site.name}`, url: abs('/contact/'), about: { '@id': abs('/#org') } }],
    body: `${pageHead('Contact us', 'Programme ideas, advertising, business features or a simple hello. We would love to hear from you.', c)}
<section class="band"><div class="wrap ccards">
  ${site.phones.length ? `<div class="ccard"><h2>Call us</h2>${site.phones.map(p => `<p><a href="tel:${tel(p)}">${esc(p)}</a></p>`).join('')}</div>` : ''}
  ${site.email ? `<div class="ccard"><h2>Email</h2><p><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></p></div>` : ''}
  ${site.whatsapp ? `<div class="ccard"><h2>WhatsApp</h2><p><a href="https://wa.me/${esc(site.whatsapp)}" target="_blank" rel="noopener">Message us</a></p></div>` : ''}
  <div class="ccard"><h2>Feature your business</h2><p>Entrepreneurs can apply to be featured on ${esc(site.shortName)}.</p><p><a href="/entrepreneurs/">Apply here →</a></p></div>
  ${sameAs.length ? `<div class="ccard"><h2>Follow us</h2><div class="soc" style="margin-top:10px">${social()}</div></div>` : ''}
</div></section>`,
  });
}

/* 404 */
const notFound = layout({
  path: '/404.html', title: 'Page not found', desc: 'This page could not be found.',
  body: `${pageHead('Page not found', 'The page you are looking for has moved or does not exist.', [['/', 'Home'], ['/404.html', 'Not found']])}
<section class="band"><div class="wrap cta"><a class="btn pri" href="/">Go to the home page</a><a class="btn" href="/videos/">Browse videos</a></div></section>`,
}).replace('<meta name="robots" content="index, follow, max-image-preview:large">', '<meta name="robots" content="noindex">');
pages.pop();

/* ---------- write ---------- */
await rm(OUT, { recursive: true, force: true });
await cp('static', OUT, { recursive: true });
for (const [p, html] of Object.entries(out)) {
  const file = join(OUT, p, 'index.html');
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}
await writeFile(join(OUT, '404.html'), notFound);
await writeFile(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(p => `  <url><loc>${abs(p.path)}</loc><lastmod>${p.lastmod}</lastmod><priority>${p.priority}</priority></url>`).join('\n')}
</urlset>
`);
await writeFile(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${abs('/sitemap.xml')}\n`);
await writeFile(join(OUT, 'CNAME'), new URL(site.url).hostname + '\n');
await writeFile(join(OUT, 'site.webmanifest'), JSON.stringify({ name: site.name, short_name: site.shortName, start_url: '/', display: 'standalone', background_color: '#ffffff', theme_color: '#F58603', icons: [{ src: '/assets/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }, { src: '/assets/logo.jpg', sizes: '400x400', type: 'image/jpeg' }] }, null, 2));
await writeFile(join(OUT, '.nojekyll'), '');
console.log(`Built ${Object.keys(out).length + 1} pages into ${OUT}/`);
