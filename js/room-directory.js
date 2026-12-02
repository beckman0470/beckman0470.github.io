/* Warm wooden room directories, built from the page's existing catalogue. */
(()=>{'use strict';
if(new URLSearchParams(location.search).get('play')==='1')return;
const stage=document.querySelector('.cdj-room-entrance .cdj-greeting[data-room]'),hero=stage?.closest('.cdj-room-entrance');
if(!hero||hero.closest('.room-directory-layout'))return;
const room=stage.dataset.room,make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
const titles={living:'客廳影片',study:'雞窩文章',mom:'鼠窩漫畫',games:'遊戲分類',ama:'兔窩影片',dining:'餐廳目錄',kitchen:'廚房目錄',bathroom:'浴室目錄'};
const aside=make('aside','room-directory'),inner=make('div','room-directory-inner'),heading=make('h2','',titles[room]||'房間目錄'),nav=make('nav','room-directory-list');
nav.setAttribute('aria-label',titles[room]||'房間目錄');inner.append(heading,nav);aside.append(inner);
const linkStyle=make('link');linkStyle.rel='stylesheet';linkStyle.href='/css/room-directory.css?v=20261202-3';document.head.append(linkStyle);
function group(label){const section=make('section','directory-section');if(label)section.append(make('h3','',label));const list=make('ul');section.append(list);nav.append(section);return list;}
function entry(list,label,href,action){const li=make('li'),a=make('a','',label);a.href=href;if(action)a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();action();});li.append(a);list.append(li);return a;}
function jump(target){if(!target)return;for(let parent=target.parentElement;parent;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.open=true;target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});target.tabIndex=-1;target.focus({preventScroll:true});}
const oldBar=hero.nextElementSibling?.matches('.room-link-bar')?hero.nextElementSibling:document.querySelector('.room-link-bar');
function oldEntries(exclude=[]){if(!oldBar)return;for(const section of oldBar.querySelectorAll('.room-link-group')){const label=section.querySelector('strong')?.textContent.replace('：','')||'房間活動';if(exclude.includes(label))continue;const list=group(label);section.querySelectorAll('a').forEach(a=>entry(list,a.textContent,a.getAttribute('href'),()=>a.click()));}}
async function build(){
 if(room==='living'||room==='ama'){
  const scope=room==='ama'?document.querySelector('#ama-room-media'):document;
  const videos=[...(scope?.querySelectorAll('.media-card')||[])];if(!videos.length)throw Error('Video catalogue unavailable');
  const list=group('影片列表（'+videos.length+'）');
  videos.forEach((card,i)=>{if(!card.id)card.id='room-directory-video-'+i;const title=card.querySelector('.media-title')?.textContent||card.querySelector('.media-watch')?.getAttribute('aria-label')||'影片 '+(i+1);
   entry(list,title,'#'+card.id,()=>{document.querySelector('[data-media-platform-filter="all"]')?.click();scope?.querySelector('[data-media-topic-filter="all"]')?.click();jump(card);});});
  oldEntries(['影片']);
 }else if(room==='study'){
  const raw=[...document.scripts].map(s=>s.textContent).find(s=>s.includes('const stories = '));const match=raw?.match(/const stories = (\[[\s\S]*?\]);/);if(!match)throw Error('Article catalogue unavailable');const stories=JSON.parse(match[1]);
  const list=group('文章分類');for(const [key,label] of window.CDJHouseData.filters){const count=key==='all'?stories.length:stories.filter(s=>s.journal===key).length;
   entry(list,label+'（'+count+'）','/articles.html'+(key==='all'?'':'?room='+key)+'#cards-grid',()=>{const search=document.getElementById('journal-search');if(search){search.value='';search.dispatchEvent(new Event('input',{bubbles:true}));}window.cdjSelectJournal?.(key,false);jump(document.getElementById('cards-grid'));});}
 }else if(room==='mom'){
  const response=await fetch('/data/vocus-sync.json');if(!response.ok)throw Error('Manga catalogue unavailable');const data=await response.json();
  for(const season of [...new Set(data.episodes.map(e=>e.season))]){const list=group(season);for(const episode of data.episodes.filter(e=>e.season===season)){const subtitle=episode.title.replace(/^《雞爸爸與小妾》\s*(?:第[一二三]季)?\s*EP\d+\s*/i,'').trim();const a=entry(list,'EP'+String(episode.ep).padStart(2,'0')+' · '+(subtitle||episode.season),episode.url);a.title=episode.title;a.target='_blank';a.rel='noopener noreferrer';}}
 }else if(room==='games'){
  const category=document.querySelector('#game-category'),cards=[...document.querySelectorAll('#game-categories .filtered-game-grid>li')];if(!category||!cards.length)throw Error('Game catalogue unavailable');const list=group('依分類找遊戲');
  for(const option of category.options){const count=new Set(cards.filter(c=>!option.value||c.dataset.category===option.value).map(c=>c.querySelector('a')?.href)).size;
   entry(list,option.textContent+'（'+count+'）','/rooms.html?room=games'+(option.value?'&gamecat='+encodeURIComponent(option.value):'')+'#game-categories',()=>{const input=document.querySelector('#game-search'),audience=document.querySelector('#game-audience-select'),picture=document.querySelector('#game-picture-only');if(input)input.value='';if(audience)audience.value='';if(picture)picture.checked=false;category.value=option.value;category.dispatchEvent(new Event('change',{bubbles:true}));jump(document.querySelector('#game-categories'));});}
  const extras=group('樂園入口');for(const item of (window.CDJRoom?.entries||[]).filter(e=>e.group==='collection'))entry(extras,item.label,item.url);
 }else oldEntries();
 if(!nav.querySelector('a'))throw Error('Empty room directory');
 const layout=make('div','room-directory-layout');layout.dataset.room=room;hero.before(layout);layout.append(hero,aside);
 if(oldBar)oldBar.hidden=true;
 const align=()=>{const h=stage.getBoundingClientRect().height;aside.style.setProperty('--directory-height',Math.max(300,h)+'px');};new ResizeObserver(align).observe(stage);align();
}
build().catch(error=>{aside.remove();console.warn('Room directory:',error.message);});
})();
