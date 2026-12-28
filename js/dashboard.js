/* 회차별 비교: 실제 저장된 응답만 집계하고 미참여 오행은 분모와 범례에 표시합니다. */
(()=>{
 let sessions=[],results=[];
 const select=$('#session-filter'),types=AesopCharacters.map(c=>c.type).sort();
 function exportCSV(rows){
  // BOM으로 Excel 한글 표시 지원, 수식 삽입을 방지하기 위해 위험한 시작 문자를 이스케이프합니다.
  const csvCell=v=>{let s=String(v??'');if(/^\s*[=+\-@]|^[\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
  const header=['교육 회차','닉네임','유형','E 점수','S 점수','T 점수','J 점수','오행','오행 방식','응답일'];
  const values=rows.map(r=>[sessions.find(s=>s.id===r.session_id)?.name||'',r.nickname,r.type,r.scores.EI,r.scores.SN,r.scores.TF,r.scores.JP,r.element?AesopElements[r.element].label:'미선택',r.element_mode,r.created_at]);
  const blob=new Blob(['\ufeff'+[header,...values].map(r=>r.map(csvCell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download='AESOP_학습자_결과.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 function drawBars(target,items,total){
  target.replaceChildren();
  for(const [label,count,color] of items){const row=el('div','bar-row'),track=el('div','bar-track'),fill=el('div','bar-fill');fill.style.width=(total?count/total*100:0)+'%';if(color)fill.style.background=color;track.append(fill);row.append(el('span','bar-label',label),track,el('span','bar-num',count+'명'));target.append(row)}
 }
 function render(){
  const chosen=select.value,rows=chosen==='all'?results:results.filter(r=>r.session_id===chosen);
  const counts=types.map(t=>[t,rows.filter(r=>r.type===t).length]);
  const max=Math.max(0,...counts.map(x=>x[1])),top=max?counts.filter(x=>x[1]===max).map(x=>x[0]).join(', '):'—';
  setText('#total-users',rows.length+'건');setText('#total-sessions',(chosen==='all'?sessions.length:1)+'회');setText('#top-type',top);
  setText('#empty-results',rows.length?'':'아직 저장된 검사 결과가 없습니다. 첫 테스트를 완료해 보세요.');
  drawBars($('#type-bars'),counts,rows.length);
  const elementRows=Object.entries(AesopElements).map(([k,v])=>[v.label,rows.filter(r=>r.element===k).length,v.color]);elementRows.push(['미선택',rows.filter(r=>!r.element).length,'#9da9a0']);drawBars($('#element-bars'),elementRows,rows.length);
  const tbody=$('#comparison-body');tbody.replaceChildren();
  for(const s of sessions){const group=results.filter(r=>r.session_id===s.id);const tr=el('tr');tr.append(el('td','',s.name),el('td','',group.length));for(const axis of Object.keys(axisNames)){const first=group.filter(r=>r.type.includes(axis[0])).length;tr.append(el('td','',group.length?axis[0]+' '+first+' / '+axis[1]+' '+(group.length-first):'—'))}tbody.append(tr)}
  const details=$('#result-rows');details.replaceChildren();
  for(const r of [...rows].sort((a,b)=>b.created_at.localeCompare(a.created_at))){const tr=el('tr');tr.append(el('td','',r.nickname),el('td','',sessions.find(s=>s.id===r.session_id)?.name||''),el('td','',r.type),el('td','',r.element?AesopElements[r.element].label:'미선택'),el('td','',new Date(r.created_at).toLocaleString('ko-KR')));const td=el('td'),btn=el('button','button tiny danger','삭제');btn.onclick=async()=>{if(!confirm('이 검사 결과를 삭제할까요?'))return;try{await AesopStore.deleteResult(r.id);results=await AesopStore.allResults();render()}catch(e){reportError(e)}};td.append(btn);tr.append(td);details.append(tr)}
  $('#csv-export').onclick=()=>exportCSV(rows);
 }
 async function load(){sessions=await AesopStore.sessions(true);results=await AesopStore.allResults();select.replaceChildren(new Option('전체 회차','all'));sessions.forEach(s=>select.append(new Option(s.name,s.id)));render()}
 select.onchange=render;$('#refresh').onclick=()=>load().catch(reportError);initAdmin(load);
})();
