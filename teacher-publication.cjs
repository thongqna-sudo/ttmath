const fs=require('fs'),vm=require('vm'),assert=require('assert');
const core=fs.readFileSync('09-core-app.js','utf8');
const guest=fs.readFileSync('25-publication-guest-home.js','utf8');
const cut=(a,b)=>{const i=core.indexOf(a),j=core.indexOf(b,i+1);assert(i>=0&&j>i,[a,b]);return core.slice(i,j);};
const clone=x=>JSON.parse(JSON.stringify(x));
(async()=>{
 let notices=[],localOk=true,closed=0,applied=null,role='GV',modalCalls=0,scheduled=0;
 const vals={'edit-subtitle':{value:'Test'},'edit-subject':{value:'Toán lớp 6'},'edit-grade':{value:'Lớp 6'},'edit-message':{value:''},'edit-time-limit':{value:'45'}};
 const c={window:{},document:{getElementById:id=>vals[id]||null},console,showModal:(...x)=>notices.push(x),isStudentMode:false,publicationSession:()=>role,
  qType:q=>['tf','sa'].includes(q.type)?q.type:'mc',ensureDraftShape:d=>d,sortDraftsByType:d=>d,normalizeDraftGroups:d=>d,syncEditorDOMToDraft(){},
  savedTopics:[],deletedTopicIds:[],editorTargetFolderId:null,editingTopicId:null,editorDraftQuestions:[],activeSlotPattern:['A'],activePalette:[{letter:'A'}],TARGET_LETTERS:['A'],activeGridChars:[],currentPresetKey:'default',isCustomMatrixEdited:false,
  syncPaletteAndPatternToCount:n=>{c.activePalette=Array.from({length:n},()=>({letter:'A'}));},normalizePatternGrid:x=>x,syncGlobalsFromActiveMatrix(){},buildDeterministicGridChars:()=>['A'],_num:Number,
  solFieldsFromDraft:d=>d.solution?{solution:d.solution}:{},groupFieldsFromDraft:()=>({}),levelFieldsFromDraft:()=>({}),readEditorScoring:()=>null,readEditorShuffle:()=>null,markTopicLocallyModified(){},saveToStorage:async()=>localOk,renderLibraryList(){},closeEditor(){closed++},applyTopic(t){applied=t},getFolderById:()=>null,saveBankEditor:async()=>{}};
 vm.createContext(c);vm.runInContext(cut('        function draftHasContent(', '        // ============================================================\n        // [CODE138] NGÂN HÀNG ĐỀ'),c);
 const empty=()=>({type:'mc',text:'',options:Array.from({length:4},()=>({text:''})),answer:'',correctIndex:0,tf:[],tfSol:[]});
 const mc={...empty(),text:'2+2?',options:['3','4','5','6'].map(text=>({text})),correctIndex:1,solution:'2+2=4'};
 const tf={...empty(),type:'tf',text:'Xét các ý',options:['1=1','2=3','3=3','4=5'].map(text=>({text})),tf:[true,false,true,false]};
 const sa={...empty(),type:'sa',text:'1-1?',answer:'0'};
 c.editorDraftQuestions=[empty()];await c.saveTopic();assert.equal(c.savedTopics.length,0);assert.equal(closed,0);
 c.editorDraftQuestions=[{...empty(),text:'Incomplete'}];await c.saveTopic();assert.equal(c.savedTopics.length,0);assert.match(notices.at(-1)[1],/thiếu phương án/);
 c.editorDraftQuestions=[mc,empty(),tf,sa,empty()];localOk=false;await c.saveTopic();assert.equal(c.savedTopics.length,0);assert.equal(closed,0);
 localOk=true;await c.saveTopic();assert.equal(c.savedTopics.length,1);assert.equal(applied.questions.length,3);assert.equal(applied.questions[0].correct,'B');assert.equal(applied.questions[0].solution,'2+2=4');assert.deepEqual(clone(applied.questions[1].tfAnswers),[true,false,true,false]);assert.equal(applied.questions[2].shortAnswer,'0');assert.equal(applied.matrixConfig.palette.length,3);
 const id=applied.id;c.editingTopicId=id;vals['edit-subtitle'].value='Updated';await c.saveTopic();assert.equal(c.savedTopics.length,1);assert.equal(c.savedTopics[0].id,id);assert.equal(c.savedTopics[0].subtitle,'Updated');
 localOk=false;vals['edit-subtitle'].value='Failed edit';await c.saveTopic();assert.equal(c.savedTopics[0].subtitle,'Updated');
 console.log('PASS actual saveTopic: rejects empty/partial, preserves MC/TF/SA, zero, solution, matrix count, edit ID, storage failure');
 c.window.CloudSync={schedule(){scheduled++}};c.CloudSync=c.window.CloudSync;c.openPublishLinkModal=()=>modalCalls++;
 vm.runInContext(cut('        const publicationBusy = new Set();','        // ===================== [CODE78] LINK LÀM BÀI'),c);
 await c.togglePublishTopic(id,'public');assert.equal(c.savedTopics[0].isPublished,false);assert.equal(modalCalls,0);localOk=true;
 role='HS';await c.togglePublishTopic(id,'public');assert.equal(c.savedTopics[0].isPublished,false);role='GV';
 await c.togglePublishTopic(id,'public');assert.equal(c.savedTopics[0].isPublished,true);assert.equal(c.savedTopics[0].publishVisibility,'public');assert.equal(modalCalls,1);
 await c.togglePublishTopic(id,'private');assert.equal(c.savedTopics[0].publishVisibility,'private');await c.togglePublishTopic(id);assert.equal(c.savedTopics[0].isPublished,false);assert.match(notices.at(-1)[1],/sau khi đồng bộ/);
 assert.equal(scheduled,3);console.log('PASS actual publish toggle: GV only, storage failure, public/private/unpublish, sync scheduling');
 // Verify stale server content is not accepted merely because the topic key matches.
 const t=clone(c.savedTopics[0]);t.isPublished=true;t.publishVisibility='public';t.folderId='f';const folder={id:'f',name:'F',parentId:null};let remote={k:id,d:JSON.stringify({...t,updatedAt:0})},remoteFolder=null,server='',timer;
 const v={window:{},savedTopics:[t],_publinkTopicId:id,_publinkTimer:null,_plEl:()=>({classList:{contains:()=>false}}),_plSet:(key,msg)=>{if(key==='publink-server')server=msg},clearTimeout(){},setTimeout:f=>{timer=f;return 1},getFolderById:()=>folder};
 v.CloudSync=v.window.CloudSync={api:{effStu:()=>({u:'mock',p:'mock'}),enc:x=>x,req:async(m,b,path)=>path.startsWith('pubfolders/')?remoteFolder:remote}};
 vm.createContext(v);vm.runInContext(cut('        function _publinkVerify(', '        function openPublishLinkModal('),v);const settle=()=>new Promise(resolve=>setImmediate(resolve));
 v._publinkVerify(id,0);await settle();assert.match(server,/Đang đồng bộ/);remote={k:id,d:JSON.stringify(t)};v._publinkVerify(id,0);await settle();assert.match(server,/Đang đồng bộ/);
 remoteFolder={k:'f',d:JSON.stringify(folder)};v._publinkVerify(id,0);await settle();assert.match(server,/Đã xác nhận nội dung/);
 v.CloudSync.api.effStu=()=>null;v._publinkVerify(id,0);assert.match(server,/chưa xuất bản lên máy chủ/);console.log('PASS publication verification: stale topic, absent folder, exact topic+folder, missing config');
 // Fresh guest: obtain server folder tree and reject private/unpublished content.
 const g={window:{__PRELOADED_FOLDERS__:[]},localStorage:{getItem:()=>null},remote:null,remoteFolders:[],remoteState:'',loading:false,lastFetch:0,syncStatus:{textContent:''},mathFolders:['Tài liệu học tập'],thptFolders:[],drawFolders(){},drawPosts(){},console};
 g.CloudSync=g.window.CloudSync={api:{effStu:()=>({u:'mock',p:'mock'}),req:async(m,b,path)=>path.startsWith('pubfolders')?{r:{k:'r',d:JSON.stringify({id:'r',name:'Thư mục mới',subject:'Toán lớp 6',parentId:null})},f:{k:'f',d:JSON.stringify({id:'f',name:'Con',subject:'Toán lớp 6',parentId:'r'})}}:{p:{k:id,d:JSON.stringify(t)},x:{k:'x',d:JSON.stringify({...t,id:'x',publishVisibility:'private'})},y:{k:'y',d:JSON.stringify({...t,id:'y',isPublished:false})}}}};
 vm.createContext(g);vm.runInContext(guest.slice(guest.indexOf('function publicList'),guest.indexOf('function drawSubjects'))+'\n'+guest.slice(guest.indexOf('function unpackPublic'),guest.indexOf('const loginModal=')),g);
 await g.pull(true);assert.equal(g.publicList().length,1);assert.equal(g.rootsFor('Toán lớp 6')[0].id,'r');assert(g.descendantIds('r').has('f'));assert.match(g.syncStatus.textContent,/1 bài/);console.log('PASS guest fetch: public only, server folder tree, nested folder discovery');
 const bundle={window:{}};vm.runInNewContext(fs.readFileSync('export-sources.js','utf8'),bundle);for(const f of ['07-cloudsync-module.js','09-core-app.js','19-code129-bank.js','25-publication-guest-home.js','26-student-dashboard.js','27-dashboard-analytics.js'])assert.equal(bundle.window.__inlineModuleSources['js/'+f],fs.readFileSync(f,'utf8'));
 console.log('PASS updated export bundle and both dashboard modules synchronized');
})().catch(e=>{console.error(e);process.exitCode=1});
