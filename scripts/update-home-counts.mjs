import fs from 'node:fs/promises';
export async function updateHomeCounts(){
 const read=p=>fs.readFile(p,'utf8');
 const [home,video,article,rooms,sync]=await Promise.all(['index.html','videos.html','articles.html','rooms.html','data/vocus-sync.json'].map(read));
 const stories=JSON.parse(article.match(/const stories = (\[[\s\S]*?\]);/)[1]);
 const counts={videos:new Set([...video.matchAll(/data-media-id="([^"]+)"/g)].map(m=>m[1])).size,articles:new Set(stories.map(s=>s.href)).size,comics:new Set(JSON.parse(sync).episodes.map(e=>e.ep)).size,games:new Set([...rooms.matchAll(/class="filtered-game-card" href="([^"]+)"/g)].map(m=>m[1].replaceAll('&amp;','&'))).size};
 if(Object.values(counts).some(n=>!Number.isInteger(n)||n<1))throw Error('Invalid homepage counts');
 const entries=[['videos','影片','則','/videos.html','影音館收錄內容'],['articles','文章','篇','/articles.html','文章列表收錄內容'],['comics','漫畫','集','/rooms.html?room=mom#manga-library','漫畫書架完整集數'],['games','遊戲','款','/rooms.html?room=games','遊戲目錄不重複入口']];
 const section='<section class="home-counts" aria-label="網站內容數量">'+entries.map(([key,label,unit,href,description])=>`<a href="${href}" title="${description}"><strong>${counts[key]}</strong><span>${unit}${label}</span></a>`).join('')+'</section>';
 let next=home.includes('class="home-counts"')?home.replace(/<section class="home-counts"[\s\S]*?<\/section>/,section):home.replace(/(<section aria-labelledby="home-title"[\s\S]*?<\/section>)/,'$1\n  '+section);
 if(!next.includes('/css/home-counts.css'))next=next.replace('</head>','<link rel="stylesheet" href="/css/home-counts.css?v=20261201-1">\n</head>');
 await fs.writeFile('index.html',next,'utf8');
 console.log('Homepage counts: '+JSON.stringify(counts));
 return counts;
}
if(process.argv[1]?.endsWith('update-home-counts.mjs'))await updateHomeCounts();
