const $=s=>document.querySelector(s);
const drawings={
 home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
 book:'<path d="M12 5v16M3 4c4-1 6 0 9 2 3-2 5-3 9-2v15c-4-1-6 0-9 2-3-2-5-3-9-2Z"/>',
 layers:'<path d="m12 3 10 5-10 5L2 8Z M2 12l10 5 10-5M2 16l10 5 10-5"/>',
 chart:'<path d="M4 3v17h17M8 15v-4m5 4V6m5 9V9"/>',
 pen:'<path d="m15 4 5 5M4 20l5-1L21 7a2 2 0 0 0-5-5L4 14ZM3 21h18"/>',
 folder:'<path d="M3 7V5a2 2 0 0 1 2-2h5l3 4h6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/>',
 star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9Z"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
 refresh:'<path d="M20 8a8 8 0 0 0-14-3L3 8m0-5v5h5M4 16a8 8 0 0 0 14 3l3-3m0 5v-5h-5"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
 expand:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>'
};
const icon=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${drawings[n]||drawings.book}</svg>`;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));
function stored(key, fallback){try{return JSON.parse(localStorage.getItem(key))||fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{toast('当前浏览器无法保存个人记录。')}}
let data, current=null, lastSection='home', favorites=stored('p017-favorites',[]), recent=stored('p017-recent',[]);
const group=id=>data.groups.find(g=>g.id===id);
const resource=id=>data.resources.find(r=>r.id===id);
const date=s=>s?new Date(s).toLocaleDateString('zh-CN',{month:'2-digit',day:'2-digit'}):'—';
function toast(message){$('#toast').textContent=message;$('#toast').hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').hidden=true,2600)}
function navigate(hash){if(location.hash==='#'+hash)render();else location.hash=hash}
function bindOpen(scope=$('#content')){scope.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>navigate('read/'+b.dataset.open));scope.querySelectorAll('[data-group]').forEach(b=>b.onclick=()=>navigate('group/'+b.dataset.group));scope.querySelectorAll('[data-star]').forEach(b=>b.onclick=()=>toggleStar(b.dataset.star))}
function starButton(r){return `<button class="icon-button card-star ${favorites.includes(r.id)?'starred':''}" data-star="${esc(r.id)}" aria-label="${favorites.includes(r.id)?'取消收藏':'收藏'} ${esc(r.title)}" aria-pressed="${favorites.includes(r.id)}">${icon('star')}</button>`}
function resourceCard(r){const g=group(r.groups[0]);return `<article class="resource-card ${g?.color||'slate'}"><span class="resource-label">${esc(r.label)}</span>${starButton(r)}<h2>${esc(r.title)}</h2><p>${esc(r.description)}</p><div class="card-footer"><button class="open-resource" data-open="${esc(r.id)}" ${r.available?'':'disabled'}>${r.available?'打开阅读':'文件暂不可用'}</button><span class="format">${esc(r.format)}</span></div></article>`}
function quick(r){return `<button class="quick-card" data-open="${esc(r.id)}"><span class="quick-label">${esc(r.label)}</span><strong>${esc(r.title)}</strong><p>${esc(group(r.groups[0])?.name||'项目材料')}</p></button>`}
function nav(){
 $('#navigation').innerHTML=`<button class="nav-item" data-nav="home">${icon('home')}项目总览</button>`+data.groups.filter(g=>g.id!=='project').map(g=>`<button class="nav-item" data-nav="group/${g.id}">${icon(g.icon)}${esc(g.name)}</button>`).join('');
 $('#navigation').querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>{closeMobile();$('#search').value='';navigate(b.dataset.nav)});
 $('#project-nav').onclick=()=>{closeMobile();$('#search').value='';navigate('group/project')};
 $('#favorites-nav').onclick=()=>{closeMobile();$('#search').value='';navigate('favorites')};
}
function setActive(route){
 document.querySelectorAll('.nav-item').forEach(b=>b.classList.remove('active'));
 const active=[...document.querySelectorAll('[data-nav]')].find(e=>e.dataset.nav===route);
 if(active)active.classList.add('active');
 if(route==='group/project')$('#project-nav').classList.add('active');
 if(route==='favorites')$('#favorites-nav').classList.add('active');
}
function intro(title,description,kicker='P017 · MHC WORKSPACE'){return `<div class="intro"><div><span class="eyebrow">${esc(kicker)}</span><h1>${esc(title)}</h1><p>${esc(description)}</p></div><div class="intro-aside">知识与研究资产<b>MHC 与免疫遗传学</b></div></div>`}
function home(){
 const topics=data.groups.filter(g=>g.id!=='project').map(g=>{
  const all=data.resources.filter(r=>r.groups.includes(g.id));
  const rs=g.home?g.home.map(resource).filter(Boolean).concat(all.filter(r=>!g.home.includes(r.id))):all;
  return `<section class="topic-card ${g.color}"><div class="topic-heading"><span class="topic-icon">${icon(g.icon)}</span><div class="topic-title"><h2>${esc(g.name)}</h2><p>${esc(g.subtitle)}</p></div><button class="topic-enter" data-group="${g.id}">全部 ${rs.length}</button></div><div class="topic-links">${rs.slice(0,3).map(r=>`<button class="topic-link" data-open="${r.id}"><span class="link-name">${esc(r.title)}</span><small>${esc(r.label)}</small></button>`).join('')}</div></section>`;
 }).join('');
 const history=recent.map(resource).filter(Boolean).slice(0,3);
 const pinned=favorites.map(resource).filter(Boolean).slice(0,3);
 $('#content').innerHTML=intro('项目工作台','按主题查找，在这里继续阅读。')+`<div class="topic-grid">${topics}</div><div class="section-heading"><h2>${history.length?'继续阅读':'常用入口'}</h2><span>${history.length?'最近打开的内容':'从这里开始'}</span></div><div class="quick-grid">${(history.length?history:['mhc-wiki','database-wiki','tcr-coverage'].map(resource).filter(Boolean)).map(quick).join('')}</div>`+(pinned.length?`<div class="section-heading"><h2>我的收藏</h2><span>保存在当前浏览器</span></div><div class="quick-grid">${pinned.map(quick).join('')}</div>`:'');
 $('#crumb').textContent='项目总览';
}
function collection(route){
 let title,desc,rs;
 if(route==='favorites'){title='我的收藏';desc='把经常使用的内容放在手边。';rs=favorites.map(resource).filter(Boolean)}
 else{const g=group(route.split('/')[1]);if(!g){navigate('home');return}title=g.name;desc=g.subtitle;rs=data.resources.filter(r=>r.groups.includes(g.id))}
 $('#crumb').textContent=title;
 $('#content').innerHTML=intro(title,desc)+ (rs.length?`<div class="resource-grid">${rs.map(resourceCard).join('')}</div>`:'<div class="section-empty">还没有收藏。在内容卡片或阅读工具栏点击星标即可添加。</div>');
}
function search(query){
 const terms=query.toLowerCase().split(/\s+/).filter(Boolean);
 const rs=data.resources.filter(r=>terms.every(t=>(r.title+' '+r.description+' '+r.task+' '+r.label+' '+r.groups.map(g=>group(g)?.name).join(' ')).toLowerCase().includes(t)));
 $('#crumb').textContent='查找内容';
 $('#content').innerHTML=intro('查找内容','搜索标题、用途、板块和来源编号。')+`<p class="search-summary">“${esc(query)}” · ${rs.length} 项内容</p>`+(rs.length?`<div class="resource-grid">${rs.map(resourceCard).join('')}</div>`:'<div class="empty"><h2>没有找到匹配内容</h2><p>可以换一个主题词，或在「更新与收录」中查找其他材料。</p></div>');
}
function openReader(id){
 const r=resource(id);
 if(!r){toast('此入口未找到，目录已保留。');navigate('home');return}
 if(!r.available){toast('原文件暂不可用，请查看来源。');return}
 $('#content').hidden=true;$('#reader').hidden=false;
 $('#crumb').textContent=group(r.groups[0])?.name||'阅读';
 $('#reader-name').textContent=r.title;$('#reader-type').textContent=r.format;
 $('#raw').href=r.url;$('#raw').textContent='独立阅读';$('#raw').removeAttribute('download');
 $('#source-panel').innerHTML=`<b>${esc(r.task)} · ${esc(r.sourceName)}</b><p>${esc(r.path)}</p>${r.sourceNote?`<p>${esc(r.sourceNote)}</p>`:''}<p>文件更新时间：${r.updated?esc(new Date(r.updated).toLocaleString('zh-CN')):'未知'}</p>`;
 if(current!==id){$('#source-panel').hidden=true;$('#frame-loading').hidden=false;$('#frame').src=r.url+(r.url.includes('?')?'&':'?')+'v='+encodeURIComponent(r.updated||'');current=id;recent=[id,...recent.filter(x=>x!==id)].slice(0,12);save('p017-recent',recent)}
 updateReaderStar();setActive('group/'+r.groups[0]);
}
function render(){
 if(!data)return;
 const route=location.hash.slice(1)||'home';
 if(route.startsWith('read/')){openReader(decodeURIComponent(route.slice(5)));return}
 lastSection=route;
 document.body.classList.remove('focus-mode');
 $('#reader').hidden=true;$('#content').hidden=false;
 if(current){$('#frame').src='about:blank';current=null}
 setActive(route);
 if($('#search').value.trim())search($('#search').value.trim());else if(route==='home')home();else collection(route);
 bindOpen();
}
function toggleStar(id){favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];save('p017-favorites',favorites);if(current)updateReaderStar();else render()}
function updateReaderStar(){const yes=favorites.includes(current);$('#reader-star').classList.toggle('starred',yes);$('#reader-star').setAttribute('aria-label',yes?'取消收藏':'收藏');$('#reader-star').setAttribute('aria-pressed',String(yes))}
async function load(){
 const response=await fetch(window.STATIC_MODE?'catalog.json?t='+Date.now():'/api/catalog');if(!response.ok)throw Error('目录读取失败');
 data=await response.json();nav();render();
}
function candidates(){
 if(window.STATIC_MODE){$('#candidates').innerHTML='<p>线上内容更新时间：'+esc(new Date(data.refreshed).toLocaleString('zh-CN'))+'</p><p>工作台会随内容收录和发布持续增长。此按钮重新读取线上目录；本地源文件变化需要重新构建发布。</p>';$('#refresh-time').textContent=data.resources.length+' 项阅读入口';return;} const q=$('#candidate-search').value.trim().toLowerCase();
 const found=data.candidates.filter(c=>(c.title+' '+c.task).toLowerCase().includes(q));
 $('#candidates').innerHTML=found.length?found.map(c=>`<article class="candidate"><strong>${esc(c.title)}</strong><p>${esc(c.task)} · ${esc(c.format)}${c.notes?' · '+esc(c.notes):''}</p><div class="candidate-controls"><select aria-label="${esc(c.title)} 的收录板块">${data.groups.map(g=>`<option value="${g.id}">${esc(g.name)}</option>`).join('')}</select><button data-add="${esc(c.id)}">收录</button><a class="text-button" href="${esc(c.url)}" target="_blank" rel="noopener">查看材料</a></div></article>`).join(''):'<div class="empty">没有匹配的待收录材料。</div>';
 $('#candidates').querySelectorAll('[data-add]').forEach(b=>b.onclick=async()=>{
  b.disabled=true;
  try{const response=await fetch('/api/collection',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:b.dataset.add,group:b.parentElement.querySelector('select').value})});if(!response.ok)throw Error((await response.json()).error);await load();candidates();toast('已收录到所选板块。')}catch(e){toast(e.message);b.disabled=false}
 });
 $('#refresh-time').textContent='读取时间：'+new Date(data.refreshed).toLocaleString('zh-CN')+' · '+data.candidates.length+' 项待选择材料';
}
$('#update').onclick=async()=>{const b=$('#update');b.disabled=true;try{await load();$('#overlay').hidden=false;$('#candidate-search').value='';candidates();$('#close-drawer').focus()}catch(e){toast(e.message)}finally{b.disabled=false}};
function closeDrawer(){$('#overlay').hidden=true;$('#update').focus()}
$('#close-drawer').onclick=closeDrawer;
$('#overlay').onclick=e=>{if(e.target===$('#overlay'))closeDrawer()};
$('#candidate-search').oninput=candidates;
$('#search').oninput=()=>{if(location.hash.startsWith('#read/')){navigate(lastSection)}else render()};
$('#back').onclick=()=>{$('#search').value='';navigate(lastSection)};
$('#reader-star').onclick=()=>toggleStar(current);
$('#source').onclick=()=>{$('#source-panel').hidden=!$('#source-panel').hidden};
$('#focus').onclick=()=>{document.body.classList.toggle('focus-mode');$('#focus').setAttribute('aria-label',document.body.classList.contains('focus-mode')?'退出专注阅读':'专注阅读')};
$('#frame').onload=()=>{try{if(!current)return;const expected=new URL(resource(current).url,location.origin);const actual=$('#frame').contentWindow.location;if(actual.pathname===expected.pathname)$('#frame-loading').hidden=true}catch{$('#frame-loading').hidden=true}};
$('#mobile-menu').onclick=()=>$('#sidebar').classList.toggle('open');
function closeMobile(){$('#sidebar').classList.remove('open')}
document.addEventListener('click',e=>{if(!e.target.closest('.sidebar')&&!e.target.closest('#mobile-menu'))closeMobile()});
window.addEventListener('hashchange',render);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(!$('#overlay').hidden)closeDrawer();else if(document.body.classList.contains('focus-mode'))document.body.classList.remove('focus-mode');else if(current)navigate(lastSection);closeMobile()}
 if(e.key==='/'&&!['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)){e.preventDefault();$('#search').focus()}
 if(e.key==='Tab'&&!$('#overlay').hidden){const all=$('#overlay').querySelectorAll('button:not(:disabled),input,select,a[href]');const first=all[0],last=all[all.length-1];if(e.shiftKey&&document.activeElement===first){last.focus();e.preventDefault()}else if(!e.shiftKey&&document.activeElement===last){first.focus();e.preventDefault()}}
});

let polling=false;
async function refreshLive(){
 if(document.hidden||polling||!data)return;
 polling=true;
 try{const response=await fetch(window.STATIC_MODE?'catalog.json?t='+Date.now():'/api/catalog');if(!response.ok)throw Error('更新目录失败');const next=await response.json();const old=current&&resource(current);const fresh=current&&next.resources.find(r=>r.id===current);data=next;nav();if(old&&fresh&&old.updated!==fresh.updated){const id=current;current=null;openReader(id);toast('当前内容已随源文件更新。')}else if(!current)render();}
 catch(e){toast(e.message)}finally{polling=false}
}
setInterval(refreshLive,window.STATIC_MODE?30000:15000);document.addEventListener('visibilitychange',refreshLive);
load().catch(e=>{$('#content').innerHTML=`<div class="empty"><h2>项目目录未能读取</h2><p>${esc(e.message)}</p><button onclick="location.reload()">重新读取</button></div>`});
