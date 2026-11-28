
(function(){
'use strict';
const root=document.createElement('section');root.id='guest-home';root.hidden=true;
root.innerHTML='<div id="guest-cover"></div><h2 style="font-size:19px;font-weight:900;margin:14px 0 4px">CHỌN MÔN HỌC</h2><nav id="guest-subject-nav" aria-label="Môn học"></nav><h2 style="font-size:19px;font-weight:900;margin:8px 0 4px">CHỌN THƯ MỤC</h2><nav id="guest-folder-nav" aria-label="Thư mục"></nav><h2 hidden id="guest-current-title" style="font-size:22px;font-weight:800;margin:12px 0">Bài học công khai</h2><div id="guest-posts" hidden></div><section id="guest-preview" hidden></section>';
document.body.append(root);
const cover=document.querySelector('#top-banner-box img');if(cover)root.querySelector('#guest-cover').append(cover.cloneNode(true));
const subjects=['Toán lớp 6','Toán lớp 7','Toán lớp 8','Toán lớp 9','Toán lớp 10','Toán lớp 11','Toán lớp 12','Đề thi THPT Quốc gia'];
const mathFolders=['Tài liệu học tập','Đề ôn thi giữa kỳ 1','Đề ôn thi giữa kỳ 2','Đề ôn thi cuối kỳ 1','Đề ôn thi cuối kỳ 2'];
const thptFolders=['Đề thi thử của Trần Thông','Đề thi thử của Sở/Trường','Đề chính thức qua các năm'];
let selectedSubject=subjects[0],selectedFolder=null,remote=null,remoteFolders=[],remoteState="",loginOpen=false,loading=false,lastFetch=0;
const search=document.createElement('input');search.id='guest-search';search.type='search';search.placeholder='Tìm bài công khai theo tên';search.setAttribute('aria-label',search.placeholder);root.querySelector('#guest-folder-nav').after(search);search.addEventListener('input',drawPosts);
const subjectNav=root.querySelector('#guest-subject-nav'),folderNav=root.querySelector('#guest-folder-nav');const syncStatus=document.createElement('p');syncStatus.id='guest-status';syncStatus.setAttribute('role','status');search.after(syncStatus);
function publicList(){const src=remote===null?[]:remote;return (Array.isArray(src)?src:[]).filter(t=>t&&t.isPublished===true&&t.publishVisibility==='public');}
function allFolders(){const m=new Map();const add=(f,force)=>{if(f&&f.id&&(force||!m.has(f.id)||(f.updatedAt||0)>=(m.get(f.id).updatedAt||0)))m.set(f.id,f)};(Array.isArray(window.__PRELOADED_FOLDERS__)?window.__PRELOADED_FOLDERS__:[]).forEach(f=>add(f,false));try{const local=JSON.parse(localStorage.getItem('matrix_library_folders_v1')||'[]');if(Array.isArray(local))local.forEach(f=>add(f,false))}catch(e){}remoteFolders.forEach(f=>add(f,true));return Array.from(m.values());}
function rootsFor(subject){const fs=allFolders();let roots=fs.filter(f=>f&&f.subject===subject&&!(f.parentId||null));const expected=subject==='Đề thi THPT Quốc gia'?thptFolders:mathFolders;const standard=expected.map((name,i)=>roots.find(f=>f.name===name)||fs.find(f=>f.id===(subject==='Đề thi THPT Quốc gia'?'folder_thptqg_sub_'+i:'folder_math'+subject.match(/\d+/)[0]+'_sub_'+i))).filter(Boolean);const known=new Set(standard.map(f=>f.id));return standard.concat(roots.filter(f=>!known.has(f.id))).sort((a,b)=>(a.order||0)-(b.order||0));}
function descendantIds(folderId){const fs=allFolders(),out=new Set([folderId]);let changed=true;while(changed){changed=false;fs.forEach(f=>{if(f&&f.parentId&&out.has(f.parentId)&&!out.has(f.id)){out.add(f.id);changed=true}})}return out;}
function drawSubjects(){subjectNav.replaceChildren();subjects.forEach(sub=>{const b=document.createElement('button');b.type='button';b.textContent=sub==='Đề thi THPT Quốc gia'?'ĐỀ THI THPT QUỐC GIA':'TOÁN '+(sub.match(/\d+/)||[''])[0];b.setAttribute('aria-pressed',String(sub===selectedSubject));b.onclick=()=>{selectedSubject=sub;selectedFolder=null;Array.from(subjectNav.children).forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)));drawFolders();drawPosts()};subjectNav.append(b)});subjectNav.append(loginButton);}
function drawFolders(){folderNav.replaceChildren();const roots=rootsFor(selectedSubject);roots.forEach(f=>{const b=document.createElement('button');b.type='button';b.textContent='📁 '+f.name;b.setAttribute('aria-pressed',String(selectedFolder===f.id));b.onclick=()=>{selectedFolder=f.id;drawFolders();drawPosts()};folderNav.append(b)});const unfiled=publicList().some(t=>t.subject===selectedSubject&&!roots.some(f=>descendantIds(f.id).has(t.folderId)));if(unfiled){const b=document.createElement('button');b.type='button';b.textContent='📄 Bài ngoài thư mục';b.setAttribute('aria-pressed',String(selectedFolder==='__guest_unfiled'));b.onclick=()=>{selectedFolder='__guest_unfiled';drawFolders();drawPosts()};folderNav.append(b)}if(!roots.length&&!unfiled){const p=document.createElement('span');p.textContent='Chưa có thư mục được cấu hình.';folderNav.append(p)}}
function drawPosts(){const data=publicList();const host=root.querySelector('#guest-posts'),preview=root.querySelector('#guest-preview');host.replaceChildren();preview.hidden=true;host.hidden=true;const title=root.querySelector('#guest-current-title');title.hidden=true;const folder=allFolders().find(f=>f.id===selectedFolder);root.querySelector('#guest-current-title').textContent=folder?folder.name+' · BÀI ĐÃ XUẤT BẢN CÔNG KHAI':'Chọn một thư mục để xem bài học công khai';const term=search.value.trim().toLocaleLowerCase("vi");if(!selectedFolder&&!term)return;const unfiled=selectedFolder==='__guest_unfiled';const roots=unfiled?rootsFor(selectedSubject):[];const ids=selectedFolder&&!unfiled?descendantIds(selectedFolder):null;if(unfiled)title.textContent='Bài công khai ngoài thư mục';const matches=data.filter(t=>(unfiled?t.subject===selectedSubject&&!roots.some(f=>descendantIds(f.id).has(t.folderId)):ids?ids.has(t.folderId):t.subject===selectedSubject)&&(!term||String(t.subtitle||t.title||"").toLocaleLowerCase("vi").includes(term)));if(term)title.textContent="Kết quả tìm kiếm công khai";if(matches.length){title.hidden=false;host.hidden=false;matches.sort((a,b)=>(a.order||0)-(b.order||0));matches.forEach(t=>{const card=document.createElement('article'),h=document.createElement('h3'),p=document.createElement('p'),b=document.createElement('button');h.textContent=t.subtitle||t.title||'Bài học';h.style.fontWeight='800';p.textContent=(t.subject||selectedSubject)+' · Đã xuất bản công khai';b.textContent='Xem bài học';b.onclick=()=>previewTopic(t);card.append(h,p,b);host.append(card)})}}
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
 if(loading||(!force&&Date.now()-lastFetch<12000))return;
 lastFetch=Date.now();const api=window.CloudSync&&CloudSync.api;const cfg=api&&api.effStu();
 if(!cfg){remote=null;remoteFolders=[];remoteState='';syncStatus.textContent='Chưa kết nối kho bài công khai. Hãy kiểm tra cấu hình máy chủ.';drawFolders();drawPosts();return;}
 loading=true;
 try{
  const stamp=Date.now();
  const [x,fs]=await Promise.all([api.req('GET','s','pub?cb='+stamp),api.req('GET','s','pubfolders?cb='+stamp)]);
  const current=api.effStu();if(!current||current.u!==cfg.u||current.p!==cfg.p)return;
  const next=unpackPublic(x).filter(t=>t.isPublished===true&&t.publishVisibility==='public');
  const folders=unpackPublic(fs),state=JSON.stringify([next,folders]);
  syncStatus.textContent=next.length?'Đã cập nhật '+next.length+' bài công khai.':'Hiện chưa có bài được xuất bản công khai.';
  if(state!==remoteState){remote=next;remoteFolders=folders;remoteState=state;drawFolders();drawPosts();}
 }catch(e){remote=null;remoteFolders=[];remoteState='';syncStatus.textContent='Không tải được bài công khai. Hãy kiểm tra mạng hoặc liên hệ giáo viên.';drawFolders();drawPosts();console.warn('Public posts refresh failed',e)}finally{loading=false}
}
const loginModal=document.getElementById('login-modal');const loginParent=loginModal.parentNode;const loginAnchor=document.createComment('guest-login-anchor');loginParent.insertBefore(loginAnchor,loginModal);
function restoreLogin(){if(loginModal.parentNode!==loginParent)loginParent.insertBefore(loginModal,loginAnchor.nextSibling)}
function showLogin(){loginOpen=true;document.body.classList.add('guest-login');document.body.appendChild(loginModal);loginModal.classList.remove('hidden','opacity-0');loginModal.setAttribute('aria-hidden','false');if(typeof handleLoginRoleChange==='function')handleLoginRoleChange()}
const loginButton=document.createElement('button');loginButton.id='guest-login-btn';loginButton.type='button';loginButton.className='guest-login-btn';loginButton.textContent='🔐 ĐĂNG NHẬP / ĐĂNG KÝ';loginButton.title='Đăng nhập hoặc đăng ký tài khoản';loginButton.setAttribute('aria-label',loginButton.title);loginButton.addEventListener('click',showLogin);
const close=document.createElement('button');close.type='button';close.textContent='← Về trang công khai';close.style.cssText='position:absolute;top:8px;left:8px;background:white;color:#174578;padding:8px;border-radius:8px;z-index:5';close.onclick=()=>{loginOpen=false;document.body.classList.remove('guest-login');loginModal.classList.add('hidden','opacity-0');loginModal.setAttribute('aria-hidden','true');restoreLogin()};loginModal.append(close);
function tick(){const guest=!publicationSession();root.hidden=!guest;close.hidden=!guest;if(guest){if(!loginOpen){loginModal.classList.add('hidden','opacity-0');loginModal.setAttribute('aria-hidden','true');}}else{loginOpen=false;document.body.classList.remove('guest-login');loginModal.classList.add('hidden','opacity-0');loginModal.setAttribute('aria-hidden','true');restoreLogin()}}
drawSubjects();drawFolders();drawPosts();window.addEventListener('load',()=>pull(true));const timer=setInterval(()=>{tick();if(!root.hidden)pull(false);},1500);tick();
})();
