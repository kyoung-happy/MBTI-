/* LocalStorage/SessionStorage API를 메모리로 재현해 저장 허용 필드와 회차 관리 검증 */
const assert=require('node:assert/strict');
const build=()=>{const data=new Map();return {getItem(k){return data.get(k)??null},setItem(k,v){data.set(k,String(v))},removeItem(k){data.delete(k)},dump(){return [...data]}}};
global.window=global;global.localStorage=build();global.sessionStorage=build();require('../js/config.js');require('../js/storage.js');
(async()=>{
 const db=AesopStore;const initial=await db.sessions();assert.equal(initial.length,1);
 await assert.rejects(()=>db.allResults());await assert.rejects(()=>db.addSession('2회차','2026-12-28'));
 await db.saveResult({session_id:initial[0].id,nickname:'가상 참가자',type:'INTJ',scores:{EI:20,SN:10,TF:80,JP:80},element:'water',element_mode:'detail',birthdate:'1995-05-17',birthtime:'08:24',pillars:['甲子'],answers:[1,2,3]});
 assert.equal(db.latest().type,'INTJ');const dump=JSON.stringify([localStorage.dump(),sessionStorage.dump()]);
 for(const bad of ['1995-05-17','08:24','甲子','birthdate','birthtime','pillars','answers'])assert.ok(!dump.includes(bad));
 await db.login();assert.equal(await db.isAdmin(),true);
 const s=await db.addSession('2회차','2026-12-28');assert.equal((await db.sessions(true)).length,2);
 await db.toggleSession(s);assert.equal((await db.sessions()).length,1);
 await assert.rejects(()=>db.saveResult({session_id:s.id,nickname:'가상 참가자',type:'INTJ',scores:{EI:20,SN:10,TF:80,JP:80}}));
 const rows=await db.allResults();assert.equal(rows.length,1);
 await db.deleteResult(rows[0].id);assert.equal((await db.allResults()).length,0);assert.equal(db.latest(),null);
 await db.logout();assert.equal(await db.isAdmin(),false);await assert.rejects(()=>db.allResults());
 console.log('PASS: 로컬 회차 생성/종료 및 결과 저장/조회/삭제, 관리자 모드, 원본 출생정보 및 응답 미저장');
})().catch(e=>{console.error(e);process.exit(1)});
