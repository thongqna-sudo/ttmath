
(function(){
'use strict';
const root=document.createElement('section');root.id='guest-home';root.hidden=true;
root.innerHTML='<div id="guest-cover"></div><h2 class="guest-nav-heading">CHỌN MÔN HỌC</h2><nav id="guest-subject-nav" aria-label="Môn học"></nav><section id="guest-public-area" aria-label="Bài học công khai"><div class="guest-post-heading"><h2 id="guest-current-title">BÀI ĐĂNG CÔNG KHAI</h2><button type="button" id="guest-show-all">Tất cả bài công khai</button></div><div id="guest-filter-tools"></div><div id="guest-posts"></div><section id="guest-preview" hidden></section></section>';
document.body.append(root);
const cover=document.querySelector('#top-banner-box img');if(cover){const image=cover.cloneNode(true);image.removeAttribute('id');root.querySelector('#guest-cover').append(image);}
const subjects=['Toán lớp 6','Toán lớp 7','Toán lớp 8','Toán lớp 9','Toán lớp 10','Toán lớp 11','Toán lớp 12','Đề thi THPT Quốc gia'];
const mathFolders=['Tài liệu học tập','Đề ôn thi giữa kỳ 1','Đề ôn thi giữa kỳ 2','Đề ôn thi cuối kỳ 1','Đề ôn thi cuối kỳ 2'];
const thptFolders=['Đề thi thử của Trần Thông','Đề thi thử của Sở/Trường','Đề chính thức qua các năm'];
let selectedSubject=null,selectedFolder=null,remote=null,remoteFolders=[],remoteState="",loginOpen=false,loading=false,lastFetch=0,lastStore=null,fetchState='pending';
const search=document.createElement('input');search.id='guest-search';search.type='search';search.placeholder='Tìm bài công khai theo tên';search.setAttribute('aria-label',search.placeholder);root.querySelector('#guest-filter-tools').append(search);search.addEventListener('input',drawPosts);
const subjectNav=root.querySelector('#guest-subject-nav');const syncStatus=document.createElement('p');syncStatus.id='guest-status';syncStatus.setAttribute('role','status');root.querySelector('#guest-filter-tools').append(syncStatus);
const showAll=root.querySelector('#guest-show-all');showAll.addEventListener('click',()=>{search.value='';selectScope(null,null)});
function publicList(){const src=remote===null?[]:remote;return (Array.isArray(src)?src:[]).filter(t=>t&&t.isPublished===true&&t.publishVisibility==='public');}
function allFolders(){const m=new Map();const add=(f,force)=>{if(!f||!f.id)return;const previous=m.get(f.id);if(force||!previous||(f.updatedAt||0)>=(previous.updatedAt||0))m.set(f.id,f)};(Array.isArray(window.__PRELOADED_FOLDERS__)?window.__PRELOADED_FOLDERS__:[]).forEach(f=>add(f,false));try{const local=JSON.parse(localStorage.getItem('matrix_library_folders_v1')||'[]');if(Array.isArray(local))local.forEach(f=>add(f,false))}catch(e){}remoteFolders.forEach(f=>add(f,true));return Array.from(m.values());}
function rootsFor(subject){const fs=allFolders();const roots=fs.filter(f=>f&&f.subject===subject&&!(f.parentId||null));const thpt=subject===subjects[7];const expected=thpt?thptFolders:mathFolders;const standard=expected.map((name,i)=>{const id=thpt?'folder_thptqg_sub_'+i:'folder_math'+subject.match(/\d+/)[0]+'_sub_'+i;return roots.find(f=>f.id===id)||roots.find(f=>f.name===name)||{id,name,subject,parentId:null,order:i}});const known=new Set(standard.map(f=>f.id));return standard.concat(roots.filter(f=>!known.has(f.id)).sort((a,b)=>(a.order||0)-(b.order||0)));}
function descendantIds(folderId){const fs=allFolders(),out=new Set([folderId]);let changed=true;while(changed){changed=false;fs.forEach(f=>{if(f&&f.parentId&&out.has(f.parentId)&&!out.has(f.id)){out.add(f.id);changed=true}})}return out;}
function topicSubject(t){return t.subject||(allFolders().find(f=>f.id===t.folderId)||{}).subject||'';}
function shortSubject(sub){return sub===subjects[7]?'ĐỀ THI THPT QUỐC GIA':'TOÁN '+(sub.match(/\d+/)||[''])[0];}
function closeMenus(){subjectNav.querySelectorAll('.guest-subject-item').forEach(item=>{item.querySelector('.guest-subject-toggle').setAttribute('aria-expanded','false');item.querySelector('.guest-subject-menu').hidden=true;});}
function updateActive(){subjectNav.querySelectorAll('.guest-subject-item').forEach(item=>{item.querySelector('.guest-subject-toggle').setAttribute('aria-pressed',String(item.dataset.subject===selectedSubject))});showAll.hidden=!selectedSubject&&!selectedFolder&&!search.value.trim();}
function selectScope(sub,folder){selectedSubject=sub;selectedFolder=folder;closeMenus();updateActive();drawPosts();}
function positionMenu(item){const menu=item.querySelector('.guest-subject-menu');if(menu.hidden)return;menu.style.left='0px';const bounds=root.getBoundingClientRect(),right=bounds.left+root.clientWidth-10,rect=menu.getBoundingClientRect();if(rect.right>right)menu.style.left=Math.min(0,right-rect.right)+'px';}
function fillMenu(menu,sub){menu.replaceChildren();const add=(label,folder)=>{const b=document.createElement('button');b.type='button';b.className='guest-folder-choice';b.textContent=label;b.setAttribute('aria-pressed',String(selectedSubject===sub&&selectedFolder===folder));b.addEventListener('click',()=>{selectScope(sub,folder);menu.parentElement.querySelector('.guest-subject-toggle').focus({preventScroll:true});});menu.append(b);};add('📚 Tất cả '+shortSubject(sub),null);const roots=rootsFor(sub);roots.forEach(f=>add('📁 '+f.name,f.id));const ids=new Set(roots.flatMap(f=>Array.from(descendantIds(f.id))));if(publicList().some(t=>topicSubject(t)===sub&&!ids.has(t.folderId)))add('📄 Bài ngoài thư mục','__guest_unfiled');}
function drawSubjects(){subjectNav.replaceChildren();subjects.forEach((sub,i)=>{const item=document.createElement('div');item.className='guest-subject-item';item.dataset.subject=sub;const b=document.createElement('button');b.type='button';b.className='guest-subject-toggle';b.setAttribute('aria-expanded','false');b.setAttribute('aria-pressed',String(sub===selectedSubject));const label=document.createElement('span');label.textContent=shortSubject(sub);const caret=document.createElement('span');caret.className='guest-caret';caret.textContent='▾';caret.setAttribute('aria-hidden','true');b.append(label,caret);const menu=document.createElement('div');menu.className='guest-subject-menu';menu.id='guest-submenu-'+i;menu.hidden=true;menu.setAttribute('role','group');menu.setAttribute('aria-label','Thư mục '+sub);b.setAttribute('aria-controls',menu.id);b.addEventListener('click',()=>{const wasOpen=!menu.hidden;closeMenus();if(!wasOpen){fillMenu(menu,sub);menu.hidden=false;b.setAttribute('aria-expanded','true');positionMenu(item);}});item.append(b,menu);subjectNav.append(item)});subjectNav.append(loginButton);updateActive();}
root.addEventListener('click',e=>{if(!e.target.closest('.guest-subject-item'))closeMenus();});
root.addEventListener('keydown',e=>{if(e.key==='Escape'){const item=e.target.closest('.guest-subject-item');closeMenus();if(item)item.querySelector('.guest-subject-toggle').focus();}});
window.addEventListener('resize',()=>subjectNav.querySelectorAll('.guest-subject-item').forEach(positionMenu));
function drawFolders(){subjectNav.querySelectorAll('.guest-subject-item').forEach(item=>{const menu=item.querySelector('.guest-subject-menu');if(!menu.hidden){fillMenu(menu,item.dataset.subject);positionMenu(item);}});}
function drawPosts(){
 const data=publicList(),host=root.querySelector('#guest-posts'),preview=root.querySelector('#guest-preview'),title=root.querySelector('#guest-current-title');host.replaceChildren();preview.hidden=true;host.hidden=false;title.hidden=false;updateActive();
 const folder=allFolders().find(f=>f.id===selectedFolder)||(selectedSubject?rootsFor(selectedSubject).find(f=>f.id===selectedFolder):null);const term=search.value.trim().toLocaleLowerCase('vi');const unfiled=selectedFolder==='__guest_unfiled';const roots=unfiled&&selectedSubject?rootsFor(selectedSubject):[];const ids=selectedFolder&&!unfiled?descendantIds(selectedFolder):null;const filedIds=unfiled?new Set(roots.flatMap(f=>Array.from(descendantIds(f.id)))):null;
 const matches=data.filter(t=>(!selectedSubject||topicSubject(t)===selectedSubject||(ids&&ids.has(t.folderId)&&!topicSubject(t)))&&(!ids||ids.has(t.folderId))&&(!unfiled||!filedIds.has(t.folderId))&&(!term||String(t.subtitle||t.title||'').toLocaleLowerCase('vi').includes(term)));
 title.textContent=term?'KẾT QUẢ TÌM KIẾM CÔNG KHAI':folder?folder.name+' · '+selectedSubject:unfiled?'Bài ngoài thư mục · '+selectedSubject:selectedSubject?'BÀI ĐĂNG CÔNG KHAI · '+shortSubject(selectedSubject):'BÀI ĐĂNG CÔNG KHAI';
 if(!matches.length){const empty=document.createElement('p');empty.className='guest-post-empty';empty.textContent=fetchState==='pending'?'Đang tải bài công khai…':fetchState==='unconfigured'?'Chưa kết nối được kho bài công khai.':fetchState==='error'?'Chưa tải được bài công khai. Vui lòng kiểm tra kết nối và thử lại.':term?'Không tìm thấy bài phù hợp với từ khóa.':selectedSubject?'Chưa có bài công khai trong mục này.':'Hiện chưa có bài được xuất bản công khai.';host.append(empty);return;}
 const folders=new Map(allFolders().map(f=>[f.id,f]));matches.sort((a,b)=>(Number(b.publishedAt||b.updatedAt||0)-Number(a.publishedAt||a.updatedAt||0))||(Number(a.order||0)-Number(b.order||0))||String(a.subtitle||a.title||'').localeCompare(String(b.subtitle||b.title||''),'vi'));
 matches.forEach(t=>{const card=document.createElement('article'),h=document.createElement('h3'),meta=document.createElement('p'),b=document.createElement('button');h.textContent=t.subtitle||t.title||'Bài học';meta.className='guest-post-meta';meta.textContent=[t.subject||(folders.get(t.folderId)||{}).subject, (folders.get(t.folderId)||{}).name,'Công khai'].filter(Boolean).join(' · ');b.type='button';b.textContent='Xem bài học →';b.onclick=()=>previewTopic(t);card.append(h,meta,b);host.append(card)});
}
// Public content comes from the server: reuse the editor's formatter, but never
// attach its raw HTML to the live document. Rebuild only passive question markup.
const guestTags={
 'http://www.w3.org/1999/xhtml':new Set('div span p br b strong i em u s strike sub sup img table thead tbody tfoot tr th td colgroup col ul ol li blockquote hr'.split(' ')),
 'http://www.w3.org/1998/Math/MathML':new Set('math semantics annotation mrow mi mn mo mtext mspace ms mfrac msqrt mroot mstyle merror mpadded mphantom menclose msub msup msubsup munder mover munderover mmultiscripts mprescripts none mtable mtr mtd mlabeledtr'.split(' ')),
 'http://www.w3.org/2000/svg':new Set('svg g path line rect polygon polyline circle ellipse'.split(' '))
};
const guestHtmlNS='http://www.w3.org/1999/xhtml';
const guestStyleProps='width height min-width max-width min-height max-height margin margin-top margin-right margin-bottom margin-left padding padding-top padding-right padding-bottom padding-left top bottom left right vertical-align text-align white-space display float clear font-size font-weight font-style color background-color border-width border-top-width border-bottom-width border-left-width border-right-width border-style border-top-style border-bottom-style border-left-style border-right-style border-color border-top-color border-bottom-color border-left-color border-right-color line-height --tbl-min'.split(' ');
const guestMathAttrs=new Set('display mathvariant mathsize mathcolor stretchy fence separator form lspace rspace minsize maxsize symmetric largeop movablelimits accent accentunder align columnalign rowalign columnspacing rowspacing columnlines rowlines rowstretch columnspan rowspan width height depth voffset lquote rquote scriptlevel displaystyle notation bevelled linethickness'.split(' '));
const guestSvgAttrs=new Set('width height viewBox preserveAspectRatio d x y x1 x2 y1 y2 cx cy r rx ry points fill stroke stroke-width stroke-linecap stroke-linejoin transform'.split(' '));
const guestImageSrc=/^data:image\/(?:png|jpe?g|gif|webp|svg\+xml|bmp);base64,[A-Za-z0-9+/]+={0,2}$/i;
function guestSafeNode(n,parent){
 if(n.nodeType===3){parent.append(document.createTextNode(n.nodeValue));return;}
 if(n.nodeType!==1)return;
 const ns=n.namespaceURI,tag=n.localName,allowed=guestTags[ns];
 if(!allowed||!allowed.has(tag))return;
 if(tag==='img'&&!guestImageSrc.test(n.getAttribute('src')||'')){
  const m=document.createElement('span');m.className='guest-media-error';m.textContent='[Hình ảnh không hợp lệ hoặc không được nhúng]';parent.append(m);return;
 }
 const el=ns===guestHtmlNS?document.createElement(tag):document.createElementNS(ns,tag);
 for(const attr of n.attributes){
  const key=attr.name,val=attr.value;
  if(key==='class'&&/^[\w\s-]+$/.test(val))el.setAttribute(key,val);
  else if(key==='aria-hidden'&&/^(true|false)$/.test(val))el.setAttribute(key,val);
  else if(key==='title'&&ns===guestHtmlNS)el.setAttribute(key,val);
  else if(ns===guestHtmlNS&&tag==='img'&&['src','alt','data-al'].includes(key))el.setAttribute(key,val);
  else if(ns===guestHtmlNS&&['td','th','col'].includes(tag)&&['colspan','rowspan','span'].includes(key)&&/^\d{1,3}$/.test(val))el.setAttribute(key,val);
  else if(ns==='http://www.w3.org/1998/Math/MathML'&&(guestMathAttrs.has(key)||(tag==='annotation'&&key==='encoding'&&val==='application/x-tex'))&&/^[\w\s.,%#+-]+(?:\/x-tex)?$/.test(val))el.setAttribute(key,val);
  else if(ns==='http://www.w3.org/2000/svg'&&guestSvgAttrs.has(key)&&/^[\w\s.,%#+()\-]+$/.test(val)&&!/url\s*\(/i.test(val))el.setAttribute(key,val);
 }
 if(n.style&&el.style){for(const prop of guestStyleProps){const val=n.style.getPropertyValue(prop);if(val&&/^[\w\s.,%#+()\-]+$/.test(val)&&!/url\s*\(/i.test(val))el.style.setProperty(prop,val);}}
 for(const child of n.childNodes)guestSafeNode(child,el);
 parent.append(el);
}
function guestRenderContent(target,raw){
 target.classList.add('math-content','guest-rich');
 const source=String(raw??'');
 try{
  const template=document.createElement('template');
  template.innerHTML=formatMathAndChemHTML(source,{center:true});
  const fragment=document.createDocumentFragment();
  for(const n of template.content.childNodes)guestSafeNode(n,fragment);
  target.append(fragment);
 }catch(e){
  target.textContent=source.replace(/@@(?:IMG|TBL)_[A-Za-z0-9+/=_-]+(?:~\d+x\d+)?@@/g,'[Không hiển thị được hình/bảng]');
  console.warn('Public question render failed',e);
 }
 // A damaged legacy token must not stretch the whole guest page.
 const walker=document.createTreeWalker(target,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
  const n=walker.currentNode;
  if(n.nodeValue.includes('@@IMG_')||n.nodeValue.includes('@@TBL_'))n.nodeValue=n.nodeValue.replace(/@@(?:IMG|TBL)_[A-Za-z0-9+/=_-]*(?:~\d+x\d+)?(?:@@)?/g,'[Không hiển thị được hình/bảng]');
 }
}
let guestMathLoad=null,guestPreviewRevision=0;
function guestLoadMath(){
 if(window.katex)return Promise.resolve();
 if(!guestMathLoad){
  guestMathLoad=Promise.resolve().then(()=>{
   if(typeof window.__code98LoadLib!=='function')throw new Error('KaTeX loader unavailable');
   return window.__code98LoadLib('katex',['https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js','https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js','https://unpkg.com/katex@0.16.9/dist/katex.min.js']);
  }).then(()=>{
   if(!window.katex)throw new Error('KaTeX unavailable');
   if(!document.querySelector('link[data-kx-fb]')){const l=document.createElement('link');l.rel='stylesheet';l.setAttribute('data-kx-fb','1');l.href='https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.css';document.head.append(l);}
  }).catch(e=>{guestMathLoad=null;throw e;});
 }
 return guestMathLoad;
}
function renderGuestTopic(p,fresh){
 p.replaceChildren();
 const h=document.createElement('h2');h.textContent=fresh.subtitle||fresh.title||'Bài học';h.className='guest-preview-title';p.append(h);
 const questions=Array.isArray(fresh.questions)?fresh.questions:[];
 const seenGroups=new Set();
 questions.forEach((q,i)=>{
  if(!q||typeof q!=='object')return;
  if(q.gid&&!seenGroups.has(q.gid)){
   seenGroups.add(q.gid);
   const members=questions.map((x,j)=>({x,j})).filter(m=>m.x&&m.x.gid===q.gid);
   const info=members.find(m=>m.x.ginfo);
   if(info){const group=document.createElement('div');group.className='guest-group';const label=document.createElement('strong');label.textContent='Dữ kiện chung (Câu '+(i+1)+(members.length>1?' – '+(members[members.length-1].j+1):'')+')';group.append(label);const body=document.createElement('div');guestRenderContent(body,info.x.ginfo);group.append(body);p.append(group);}
  }
  const card=document.createElement('article');card.className='guest-question';
  const stem=document.createElement('div');stem.className='guest-stem';
  const label=document.createElement('strong');label.textContent='Câu '+(i+1)+'. ';stem.append(label);
  const body=document.createElement('div');body.className='guest-stem-body';guestRenderContent(body,q.text??q.question??q.content??'');stem.append(body);card.append(stem);
  if(q.type==='sa'){
   const line=document.createElement('div');line.className='guest-short-answer';line.textContent='Trả lời: ................................';card.append(line);
  }else{
   const options=Array.isArray(q.options)?q.options:[];
   options.forEach((o,j)=>{const row=document.createElement('div');row.className='guest-option';const l=document.createElement('strong');l.textContent=q.type==='tf'?String.fromCharCode(97+j)+')':String.fromCharCode(65+j)+'.';const v=document.createElement('div');guestRenderContent(v,typeof o==='string'?o:o?.text);row.append(l,v);card.append(row);});
  }
  p.append(card);
 });
}
function previewTopic(t){
 const fresh=publicList().find(x=>x.id===t.id);if(!fresh)return;
 const p=root.querySelector('#guest-preview'),revision=++guestPreviewRevision;
 p.hidden=false;renderGuestTopic(p,fresh);p.scrollIntoView({block:'start'});
 if(!window.katex&&p.querySelector('.math-fallback')){
  const note=document.createElement('p');note.className='guest-math-status';note.textContent='Đang tải bộ hiển thị công thức toán…';p.prepend(note);
  guestLoadMath().then(()=>{if(revision===guestPreviewRevision&&!p.hidden&&!root.hidden&&publicList().some(x=>x.id===fresh.id))renderGuestTopic(p,fresh);}).catch(()=>{if(revision===guestPreviewRevision&&!p.hidden)note.textContent='Chưa tải được bộ hiển thị công thức. Kiểm tra kết nối mạng, sau đó mở lại bài học.';});
 }
}
function unpackPublic(data){return Object.values(data||{}).map(v=>{try{const o=JSON.parse(v.d);return o&&o.id===v.k?o:null}catch(e){return null}}).filter(Boolean);}
async function pull(force){
 const api=window.CloudSync&&window.CloudSync.api,cfg=api&&api.effStu();const store=cfg?JSON.stringify([cfg.u,cfg.p]):null;
 if(loading||(!force&&store===lastStore&&Date.now()-lastFetch<12000))return;
 const changedStore=store!==lastStore;lastStore=store;lastFetch=Date.now();
 if(!cfg){remote=null;remoteFolders=[];remoteState='';fetchState='unconfigured';syncStatus.textContent='Chưa kết nối kho bài công khai. Hãy kiểm tra cấu hình máy chủ.';drawFolders();drawPosts();return;}
 if(changedStore){remote=null;remoteFolders=[];remoteState='';fetchState='pending';syncStatus.textContent='Đang tải bài công khai…';drawFolders();drawPosts();}
 loading=true;
 try{
  const stamp=Date.now();const [posts,fs]=await Promise.allSettled([api.req('GET','s','pub?cb='+stamp),api.req('GET','s','pubfolders?cb='+stamp)]);
  const current=api.effStu();if(!current||current.u!==cfg.u||current.p!==cfg.p){lastFetch=0;return;}
  if(posts.status==='rejected')throw posts.reason;
  const next=unpackPublic(posts.value).filter(t=>t.isPublished===true&&t.publishVisibility==='public');
  const folders=fs.status==='fulfilled'?unpackPublic(fs.value):remoteFolders;const state=JSON.stringify([next,folders]);const wasReady=fetchState==='ready';fetchState='ready';
  syncStatus.textContent=next.length?'Có '+next.length+' bài công khai.':'Hiện chưa có bài được xuất bản công khai.';
  if(fs.status==='rejected')syncStatus.textContent+=' Chưa cập nhật được thư mục từ máy chủ.';
  if(state!==remoteState||!wasReady){remote=next;remoteFolders=folders;remoteState=state;drawFolders();drawPosts();}
 }catch(e){remote=null;remoteFolders=[];remoteState='';fetchState='error';syncStatus.textContent='Không tải được bài công khai. Hãy kiểm tra mạng hoặc liên hệ giáo viên.';drawFolders();drawPosts();console.warn('Public posts refresh failed',e)}finally{loading=false}
}
const loginModal=document.getElementById('login-modal');const loginParent=loginModal.parentNode;const loginAnchor=document.createComment('guest-login-anchor');loginParent.insertBefore(loginAnchor,loginModal);
function restoreLogin(){if(loginModal.parentNode!==loginParent)loginParent.insertBefore(loginModal,loginAnchor.nextSibling)}
function showLogin(){closeMenus();loginOpen=true;document.body.classList.add('guest-login');document.body.appendChild(loginModal);loginModal.classList.remove('hidden','opacity-0');loginModal.setAttribute('aria-hidden','false');if(typeof handleLoginRoleChange==='function')handleLoginRoleChange()}
const loginButton=document.createElement('button');loginButton.id='guest-login-btn';loginButton.type='button';loginButton.className='guest-login-btn';loginButton.textContent='🔐 ĐĂNG NHẬP / ĐĂNG KÝ';loginButton.title='Đăng nhập hoặc đăng ký tài khoản';loginButton.setAttribute('aria-label',loginButton.title);loginButton.addEventListener('click',showLogin);
const close=document.createElement('button');close.type='button';close.textContent='← Về trang công khai';close.style.cssText='position:absolute;top:8px;left:8px;background:white;color:#174578;padding:8px;border-radius:8px;z-index:5';close.onclick=()=>{loginOpen=false;document.body.classList.remove('guest-login');loginModal.classList.add('hidden','opacity-0');loginModal.setAttribute('aria-hidden','true');restoreLogin()};loginModal.append(close);
function tick(){const guest=!publicationSession();root.hidden=!guest;close.hidden=!guest;if(guest){if(!loginOpen){loginModal.classList.add('hidden','opacity-0');loginModal.setAttribute('aria-hidden','true');}}else{loginOpen=false;document.body.classList.remove('guest-login');loginModal.classList.add('hidden','opacity-0');loginModal.setAttribute('aria-hidden','true');restoreLogin()}}
drawSubjects();drawFolders();drawPosts();window.addEventListener('load',()=>pull(true));window.addEventListener('online',()=>{if(!root.hidden)pull(true)});if(document.readyState==='complete')pull(true);const timer=setInterval(()=>{tick();if(!root.hidden)pull(false);},1500);tick();
})();
