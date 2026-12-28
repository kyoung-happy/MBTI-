/* 교육 회차 관리: 생성, 종료/재개, 교육 회차별 전용 URL 복사 */
(()=>{
 const list=$('#session-list');
 async function render(){
  const sessions=await AesopStore.sessions(true);list.replaceChildren();
  for(const s of sessions){const row=el('div','session-row');const left=el('div','');left.append(el('strong','',s.name),el('p','muted',s.date+' · '+(s.active?'참가 가능':'참가 종료')));const actions=el('div','row-actions');
   const copy=el('button','button secondary','참여 링크 복사'),toggle=el('button','button secondary',s.active?'종료':'재개');
   copy.onclick=async()=>{const url=new URL('test.html',location.href);url.searchParams.set('session',s.id);try{await navigator.clipboard.writeText(url.href);setText('#status','참여 링크를 복사했습니다. 로컬 모드에서는 이 기기의 회차만 인식합니다.')}catch{setText('#status',url.href)}};
   toggle.onclick=async()=>{try{await AesopStore.toggleSession(s);await render()}catch(e){reportError(e)}};
   actions.append(copy,toggle);row.append(left,actions);list.append(row);
  }if(!sessions.length)list.append(el('p','muted','아직 등록된 회차가 없습니다.'));
 }
 $('#session-form').onsubmit=async e=>{e.preventDefault();try{await AesopStore.addSession($('#session-name').value,$('#session-date').value);e.target.reset();$('#session-date').value=new Date(Date.now()+9*3600000).toISOString().slice(0,10);await render();setText('#status','회차를 등록했습니다.')}catch(e){reportError(e)}};
 $('#session-date').value=new Date(Date.now()+9*3600000).toISOString().slice(0,10);initAdmin(render);
})();
