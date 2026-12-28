/* 성향 테스트: 참가 정보 → 24문항 → 동점 선택 → 선택 오행 → 결과 저장 */
(async()=>{
 const form=$('#test-form'),steps=$$('.test-step'),answers={},ties={};let step=0,questionIndex=0,score=null,elementState=null;
 const scale=['전혀 그렇지 않다','그렇지 않은 편','보통이다','그런 편이다','매우 그렇다'];
 function go(n){step=n;steps.forEach((x,i)=>x.hidden=i!==n);setText('#stage-label',['참가 정보','성향 문항','동점 확인','오행 선택'][n]);window.scrollTo({top:0,behavior:'smooth'});}
 function showQuestion(){
  const q=AesopQuestions[questionIndex];setText('#question-count',(questionIndex+1)+' / '+AesopQuestions.length);setText('#question-text',q.text);$('#question-progress').value=questionIndex+1;
  const choices=$('#choices');choices.replaceChildren();
  scale.forEach((label,i)=>{const item=el('label','choice');const input=el('input');input.type='radio';input.name='q';input.value=i+1;input.checked=answers[q.id]===i+1;
   input.addEventListener('change',()=>{answers[q.id]=i+1;$('#q-next').disabled=false});
   item.append(input,el('span','choice-num',String(i+1)),el('span','',label));choices.append(item);
  });$('#q-prev').disabled=questionIndex===0;$('#q-next').disabled=!answers[q.id];$('#q-next').textContent=questionIndex===23?'성향 응답 완료':'다음 문항';
 }
 function afterQuestions(){
  score=AesopScore(answers,ties);
  if(score.ties.length){
   const wrap=$('#tie-choices');wrap.replaceChildren();for(const axis of score.ties){const block=el('fieldset','tie-row');block.append(el('legend','',axisNames[axis].join(' / ')));for(let i=0;i<2;i++){const l=el('label','choice');const inp=el('input');inp.type='radio';inp.name='tie-'+axis;inp.value=axis[i];inp.checked=ties[axis]===axis[i];inp.addEventListener('change',()=>{ties[axis]=inp.value;$('#tie-next').disabled=score.ties.some(a=>!ties[a])});l.append(inp,el('span','',axisNames[axis][i]));block.append(l)}wrap.append(block)}
   $('#tie-next').disabled=score.ties.some(a=>!ties[a]);go(2);
  }else go(3);
 }
 async function init(){
  try{const list=await AesopStore.sessions();const select=$('#session');for(const s of list){const opt=el('option','',s.name+' · '+s.date);opt.value=s.id;select.append(opt)}const requested=new URLSearchParams(location.search).get('session');if(list.some(s=>s.id===requested))select.value=requested;if(!list.length){setText('#status','참가 가능한 교육 회차가 없습니다. 교육 담당자에게 문의하세요.');$('#start').disabled=true}}
  catch(e){reportError(e);$('#start').disabled=true}
 }
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(step===0&&form.checkValidity()){if(!$('#nickname').value.trim()){setText('#status','닉네임을 입력해 주세요.');return}go(1);showQuestion()}
 });
 $('#q-prev').onclick=()=>{questionIndex--;showQuestion()};
 $('#q-next').onclick=()=>{if(!answers[AesopQuestions[questionIndex].id])return;if(questionIndex<23){questionIndex++;showQuestion()}else afterQuestions()};
 $('#back-info').onclick=()=>go(0);
 $('#tie-back').onclick=()=>go(1);
 $('#tie-next').onclick=()=>{score=AesopScore(answers,ties);go(3)};
 const modeSelect=$('#element-mode'),fields=$('#birth-fields'),day=$('#birth-date'),time=$('#birth-time');
 day.max=new Date(Date.now()+9*3600000).toISOString().slice(0,10);
 function resetBirth(){day.value='';time.value='';$('#element-preview').replaceChildren();elementState=null;}
 function updateMode(){resetBirth();fields.hidden=modeSelect.value==='none'||modeSelect.value==='choose';$('#time-field').hidden=modeSelect.value!=='detail';$('#manual-field').hidden=modeSelect.value!=='choose';$('#calc-element').hidden=fields.hidden;$('#finish').disabled=false;setText('#element-error','')}
 modeSelect.onchange=updateMode;updateMode();
 // 새 날짜나 시간을 입력하면 이전 계산 결과를 폐기합니다.
 for(const input of [day,time]) input.addEventListener('input',()=>{elementState=null;$('#element-preview').replaceChildren();});
 $('#calc-element').onclick=()=>{
  try{const mode=modeSelect.value;elementState=mode==='simple'?AesopSaju.simple(day.value):AesopSaju.detail(day.value,time.value);
   const target=$('#element-preview');target.replaceChildren();const labels=mode==='simple'?['연주']:['연주','월주','일주','시주'];
   target.append(el('h3','','계산 결과 (화면에서만 표시)'),el('p','muted',elementState.pillars.map((p,i)=>labels[i]+' '+p).join('  ·  ')));
   if(elementState.counts){const list=el('div','element-counts');Object.entries(elementState.counts).forEach(([k,v])=>list.append(el('span','',AesopElements[k].label+' '+v)));target.append(list)}
   if(elementState.element)target.append(elementBadge(elementState.element,mode));
   else {const label=el('label','field','공동 최다 오행 중 배지 선택 (선택 사항)');const select=el('select');select.id='dominant';select.append(new Option('선택하지 않음',''));elementState.dominants.forEach(k=>select.append(new Option(AesopElements[k].label,k)));label.append(select);target.append(label)}
   if(elementState.warning)target.append(el('p','notice',elementState.warning));setText('#element-error','');
   // 원본 출생 정보는 계산 즉시 입력창에서 지우고 저장하지 않습니다.
   day.value='';time.value='';
  }catch(e){elementState=null;$('#element-preview').replaceChildren();setText('#element-error',e.message)}
 };
 $('#back-questions').onclick=()=>go(score?.ties.length?2:1);
 $('#finish').onclick=async()=>{
  try{
   const mode=modeSelect.value;let badge=null;if(mode==='choose')badge=$('#manual-element').value||null;
   if(['simple','detail'].includes(mode)){if(!elementState)throw Error('오행을 계산하거나 건너뛰기를 선택해 주세요.');badge=elementState.element||$('#dominant')?.value||null;}
   $('#finish').disabled=true;const result=await AesopStore.saveResult({session_id:$('#session').value,nickname:$('#nickname').value,type:score.type,scores:score.scores,element:badge,element_mode:mode});
   resetBirth();location.href='result.html';
  }catch(e){setText('#element-error',e.message);$('#finish').disabled=false}
 };
 await init();
})();
