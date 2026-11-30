(() => {
  const key = 'cdj-dragon-recent-v1';
  const games = {
    cleanup: ['貓毛吸乾淨', '/play/cat-cleanup/'],
    jump: ['雅虎跳跳樂', '/play/?area=dodo&game=jump'],
    hide: ['貓咪躲貓貓', '/play/?area=dragon&game=classic-hide'],
  };
  const params = new URLSearchParams(location.search);
  const current = /^\/play\/cat-cleanup\/(?:index\.html)?$/.test(location.pathname)
    ? 'cleanup'
    : /^\/play\/(?:index\.html)?$/.test(location.pathname)
      ? { jump: 'jump', 'classic-hide': 'hide' }[params.get('game')]
      : undefined;
  function read() {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || '[]');
      if (Array.isArray(saved)) return [...new Set(saved.filter(id => typeof id === 'string' && Object.hasOwn(games, id)))].slice(0, 3);
    } catch (_) {}
    return [];
  }
  if (current && !params.has('roomembed')) {
    try {
      localStorage.setItem(key, JSON.stringify([current, ...read().filter(id => id !== current)].slice(0, 3)));
    } catch (_) {}
  }
  const recent = document.getElementById('dragon-recent');
  if (!recent) return;
  function render() {
    const entries = read();
    const list = recent.querySelector('ul');
    list.replaceChildren(...entries.map(id => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      [link.textContent, link.href] = games[id];
      item.append(link);
      return item;
    }));
    recent.hidden = entries.length === 0;
  }
  render();
  window.addEventListener('pageshow', render);
})();


