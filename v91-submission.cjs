const fs = require('fs');
const assert = require('assert');
const cloud = fs.readFileSync('js/07-cloudsync-module.js', 'utf8');
const panel = fs.readFileSync('js/28-reliability.js', 'utf8');
const core = fs.readFileSync('js/09-core-app.js', 'utf8');

// Full-detail guarantee: the exit beacon must never replace the detail field with null.
const beacon = cloud.slice(cloud.indexOf('    function flushBeacon()'), cloud.indexOf('    var localWaited', cloud.indexOf('    function flushBeacon()')));
assert(beacon.includes('JSON.stringify(obj)'));
assert(!/detail\s*:\s*null/.test(beacon));
assert(beacon.includes('payload.length > 48000'));
assert(beacon.includes('để hàng đợi syncStudent/sendEntries gửi đầy đủ'));

// Normal CloudSync path serializes complete result records and commits metadata only after PATCH succeeds.
const collect = cloud.slice(cloud.indexOf('    function collect('), cloud.indexOf('    function sendEntries('));
const send = cloud.slice(cloud.indexOf('    function sendEntries('), cloud.indexOf('    function pushTeacher('));
assert(collect.includes('var d = JSON.stringify(obj)'));
assert(send.includes("req('PATCH', b, '', body).then(function ()"));
assert(send.includes('batch.forEach(function (e) { e.commit(); n++; })'));

// Submission stores result locally before scheduling cloud upload; no teacher receipt step is required.
const record = core.slice(core.indexOf('        function recordStudentResultForTopic('), core.indexOf('        function openResultsModal('));
assert(record.includes('saveStudentResultsToStorage()'));
assert(record.includes('CloudSync.schedule(true)'));
assert(record.includes('if (studentResultsByTopic[targetKey].some(r => r.id === attemptId)) { const saved = saveStudentResultsToStorage()'));
assert(record.includes('detail: detail'));
assert(panel.includes('Đã lưu lên hệ thống'));
assert(!panel.includes('Kiểm tra kết quả trên máy chủ'));
assert(cloud.includes('Bài làm đã được lưu lên hệ thống'));
assert(cloud.includes('Bài làm vẫn được giữ trên thiết bị'));
console.log('PASS V9.1 full detail retained');
console.log('PASS V9.1 large beacon defers to full sync queue');
console.log('PASS V9.1 server state follows successful PATCH metadata');
console.log('PASS V9.1 no teacher receipt workflow');
