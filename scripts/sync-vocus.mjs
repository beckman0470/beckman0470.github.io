import fs from 'node:fs/promises';

// Public, published Vocus metadata only. Existing local article pages remain authoritative.
const salon = '6a0abc19fd89780001f94f62';
const read = p => fs.readFile(p, 'utf8');
const write = (p, s) => fs.writeFile(p, s, 'utf8');
const escape = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const date = value => new Date(value).toLocaleDateString('en-CA', {timeZone:'Asia/Taipei'}).replaceAll('-', '.');
const items = [];
for (let page = 1; page <= 20; page++) {
  const response = await fetch(`https://api.vocus.cc/api/contents?num=100&page=${page}&salonId=${salon}`);
  if (!response.ok) throw new Error(`Vocus HTTP ${response.status}`);
  const data = await response.json();
  if (!Array.isArray(data.contents)) throw new Error('Unexpected Vocus response');
  items.push(...data.contents);
  if (items.length >= data.count || !data.contents.length) break;
}
const articles = [...new Map(items.filter(x => x.type === 'article' && x.article?.status === 2 && !x.isPay).map(x => [x.contentId, x])).values()]
  .sort((a,b) => new Date(b.publishAt) - new Date(a.publishAt));
if (!articles.length) throw new Error('No published articles; refusing to empty the site');
const manga = articles.filter(x => /雞爸爸與小妾/.test(x.title) && /EP\s*\d+/i.test(x.title)).map(x => {
  const ep = Number(x.title.match(/EP\s*(\d+)/i)[1]);
  return {ep, title:x.title.trim(), url:`https://vocus.cc/article/${x.contentId}`, season:ep<=8?'第一季':ep<=16?'第二季':'第三季', date:date(x.publishAt), cover:x.article.thumbnailUrl};
}).sort((a,b)=>a.ep-b.ep);
for (let ep=1;ep<=20;ep++) if (!manga.some(x=>x.ep===ep)) throw new Error(`Missing EP${ep}`);
if (new Set(manga.map(x=>x.ep)).size !== manga.length) throw new Error('Duplicate episode numbers');
let room = await read('js/dragon-recent.js');
room = room.replace(/  const episodes=\[[\s\S]*?\];/, `  const episodes=${JSON.stringify(manga.map(x=>[x.ep,x.title.replace(/^《雞爸爸與小妾》\s*(?:第[一二三]季)?\s*EP\d+\s*/i,'' )||x.title,x.url,x.season]))};`);
if (!room.includes('const episodes=')) throw new Error('Missing manga shelf');
await write('js/dragon-recent.js', room);

let listing = await read('articles.html');
const match = listing.match(/const stories = (\[[\s\S]*?\]);/);
if (!match) throw new Error('Missing article records');
const old = JSON.parse(match[1]);
const labels = {family:'雞爸爸一家生活紀錄',devil:'雞爸爸內心小惡魔',zschen:'珍山陳經典語錄',cdpj:'雞爸爸親子期刊',cdhj:'雞爸爸健康期刊'};
const classify = x => {
  const rooms = x.article.rooms || [];
  const primary = rooms.find(r=>r._id===x.article.publicationId);
  const known = r => Object.keys(labels).find(k=>(r?.title||'').includes(labels[k]));
  return known(primary) || rooms.map(known).find(Boolean) || 'family';
};
const nonComics = articles.filter(x=>!x.title.includes('雞爸爸與小妾'));
const oldTitles = new Set(old.map(x=>x.title.trim()));
const added = nonComics.filter(x=>!oldTitles.has(x.title.trim())).map(x=>{
  const journal=classify(x);
  return {journal,title:x.title.trim(),excerpt:x.article.abstract||'',date:date(x.publishAt),publishedAt:x.publishAt,href:`https://vocus.cc/article/${x.contentId}`,tags:(x.tags||[]).map(t=>typeof t==='string'?t:t.title),cover:x.article.thumbnailUrl||'/assets/home-featured/articles.webp',roomLabel:labels[journal],originalCategory:'Vocus',source:'vocus'};
});
const byUrl = new Map(nonComics.map(x=>[`https://vocus.cc/article/${x.contentId}`,x]));
const stories = [...added,...old].map(x=>{const source=byUrl.get(x.href);if(x.source==='vocus'&&source){const journal=classify(source);return {...x,journal,roomLabel:labels[journal]};}return x;}).sort((a,b)=>b.date.localeCompare(a.date));
// Imported article cards also use local covers, including existing imported records.
const remoteCovers = stories.filter(x=>x.cover?.startsWith('https://images.vocus.cc/'));
for(let i=0;i<remoteCovers.length;i+=4) await Promise.all(remoteCovers.slice(i,i+4).map(async x=>{x.cover=await cacheCover(x.cover,'/assets/home-featured/articles.webp');}));
listing = listing.replace(match[0], `const stories = ${JSON.stringify(stories).replaceAll('<','\\u003c')};`);
await write('articles.html',listing);

