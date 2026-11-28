const fs=require('fs'),vm=require('vm'),assert=require('assert');
const s=fs.readFileSync('js/09-core-app.js','utf8');
const handlers={}, timers=new Map();let id=0, warnings=0, submits=0;
const doc={hidden:false,fullscreenElement:{},documentElement:{},body:{classList:{add(){},remove(){}}},getElementById(){return null},addEventListener(k,f){handlers[k]=f}};
const c={document:doc,window:{addEventListener(){},StudentDashboard:{save(){}}},navigator:{},isPracticeMode:false,isQuizSubmitted:false,showModal(){warnings++},finalizeSubmit(){submits++},setTimeout(f){timers.set(++id,f);return id},clearTimeout(i){timers.delete(i)}};
vm.createContext(c);vm.runInContext(s.slice(s.indexOf('        let examAudit ='),s.indexOf("        window.addEventListener('beforeprint'")),c);vm.runInContext('acStatus=()=>{};acStart();acFullscreenOk=true;',c);
doc.fullscreenElement=null;handlers.fullscreenchange();doc.hidden=true;handlers.visibilitychange();for(const f of timers.values())f();assert.equal(submits,0);assert.equal(vm.runInContext('acTabCount',c),1);doc.hidden=false;handlers.visibilitychange();assert.equal(warnings,1);doc.hidden=true;handlers.visibilitychange();assert.equal(submits,1);assert.equal(vm.runInContext('acTabCount',c),2);handlers.visibilitychange();assert.equal(submits,1);console.log('PASS fullscreen then hidden dedup, warning, second submit, repeated hidden');