/* 2026-11-29: Mouse Room -> comics / game-room move. Runs after mom-room and room-content defer scripts. */
(()=>{'use strict';
if(location.pathname!=='/rooms.html')return;
const room=new URLSearchParams(location.search).get('room');
if(room!=='mom'&&room!=='games')return;
const $=(s,root=document)=>root.querySelector(s), el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;};
const urls={s1:'https://vocus.cc/tags/%E9%9B%9E%E7%88%B8%E7%88%B8%E8%88%87%E5%B0%8F%E5%A6%BE',s2:'https://vocus.cc/article/6b099742fd8978000133a31c',s3:'https://vocus.cc/article/6b0b76b5fd8978000182cc02',all:'https://vocus.cc/salon/jisoopama-baby-cat'};
const style=el('style');style.id='cdj-manga-room-style';style.textContent=`
body.cdj-manga-reading .cdj-greeting[data-room=mom] .greeting-character:not(:first-of-type){display:none!important}
body.cdj-manga-reading .cdj-greeting[data-room=mom] .mom-calendar-hit{display:none!important}
body.cdj-manga-reading .cdj-welcome .cdj-welcome-summary{display:none!important}
body.cdj-manga-reading #house-content>.mom-room-block,body.cdj-manga-reading #house-content>h2,body.cdj-manga-reading #house-content>.house-cards,body.cdj-manga-reading .room-link-bar,body.cdj-manga-reading .room-inline-stage{display:none!important}
.cdj-manga-portal{max-width:1100px;margin:20px auto 36px;padding:clamp(16px,2.5vw,30px);background:#fffdf7;border:1px solid #dfdfd0;border-radius:24px;box-shadow:0 9px 25px #384e3820;color:#264438}
.cdj-manga-portal h2{margin:0 0 8px;font-size:clamp(25px,3vw,38px)}.cdj-manga-portal p{line-height:1.75;margin:0 0 16px}
.cdj-manga-hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:22px;align-items:center}
.cdj-manga-hero img{display:block;width:100%;aspect-ratio:3/2;object-fit:cover;border-radius:17px}
.cdj-manga-coffee{font-size:14px;color:#785c3e;font-weight:700}
.cdj-manga-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:18px}
.cdj-manga-grid a{display:flex;flex-direction:column;gap:0;text-decoration:none;background:#fffdf8;border:1px solid #e1dfcf;border-radius:16px;overflow:hidden;min-height:0;transition:transform .18s,box-shadow .18s}
.cdj-manga-grid a:hover{transform:translateY(-3px);box-shadow:0 10px 20px #253d3018}
.cdj-shelf-heading{display:flex;align-items:center;justify-content:space-between;gap:14px}
.cdj-shelf-heading p{margin:0}.cdj-shelf-all{flex-shrink:0;color:#315e44;font-weight:700;min-height:44px;display:inline-flex;align-items:center}
.cdj-manga-cover{position:relative;aspect-ratio:4/5;display:flex;flex-direction:column;justify-content:space-between;padding:14px;color:#253d30;background:linear-gradient(145deg,#dfe8d1,#f3e5c8 58%,#f6f1e5);border-bottom:1px solid #dfdfcf;overflow:hidden}
.cdj-manga-cover:before{content:'✦';position:absolute;right:14px;top:30%;font-size:90px;color:#6b956333;transform:rotate(-15deg)}
.cdj-manga-episode:nth-child(2n) .cdj-manga-cover{background:linear-gradient(135deg,#e8dfcd,#e8f0df 75%)}
.cdj-manga-episode:nth-child(3n) .cdj-manga-cover{background:linear-gradient(135deg,#f4e6d6,#e5e6d9 75%)}
.cdj-manga-cover-label,.cdj-manga-cover-season{font-size:12px;font-weight:750;letter-spacing:.04em;z-index:1}
.cdj-manga-cover-no{font-size:clamp(26px,3vw,42px);line-height:1.1;font-weight:850;z-index:1}
.cdj-manga-episode-info{display:flex;flex-direction:column;gap:7px;padding:12px;flex:1}
.cdj-manga-episode-info small{color:#6b7769;font-size:12px}
.cdj-manga-episode-info strong{font-size:16px;line-height:1.5}
.cdj-manga-episode-info span{font-size:13px;color:#315e44;margin-top:auto}
.cdj-shelf-pagination{display:flex;justify-content:center;align-items:center;gap:14px;margin-top:18px}
.cdj-shelf-pagination button{min-height:44px;padding:9px 16px;border-radius:50px;border:1px solid #9bac9b;background:#fffdf8;color:#294b38;font:600 15px system-ui;cursor:pointer}
.cdj-shelf-pagination button:disabled{opacity:.4;cursor:default}
.cdj-shelf-count{font-size:14px;color:#687565;min-width:48px;text-align:center}
@media(max-width:580px){.cdj-shelf-heading{align-items:flex-start;flex-direction:column}.cdj-manga-cover{padding:10px}.cdj-manga-episode-info{padding:10px}}
.cdj-moved-game-portal{margin:22px auto;max-width:1150px;padding:20px;border:1px solid #d7e1d3;background:#fffdf7;border-radius:20px}
.cdj-moved-game-portal h2{margin:0 0 10px}.cdj-moved-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.cdj-moved-grid button,.cdj-moved-grid a{font:inherit;text-align:left;cursor:pointer;padding:14px;border:1px solid #d5dac8;border-radius:14px;background:#f5f7ec;color:#294838;text-decoration:none;min-height:60px}
.cdj-moved-frame{width:100%;min-height:650px;border:1px solid #d5dac8;border-radius:14px;margin-top:14px;background:#fff}
body.cdj-manga-game-embed .site-header,body.cdj-manga-game-embed .site-footer,body.cdj-manga-game-embed footer,body.cdj-manga-game-embed .cdj-welcome,body.cdj-manga-game-embed .room-link-bar,body.cdj-manga-game-embed #house-content>h2,body.cdj-manga-game-embed #house-content>.house-cards,body.cdj-manga-game-embed .room-inline-stage,body.cdj-manga-game-embed .room-guide-strip{display:none!important}
body.cdj-manga-game-embed #house-content>.mom-room-block{display:none!important}
body.cdj-manga-game-embed #house-content>.mom-room-block.cdj-active-mom-game{display:block!important}
body.cdj-manga-game-embed #house-content{padding:8px!important;margin:0 auto!important}
@media(max-width:750px){.cdj-manga-hero{grid-template-columns:1fr}.cdj-manga-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.cdj-moved-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.cdj-moved-frame{min-height:680px}}
`;document.head.append(style);
const mount=()=>{
 const host=$('#house-content');if(!host)return;
 const activities=[['鼠媽媽排行程','mom-plan'],['鼠姊姊的一天','mom-life'],['弟弟怎麼了','mom-needs']];
 if(room==='mom'){
  const playMode=new URLSearchParams(location.search).get('play');
  if(playMode==='1'){
    document.body.classList.add('cdj-manga-game-embed');
    const target=(location.hash||'#mom-plan').slice(1);
    host.querySelectorAll('.mom-room-block').forEach(d=>{if(d.id===target){d.open=true;d.classList.add('cdj-active-mom-game');}});
    return;
  }
  document.body.classList.add('cdj-manga-reading');
  // Remove children's visible sprites in mouse room; they remain in the game room.
  const scene=$('.cdj-greeting[data-room=mom]');const actors=scene?.querySelectorAll('.greeting-character:not(.greeting-cat)');
  const backdrop=scene?.querySelector('.greeting-scene');if(backdrop)backdrop.style.setProperty('background-image','url("/assets/greetings/v1/room-mom-comic-cafe.webp?v=20261129-b1")','important');
  actors?.forEach((a,i)=>{if(i>0)a.hidden=true;});
  const hero=$('.cdj-welcome');const title=hero?.querySelector('h1');if(title)title.textContent='鼠媽媽的漫畫咖啡館';
  const lbl=hero?.querySelector('.cdj-welcome-label');if(lbl)lbl.textContent='鼠窩 · 看漫畫';
  const portal=el('section','cdj-manga-portal');portal.id='manga-library';
  portal.innerHTML='<div class="cdj-shelf-heading"><div><h2>鼠媽媽的漫畫書架</h2><p>選一集，直接前往 Vocus 閱讀。</p></div><a class="cdj-shelf-all" href="'+urls.s1+'" target="_blank" rel="noopener noreferrer">所有漫畫 ↗</a></div>';
  const episodes=[[1,"《雞爸爸與小妾》第一季EP1","https://vocus.cc/article/6b068d3efd89780001959522","第一季"],[2,"《雞爸爸與小妾》第一季EP2","https://vocus.cc/article/6b07f421fd89780001d5faeb","第一季"],[3,"《雞爸爸與小妾》第一季EP3","https://vocus.cc/article/6b07ff23fd89780001d82a93","第一季"],[4,"《雞爸爸與小妾》第一季EP4","https://vocus.cc/article/6b08ea08fd89780001129d56","第一季"],[5,"《雞爸爸與小妾》第一季EP5","https://vocus.cc/article/6b08ebdbfd8978000112e914","第一季"],[6,"《雞爸爸與小妾》第一季EP6","https://vocus.cc/article/6b08f5b2fd8978000114c5a2","第一季"],[7,"《雞爸爸與小妾》第一季EP7","https://vocus.cc/article/6b08fbc3fd8978000115f67c","第一季"],[8,"(完)","https://vocus.cc/article/6b091939fd897800011b6539","第一季"],[9,"《雞爸爸與小妾》第二季EP9","https://vocus.cc/article/6b093e01fd897800012323e5","第二季"],[10,"《雞爸爸與小妾》第二季EP10","https://vocus.cc/article/6b09438ffd89780001245828","第二季"],[11,"《雞爸爸與小妾》第二季EP11","https://vocus.cc/article/6b094dfbfd89780001266e5d","第二季"],[12,"《雞爸爸與小妾》第二季EP12","https://vocus.cc/article/6b097761fd897800012de6b9","第二季"],[13,"《雞爸爸與小妾》第二季EP13","https://vocus.cc/article/6b0981b8fd897800012fc99c","第二季"],[14,"《雞爸爸與小妾》第二季EP14","https://vocus.cc/article/6b098349fd897800013016ad","第二季"],[15,"《雞爸爸與小妾》第二季EP15","https://vocus.cc/article/6b0992a1fd8978000132d332","第二季"],[16,"(完)","https://vocus.cc/article/6b099742fd8978000133a31c","第二季"],[17,"不會寫網頁，也能打造自己的互動網站嗎？","https://vocus.cc/article/6b0b6febfd8978000181c00a","第三季"],[18,"擺脫AI腔！教你用提示詞工程保留個人寫作風格與獨特語氣","https://vocus.cc/article/6b0b76b5fd8978000182cc02","第三季"],[19,"如何讓 AI 成為有產值的專案成員","https://vocus.cc/article/6b0b8181fd89780001848500","第三季"],[20,"AI角色的圖像修改與差異比對","https://vocus.cc/article/6b0b8bebfd8978000186527c","第三季"],[21,"如何降低AI產生錯誤資訊的機率","https://vocus.cc/article/6b0bf5d0fd8978000199587f","第三季"]];
  const tools=el('div','cdj-shelf-tools');
  const start=el('a','','從 EP01 開始 ↗');start.href=episodes[0][2];start.target='_blank';start.rel='noopener noreferrer';
  const latest=el('a','','最新 EP'+String(episodes.at(-1)[0]).padStart(2,'0')+' ↗');latest.href=episodes.at(-1)[2];latest.target='_blank';latest.rel='noopener noreferrer';
  const seasonLabel=el('label','','選擇季別 '),seasonSelect=el('select');seasonSelect.setAttribute('aria-label','選擇漫畫季別');
  [['all','全部集數'],['第一季','第一季 EP01–08'],['第二季','第二季 EP09–16'],['第三季','第三季 EP17 起']].forEach(([value,label])=>{const option=el('option','',label);option.value=value;seasonSelect.append(option);});seasonLabel.append(seasonSelect);
  tools.append(start,latest,seasonLabel);portal.append(tools);
  const grid=el('div','cdj-manga-grid');
  const pages=el('nav','cdj-shelf-pagination');pages.setAttribute('aria-label','漫畫書架分頁');
  const previous=el('button','','← 上一頁'),next=el('button','','下一頁 →');previous.type=next.type='button';
  const count=el('span','cdj-shelf-count');count.setAttribute('aria-live','polite');
  pages.append(previous,count,next);portal.append(grid,pages);host.prepend(portal);
  let page=0;const pageSize=8;
  const selectedEpisodes=()=>episodes.filter(e=>seasonSelect.value==='all'||e[3]===seasonSelect.value);
  seasonSelect.addEventListener('change',()=>{page=0;renderShelf();});
  function renderShelf(){
    grid.replaceChildren();
    selectedEpisodes().slice(page*pageSize,(page+1)*pageSize).forEach(([ep,title,url,season])=>{
      const card=el('a','cdj-manga-episode');card.href=url;card.target='_blank';card.rel='noopener noreferrer';
      const art=el('div','cdj-manga-cover');art.setAttribute('aria-hidden','true');
      art.append(el('span','cdj-manga-cover-label','雞爸爸與小妾'),el('span','cdj-manga-cover-no','EP '+String(ep).padStart(2,'0')),el('span','cdj-manga-cover-season',season));
      const info=el('div','cdj-manga-episode-info');info.append(el('small','',season+' · EP'+String(ep).padStart(2,'0')),el('strong','',title),el('span','','開始閱讀 ↗'));
      card.append(art,info);grid.append(card);
    });
    count.textContent=(page+1)+' / '+Math.ceil(selectedEpisodes().length/pageSize);
    previous.disabled=page===0;next.disabled=(page+1)*pageSize>=selectedEpisodes().length;
  }
  previous.addEventListener('click',()=>{if(page>0){page--;renderShelf();}});
  next.addEventListener('click',()=>{if((page+1)*pageSize<selectedEpisodes().length){page++;renderShelf();}});
  renderShelf();
 }else{
  if($('#cdj-moved-game-portal'))return;
  const section=el('section','cdj-moved-game-portal');section.id='cdj-moved-game-portal';section.append(el('h2','','鼠姊姊與龍弟弟｜家庭小遊戲'),el('p','','原本鼠窩的親子任務和遊戲，從這裡開始玩。'));
  const grid=el('div','cdj-moved-grid');
  activities.forEach(([name,id])=>{const b=el('button','',name);b.type='button';b.addEventListener('click',()=>{let frame=$('#cdj-moved-game-frame');if(!frame){frame=el('iframe','cdj-moved-frame');frame.id='cdj-moved-game-frame';frame.title='親子遊戲';frame.loading='eager';section.append(frame);}frame.title=name;frame.src='/rooms.html?room=mom&play=1#'+id;frame.scrollIntoView({block:'start',behavior:'smooth'});});grid.append(b);});
  [['鼠媽媽的咖啡小幫手','/relax-family.html?host=mom&game=coffee'],['鼠媽媽英文排字','/mom-words.html'],['鼠媽媽彈珠打磚塊','/mom-breakout.html'],['鼠姊姊學習樂園','/play/?area=dodo'],['龍弟弟快樂天地','/play/?area=dragon']].forEach(([name,url])=>{const a=el('a','',name+' ↗');a.href=url;grid.append(a);});
  section.append(grid);const anchor=$('#game-categories')||host.firstElementChild;host.insertBefore(section,anchor);
 }
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
