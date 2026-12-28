/* 실행: node tests/unit.cjs. 브라우저 순수 계산 부분을 Node에서 검증합니다. */
const assert=require('node:assert/strict');global.window=global;
require('../js/questions.js');require('../js/characters.js');require('../js/elements.js');
assert.equal(AesopQuestions.length,24);assert.equal(AesopCharacters.length,16);assert.equal(new Set(AesopCharacters.map(x=>x.type)).size,16);
for(const axis of ['EI','SN','TF','JP']){assert.equal(AesopQuestions.filter(x=>x.axis===axis&&x.sign===1).length,3);assert.equal(AesopQuestions.filter(x=>x.axis===axis&&x.sign===-1).length,3)}
for(const c of AesopCharacters){const answers={};for(const q of AesopQuestions)answers[q.id]=q.axis.includes(c.type[['EI','SN','TF','JP'].indexOf(q.axis)])&&c.type[['EI','SN','TF','JP'].indexOf(q.axis)]===q.axis[0]?(q.sign===1?5:1):(q.sign===1?1:5);assert.equal(AesopScore(answers).type,c.type)}
const middle=Object.fromEntries(AesopQuestions.map(q=>[q.id,3]));assert.equal(AesopScore(middle).type,'????');assert.deepEqual(AesopScore(middle,{EI:'I',SN:'N',TF:'F',JP:'P'}).scores,{EI:50,SN:50,TF:50,JP:50});assert.equal(AesopScore(middle,{EI:'I',SN:'N',TF:'F',JP:'P'}).type,'INFP');
assert.throws(()=>AesopScore({}));assert.throws(()=>AesopSaju.detail('2024-02-30','12:00'));
assert.deepEqual(AesopSaju.detail('2026-12-01','12:00').pillars,['丙午','己亥','己酉','庚午']);
assert.equal(AesopSaju.detail('2026-12-02','12:00').pillars[2],'庚戌');
assert.equal(AesopSaju.detail('2026-12-03','12:00').pillars[2],'辛亥');
assert.equal(AesopSaju.detail('2026-12-04','12:00').pillars[2],'壬子');
assert.equal(AesopSaju.simple('2026-01-01').pillars[0],'乙巳');assert.equal(AesopSaju.simple('2026-03-01').pillars[0],'丙午');
assert.equal(Object.values(AesopSaju.detail('2020-08-10','10:25').counts).reduce((a,b)=>a+b,0),8);
assert.ok(AesopSaju.detail('2020-08-10','23:25').warning.includes('23시'));
console.log('PASS: 16개 유형, 24개 문항 방향 및 동점, 유효 날짜, KASI 일진 4일, 입춘 전후 연주, 8글자 합계, 자시 경고');
