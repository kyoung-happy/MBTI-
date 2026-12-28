/* 저장 계층: localStorage와 Supabase를 하나의 인터페이스로 제공합니다.
   출생 날짜, 시간, 원본 사주, 원본 답변은 어느 저장소에도 저장하지 않습니다. */
(()=> {
 const prefix='aesop-me.v1.';
 const get=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(prefix+key))??fallback}catch{return fallback}};
 const put=(key,data)=>{localStorage.setItem(prefix+key,JSON.stringify(data))};
 const id=()=>globalThis.crypto?.randomUUID?.()||'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{let r=Math.random()*16|0;return(c==='x'?r:(r&3|8)).toString(16)});
 const config=window.AESOP_CONFIG;
 let clientPromise;
 const isCloud=()=>config.mode==='supabase';
 async function client(){
  if(!config.url||!config.publishableKey)throw Error('Supabase 설정을 먼저 입력하세요.');
  if(!clientPromise)clientPromise=new Promise((resolve,reject)=>{
   let script=document.createElement('script');script.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js';
   script.onload=()=>resolve(window.supabase.createClient(config.url,config.publishableKey));
   script.onerror=()=>reject(Error('Supabase SDK를 불러오지 못했습니다.'));document.head.append(script);
  });
  return clientPromise;
 }
 async function member(){
  const c=await client();let {data,error}=await c.auth.getSession();if(error)throw error;
  if(!data.session){const out=await c.auth.signInAnonymously();if(out.error)throw out.error;data=out.data;}
  return {c,user:data.session.user};
 }
 const must=({data,error})=>{if(error)throw Error(error.message);return data};
 const localSessions=()=>{let data=get('sessions',null);if(!data){data=[{id:id(),name:'1회차 · 교육 체험',date:new Date(Date.now()+9*3600000).toISOString().slice(0,10),active:true}];put('sessions',data)}return data};
 const safeResult=r=>({
  id:r.id||id(),session_id:r.session_id,nickname:String(r.nickname).trim().slice(0,40),type:r.type,scores:Object.fromEntries(['EI','SN','TF','JP'].map(axis=>[axis,Number(r.scores[axis])])),
  element:r.element||null,element_mode:r.element_mode||'none',created_at:r.created_at||new Date().toISOString()
 });
 async function isAdmin(){
  if(!isCloud())return sessionStorage.getItem(prefix+'admin')==='yes';
  const c=await client(),{data}=await c.auth.getSession();if(!data.session)return false;
  return !!must(await c.from('aesop_admins').select('user_id').eq('user_id',data.session.user.id).maybeSingle());
 }
 const requireAdmin=async()=>{if(!await isAdmin())throw Error('관리자 모드에서만 사용할 수 있습니다.')};
 const API={isCloud,id,isAdmin,
  async login(email,password){
   if(!isCloud()){
    // 브라우저 데모용 진입 확인일 뿐 실제 인증이 아닙니다.
    sessionStorage.setItem(prefix+'admin','yes');return;
   }
   const c=await client();must(await c.auth.signInWithPassword({email,password}));
   if(!await isAdmin()){await c.auth.signOut();throw Error('관리자 권한이 등록되지 않은 계정입니다.')}
  },
  async logout(){if(!isCloud())sessionStorage.removeItem(prefix+'admin');else must(await (await client()).auth.signOut())},
  async sessions(all=false){
   if(!isCloud()){const rows=localSessions();return all?(await requireAdmin(),rows):rows.filter(s=>s.active)}
   if(all)await requireAdmin();
   const {c}=await member();let q=c.from('aesop_sessions').select('id,name,date,active').order('date',{ascending:false});if(!all)q=q.eq('active',true);
   return must(await q);
  },
  async addSession(name,date){
   await requireAdmin();const row={id:id(),name:name.trim().slice(0,80),date,active:true};
   if(!row.name||!date)throw Error('과정명과 교육일을 입력하세요.');
   if(!isCloud()){put('sessions',[...localSessions(),row]);return row}
   const {c}=await member();return must(await c.from('aesop_sessions').insert(row).select().single());
  },
  async toggleSession(session){
   await requireAdmin();const active=!session.active;
   if(!isCloud()){put('sessions',localSessions().map(s=>s.id===session.id?{...s,active}:s));return}
   const {c}=await member();must(await c.from('aesop_sessions').update({active}).eq('id',session.id));
  },
  async saveResult(r){
   const row=safeResult(r);
   if(!isCloud()){const s=localSessions().find(s=>s.id===row.session_id&&s.active);if(!s)throw Error('선택한 교육 회차가 종료되었습니다.');put('results',[...get('results',[]),row]);}
   else {const {c,user}=await member();must(await c.from('aesop_results').insert({...row,user_id:user.id}));}
   // 최근 결과에는 원본 출생정보와 간지 배열을 포함하지 않음.
   sessionStorage.setItem(prefix+'last',JSON.stringify(row));return row;
  },
  latest(){try{return JSON.parse(sessionStorage.getItem(prefix+'last'))}catch{return null}},
  async allResults(){await requireAdmin();if(!isCloud())return get('results',[]);
   const {c}=await member();let all=[],start=0;while(true){const rows=must(await c.from('aesop_results').select('id,session_id,nickname,type,scores,element,element_mode,created_at').order('created_at').order('id').range(start,start+499));all.push(...rows);if(rows.length<500)break;start+=500;}return all;
  },
  async deleteResult(resultId){
   await requireAdmin();if(!isCloud()){put('results',get('results',[]).filter(r=>r.id!==resultId));if(API.latest()?.id===resultId)sessionStorage.removeItem(prefix+'last');return}
   const {c}=await member();must(await c.from('aesop_results').delete().eq('id',resultId));
  }
 };
 window.AesopStore=API;
})();