const latest = manga.at(-1), latestArticle = nonComics[0];
// Cache covers locally so homepage images do not depend on browser hotlink access.
async function cacheCover(url, fallback) {
  if (!url) return fallback;
  const source = new URL(url);
  const filename = source.pathname.split('/').at(-1);
  if (source.protocol !== 'https:' || source.hostname !== 'images.vocus.cc' || !/^[a-zA-Z0-9-]+\.(png|gif|jpe?g|webp)$/i.test(filename)) throw new Error('Unexpected cover URL');
  const response = await fetch(source);
  if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) throw new Error(`Cover download failed: ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (!bytes.length) throw new Error('Empty cover image');
  await fs.mkdir('assets/recent-covers', {recursive:true});
  await fs.writeFile(`assets/recent-covers/${filename}`, bytes);
  return `/assets/recent-covers/${filename}`;
}
const comicCover = await cacheCover(latest.cover, '/assets/home-featured/comics.webp');
const articleCover = await cacheCover(latestArticle.article.thumbnailUrl, '/assets/home-featured/articles.webp');
let home = await read('index.html');
const recent = `<section class="recent-updates" aria-labelledby="recent-title"><h2 id="recent-title">最近更新</h2><div class="recent-grid">
<a href="${escape(latest.url)}" target="_blank" rel="noopener noreferrer"><img src="${escape(comicCover)}" alt="" width="640" height="360" loading="lazy"><div><span>最新漫畫 · ${latest.date}</span><strong>${escape(latest.title)}</strong></div></a>
<a href="https://vocus.cc/article/${latestArticle.contentId}" target="_blank" rel="noopener noreferrer"><img src="${escape(articleCover)}" alt="" width="640" height="360" loading="lazy"><div><span>最新文章 · ${date(latestArticle.publishAt)}</span><strong>${escape(latestArticle.title)}</strong></div></a>
<a href="/videos.html#featured-yahoo-video"><img src="/assets/greetings/v1/room-living.webp" alt="" width="640" height="360" loading="lazy"><div><span>影片精選</span><strong>我們家的逃脫大師——雅虎</strong></div></a>
</div><p class="content-sync-date">內容核對：${date(new Date())} · <a href="/rooms.html?room=mom#manga-library">漫畫全集</a> · <a href="/articles.html#cards-grid">全部文章</a></p></section>`;
home = home.replace(/<section class="recent-updates"[\s\S]*?<\/section>/, recent);
await write('index.html',home);
await fs.mkdir('data',{recursive:true});
await write('data/vocus-sync.json',JSON.stringify({syncedAt:new Date().toISOString(),source:'https://vocus.cc/salon/jisoopama-baby-cat',articleCount:stories.length,episodes:manga},null,2)+'\n');
console.log(`Synced ${manga.length} episodes, added ${added.length} articles; total ${stories.length}.`);
await (await import('./update-home-counts.mjs')).updateHomeCounts();
